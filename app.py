
import os
from functools import wraps

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv
from flask import (
    Flask,
    flash,
    redirect,
    render_template_string,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash

load_dotenv()

app = Flask(__name__)

app.config.update(
    SECRET_KEY=os.getenv("SECRET_KEY", "development-only-change-me"),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.getenv(
        "SESSION_COOKIE_SECURE", "false"
    ).lower() == "true",
    PERMANENT_SESSION_LIFETIME=3600,
)

DATABASE_URL = os.getenv("DATABASE_URL")


def get_db_connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured.")

    return psycopg.connect(
        DATABASE_URL,
        row_factory=dict_row,
        connect_timeout=5,
    )


def login_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("login"))
        return view(*args, **kwargs)

    return wrapped_view


def manager_required(view):
    @wraps(view)
    @login_required
    def wrapped_view(*args, **kwargs):
        if session.get("role") != "MANAGER":
            flash("Bu işlem için yönetici yetkisi gereklidir.", "error")
            return redirect(url_for("dashboard"))
        return view(*args, **kwargs)

    return wrapped_view


LOGIN_HTML = """
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Depo Takip Sistemi | Giriş</title>
<style>
* { box-sizing: border-box; }
body {
    margin: 0; min-height: 100vh; display: grid;
    place-items: center; padding: 20px;
    font-family: Arial, sans-serif;
    background: #eef2f7; color: #172033;
}
.card {
    width: 100%; max-width: 410px; padding: 32px;
    background: white; border-radius: 16px;
    box-shadow: 0 10px 35px rgba(0,0,0,.08);
}
h1 { margin: 0 0 8px; font-size: 25px; }
p { color: #64748b; line-height: 1.5; }
label { display: block; margin: 18px 0 7px; font-weight: 600; }
input {
    width: 100%; padding: 13px; border: 1px solid #cbd5e1;
    border-radius: 8px; font-size: 16px;
}
button {
    width: 100%; margin-top: 22px; padding: 14px;
    border: 0; border-radius: 8px; background: #1d4ed8;
    color: white; font-size: 16px; font-weight: bold;
    cursor: pointer;
}
button:hover { background: #1e40af; }
.message {
    padding: 11px; margin: 14px 0; border-radius: 8px;
    background: #fee2e2; color: #991b1b;
}
</style>
</head>
<body>
<main class="card">
    <h1>Depo ve Stok Takip</h1>
    <p>Devam etmek için kullanıcı bilgilerinizle giriş yapın.</p>

    {% if error %}
    <div class="message">{{ error }}</div>
    {% endif %}

    <form method="POST">
        <label for="email">E-posta</label>
        <input id="email" name="email" type="email"
               autocomplete="username" required>

        <label for="password">Parola</label>
        <input id="password" name="password" type="password"
               autocomplete="current-password" required>

        <button type="submit">Giriş Yap</button>
    </form>
</main>
</body>
</html>
"""


DASHBOARD_HTML = """
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Depo Takip Sistemi | Panel</title>
<style>
* { box-sizing: border-box; }
body {
    margin: 0; font-family: Arial, sans-serif;
    background: #f1f5f9; color: #172033;
}
header {
    background: #172554; color: white; padding: 20px 5%;
    display: flex; justify-content: space-between;
    align-items: center; gap: 15px; flex-wrap: wrap;
}
header h1 { margin: 0; font-size: 21px; }
header a { color: white; text-decoration: none; }
main { max-width: 1100px; margin: 30px auto; padding: 0 20px; }
.welcome { margin-bottom: 24px; }
.cards {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 18px;
}
.card {
    background: white; border-radius: 12px; padding: 22px;
    box-shadow: 0 4px 15px rgba(0,0,0,.05);
}
.card h3 { margin: 0 0 12px; color: #64748b; font-size: 15px; }
.value { font-size: 30px; font-weight: bold; color: #1d4ed8; }
.notice {
    margin-top: 22px; padding: 16px; background: white;
    border-radius: 10px; color: #475569;
}
.flash {
    padding: 12px; margin-bottom: 15px;
    background: #fee2e2; border-radius: 8px;
}
</style>
</head>
<body>
<header>
    <h1>Mobil Depo ve Stok Takip Sistemi</h1>
    <a href="{{ url_for('logout') }}">Oturumu Kapat</a>
</header>
<main>
    {% with messages = get_flashed_messages() %}
      {% for message in messages %}
        <div class="flash">{{ message }}</div>
      {% endfor %}
    {% endwith %}

    <section class="welcome">
        <h2>Hoş geldiniz, {{ name }}</h2>
        <p>Rol: {{ role }}</p>
    </section>

    <section class="cards">
        <div class="card">
            <h3>Toplam Ürün</h3>
            <div class="value">{{ product_count }}</div>
        </div>
        <div class="card">
            <h3>Toplam Stok</h3>
            <div class="value">{{ total_stock }}</div>
        </div>
        <div class="card">
            <h3>Kritik Stok Kaydı</h3>
            <div class="value">{{ critical_count }}</div>
        </div>
    </section>

    <section class="notice">
        <strong>Hesap yetkisi:</strong> {{ role_label }}.
        <p>Stok işlemleri ve yönetim modülleri sonraki geliştirme
        aşamalarında bu panele eklenecektir.</p>
    </section>
</main>
</body>
</html>
"""


@app.route("/health")
def health():
    try:
        with get_db_connection() as connection:
            connection.execute("SELECT 1")
        return {"status": "ok", "database": "connected"}, 200
    except Exception:
        app.logger.exception("Health check failed")
        return {"status": "error", "database": "unavailable"}, 503


@app.route("/")
def index():
    if "user_id" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if "user_id" in session:
        return redirect(url_for("dashboard"))

    error = None

    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        if not email or not password:
            error = "E-posta ve parola zorunludur."
        else:
            try:
                with get_db_connection() as connection:
                    user = connection.execute(
                        """
                        SELECT user_id, full_name, email,
                               password_hash, role
                        FROM users
                        WHERE LOWER(email) = %s
                          AND is_active = TRUE
                        """,
                        (email,),
                    ).fetchone()

                if user and check_password_hash(
                    user["password_hash"], password
                ):
                    session.clear()
                    session["user_id"] = user["user_id"]
                    session["full_name"] = user["full_name"]
                    session["role"] = user["role"]
                    session.permanent = True
                    return redirect(url_for("dashboard"))

                error = "E-posta veya parola hatalı."

            except Exception:
                app.logger.exception("Login failed")
                error = "Sistem şu anda giriş işlemini tamamlayamıyor."

    return render_template_string(LOGIN_HTML, error=error)


@app.route("/dashboard")
@login_required
def dashboard():
    try:
        with get_db_connection() as connection:
            stats = connection.execute(
                """
                SELECT
                    (SELECT COUNT(*) FROM products
                     WHERE is_active = TRUE) AS product_count,
                    (SELECT COALESCE(SUM(quantity), 0)
                     FROM stock) AS total_stock,
                    (SELECT COUNT(*) FROM stock
                     WHERE quantity <= critical_level
                       AND critical_level > 0) AS critical_count
                """
            ).fetchone()

        role = session.get("role", "STAFF")

        return render_template_string(
            DASHBOARD_HTML,
            name=session.get("full_name", "Kullanıcı"),
            role=role,
            role_label=(
                "Depo Yöneticisi" if role == "MANAGER"
                else "Depo Personeli"
            ),
            product_count=stats["product_count"],
            total_stock=stats["total_stock"],
            critical_count=stats["critical_count"],
        )

    except Exception:
        app.logger.exception("Dashboard loading failed")
        return (
            "Panel yüklenemedi. Veri tabanı bağlantısını ve "
            "tabloları kontrol edin.",
            503,
        )


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
