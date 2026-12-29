"""Additive, repeatable PostgreSQL migrations for existing deployments."""
import os
import psycopg

database_url = os.environ.get("DATABASE_URL")
if not database_url:
    raise RuntimeError("DATABASE_URL is required for migrations.")

STATEMENTS = [
    """
    ALTER TABLE products
      ADD COLUMN IF NOT EXISTS barcode VARCHAR(100),
      ADD COLUMN IF NOT EXISTS shelf_life_days INTEGER
    """,
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uq_products_barcode
      ON products(barcode) WHERE barcode IS NOT NULL AND barcode <> ''
    """,
    """
    CREATE TABLE IF NOT EXISTS product_batches (
      batch_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
      location_id BIGINT NOT NULL REFERENCES locations(location_id) ON DELETE RESTRICT,
      batch_code VARCHAR(100) NOT NULL,
      expiry_date DATE,
      quantity NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(product_id, location_id, batch_code)
    )
    """,
    """
    ALTER TABLE product_batches ADD COLUMN IF NOT EXISTS request_key UUID
    """,
    """
    UPDATE product_batches SET request_key=gen_random_uuid() WHERE request_key IS NULL
    """,
    """
    ALTER TABLE product_batches ALTER COLUMN request_key SET DEFAULT gen_random_uuid()
    """,
    """
    ALTER TABLE product_batches ALTER COLUMN request_key SET NOT NULL
    """,
    """
    CREATE UNIQUE INDEX IF NOT EXISTS uq_product_batches_request_key
      ON product_batches(request_key)
    """,
    """
    CREATE INDEX IF NOT EXISTS idx_batches_expiry
      ON product_batches(product_id, location_id, expiry_date)
      WHERE quantity > 0
    """,
    """
    CREATE TABLE IF NOT EXISTS product_unit_conversions (
      conversion_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
      unit_code VARCHAR(20) NOT NULL,
      factor_to_base NUMERIC(14,4) NOT NULL CHECK (factor_to_base > 0),
      UNIQUE(product_id, unit_code)
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS user_warehouses (
      user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      warehouse_id BIGINT NOT NULL REFERENCES warehouses(warehouse_id) ON DELETE CASCADE,
      assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(user_id, warehouse_id)
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS transfer_requests (
      transfer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      transaction_id BIGINT UNIQUE REFERENCES stock_transactions(transaction_id) ON DELETE RESTRICT,
      product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
      source_location_id BIGINT NOT NULL REFERENCES locations(location_id) ON DELETE RESTRICT,
      destination_location_id BIGINT NOT NULL REFERENCES locations(location_id) ON DELETE RESTRICT,
      quantity NUMERIC(12,2) NOT NULL CHECK(quantity > 0),
      requested_by BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
      received_by BIGINT REFERENCES users(user_id) ON DELETE RESTRICT,
      status VARCHAR(20) NOT NULL DEFAULT 'IN_TRANSIT'
        CHECK(status IN ('IN_TRANSIT','RECEIVED','CANCELLED')),
      notes TEXT,
      request_key UUID NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      received_at TIMESTAMPTZ,
      CHECK(source_location_id <> destination_location_id)
    )
    """,
    """
    CREATE INDEX IF NOT EXISTS idx_transfer_requests_status
      ON transfer_requests(status, created_at DESC)
    """,
    """
    CREATE TABLE IF NOT EXISTS transfer_batch_allocations (
      allocation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      transfer_id BIGINT NOT NULL REFERENCES transfer_requests(transfer_id) ON DELETE CASCADE,
      batch_code VARCHAR(100) NOT NULL,
      expiry_date DATE,
      quantity NUMERIC(12,2) NOT NULL CHECK(quantity > 0)
    )
    """,
    """
    INSERT INTO locations (warehouse_id, location_code, description)
    SELECT warehouse_id, 'KARANTINA', 'Hasarlı ürünler için karantina alanı'
    FROM warehouses WHERE is_active = TRUE
    ORDER BY warehouse_id LIMIT 1
    ON CONFLICT (warehouse_id, location_code) DO NOTHING
    """,
    """
    INSERT INTO product_unit_conversions(product_id, unit_code, factor_to_base)
    SELECT product_id, unit, 1 FROM products
    ON CONFLICT(product_id, unit_code) DO NOTHING
    """,
]

with psycopg.connect(database_url) as conn:
    conn.execute("ALTER TABLE stock_counts ADD COLUMN IF NOT EXISTS request_key UUID")
    conn.execute("""
        UPDATE stock_counts SET request_key = gen_random_uuid()
        WHERE request_key IS NULL
    """)
    conn.execute("ALTER TABLE stock_counts ALTER COLUMN request_key SET NOT NULL")
    conn.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS uq_stock_counts_request_key
        ON stock_counts(request_key)
    """)
    for statement in STATEMENTS:
        conn.execute(statement)
    # Additive audit trigger; existing business data remains untouched.
    from pathlib import Path
    audit_sql = Path(__file__).resolve().parents[1] / "database" / "migrations" / "20261229_reliability_audit.sql"
    conn.execute(audit_sql.read_text(encoding="utf-8"))
    conn.execute("""
        INSERT INTO user_warehouses(user_id,warehouse_id)
        SELECT u.user_id,w.warehouse_id FROM users u CROSS JOIN warehouses w
        WHERE u.role='STAFF' AND u.is_active=TRUE AND w.is_active=TRUE
        ON CONFLICT DO NOTHING
    """)
    conn.execute("""
        INSERT INTO product_batches(product_id,location_id,batch_code,expiry_date,quantity)
        SELECT product_id,location_id,
               'LEGACY-' || product_id::text || '-' || location_id::text,
               NULL,quantity
        FROM stock WHERE quantity>0
        ON CONFLICT(product_id,location_id,batch_code) DO NOTHING
    """)

print("Database migrations completed.")
