import os
import uuid
import hmac
import secrets
from datetime import date
from decimal import Decimal, InvalidOperation
from functools import wraps

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from flask import Flask, abort, flash, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash
from reports_export import bp as report_exports_bp

load_dotenv()

app = Flask(__name__)
app.config.update(
    SECRET_KEY=os.getenv("SECRET_KEY"),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.getenv("SESSION_COOKIE_SECURE", "false").lower() == "true",
    PERMANENT_SESSION_LIFETIME=3600,
)
DATABASE_URL = os.getenv("DATABASE_URL")

@app.before_request
def protect_post_requests():
    if request.method == "POST":
        submitted = request.form.get("csrf_token", "")
        expected = session.get("_csrf_token", "")
        if not submitted or not expected or not hmac.compare_digest(submitted, expected):
            abort(400)


@app.context_processor
def inject_csrf_token():
    def csrf_token():
        if "_csrf_token" not in session:
            session["_csrf_token"] = secrets.token_urlsafe(32)
        return session["_csrf_token"]
    return {
        "csrf_token": csrf_token,
        "name": session.get("full_name", "Kullanıcı"),
        "role": session.get("role", "STAFF"),
    }


if not app.config["SECRET_KEY"]:
    raise RuntimeError("SECRET_KEY environment variable is required.")


def get_db_connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured.")
    return psycopg.connect(DATABASE_URL, row_factory=dict_row, connect_timeout=8)


app.register_blueprint(report_exports_bp)


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            flash("Oturumunuz sona erdi. Lütfen tekrar giriş yapın.", "warning")
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapped


def manager_required(view):
    @wraps(view)
    @login_required
    def wrapped(*args, **kwargs):
        if session.get("role") != "MANAGER":
            flash("Bu işlem için yönetici yetkisi gereklidir.", "error")
            return redirect(url_for("dashboard"))
        return view(*args, **kwargs)
    return wrapped


def positive_number(value, allow_zero=False):
    try:
        number = Decimal(value)
    except (InvalidOperation, TypeError):
        raise ValueError("Geçerli bir miktar girin.")
    if not number.is_finite() or number < 0 or (not allow_zero and number <= 0):
        raise ValueError("Miktar geçersiz.")
    return number


def get_products(cur):
    result = cur.execute("""
        SELECT product_id AS id, product_code AS code, product_name AS name,
               unit, description
        FROM products WHERE is_active = TRUE
        ORDER BY product_name
    """)
    return result.fetchall()


def get_locations(cur):
    if session.get("role") == "MANAGER":
        result = cur.execute("""
            SELECT l.location_id AS id, l.location_code AS code,
                   COALESCE(l.description, l.location_code) AS name,
                   w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id = l.warehouse_id
            WHERE l.is_active = TRUE AND w.is_active = TRUE
            ORDER BY w.warehouse_name, l.location_code
        """)
    else:
        result = cur.execute("""
            SELECT l.location_id AS id, l.location_code AS code,
                   COALESCE(l.description, l.location_code) AS name,
                   w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id = l.warehouse_id
            JOIN user_warehouses uw ON uw.warehouse_id = w.warehouse_id
            WHERE l.is_active = TRUE AND w.is_active = TRUE AND uw.user_id = %s
            ORDER BY w.warehouse_name, l.location_code
        """, (session.get("user_id"),))
    return result.fetchall()


def refresh_critical_notification(conn, product_id, location_id):
    stock_row = conn.execute("""
        SELECT s.quantity, s.critical_level, p.product_name, l.location_code
        FROM stock s
        JOIN products p ON p.product_id = s.product_id
        JOIN locations l ON l.location_id = s.location_id
        WHERE s.product_id = %s AND s.location_id = %s
    """, (product_id, location_id)).fetchone()
    if not stock_row:
        return
    if stock_row["critical_level"] > 0 and stock_row["quantity"] <= stock_row["critical_level"]:
        message = (
            f"Kritik stok: {stock_row['product_name']} / {stock_row['location_code']} "
            f"— mevcut {stock_row['quantity']}, eşik {stock_row['critical_level']}."
        )
        conn.execute("""
            INSERT INTO notifications (product_id, location_id, notification_type, message)
            SELECT %s, %s, 'CRITICAL_STOCK', %s
            WHERE NOT EXISTS (
                SELECT 1 FROM notifications
                WHERE product_id = %s AND location_id = %s
                  AND notification_type = 'CRITICAL_STOCK' AND is_read = FALSE
            )
        """, (product_id, location_id, message, product_id, location_id))
    else:
        conn.execute("""
            UPDATE notifications SET is_read = TRUE
            WHERE product_id = %s AND location_id = %s
              AND notification_type = 'CRITICAL_STOCK' AND is_read = FALSE
        """, (product_id, location_id))


def render_error(code, title, message):
    return render_template(
        "error.html", error_code=code, title=title, message=message
    ), code


@app.route("/health")
def health():
    try:
        with get_db_connection() as conn:
            conn.execute("SELECT 1")
        return {"status": "ok", "database": "connected"}, 200
    except Exception:
        app.logger.exception("Health check failed")
        return {"status": "error", "database": "unavailable"}, 503


@app.route("/")
def index():
    return redirect(url_for("dashboard" if session.get("user_id") else "login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if session.get("user_id"):
        return redirect(url_for("dashboard"))
    error = None
    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        try:
            with get_db_connection() as conn:
                user = conn.execute("""
                    SELECT user_id, full_name, email, password_hash, role
                    FROM users
                    WHERE LOWER(email) = %s AND is_active = TRUE
                """, (email,)).fetchone()
            if user and check_password_hash(user["password_hash"], password):
                session.clear()
                session["user_id"] = user["user_id"]
                session["full_name"] = user["full_name"]
                session["user_name"] = user["full_name"]
                session["role"] = user["role"]
                session["user_role"] = user["role"]
                session.permanent = True
                return redirect(url_for("dashboard"))
            error = "E-posta veya parola hatalı."
        except Exception:
            app.logger.exception("Login failed")
            error = "Giriş işlemi şu anda tamamlanamıyor."
    return render_template("login.html", error=error)


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.route("/dashboard")
@login_required
def dashboard():
    try:
        with get_db_connection() as conn:
            stats = conn.execute("""
                SELECT
                  (SELECT COUNT(*) FROM products WHERE is_active = TRUE) AS product_count,
                  (SELECT COALESCE(SUM(quantity), 0) FROM stock) AS total_stock,
                  (SELECT COUNT(*) FROM stock WHERE critical_level > 0
                    AND quantity <= critical_level) AS critical_count
            """).fetchone()
            notifications = conn.execute("""
            SELECT message, created_at FROM notifications
                WHERE is_read = FALSE ORDER BY created_at DESC LIMIT 10
            """).fetchall() if session.get("role") == "MANAGER" else []
        return render_template(
            "dashboard.html",
            name=session.get("full_name", "Kullanıcı"),
            role=session.get("role", "STAFF"),
            notifications=notifications,
            **stats,
        )
    except Exception:
        app.logger.exception("Dashboard loading failed")
        return render_error(500, "Panel yüklenemedi", "Veritabanı bağlantısını ve şema kurulumunu kontrol edin.")


@app.route("/products", methods=["GET", "POST"])
@login_required
def products():
    if request.method == "POST":
        if session.get("role") != "MANAGER":
            return render_error(403, "Yetkisiz işlem", "Ürün eklemek için yönetici yetkisi gerekir.")
        action = request.form.get("action", "create")
        if action == "toggle_status":
            try:
                product_id = int(request.form.get("product_id", ""))
                with get_db_connection() as conn:
                    product = conn.execute("SELECT is_active FROM products WHERE product_id = %s FOR UPDATE", (product_id,)).fetchone()
                    if not product:
                        raise ValueError("Ürün bulunamadı.")
                    if product["is_active"]:
                        has_stock = conn.execute("SELECT EXISTS(SELECT 1 FROM stock WHERE product_id=%s AND quantity>0)", (product_id,)).fetchone()["exists"]
                        if has_stock:
                            raise ValueError("Stok miktarı bulunan ürün pasife alınamaz. Önce stoğu tüketin veya başka ürüne aktarın.")
                    conn.execute("UPDATE products SET is_active = NOT is_active WHERE product_id=%s", (product_id,))
                flash("Ürün durumu güncellendi.", "success")
            except ValueError as exc:
                flash(str(exc), "error")
            return redirect(url_for("products"))
        code = request.form.get("product_code", "").strip()
        name = request.form.get("product_name", "").strip()
        unit = request.form.get("unit", "").strip()
        barcode = request.form.get("barcode", "").strip() or None
        description = request.form.get("description", "").strip() or None
        if not code or not name or not unit:
            flash("Ürün kodu, adı ve birimi zorunludur.", "error")
        else:
            try:
                with get_db_connection() as conn:
                    conn.execute("""
                        INSERT INTO products (product_code, product_name, unit, description, barcode)
                        VALUES (%s, %s, %s, %s, %s)
                    """, (code, name, unit, description, barcode))
                flash("Ürün başarıyla eklendi.", "success")
            except psycopg.errors.UniqueViolation:
                flash("Ürün kodu veya barkod başka bir üründe kullanılıyor.", "error")
            except Exception:
                app.logger.exception("Product creation failed")
                flash("Ürün kaydedilemedi.", "error")
        return redirect(url_for("products"))

    query = request.args.get("q", "").strip()
    with get_db_connection() as conn:
        if query:
            rows = conn.execute("""
                SELECT product_id, product_code, product_name, unit, is_active
                FROM products
                WHERE product_code ILIKE %s OR product_name ILIKE %s
                ORDER BY product_name
            """, (f"%{query}%", f"%{query}%")).fetchall()
        else:
            rows = conn.execute("""
                SELECT product_id, product_code, product_name, unit, is_active
                FROM products ORDER BY product_name
            """).fetchall()
    return render_template("products.html", products=rows, search_query=query,
                           name=session.get("full_name"), role=session.get("role"))


@app.route("/stock/critical-level", methods=["POST"])
@manager_required
def update_critical_level():
    try:
        product_id = int(request.form.get("product_id", ""))
        location_id = int(request.form.get("location_id", ""))
        critical_level = positive_number(request.form.get("critical_level"), allow_zero=True)
        with get_db_connection() as conn:
            result = conn.execute("""
                UPDATE stock SET critical_level = %s, updated_at = CURRENT_TIMESTAMP
                WHERE product_id = %s AND location_id = %s
            """, (critical_level, product_id, location_id))
            if result.rowcount != 1:
                raise ValueError("Stok kaydı bulunamadı.")
            refresh_critical_notification(conn, product_id, location_id)
        flash("Kritik stok seviyesi güncellendi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Critical level update failed")
        flash("Kritik stok seviyesi güncellenemedi.", "error")
    return redirect(url_for("stock"))


@app.route("/stock")
@login_required
def stock():
    query = request.args.get("q", "").strip()
    with get_db_connection() as conn:
        rows = conn.execute("""
            SELECT p.product_id, l.location_id, p.product_code, p.product_name, p.unit,
                   w.warehouse_name, l.location_code,
                   s.quantity, s.critical_level
            FROM stock s
            JOIN products p ON p.product_id = s.product_id
            JOIN locations l ON l.location_id = s.location_id
            JOIN warehouses w ON w.warehouse_id = l.warehouse_id
            WHERE (%s = '' OR p.product_code ILIKE %s OR p.product_name ILIKE %s)
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
              ))
            ORDER BY p.product_name, w.warehouse_name, l.location_code
        """, (query, f"%{query}%", f"%{query}%",
              None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
    return render_template("stock.html", stock_items=rows, search_query=query,
                           name=session.get("full_name"), role=session.get("role"))


@app.route("/transactions")
@login_required
def transactions():
    query = request.args.get("q", "").strip()
    selected_type = request.args.get("type", "").strip().upper()
    if selected_type not in ("", "IN", "OUT", "TRANSFER"):
        selected_type = ""
    staff_filter = session.get("user_id") if session.get("role") != "MANAGER" else None
    with get_db_connection() as conn:
        rows = conn.execute("""
            SELECT t.transaction_id, p.product_name, p.unit, t.transaction_type,
                   sl.location_code AS source_location,
                   dl.location_code AS destination_location,
                   t.quantity, u.full_name, t.created_at
            FROM stock_transactions t
            JOIN products p ON p.product_id = t.product_id
            JOIN users u ON u.user_id = t.user_id
            LEFT JOIN locations sl ON sl.location_id = t.source_location_id
            LEFT JOIN locations dl ON dl.location_id = t.destination_location_id
            WHERE (%s = '' OR p.product_code ILIKE %s OR p.product_name ILIKE %s)
              AND (%s = '' OR t.transaction_type = %s)
              AND (%s::bigint IS NULL OR t.user_id = %s)
            ORDER BY t.created_at DESC LIMIT 300
        """, (query, f"%{query}%", f"%{query}%", selected_type, selected_type,
              staff_filter, staff_filter)).fetchall()
    return render_template("transactions.html", transactions=rows,
                           search_query=query, selected_type=selected_type,
                           name=session.get("full_name"), role=session.get("role"))


@app.route("/operations", methods=["GET", "POST"])
@login_required
def operations():
    if request.method == "POST":
        transaction_type = request.form.get("transaction_type", "").upper()
        try:
            if transaction_type not in ("IN", "OUT", "DAMAGED_IN"):
                raise ValueError("İşlem türü geçersiz.")
            product_id = int(request.form.get("product_id", ""))
            location_id = int(request.form.get("location_id", ""))
            quantity = positive_number(request.form.get("quantity"))
            unit_code = request.form.get("unit_code", "").strip()
            batch_code = request.form.get("batch_code", "").strip()
            expiry_raw = request.form.get("expiry_date", "").strip()
            expiry = date.fromisoformat(expiry_raw) if expiry_raw else None
            notes = request.form.get("notes", "").strip() or None
            request_key = str(uuid.UUID(request.form.get("request_key", "")))
            quarantine = transaction_type == "DAMAGED_IN"
            if expiry and expiry < date.today():
                raise ValueError("Son kullanma tarihi geçmiş parti stoğa alınamaz.")
            if quarantine:
                if not notes:
                    raise ValueError("Hasarlı ürün kaydı için hasar açıklaması zorunludur.")
                transaction_type = "IN"
                notes = "KARANTİNA / HASARLI ÜRÜN: " + notes
            with get_db_connection() as conn:
                with conn.transaction():
                    allowed_location = conn.execute("""
                        SELECT 1 FROM locations l
                        JOIN warehouses w ON w.warehouse_id=l.warehouse_id
                        WHERE l.location_id=%s AND l.is_active=TRUE AND w.is_active=TRUE
                          AND (%s='MANAGER' OR EXISTS (
                            SELECT 1 FROM user_warehouses uw
                            WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
                          ))
                    """, (location_id, session.get("role"), session["user_id"])).fetchone()
                    if not allowed_location:
                        raise ValueError("Bu depo için işlem yetkiniz bulunmuyor.")
                    product = conn.execute(
                        "SELECT unit FROM products WHERE product_id=%s AND is_active=TRUE",
                        (product_id,),
                    ).fetchone()
                    if not product:
                        raise ValueError("Aktif ürün bulunamadı.")
                    if unit_code and unit_code.upper() != product["unit"].upper():
                        conversion = conn.execute("""
                            SELECT factor_to_base FROM product_unit_conversions
                            WHERE product_id=%s AND UPPER(unit_code)=UPPER(%s)
                        """, (product_id, unit_code)).fetchone()
                        if not conversion:
                            raise ValueError("Bu ürün için seçilen birime dönüşüm tanımlanmamış.")
                        quantity *= conversion["factor_to_base"]
                    if quarantine:
                        location = conn.execute("""
                            SELECT location_id FROM locations
                            WHERE location_id = %s AND is_active = TRUE
                              AND (UPPER(location_code) LIKE 'KARANTINA%%'
                                   OR UPPER(COALESCE(description,'')) LIKE '%%KARANTINA%%')
                        """, (location_id,)).fetchone()
                        if not location:
                            raise ValueError("Hasarlı ürün yalnızca KARANTİNA adlı/etiketli konuma alınabilir.")
                    if transaction_type == "IN":
                        batch_code = batch_code or f"LOT-{request_key[:8]}"
                        batch_result = conn.execute("""
                            INSERT INTO product_batches
                              (product_id,location_id,batch_code,expiry_date,quantity,request_key)
                            VALUES (%s,%s,%s,%s,%s,%s)
                            ON CONFLICT(product_id,location_id,batch_code)
                            DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                            WHERE product_batches.expiry_date IS NOT DISTINCT FROM EXCLUDED.expiry_date
                        """, (product_id,location_id,batch_code,expiry,quantity,request_key))
                        if batch_result.rowcount != 1:
                            raise ValueError("Aynı parti kodu farklı son kullanma tarihiyle kullanılamaz.")
                        conn.execute("""
                            INSERT INTO stock(product_id,location_id,quantity)
                            VALUES(%s,%s,0) ON CONFLICT(product_id,location_id) DO NOTHING
                        """, (product_id,location_id))
                        conn.execute("""
                            UPDATE stock SET quantity=quantity+%s,updated_at=CURRENT_TIMESTAMP
                            WHERE product_id=%s AND location_id=%s
                        """, (quantity,product_id,location_id))
                        source_id, destination_id = None, location_id
                    else:
                        row = conn.execute("""
                            SELECT stock_id,quantity FROM stock
                            WHERE product_id=%s AND location_id=%s FOR UPDATE
                        """, (product_id,location_id)).fetchone()
                        if not row or row["quantity"] < quantity:
                            raise ValueError("Yetersiz stok. Çıkış işlemi yapılamadı.")
                        batch_total = conn.execute("""
                            SELECT COALESCE(SUM(quantity),0) AS total FROM product_batches
                            WHERE product_id=%s AND location_id=%s
                        """, (product_id,location_id)).fetchone()["total"]
                        if batch_total < row["quantity"]:
                            legacy_code = f"LEGACY-{product_id}-{location_id}"
                            conn.execute("""
                                INSERT INTO product_batches(product_id,location_id,batch_code,quantity)
                                VALUES(%s,%s,%s,%s)
                                ON CONFLICT(product_id,location_id,batch_code)
                                DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                            """, (product_id,location_id,legacy_code,row["quantity"]-batch_total))
                        batches = conn.execute("""
                            SELECT batch_id,quantity FROM product_batches
                            WHERE product_id=%s AND location_id=%s AND quantity>0
                              AND (expiry_date IS NULL OR expiry_date>=CURRENT_DATE)
                            ORDER BY expiry_date NULLS LAST,created_at,batch_id FOR UPDATE
                        """, (product_id,location_id)).fetchall()
                        available = sum((item["quantity"] for item in batches), Decimal("0"))
                        if available < quantity:
                            raise ValueError("Süresi geçmemiş parti stoğu yetersiz.")
                        remaining = quantity
                        for batch in batches:
                            take = min(remaining,batch["quantity"])
                            if take:
                                conn.execute("UPDATE product_batches SET quantity=quantity-%s WHERE batch_id=%s",
                                             (take,batch["batch_id"]))
                                remaining -= take
                            if remaining == 0:
                                break
                        conn.execute("""
                            UPDATE stock SET quantity=quantity-%s,updated_at=CURRENT_TIMESTAMP
                            WHERE stock_id=%s
                        """, (quantity,row["stock_id"]))
                        source_id, destination_id = location_id, None
                    conn.execute("""
                        INSERT INTO stock_transactions
                            (product_id,user_id,transaction_type,source_location_id,
                             destination_location_id,quantity,description,request_key)
                        VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                    """, (product_id,session["user_id"],transaction_type,
                          source_id,destination_id,quantity,notes,request_key))
                    refresh_critical_notification(conn,product_id,location_id)
            flash("Stok işlemi başarıyla kaydedildi.", "success")
        except ValueError as exc:
            flash(str(exc), "error")
        except psycopg.errors.UniqueViolation:
            flash("Bu işlem daha önce kaydedilmiş. Stok hareketlerini kontrol edin.", "warning")
        except Exception:
            app.logger.exception("Stock operation failed")
            flash("Stok işlemi kaydedilemedi.", "error")
        return redirect(url_for("operations"))

    with get_db_connection() as conn:
        products_list = get_products(conn)
        locations_list = get_locations(conn)
    return render_template("operations.html", products=products_list,
                           locations=locations_list, request_key=str(uuid.uuid4()),
                           name=session.get("full_name"), role=session.get("role"))


@app.route("/transfer", methods=["GET", "POST"])
@login_required
def transfer():
    if request.method == "POST":
        flash("Transferler artık hedef depo teslim onayıyla Gelişmiş Depo İşlemleri üzerinden yürütülür.", "warning")
        return redirect(url_for("advanced_features"))

    with get_db_connection() as conn:
        products_list = get_products(conn)
        locations_list = get_locations(conn)
        all_locations = conn.execute("""
            SELECT l.location_id AS id,l.location_code AS code,
                   COALESCE(l.description,l.location_code) AS name,w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
            ORDER BY w.warehouse_name,l.location_code
        """).fetchall()
    return render_template("transfer.html", products=products_list, locations=locations_list,
                           all_locations=all_locations,
                           request_key=str(uuid.uuid4()), name=session.get("full_name"),
                           role=session.get("role"))


@app.route("/counts", methods=["GET", "POST"])
@login_required
def counts():
    if request.method == "POST":
        try:
            product_id = int(request.form.get("product_id", ""))
            location_id = int(request.form.get("location_id", ""))
            counted_quantity = positive_number(request.form.get("counted_quantity"), allow_zero=True)
            notes = request.form.get("notes", "").strip() or None
            if not notes:
                raise ValueError("Sayım kaydı için açıklama zorunludur.")
            request_key = str(uuid.UUID(request.form.get("request_key", "")))
            with get_db_connection() as conn:
                with conn.transaction():
                    row = conn.execute("""
                        SELECT quantity FROM stock
                        WHERE product_id = %s AND location_id = %s FOR UPDATE
                    """, (product_id, location_id)).fetchone()
                    system_quantity = row["quantity"] if row else Decimal("0")
                    conn.execute("""
                        INSERT INTO stock_counts
                            (product_id, location_id, counted_by, system_quantity,
                             counted_quantity, notes, request_key)
                        VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """, (product_id, location_id, session["user_id"],
                          system_quantity, counted_quantity, notes, request_key))
            flash("Sayım kaydı oluşturuldu. Yönetici onayı bekleniyor.", "success")
        except ValueError as exc:
            flash(str(exc), "error")
        except psycopg.errors.UniqueViolation:
            flash("Bu sayım kaydı daha önce gönderilmiş.", "warning")
        except Exception:
            app.logger.exception("Count creation failed")
            flash("Sayım kaydı oluşturulamadı.", "error")
        return redirect(url_for("counts"))

    with get_db_connection() as conn:
        products_list = get_products(conn)
        locations_list = get_locations(conn)
        count_rows = conn.execute("""
            SELECT c.count_id AS id, p.product_name, l.location_code AS location_name,
                   c.system_quantity, c.counted_quantity, c.difference, c.status
            FROM stock_counts c
            JOIN products p ON p.product_id = c.product_id
            JOIN locations l ON l.location_id = c.location_id
            WHERE (%s::bigint IS NULL OR (
                c.counted_by = %s AND EXISTS (
                    SELECT 1 FROM user_warehouses uw
                    WHERE uw.user_id = %s AND uw.warehouse_id = (
                        SELECT warehouse_id FROM locations WHERE location_id = c.location_id
                    )
                )
            ))
            ORDER BY c.created_at DESC LIMIT 200
        """, (None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"),
              None if session.get("role") == "MANAGER" else session.get("user_id"))).fetchall()
        pending = []
        if session.get("role") == "MANAGER":
            pending = conn.execute("""
                SELECT c.count_id AS id, c.product_id, c.location_id,
                       p.product_name, l.location_code AS location_name,
                       c.system_quantity, c.counted_quantity, c.difference
                FROM stock_counts c
                JOIN products p ON p.product_id = c.product_id
                JOIN locations l ON l.location_id = c.location_id
                WHERE c.status = 'PENDING' ORDER BY c.created_at
            """).fetchall()
    return render_template("counts.html", products=products_list, locations=locations_list,
                           counts=count_rows, pending_counts=pending,
                           role=session.get("role"), request_key=str(uuid.uuid4()),
                           name=session.get("full_name"))


def process_count_decision(count_id, approve):
    with get_db_connection() as conn:
        with conn.transaction():
            count = conn.execute("""
                SELECT * FROM stock_counts WHERE count_id = %s FOR UPDATE
            """, (count_id,)).fetchone()
            if not count or count["status"] != "PENDING":
                raise ValueError("Sayım kaydı bulunamadı veya daha önce işlenmiş.")
            if approve:
                conn.execute("""
                    INSERT INTO stock (product_id, location_id, quantity)
                    VALUES (%s, %s, 0)
                    ON CONFLICT (product_id, location_id) DO NOTHING
                """, (count["product_id"], count["location_id"]))
                stock_row = conn.execute("""
                    SELECT stock_id, quantity FROM stock
                    WHERE product_id = %s AND location_id = %s FOR UPDATE
                """, (count["product_id"], count["location_id"])).fetchone()
                difference = count["counted_quantity"] - stock_row["quantity"]
                conn.execute("""
                    UPDATE stock SET quantity = %s, updated_at = CURRENT_TIMESTAMP
                    WHERE stock_id = %s
                """, (count["counted_quantity"], stock_row["stock_id"]))
                batch_total = conn.execute("""
                    SELECT COALESCE(SUM(quantity),0) AS total FROM product_batches
                    WHERE product_id=%s AND location_id=%s
                """, (count["product_id"],count["location_id"])).fetchone()["total"]
                if batch_total < stock_row["quantity"]:
                    conn.execute("""
                        INSERT INTO product_batches(product_id,location_id,batch_code,quantity)
                        VALUES(%s,%s,%s,%s)
                        ON CONFLICT(product_id,location_id,batch_code)
                        DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                    """, (count["product_id"],count["location_id"],
                          f"LEGACY-{count['product_id']}-{count['location_id']}",
                          stock_row["quantity"]-batch_total))
                if difference > 0:
                    conn.execute("""
                        INSERT INTO product_batches(product_id,location_id,batch_code,quantity)
                        VALUES(%s,%s,%s,%s)
                        ON CONFLICT(product_id,location_id,batch_code)
                        DO UPDATE SET quantity=product_batches.quantity+EXCLUDED.quantity
                    """, (count["product_id"],count["location_id"],
                          f"COUNT-ADJUST-{count_id}",difference))
                elif difference < 0:
                    remaining_to_remove = abs(difference)
                    batches_to_adjust = conn.execute("""
                        SELECT batch_id,quantity FROM product_batches
                        WHERE product_id=%s AND location_id=%s AND quantity>0
                        ORDER BY expiry_date NULLS FIRST,created_at,batch_id FOR UPDATE
                    """, (count["product_id"],count["location_id"])).fetchall()
                    for batch in batches_to_adjust:
                        take = min(remaining_to_remove,batch["quantity"])
                        if take:
                            conn.execute("UPDATE product_batches SET quantity=quantity-%s WHERE batch_id=%s",
                                         (take,batch["batch_id"]))
                            remaining_to_remove -= take
                        if remaining_to_remove == 0:
                            break
                refresh_critical_notification(conn, count["product_id"], count["location_id"])
                if difference > 0:
                    t_type, source, destination, amount = "IN", None, count["location_id"], difference
                elif difference < 0:
                    t_type, source, destination, amount = "OUT", count["location_id"], None, abs(difference)
                else:
                    t_type, source, destination, amount = None, None, None, None
                if t_type:
                    conn.execute("""
                        INSERT INTO stock_transactions
                            (product_id, user_id, transaction_type, source_location_id,
                             destination_location_id, quantity, description, request_key)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                    """, (count["product_id"], session["user_id"], t_type,
                          source, destination, amount,
                          f"Onaylı stok sayımı #{count_id}", uuid.uuid4()))
                status = "APPROVED"
            else:
                status = "REJECTED"
            conn.execute("""
                UPDATE stock_counts SET status = %s, approved_by = %s
                WHERE count_id = %s
            """, (status, session["user_id"], count_id))


@app.route("/counts/<int:count_id>/approve", methods=["POST"])
@manager_required
def approve_count(count_id):
    try:
        process_count_decision(count_id, True)
        flash("Sayım onaylandı ve stok miktarı güncellendi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Count approval failed")
        flash("Sayım onaylanamadı.", "error")
    return redirect(url_for("counts"))


@app.route("/counts/<int:count_id>/reject", methods=["POST"])
@manager_required
def reject_count(count_id):
    try:
        process_count_decision(count_id, False)
        flash("Sayım reddedildi.", "success")
    except ValueError as exc:
        flash(str(exc), "error")
    except Exception:
        app.logger.exception("Count rejection failed")
        flash("Sayım reddedilemedi.", "error")
    return redirect(url_for("counts"))


@app.route("/users", methods=["GET", "POST"])
@manager_required
def users():
    if request.method == "POST":
        full_name = request.form.get("full_name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        role = request.form.get("role", "").upper()
        if not full_name or not email or len(password) < 10 or role not in ("STAFF", "MANAGER"):
            flash("Bilgileri kontrol edin. Parola en az 10 karakter olmalıdır.", "error")
        else:
            try:
                with get_db_connection() as conn:
                    conn.execute("""
                        INSERT INTO users (full_name, email, password_hash, role)
                        VALUES (%s, %s, %s, %s)
                    """, (full_name, email, generate_password_hash(password), role))
                flash("Kullanıcı oluşturuldu.", "success")
            except psycopg.errors.UniqueViolation:
                flash("Bu e-posta adresi zaten kayıtlı.", "error")
            except Exception:
                app.logger.exception("User creation failed")
                flash("Kullanıcı oluşturulamadı.", "error")
        return redirect(url_for("users"))
    with get_db_connection() as conn:
        user_rows = conn.execute("""
            SELECT full_name, email, role, is_active, created_at
            FROM users ORDER BY created_at DESC
        """).fetchall()
    return render_template("users.html", users=user_rows)


@app.route("/reports")
@manager_required
def reports():
    start_date = request.args.get("start_date", "")
    end_date = request.args.get("end_date", "")
    transaction_type = request.args.get("transaction_type", "").upper()
    if transaction_type not in ("", "IN", "OUT", "TRANSFER"):
        transaction_type = ""
    try:
        start_value = date.fromisoformat(start_date) if start_date else None
        end_value = date.fromisoformat(end_date) if end_date else None
        if start_value and end_value and start_value > end_value:
            raise ValueError
    except ValueError:
        flash("Tarih aralığı geçersiz.", "error")
        return redirect(url_for("reports"))
    with get_db_connection() as conn:
        stats = conn.execute("""
            SELECT
              (SELECT COUNT(*) FROM products WHERE is_active = TRUE) AS product_count,
              (SELECT COALESCE(SUM(quantity), 0) FROM stock) AS total_stock,
              (SELECT COUNT(DISTINCT product_id) FROM stock
                WHERE critical_level > 0 AND quantity <= critical_level) AS critical_count,
              (SELECT COUNT(*) FROM stock_transactions
                WHERE (%s::date IS NULL OR created_at::date >= %s::date)
                  AND (%s::date IS NULL OR created_at::date <= %s::date)
                  AND (%s = '' OR transaction_type = %s)) AS transaction_count
        """, (start_value, start_value, end_value, end_value,
              transaction_type, transaction_type)).fetchone()
        report_rows = conn.execute("""
            SELECT t.created_at, p.product_name, t.transaction_type,
                   t.quantity, u.full_name AS user_name
            FROM stock_transactions t
            JOIN products p ON p.product_id = t.product_id
            JOIN users u ON u.user_id = t.user_id
            WHERE (%s::date IS NULL OR t.created_at::date >= %s::date)
              AND (%s::date IS NULL OR t.created_at::date <= %s::date)
              AND (%s = '' OR t.transaction_type = %s)
            ORDER BY t.created_at DESC LIMIT 300
        """, (start_value, start_value, end_value, end_value,
              transaction_type, transaction_type)).fetchall()
        critical_rows = conn.execute("""
            SELECT p.product_code AS code,
                   p.product_name || ' (' || w.warehouse_name || ' / ' ||
                       l.location_code || ')' AS name,
                   s.quantity AS current_stock,
                   s.critical_level AS minimum_stock
            FROM stock s
            JOIN products p ON p.product_id = s.product_id
            JOIN locations l ON l.location_id = s.location_id
            JOIN warehouses w ON w.warehouse_id = l.warehouse_id
            WHERE s.critical_level > 0
              AND s.quantity <= s.critical_level
            ORDER BY p.product_name, w.warehouse_name, l.location_code
        """).fetchall()
    return render_template("reports.html", **stats, transactions=report_rows,
                           critical_products=critical_rows, start_date=start_date,
                           end_date=end_date, transaction_type=transaction_type)


@app.route("/locations", methods=["GET", "POST"])
@login_required
def locations():
    if request.method == "POST":
        if session.get("role") != "MANAGER":
            return render_error(403, "Yetkisiz işlem", "Depo ve raf oluşturmak için yönetici yetkisi gerekir.")
        action = request.form.get("action")
        try:
            with get_db_connection() as conn:
                if action == "create_warehouse":
                    code = request.form.get("warehouse_code", "").strip()
                    name = request.form.get("warehouse_name", "").strip()
                    address = request.form.get("warehouse_address", "").strip() or None
                    if not code or not name:
                        raise ValueError("Depo kodu ve adı zorunludur.")
                    conn.execute("""
                        INSERT INTO warehouses (warehouse_code, warehouse_name, address)
                        VALUES (%s, %s, %s)
                    """, (code, name, address))
                    flash("Depo oluşturuldu.", "success")
                elif action == "toggle_location":
                    location_id = int(request.form.get("location_id", ""))
                    row = conn.execute("SELECT is_active FROM locations WHERE location_id=%s FOR UPDATE", (location_id,)).fetchone()
                    if not row:
                        raise ValueError("Konum bulunamadı.")
                    if row["is_active"]:
                        has_stock = conn.execute("SELECT EXISTS(SELECT 1 FROM stock WHERE location_id=%s AND quantity>0)", (location_id,)).fetchone()["exists"]
                        has_transfer = conn.execute("""
                            SELECT EXISTS(SELECT 1 FROM transfer_requests
                            WHERE status='IN_TRANSIT' AND
                              (source_location_id=%s OR destination_location_id=%s))
                        """, (location_id,location_id)).fetchone()["exists"]
                        has_count = conn.execute("""
                            SELECT EXISTS(SELECT 1 FROM stock_counts
                            WHERE location_id=%s AND status='PENDING')
                        """, (location_id,)).fetchone()["exists"]
                        if has_stock or has_transfer or has_count:
                            raise ValueError("Stok, bekleyen transfer veya sayım bulunan konum pasife alınamaz.")
                    conn.execute("UPDATE locations SET is_active=NOT is_active WHERE location_id=%s", (location_id,))
                    flash("Konum durumu güncellendi.", "success")
                elif action == "toggle_warehouse":
                    warehouse_id = int(request.form.get("warehouse_id", ""))
                    row = conn.execute("SELECT is_active FROM warehouses WHERE warehouse_id=%s FOR UPDATE", (warehouse_id,)).fetchone()
                    if not row:
                        raise ValueError("Depo bulunamadı.")
                    if row["is_active"]:
                        has_stock = conn.execute("""
                            SELECT EXISTS(SELECT 1 FROM stock s JOIN locations l ON l.location_id=s.location_id
                            WHERE l.warehouse_id=%s AND s.quantity>0)
                        """, (warehouse_id,)).fetchone()["exists"]
                        has_transfer = conn.execute("""
                            SELECT EXISTS(SELECT 1 FROM transfer_requests tr
                            JOIN locations l ON l.location_id=tr.source_location_id OR l.location_id=tr.destination_location_id
                            WHERE tr.status='IN_TRANSIT' AND l.warehouse_id=%s)
                        """, (warehouse_id,)).fetchone()["exists"]
                        has_count = conn.execute("""
                            SELECT EXISTS(SELECT 1 FROM stock_counts c
                            JOIN locations l ON l.location_id=c.location_id
                            WHERE l.warehouse_id=%s AND c.status='PENDING')
                        """, (warehouse_id,)).fetchone()["exists"]
                        if has_stock or has_transfer or has_count:
                            raise ValueError("Stok, bekleyen transfer veya sayım bulunan depo pasife alınamaz.")
                    conn.execute("UPDATE warehouses SET is_active=NOT is_active WHERE warehouse_id=%s", (warehouse_id,))
                    flash("Depo durumu güncellendi.", "success")
                elif action == "create_location":
                    warehouse_id = int(request.form.get("warehouse_id", ""))
                    code = request.form.get("location_code", "").strip()
                    name = request.form.get("location_name", "").strip()
                    if not code or not name:
                        raise ValueError("Konum kodu ve adı zorunludur.")
                    conn.execute("""
                        INSERT INTO locations (warehouse_id, location_code, description)
                        VALUES (%s, %s, %s)
                    """, (warehouse_id, code, name))
                    flash("Raf/konum oluşturuldu.", "success")
                else:
                    raise ValueError("İşlem türü geçersiz.")
        except ValueError as exc:
            flash(str(exc), "error")
        except psycopg.errors.UniqueViolation:
            flash("Bu depo veya konum kodu zaten kullanılıyor.", "error")
        except Exception:
            app.logger.exception("Location management failed")
            flash("Depo veya konum kaydedilemedi.", "error")
        return redirect(url_for("locations"))
    with get_db_connection() as conn:
        staff_id = None if session.get("role") == "MANAGER" else session.get("user_id")
        warehouses = conn.execute("""
            SELECT w.warehouse_id AS id, w.warehouse_code AS code,
                   w.warehouse_name AS name, w.address, w.is_active
            FROM warehouses w
            WHERE (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
            ))
            ORDER BY w.warehouse_name
        """, (staff_id, staff_id)).fetchall()
        location_rows = conn.execute("""
            SELECT l.location_id AS id, l.location_code AS code,
                   COALESCE(l.description, l.location_code) AS name,
                   l.is_active, w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id = l.warehouse_id
            WHERE (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
            ))
            ORDER BY w.warehouse_name, l.location_code
        """, (staff_id, staff_id)).fetchall()
    return render_template("locations.html", warehouses=warehouses,
                           locations=location_rows, role=session.get("role"))


@app.errorhandler(403)
def forbidden(_error):
    return render_error(403, "Erişim engellendi", "Bu sayfaya erişim yetkiniz bulunmuyor.")


@app.errorhandler(404)
def not_found(_error):
    return render_error(404, "Sayfa bulunamadı", "Aradığınız sayfa mevcut değil.")


@app.errorhandler(500)
def internal_error(_error):
    return render_error(500, "Sunucu hatası", "Beklenmeyen bir hata oluştu.")


if __name__ == "__main__":
    if not app.config["SECRET_KEY"]:
        raise RuntimeError("SECRET_KEY environment variable is required.")
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=False)


# Register optional batch, warehouse-scoped access and transfer receipt routes.
import optional_features  # noqa: E402,F401


@app.route("/api/offline-snapshot")
@login_required
def offline_snapshot():
    if "_csrf_token" not in session:
        session["_csrf_token"] = secrets.token_urlsafe(32)
    user_id = int(session["user_id"])
    role = session.get("role", "STAFF")
    scope_user = None if role == "MANAGER" else user_id
    with get_db_connection() as conn:
        products = conn.execute("""
            SELECT product_id, product_code, product_name, unit, barcode
            FROM products WHERE is_active=TRUE ORDER BY product_name
        """).fetchall()
        locations = conn.execute("""
            SELECT l.location_id, l.location_code, l.description, l.warehouse_id,
                   w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
              ))
            ORDER BY w.warehouse_name,l.location_code
        """, (scope_user, scope_user)).fetchall()
        stock_rows = conn.execute("""
            SELECT s.product_id,s.location_id,s.quantity,s.critical_level,
                   p.product_code,p.product_name,p.unit,l.location_code,w.warehouse_name
            FROM stock s JOIN products p ON p.product_id=s.product_id
            JOIN locations l ON l.location_id=s.location_id
            JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
              AND (%s::bigint IS NULL OR EXISTS (
                SELECT 1 FROM user_warehouses uw
                WHERE uw.user_id=%s AND uw.warehouse_id=w.warehouse_id
              ))
            ORDER BY p.product_name,w.warehouse_name,l.location_code
        """, (scope_user, scope_user)).fetchall()
        transfer_targets = conn.execute("""
            SELECT l.location_id, l.location_code, l.warehouse_id, w.warehouse_name
            FROM locations l JOIN warehouses w ON w.warehouse_id=l.warehouse_id
            WHERE l.is_active=TRUE AND w.is_active=TRUE
            ORDER BY w.warehouse_name,l.location_code
        """).fetchall()
    return jsonify({
        "user_id": user_id,
        "full_name": session.get("full_name", "Kullanıcı"),
        "role": role,
        "csrf_token": session["_csrf_token"],
        "captured_at": date.today().isoformat(),
        "products": [dict(row) for row in products],
        "locations": [dict(row) for row in locations],
        "transfer_targets": [dict(row) for row in transfer_targets],
        "stock": [{**dict(row), "quantity": str(row["quantity"]),
                   "critical_level": str(row["critical_level"])} for row in stock_rows],
    })
