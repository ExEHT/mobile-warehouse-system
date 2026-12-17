
# MOBİL DEPO VE STOK TAKİP SİSTEMİ
## 2. Veri Tabanı Tasarımı

**Ders:** CENG 409 – System Analysis and Design  
**Proje:** Mobil Depo ve Stok Takip Sistemi

---

## 2.1. Veri Tabanının Amacı

Veri tabanı, sistemde bulunan kullanıcı, ürün, depo, raf, stok ve stok hareketi bilgilerinin kalıcı ve tutarlı şekilde saklanmasını sağlar.

Veri tabanı tasarımı; stok giriş, stok çıkış, transfer, sayım ve stok düzeltme işlemlerinin güvenilir şekilde yürütülmesini destekleyecek biçimde hazırlanmıştır.

## 2.2. Veri Tabanı Tabloları

Temel sekiz tabloya ek olarak beş gelişmiş takip tablosu kullanılır; toplam on üç tablo vardır. `stock_counts` tablosunda aynı sayım isteğinin yinelenmesini engelleyen benzersiz `request_key` alanı da bulunur:

1. Users
2. Products
3. Warehouses
4. Locations
5. Stock
6. StockTransactions
7. StockCounts
8. Notifications

---

## 2.3. Tablo Yapıları

### 1. Users – Kullanıcılar

Sisteme erişen kullanıcıların bilgilerini tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| user_id | INTEGER | Birincil anahtar |
| full_name | VARCHAR(100) | Kullanıcının adı ve soyadı |
| email | VARCHAR(150) | Benzersiz e-posta adresi |
| password_hash | VARCHAR(255) | Şifrelenmiş parola özeti |
| role | VARCHAR(20) | STAFF veya MANAGER |
| is_active | BOOLEAN | Kullanıcı aktiflik durumu |
| created_at | TIMESTAMP | Kayıt tarihi |

**Birincil anahtar:** user_id

**Bütünlük kuralları:**
- E-posta adresi benzersiz olmalıdır.
- Parolalar açık metin olarak saklanmamalıdır.
- Kullanıcı rolü yalnızca STAFF veya MANAGER olabilir.

### 2. Products – Ürünler

Depoda takip edilen ürünlerin bilgilerini tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| product_id | INTEGER | Birincil anahtar |
| product_code | VARCHAR(50) | Benzersiz ürün kodu |
| product_name | VARCHAR(150) | Ürün adı |
| unit | VARCHAR(20) | Ölçü birimi |
| description | TEXT | Ürün açıklaması |
| is_active | BOOLEAN | Ürün aktiflik durumu |
| created_at | TIMESTAMP | Kayıt tarihi |

**Birincil anahtar:** product_id

**Bütünlük kuralları:**
- Her ürünün benzersiz ürün kodu olmalıdır.
- Ürün adı ve ölçü birimi boş bırakılamaz.
- Stok bulunan ürünler doğrudan silinmemelidir.

### 3. Warehouses – Depolar

Sistemdeki depo bilgilerini tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| warehouse_id | INTEGER | Birincil anahtar |
| warehouse_code | VARCHAR(30) | Benzersiz depo kodu |
| warehouse_name | VARCHAR(100) | Depo adı |
| address | TEXT | Depo adresi |
| is_active | BOOLEAN | Depo aktiflik durumu |

**Birincil anahtar:** warehouse_id

**Bütünlük kuralları:**
- Depo kodları benzersiz olmalıdır.
- Depo adı boş bırakılamaz.

### 4. Locations – Raf ve Konumlar

Depolar içerisindeki raf ve ürün konumlarını tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| location_id | INTEGER | Birincil anahtar |
| warehouse_id | INTEGER | Depo yabancı anahtarı |
| location_code | VARCHAR(50) | Raf veya konum kodu |
| description | TEXT | Konum açıklaması |
| is_active | BOOLEAN | Konum aktiflik durumu |

**Birincil anahtar:** location_id

**Yabancı anahtar:** warehouse_id → Warehouses.warehouse_id

**Bütünlük kuralları:**
- Her konum bir depoya bağlı olmalıdır.
- Aynı depo içerisinde konum kodları benzersiz olmalıdır.
- Stok bulunan konumlar doğrudan silinmemelidir.

### 5. Stock – Stok

Ürünlerin depo ve raf bazında mevcut miktarlarını tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| stock_id | INTEGER | Birincil anahtar |
| product_id | INTEGER | Ürün yabancı anahtarı |
| location_id | INTEGER | Konum yabancı anahtarı |
| quantity | DECIMAL(12,2) | Mevcut stok miktarı |
| critical_level | DECIMAL(12,2) | Kritik stok seviyesi |
| updated_at | TIMESTAMP | Son güncelleme tarihi |

**Birincil anahtar:** stock_id

**Yabancı anahtarlar:**
- product_id → Products.product_id
- location_id → Locations.location_id

**Bütünlük kuralları:**
- Stok miktarı negatif olamaz.
- Kritik stok seviyesi negatif olamaz.
- Aynı ürün aynı konumda birden fazla stok kaydı oluşturamaz.
- Ürün ve konum birlikte benzersiz olmalıdır.

### 6. StockTransactions – Stok Hareketleri

Sistemde gerçekleştirilen stok giriş, çıkış ve transfer işlemlerini kayıt altına alır.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| transaction_id | INTEGER | Birincil anahtar |
| product_id | INTEGER | Ürün yabancı anahtarı |
| user_id | INTEGER | İşlemi yapan kullanıcı |
| transaction_type | VARCHAR(20) | IN, OUT veya TRANSFER |
| source_location_id | INTEGER | Kaynak konum |
| destination_location_id | INTEGER | Hedef konum |
| quantity | DECIMAL(12,2) | İşlem miktarı |
| description | TEXT | İşlem açıklaması |
| request_key | UUID | Yinelenen isteği önleme anahtarı; benzersiz |
| created_at | TIMESTAMP | İşlem tarihi |

**Birincil anahtar:** transaction_id

**Yabancı anahtarlar:**
- product_id → Products.product_id
- user_id → Users.user_id
- source_location_id → Locations.location_id
- destination_location_id → Locations.location_id

**Bütünlük kuralları:**
- İşlem miktarı sıfırdan büyük olmalıdır.
- IN işleminde hedef konum bulunmalıdır.
- OUT işleminde kaynak konum bulunmalıdır.
- TRANSFER işleminde kaynak ve hedef konum bulunmalıdır.
- Kaynak ve hedef konum aynı olamaz.
- Aynı request_key ikinci kez işlenmemelidir.
- Stok hareketleri geçmişi korunmalıdır.

### 7. StockCounts – Stok Sayımları

Fiziksel sayım sonuçlarını ve sistem stokuyla arasındaki farkları tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| count_id | INTEGER | Birincil anahtar |
| product_id | INTEGER | Ürün yabancı anahtarı |
| location_id | INTEGER | Sayım yapılan konum |
| counted_by | INTEGER | Sayımı yapan kullanıcı |
| system_quantity | DECIMAL(12,2) | Sayım öncesi sistem miktarı |
| counted_quantity | DECIMAL(12,2) | Fiziksel sayım miktarı |
| difference | DECIMAL(12,2) | Sayım farkı |
| status | VARCHAR(20) | PENDING veya APPROVED |
| approved_by | INTEGER | Onaylayan yönetici |
| notes | TEXT | Sayım açıklaması |
| request_key | UUID | Yinelenen sayım isteğini engelleyen benzersiz anahtar |
| created_at | TIMESTAMP | Sayım tarihi |

**Birincil anahtar:** count_id

**Yabancı anahtarlar:**
- product_id → Products.product_id
- location_id → Locations.location_id
- counted_by → Users.user_id
- approved_by → Users.user_id

**Bütünlük kuralları:**
- Fiziksel sayım miktarı negatif olamaz.
- Sayım farkı, fiziksel miktar ile sistem miktarı arasındaki farktır.
- Sayım düzeltmesi yönetici onayı olmadan stoklara uygulanamaz.
- Onaylanan sayımın kullanıcı ve tarih bilgileri saklanmalıdır.

### 8. Notifications – Bildirimler

Kritik stok seviyeleri ve sistem uyarılarını tutar.

| Alan | Veri Tipi | Açıklama |
|---|---|---|
| notification_id | INTEGER | Birincil anahtar |
| product_id | INTEGER | İlgili ürün |
| location_id | INTEGER | İlgili konum |
| notification_type | VARCHAR(30) | Bildirim türü |
| message | TEXT | Bildirim içeriği |
| is_read | BOOLEAN | Okunma durumu |
| created_at | TIMESTAMP | Bildirim tarihi |

**Birincil anahtar:** notification_id

**Yabancı anahtarlar:**
- product_id → Products.product_id
- location_id → Locations.location_id

**Bütünlük kuralları:**
- Bildirim içeriği boş olamaz.
- Kritik stok bildirimi ilgili ürün ve konumla ilişkilendirilmelidir.

---

## 2.4. Tablolar Arasındaki İlişkiler

| İlişki | Kardinalite | Açıklama |
|---|---|---|
| Warehouses – Locations | 1:N | Bir depo birden fazla konuma sahiptir. |
| Products – Stock | 1:N | Bir ürün farklı konumlarda stoklanabilir. |
| Locations – Stock | 1:N | Bir konumda birden fazla ürün bulunabilir. |
| Products – StockTransactions | 1:N | Bir ürün birçok stok hareketine konu olabilir. |
| Users – StockTransactions | 1:N | Bir kullanıcı birçok stok hareketi yapabilir. |
| Products – StockCounts | 1:N | Bir ürün birçok kez sayılabilir. |
| Locations – StockCounts | 1:N | Bir konum birçok kez sayılabilir. |
| Users – StockCounts | 1:N | Bir kullanıcı birçok sayım gerçekleştirebilir. |
| Products – Notifications | 1:N | Bir ürün için birden fazla bildirim oluşturulabilir. |
| Locations – Notifications | 1:N | Bir konum için birden fazla bildirim oluşturulabilir. |

## 2.5. Varlıklar Arasındaki Genel İlişki

- Bir depo birçok konuma sahiptir.
- Her konum yalnızca bir depoya bağlıdır.
- Ürünler farklı konumlarda stoklanabilir.
- Her stok kaydı bir ürün ve bir konumla ilişkilidir.
- Stok hareketleri ürün ve kullanıcı bilgisiyle kaydedilir.
- Transfer işlemlerinde hem kaynak hem hedef konum bilgisi tutulur.
- Sayım işlemleri ürün, konum ve kullanıcı bilgisiyle ilişkilendirilir.
- Kritik stok bildirimleri ilgili ürün ve konuma bağlanır.

## 2.6. Veri Bütünlüğü ve Güvenlik

Veri tabanında aşağıdaki kurallar uygulanacaktır:

1. Birincil anahtarlar her kaydı benzersiz şekilde tanımlar.
2. Yabancı anahtarlar ilişkili kayıtların bütünlüğünü korur.
3. Negatif stok miktarına izin verilmez.
4. Stok çıkışlarında güncel stok miktarı kontrol edilir.
5. Transfer işlemleri tek bir atomik işlem içerisinde tamamlanır.
6. Aynı isteğin tekrar işlenmesini önlemek için benzersiz işlem anahtarı kullanılır.
7. Stok düzeltme yetkisi yalnızca depo yöneticisine verilir.
8. Kullanıcı parolaları güvenli parola özeti olarak saklanır.
9. Stok hareketleri denetim amacıyla korunur.
10. Veri tabanı erişim yetkileri kullanıcı rollerine göre sınırlandırılır.

## 2.7. Sonuç

Bu veri tabanı tasarımı, Mobil Depo ve Stok Takip Sistemi'nin temel işlevlerini destekleyecek şekilde oluşturulmuştur.

Sekiz temel tablo aracılığıyla kullanıcı yönetimi, ürün takibi, depo ve raf yönetimi, stok hareketleri, sayım işlemleri ve bildirimler merkezi olarak yönetilebilecektir.

**Doküman:** 02 – Veri Tabanı Tasarımı  
**Proje:** Mobil Depo ve Stok Takip Sistemi

## 2.7. Gelişmiş depo tabloları

- ProductBatches: batch_id (PK), product_id (FK), location_id (FK), batch_code, expiry_date, quantity, request_key (unique), created_at. Parti miktarı negatif olamaz; FEFO çıkışı tarihi en yakın geçerli partiden yapılır.
- ProductUnitConversions: conversion_id (PK), product_id (FK), unit_code, factor_to_base. Ürün/birim çifti benzersiz, katsayı pozitiftir.
- UserWarehouses: user_id (PK/FK), warehouse_id (PK/FK), assigned_at. Personel-depo N:M ilişkisini kurar.
- TransferRequests: transfer_id (PK), transaction_id (FK), product_id (FK), source_location_id (FK), destination_location_id (FK), quantity, requested_by (FK), received_by (FK), status, notes, request_key (unique), created_at, received_at. Durum IN_TRANSIT, RECEIVED veya CANCELLED olabilir.
- TransferBatchAllocations: allocation_id (PK), transfer_id (FK), batch_code, expiry_date, quantity. Transfer sırasında taşınan parti dağılımını korur.

İlişkiler: Products 1:N ProductBatches ve ProductUnitConversions; Locations 1:N ProductBatches; Users N:M Warehouses ilişkisi UserWarehouses üzerinden kurulur; TransferRequests 1:N TransferBatchAllocations ilişkisine sahiptir.

## 2.8. Sonuç

On üç ilişkili tablo; temel depo yönetiminin yanında parti izleme, birim dönüşümü, depo bazlı yetki ve transfer teslim sürecini destekler.
