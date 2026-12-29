"""Optional warehouse features: batches, conversions, scoped access and transfer receiving."""
import uuid
from datetime import date, timedelta
from decimal import Decimal

import psycopg
from flask import flash, jsonify, redirect, render_template, request, session, url_for

from app import app, get_db_connection, login_required, manager_required, positive_number, refresh_critical_notification


def _allowed_warehouse_ids(conn, user_id, role):
    if role == "MANAGER":
        return None
    rows = conn.execute(
        "SELECT warehouse_id FROM user_warehouses WHERE user_id=%s",
        (user_id,),
    ).fetchall()
    return {row["warehouse_id"] for row in rows}


def _to_base_quantity(conn, product_id, quantity, unit_code):
    product = conn.execute("SELECT unit FROM products WHERE product_id=%s", (product_id,)).fetchone()
    if not product:
        raise ValueError("Ürün bulunamadı.")
    if not unit_code or unit_code.upper() == product["unit"].upper():
        return quantity
    conversion = conn.execute("""
        SELECT factor_to_base FROM product_unit_conversions
        WHERE product_id=%s AND UPPER(unit_code)=UPPER(%s)
    """, (product_id, unit_code)).fetchone()
    if not conversion:
        raise ValueError("Bu ürün için seçilen birime dönüşüm tanımlanmamış.")
    return quantity * conversion["factor_to_base"]


def _location_allowed(conn, location_id, user_id, role):
    row = conn.execute("""
        SELECT l.warehouse_id FROM locations l
        JOIN warehouses w ON w.warehouse_id=l.warehouse_id
        WHERE l.location_id=%s AND l.is_active=TRUE AND w.is_active=TRUE
    """, (location_id,)).fetchone()
    if not row:
        return False
    if role == "MANAGER":
        return True
    allowed = _allowed_warehouse_ids(conn, user_id, role)
    return bool(allowed and row["warehouse_id"] in allowed)


@app.route("/advanced", methods=["GET"])
@login_required
def advanced_features():
    with get_db_connection() as conn:
        batches = conn.execute("""
            SELECT b.batch_id, p.product_code, p.product_name, l.location_code,
                   b.batch_code, b.expiry_date, b.quantity,
                   CASE WHEN b.expiry_date < CURRENT_DATE THEN 'EXPIRED'
                        WHEN b.expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'SOON'
                        ELSE 'OK' END AS expiry_state
            FROM product_batches b
            JOIN products p ON p.product_id=b.product_id
            JOIN locations l ON l.location_id=b.location_id
            WHERE b.quantity > 0
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                JOIN locations ul ON ul.warehouse_id=uw.warehouse_id
                WHERE uw.user_id=%s AND ul.location_id=b.location_id
              ))
            ORDER BY b.expiry_date NULLS LAST, b.batch_code
        """, (None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
        conversions = conn.execute("""
            SELECT c.conversion_id, p.product_name, p.unit AS base_unit,
                   c.unit_code, c.factor_to_base
            FROM product_unit_conversions c
            JOIN products p ON p.product_id=c.product_id
            ORDER BY p.product_name, c.unit_code
        """).fetchall()
        users = conn.execute("""
            SELECT user_id, full_name, email, role FROM users
            WHERE is_active=TRUE ORDER BY full_name
        """).fetchall() if session.get("role") == "MANAGER" else []
        warehouses = conn.execute("""
            SELECT warehouse_id, warehouse_name, warehouse_code
            FROM warehouses WHERE is_active=TRUE ORDER BY warehouse_name
        """).fetchall() if session.get("role") == "MANAGER" else []
        assignments = conn.execute("""
            SELECT user_id, warehouse_id FROM user_warehouses
        """).fetchall() if session.get("role") == "MANAGER" else []
        transfers = conn.execute("""
            SELECT tr.transfer_id, p.product_name, p.product_code,
                   sl.location_code AS source_code, sw.warehouse_name AS source_warehouse,
                   dl.location_code AS destination_code, dw.warehouse_name AS destination_warehouse,
                   tr.quantity, tr.status, tr.created_at, u.full_name AS requester
            FROM transfer_requests tr
            JOIN products p ON p.product_id=tr.product_id
            JOIN locations sl ON sl.location_id=tr.source_location_id
            JOIN warehouses sw ON sw.warehouse_id=sl.warehouse_id
            JOIN locations dl ON dl.location_id=tr.destination_location_id
            JOIN warehouses dw ON dw.warehouse_id=dl.warehouse_id
            JOIN users u ON u.user_id=tr.requested_by
            WHERE tr.status='IN_TRANSIT'
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                JOIN locations ul ON ul.warehouse_id=uw.warehouse_id
                WHERE uw.user_id=%s AND ul.location_id=tr.destination_location_id
              ))
            ORDER BY tr.created_at
        """, (None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
        products = conn.execute("""
            SELECT product_id, product_code, product_name, unit
            FROM products WHERE is_active=TRUE ORDER BY product_name
        """).fetchall()
        locations = conn.execute("""
            SELECT l.location_id, l.location_code, w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
              ))
            ORDER BY w.warehouse_name,l.location_code
        """, (None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
        all_locations = conn.execute("""
            SELECT l.location_id, l.location_code, w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
            ORDER BY w.warehouse_name,l.location_code
        """).fetchall()
    return render_template(
        "advanced.html", batches=batches, conversions=conversions,
        users=users, warehouses=warehouses, assignments=assignments,
        transfers=transfers, products=products, locations=locations, all_locations=all_locations,
        assignment_pairs={(row["user_id"], row["warehouse_id"]) for row in assignments},
        request_key=str(uuid.uuid4()),
        role=session.get("role"), name=session.get("full_name", "Kullanıcı"),
    )


@app.route("/api/product-lookup")
@login_required
def product_lookup():
    code = request.args.get("code", "").strip()
    if not code:
        return jsonify({"error": "Ürün kodu boş."}), 400
    with get_db_connection() as conn:
        row = conn.execute("""
            SELECT product_id, product_code, product_name, unit
            FROM products WHERE is_active=TRUE AND
              (LOWER(product_code)=LOWER(%s) OR LOWER(COALESCE(barcode,''))=LOWER(%s))
            LIMIT 1
        """, (code, code)).fetchone()
    if not row:
        return jsonify({"error": "Ürün bulunamadı."}), 404
    return jsonify(dict(row))


@app.route("/advanced/batches/receive", methods=["POST"])
@login_required
def receive_batch():
    try:
        product_id = int(request.form.get("product_id", ""))
        location_id = int(request.form.get("location_id", ""))
        batch_code = request.form.get("batch_code", "").strip()
        expiry_raw = request.form.get("expiry_date", "").strip()
        expiry = date.fromisoformat(expiry_raw) if expiry_raw else None
        quantity = positive_number(request.form.get("quantity"))
        unit_code = request.form.get("unit_code", "").strip()
        if not batch_code:
            raise ValueError("Parti/lot kodu zorunludur.")
        if expiry and expiry < date.today():
            raise ValueError("Son kullanma tarihi geçmiş parti stoğa alınamaz.")
        request_key = str(uuid.UUID(request.form.get("request_key", "")))
        with get_db_connection() as conn:
            if not _location_allowed(conn, location_id, session["user_id"], session["role"]):
                raise ValueError("Bu depo için işlem yetkiniz bulunmuyor.")
            quantity = _to_base_quantity(conn, product_id, quantity, unit_code)
            with conn.transaction():
                batch_result = conn.execute("""
                    INSERT INTO product_batches(product_id,location_id,batch_code,expiry_date,quantity,request_key)
                    VALUES(%s,%s,%s,%s,%s,%s)
                    ON CONFLICT(product_id,location_id,batch_code)
                    DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                    WHERE product_batches.expiry_date IS NOT DISTINCT FROM EXCLUDED.expiry_date
                """, (product_id, location_id, batch_code, expiry, quantity, request_key))
                if batch_result.rowcount != 1:
                    raise ValueError("Aynı parti kodu farklı son kullanma tarihiyle kullanılamaz.")
                conn.execute("""
                    INSERT INTO stock(product_id,location_id,quantity)
                    VALUES(%s,%s,0) ON CONFLICT(product_id,location_id) DO NOTHING
                """, (product_id, location_id))
                conn.execute("""
                    UPDATE stock SET quantity=quantity+%s,updated_at=CURRENT_TIMESTAMP
                    WHERE product_id=%s AND location_id=%s
                """, (quantity, product_id, location_id))
                conn.execute("""
                    INSERT INTO stock_transactions
                    (product_id,user_id,transaction_type,destination_location_id,quantity,description,request_key)
                    VALUES(%s,%s,'IN',%s,%s,%s,%s)
                """, (product_id,session["user_id"],location_id,quantity,
                      f"Parti girişi: {batch_code}",request_key))
                refresh_critical_notification(conn, product_id, location_id)
        flash("Parti/lot stoğu kaydedildi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Batch receipt failed")
        flash("Parti/lot girişi tamamlanamadı.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/advanced/batches/issue", methods=["POST"])
@login_required
def issue_batch():
    try:
        product_id = int(request.form.get("product_id", ""))
        location_id = int(request.form.get("location_id", ""))
        quantity = positive_number(request.form.get("quantity"))
        unit_code = request.form.get("unit_code", "").strip()
        request_key = str(uuid.UUID(request.form.get("request_key", "")))
        with get_db_connection() as conn:
            quantity = _to_base_quantity(conn, product_id, quantity, unit_code)
            if not _location_allowed(conn, location_id, session["user_id"], session["role"]):
                raise ValueError("Bu depo için işlem yetkiniz bulunmuyor.")
            with conn.transaction():
                stock = conn.execute("""
                    SELECT quantity FROM stock
                    WHERE product_id=%s AND location_id=%s FOR UPDATE
                """, (product_id, location_id)).fetchone()
                if not stock or stock["quantity"] < quantity:
                    raise ValueError("Yetersiz stok.")
                batches = conn.execute("""
                    SELECT batch_id, quantity FROM product_batches
                    WHERE product_id=%s AND location_id=%s AND quantity>0
                      AND (expiry_date IS NULL OR expiry_date>=CURRENT_DATE)
                    ORDER BY expiry_date NULLS LAST, created_at, batch_id
                    FOR UPDATE
                """, (product_id, location_id)).fetchall()
                available = sum((row["quantity"] for row in batches), Decimal("0"))
                if available < quantity:
                    raise ValueError("Süresi geçmemiş parti stokları talep edilen miktarı karşılamıyor.")
                remaining = quantity
                for batch in batches:
                    take = min(remaining, batch["quantity"])
                    if take:
                        conn.execute("UPDATE product_batches SET quantity=quantity-%s WHERE batch_id=%s",
                                     (take, batch["batch_id"]))
                        remaining -= take
                    if remaining == 0:
                        break
                conn.execute("""
                    UPDATE stock SET quantity=quantity-%s,updated_at=CURRENT_TIMESTAMP
                    WHERE product_id=%s AND location_id=%s
                """, (quantity, product_id, location_id))
                conn.execute("""
                    INSERT INTO stock_transactions
                    (product_id,user_id,transaction_type,source_location_id,quantity,description,request_key)
                    VALUES(%s,%s,'OUT',%s,%s,'FEFO parti çıkışı',%s)
                """, (product_id,session["user_id"],location_id,quantity,request_key))
                refresh_critical_notification(conn, product_id, location_id)
        flash("Parti bazlı çıkış tamamlandı (önce son kullanma tarihi yakın parti).", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except psycopg.errors.UniqueViolation:
        flash("Bu parti çıkış isteği daha önce işlenmiş.", "warning")
    except Exception:
        app.logger.exception("Batch issue failed")
        flash("Parti çıkışı tamamlanamadı.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/advanced/conversions", methods=["POST"])
@manager_required
def save_unit_conversion():
    try:
        product_id = int(request.form.get("product_id", ""))
        unit_code = request.form.get("unit_code", "").strip().upper()
        factor = positive_number(request.form.get("factor_to_base"))
        if not unit_code or len(unit_code) > 20:
            raise ValueError("Birim kodu 1-20 karakter olmalıdır.")
        with get_db_connection() as conn:
            product = conn.execute("SELECT unit FROM products WHERE product_id=%s", (product_id,)).fetchone()
            if not product:
                raise ValueError("Ürün bulunamadı.")
            if unit_code == product["unit"].upper():
                raise ValueError("Temel birim için dönüşüm tanımlanmaz; katsayı 1 kabul edilir.")
            conn.execute("""
                INSERT INTO product_unit_conversions(product_id,unit_code,factor_to_base)
                VALUES(%s,%s,%s)
                ON CONFLICT(product_id,unit_code)
                DO UPDATE SET factor_to_base=EXCLUDED.factor_to_base
            """, (product_id, unit_code, factor))
        flash("Birim dönüşümü kaydedildi. Katsayı, 1 seçili birimin temel birimdeki karşılığıdır.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Unit conversion save failed")
        flash("Birim dönüşümü kaydedilemedi.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/advanced/assignments", methods=["POST"])
@manager_required
def save_warehouse_assignments():
    try:
        user_id = int(request.form.get("user_id", ""))
        warehouse_ids = [int(x) for x in request.form.getlist("warehouse_ids")]
        with get_db_connection() as conn:
            user = conn.execute("SELECT role FROM users WHERE user_id=%s AND is_active=TRUE", (user_id,)).fetchone()
            if not user or user["role"] != "STAFF":
                raise ValueError("Atama yalnızca aktif depo personeline yapılabilir.")
            with conn.transaction():
                conn.execute("DELETE FROM user_warehouses WHERE user_id=%s", (user_id,))
                for warehouse_id in set(warehouse_ids):
                    conn.execute("""
                        INSERT INTO user_warehouses(user_id,warehouse_id)
                        SELECT %s,warehouse_id FROM warehouses
                        WHERE warehouse_id=%s AND is_active=TRUE
                        ON CONFLICT DO NOTHING
                    """, (user_id,warehouse_id))
        flash("Personelin depo erişimleri güncellendi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Warehouse assignment failed")
        flash("Depo erişimleri güncellenemedi.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/transfer-requests", methods=["POST"])
@login_required
def create_transfer_request():
    try:
        product_id = int(request.form.get("product_id", ""))
        source_id = int(request.form.get("source_location_id", ""))
        destination_id = int(request.form.get("destination_location_id", ""))
        quantity = positive_number(request.form.get("quantity"))
        unit_code = request.form.get("unit_code", "").strip()
        request_key = str(uuid.UUID(request.form.get("request_key", "")))
        notes = request.form.get("notes", "").strip() or None
        if source_id == destination_id:
            raise ValueError("Kaynak ve hedef konum aynı olamaz.")
        with get_db_connection() as conn:
            quantity = _to_base_quantity(conn, product_id, quantity, unit_code)
            if not _location_allowed(conn, source_id, session["user_id"], session["role"]):
                raise ValueError("Kaynak depo için yetkiniz yok.")
            with conn.transaction():
                source = conn.execute("""
                    SELECT quantity FROM stock WHERE product_id=%s AND location_id=%s FOR UPDATE
                """, (product_id,source_id)).fetchone()
                if not source or source["quantity"] < quantity:
                    raise ValueError("Kaynak depoda yeterli stok bulunmuyor.")
                batch_total = conn.execute("""
                    SELECT COALESCE(SUM(quantity),0) AS total FROM product_batches
                    WHERE product_id=%s AND location_id=%s
                """, (product_id,source_id)).fetchone()["total"]
                if batch_total < source["quantity"]:
                    conn.execute("""
                        INSERT INTO product_batches(product_id,location_id,batch_code,quantity)
                        VALUES(%s,%s,%s,%s)
                        ON CONFLICT(product_id,location_id,batch_code)
                        DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                    """, (product_id,source_id,f"LEGACY-{product_id}-{source_id}",
                          source["quantity"]-batch_total))
                target_ok = conn.execute("""
                    SELECT 1 FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
                    WHERE l.location_id=%s AND l.is_active=TRUE AND w.is_active=TRUE
                """, (destination_id,)).fetchone()
                if not target_ok:
                    raise ValueError("Hedef depo/raf aktif değil.")
                batches = conn.execute("""
                    SELECT batch_code, expiry_date, quantity FROM product_batches
                    WHERE product_id=%s AND location_id=%s AND quantity>0
                      AND (expiry_date IS NULL OR expiry_date>=CURRENT_DATE)
                    ORDER BY expiry_date NULLS LAST, created_at, batch_id FOR UPDATE
                """, (product_id,source_id)).fetchall()
                if sum((b["quantity"] for b in batches), Decimal("0")) < quantity:
                    raise ValueError("Transfer için süresi geçmemiş parti stoğu yetersiz.")
                allocations = []
                remaining = quantity
                for batch in batches:
                    take = min(remaining, batch["quantity"])
                    if take:
                        conn.execute("""
                            UPDATE product_batches SET quantity=quantity-%s
                            WHERE product_id=%s AND location_id=%s AND batch_code=%s
                        """, (take,product_id,source_id,batch["batch_code"]))
                        allocations.append((batch["batch_code"],batch["expiry_date"],take))
                        remaining -= take
                    if remaining == 0:
                        break
                conn.execute("""
                    UPDATE stock SET quantity=quantity-%s,updated_at=CURRENT_TIMESTAMP
                    WHERE product_id=%s AND location_id=%s
                """, (quantity,product_id,source_id))
                tx = conn.execute("""
                    INSERT INTO stock_transactions
                    (product_id,user_id,transaction_type,source_location_id,destination_location_id,
                     quantity,description,request_key)
                    VALUES(%s,%s,'TRANSFER',%s,%s,%s,%s,%s) RETURNING transaction_id
                """, (product_id,session["user_id"],source_id,destination_id,quantity,
                      notes or "Hedef depo teslimi bekleniyor",request_key)).fetchone()
                transfer_row = conn.execute("""
                    INSERT INTO transfer_requests
                    (transaction_id,product_id,source_location_id,destination_location_id,
                     quantity,requested_by,notes,request_key)
                    VALUES(%s,%s,%s,%s,%s,%s,%s,%s) RETURNING transfer_id
                """, (tx["transaction_id"],product_id,source_id,destination_id,quantity,
                      session["user_id"],notes,request_key)).fetchone()
                for batch_code, expiry_date, allocated in allocations:
                    conn.execute("""
                        INSERT INTO transfer_batch_allocations
                        (transfer_id,batch_code,expiry_date,quantity)
                        VALUES(%s,%s,%s,%s)
                    """, (transfer_row["transfer_id"],batch_code,expiry_date,allocated))
                refresh_critical_notification(conn,product_id,source_id)
        flash("Transfer yola çıktı. Hedef depo teslim aldığında stoklarına eklenecek.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except psycopg.errors.UniqueViolation:
        flash("Bu transfer isteği daha önce gönderilmiş.", "warning")
    except Exception:
        app.logger.exception("Transfer request failed")
        flash("Transfer isteği oluşturulamadı.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/transfer-requests/<int:transfer_id>/receive", methods=["POST"])
@login_required
def receive_transfer_request(transfer_id):
    try:
        with get_db_connection() as conn:
            with conn.transaction():
                transfer = conn.execute("""
                    SELECT * FROM transfer_requests WHERE transfer_id=%s FOR UPDATE
                """, (transfer_id,)).fetchone()
                if not transfer or transfer["status"] != "IN_TRANSIT":
                    raise ValueError("Bekleyen transfer bulunamadı veya daha önce teslim alınmış.")
                if not _location_allowed(conn, transfer["destination_location_id"],
                                         session["user_id"], session["role"]):
                    raise ValueError("Hedef depo için teslim alma yetkiniz bulunmuyor.")
                conn.execute("""
                    INSERT INTO stock(product_id,location_id,quantity)
                    VALUES(%s,%s,0) ON CONFLICT(product_id,location_id) DO NOTHING
                """, (transfer["product_id"],transfer["destination_location_id"]))
                conn.execute("""
                    UPDATE stock SET quantity=quantity+%s,updated_at=CURRENT_TIMESTAMP
                    WHERE product_id=%s AND location_id=%s
                """, (transfer["quantity"],transfer["product_id"],transfer["destination_location_id"]))
                allocations = conn.execute("""
                    SELECT batch_code,expiry_date,quantity FROM transfer_batch_allocations
                    WHERE transfer_id=%s ORDER BY allocation_id
                """, (transfer_id,)).fetchall()
                for allocation in allocations:
                    conn.execute("""
                        INSERT INTO product_batches(product_id,location_id,batch_code,expiry_date,quantity)
                        VALUES(%s,%s,%s,%s,%s)
                        ON CONFLICT(product_id,location_id,batch_code)
                        DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                    """, (transfer["product_id"],transfer["destination_location_id"],
                          allocation["batch_code"],allocation["expiry_date"],allocation["quantity"]))
                conn.execute("""
                    UPDATE transfer_requests SET status='RECEIVED',received_by=%s,
                      received_at=CURRENT_TIMESTAMP WHERE transfer_id=%s
                """, (session["user_id"],transfer_id))
                refresh_critical_notification(conn,transfer["product_id"],transfer["destination_location_id"])
        flash("Transfer teslim alındı ve hedef stok güncellendi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Transfer receive failed")
        flash("Transfer teslim alma işlemi tamamlanamadı.", "error")
    return redirect(url_for("advanced_features"))


@app.route("/advanced/expired")
@login_required
def expired_batches():
    with get_db_connection() as conn:
        rows = conn.execute("""
            SELECT p.product_code,p.product_name,l.location_code,b.batch_code,
                   b.expiry_date,b.quantity
            FROM product_batches b JOIN products p ON p.product_id=b.product_id
            JOIN locations l ON l.location_id=b.location_id
            WHERE b.quantity>0 AND b.expiry_date<CURRENT_DATE
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=(
                    SELECT warehouse_id FROM locations WHERE location_id=b.location_id
                )
              ))
            ORDER BY b.expiry_date
        """, (None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
    return jsonify([dict(row) for row in rows])


@app.before_request
def enforce_staff_warehouse_scope():
    if request.method != "POST" or session.get("role") != "STAFF":
        return None
    endpoint = request.endpoint or ""
    location_fields = {
        "operations": ("location_id",),
        "transfer": ("source_location_id", "destination_location_id"),
        "counts": ("location_id",),
        "receive_batch": ("location_id",),
        "issue_batch": ("location_id",),
        "create_transfer_request": ("source_location_id",),
    }
    fields = location_fields.get(endpoint, ())
    if not fields:
        return None
    try:
        with get_db_connection() as conn:
            for field in fields:
                value = request.form.get(field, "")
                if not value.isdigit() or not _location_allowed(
                    conn, int(value), session["user_id"], session["role"]
                ):
                    flash("Bu depo/raf için erişim yetkiniz bulunmuyor.", "error")
                    return redirect(url_for("dashboard"))
    except Exception:
        app.logger.exception("Warehouse access validation failed")
        return "Depo erişimi doğrulanamadı.", 503
    return None


@app.route("/advanced/barcode", methods=["POST"])
@manager_required
def save_product_barcode():
    try:
        product_id = int(request.form.get("product_id", ""))
        barcode = request.form.get("barcode", "").strip()
        if not barcode or len(barcode) > 100:
            raise ValueError("Barkod 1-100 karakter olmalıdır.")
        with get_db_connection() as conn:
            result = conn.execute(
                "UPDATE products SET barcode=%s WHERE product_id=%s AND is_active=TRUE",
                (barcode, product_id),
            )
            if result.rowcount != 1:
                raise ValueError("Aktif ürün bulunamadı.")
        flash("Ürün barkodu kaydedildi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except psycopg.errors.UniqueViolation:
        flash("Bu barkod başka bir ürüne atanmış.", "error")
    except Exception:
        app.logger.exception("Barcode save failed")
        flash("Barkod kaydedilemedi.", "error")
    return redirect(url_for("advanced_features"))
