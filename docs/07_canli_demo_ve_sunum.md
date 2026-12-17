# Canlı Demo ve Sunum Rehberi

**Proje:** Mobil Depo ve Stok Takip Sistemi  
**Ders:** CENG 409 – System Analysis and Design  
**Canlı uygulama:** https://mobile-warehouse-system.onrender.com  
**Kaynak kod:** https://github.com/ExEHT/mobile-warehouse-system

## 1. Sunumdan önce

- [ ] Canlı uygulamayı açın. Ücretsiz Render servisi uykuya geçtiyse ilk isteğin başlaması için bekleyin.
- [ ] Yönetici hesabıyla giriş yapın. Demo kullanıcı bilgilerini sunumdan önce güvenli şekilde hazırlayın; parola GitHub'a veya bu belgeye yazılmamalıdır.
- [ ] Genel Bakış sayfasının açıldığını doğrulayın.
- [ ] Ürünler, Stok Durumu, Stok Hareketleri, Stok Giriş/Çıkış, Depo Transferi, Stok Sayımı ve Depo/Raflar sayfalarını tek tek açın.
- [ ] Sayfalar arasında gezinirken sol menünün tüm seçeneklerinin ve oturum kapatma bağlantısının erişilebilir olduğunu kontrol edin.
- [ ] Depo/raf ve ürün demo kayıtlarının bulunduğunu doğrulayın.

## 2. Önerilen 5–7 dakikalık demo akışı

### A. Sisteme giriş ve roller
1. Yönetici hesabıyla giriş yapın.
2. Kontrol panelindeki ürün ve stok özetini gösterin.
3. Ürün kataloğunu ve ürün aramasını gösterin.
4. Kullanıcı Yönetimi ekranından personel hesabının rol bazlı yönetimini açıklayın.

### B. Stok işlemleri
1. Stok Giriş/Çıkış ekranında bir ürün ve raf seçin.
2. Küçük bir miktarda stok girişi yapın.
3. Stok Durumu ekranında yeni miktarı gösterin.
4. Stok çıkışı yapın ve güncel miktarı tekrar gösterin.
5. Stok Hareketleri ekranında giriş/çıkış kayıtlarını, işlemi yapan kullanıcıyı ve zamanı gösterin.

### C. Depolar/raflar arası transfer
1. Depo Transferi ekranında ürünü seçin.
2. Kaynak ve hedef rafları farklı olacak şekilde seçin.
3. Küçük bir transfer miktarı girip işlemi tamamlayın.
4. Stok Durumu ve Stok Hareketleri ekranlarında kaynak/hedef değişimini gösterin.

### D. Stok sayımı ve yönetici onayı
1. Stok Sayımı ekranında ürün, konum ve fiziksel miktarı girerek sayım kaydı oluşturun.
2. Kaydın beklemede olduğunu gösterin.
3. Yönetici onayıyla sayım farkının stoğa uygulanmasını gösterin.
4. Stok hareketleri geçmişinde düzeltme hareketinin oluştuğunu açıklayın.

### E. Güvenlik ve hata kontrolü
1. Stokta bulunandan fazla çıkış denendiğinde sistemin işlemi engellediğini açıklayın. Canlı demo verisini riske atmamak için bu testi yalnızca gerekirse ve küçük/zararsız bir örnekle yapın.
2. Personel rolüyle yöneticiye özel bir ekrana erişimin engellendiğini gösterin.
3. Çıkış yaparak oturumun kapandığını gösterin.

## 3. Personel rolüyle kontrol

Sunumdan önce ayrı bir STAFF hesabı oluşturun. Personel hesabıyla:
- Ürün arama ve stok görüntüleme,
- Stok girişi/çıkışı ve transfer,
- Sayım kaydı oluşturma

işlemlerini kontrol edin. Yöneticiye özel kullanıcı yönetimi, raporlar ve sayım onayı işlemlerinin personel tarafından yapılamadığını doğrulayın.

## 4. Sunum sırasında anlatılacak teknik yapı

- **Arayüz:** HTML, CSS ve JavaScript; mobil uyumlu web arayüzü.
- **Sunucu:** Python ve Flask.
- **Veritabanı:** PostgreSQL.
- **Veritabanı erişimi:** Psycopg.
- **Sunucu çalıştırma:** Gunicorn.
- **Güvenlik:** Hash'lenmiş parolalar, STAFF/MANAGER rol kontrolü, CSRF koruması, sunucu tarafı doğrulama.
- **Test:** Pytest birim testleri ve PostgreSQL entegrasyon testleri; GitHub Actions ile otomatik çalıştırma.

## 5. Öğretim elemanına verilecekler

- Canlı uygulama bağlantısı: https://mobile-warehouse-system.onrender.com
- GitHub kaynak kodu: https://github.com/ExEHT/mobile-warehouse-system
- Yönetici ve personel demo hesapları: kullanıcı adı/parolaları ayrı ve güvenli şekilde paylaşın.
- Bu repodaki gereksinim analizi, veritabanı tasarımı, sistem diyagramları, test senaryoları ve AI geliştirme günlüğü belgeleri.

## 6. Canlı demo için önemli notlar

- Render ücretsiz web servisi boşta kaldığında uykuya geçebilir. Sunumdan önce uygulamayı açıp hazır bekletin.
- Ücretsiz servislerde ilk açılış gecikebilir; bu tek başına uygulamanın bozuk olduğu anlamına gelmez.
- Demo sırasında gerçek kişisel veri veya gerçek depo verisi kullanmayın.
- Stok işlemleri canlı veritabanına yazılır. Sunum için küçük miktarlar kullanın ve demo kayıtlarını önceden kontrol edin.
- Uygulamanın erişilebilirliği sunum günü ayrıca kontrol edilmelidir; bu belge canlı servis için kesintisiz çalışma garantisi vermez.


## 7. Gelişmiş özelliklerin kısa demosu

İsteğe bağlı modülleri sunumda göstermek için:
1. Gelişmiş Depo İşlemleri ekranını açın.
2. Ürüne barkod atanmışsa barkod/QR alanından kamerayı açıp tarayın; desteklenmiyorsa kodu elle girin.
3. Yönetici olarak ürün için alternatif birim dönüşümü tanımlayın (ör. 1 KOLI = 12 ADET).
4. Parti/lot girişi yapıp son kullanma tarihini gösterin. Geçmiş tarihli lot girişinin reddedildiğini açıklayın.
5. Parti çıkışında FEFO kuralını açıklayın: son kullanma tarihi en yakın geçerli parti önce tüketilir.
6. Transferi yola çıkarın; kaynak stoktan ayrıldığını, hedef stokun teslim onayına kadar artmadığını gösterin. Hedef depo yetkili personeliyle teslim alın.
7. Personel depo atamasını yönetici ekranından değiştirin; personelin atanmamış depoda işlem yapamadığını gösterin.
8. Çevrimdışı taslak için ağ bağlantısı kesildiğinde formun yerel taslak olarak saklandığını açıklayın. Taslak çevrimiçi yeniden gönderilip sunucu tarafından kabul edilmeden stok hareketi sayılmaz.

**Demo güvenliği:** Bu işlemler canlı veritabanına yazılır. Sunumdan önce küçük test miktarları ve ayrı demo lotları kullanın; kritik stok ve sayım verilerini bozmayın.
