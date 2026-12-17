import os
from pathlib import Path
from decimal import Decimal

import psycopg
import pytest

from app import app


DATABASE_URL = os.environ["DATABASE_URL"]
SCHEMA_PATH = Path(__file__).resolve().parents[1] / "database" / "schema.sql"


@pytest.fixture()
def db_client():
    with psycopg.connect(DATABASE_URL) as conn:
        conn.execute(SCHEMA_PATH.read_text(encoding="utf-8"))
        conn.execute("""
            TRUNCATE notifications, stock_counts, stock_transactions, stock,
                     locations, warehouses, products, users
            RESTART IDENTITY CASCADE
        """)
        user_id = conn.execute("""
            INSERT INTO users (full_name, email, password_hash, role)
            VALUES ('Integration Manager', 'manager@test.local', 'not-used', 'MANAGER')
            RETURNING user_id
        """).fetchone()[0]
        product_id = conn.execute("""
            INSERT INTO products (product_code, product_name, unit)
            VALUES ('TEST-001', 'Test Product', 'PCS')
            RETURNING product_id
        """).fetchone()[0]
        warehouse_id = conn.execute("""
            INSERT INTO warehouses (warehouse_code, warehouse_name)
            VALUES ('WH-01', 'Test Warehouse')
            RETURNING warehouse_id
        """).fetchone()[0]
        location_ids = []
        for code in ("A-01", "B-01"):
            location_ids.append(conn.execute("""
                INSERT INTO locations (warehouse_id, location_code, description)
                VALUES (%s, %s, %s)
                RETURNING location_id
            """, (warehouse_id, code, code)).fetchone()[0])
        conn.execute("""
            INSERT INTO stock (product_id, location_id, quantity, critical_level)
            VALUES (%s, %s, 10, 2)
        """, (product_id, location_ids[0]))

    app.config.update(TESTING=True, SECRET_KEY="integration-test-secret")
    with app.test_client() as client:
        with client.session_transaction() as session:
            session["user_id"] = user_id
            session["role"] = "MANAGER"
            session["full_name"] = "Integration Manager"
            session["user_name"] = "Integration Manager"
            session["user_role"] = "MANAGER"
            session["_csrf_token"] = "integration-csrf"
        yield client, product_id, location_ids


def post_data(client, path, **data):
    return client.post(path, data={"csrf_token": "integration-csrf", **data})


def get_quantities(product_id, location_ids):
    with psycopg.connect(DATABASE_URL) as conn:
        rows = conn.execute("""
            SELECT location_id, quantity FROM stock WHERE product_id = %s
        """, (product_id,)).fetchall()
    return {location_id: quantity for location_id, quantity in rows}


def test_stock_workflow_entry_exit_transfer_and_count_approval(db_client):
    client, product_id, locations = db_client
    source, destination = locations

    response = post_data(client, "/operations",
                         transaction_type="IN", product_id=str(product_id),
                         location_id=str(source), quantity="5", notes="Test entry")
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("15.00")

    response = post_data(client, "/operations",
                         transaction_type="OUT", product_id=str(product_id),
                         location_id=str(source), quantity="3", notes="Test exit")
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("12.00")

    response = post_data(client, "/operations",
                         transaction_type="OUT", product_id=str(product_id),
                         location_id=str(source), quantity="999", notes="Overdraw")
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("12.00")

    response = post_data(client, "/transfer",
                         product_id=str(product_id), source_location_id=str(source),
                         destination_location_id=str(destination), quantity="4",
                         notes="Test transfer")
    assert response.status_code == 302
    quantities = get_quantities(product_id, locations)
    assert quantities[source] == Decimal("8.00")
    assert quantities[destination] == Decimal("4.00")

    response = post_data(client, "/counts",
                         product_id=str(product_id), location_id=str(destination),
                         counted_quantity="6", notes="Physical count")
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        count_id = conn.execute("""
            SELECT count_id FROM stock_counts
            WHERE product_id = %s AND location_id = %s
            ORDER BY count_id DESC LIMIT 1
        """, (product_id, destination)).fetchone()[0]

    response = post_data(client, f"/counts/{count_id}/approve")
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[destination] == Decimal("6.00")

    with psycopg.connect(DATABASE_URL) as conn:
        transaction_types = conn.execute("""
            SELECT transaction_type FROM stock_transactions
            WHERE product_id = %s ORDER BY transaction_id
        """, (product_id,)).fetchall()
        count_status = conn.execute("""
            SELECT status FROM stock_counts WHERE count_id = %s
        """, (count_id,)).fetchone()[0]

    assert [row[0] for row in transaction_types] == ["IN", "OUT", "TRANSFER", "IN"]
    assert count_status == "APPROVED"

def test_secondary_pages_render_with_shared_user_context(db_client):
    client, _product_id, _locations = db_client
    for path in ("/transfer", "/counts", "/operations", "/locations", "/reports"):
        response = client.get(path)
        assert response.status_code == 200, f"{path} failed: {response.status_code}"
        assert b"Integration Manager" in response.data


def test_staff_cannot_access_manager_pages_or_approve_counts(db_client):
    client, product_id, locations = db_client
    source, _destination = locations

    # Create a pending count while authenticated as manager.
    response = post_data(client, "/counts", product_id=str(product_id),
                         location_id=str(source), counted_quantity="9",
                         notes="Role permission test")
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        count_id = conn.execute("""
            SELECT count_id FROM stock_counts
            WHERE product_id = %s AND location_id = %s
            ORDER BY count_id DESC LIMIT 1
        """, (product_id, source)).fetchone()[0]

    # Switch the same test session to STAFF.
    with client.session_transaction() as session:
        session["role"] = "STAFF"
        session["user_role"] = "STAFF"

    for path in ("/users", "/reports"):
        response = client.get(path)
        assert response.status_code == 302
        assert "/dashboard" in response.headers["Location"]

    response = post_data(client, f"/counts/{count_id}/approve")
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("10.00")

    with psycopg.connect(DATABASE_URL) as conn:
        status = conn.execute(
            "SELECT status FROM stock_counts WHERE count_id = %s",
            (count_id,),
        ).fetchone()[0]
    assert status == "PENDING"


def test_staff_cannot_create_products_or_locations(db_client):
    client, _product_id, _locations = db_client
    with client.session_transaction() as session:
        session["role"] = "STAFF"
        session["user_role"] = "STAFF"

    response = post_data(client, "/products", product_code="FORBIDDEN",
                         product_name="Forbidden Product", unit="PCS")
    assert response.status_code == 403

    response = post_data(client, "/locations", action="create_warehouse",
                         warehouse_code="FORBIDDEN", warehouse_name="Forbidden")
    assert response.status_code == 403
