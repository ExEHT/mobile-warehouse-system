
# MOBİL DEPO VE STOK TAKİP SİSTEMİ
## 3. Sistem Diyagramları

**Ders:** CENG 409 – System Analysis and Design  
**Proje:** Mobil Depo ve Stok Takip Sistemi

---

# 3.1. İş Akış Diyagramı (Workflow Diagram)

Bu diyagram, kullanıcıların sisteme girişinden stok işleminin tamamlanmasına kadar olan temel süreci göstermektedir. Stok giriş/çıkış ve transfer istekleri benzersiz request_key ile korunur; hasarlı ürünler yalnızca KARANTINA konumuna alınabilir. Depo personeli ve yönetici sayım kaydı oluşturabilir; bekleyen sayımın onay veya reddi yalnızca yönetici tarafından yapılır.

```mermaid
flowchart TD
    A([Başlangıç]) --> B[Kullanıcı sisteme giriş yapar]
    B --> C{Kimlik doğrulama başarılı mı?}
    C -- Hayır --> D[Hata mesajı göster]
    D --> B
    C -- Evet --> E[Kontrol panelini aç]
    E --> F[Ürün ara ve seç]
    F --> G{Ürün mevcut mu?}
    G -- Hayır --> H[Ürün bulunamadı mesajı]
    H --> F
    G -- Evet --> I[İşlem türünü seç]
    I --> J{İşlem türü}
    J -- Stok Girişi --> K[Miktar ve hedef konum gir]
    J -- Hasarlı ürün --> KQ[Hasar açıklaması ve KARANTİNA konumu seç]
    J -- Stok Çıkışı --> L[Miktar ve kaynak konum gir]
    J -- Transfer --> M[Kaynak ve hedef konum seç ve onayla]
    J -- Stok Sorgulama --> N[Mevcut stok bilgilerini göster]
    J -- Sayım --> O[Sayım kaydı oluştur]
    K --> P[Verileri doğrula]
    KQ --> P
    L --> P
    M --> P
    O --> Q{Yönetici yetkili mi?}
    Q -- Hayır --> R[Yetki hatası göster]
    Q -- Evet --> P
    P --> S{İşlem kurallara uygun mu?}
    S -- Hayır --> T[Hata mesajı göster]
    T --> I
    S -- Evet --> RQ{İşlem anahtarı daha önce kullanılmış mı?}
    RQ -- Evet --> DUP[Yinelenen isteği reddet]
    RQ -- Hayır --> U[Stok hareketini kaydet]
    U --> V[Stok miktarını güncelle]
    V --> W{Kritik stok seviyesinin altında mı?}
    W -- Evet --> X[Bildirim oluştur]
    W -- Hayır --> Y[İşlem sonucunu göster]
    X --> Y
    DUP --> Y
    N --> Z([Bitiş])
    Y --> Z
    R --> Z
```

---

# 3.2. Swimlane Diyagramı – Stok Çıkış Süreci

Bu diyagram, stok çıkış işleminin kullanıcı, uygulama ve veri tabanı arasındaki sorumluluk dağılımını göstermektedir.

```mermaid
flowchart TB
    subgraph U["DEPO PERSONELİ"]
        A([Başlangıç]) --> B[Sisteme giriş yap]
        B --> C[Ürün seç]
        C --> D[Stok çıkış miktarını gir]
        D --> E[İşlemi onayla]
    end

    subgraph S["SİSTEM"]
        F[Kullanıcı yetkisini kontrol et]
        G[Ürün ve miktar bilgilerini doğrula]
        H[Mevcut stok miktarını kontrol et]
        I{Stok yeterli mi?}
        J[İşlemi reddet ve hata mesajı göster]
        K[Stok çıkışını gerçekleştir]
        L[İşlem sonucunu kullanıcıya göster]
    end

    subgraph DB["VERİ TABANI"]
        M[Kullanıcı ve ürün bilgilerini getir]
        N[Güncel stok miktarını oku]
        O[Stok miktarını güncelle]
        P[Stok hareketini kaydet]
    end

    E --> F
    F --> M
    M --> G
    G --> H
    H --> N
    N --> I
    I -- Hayır --> J
    I -- Evet --> K
    K --> O
    O --> P
    P --> L
    J --> L
    L --> Q([Bitiş])
```

**Süreç açıklaması:**

1. Depo personeli sisteme giriş yapar.
2. Çıkış yapılacak ürünü seçer.
3. Çıkış miktarını girerek işlemi onaylar.
4. Sistem kullanıcının yetkisini kontrol eder.
5. Sistem ürünün mevcut stok miktarını veri tabanından alır.
6. İstenen miktar mevcut stokla karşılaştırılır.
7. Stok yeterliyse çıkış işlemi atomik olarak gerçekleştirilir.
8. Stok hareketi kullanıcı ve tarih bilgileriyle kaydedilir.
9. Stok yetersizse işlem engellenir ve kullanıcı bilgilendirilir.

---

# 3.3. DFD Context Diagram – Bağlam Diyagramı

Bağlam diyagramı, sistemin dışındaki kullanıcıları ve sistemle aralarındaki veri alışverişini göstermektedir.

```mermaid
flowchart LR
    STAFF[Depo Personeli]
    MANAGER[Depo Yöneticisi]
    SYSTEM((Mobil Depo ve Stok Takip Sistemi))

    STAFF -->|Giriş bilgileri, ürün arama, stok işlemleri| SYSTEM
    SYSTEM -->|Stok bilgileri, işlem sonuçları, hata mesajları| STAFF

    MANAGER -->|Yönetim, sayım, stok düzeltme işlemleri| SYSTEM
    SYSTEM -->|Raporlar, kritik stok uyarıları, işlem geçmişi| MANAGER
```

**Dış varlıklar:**

- Depo Personeli: Stok giriş, çıkış, transfer ve sorgulama işlemlerini gerçekleştirir.
- Depo Yöneticisi: Yönetim, sayım, stok düzeltme ve raporlama işlemlerini gerçekleştirir.

---

# 3.4. DFD Level 0 – Temel Veri Akış Diyagramı

Bu diyagram, sistemin ana süreçlerini, veri depolarını ve veri akışlarını göstermektedir.

```mermaid
flowchart TB
    STAFF[Depo Personeli]
    MANAGER[Depo Yöneticisi]

    P1((1.0 Kullanıcı Yönetimi))
    P2((2.0 Ürün ve Depo Yönetimi))
    P3((3.0 Stok İşlemleri))
    P4((4.0 Sayım ve Düzeltme))
    P5((5.0 Bildirim ve Raporlama))

    D1[(D1 Kullanıcılar)]
    D2[(D2 Ürünler)]
    D3[(D3 Depolar ve Konumlar)]
    D4[(D4 Stok)]
    D5[(D5 Stok Hareketleri)]
    D6[(D6 Sayım Kayıtları)]
    D7[(D7 Bildirimler)]

    STAFF -->|Giriş bilgileri| P1
    MANAGER -->|Giriş bilgileri| P1
    P1 <-->|Kullanıcı bilgileri| D1

    STAFF -->|Ürün arama| P2
    MANAGER -->|Ürün ve depo yönetimi| P2
    P2 <-->|Ürün bilgileri| D2
    P2 <-->|Depo ve raf bilgileri| D3

    STAFF -->|Giriş, çıkış, transfer| P3
    P3 <-->|Ürün ve konum bilgileri| D2
    P3 <-->|Stok bilgileri| D4
    P3 -->|Hareket kayıtları| D5

    STAFF -->|Sayım kaydı oluşturma| P4
MANAGER -->|Sayım onayı, reddi ve düzeltme| P4
    P4 <-->|Sayım bilgileri| D6
    P4 <-->|Stok bilgileri| D4
    P4 -->|Düzeltme hareketleri| D5

    P3 -->|Stok seviyesi bilgisi| P5
    P4 -->|Sayım farkı bilgisi| P5
    P5 -->|Bildirim kayıtları| D7
    P5 -->|Uyarılar ve raporlar| MANAGER
```

---

# 3.5. DFD Level 1 – Stok Çıkış Süreci

Bu diyagram, Level 0 içerisindeki 3.0 Stok İşlemleri sürecinin ayrıntılı gösterimidir.

```mermaid
flowchart TD
    STAFF[Depo Personeli]
    D1[(Kullanıcılar)]
    D2[(Ürünler)]
    D3[(Stok)]
    D4[(Stok Hareketleri)]

    P31((3.1 Kullanıcı Yetkisini Kontrol Et))
    P32((3.2 Ürünü Doğrula))
    P33((3.3 Mevcut Stoku Oku))
    P34((3.4 Çıkış Miktarını Kontrol Et))
    P35((3.5 Stok Miktarını Güncelle))
    P36((3.6 Hareket Kaydı Oluştur))

    A{Stok yeterli mi?}
    B[İşlem reddedilir]
    C[İşlem başarılı mesajı]

    STAFF -->|Kullanıcı bilgisi| P31
    P31 <-->|Rol bilgisi| D1
    STAFF -->|Ürün kodu| P32
    P32 <-->|Ürün bilgisi| D2
    STAFF -->|Çıkış miktarı ve konum| P33
    P33 <-->|Güncel stok| D3
    P33 --> P34
    P34 --> A
    A -- Hayır --> B
    A -- Evet --> P35
    P35 -->|Yeni stok miktarı| D3
    P35 --> P36
    P36 -->|Kullanıcı, ürün, miktar, tarih| D4
    P36 --> C
    B --> STAFF
    C --> STAFF
```

---

# 3.6. ER Diyagramı – Varlık İlişkileri

ER diyagramı, veri tabanındaki temel varlıkları, alanları, birincil anahtarları, yabancı anahtarları ve ilişkileri göstermektedir.

```mermaid
erDiagram
    USERS {
        int user_id PK
        string full_name
        string email UK
        string password_hash
        string role
        boolean is_active
        datetime created_at
    }

    PRODUCTS {
        int product_id PK
        string product_code UK
        string product_name
        string unit
        string description
        boolean is_active
    }

    WAREHOUSES {
        int warehouse_id PK
        string warehouse_code UK
        string warehouse_name
        string address
        boolean is_active
    }

    LOCATIONS {
        int location_id PK
        int warehouse_id FK
        string location_code
        string description
        boolean is_active
    }

    STOCK {
        int stock_id PK
        int product_id FK
        int location_id FK
        decimal quantity
        decimal critical_level
        datetime updated_at
    }

    STOCK_TRANSACTIONS {
        int transaction_id PK
        int product_id FK
        int user_id FK
        string transaction_type
        int source_location_id FK
        int destination_location_id FK
        decimal quantity
        string request_key UK
        datetime created_at
    }

    STOCK_COUNTS {
        int count_id PK
        int product_id FK
        int location_id FK
        int counted_by FK
        decimal system_quantity
        decimal counted_quantity
        decimal difference
        string status
        string request_key UK
        int approved_by FK
        datetime created_at
    }

    NOTIFICATIONS {
        int notification_id PK
        int product_id FK
        int location_id FK
        string notification_type
        string message
        boolean is_read
        datetime created_at
    }

    WAREHOUSES ||--o{ LOCATIONS : contains
    PRODUCTS ||--o{ STOCK : has
    LOCATIONS ||--o{ STOCK : stores
    PRODUCTS ||--o{ STOCK_TRANSACTIONS : involves
    USERS ||--o{ STOCK_TRANSACTIONS : performs
    PRODUCTS ||--o{ STOCK_COUNTS : counted
    LOCATIONS ||--o{ STOCK_COUNTS : inspected
    USERS ||--o{ STOCK_COUNTS : performs
    USERS o|--o{ STOCK_COUNTS : approves
    PRODUCTS ||--o{ NOTIFICATIONS : generates
    LOCATIONS ||--o{ NOTIFICATIONS : concerns
```

---

## 3.7. Diyagramların Genel Değerlendirmesi

Hazırlanan diyagramlar sistemin kullanıcı etkileşimlerini, süreç akışlarını, veri hareketlerini ve veri tabanı ilişkilerini açıklamaktadır.

- Workflow Diagram: Sistemin genel iş akışını gösterir.
- Swimlane Diagram: Stok çıkış sürecindeki sorumlulukları gösterir.
- DFD Context: Sistem ve dış kullanıcılar arasındaki veri alışverişini gösterir.
- DFD Level 0: Sistemin temel süreçlerini ve veri depolarını gösterir.
- DFD Level 1: Stok çıkış sürecinin ayrıntılarını gösterir.
- ER Diagram: Veri tabanı varlıklarını ve ilişkilerini gösterir.

**Doküman:** 03 – Sistem Diyagramları  
**Proje:** Mobil Depo ve Stok Takip Sistemi

## 3.8. Gelişmiş veri modeli ilişkileri

Temel ER diyagramına ProductBatches, ProductUnitConversions, UserWarehouses, TransferRequests ve TransferBatchAllocations varlıkları eklenmiştir. Products 1:N ProductBatches ve ProductUnitConversions; Locations 1:N ProductBatches; Users ile Warehouses arasındaki N:M ilişki UserWarehouses üzerinden; TransferRequests 1:N TransferBatchAllocations üzerinden modellenir. Transferde kaynak miktar dispatch sırasında ayrılır, hedef miktar yalnızca yetkili teslim alma onayında eklenir.


### Gelişmiş ER varlıkları (ana ER modeline ek)

```mermaid
erDiagram
    PRODUCTS ||--o{ PRODUCT_BATCHES : has
    LOCATIONS ||--o{ PRODUCT_BATCHES : stores
    PRODUCTS ||--o{ PRODUCT_UNIT_CONVERSIONS : converts
    USERS ||--o{ USER_WAREHOUSES : assigned
    WAREHOUSES ||--o{ USER_WAREHOUSES : grants
    TRANSFER_REQUESTS ||--o{ TRANSFER_BATCH_ALLOCATIONS : carries

    PRODUCT_BATCHES {
        bigint batch_id PK
        bigint product_id FK
        bigint location_id FK
        string batch_code
        date expiry_date
        decimal quantity
        uuid request_key UK
    }

    PRODUCT_UNIT_CONVERSIONS {
        bigint conversion_id PK
        bigint product_id FK
        string unit_code
        decimal factor_to_base
    }

    USER_WAREHOUSES {
        bigint user_id PK,FK
        bigint warehouse_id PK,FK
        datetime assigned_at
    }

    TRANSFER_REQUESTS {
        bigint transfer_id PK
        bigint transaction_id FK
        bigint product_id FK
        bigint source_location_id FK
        bigint destination_location_id FK
        decimal quantity
        bigint requested_by FK
        bigint received_by FK
        string status
        uuid request_key UK
        datetime received_at
    }

    TRANSFER_BATCH_ALLOCATIONS {
        bigint allocation_id PK
        bigint transfer_id FK
        string batch_code
        date expiry_date
        decimal quantity
    }
```
