# Mobile Warehouse and Inventory Tracking System

A responsive warehouse and inventory tracking web application developed for the CENG 409 System Analysis and Design course.

## Features

- User login with hashed passwords
- Role-based access control (STAFF and MANAGER)
- Product catalogue and search
- Stock entry and exit with quantity validation
- Transfers between warehouse locations
- Current stock and transaction history
- Manager-configurable critical stock thresholds by location
- Manager-controlled activation/deactivation of products, warehouses and locations (records with positive stock cannot be deactivated)
- Quarantine intake for damaged goods
- Duplicate-request protection for stock operations, transfers and counts
- Staff see only their own transaction history
- Critical stock monitoring by location
- Persistent critical-stock notifications on the manager dashboard
- Physical stock counts with manager approval
- CSRF protection for POST forms\n- Network interruption warning and blocked form submissions while the browser is offline
- PostgreSQL persistence
- Responsive mobile-friendly interface
- Seven-language interface selection (Turkish, English, Arabic, German, French, Spanish and Russian)
- Local form-draft recovery for explicitly marked stock workflows
- Unit and PostgreSQL integration tests

## Technology

- Python 3.11
- Flask 3
- PostgreSQL
- Psycopg 3
- HTML, CSS and JavaScript
- Gunicorn
- Pytest and GitHub Actions

## Roles

**STAFF**
- Search products and view stock
- Perform stock entry, exit and transfer
- Create physical count records

**MANAGER**
- All staff operations
- Create products, users, warehouses and locations
- Approve or reject stock counts
- View management reports and critical stock

Authorization is enforced by the backend, not only by hiding interface links.

## Local setup

1. Install Python 3.11+ and PostgreSQL.
2. Clone this repository.
3. Create and activate a virtual environment.
4. Install dependencies:

```bash
python -m venv .venv
# Windows PowerShell:
.venv\\Scripts\\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
```

5. Copy `.env.example` to `.env` and set:
   - `SECRET_KEY` to a long random secret
   - `DATABASE_URL` to your PostgreSQL connection string
   - `SESSION_COOKIE_SECURE=false` for local HTTP development
6. Create database tables by running `database/schema.sql` in PostgreSQL.
7. Optionally load sample warehouses, locations, products and stock:

```bash
python scripts/seed_data.py
```

8. Create a manager account:

```bash
python scripts/create_user.py
```

The account creation script prompts for the user's name, email, role and password. Passwords must be at least 10 characters and are stored as password hashes. No demo password is committed to this repository.

9. Start the app:

```bash
flask --app app run
```

Open `http://127.0.0.1:5000`.

## Tests

Install development dependencies and run unit tests:

```bash
pip install -r requirements-dev.txt
pytest -q tests/test_app.py
```

The automated suite covers unit behavior and PostgreSQL integration, including fresh-schema and additive-migration checks. CI first creates a clean PostgreSQL schema and runs the additive migration smoke test, then executes the integration suite. PostgreSQL integration tests run in GitHub Actions using a temporary PostgreSQL service. To run them locally, set `DATABASE_URL` to a disposable test database and run:

```bash
pytest -q tests/test_db_integration.py
```

The integration test creates and truncates project tables. Never point it at a production database.

## Project documentation

- [Requirements analysis](docs/01_gereksinim_analiz.md)
- [Database design](docs/02_veritabani_tasarimi.md)
- [System diagrams](docs/03_sistem_diyagramlari.md)
- [Test scenarios and expected results](docs/04_test_senaryolari.md)
- [AI-assisted development log](docs/05_yapay_zeka_gelistirme_gunlugu.md)
- [Live deployment guide](docs/06_canli_yayin_rehberi.md)
- [Live demo and presentation checklist](docs/07_canli_demo_ve_sunum.md)

## Deployment

A Render Blueprint is included in `render.yaml`. It deploys the Flask app as a free web service. Configure `DATABASE_URL` with a PostgreSQL connection string from Neon and set a strong `SECRET_KEY` in the Render dashboard.

See [the Turkish deployment guide](docs/06_canli_yayin_rehberi.md) for the complete Neon + Render setup, sample data, manager account creation and post-deployment checklist.

Free hosting has limitations: the Render service sleeps after inactivity and Neon free resources have quotas. This configuration is intended for a course demonstration, not a production-critical warehouse.

## Install on phone and PC

- iPhone: open the site in Safari, tap Share, then Add to Home Screen.
- Android: open the site in Chrome and choose Install app / Add to Home screen.
- Windows: open the site in Microsoft Edge, open the menu, then Apps > Install this site as an app.

## Offline application and synchronization

Install the PWA from the browser on iOS/Android or Windows Edge. While online, sign in and open the dashboard once so the device caches the offline workspace and downloads the signed-in user's authorized product, location and stock snapshot. If the network is lost, the service worker serves the local offline workspace. It queues stock entry, stock exit, transfer dispatch requests and physical count submissions in IndexedDB. Queued actions are not shared stock changes until accepted by the server.

When online again, sign in with the same account if necessary and use the Eşitle button in the offline workspace. The server revalidates authorization, current stock, business rules, CSRF and unique request keys. Accepted actions are removed from the queue. A duplicate acknowledgement for an already-processed request key is treated as confirmation, preventing a lost network response from creating a duplicate stock movement. If a fresh authenticated snapshot cannot be retrieved, synchronization stops and the queue remains intact. Rejected actions remain for review. Devices do not share changes while offline; cached stock may be stale and concurrent offline stock-outs can be rejected at synchronization. This is an installable offline-capable PWA, not a native executable or a multi-master offline database.

## Reliability and warehouse controls

Stock entry, exit, transfer and count submissions use unique request keys. Repeated submissions with the same key cannot apply the stock change or create a second count twice. Managers can update critical stock thresholds per product/location. Damaged goods can be received only into a location whose code or description is marked `KARANTINA`; a damage note is required. Staff transaction history is restricted to the signed-in staff member, while managers can inspect all movements. Quantity inputs support decimal values up to two decimal places.

The Render start command applies the additive migration for existing databases before starting Gunicorn. For local deployments, run `python scripts/migrate.py` after setting `DATABASE_URL` and before starting the application.

## Health check

The `/health` endpoint checks database connectivity. A successful response is:

```json
{"status":"ok","database":"connected"}
```

## Security

- Never commit `.env`, passwords, database URLs or secret keys.
- Use separate, strong credentials for demo accounts.
- Keep PostgreSQL credentials in hosting-provider environment variables.
- Use HTTPS in deployment (`SESSION_COOKIE_SECURE=true`).
- Use synthetic data for demonstrations.
- Rotate any credential that is accidentally exposed.

## Course information

- Course: CENG 409 – System Analysis and Design
- Project: Mobile Warehouse and Inventory Tracking System
- Repository: [ExEHT/mobile-warehouse-system](https://github.com/ExEHT/mobile-warehouse-system)

## Advanced warehouse controls

The Gelişmiş Depo İşlemleri page adds optional extensions:
- Unique product barcodes and camera scanning through the browser BarcodeDetector API, with manual code entry as a fallback.
- Batch/lot stock with expiry dates. Expired batches cannot be received or issued; valid stock is issued FEFO (earliest expiry first).
- Product-specific alternative units (for example, 1 CASE = 12 PCS). Quantities are converted to the product base unit before stock changes.
- Warehouse-scoped staff assignments enforced in server-side POST operations.
- Transfer dispatch and destination receipt confirmation. Destination stock increases only after authorized receipt.
- Installable PWA with a cached offline workspace, per-device IndexedDB stock snapshot and queued stock entry/exit, transfer dispatch and count submissions. Server-side validation and idempotency apply during synchronization.

Run scripts/migrate.py after the base schema for local deployments. Render runs the additive migration at startup.
