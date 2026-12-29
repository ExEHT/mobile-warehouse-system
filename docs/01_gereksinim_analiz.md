
# MOBİL DEPO VE STOK TAKİP SİSTEMİ
## 1. Gereksinim Analizi

**Ders:** CENG 409 – System Analysis and Design  
**Proje:** Mobil Depo ve Stok Takip Sistemi

---

## 1.1. Projenin Amacı

Bu projenin amacı, depo operasyonlarının dijital ortamda yönetilmesini sağlayan, stok hareketlerini kayıt altına alan ve ürün miktarlarının güncel olarak takip edilmesine yardımcı olan mobil uyumlu bir web uygulaması geliştirmektir.

Sistem sayesinde depo personeli stok giriş, stok çıkış ve depo transfer işlemlerini gerçekleştirebilir. Depo yöneticisi ise stok seviyelerini, tüm işlem geçmişini, kritik stok uyarılarını ve sayım farklılıklarını takip edebilir; konum bazında kritik stok eşiğini düzenleyebilir.

## 1.2. Mevcut Problemler

Geleneksel depo yönetiminde karşılaşılabilecek temel problemler şunlardır:

- Stok bilgilerinin manuel tutulması nedeniyle hata oluşması.
- Ürünlerin hangi depoda veya rafta bulunduğunun zor takip edilmesi.
- Stok giriş ve çıkış işlemlerinin eksik kaydedilmesi.
- Yetkisiz kişilerin stok miktarlarını değiştirebilmesi.
- Kritik stok seviyelerinin zamanında fark edilememesi.
- Geçmiş işlemlerin ve işlemi gerçekleştiren kullanıcıların izlenmesinin zorlaşması.
- Fiziksel stok ile sistemdeki stok miktarının farklı olması.

## 1.3. Projenin Hedefleri

1. Depo işlemlerini dijital ortama taşımak.
2. Ürün ve stok bilgilerinin merkezi olarak tutulmasını sağlamak.
3. Stok giriş ve çıkışlarını kayıt altına almak.
4. Depolar ve raflar arasında ürün transferi gerçekleştirmek.
5. Kullanıcı yetkilerini roller üzerinden kontrol etmek.
6. Kritik stok seviyelerini takip etmek.
7. Stok sayımı ve stok düzeltme işlemlerini yönetmek.
8. İşlem geçmişini kullanıcı bazında izleyebilmek.

## 1.4. Proje Kapsamı

### Kapsam Dahilindeki İşlemler

- Kullanıcı girişi ve kimlik doğrulama.
- Depo personeli ve depo yöneticisi rolleri.
- Ürün ekleme, görüntüleme ve arama.
- Ürün koduna ve adına göre arama.
- Stok girişi.
- Stok çıkışı.
- Depolar ve raflar arasında transfer.
- Güncel stok miktarını görüntüleme.
- Ürünlerin depo ve raf konumlarını görüntüleme.
- İşlem geçmişini görüntüleme.
- Kritik stok uyarıları.
- Stok sayımı ve stok düzeltme.
- Mobil cihazlarla uyumlu arayüz.

### Kapsam Dışındaki İşlemler

- Muhasebe ve finans yönetimi.
- Tam kapsamlı ERP entegrasyonu.
- Gelişmiş satın alma ve tedarikçi yönetimi.
- Google Play ve App Store üzerinden uygulama yayımlama.
- Zorunlu barkod veya QR kod entegrasyonu.

## 1.5. Kullanıcı Rolleri

### Depo Personeli

- Sisteme giriş yapabilir.
- Ürün arayabilir.
- Stok bilgilerini görüntüleyebilir.
- Stok girişi yapabilir.
- Stok çıkışı yapabilir.
- Depolar ve raflar arasında transfer gerçekleştirebilir.
- Kendi gerçekleştirdiği işlemleri görüntüleyebilir.

Depo personeli yalnızca kendi stok hareketlerini görüntüleyebilir; stok düzeltmesi yapamaz, kritik stok eşiğini değiştiremez ve ürün silemez.

### Depo Yöneticisi

- Depo personelinin gerçekleştirebildiği işlemleri yapabilir.
- Ürün ve depo bilgilerini yönetebilir.
- Kritik stok seviyelerini belirleyebilir.
- Stok sayımı gerçekleştirebilir.
- Stok farklarını düzeltebilir.
- Kullanıcı bazında işlem geçmişini inceleyebilir.

## 1.6. Fonksiyonel Gereksinimler

| ID | Gereksinim |
|---|---|
| FR-01 | Sistem kullanıcıların güvenli şekilde giriş yapmasını sağlamalıdır. |
| FR-02 | Sistem kullanıcı rollerine göre yetkilendirme yapmalıdır. |
| FR-03 | Kullanıcılar ürünleri kod veya isim ile arayabilmelidir. |
| FR-04 | Sistem ürün bilgilerini ve stok miktarlarını göstermelidir. |
| FR-05 | Yetkili kullanıcılar stok girişi yapabilmelidir. |
| FR-06 | Yetkili kullanıcılar stok çıkışı yapabilmelidir. |
| FR-07 | Sistem stok miktarından fazla çıkış yapılmasını engellemelidir. |
| FR-08 | Kullanıcılar ürünleri farklı depo veya raflara aktarabilmelidir. |
| FR-09 | Sistem tüm stok hareketlerini kayıt altına almalıdır. |
| FR-10 | Sistem işlemi gerçekleştiren kullanıcıyı kaydetmelidir. |
| FR-11 | Sistem kritik stok seviyelerini kontrol etmelidir. |
| FR-12 | Depo yöneticisi stok sayımı gerçekleştirebilmelidir. |
| FR-13 | Depo yöneticisi stok farklarını düzeltebilmelidir. |
| FR-14 | Sistem yetkisiz stok düzeltme işlemlerini engellemelidir. |
| FR-15 | Sistem işlem geçmişini görüntüleyebilmelidir. |
| FR-16 | Sistem başarısız işlemlerde kullanıcıya açıklayıcı mesaj göstermelidir. |

## 1.7. Fonksiyonel Olmayan Gereksinimler

| ID | Gereksinim |
|---|---|
| NFR-01 | Uygulama telefon, tablet ve bilgisayarlarda kullanılabilmelidir. |
| NFR-02 | Kullanıcı şifreleri güvenli şekilde saklanmalıdır. |
| NFR-03 | Yetkisiz erişimler engellenmelidir. |
| NFR-04 | Veriler kalıcı bir veri tabanında saklanmalıdır. |
| NFR-05 | Stok işlemleri tutarlı ve güvenilir şekilde gerçekleştirilmelidir. |
| NFR-06 | Sistem kullanıcıya anlaşılır geri bildirim vermelidir. |
| NFR-07 | Kullanıcı işlemleri denetlenebilir olmalıdır. |
| NFR-08 | Sistem internet üzerinden erişilebilir olmalıdır. |

## 1.8. İş Kuralları

| ID | İş Kuralı |
|---|---|
| BR-01 | Her ürünün benzersiz bir ürün kodu bulunmalıdır. |
| BR-02 | Stok miktarı negatif olamaz. |
| BR-03 | Stok çıkış miktarı mevcut stoktan fazla olamaz. |
| BR-04 | Her stok hareketi kullanıcı ve tarih bilgisiyle kaydedilmelidir. |
| BR-05 | Transfer işleminde kaynak ve hedef konum farklı olmalıdır. |
| BR-06 | Transfer işlemi kaynak stoktan düşülüp hedef stoğa eklenerek tamamlanmalıdır. |
| BR-07 | Depo personeli stok sayımı farkını onaylayamaz. |
| BR-08 | Stok düzeltme işlemini yalnızca depo yöneticisi yapabilir. |
| BR-09 | Stok miktarı kritik seviyenin altına düştüğünde uyarı oluşturulmalıdır. |
| BR-10 | Aynı işlem birden fazla kez kaydedilmemelidir; benzersiz UUID request_key ile yinelenen istekler engellenmelidir. |
| BR-11 | Zorunlu alanlar doldurulmadan stok işlemi tamamlanmamalıdır. |
| BR-12 | Stok hareketleri geçmiş kayıtları korunacak şekilde tutulmalıdır. |

## 1.9. Senaryo Analizi

Aşağıdaki senaryolar sistemin normal, alternatif ve hatalı durumlarda nasıl davranacağını tanımlar.

### Senaryo 1 – Geçersiz Ürün Kodu

- **Tetikleyici:** Kullanıcı sistemde bulunmayan bir ürün kodu girer.
- **Neden:** Ürün kodu yanlış yazılmış veya ürün kayıtlı değildir.
- **Sistem bilgisi:** Girilen ürün koduyla eşleşen kayıt bulunamaz.
- **Kullanıcı mesajı:** "Girilen ürün koduna ait ürün bulunamadı."
- **Sistem tepkisi:** Arama işlemi sonuçsuz tamamlanır.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** Başarısız arama olayı ve kullanıcı bilgisi, güvenlik ve kayıt politikası kapsamında tutulabilir.
- **Sorumlu:** Depo personeli.
- **Güvenli çözüm:** Ürün kodu kontrol edilir ve tekrar aranır.

### Senaryo 2 – Yetersiz Stokla Çıkış

- **Tetikleyici:** Kullanıcı mevcut stoktan daha fazla miktarda çıkış yapmak ister.
- **Neden:** Talep edilen miktar depodaki miktarı aşar.
- **Sistem bilgisi:** Mevcut stok ve istenen çıkış miktarı bilinir.
- **Kullanıcı mesajı:** "Yetersiz stok! Mevcut miktar: [miktar]."
- **Sistem tepkisi:** Stok çıkışını reddeder.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** Reddedilen işlem girişimi ve hata nedeni.
- **Sorumlu:** Depo personeli.
- **Güvenli çözüm:** Mevcut stok miktarına uygun yeni miktar girilir.

### Senaryo 3 – Yinelenen İşlem Gönderimi

- **Tetikleyici:** Kullanıcı aynı stok işlemini tekrar gönderir.
- **Neden:** İnternet gecikmesi veya butona birden fazla basılması.
- **Sistem bilgisi:** İşlem kimliği ve daha önce kaydedilip kaydedilmediği.
- **Kullanıcı mesajı:** "Bu işlem daha önce kaydedilmiş."
- **Sistem tepkisi:** İkinci kayıt engellenir.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** İşlem kimliği ve tekrar gönderim olayı.
- **Sorumlu:** Sistem ve kullanıcı.
- **Güvenli çözüm:** Kullanıcı işlem geçmişini kontrol eder.

### Senaryo 4 – Yetkisiz Stok Düzeltme

- **Tetikleyici:** Depo personeli stok düzeltme işlemi yapmaya çalışır.
- **Neden:** Kullanıcının gerekli yönetici yetkisi yoktur.
- **Sistem bilgisi:** Kullanıcının rolü ve işlem yetkisi.
- **Kullanıcı mesajı:** "Bu işlem için yetkiniz bulunmamaktadır."
- **Sistem tepkisi:** İşlem reddedilir.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** Kullanıcı, işlem girişimi, tarih ve saat.
- **Sorumlu:** Depo yöneticisi.
- **Güvenli çözüm:** Stok düzeltme talebi yöneticiye iletilir.

### Senaryo 5 – İnternet Bağlantısının Kesilmesi

- **Tetikleyici:** Kullanıcı stok işlemini kaydederken internet bağlantısı kesilir.
- **Neden:** Ağ bağlantısının kopması veya sunucunun yanıt vermemesi.
- **Sistem bilgisi:** İşlemin sunucuya ulaşıp ulaşmadığı kesin olmayabilir.
- **Kullanıcı mesajı:** "Bağlantı hatası. İşlem durumunu kontrol ediniz."
- **Sistem tepkisi:** İşlem sonucu doğrulanmadan başarılı mesajı gösterilmez.
- **İşlem engellenir mi?** Sonuç doğrulanana kadar yeni kayıt gönderimi bekletilir.
- **Kaydedilen veri:** Sunucuda tamamlanan işlem ve hata kayıtları.
- **Sorumlu:** Kullanıcı ve sistem yöneticisi.
- **Güvenli çözüm:** Bağlantı sağlandıktan sonra işlem geçmişi kontrol edilir.

### Senaryo 6 – Eş Zamanlı Stok Çıkışı

- **Tetikleyici:** İki kullanıcı aynı ürünün kalan son stok miktarını aynı anda çıkarmaya çalışır.
- **Neden:** Eş zamanlı kullanıcı işlemleri.
- **Sistem bilgisi:** İşlem anındaki güncel stok miktarı.
- **Kullanıcı mesajı:** "Stok miktarı değişti. Lütfen tekrar kontrol ediniz."
- **Sistem tepkisi:** Veri tabanı seviyesinde atomik stok kontrolü yapılır; stok yetersizse işlem reddedilir.
- **İşlem engellenir mi?** Stok yetersizse evet.
- **Kaydedilen veri:** Başarılı işlem ve reddedilen işlem girişimi.
- **Sorumlu:** Sistem.
- **Güvenli çözüm:** Kullanıcı güncel stok miktarını tekrar görüntüler.

### Senaryo 7 – Oturum Süresinin Dolması

- **Tetikleyici:** Oturumu sona ermiş kullanıcı işlem yapmaya çalışır.
- **Neden:** Güvenlik nedeniyle oturumun zaman aşımına uğraması.
- **Sistem bilgisi:** Kullanıcının oturumunun geçersiz olduğu.
- **Kullanıcı mesajı:** "Oturumunuz sona erdi. Lütfen tekrar giriş yapınız."
- **Sistem tepkisi:** Yetkisiz işlem isteği reddedilir.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** Güvenlik kayıtlarında oturum ve başarısız istek bilgisi.
- **Sorumlu:** Kullanıcı.
- **Güvenli çözüm:** Kullanıcı tekrar giriş yapar.

### Senaryo 8 – Hasarlı Ürün

- **Tetikleyici:** Depoya gelen ürünün hasarlı olduğu tespit edilir.
- **Neden:** Taşıma veya depolama sırasında ürün zarar görmüştür.
- **Sistem bilgisi:** Ürün, miktar ve hasar açıklaması.
- **Kullanıcı mesajı:** "Hasarlı ürün kaydı oluşturuldu."
- **Sistem tepkisi:** Ürün normal kullanılabilir stoktan ayrı bir karantina konumunda takip edilir.
- **İşlem engellenir mi?** Normal kullanılabilir stoğa ekleme engellenir; karantina kaydı oluşturulur.
- **Kaydedilen veri:** Ürün, miktar, hasar açıklaması, kullanıcı ve tarih.
- **Sorumlu:** Depo personeli ve depo yöneticisi.
- **Güvenli çözüm:** Yönetici incelemesi sonrasında ürün hakkında karar verilir.

### Senaryo 9 – Zorunlu Açıklamanın Girilmemesi

- **Tetikleyici:** Kullanıcı açıklama gerektiren bir stok düzeltme işlemini açıklama girmeden kaydetmeye çalışır.
- **Neden:** Zorunlu açıklama alanının boş bırakılması.
- **Sistem bilgisi:** Gerekli açıklamanın girilmediği.
- **Kullanıcı mesajı:** "Lütfen işlem açıklamasını giriniz."
- **Sistem tepkisi:** İşlem kaydedilmez.
- **İşlem engellenir mi?** Evet.
- **Kaydedilen veri:** Başarısız doğrulama olayı.
- **Sorumlu:** İşlemi gerçekleştiren kullanıcı.
- **Güvenli çözüm:** Açıklama girilerek işlem yeniden gönderilir.

### Senaryo 10 – Yanlış Depoya Transfer

- **Tetikleyici:** Kullanıcı ürünü yanlış hedef depoya aktarmak ister.
- **Neden:** Hedef depo veya rafın yanlış seçilmesi.
- **Sistem bilgisi:** Kaynak ve hedef depo/raf bilgileri.
- **Kullanıcı mesajı:** "Seçilen hedef konumu kontrol ediniz."
- **Sistem tepkisi:** Kullanıcı onayı ve konum doğrulaması olmadan transfer tamamlanmaz.
- **İşlem engellenir mi?** Hatalı veya geçersiz hedef seçilmişse evet.
- **Kaydedilen veri:** Başarılı transferlerde kaynak, hedef, miktar, kullanıcı ve tarih.
- **Sorumlu:** Depo personeli.
- **Güvenli çözüm:** Doğru hedef depo ve raf seçilerek işlem yeniden yapılır.

## 1.10. Varsayımlar ve Kısıtlar

### Varsayımlar

- Sistemde birden fazla depo bulunabilir.
- Her depoda birden fazla raf veya konum bulunabilir.
- Kullanıcıların sisteme giriş yapabilmesi için hesapları bulunur.
- Ürün ve stok bilgileri sistemde kayıtlıdır.
- Testlerde örnek ve gerçek olmayan veriler kullanılır.
- Çevrimiçi işlemler sunucu üzerinden yürütülür; desteklenen stok giriş/çıkış, transfer isteği ve sayım kayıtları çevrimdışıyken cihaz kuyruğuna alınabilir. Senkronizasyon sırasında sunucu güncel yetki ve stok kurallarını yeniden uygular.

### Kısıtlar

- Sistem web tabanlı olacaktır.
- Mobil cihazlara uyumlu tasarım kullanılacaktır.
- Kullanıcı yetkileri rol tabanlı yönetilecektir.
- Stok miktarlarının tutarlı olması sağlanacaktır.
- Proje, ders kapsamında belirlenen işlevlerle sınırlandırılacaktır.

## 1.11. Paydaş Analizi

| Paydaş | Beklenti / İhtiyaç | Sistemdeki Rolü |
|---|---|---|
| Depo personeli | Ürün bulma, stok giriş/çıkış, transfer ve sayım kaydı oluşturma | STAFF |
| Depo yöneticisi | Stok seviyelerini izleme, kritik eşikleri belirleme, sayım onayı, kullanıcı ve depo yönetimi | MANAGER |
| Öğretim elemanı / değerlendirici | Canlı uygulamaya erişim, gereksinim ve test kanıtlarını inceleme | Değerlendirici |
| Sistem geliştiricisi / bakım sorumlusu | Uygulama, veritabanı, güvenlik, yedekleme ve yayın sürekliliği | Teknik bakım |

## 1.12. Başarı Kriterleri

Proje aşağıdaki kriterlerin karşılanması durumunda başarılı kabul edilir:

1. Kullanıcılar sisteme giriş yapabilmelidir.
2. Kullanıcı rolleri doğru şekilde uygulanmalıdır.
3. Stok girişi ve çıkışı çalışmalıdır.
4. Depolar arası transfer gerçekleştirilebilmelidir.
5. Stok miktarları doğru güncellenmelidir.
6. İşlem geçmişi tutulmalıdır.
7. Kritik stok uyarıları çalışmalıdır.
8. Hatalı ve yetkisiz işlemler engellenmelidir.
9. Uygulama mobil cihazlarda kullanılabilmelidir.
10. Veriler uygulama kapatılıp açıldığında korunmalıdır.

---

**Doküman:** 01 – Gereksinim Analizi  
**Proje:** Mobil Depo ve Stok Takip Sistemi

## 1.13. İleri depo yönetimi kapsamı

- Parti/lot ve son kullanma tarihi: Parti kodu, konum, tarih ve miktar ayrı izlenir. Süresi geçmiş parti stoğa alınmaz ve çıkışta kullanılmaz. FEFO ile tarihi en yakın uygun parti önce tüketilir.
- Teslim onaylı transfer: Kaynak stok transfer başlatılırken ayrılır; hedef depo yetkilisi teslim aldığında hedef stok artırılır.
- Birim dönüşümü: Ürün bazında alternatif birim katsayısı tanımlanır; stok hareketleri temel birimde saklanır.
- Depo bazlı erişim: STAFF yalnızca atandığı depolarda işlem yapabilir; kontrol sunucu tarafında uygulanır. MANAGER tüm depolara erişir.
- Barkod/QR: Benzersiz ürün barkodu ve desteklenen tarayıcılarda kamera taraması; destek yoksa manuel giriş.
- Çevrimdışı çalışma: Kullanıcı çevrimiçiyken oturum açıp paneli açtığında yetkili ürün, konum ve stok görüntüsü IndexedDB'ye kaydedilir. Stok girişi/çıkışı, transfer isteği ve sayım kayıtları benzersiz istek anahtarıyla yerel kuyruğa alınır; sunucu kabul edene kadar ortak stok değişmez. Bağlantı geri geldiğinde güncel oturum ve CSRF bilgisi yenilenir, işlemler sırayla sunucuya gönderilir. Yetki, stok veya iş kuralı nedeniyle reddedilen kayıtlar kuyrukta korunur; ağ kesintisinde sonucu belirsiz kalan istekler aynı anahtarla tekrar gönderilerek yinelenen kayıt engellenir. Çevrimdışı stok görüntüsü eski olabilir; cihazlar arası anlık eşitleme yoktur.
