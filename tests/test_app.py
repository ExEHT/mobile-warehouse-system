import os
os.environ.setdefault("SECRET_KEY", "unit-test-secret-key")
os.environ.setdefault("DATABASE_URL", "postgresql://invalid:invalid@127.0.0.1:1/invalid")

import pytest
from app import app, positive_number


@pytest.fixture()
def client():
    app.config.update(TESTING=True, SECRET_KEY="test-secret")
    with app.test_client() as test_client:
        yield test_client


def test_positive_number_accepts_integer():
    assert positive_number("12") == 12


def test_positive_number_accepts_decimal():
    assert positive_number("2.50") == 2.50


def test_positive_number_rejects_zero():
    with pytest.raises(ValueError):
        positive_number("0")


def test_positive_number_rejects_negative():
    with pytest.raises(ValueError):
        positive_number("-4")


def test_positive_number_rejects_non_numeric():
    with pytest.raises(ValueError):
        positive_number("abc")


def test_positive_number_allows_zero_when_requested():
    assert positive_number("0", allow_zero=True) == 0


def test_dashboard_redirects_anonymous_user(client):
    response = client.get("/dashboard")
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_products_redirects_anonymous_user(client):
    response = client.get("/products")
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_transfer_redirects_anonymous_user(client):
    response = client.get("/transfer")
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_logout_clears_session(client):
    with client.session_transaction() as session:
        session["user_id"] = 7
        session["role"] = "STAFF"
        session["_csrf_token"] = "test-csrf"
    response = client.post("/logout", data={"csrf_token": "test-csrf"})
    assert response.status_code == 302
    with client.session_transaction() as session:
        assert "user_id" not in session


def test_health_endpoint_reports_database_unavailable(client):
    response = client.get("/health")
    assert response.status_code == 503
    assert response.get_json()["status"] == "error"


def test_post_without_csrf_token_is_rejected(client):
    response = client.post("/logout")
    assert response.status_code == 400


def test_post_with_invalid_csrf_token_is_rejected(client):
    with client.session_transaction() as session:
        session["_csrf_token"] = "expected-token"
    response = client.post("/logout", data={"csrf_token": "wrong-token"})
    assert response.status_code == 400


def test_logout_rejects_get_requests(client):
    response = client.get("/logout")
    assert response.status_code == 405


def test_connection_status_script_handles_offline_and_reconnect():
    from pathlib import Path

    script = (Path(__file__).resolve().parents[1] / "static" / "js" / "app.js").read_text(encoding="utf-8")
    assert 'window.addEventListener("offline", handleOffline)' in script
    assert 'window.addEventListener("online", handleOnline)' in script
    assert "navigator.onLine === false" in script
    assert "Sistem işlemi otomatik tekrarlamaz." in script


def test_frontend_supports_decimal_quantities_and_submit_lock():
    from pathlib import Path

    script = (Path(__file__).resolve().parents[1] / "static" / "js" / "app.js").read_text(encoding="utf-8")
    assert "validPrecision" in script
    assert "Math.round(value * 100)" in script
    assert "Number.isInteger" not in script
    assert "button.disabled = true" in script
    assert 'button.textContent = "İşleniyor..."' in script


def test_offline_draft_queue_is_present_in_frontend():
    from pathlib import Path

    script = (Path(__file__).resolve().parents[1] / "static" / "js" / "advanced.js").read_text(encoding="utf-8")
    assert 'indexedDB.open("warehouse-offline", 1)' in script
    assert 'data-offline-draft="true"' in script
    assert "sunucu tarafından başarılı yanıtla işlendi" in script


def test_offline_snapshot_requires_login(client):
    response = client.get('/api/offline-snapshot')
    assert response.status_code == 302
    assert '/login' in response.headers['Location']


def test_offline_workspace_assets_are_present():
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    assert (root / 'static' / 'offline.html').exists()
    script = (root / 'static' / 'offline.js').read_text(encoding='utf-8')
    assert 'indexedDB.open(DB_NAME,DB_VERSION)' in script
    assert '/api/offline-snapshot' in script
    assert '/transfer-requests' in script
    assert '/counts' in script


def test_offline_count_allows_zero_but_stock_movements_require_positive_quantity():
    from pathlib import Path

    root = Path(__file__).resolve().parents[1]
    html = (root / "static" / "offline.html").read_text(encoding="utf-8")
    script = (root / "static" / "offline.js").read_text(encoding="utf-8")
    assert 'name="quantity" type="number" min="0"' in html
    assert 'quantityInput.min=kindSelect.value==="COUNT"?"0":"0.01"' in script
    assert 'kind==="COUNT"?amount<0:amount<=0' in script


def test_offline_sync_recognizes_idempotent_duplicate_acknowledgements():
    from pathlib import Path

    script = (Path(__file__).resolve().parents[1] / "static" / "offline.js").read_text(encoding="utf-8")
    assert 'const alreadyProcessed=Boolean(warningMessage&&/daha önce/i.test(warningMessage))' in script



def test_word_report_export_sets_explicit_turkish_capable_font(client, monkeypatch):
    import reports_export
    from zipfile import ZipFile
    from io import BytesIO

    sample = (
        {"product_count": 2, "total_stock": 15, "critical_count": 0, "transaction_count": 1},
        [{"created_at": __import__("datetime").datetime(2026, 12, 29, 12, 0),
          "product_code": "UR-1", "product_name": "ÇĞİÖŞÜ çğıöşü", "transaction_type": "IN",
          "quantity": 3, "full_name": "Çağrı Şahin"}],
        [], [{"transaction_type": "IN", "total": 3, "count": 1}], None, None
    )
    monkeypatch.setattr(reports_export, "_data", lambda: sample)
    with client.session_transaction() as session:
        session["user_id"] = 1
        session["role"] = "MANAGER"
    response = client.get("/reports/export/word")
    assert response.status_code == 200
    with ZipFile(BytesIO(response.data)) as archive:
        document_xml = archive.read("word/document.xml").decode("utf-8")
        assert 'w:eastAsia="Arial"' in document_xml
        assert "ÇĞİÖŞÜ" in document_xml


def test_pdf_report_export_embeds_unicode_font(client, monkeypatch):
    import reports_export
    from datetime import datetime

    sample = (
        {"product_count": 2, "total_stock": 15, "critical_count": 0, "transaction_count": 1},
        [{"created_at": datetime(2026, 12, 29, 12, 0),
          "product_code": "UR-1", "product_name": "ÇĞİÖŞÜ çğıöşü", "transaction_type": "IN",
          "quantity": 3, "full_name": "Çağrı Şahin"}],
        [], [{"transaction_type": "IN", "total": 3, "count": 1}], None, None
    )
    monkeypatch.setattr(reports_export, "_data", lambda: sample)
    with client.session_transaction() as session:
        session["user_id"] = 1
        session["role"] = "MANAGER"
    response = client.get("/reports/export/pdf")
    assert response.status_code == 200
    assert response.data.startswith(b"%PDF")
    assert b"/FontFile2" in response.data and b"/ToUnicode" in response.data


def test_recovery_only_tracks_explicit_safe_forms_and_excludes_secrets():
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    script = (root / "static" / "js" / "recovery.js").read_text(encoding="utf-8")
    assert 'f.hasAttribute("data-recover-draft") || f.hasAttribute("data-offline-draft")' in script
    assert '"request_key"' in script and '"hidden"' in script
    assert 'if(event.defaultPrevented)return' in script
    assert 'if(!submitting.has(form))save(form)' in script


def test_dashboard_loads_offline_workspace_script_from_correct_static_path():
    from pathlib import Path

    dashboard = (Path(__file__).resolve().parents[1] / "templates" / "dashboard.html").read_text(encoding="utf-8")
    assert '<script src="/static/offline.js" defer></script>' in dashboard
    assert '/static/js/offline.js' not in dashboard


def test_sidebar_has_persistent_language_selector_and_cookie_fallback():
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    sidebar = (root / "templates" / "_sidebar.html").read_text(encoding="utf-8")
    script = (root / "static" / "js" / "i18n.js").read_text(encoding="utf-8")
    assert 'data-language-picker' in sidebar
    assert 'depotakip_language=' in script
    assert 'readLanguageCookie' in script
    assert 'persistLanguage(selected)' in script
    assert 'currentLanguage = selected' in script
    service_worker = (root / "static" / "sw.js").read_text(encoding="utf-8")
    assert 'warehouse-shell-v12' in service_worker
    assert 'SameSite=Lax' in script
    assert 'CORE_TRANSLATIONS' in script
    assert 'Array.from(document.querySelectorAll("[data-language-picker]"))' in script
    assert 'selectors.forEach((select)' in script
    for language in ('en', 'de', 'fr', 'es', 'ru', 'ar'):
        assert f"    {language}: {{" in script
    for page in ("dashboard", "products", "stock", "operations", "transfer", "counts", "locations", "transactions", "reports", "users", "advanced"):
        template = (root / "templates" / f"{page}.html").read_text(encoding="utf-8")
        assert "filename='js/i18n.js'" in template


def test_camera_scanner_supports_multiple_barcode_and_qr_formats():
    from pathlib import Path
    root = Path(__file__).resolve().parents[1]
    script = (root / "static" / "js" / "advanced.js").read_text(encoding="utf-8")
    for code in ("qr_code", "ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "data_matrix", "pdf417", "aztec"):
        assert code in script
    assert "world.openfoodfacts.org/api/v2/product/" in script
