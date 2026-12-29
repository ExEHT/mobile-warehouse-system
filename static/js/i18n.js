(() => {
  "use strict";

  const STORAGE_KEY = "depotakip.language";
  const SUPPORTED = ["tr", "en", "ar", "de", "fr", "es", "ru"];
  const LANGUAGES = {
    tr: "Türkçe",
    en: "English",
    ar: "العربية", de: "Deutsch", fr: "Français", es: "Español", ru: "Русский"
  };

  // Only static interface text is translated. Values entered by users and
  // database content (product, warehouse, shelf and person names) are untouched.
  const DICT = {
    en: {
      "Genel Bakış":"Overview","Ürünler":"Products","Stok Durumu":"Stock Status",
      "Stok Hareketleri":"Stock Movements","Stok Giriş / Çıkış":"Stock In / Out",
      "Depo Transferi":"Warehouse Transfer","Stok Sayımı":"Stock Count",
      "Depo / Raflar":"Warehouses / Shelves","Gelişmiş Depo İşlemleri":"Advanced Warehouse Operations",
      "YÖNETİM":"ADMINISTRATION","Kullanıcı Yönetimi":"User Management","Raporlar":"Reports",
      "Oturumu Kapat":"Sign Out","Genel Bakış":"Overview","DepoTakip":"WarehouseTrack",
      "Depo Yöneticisi":"Warehouse Manager","Depo Personeli":"Warehouse Staff",
      "Hoş Geldiniz":"Welcome","Devam etmek için hesabınıza giriş yapın.":"Sign in to continue.",
      "E-posta adresi":"Email address","Parola":"Password","Parolanızı girin":"Enter your password",
      "Güvenli Giriş Yap":"Sign In Securely","Yetkili kullanıcı erişimi":"Authorized users only",
      "Ana Sayfaya Dön":"Return to Dashboard","Giriş Sayfasına Dön":"Return to Login",
      "Depo Raporları":"Warehouse Reports","Stok durumunu ve depo hareketlerini analiz edin.":"Analyze stock levels and warehouse activity.",
      "Rapor Filtreleri":"Report Filters","Başlangıç Tarihi":"Start Date","Bitiş Tarihi":"End Date",
      "İşlem Türü":"Transaction Type","Tüm işlemler":"All transactions","Stok Girişi":"Stock In",
      "Stok Çıkışı":"Stock Out","Transfer":"Transfer","Raporu Filtrele":"Filter Report",
      "Genel Depo Özeti":"Warehouse Summary","Toplam Ürün":"Total Products","Toplam Stok":"Total Stock",
      "Kritik Stoklu Ürün":"Products at Critical Stock","İşlem Sayısı":"Transaction Count",
      "Stok Hareketleri":"Stock Movements","Tarih":"Date","Ürün":"Product","İşlem":"Transaction",
      "Miktar":"Quantity","Kullanıcı":"User","Kritik Stok Uyarıları":"Low Stock Alerts",
      "Ürün Kodu":"Product Code","Ürün Adı":"Product Name","Mevcut Stok":"Current Stock",
      "Minimum Stok":"Minimum Stock","Seçilen kriterlere uygun işlem bulunamadı.":"No transactions match the selected filters.",
      "Kritik stok uyarısı bulunmuyor.":"No critical stock alerts.",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Manage products and view the product catalogue.",
      "Ürün Ekle":"Add Product","Ürün Ara":"Search Products","Ara":"Search","Temizle":"Clear",
      "Kaydet":"Save","İptal":"Cancel","Güncelle":"Update","Sil":"Delete","Düzenle":"Edit",
      "Durum":"Status","Aktif":"Active","Pasif":"Inactive","İşlemler":"Actions",
      "Ürün kodu":"Product code","Ürün adı":"Product name","Birim":"Unit","Açıklama":"Description",
      "Barkod":"Barcode","Yeni Ürün":"New Product","Ürün Kaydet":"Save Product",
      "Stok İşlemleri":"Stock Operations","Stok Girişi / Çıkışı":"Stock In / Out",
      "İşlem Geçmişi":"Transaction History","Depolar":"Warehouses",
      "Depo / Raf Yönetimi":"Warehouse / Shelf Management","Yeni Konum Ekle":"Add Location",
      "Depo Adı":"Warehouse Name","Konum Kodu":"Location Code","Raf Kodu":"Shelf Code",
      "Giriş":"In","Çıkış":"Out","Kaydet":"Save","Onayla":"Confirm","Reddet":"Reject",
      "Bekleyen":"Pending","Tamamlandı":"Completed","Teslim Aldım":"Received",
      "Kaynak Depo":"Source Warehouse","Hedef Depo":"Destination Warehouse",
      "Kaynak Konum":"Source Location","Hedef Konum":"Destination Location",
      "Personel":"Staff","E-posta":"Email","Rol":"Role","Yönetici":"Manager",
      "Depo Personeli":"Warehouse Staff","Yeni Kullanıcı":"New User","Kullanıcı Ekle":"Add User",
      "Raporlar":"Reports","Gelişmiş Depo İşlemleri":"Advanced Warehouse Operations",
      "Barkod / QR ile Ürün Bul":"Find Product by Barcode / QR",
      "Barkod değer":"Barcode value","Barkodu Ürüne Ata":"Assign Barcode to Product",
      "Bekleyen çevrimdışı taslakları gönder":"Send Pending Offline Drafts",
      "Taslakları temizle":"Clear Drafts","Barkod veya ürün kodu":"Barcode or product code",
      "Barkodu okutun veya yazın":"Scan or enter barcode","Ürünü Bul":"Find Product",
      "Kamerayı Aç":"Open Camera","Kamerayı Kapat":"Close Camera",
      "Parti / Lot Bazlı Stok Girişi":"Batch / Lot Stock Receipt",
      "Parti / Lot Kodu":"Batch / Lot Code","Son Kullanma Tarihi (varsa)":"Expiry Date (if applicable)",
      "İşlem Birimi (dönüşüm tanımlıysa)":"Transaction Unit (if conversion is configured)",
      "Temel birim için boş bırakın":"Leave blank for base unit",
      "Parti Stoğunu Kaydet":"Save Batch Stock","Parti / Son Kullanma Takibi":"Batch / Expiry Tracking",
      "Parti":"Batch","Konum":"Location","SKT":"Expiry Date","Süresi geçmiş":"Expired",
      "30 gün içinde":"Within 30 days","Normal":"Normal","Parti kaydı bulunmuyor.":"No batch records found.",
      "Parti Bazlı Çıkış (FEFO)":"Batch-based Issue (FEFO)",
      "Uygun Partilerden Çıkış Yap":"Issue from Eligible Batches","Birim Dönüşümü":"Unit Conversion",
      "Alternatif Birim Kodu":"Alternative Unit Code","Temel birim karşılığı":"Equivalent in Base Units",
      "Dönüşümü Kaydet":"Save Conversion","Temel Birim":"Base Unit","Alternatif Birim":"Alternative Unit",
      "Katsayı":"Factor","Ek dönüşüm tanımlanmamış.":"No additional conversions defined.",
      "Depolar Arası Teslim Kontrollü Transfer":"Inter-warehouse Transfer with Receipt Confirmation",
      "Açıklama":"Description","Transferi Yola Çıkar":"Dispatch Transfer",
      "Hedef Depo Teslim Bekleyenler":"Transfers Awaiting Destination Receipt",
      "İstek Sahibi":"Requested By","Bekleyen transfer yok.":"No pending transfers.",
      "Personel Depo Yetkilendirmesi":"Staff Warehouse Permissions",
      "Erişimleri Kaydet":"Save Access","Oturumunuz sona erdi. Lütfen tekrar giriş yapın.":"Your session has expired. Please sign in again.",
      "Bu işlem için yönetici yetkisi gereklidir.":"Manager permission is required for this action.",
      "E-posta veya parola hatalı.":"Incorrect email or password.",
      "Giriş işlemi şu anda tamamlanamıyor.":"Sign-in cannot be completed right now.",
      "Çevrimdışı":"Offline","Bağlantı yeniden kuruldu":"Connection restored",
      "Dil":"Language","Dil seçin":"Choose language","Depo operasyonlarınızın genel durumu.":"Overview of your warehouse operations.","Çevrimdışı çalışma alanı":"Offline workspace","Cihaz verileri hazırlanıyor…":"Preparing device data…","Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Manage your warehouse and stock operations here.","Kritik Stok Kaydı":"Critical Stock Records","Kritik Stok Bildirimleri":"Critical Stock Notifications","Hızlı İşlemler":"Quick Actions","Sık kullanılan depo işlemlerine hızlı erişim.":"Quick access to frequently used warehouse operations.","Ürünleri Görüntüle":"View Products","Ürün bilgilerini incele":"Review product information","Stok Sorgula":"Check Stock","Güncel stok miktarlarını gör":"View current stock quantities","Fiziksel sayım kaydı oluştur":"Create a physical count record","İşlem geçmişini incele":"Review transaction history","Stok miktarını güncelle":"Update stock quantity","Ürünleri farklı konumlara aktar":"Move products to different locations","Ürün Yönetimi":"Product Management","Depodaki ürünleri görüntüleyin ve yönetin.":"View and manage warehouse products.","Yeni Ürün Ekle":"Add New Product","Ölçü Birimi":"Unit of Measure","Birim seçiniz":"Select a unit","Kilogram":"Kilogram","Litre":"Litre","Metre":"Meter","Kutu":"Box","Adet":"Piece","Barkod / QR kod değeri (isteğe bağlı)":"Barcode / QR code (optional)","Kayıtlı Ürünler":"Registered Products","Yönetim":"Management","Pasife Al":"Deactivate","Etkinleştir":"Activate","Henüz ürün kaydı bulunmuyor.":"No products have been registered yet.","Stok Ara":"Search Stock","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"View current product quantities and locations.","Sorgula":"Search","Mevcut Stok Kayıtları":"Current Stock Records","Depo":"Warehouse","Raf":"Shelf","Kritik Seviye":"Critical Level","Kritik Stok":"Critical Stock","Stok kaydı bulunamadı.":"No stock records found.","Depo ve Raf Yönetimi":"Warehouse and Shelf Management","Depoları ve depo içindeki raf konumlarını yönetin.":"Manage warehouses and shelf locations.","Yeni Depo Oluştur":"Create New Warehouse","Yeni Raf / Konum Oluştur":"Create New Shelf / Location","Bağlı Depo":"Parent Warehouse","Depo seçin":"Select a warehouse","Raf / Konum Adı":"Shelf / Location Name","Adres":"Address","Depo Oluştur":"Create Warehouse","Konum Oluştur":"Create Location","Kayıtlı Depolar":"Registered Warehouses","Depo Kodu":"Warehouse Code","Henüz kayıtlı kullanıcı bulunmuyor.":"No users have been registered yet.","Kullanıcı Yönetimi":"User Management","Sistem kullanıcılarını ve erişim rollerini yönetin.":"Manage system users and access roles.","Yeni Kullanıcı Oluştur":"Create New User","Ad Soyad":"Full Name","Geçici Şifre":"Temporary Password","En az 10 karakter":"At least 10 characters","Kullanıcı Rolü":"User Role","Kullanıcı Oluştur":"Create User","Kayıtlı Kullanıcılar":"Registered Users","Kayıt Tarihi":"Registration Date","Rol Yetkileri":"Role Permissions","Depo Personeli":"Warehouse Staff","Depo Yöneticisi":"Warehouse Manager","İzinli":"Allowed","Yetkisiz":"Not Allowed","İşlem Geçmişi":"Transaction History","İşlem türü":"Transaction type","Ürün kodu veya ürün adı...":"Product code or product name...","Ürün kodu veya adı...":"Product code or name...","Stok kaydı bulunamadı.":"No stock records found."
    },
    de: {"Genel Bakış":"Übersicht","Ürünler":"Produkte","Stok Durumu":"Lagerbestand","Stok Hareketleri":"Lagerbewegungen","Stok Giriş / Çıkış":"Wareneingang / -ausgang","Depo Transferi":"Lagertransfer","Stok Sayımı":"Inventur","Depo / Raflar":"Lager / Regale","Gelişmiş Depo İşlemleri":"Erweiterte Lagerverwaltung","YÖNETİM":"VERWALTUNG","Kullanıcı Yönetimi":"Benutzerverwaltung","Raporlar":"Berichte","Oturumu Kapat":"Abmelden","Depo Yöneticisi":"Lagerleiter","Depo Personeli":"Lagermitarbeiter","Hoş Geldiniz":"Willkommen","E-posta adresi":"E-Mail-Adresse","Parola":"Passwort","Güvenli Giriş Yap":"Sicher anmelden","Depo Raporları":"Lagerberichte","Rapor Filtreleri":"Berichtsfilter","Başlangıç Tarihi":"Startdatum","Bitiş Tarihi":"Enddatum","İşlem Türü":"Transaktionstyp","Tüm işlemler":"Alle Vorgänge","Stok Girişi":"Wareneingang","Stok Çıkışı":"Warenausgang","Raporu Filtrele":"Bericht filtern","Genel Depo Özeti":"Lagerübersicht","Toplam Ürün":"Produkte gesamt","Toplam Stok":"Gesamtbestand","Kritik Stoklu Ürün":"Artikel mit kritischem Bestand","İşlem Sayısı":"Anzahl der Vorgänge","Tarih":"Datum","Ürün":"Produkt","İşlem":"Vorgang","Miktar":"Menge","Kullanıcı":"Benutzer","Kritik Stok Uyarıları":"Warnungen bei kritischem Bestand","Ürün Kodu":"Produktcode","Ürün Adı":"Produktname","Mevcut Stok":"Aktueller Bestand","Minimum Stok":"Mindestbestand","Kaydet":"Speichern","İptal":"Abbrechen","Güncelle":"Aktualisieren","Ara":"Suchen","Temizle":"Zurücksetzen","Durum":"Status","Aktif":"Aktiv","Pasif":"Inaktiv","Bekleyen":"Ausstehend","Tamamlandı":"Abgeschlossen","Kaynak Depo":"Quelllager","Hedef Depo":"Ziellager","Personel":"Personal","E-posta":"E-Mail","Rol":"Rolle","Yönetici":"Administrator","Dil":"Sprache","Çevrimdışı":"Offline"},\n    fr: {"Genel Bakış":"Vue d’ensemble","Ürünler":"Produits","Stok Durumu":"État du stock","Stok Hareketleri":"Mouvements de stock","Stok Giriş / Çıkış":"Entrées / sorties","Depo Transferi":"Transfert entre entrepôts","Stok Sayımı":"Inventaire","Depo / Raflar":"Entrepôts / rayons","Gelişmiş Depo İşlemleri":"Opérations avancées","YÖNETİM":"ADMINISTRATION","Kullanıcı Yönetimi":"Gestion des utilisateurs","Raporlar":"Rapports","Oturumu Kapat":"Déconnexion","Depo Yöneticisi":"Responsable d’entrepôt","Depo Personeli":"Personnel d’entrepôt","Hoş Geldiniz":"Bienvenue","E-posta adresi":"Adresse e-mail","Parola":"Mot de passe","Güvenli Giriş Yap":"Connexion sécurisée","Depo Raporları":"Rapports d’entrepôt","Rapor Filtreleri":"Filtres du rapport","Başlangıç Tarihi":"Date de début","Bitiş Tarihi":"Date de fin","İşlem Türü":"Type d’opération","Tüm işlemler":"Toutes les opérations","Stok Girişi":"Entrée de stock","Stok Çıkışı":"Sortie de stock","Raporu Filtrele":"Filtrer le rapport","Genel Depo Özeti":"Résumé de l’entrepôt","Toplam Ürün":"Total des produits","Toplam Stok":"Stock total","Kritik Stoklu Ürün":"Produits en stock critique","İşlem Sayısı":"Nombre d’opérations","Tarih":"Date","Ürün":"Produit","İşlem":"Opération","Miktar":"Quantité","Kullanıcı":"Utilisateur","Kritik Stok Uyarıları":"Alertes de stock critique","Ürün Kodu":"Code produit","Ürün Adı":"Nom du produit","Mevcut Stok":"Stock actuel","Minimum Stok":"Stock minimum","Kaydet":"Enregistrer","İptal":"Annuler","Güncelle":"Mettre à jour","Ara":"Rechercher","Temizle":"Effacer","Durum":"Statut","Aktif":"Actif","Pasif":"Inactif","Bekleyen":"En attente","Tamamlandı":"Terminé","Kaynak Depo":"Entrepôt source","Hedef Depo":"Entrepôt destination","Personel":"Personnel","E-posta":"E-mail","Rol":"Rôle","Yönetici":"Gestionnaire","Dil":"Langue","Çevrimdışı":"Hors ligne"},\n    es: {"Genel Bakış":"Resumen","Ürünler":"Productos","Stok Durumu":"Estado del inventario","Stok Hareketleri":"Movimientos de inventario","Stok Giriş / Çıkış":"Entradas / salidas","Depo Transferi":"Transferencia entre almacenes","Stok Sayımı":"Recuento de inventario","Depo / Raflar":"Almacenes / estantes","Gelişmiş Depo İşlemleri":"Operaciones avanzadas","YÖNETİM":"ADMINISTRACIÓN","Kullanıcı Yönetimi":"Gestión de usuarios","Raporlar":"Informes","Oturumu Kapat":"Cerrar sesión","Depo Yöneticisi":"Gerente de almacén","Depo Personeli":"Personal de almacén","Hoş Geldiniz":"Bienvenido","E-posta adresi":"Correo electrónico","Parola":"Contraseña","Güvenli Giriş Yap":"Iniciar sesión de forma segura","Depo Raporları":"Informes del almacén","Rapor Filtreleri":"Filtros del informe","Başlangıç Tarihi":"Fecha de inicio","Bitiş Tarihi":"Fecha de fin","İşlem Türü":"Tipo de operación","Tüm işlemler":"Todas las operaciones","Stok Girişi":"Entrada de inventario","Stok Çıkışı":"Salida de inventario","Raporu Filtrele":"Filtrar informe","Genel Depo Özeti":"Resumen del almacén","Toplam Ürün":"Total de productos","Toplam Stok":"Inventario total","Kritik Stoklu Ürün":"Productos con inventario crítico","İşlem Sayısı":"Número de operaciones","Tarih":"Fecha","Ürün":"Producto","İşlem":"Operación","Miktar":"Cantidad","Kullanıcı":"Usuario","Kritik Stok Uyarıları":"Alertas de inventario crítico","Ürün Kodu":"Código del producto","Ürün Adı":"Nombre del producto","Mevcut Stok":"Inventario actual","Minimum Stok":"Inventario mínimo","Kaydet":"Guardar","İptal":"Cancelar","Güncelle":"Actualizar","Ara":"Buscar","Temizle":"Limpiar","Durum":"Estado","Aktif":"Activo","Pasif":"Inactivo","Bekleyen":"Pendiente","Tamamlandı":"Completado","Kaynak Depo":"Almacén de origen","Hedef Depo":"Almacén de destino","Personel":"Personal","E-posta":"Correo electrónico","Rol":"Rol","Yönetici":"Administrador","Dil":"Idioma","Çevrimdışı":"Sin conexión"},\n    ru: {"Genel Bakış":"Обзор","Ürünler":"Товары","Stok Durumu":"Состояние запасов","Stok Hareketleri":"Движение запасов","Stok Giriş / Çıkış":"Приход / расход","Depo Transferi":"Перемещение между складами","Stok Sayımı":"Инвентаризация","Depo / Raflar":"Склады / полки","Gelişmiş Depo İşlemleri":"Расширенные складские операции","YÖNETİM":"УПРАВЛЕНИЕ","Kullanıcı Yönetimi":"Управление пользователями","Raporlar":"Отчёты","Oturumu Kapat":"Выйти","Depo Yöneticisi":"Заведующий складом","Depo Personeli":"Сотрудник склада","Hoş Geldiniz":"Добро пожаловать","E-posta adresi":"Адрес электронной почты","Parola":"Пароль","Güvenli Giriş Yap":"Безопасный вход","Depo Raporları":"Складские отчёты","Rapor Filtreleri":"Фильтры отчёта","Başlangıç Tarihi":"Дата начала","Bitiş Tarihi":"Дата окончания","İşlem Türü":"Тип операции","Tüm işlemler":"Все операции","Stok Girişi":"Приход","Stok Çıkışı":"Расход","Raporu Filtrele":"Фильтровать отчёт","Genel Depo Özeti":"Обзор склада","Toplam Ürün":"Всего товаров","Toplam Stok":"Общий запас","Kritik Stoklu Ürün":"Товары с критическим запасом","İşlem Sayısı":"Количество операций","Tarih":"Дата","Ürün":"Товар","İşlem":"Операция","Miktar":"Количество","Kullanıcı":"Пользователь","Kritik Stok Uyarıları":"Предупреждения о критическом запасе","Ürün Kodu":"Код товара","Ürün Adı":"Название товара","Mevcut Stok":"Текущий запас","Minimum Stok":"Минимальный запас","Kaydet":"Сохранить","İptal":"Отмена","Güncelle":"Обновить","Ara":"Поиск","Temizle":"Очистить","Durum":"Статус","Aktif":"Активен","Pasif":"Неактивен","Bekleyen":"Ожидает","Tamamlandı":"Завершено","Kaynak Depo":"Исходный склад","Hedef Depo":"Склад назначения","Personel":"Персонал","E-posta":"Эл. почта","Rol":"Роль","Yönetici":"Администратор","Dil":"Язык","Çevrimdışı":"Не в сети"},\n    ar: {
      "Genel Bakış":"نظرة عامة","Ürünler":"المنتجات","Stok Durumu":"حالة المخزون",
      "Stok Hareketleri":"حركات المخزون","Stok Giriş / Çıkış":"إدخال / إخراج المخزون",
      "Depo Transferi":"نقل بين المستودعات","Stok Sayımı":"جرد المخزون",
      "Depo / Raflar":"المستودعات / الأرفف","Gelişmiş Depo İşlemleri":"عمليات المستودع المتقدمة",
      "YÖNETİM":"الإدارة","Kullanıcı Yönetimi":"إدارة المستخدمين","Raporlar":"التقارير",
      "Oturumu Kapat":"تسجيل الخروج","DepoTakip":"إدارة المستودعات",
      "Depo Yöneticisi":"مدير المستودع","Depo Personeli":"موظف المستودع",
      "Hoş Geldiniz":"مرحباً","Devam etmek için hesabınıza giriş yapın.":"سجّل الدخول إلى حسابك للمتابعة.",
      "E-posta adresi":"البريد الإلكتروني","Parola":"كلمة المرور","Parolanızı girin":"أدخل كلمة المرور",
      "Güvenli Giriş Yap":"تسجيل دخول آمن","Yetkili kullanıcı erişimi":"للمستخدمين المصرح لهم فقط",
      "Ana Sayfaya Dön":"العودة إلى لوحة التحكم","Giriş Sayfasına Dön":"العودة إلى تسجيل الدخول",
      "Depo Raporları":"تقارير المستودع","Stok durumunu ve depo hareketlerini analiz edin.":"تحليل مستويات المخزون وحركة المستودع.",
      "Rapor Filtreleri":"مرشحات التقرير","Başlangıç Tarihi":"تاريخ البداية","Bitiş Tarihi":"تاريخ النهاية",
      "İşlem Türü":"نوع العملية","Tüm işlemler":"كل العمليات","Stok Girişi":"إدخال مخزون",
      "Stok Çıkışı":"إخراج مخزون","Transfer":"نقل","Raporu Filtrele":"تصفية التقرير",
      "Genel Depo Özeti":"ملخص المستودع","Toplam Ürün":"إجمالي المنتجات","Toplam Stok":"إجمالي المخزون",
      "Kritik Stoklu Ürün":"منتجات بمخزون حرج","İşlem Sayısı":"عدد العمليات",
      "Tarih":"التاريخ","Ürün":"المنتج","İşlem":"العملية","Miktar":"الكمية","Kullanıcı":"المستخدم",
      "Kritik Stok Uyarıları":"تنبيهات انخفاض المخزون","Ürün Kodu":"رمز المنتج",
      "Ürün Adı":"اسم المنتج","Mevcut Stok":"المخزون الحالي","Minimum Stok":"الحد الأدنى للمخزون",
      "Seçilen kriterlere uygun işlem bulunamadı.":"لا توجد عمليات تطابق المعايير المحددة.",
      "Kritik stok uyarısı bulunmuyor.":"لا توجد تنبيهات للمخزون الحرج.",
      "Ürün Ekle":"إضافة منتج","Ara":"بحث","Temizle":"مسح","Kaydet":"حفظ",
      "İptal":"إلغاء","Güncelle":"تحديث","Sil":"حذف","Düzenle":"تعديل","Durum":"الحالة",
      "Aktif":"نشط","Pasif":"غير نشط","İşlemler":"الإجراءات","Ürün kodu":"رمز المنتج",
      "Ürün adı":"اسم المنتج","Birim":"الوحدة","Açıklama":"الوصف","Barkod":"الباركود",
      "Yeni Ürün":"منتج جديد","Ürün Kaydet":"حفظ المنتج","Depolar":"المستودعات",
      "Yeni Konum Ekle":"إضافة موقع","Depo Adı":"اسم المستودع","Konum Kodu":"رمز الموقع",
      "Raf Kodu":"رمز الرف","Giriş":"إدخال","Çıkış":"إخراج","Onayla":"تأكيد",
      "Reddet":"رفض","Bekleyen":"قيد الانتظار","Tamamlandı":"مكتمل","Teslim Aldım":"تم الاستلام",
      "Kaynak Depo":"المستودع المصدر","Hedef Depo":"المستودع الوجهة",
      "Kaynak Konum":"الموقع المصدر","Hedef Konum":"الموقع الوجهة",
      "Personel":"الموظفون","E-posta":"البريد الإلكتروني","Rol":"الدور","Yönetici":"مدير",
      "Yeni Kullanıcı":"مستخدم جديد","Kullanıcı Ekle":"إضافة مستخدم",
      "Barkod / QR ile Ürün Bul":"البحث عن منتج بالباركود / QR",
      "Barkodu Ürüne Ata":"تعيين الباركود للمنتج",
      "Bekleyen çevrimdışı taslakları gönder":"إرسال المسودات غير المتصلة المعلقة",
      "Taslakları temizle":"مسح المسودات","Barkod veya ürün kodu":"الباركود أو رمز المنتج",
      "Barkodu okutun veya yazın":"امسح الباركود أو اكتبه","Ürünü Bul":"العثور على المنتج",
      "Kamerayı Aç":"فتح الكاميرا","Kamerayı Kapat":"إغلاق الكاميرا",
      "Parti / Lot Bazlı Stok Girişi":"استلام مخزون حسب الدفعة",
      "Parti / Lot Kodu":"رمز الدفعة","Son Kullanma Tarihi (varsa)":"تاريخ انتهاء الصلاحية (إن وجد)",
      "Miktar":"الكمية","Parti Stoğunu Kaydet":"حفظ مخزون الدفعة",
      "Parti / Son Kullanma Takibi":"تتبع الدفعات / انتهاء الصلاحية",
      "Parti":"الدفعة","Konum":"الموقع","SKT":"تاريخ الانتهاء","Süresi geçmiş":"منتهي الصلاحية",
      "30 gün içinde":"خلال 30 يوماً","Normal":"طبيعي","Parti kaydı bulunmuyor.":"لا توجد سجلات دفعات.",
      "Parti Bazlı Çıkış (FEFO)":"صرف حسب الدفعة (FEFO)",
      "Uygun Partilerden Çıkış Yap":"الصرف من الدفعات المناسبة","Birim Dönüşümü":"تحويل الوحدات",
      "Alternatif Birim Kodu":"رمز الوحدة البديلة","Temel birim karşılığı":"المقابل بالوحدة الأساسية",
      "Dönüşümü Kaydet":"حفظ التحويل","Temel Birim":"الوحدة الأساسية",
      "Alternatif Birim":"الوحدة البديلة","Katsayı":"المعامل","Ek dönüşüm tanımlanmamış.":"لم يتم تعريف تحويلات إضافية.",
      "Depolar Arası Teslim Kontrollü Transfer":"نقل بين المستودعات مع تأكيد الاستلام",
      "Açıklama":"الوصف","Transferi Yola Çıkar":"إرسال النقل",
      "Hedef Depo Teslim Bekleyenler":"عمليات النقل بانتظار استلام الوجهة",
      "İstek Sahibi":"مقدم الطلب","Bekleyen transfer yok.":"لا توجد عمليات نقل معلقة.",
      "Personel Depo Yetkilendirmesi":"صلاحيات المستودعات للموظفين",
      "Erişimleri Kaydet":"حفظ الصلاحيات","Oturumunuz sona erdi. Lütfen tekrar giriş yapın.":"انتهت جلستك. يرجى تسجيل الدخول مجدداً.",
      "Bu işlem için yönetici yetkisi gereklidir.":"تتطلب هذه العملية صلاحية المدير.",
      "E-posta veya parola hatalı.":"البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "Giriş işlemi şu anda tamamlanamıyor.":"يتعذر إكمال تسجيل الدخول حالياً.",
      "Dil":"اللغة","Dil seçin":"اختر اللغة"
    }
  };

  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  function detectLanguage() {
    const candidates = navigator.languages && navigator.languages.length
      ? navigator.languages : [navigator.language || "tr"];
    for (const candidate of candidates) {
      const code = String(candidate).toLowerCase().split("-")[0];
      if (SUPPORTED.includes(code)) return code;
    }
    return "tr";
  }
  function getLanguage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return detectLanguage();
  }
  let currentLanguage = getLanguage();

  function translateTextNode(node) {
    if (!node || !node.nodeValue || !node.nodeValue.trim()) return;
    const parent = node.parentElement;
    if (!parent || parent.closest("[data-no-translate],script,style,textarea,code,pre,input,select,option")) return;
    const original = normalize(node.nodeValue);
    const translated = DICT[currentLanguage] && DICT[currentLanguage][original];
    if (!translated) return;
    const leading = node.nodeValue.match(/^\s*/)[0];
    const trailing = node.nodeValue.match(/\s*$/)[0];
    node.nodeValue = leading + translated + trailing;
  }
  function translatePage() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateTextNode);
    const attrs = ["placeholder", "title", "aria-label"];
    document.querySelectorAll("*").forEach((element) => {
      if (element.closest("[data-no-translate]")) return;
      attrs.forEach((attr) => {
        const value = element.getAttribute(attr);
        const translated = value && DICT[currentLanguage] && DICT[currentLanguage][normalize(value)];
        if (translated) element.setAttribute(attr, translated);
      });
    });
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("rtl-layout", currentLanguage === "ar");
    document.querySelectorAll("[data-language-picker]").forEach((select) => {
      if (select.value !== currentLanguage) select.value = currentLanguage;
    });
  }
  function buildPicker() {
    if (document.querySelector("[data-language-picker]")) return;
    const select = document.createElement("select");
    select.setAttribute("data-language-picker", "");
    select.setAttribute("aria-label", "Language");
    select.className = "language-picker";
    Object.entries(LANGUAGES).forEach(([code, label]) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = label;
      select.appendChild(option);
    });
    select.value = currentLanguage;
    select.addEventListener("change", () => {
      currentLanguage = SUPPORTED.includes(select.value) ? select.value : "tr";
      try { localStorage.setItem(STORAGE_KEY, currentLanguage); } catch (_) {}
      // Reload from the server-rendered Turkish source to avoid translating
      // already translated strings or corrupting dynamic content.
      window.location.reload();
    });
    const auth = document.querySelector(".auth-card");
    const sidebar = document.querySelector(".sidebar");
    if (auth) {
      const wrapper = document.createElement("div");
      wrapper.className = "language-picker-wrap auth-language";
      wrapper.appendChild(select);
      auth.insertBefore(wrapper, auth.firstChild);
    } else if (sidebar) {
      const wrapper = document.createElement("div");
      wrapper.className = "language-picker-wrap sidebar-language";
      wrapper.appendChild(select);
      const brand = sidebar.querySelector(".sidebar-brand");
      if (brand) brand.insertAdjacentElement("afterend", wrapper);
      else sidebar.insertBefore(wrapper, sidebar.firstChild);
    } else {
      const wrapper = document.createElement("div");
      wrapper.className = "language-picker-wrap floating-language";
      wrapper.appendChild(select);
      document.body.appendChild(wrapper);
    }
  }

  function init() {
    buildPicker();
    translatePage();
    // Re-translate newly inserted static interface messages (e.g. alerts).
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
          else if (node.nodeType === Node.ELEMENT_NODE) {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) translateTextNode(walker.currentNode);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();