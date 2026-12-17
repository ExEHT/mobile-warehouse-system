
import os
import getpass
import sys

import psycopg
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash

load_dotenv()


def create_user():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        print("HATA: DATABASE_URL tanımlanmamış.")
        sys.exit(1)

    print("\n=== DEPO SİSTEMİ KULLANICI OLUŞTURMA ===\n")

    full_name = input("Ad Soyad: ").strip()
    email = input("E-posta: ").strip().lower()
    role = input("Rol (STAFF/MANAGER): ").strip().upper()

    if not full_name or not email:
        print("HATA: Ad soyad ve e-posta zorunludur.")
        sys.exit(1)

    if role not in ("STAFF", "MANAGER"):
        print("HATA: Rol STAFF veya MANAGER olmalıdır.")
        sys.exit(1)

    password = getpass.getpass("Parola: ")
    confirmation = getpass.getpass("Parolayı tekrar girin: ")

    if password != confirmation:
        print("HATA: Parolalar eşleşmiyor.")
        sys.exit(1)

    if len(password) < 10:
        print("HATA: Parola en az 10 karakter olmalıdır.")
        sys.exit(1)

    password_hash = generate_password_hash(password)

    try:
        with psycopg.connect(database_url) as connection:
            connection.execute(
                """
                INSERT INTO users
                    (full_name, email, password_hash, role)
                VALUES (%s, %s, %s, %s)
                """,
                (full_name, email, password_hash, role),
            )

        print("\nKullanıcı başarıyla oluşturuldu.")
        print(f"E-posta: {email}")
        print(f"Rol: {role}")

    except psycopg.errors.UniqueViolation:
        print("HATA: Bu e-posta adresi zaten kayıtlı.")

    except Exception as error:
        print(f"Kullanıcı oluşturulamadı: {error}")
        sys.exit(1)


if __name__ == "__main__":
    create_user()
