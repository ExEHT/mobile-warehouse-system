# Yapay Zekâ Destekli Geliştirme Günlüğü

**Proje:** Mobil Depo ve Stok Takip Sistemi  
**Ders:** CENG 409 – System Analysis and Design

Bu günlük, geliştirme sürecinde yapay zekâ desteğiyle yürütülen anlamlı çalışma oturumlarını ve önerilerin nasıl doğrulandığını özetler. Yapay zekâ önerileri doğrudan doğru kabul edilmemiş; kod incelemesi, otomatik testler ve canlı uygulama kontrolleriyle değerlendirilmiştir.

| No | İstek / problem özeti | Yapay zekâ önerisi | Karar | Doğrulama |
|---|---|---|---|---|
| AI-01 | Ders senaryosunun gereksinimlere ve kullanıcı rollerine ayrılması | Fonksiyonel/fonksiyonel olmayan gereksinimler, iş kuralları ve STAFF/MANAGER yetkileri tanımlansın | Kabul edildi; proje kapsamına göre düzenlendi | Gereksinim analizi ve uygulama rotaları karşılaştırıldı |
| AI-02 | PostgreSQL veri modelinin kurulması | Kullanıcı, ürün, depo, raf, stok, hareket, sayım ve bildirim tabloları; PK/FK ve bütünlük kısıtları | Kabul edildi; uygulama sorgularına göre alanlar netleştirildi | Şema PostgreSQL entegrasyon testinde oluşturuldu |
| AI-03 | Stok çıkışı ve transfer sırasında stok tutarlılığı | İşlemler transaction içinde yürütülsün, çıkışta mevcut stok kontrol edilsin, transfer kaynak ve hedefi birlikte güncellesin | Kabul edildi | Entegrasyon testinde giriş, çıkış, yetersiz stok ve transfer akışı doğrulandı |
| AI-04 | POST formlarının CSRF saldırılarına karşı korunması | Oturum bazlı rastgele token üretimi ve her POST isteğinde karşılaştırma | Kabul edildi | Token eksik/geçersiz testleri 400 yanıtını doğruladı |
| AI-05 | Render canlı ortamında sayım ve operasyon sayfalarında 500 hatası | Render logundaki traceback incelendi; Psycopg bağlantı nesnesinde olmayan `fetchall` çağrısı yerine cursor kullanımı düzeltildi | Kabul edildi | Kullanıcı canlı ortamda sayım ve operasyon sayfalarının yeniden açıldığını bildirdi; entegrasyon testi eklendi |
| AI-06 | Yeni bordo-krem tasarımdan sonra bazı sayfalarda 500 hatası | Ortak şablonun beklediği kullanıcı adı/rol değerlerinin tüm sayfa render'larında sağlanması | Kabul edildi | Ortak kullanıcı bağlamı eklendi; ikincil sayfa render regresyon testi yazıldı ve GitHub Actions başarılı oldu |
| AI-07 | Mobil arayüzde sol menünün alt bağlantılarının görünmemesi | Sol menüye bağımsız dikey kaydırma davranışı eklenmesi | Kabul edildi | Kullanıcı canlı arayüzde menü öğelerini tekrar görüntülediğini kontrol etti |
| AI-08 | Stok işlemlerinin ağ gecikmesiyle iki kez kaydedilmesi | Form bazlı UUID request_key ve veritabanı benzersiz kısıtı; yinelenen isteklerde işlem transaction rollback | Kabul edildi | PostgreSQL entegrasyon testleri aynı anahtarla ikinci stok hareketi ve sayım kaydını engelliyor |
| AI-09 | Kritik stok eşiğinin yöneticiden değiştirilememesi | Stok kartında ürün/konum bazlı kritik seviye düzenleme | Kabul edildi | Yönetici güncelleme entegrasyon testi eklendi |
| AI-10 | Hasarlı ürünlerin normal stokla karışması | KARANTINA kodlu/açıklamalı konuma zorunlu hasar notuyla giriş; hareket açıklamasına karantina etiketi | Kabul edildi | Karantina entegrasyon testi eklendi |
| AI-11 | Personelin diğer kullanıcıların hareketlerini görebilmesi | STAFF sorgularına oturum kullanıcısı filtresi; MANAGER için tüm kayıtlar | Kabul edildi | Rol bazlı hareket geçmişi entegrasyon testi eklendi |
| AI-12 | Kesirli ölçü birimlerinde giriş formunun tam sayı zorlaması | Miktar alanlarında 0.01 adım ve veritabanının NUMERIC(12,2) hassasiyeti | Kabul edildi | 1.5 miktarlı karantina girişi PostgreSQL testinde doğrulanıyor |
| AI-13 | Kritik stok uyarılarının yalnızca raporda sayısal gösterilmesi | Stok seviyesi eşik altına indiğinde kalıcı bildirim oluşturma; eşik aşıldığında bildirimi kapatma ve yönetici panelinde gösterme | Kabul edildi | Bildirim oluşturma, gösterme ve kapatma PostgreSQL entegrasyon testiyle doğrulandı |
| AI-14 | Stoklu ürün ve depo konumlarının pasife alınarak işlem akışında bozulma yaratması | Pozitif stok bulunan ürün/konum/depo pasifleştirmesini engelleme; boş konumları yöneticiye pasifleştirme/etkinleştirme imkânı | Kabul edildi | Stoklu kayıt koruması ve boş konum pasifleştirme entegrasyon testleriyle doğrulandı |
| AI-15 | Sayım açıklaması ve transfer hedefi doğrulamasının eksik olması | Sayım notunu zorunlu kılma; transferde hem kaynak hem hedefin aktif depo/konumda olduğunu doğrulama ve kullanıcıdan onay alma | Kabul edildi | Sayım açıklaması ve pasif hedef transfer testleri başarılı; transfer formunda onay diyaloğu eklendi |\n| AI-08 | İnternet bağlantısının işlem sırasında kesilmesi | Tarayıcı bağlantı durumunu izleme, çevrim dışıyken POST gönderimini durdurma, bağlantı geri geldiğinde otomatik tekrar yerine hareket geçmişinden kontrol uyarısı gösterme | Kabul edildi; çevrim dışı işlem kuyruğu eklenmedi çünkü mevcut sistem sunucu/veritabanı bağlantısı gerektiriyor | JavaScript kontrolü eklendi; otomatik test ve canlı ağ kesintisi kontrolüyle doğrulanacak |

## Değerlendirme

Yapay zekâ; gereksinimlerin yapılandırılması, veri modeli taslağı, hata ayıklama, güvenlik iyileştirmeleri, test senaryoları ve arayüz düzenlemelerinde yardımcı araç olarak kullanılmıştır. Nihai kararlar proje gereksinimleri ve test sonuçlarına göre verilmiştir.

**Sınırlama:** Yapay zekâ tarafından üretilen kodun doğruluğu tek başına varsayılmamıştır. Özellikle veritabanı işlemleri otomatik entegrasyon testleriyle, canlı sayfalar ise gerçek tarayıcı üzerinden kontrol edilmiştir.

| AI-16 | Parti ve son kullanma tarihi | Parti bazlı stok, geçmiş tarih engeli ve FEFO | Kabul edildi; eski stok için legacy parti eşlemesi | PostgreSQL entegrasyon testi |
| AI-17 | Transfer teslim onayı | Kaynakta stok ayırma, hedefte teslim alma ve parti dağılımı | Kabul edildi | Dispatch/receipt entegrasyon testi |
| AI-18 | Alternatif birim dönüşümü | Ürün katsayısıyla temel birime çevirme | Kabul edildi | CASE/PCS dönüşüm testi |
| AI-19 | Depo bazlı erişim | Kullanıcı-depo eşlemesi ve sunucu tarafı kontrol | Kabul edildi | Atanmamış depoya POST testi |
| AI-20 | Barkod/QR | Browser BarcodeDetector ve manuel fallback | Kabul edildi | API testi; kamera testi cihazda yapılmalı |
| AI-21 | Çevrimdışı taslak | IndexedDB saklama ve çevrimiçi yeniden doğrulama | Kabul edildi; taslak gerçek stok hareketi değildir | Kaynak kontrolü; gerçek cihaz testi ayrıca gerekli |
