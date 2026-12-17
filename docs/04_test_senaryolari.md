# Test Senaryoları ve Sonuçları

**Proje:** Mobil Depo ve Stok Takip Sistemi  
**Ders:** CENG 409 – System Analysis and Design

Bu belge normal akışları, alternatif akışları ve hata durumlarını tanımlar. Otomatik test sonuçları GitHub Actions üzerinde; canlı arayüz kontrolleri ise yayınlanan demo üzerinde yürütülür.

| ID | Tür | Ön koşul | İşlem | Beklenen sonuç | Doğrulama |
|---|---|---|---|---|---|
| TS-01 | Normal | Yönetici hesabı mevcut | Geçerli e-posta ve parola ile giriş | Kullanıcı kontrol paneline yönlendirilir | Canlı demo |
| TS-02 | Hata | Giriş ekranı açık | Hatalı parola ile giriş | Oturum açılmaz, hata mesajı gösterilir | Manuel kontrol |
| TS-03 | Normal | Ürün kayıtlı | Ürün kodu/adı ile arama | Eşleşen ürün ve stok bilgisi listelenir | Canlı demo |
| TS-04 | Normal | Ürün ve raf mevcut | 2 adet stok girişi yap | Stok 2 artar, IN hareketi kaydedilir | Canlı demo ve entegrasyon testi |
| TS-05 | Normal | Kaynak rafta yeterli stok var | 10 adet stok çıkışı yap | Stok 10 azalır, OUT hareketi kaydedilir | Canlı demo ve hareket geçmişi |
| TS-06 | Hata | Kaynak rafta 5 adet stok var | 6 adet stok çıkışı dene | İşlem reddedilir, stok değişmez | Entegrasyon testi |
| TS-07 | Normal | İki farklı raf mevcut, kaynakta yeterli stok var | 5 adet transfer yap | Kaynak 5 azalır, hedef 5 artar, TRANSFER kaydı oluşur | Canlı demo ve entegrasyon testi |
| TS-08 | Hata | Transfer formu açık | Aynı kaynak ve hedef rafı seç | Transfer reddedilir | İş kuralı / uygulama doğrulaması |
| TS-09 | Normal | Yönetici oturumu açık | Fiziksel sayım miktarını sistem miktarından farklı gir | PENDING sayım kaydı oluşturulur | Canlı demo |
| TS-10 | Normal | Bekleyen sayım kaydı mevcut | Yönetici sayımı onaylar | Stok sayılan miktara güncellenir, fark hareket olarak kaydedilir | Entegrasyon testi |
| TS-11 | Yetkilendirme | STAFF oturumu açık | Yöneticiye özel kullanıcı/rapor/sayım onay işlemini aç | Erişim engellenir | Rol kontrolü |
| TS-12 | Güvenlik | Oturum açık | CSRF token olmadan POST isteği gönder | İstek 400 ile reddedilir | Otomatik birim testi |
| TS-13 | Hata | Zorunlu alanlı işlem formu açık | Zorunlu alanı boş bırak | İşlem yapılmaz, kullanıcı bilgilendirilir | Form doğrulaması |
| TS-14 | Normal | Birden fazla hareket yapılmış | Stok hareketleri sayfasını aç | Hareket türü, kaynak/hedef, miktar, kullanıcı ve tarih görüntülenir | Canlı demo |
| TS-15 | Yetkilendirme | STAFF oturumu açık | Ürün veya depo/raf oluşturmayı dene | İstek 403 ile reddedilir, kayıt oluşturulmaz | PostgreSQL entegrasyon testi |
| TS-16 | Güvenlik | Oturum kapatma bağlantısı | GET yöntemiyle `/logout` isteği gönder | İstek 405 ile reddedilir; oturum GET ile kapatılamaz | Otomatik birim testi |
| TS-17 | Bağlantı hatası | Kullanıcı oturum açmış, uygulama ekranı açık | İnternet bağlantısını kes ve POST formunu göndermeyi dene; ardından bağlantıyı geri getir | Uyarı görünür, form gönderimi engellenir; bağlantı gelince otomatik tekrar yapılmaz ve son işlemin hareket geçmişinden kontrol edilmesi istenir | JavaScript kontrolü + canlı tarayıcı testi gerekli |
| TS-18 | Yinelenen istek | Stok giriş formu gönderilmiş | Aynı request_key ile aynı POST isteğini yeniden gönder | Stok yalnızca bir kez artar, ikinci istek yinelenen olarak reddedilir | PostgreSQL entegrasyon testi |
| TS-19 | Yinelenen sayım | Sayım formu gönderilmiş | Aynı request_key ile aynı sayım isteğini tekrar gönder | Yalnızca bir sayım kaydı oluşur | PostgreSQL entegrasyon testi |
| TS-20 | Hasarlı ürün | KARANTINA konumu mevcut | Hasarlı ürün girişi yap ve açıklama ekle | Miktar karantina konumuna eklenir; açıklama işlem geçmişine kaydedilir | PostgreSQL entegrasyon testi |
| TS-21 | Yetki | Yönetici oturumu açık | Bir konumdaki kritik stok seviyesini değiştir | Yeni eşik kaydedilir ve stok görünümünde kullanılır | PostgreSQL entegrasyon testi |
| TS-22 | Yetki | STAFF oturumu açık | Stok hareketleri sayfasını aç | Yalnızca kendi hareketleri görüntülenir | PostgreSQL entegrasyon testi |
| TS-23 | Veri bütünlüğü | Ürün/konumda pozitif stok var | Yönetici ürünü veya konumu pasife almaya çalışır | İşlem engellenir; stoklu kayıt aktif kalır | PostgreSQL entegrasyon testi |
| TS-24 | Veri bütünlüğü | Boş konum mevcut | Yönetici boş konumu pasife alır | Konum pasif olur ve yeni işlem listelerinde sunulmaz | PostgreSQL entegrasyon testi |
| TS-25 | Bildirim | Stok kritik seviyenin altına düşer | Stok çıkışı yap; ardından stok girişiyle eşiğin üstüne çıkar | Bildirim oluşturulur, yönetici panelinde görünür; eşik aşılınca okunmuş olarak kapatılır | PostgreSQL entegrasyon testi |
| TS-26 | Hata | Sayım formu açık | Açıklama alanını boş bırakıp sayım kaydet | Sayım kaydı oluşturulmaz | PostgreSQL entegrasyon testi |
| TS-27 | Hata | Hedef konum pasif | Bu konuma transfer yapmayı dene | Transfer reddedilir, kaynak stok değişmez | PostgreSQL entegrasyon testi |

## Otomatik test kapsamı

- Sayısal miktar doğrulama: pozitif, sıfır, negatif ve sayısal olmayan değerler.
- Oturum gerektiren sayfalara anonim erişimin giriş ekranına yönlendirilmesi.
- Oturum kapatma ve CSRF koruması.
- CSRF token olmadan veya geçersiz token ile POST isteğinin reddedilmesi.
- GET ile oturum kapatmanın reddedilmesi (405).
- STAFF rolünün yönetici sayfalarına, sayım onayına, ürün ve depo/raf oluşturmaya erişememesi (403 veya yönetici sayfasına yönlendirme).
- PostgreSQL üzerinde stok girişi, çıkışı, yetersiz stok kontrolü, transfer ve yönetici sayım onayı.
- Transfer, sayım, operasyon, depo/raf ve rapor sayfalarının oturum bilgileriyle hatasız render edilmesi.
- Tarayıcı çevrim dışı/çevrim içi olaylarının algılanması, çevrim dışıyken POST gönderiminin engellenmesi ve otomatik tekrar gönderim yapılmaması.

## Kanıt ve sonuç notu

Test kodunda 15 birim testi ve 14 PostgreSQL entegrasyon testi bulunmaktadır. Önceki CI çalıştırmaları başarılıdır. Son eklenen idempotency, karantina, kritik seviye, personel geçmişi, pasife alma, bildirim, zorunlu açıklama ve aktif hedef konum testleri GitHub Actions üzerinde doğrulanacaktır. Fiziksel ağ kesintisi tarayıcıda ayrıca denenmelidir. GitHub Actions otomatik testleri, ilgili commit'lerin CI sonuçlarında görülebilir. Canlı demo kontrollerinde yönetici girişi, stok girişi/çıkışı, transfer, sayım kaydı ve hareket geçmişi ekranları kullanıcı tarafından kontrol edilmiştir. Her senaryo için yeni canlı test yapılmadıysa sonuç "başarılı" olarak işaretlenmemelidir.
