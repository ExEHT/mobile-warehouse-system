
import os
import sys

import psycopg
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    sys.exit("ERROR: DATABASE_URL is not configured.")

WAREHOUSES = [
    ("DEP-001", "Merkez Depo", "Merkez Depo - Demo"),
    ("DEP-002", "Yedek Depo", "Yedek Depo - Demo"),
]

PRODUCTS = [
    ("URN-001", "Koli Bandı", "ADET", "Standart ambalaj koli bandı"),
    ("URN-002", "Karton Kutu", "ADET", "Orta boy ambalaj kutusu"),
    ("URN-003", "Balonlu Naylon", "METRE", "Koruyucu ambalaj malzemesi"),
]

LOCATIONS = [
    ("DEP-001", "RAF-A01", "A Rafı"),
    ("DEP-001", "RAF-B01", "B Rafı"),
    ("DEP-002", "RAF-C01", "C Rafı"),
    ("DEP-001", "KARANTINA", "Hasarlı ürünler için karantina alanı"),
]

INITIAL_STOCK = [
    ("URN-001", "DEP-001", "RAF-A01", 50, 20),
    ("URN-002", "DEP-001", "RAF-A01", 10, 15),
    ("URN-003", "DEP-001", "RAF-B01", 25, 30),
]


def seed_database():
    with psycopg.connect(DATABASE_URL) as conn:
        with conn.cursor() as cur:
            warehouse_ids = {}

            for code, name, address in WAREHOUSES:
                cur.execute(
                    """
                    INSERT INTO warehouses
                        (warehouse_code, warehouse_name, address)
                    VALUES (%s, %s, %s)
                    ON CONFLICT (warehouse_code)
                    DO UPDATE SET
                        warehouse_name = EXCLUDED.warehouse_name,
                        address = EXCLUDED.address
                    RETURNING warehouse_id
                    """,
                    (code, name, address),
                )
                warehouse_ids[code] = cur.fetchone()[0]

            product_ids = {}

            for code, name, unit, description in PRODUCTS:
                cur.execute(
                    """
                    INSERT INTO products
                        (product_code, product_name, unit, description)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (product_code)
                    DO UPDATE SET
                        product_name = EXCLUDED.product_name,
                        unit = EXCLUDED.unit,
                        description = EXCLUDED.description
                    RETURNING product_id
                    """,
                    (code, name, unit, description),
                )
                product_ids[code] = cur.fetchone()[0]

            location_ids = {}

            for warehouse_code, location_code, description in LOCATIONS:
                cur.execute(
                    """
                    INSERT INTO locations
                        (warehouse_id, location_code, description)
                    VALUES (%s, %s, %s)
                    ON CONFLICT (warehouse_id, location_code)
                    DO UPDATE SET description = EXCLUDED.description
                    RETURNING location_id
                    """,
                    (
                        warehouse_ids[warehouse_code],
                        location_code,
                        description,
                    ),
                )
                location_ids[(warehouse_code, location_code)] = cur.fetchone()[0]

            for product_code, warehouse_code, location_code, quantity, critical in INITIAL_STOCK:
                cur.execute(
                    """
                    INSERT INTO stock
                        (product_id, location_id, quantity, critical_level)
                    VALUES (%s, %s, %s, %s)
                    ON CONFLICT (product_id, location_id)
                    DO NOTHING
                    """,
                    (
                        product_ids[product_code],
                        location_ids[(warehouse_code, location_code)],
                        quantity,
                        critical,
                    ),
                )

        conn.commit()

    print("Demo data created successfully.")
    print("Warehouses: 2 | Locations: 4 (3 normal + 1 quarantine) | Products: 3")


if __name__ == "__main__":
    seed_database()
