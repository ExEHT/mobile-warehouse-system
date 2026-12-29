-- HBN Tech: additive audit trail for committed stock transactions.
-- Safe to run repeatedly; does not rewrite existing stock or transaction rows.
CREATE TABLE IF NOT EXISTS stock_audit_log (
    audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transaction_id BIGINT NOT NULL REFERENCES stock_transactions(transaction_id) ON DELETE RESTRICT,
    actor_user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
    transaction_type VARCHAR(30) NOT NULL,
    source_location_id BIGINT REFERENCES locations(location_id) ON DELETE RESTRICT,
    destination_location_id BIGINT REFERENCES locations(location_id) ON DELETE RESTRICT,
    quantity NUMERIC(12,2) NOT NULL CHECK (quantity > 0),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_stock_audit_recorded_at ON stock_audit_log(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_audit_actor ON stock_audit_log(actor_user_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_stock_audit_product ON stock_audit_log(product_id, recorded_at DESC);

CREATE OR REPLACE FUNCTION write_stock_audit_log() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO stock_audit_log (
        transaction_id, actor_user_id, product_id, transaction_type,
        source_location_id, destination_location_id, quantity
    ) VALUES (
        NEW.transaction_id, NEW.user_id, NEW.product_id, NEW.transaction_type,
        NEW.source_location_id, NEW.destination_location_id, NEW.quantity
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_stock_transaction_audit ON stock_transactions;
CREATE TRIGGER trg_stock_transaction_audit
AFTER INSERT ON stock_transactions
FOR EACH ROW EXECUTE FUNCTION write_stock_audit_log();
