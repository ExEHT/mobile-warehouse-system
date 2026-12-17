
-- =====================================================
-- MOBILE WAREHOUSE AND INVENTORY TRACKING SYSTEM
-- Database Schema
-- PostgreSQL
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('STAFF', 'MANAGER')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    product_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_code VARCHAR(50) NOT NULL UNIQUE,
    product_name VARCHAR(150) NOT NULL,
    unit VARCHAR(20) NOT NULL,
    description TEXT,
    barcode VARCHAR(100) UNIQUE,
    shelf_life_days INTEGER,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS warehouses (
    warehouse_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    warehouse_code VARCHAR(30) NOT NULL UNIQUE,
    warehouse_name VARCHAR(100) NOT NULL,
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS locations (
    location_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    warehouse_id BIGINT NOT NULL
        REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT,
    location_code VARCHAR(50) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (warehouse_id, location_code),
    UNIQUE (location_id, warehouse_id)
);

CREATE TABLE IF NOT EXISTS stock (
    stock_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL
        REFERENCES products(product_id) ON DELETE RESTRICT,
    location_id BIGINT NOT NULL
        REFERENCES locations(location_id) ON DELETE RESTRICT,
    quantity NUMERIC(12,2) NOT NULL DEFAULT 0
        CHECK (quantity >= 0),
    critical_level NUMERIC(12,2) NOT NULL DEFAULT 0
        CHECK (critical_level >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (product_id, location_id)
);

CREATE TABLE IF NOT EXISTS stock_transactions (
    transaction_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL
        REFERENCES products(product_id) ON DELETE RESTRICT,
    user_id BIGINT NOT NULL
        REFERENCES users(user_id) ON DELETE RESTRICT,
    transaction_type VARCHAR(20) NOT NULL
        CHECK (transaction_type IN ('IN', 'OUT', 'TRANSFER')),
    source_location_id BIGINT
        REFERENCES locations(location_id) ON DELETE RESTRICT,
    destination_location_id BIGINT
        REFERENCES locations(location_id) ON DELETE RESTRICT,
    quantity NUMERIC(12,2) NOT NULL
        CHECK (quantity > 0),
    description TEXT,
    request_key UUID NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (
        (transaction_type = 'IN'
            AND source_location_id IS NULL
            AND destination_location_id IS NOT NULL)
        OR
        (transaction_type = 'OUT'
            AND source_location_id IS NOT NULL
            AND destination_location_id IS NULL)
        OR
        (transaction_type = 'TRANSFER'
            AND source_location_id IS NOT NULL
            AND destination_location_id IS NOT NULL
            AND source_location_id <> destination_location_id)
    )
);

CREATE TABLE IF NOT EXISTS stock_counts (
    count_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL
        REFERENCES products(product_id) ON DELETE RESTRICT,
    location_id BIGINT NOT NULL
        REFERENCES locations(location_id) ON DELETE RESTRICT,
    counted_by BIGINT NOT NULL
        REFERENCES users(user_id) ON DELETE RESTRICT,
    system_quantity NUMERIC(12,2) NOT NULL
        CHECK (system_quantity >= 0),
    counted_quantity NUMERIC(12,2) NOT NULL
        CHECK (counted_quantity >= 0),
    difference NUMERIC(12,2) GENERATED ALWAYS AS
        (counted_quantity - system_quantity) STORED,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    approved_by BIGINT
        REFERENCES users(user_id) ON DELETE RESTRICT,
    notes TEXT,
    request_key UUID NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    notification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT
        REFERENCES products(product_id) ON DELETE RESTRICT,
    location_id BIGINT
        REFERENCES locations(location_id) ON DELETE RESTRICT,
    notification_type VARCHAR(30) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS product_batches (
    batch_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    location_id BIGINT NOT NULL REFERENCES locations(location_id) ON DELETE RESTRICT,
    batch_code VARCHAR(100) NOT NULL,
    expiry_date DATE,
    quantity NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK(quantity >= 0),
    request_key UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, location_id, batch_code)
);

CREATE TABLE IF NOT EXISTS product_unit_conversions (
    conversion_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    unit_code VARCHAR(20) NOT NULL,
    factor_to_base NUMERIC(14,4) NOT NULL CHECK(factor_to_base > 0),
    UNIQUE(product_id, unit_code)
);

CREATE TABLE IF NOT EXISTS user_warehouses (
    user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    warehouse_id BIGINT NOT NULL REFERENCES warehouses(warehouse_id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id, warehouse_id)
);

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
);

CREATE TABLE IF NOT EXISTS transfer_batch_allocations (
    allocation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transfer_id BIGINT NOT NULL REFERENCES transfer_requests(transfer_id) ON DELETE CASCADE,
    batch_code VARCHAR(100) NOT NULL,
    expiry_date DATE,
    quantity NUMERIC(12,2) NOT NULL CHECK(quantity > 0)
);

CREATE INDEX IF NOT EXISTS idx_batches_expiry
    ON product_batches(product_id, location_id, expiry_date) WHERE quantity > 0;
CREATE INDEX IF NOT EXISTS idx_transfer_requests_status
    ON transfer_requests(status, created_at DESC);

INSERT INTO product_unit_conversions(product_id,unit_code,factor_to_base)
SELECT product_id, unit, 1 FROM products
ON CONFLICT(product_id,unit_code) DO NOTHING;

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_products_name
    ON products(product_name);

CREATE INDEX IF NOT EXISTS idx_stock_product
    ON stock(product_id);

CREATE INDEX IF NOT EXISTS idx_stock_location
    ON stock(location_id);

CREATE INDEX IF NOT EXISTS idx_transactions_created
    ON stock_transactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_transactions_user
    ON stock_transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_counts_status
    ON stock_counts(status);

CREATE INDEX IF NOT EXISTS idx_notifications_unread
    ON notifications(is_read, created_at DESC);

-- =====================================================
-- END OF DATABASE SCHEMA
-- =====================================================
