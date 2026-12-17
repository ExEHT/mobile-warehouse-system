# Canlı Yayına Alma Rehberi (Ücretsiz Katman)

Bu rehber, ders demosu için ücretsiz katmanlarla yayın yapmayı anlatır. Ücretsiz servisler kesintisiz üretim garantisi vermez; demo ve dönem projesi kullanımı içindir.

## Kullanılacak servisler

- **Render Free Web Service:** Flask uygulamasını yayınlar. 15 dakika trafik olmazsa uykuya geçebilir; ilk açılış yaklaşık bir dakika sürebilir.
- **Neon Free PostgreSQL:** Kalıcı PostgreSQL veritabanı sağlar. Ücretsiz planda kaynaklar boşta kalınca ölçek sıfıra iner.

Uygulama Render ve Neon üzerinde barındırıldığı için kullanıcının kendi bilgisayarının açık kalması gerekmez. Bilgisayar kapalı olsa bile uygulama başka cihazlardan erişilebilir. Render ücretsiz web servisi 15 dakika hareketsizlikten sonra uykuya geçebilir; bu durum kullanıcının bilgisayarından bağımsızdır.

Render'ın ücretsiz PostgreSQL veritabanını kullanmayın: ücretsiz veritabanı 30 gün sonra sona erer. Neon bağlantı adresini Render'a gizli ortam değişkeni olarak ekleyin.

## 1. Neon veritabanı

1. https://neon.tech adresinde hesap açın.
2. Yeni bir PostgreSQL projesi oluşturun.
3. Proje bölgesini uygulama kullanıcılarına yakın seçin.
4. Dashboard'dan bağlantı bilgisini (connection string) kopyalayın.
5. Bağlantı adresini kimseyle paylaşmayın ve GitHub'a koymayın.
6. Neon SQL Editor'ü açın.
7. GitHub deposundaki `database/schema.sql` dosyasının tamamını SQL Editor'e yapıştırıp çalıştırın.
8. Tabloların oluştuğunu kontrol edin.

## 2. Demo verilerini ekleme

Windows bilgisayarında Python 3.11 veya üzeri kurulu olmalıdır.

1. GitHub deposunu ZIP olarak indirip bir klasöre çıkarın.
2. Proje klasöründe terminal açın.
3. Bağımlılıkları kurun:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

4. Proje kökünde `.env` dosyası oluşturun. `.env.example` dosyasını kopyalayarak başlayın.
5. `DATABASE_URL` değerine Neon bağlantı adresini yazın.
6. `SECRET_KEY` değerini uzun ve rastgele bir değerle değiştirin. Örnek üretim komutu:

```powershell
py -c "import secrets; print(secrets.token_hex(32))"
```

7. `SESSION_COOKIE_SECURE=false` ayarını yerel betikleri çalıştırırken kullanabilirsiniz.
8. Önce mevcut veritabanına yönelik ek migration'ı çalıştırın, sonra demo verilerini yükleyin:

```powershell
py scripts/migrate.py
py scripts/seed_data.py
```

Bu betik iki depo, üç normal raf, bir KARANTINA konumu ve üç örnek ürün oluşturur. Aynı kodlarla tekrar çalıştırıldığında mevcut stok miktarlarını sıfırlamaz.

## 3. Yönetici hesabı oluşturma

Aynı terminalde:

```powershell
py scripts/create_user.py
```

- Rol olarak `MANAGER` girin.
- En az 10 karakterli güçlü bir parola belirleyin.
- Parola terminalde gizli girilir.
- Kullanıcı parolası veritabanına hash olarak kaydedilir.

İsteğe bağlı olarak ikinci bir kullanıcıyı `STAFF` rolüyle oluşturup rol ayrımını test edin.

## 4. Render üzerinde yayınlama

1. https://render.com adresinde GitHub hesabınızla oturum açın.
2. **New → Blueprint** seçin.
3. `ExEHT/mobile-warehouse-system` deposunu bağlayın.
4. Render, kökteki `render.yaml` dosyasını okuyarak web servisini tanımlar. Her deploy başlangıcında `scripts/migrate.py` mevcut veritabanına güvenli, tekrar çalıştırılabilir ek migration uygular.
5. Servisin Environment bölümünde şu değişkenleri girin:
   - `DATABASE_URL`: Neon PostgreSQL bağlantı adresi.
   - `SECRET_KEY`: Yeni, uzun ve rastgele gizli anahtar.
6. `SESSION_COOKIE_SECURE=true` olarak bırakın.
7. Ücretsiz planı seçip deploy edin.
8. Deploy tamamlandığında Render'ın verdiği `https://....onrender.com` adresini açın.

**Önemli:** `DATABASE_URL` ve `SECRET_KEY` değerlerini GitHub dosyalarına, README'ye, ekran görüntülerine veya rapora yazmayın.

## 5. Yayın sonrası kontrol

1. `https://UYGULAMA-ADRESI/health` adresini açın. Beklenen yanıt: `{"status":"ok","database":"connected"}`.
2. Yönetici hesabıyla giriş yapın.
3. Ürünleri ve stokları kontrol edin.
4. Stok girişi, stok çıkışı ve raf transferini deneyin.
5. Bir personel hesabı oluşturun; yönetici sayım onayı ve rapor sayfalarının personel tarafından açılamadığını doğrulayın.
6. Öğretim elemanına uygulama adresini, yönetici/personel demo kullanıcılarını ve geçici parolaları güvenli biçimde iletin. Gerçek veya kişisel hesap parolası kullanmayın.

## Sınırlamalar ve veri güvenliği

- Render ücretsiz web servisi 15 dakika boşta kaldığında uyur; ilk istek yavaş olabilir.
- Neon ücretsiz veritabanı kota ve kaynak sınırlarına tabidir.
- Ücretsiz katmanlar SLA veya kesintisiz erişim garantisi vermez.
- Önemli demo verilerinin yedeğini Neon üzerinden alın; ücretsiz katmanda otomatik yedekleme kapsamını ayrıca kontrol edin.
- Bu kurulum ders demosu içindir; gerçek ticari depo operasyonları için yedekleme, izleme, erişim yönetimi ve ücretli/garantili altyapı gerekir.

## Gelişmiş depo özellikleri için migration

Migration; product_batches, product_unit_conversions, user_warehouses, transfer_requests ve transfer_batch_allocations tablolarını oluşturur ve ürün barkod alanını ekler. Mevcut aktif STAFF kullanıcıları başlangıçta aktif depolara atanır; yönetici Gelişmiş Depo İşlemleri ekranından erişimleri sınırlandırabilir.

PWA'yı telefonda Safari/Chrome, Windows'ta Edge üzerinden ana ekrana veya uygulamalara yükleyin. İlk kullanımda çevrimiçiyken giriş yapıp paneli açın; cihaz çevrimdışı çalışma alanını ve yetkili stok görüntüsünü indirir. İnternet kesildiğinde uygulamayı açarak stok girişi/çıkışı, transfer isteği ve fiziksel sayım kaydını cihaz kuyruğuna ekleyebilirsiniz. İnternet geldiğinde aynı kullanıcıyla giriş yapın ve Çevrimdışı çalışma alanındaki Eşitle düğmesini kullanın. Sunucu yetki, stok, iş kuralları ve tekrar kayıt kontrollerini yeniden yapar. Reddedilen kayıtlar kuyrukta kalır. Cihazlar çevrimdışıyken birbirlerinin işlemlerini göremez; stok görüntüsü eski olabilir ve eşitleme sırasında yetersiz stok işlemi reddedilebilir.
