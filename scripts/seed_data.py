
import os
import sys

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    sys.exit("ERROR: DATABASE_URL is not configured.")

WAREHOUSES = [
    {
        "code": "DEP-001",
        "name": "Merkez Depo",
        "address": "Merkez Depo - Demo",
    },
    {
        "code": "DEP-002",
        "name": "Yedek Depo",
        "address": "Yedek Depo - Demo",
    },
]

PRODUCTS = [
    {
        "code": "URN-001",
        "name": "Koli Bandı",
        "description": "Standart ambalaj koli bandı",
        "unit": "ADET",
        "minimum_stock": 20,
    },
    {
        "code": "URN-002",
        "name": "Karton Kutu",
        "description": "Orta boy ambalaj kutusu",
        "unit": "ADET",
        "minimum_stock": 15,
    },
    {
        "code": "URN-003",
        "name": "Balonlu Naylon",
        "description": "Koruyucu ambalaj malzemesi",
        "unit": "METRE",
        "minimum_stock": 30,
    },
]


def seed_database():
    with psycopg.connect(DATABASE_URL, row_factory=dict_row) as conn:
        with conn.cursor() as cur:
            warehouse_ids = {}

            for warehouse in WAREHOUSES:
                cur.execute(
                    """
                    INSERT INTO warehouses (code, name, address, is_active)
                    VALUES (%s, %s, %s, TRUE)
                    ON CONFLICT (code)
                    DO UPDATE SET
                        name = EXCLUDED.name,
                        address = EXCLUDED.address
                    RETURNING id
                    """,
                    (
                        warehouse["code"],
                        warehouse["name"],
                        warehouse["address"],
                    ),
                )
                warehouse_ids[warehouse["code"]] = cur.fetchone()["id"]

            location_ids = {}

            locations_to_create = [
                ("DEP-001", "RAF-A01", "A Rafı"),
                ("DEP-001", "RAF-B01", "B Rafı"),
                ("DEP-002", "RAF-C01", "C Rafı"),
            ]

            for warehouse_code, code, name in locations_to_create:
                cur.execute(
                    """
                    INSERT INTO locations
                        (warehouse_id, code, name, is_active)
                    VALUES (%s, %s, %s, TRUE)
                    ON CONFLICT (warehouse_id, code)
                    DO UPDATE SET name = EXCLUDED.name
                    RETURNING id
                    """,
                    (warehouse_ids[warehouse_code], code, name),
                )
                location_ids[code] = cur.fetchone()["id"]

            product_ids = {}

            for product in PRODUCTS:
                cur.execute(
                    """
                    INSERT INTO products
                        (code, name, description, unit, minimum_stock, is_active)
                    VALUES (%s, %s, %s, %s, %s, TRUE)
                    ON CONFLICT (code)
                    DO UPDATE SET
                        name = EXCLUDED.name,
                        description = EXCLUDED.description,
                        unit = EXCLUDED.unit,
                        minimum_stock = EXCLUDED.minimum_stock
                    RETURNING id
                    """,
                    (
                        product["code"],
                        product["name"],
                        product["description"],
                        product["unit"],
                        product["minimum_stock"],
                    ),
                )
                product_ids[product["code"]] = cur.fetchone()["id"]

            initial_stock = [
                ("URN-001", "RAF-A01", 50),
                ("URN-002", "RAF-A01", 10),
                ("URN-003", "RAF-B01", 25),
            ]

            for product_code, location_code, quantity in initial_stock:
                cur.execute(
                    """
                    INSERT INTO stock (product_id, location_id, quantity)
                    VALUES (%s, %s, %s)
                    ON CONFLICT (product_id, location_id)
                    DO NOTHING
                    """,
                    (
                        product_ids[product_code],
                        location_ids[location_code],
                        quantity,
                    ),
                )

        conn.commit()

    print("Demo data created successfully.")
    print("Warehouses: 2")
    print("Locations: 3")
    print("Products: 3")
    print("Initial stock records: 3")


if __name__ == "__main__":
    seed_database()
