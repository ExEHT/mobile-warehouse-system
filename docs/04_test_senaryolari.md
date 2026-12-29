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

Test kodunda 25 birim testi ve 22 PostgreSQL entegrasyon testi bulunmaktadır. 29 Aralık 2026 tarihli son CI çalıştırmasında her iki test grubu ve temiz şema/migration kontrolü başarıyla tamamlanmıştır. Son eklenen parti tarihi bütünlüğü testi de PostgreSQL entegrasyon testlerinde geçmiştir. Fiziksel ağ kesintisi tarayıcıda ayrıca denenmelidir. GitHub Actions otomatik testleri, ilgili commit'lerin CI sonuçlarında görülebilir. Canlı demo kontrollerinde yönetici girişi, stok girişi/çıkışı, transfer, sayım kaydı ve hareket geçmişi ekranları kullanıcı tarafından kontrol edilmiştir. Her senaryo için yeni canlı test yapılmadıysa sonuç "başarılı" olarak işaretlenmemelidir.

## Ek test senaryoları – opsiyonel depo özellikleri

| ID | Tür | Ön koşul | İşlem | Beklenen sonuç | Doğrulama |
|---|---|---|---|---|---|
| TS-28 | Hata | Ürün/konum seçili | Geçmiş son kullanma tarihli lot girişi | Parti reddedilir, stok değişmez | PostgreSQL entegrasyon testi |
| TS-29 | Normal | Ürün/konum seçili | Geçerli lot ve miktar girişi | Parti kodu, tarih ve miktar kaydedilir | PostgreSQL entegrasyon testi |
| TS-30 | Normal | CASE=12 PCS dönüşümü tanımlı | 2 CASE stok girişi | Temel stok 24 PCS artar | PostgreSQL entegrasyon testi |
| TS-31 | Yetkilendirme | STAFF yalnızca bir depoya atanmış | Atanmamış depoda işlem dene | Sunucu isteği reddeder, stok değişmez | PostgreSQL entegrasyon testi |
| TS-32 | Normal | Barkod ürüne atanmış | Barkodla ürün ara | Doğru ürün döner | PostgreSQL entegrasyon testi |
| TS-33 | Normal | Transfer IN_TRANSIT | Hedef depo teslim alır | Hedef stok artar, transfer RECEIVED olur | PostgreSQL entegrasyon testi |
| TS-34 | Alternatif | Kamera destekli HTTPS tarayıcı | Barkod/QR okut | Ürün kodu aranır; destek yoksa manuel giriş kullanılır | Gerçek mobil tarayıcı testi |
| TS-35 | Alternatif | Form açık, internet kesik | Stok formunu gönder | Taslak cihazda saklanır; stok değişmez | Tarayıcı IndexedDB testi |
| TS-36 | Normal | İnternet yeniden sağlandı | Kullanıcı bekleyen taslağı gönderir | Sunucu güncel stok ve yetkiyi doğrular | Canlı tarayıcı testi |
| TS-37 | Hata | Birden fazla lot, biri tarihi geçmiş | FEFO çıkış yap | Süresi geçmiş lot kullanılmaz | PostgreSQL entegrasyon testi |

Kamera, IndexedDB ve fiziksel ağ kesintisi davranışları gerçek mobil tarayıcıda ayrıca doğrulanmalıdır; kaynak kodu testi bu manuel kontrolün yerine geçmez.


**Otomatik test özeti:** 25 birim testi + 22 PostgreSQL entegrasyon testi = 47 otomatik test. 29 Aralık 2026 tarihli son CI çalıştırmasında 47 testin tamamı başarılı olmuş, CI ayrıca temiz şema ve migration kontrolünü tamamlamıştır. CI iş akışı temiz şemayı kurup migration betiğini de çalıştırır. Kamera taraması ve fiziksel çevrimdışı/çevrimiçi tarayıcı davranışı otomatik testlerle tamamen simüle edilemediğinden teslim demosunda gerçek mobil tarayıcı üzerinden gösterilmelidir.


| TS-38 | Normal | Kullanıcı çevrimiçi paneli açar | Yetkili ürün, konum ve stok görüntüsü cihaza indirilir | JSON snapshot ve IndexedDB kaydı oluşur | Otomatik entegrasyon testi |
| TS-39 | Normal | Kullanıcı çevrimdışı stok girişi/çıkışı veya sayım kaydı oluşturur | İşlem yerel kuyrukta bekler, ortak stok henüz değişmez | IndexedDB kuyruk kaydı | Gerçek cihaz testi |
| TS-40 | Alternatif/Hata | Kullanıcı tekrar çevrimiçi olur ve eşitler | Sunucu yetki, stok ve tekrar kayıt kontrollerini uygular; kabul edilmeyen kayıt kuyrukta kalır | Sunucu flash sonucu ve kuyruk durumu | Gerçek cihaz + entegrasyon testi |


## İlave çevrimdışı doğrulama kontrolleri

| TS-42 | Normal / sınır | Çevrimdışı sayım miktarı sıfır girilir | Sıfır sayım kaydı yerel kuyruğa alınabilir; stok giriş/çıkışında sıfır reddedilir | İşlem türüne göre dinamik minimum ve istemci doğrulaması | Otomatik birim testi |
| TS-43 | Tekrar gönderim | Sunucunun işlemi kabul ettiği ancak yanıtın kaybolduğu varsayılır; aynı istek anahtarı tekrar gönderilir | Sunucu benzersiz anahtarla ikinci hareketi engeller; istemci daha önce işlendi uyarısını onay kabul edip kuyruk kaydını kaldırır | Tekil işlem ve kuyruk durumu | Otomatik birim + PostgreSQL entegrasyon testi |
| TS-44 | Oturum / bağlantı hatası | Eşitleme öncesi güncel snapshot alınamaz veya oturum geçersizdir | Kuyruk gönderilmez ve yerel kayıtlar korunur | Kullanıcı mesajı ve IndexedDB kuyruğu | Otomatik kod testi + gerçek cihaz testi |


| TS-45 | Yetkilendirme / gizlilik | STAFF hesabı yalnızca atanmış depoya bağlıdır | Başka depodaki sayım ve süresi geçmiş parti kayıtlarını listelemeyi dene | Atanmamış deponun kayıtları gösterilmez | PostgreSQL entegrasyon testi |

**Güncel otomatik test özeti:** 25 birim testi + 22 PostgreSQL entegrasyon testi = 47 test. 29 Aralık 2026 tarihli CI çalıştırmasında her iki grup ve temiz şema/migration kontrolü başarılıdır.