import os
import uuid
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
    data.setdefault("request_key", str(uuid.uuid4()))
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

    response = post_data(client, "/transfer-requests",
                         product_id=str(product_id), source_location_id=str(source),
                         destination_location_id=str(destination), quantity="4",
                         notes="Test transfer")
    assert response.status_code == 302
    quantities = get_quantities(product_id, locations)
    assert quantities[source] == Decimal("8.00")
    assert destination not in quantities
    with psycopg.connect(DATABASE_URL) as conn:
        transfer_id = conn.execute("""
            SELECT transfer_id FROM transfer_requests
            WHERE product_id=%s ORDER BY transfer_id DESC LIMIT 1
        """, (product_id,)).fetchone()[0]
    post_data(client, f"/transfer-requests/{transfer_id}/receive")
    quantities = get_quantities(product_id, locations)
    assert quantities[destination] == Decimal("4.00")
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
        lot_total = conn.execute("""
            SELECT COALESCE(SUM(quantity),0) FROM product_batches
            WHERE product_id=%s AND location_id=%s
        """, (product_id,destination)).fetchone()[0]
    assert lot_total == Decimal("6.00")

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
    for path in ("/transfer", "/counts", "/operations", "/locations", "/reports", "/advanced"):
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



def test_duplicate_stock_operation_is_applied_only_once(db_client):
    client, product_id, locations = db_client
    source = locations[0]
    key = str(uuid.uuid4())
    payload = {
        "transaction_type": "IN",
        "product_id": str(product_id),
        "location_id": str(source),
        "quantity": "2",
        "notes": "Idempotency test",
        "request_key": key,
    }
    first = post_data(client, "/operations", **payload)
    second = post_data(client, "/operations", **payload)
    assert first.status_code == 302
    assert second.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("12.00")
    with psycopg.connect(DATABASE_URL) as conn:
        count = conn.execute(
            "SELECT COUNT(*) FROM stock_transactions WHERE request_key = %s",
            (key,),
        ).fetchone()[0]
    assert count == 1


def test_damaged_intake_requires_quarantine_location_and_description(db_client):
    client, product_id, locations = db_client
    source = locations[0]
    with psycopg.connect(DATABASE_URL) as conn:
        conn.execute(
            "UPDATE locations SET location_code = 'KARANTINA-A' WHERE location_id = %s",
            (source,),
        )
    response = post_data(
        client, "/operations", transaction_type="DAMAGED_IN",
        product_id=str(product_id), location_id=str(source),
        quantity="1.5", notes="Ambalaj hasarlı",
    )
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("11.50")
    with psycopg.connect(DATABASE_URL) as conn:
        description = conn.execute(
            "SELECT description FROM stock_transactions ORDER BY transaction_id DESC LIMIT 1"
        ).fetchone()[0]
    assert "KARANTİNA" in description


def test_manager_can_update_critical_level(db_client):
    client, product_id, locations = db_client
    response = post_data(
        client, "/stock/critical-level", product_id=str(product_id),
        location_id=str(locations[0]), critical_level="4.5",
    )
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        level = conn.execute(
            "SELECT critical_level FROM stock WHERE product_id=%s AND location_id=%s",
            (product_id, locations[0]),
        ).fetchone()[0]
    assert level == Decimal("4.50")


def test_staff_sees_only_own_transaction_history(db_client):
    client, product_id, locations = db_client
    with psycopg.connect(DATABASE_URL) as conn:
        staff_id = conn.execute("""
            INSERT INTO users (full_name, email, password_hash, role)
            VALUES ('Integration Staff', 'staff@test.local', 'not-used', 'STAFF')
            RETURNING user_id
        """).fetchone()[0]
    post_data(client, "/operations", transaction_type="IN",
              product_id=str(product_id), location_id=str(locations[0]),
              quantity="1", notes="Manager transaction")
    with client.session_transaction() as session:
        session["user_id"] = staff_id
        session["role"] = "STAFF"
        session["full_name"] = "Integration Staff"
    response = client.get("/transactions")
    assert response.status_code == 200
    assert b"Integration Manager" not in response.data
    assert b"Integration Staff" in response.data



def test_duplicate_count_submission_is_saved_once(db_client):
    client, product_id, locations = db_client
    key = str(uuid.uuid4())
    payload = {
        "product_id": str(product_id),
        "location_id": str(locations[0]),
        "counted_quantity": "8",
        "notes": "Duplicate count test",
        "request_key": key,
    }
    post_data(client, "/counts", **payload)
    post_data(client, "/counts", **payload)
    with psycopg.connect(DATABASE_URL) as conn:
        count = conn.execute(
            "SELECT COUNT(*) FROM stock_counts WHERE request_key = %s",
            (key,),
        ).fetchone()[0]
    assert count == 1



def test_products_and_locations_cannot_be_deactivated_with_stock(db_client):
    client, product_id, locations = db_client
    product_response = post_data(
        client, "/products", action="toggle_status", product_id=str(product_id)
    )
    location_response = post_data(
        client, "/locations", action="toggle_location", location_id=str(locations[0])
    )
    assert product_response.status_code == 302
    assert location_response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        product_active = conn.execute(
            "SELECT is_active FROM products WHERE product_id=%s", (product_id,)
        ).fetchone()[0]
        location_active = conn.execute(
            "SELECT is_active FROM locations WHERE location_id=%s", (locations[0],)
        ).fetchone()[0]
    assert product_active is True
    assert location_active is True


def test_manager_can_deactivate_empty_location(db_client):
    client, _product_id, locations = db_client
    response = post_data(
        client, "/locations", action="toggle_location", location_id=str(locations[1])
    )
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        active = conn.execute(
            "SELECT is_active FROM locations WHERE location_id=%s", (locations[1],)
        ).fetchone()[0]
    assert active is False



def test_critical_stock_notification_is_created_and_cleared(db_client):
    client, product_id, locations = db_client
    source = locations[0]
    post_data(client, "/operations", transaction_type="OUT",
              product_id=str(product_id), location_id=str(source),
              quantity="9", notes="Critical threshold test")
    with psycopg.connect(DATABASE_URL) as conn:
        notification = conn.execute("""
            SELECT is_read, message FROM notifications
            WHERE product_id=%s AND location_id=%s
              AND notification_type='CRITICAL_STOCK'
            ORDER BY notification_id DESC LIMIT 1
        """, (product_id, source)).fetchone()
    assert notification is not None
    assert notification[0] is False
    assert "Kritik stok" in notification[1]
    dashboard = client.get("/dashboard")
    assert b"Kritik Stok Bildirimleri" in dashboard.data
    post_data(client, "/operations", transaction_type="IN",
              product_id=str(product_id), location_id=str(source),
              quantity="10", notes="Restock")
    with psycopg.connect(DATABASE_URL) as conn:
        is_read = conn.execute("""
            SELECT is_read FROM notifications
            WHERE product_id=%s AND location_id=%s
              AND notification_type='CRITICAL_STOCK'
            ORDER BY notification_id DESC LIMIT 1
        """, (product_id, source)).fetchone()[0]
    assert is_read is True



def test_count_requires_explanation(db_client):
    client, product_id, locations = db_client
    response = post_data(
        client, "/counts", product_id=str(product_id),
        location_id=str(locations[0]), counted_quantity="10", notes="",
    )
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        count = conn.execute(
            "SELECT COUNT(*) FROM stock_counts WHERE product_id=%s", (product_id,)
        ).fetchone()[0]
    assert count == 0


def test_transfer_rejects_inactive_destination(db_client):
    client, product_id, locations = db_client
    source, destination = locations
    post_data(client, "/locations", action="toggle_location",
              location_id=str(destination))
    response = post_data(
        client, "/transfer-requests", product_id=str(product_id),
        source_location_id=str(source), destination_location_id=str(destination),
        quantity="2", notes="Inactive target test",
    )
    assert response.status_code == 302
    assert get_quantities(product_id, locations)[source] == Decimal("10.00")
    assert destination not in get_quantities(product_id, locations)


def test_batch_receipt_rejects_expired_lot_and_tracks_valid_lot(db_client):
    client, product_id, locations = db_client
    from datetime import date, timedelta

    expired_key = str(uuid.uuid4())
    post_data(client, "/advanced/batches/receive",
              product_id=str(product_id), location_id=str(locations[0]),
              batch_code="OLD-LOT", expiry_date=(date.today()-timedelta(days=1)).isoformat(),
              quantity="2", request_key=expired_key)
    with psycopg.connect(DATABASE_URL) as conn:
        old_count = conn.execute(
            "SELECT COUNT(*) FROM product_batches WHERE batch_code='OLD-LOT'"
        ).fetchone()[0]
    assert old_count == 0

    valid_key = str(uuid.uuid4())
    post_data(client, "/advanced/batches/receive",
              product_id=str(product_id), location_id=str(locations[0]),
              batch_code="FRESH-LOT", expiry_date=(date.today()+timedelta(days=90)).isoformat(),
              quantity="2", request_key=valid_key)
    with psycopg.connect(DATABASE_URL) as conn:
        lot = conn.execute("""
            SELECT quantity, expiry_date FROM product_batches
            WHERE product_id=%s AND location_id=%s AND batch_code='FRESH-LOT'
        """, (product_id, locations[0])).fetchone()
    assert lot[0] == Decimal("2.00")
    assert lot[1] == date.today()+timedelta(days=90)


def test_unit_conversion_is_applied_to_stock_entry(db_client):
    client, product_id, locations = db_client
    post_data(client, "/advanced/conversions", product_id=str(product_id),
              unit_code="CASE", factor_to_base="12")
    post_data(client, "/operations", transaction_type="IN",
              product_id=str(product_id), location_id=str(locations[0]),
              quantity="2", unit_code="CASE", notes="Two cases")
    assert get_quantities(product_id, locations)[locations[0]] == Decimal("34.00")


def test_barcode_lookup_returns_assigned_product(db_client):
    client, product_id, _locations = db_client
    post_data(client, "/advanced/barcode", product_id=str(product_id), barcode="5901234123457")
    response = client.get("/api/product-lookup?code=5901234123457")
    assert response.status_code == 200
    assert response.get_json()["product_id"] == product_id


def test_staff_cannot_operate_in_unassigned_warehouse(db_client):
    client, product_id, locations = db_client
    with psycopg.connect(DATABASE_URL) as conn:
        staff_id = conn.execute("""
            INSERT INTO users(full_name,email,password_hash,role)
            VALUES('Scoped Staff','scoped@test.local','not-used','STAFF')
            RETURNING user_id
        """).fetchone()[0]
        warehouse_id = conn.execute("""
            INSERT INTO warehouses(warehouse_code,warehouse_name)
            VALUES('WH-02','Restricted Warehouse') RETURNING warehouse_id
        """).fetchone()[0]
        restricted_location = conn.execute("""
            INSERT INTO locations(warehouse_id,location_code,description)
            VALUES(%s,'R-01','Restricted') RETURNING location_id
        """, (warehouse_id,)).fetchone()[0]
        conn.execute("""
            INSERT INTO user_warehouses(user_id,warehouse_id)
            SELECT %s,warehouse_id FROM locations WHERE location_id=%s
        """, (staff_id, locations[0]))
    with client.session_transaction() as session:
        session["user_id"] = staff_id
        session["role"] = "STAFF"
        session["full_name"] = "Scoped Staff"
        session["user_name"] = "Scoped Staff"
        session["user_role"] = "STAFF"
    response = post_data(client, "/operations", transaction_type="IN",
                         product_id=str(product_id), location_id=str(restricted_location),
                         quantity="1", notes="Unauthorized warehouse")
    assert response.status_code == 302
    with psycopg.connect(DATABASE_URL) as conn:
        count = conn.execute(
            "SELECT COUNT(*) FROM stock WHERE product_id=%s AND location_id=%s",
            (product_id, restricted_location),
        ).fetchone()[0]
    assert count == 0


def test_fefo_issue_uses_earliest_valid_expiry_and_skips_expired(db_client):
    client, product_id, locations = db_client
    from datetime import date, timedelta

    source = locations[0]
    with psycopg.connect(DATABASE_URL) as conn:
        conn.execute("UPDATE stock SET quantity=10 WHERE product_id=%s AND location_id=%s",
                     (product_id,source))
        conn.execute("DELETE FROM product_batches WHERE product_id=%s AND location_id=%s",
                     (product_id,source))
        conn.execute("""
            INSERT INTO product_batches(product_id,location_id,batch_code,expiry_date,quantity)
            VALUES
              (%s,%s,'EXPIRED',%s,20),
              (%s,%s,'SOON',%s,3),
              (%s,%s,'LATER',%s,5)
        """, (product_id,source,date.today()-timedelta(days=1),
              product_id,source,date.today()+timedelta(days=10),
              product_id,source,date.today()+timedelta(days=60)))
    post_data(client, "/advanced/batches/issue",
              product_id=str(product_id), location_id=str(source),
              quantity="4", unit_code="", request_key=str(uuid.uuid4()))
    with psycopg.connect(DATABASE_URL) as conn:
        lots = dict(conn.execute("""
            SELECT batch_code,quantity FROM product_batches
            WHERE product_id=%s AND location_id=%s
        """, (product_id,source)).fetchall())
        total = conn.execute(
            "SELECT quantity FROM stock WHERE product_id=%s AND location_id=%s",
            (product_id,source),
        ).fetchone()[0]
    assert lots["EXPIRED"] == Decimal("20.00")
    assert lots["SOON"] == Decimal("0.00")
    assert lots["LATER"] == Decimal("4.00")
    assert total == Decimal("6.00")


def test_offline_snapshot_contains_authorized_inventory_and_csrf(db_client):
    client, product_id, locations = db_client
    response = client.get("/api/offline-snapshot")
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["role"] == "MANAGER"
    assert payload["csrf_token"]
    assert any(row["product_id"] == product_id for row in payload["products"])
    assert {row["location_id"] for row in payload["locations"]} >= set(locations)
    assert payload["transfer_targets"]
    assert isinstance(payload["stock"][0]["quantity"], str)


def test_existing_batch_expiry_cannot_be_overwritten_or_stock_increased(db_client):
    client, product_id, locations = db_client
    from datetime import date, timedelta

    location_id = locations[0]
    original_expiry = date.today() + timedelta(days=45)
    conflicting_expiry = date.today() + timedelta(days=180)
    post_data(
        client, "/advanced/batches/receive",
        product_id=str(product_id), location_id=str(location_id),
        batch_code="FIXED-EXPIRY-LOT", expiry_date=original_expiry.isoformat(),
        quantity="3", request_key=str(uuid.uuid4()),
    )
    # The regular stock-entry path must enforce the same lot-date invariant.
    post_data(
        client, "/operations", transaction_type="IN",
        product_id=str(product_id), location_id=str(location_id),
        batch_code="FIXED-EXPIRY-LOT", expiry_date=conflicting_expiry.isoformat(),
        quantity="2", notes="Conflicting expiry attempt",
    )
    with psycopg.connect(DATABASE_URL) as conn:
        lot = conn.execute(
            "SELECT quantity, expiry_date FROM product_batches WHERE product_id=%s AND location_id=%s AND batch_code=%s",
            (product_id, location_id, "FIXED-EXPIRY-LOT"),
        ).fetchone()
        stock = conn.execute(
            "SELECT quantity FROM stock WHERE product_id=%s AND location_id=%s",
            (product_id, location_id),
        ).fetchone()[0]
    assert lot[0] == Decimal("3.00")
    assert lot[1] == original_expiry
    assert stock == Decimal("13.00")


def test_staff_cannot_see_other_warehouse_counts_or_expired_batches(db_client):
    client, product_id, locations = db_client
    with psycopg.connect(DATABASE_URL) as conn:
        staff_id = conn.execute("""
            INSERT INTO users(full_name,email,password_hash,role)
            VALUES('Scoped Staff','scoped-visibility@test.local','not-used','STAFF')
            RETURNING user_id
        """).fetchone()[0]
        restricted_warehouse = conn.execute("""
            INSERT INTO warehouses(warehouse_code,warehouse_name)
            VALUES('WH-SECRET','Restricted Warehouse') RETURNING warehouse_id
        """).fetchone()[0]
        restricted_location = conn.execute("""
            INSERT INTO locations(warehouse_id,location_code,description)
            VALUES(%s,'SECRET-RACK','Restricted rack') RETURNING location_id
        """, (restricted_warehouse,)).fetchone()[0]
        conn.execute("""
            INSERT INTO stock_counts(product_id,location_id,counted_by,system_quantity,
                                     counted_quantity,notes,request_key)
            VALUES(%s,%s,%s,0,1,'Restricted count',%s)
        """, (product_id,restricted_location,staff_id,uuid.uuid4()))
        conn.execute("""
            INSERT INTO product_batches(product_id,location_id,batch_code,expiry_date,quantity)
            VALUES(%s,%s,'SECRET-EXPIRED',CURRENT_DATE-1,2)
        """, (product_id,restricted_location))
        conn.execute("""
            INSERT INTO user_warehouses(user_id,warehouse_id)
            VALUES(%s,(SELECT warehouse_id FROM locations WHERE location_id=%s))
        """, (staff_id,locations[0]))
    with client.session_transaction() as session:
        session["user_id"] = staff_id
        session["role"] = "STAFF"
        session["full_name"] = "Scoped Staff"
        session["user_name"] = "Scoped Staff"
        session["user_role"] = "STAFF"
    counts = client.get("/counts")
    expired = client.get("/advanced/expired")
    assert counts.status_code == 200
    assert b"SECRET-RACK" not in counts.data
    assert expired.status_code == 200
    assert b"SECRET-EXPIRED" not in expired.data
