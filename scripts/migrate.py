"""Additive, repeatable PostgreSQL migrations for existing deployments."""
import os
import psycopg

database_url = os.environ.get("DATABASE_URL")
if not database_url:
    raise RuntimeError("DATABASE_URL is required for migrations.")

with psycopg.connect(database_url) as conn:
    conn.execute("""
        ALTER TABLE stock_counts
        ADD COLUMN IF NOT EXISTS request_key UUID
    """)
    conn.execute("""
        UPDATE stock_counts
        SET request_key = gen_random_uuid()
        WHERE request_key IS NULL
    """)
    conn.execute("""
        ALTER TABLE stock_counts
        ALTER COLUMN request_key SET NOT NULL
    """)
    conn.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS uq_stock_counts_request_key
        ON stock_counts(request_key)
    """)
    conn.execute("""
        INSERT INTO locations (warehouse_id, location_code, description)
        SELECT warehouse_id, 'KARANTINA', 'Hasarlı ürünler için karantina alanı'
        FROM warehouses
        WHERE is_active = TRUE
        ORDER BY warehouse_id
        LIMIT 1
        ON CONFLICT (warehouse_id, location_code) DO NOTHING
    """)
