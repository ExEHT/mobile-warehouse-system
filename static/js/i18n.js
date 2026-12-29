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


  // Expanded interface vocabulary used across forms, alerts and operational pages.
  // Keep database/user-entered values outside this dictionary.
  const EXTENDED_DICT = {
    en: {
      "Ana Sayfa":"Home","Stok İşlemleri":"Stock Operations","Transfer":"Transfer",
      "Ürün Ekle":"Add Product","Yeni Ürün Ekle":"Add New Product","Ürün Ara":"Search Products",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Manage products and view the product catalogue.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"View and manage warehouse products.",
      "Ürün bilgilerini inceleyin":"Review product information","Ürün bilgilerini incele":"Review product information",
      "Stok miktarını güncelle":"Update stock quantity","Güncel stok miktarlarını gör":"View current stock quantities",
      "Ürünleri farklı konumlara aktar":"Move products between locations","İşlem geçmişini incele":"Review transaction history",
      "Fiziksel sayım kaydı oluştur":"Create a physical stock count","Sık kullanılan depo işlemlerine hızlı erişim.":"Quick access to common warehouse operations.",
      "Depo operasyonlarınızın genel durumu.":"Overview of your warehouse operations.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Manage warehouse and stock operations here.",
      "Kayıtlı Ürünler":"Registered Products","Kayıtlı Depolar":"Registered Warehouses",
      "Kayıtlı Kullanıcılar":"Registered Users","Yeni Depo Oluştur":"Create New Warehouse",
      "Yeni Raf / Konum Oluştur":"Create New Shelf / Location","Bağlı Depo":"Parent Warehouse",
      "Depo seçin":"Select a warehouse","Raf / Konum Adı":"Shelf / Location Name",
      "Depo Oluştur":"Create Warehouse","Konum Oluştur":"Create Location",
      "Ürün kodu":"Product code","Ürün adı":"Product name","Ürün kodu veya ürün adı...":"Product code or name...",
      "Ürün kodu veya adı...":"Product code or name...","Barkod / QR kod değeri (isteğe bağlı)":"Barcode / QR code (optional)",
      "Ölçü Birimi":"Unit of Measure","Birim seçiniz":"Select a unit","Kilogram":"Kilogram",
      "Litre":"Litre","Metre":"Meter","Kutu":"Box","Adet":"Piece",
      "En az 10 karakter":"At least 10 characters","Geçici Şifre":"Temporary Password",
      "Kullanıcı Rolü":"User Role","Kullanıcı Oluştur":"Create User","Kullanıcı Ekle":"Add User",
      "Ad Soyad":"Full Name","Rol Yetkileri":"Role Permissions","İzinli":"Allowed","Yetkisiz":"Not Allowed",
      "Kritik Stok":"Low Stock","Kritik Stok Kaydı":"Low Stock Records","Kritik Stok Bildirimleri":"Low Stock Notifications",
      "Stok Ara":"Search Stock","Stok kaydı bulunamadı.":"No stock records found.",
      "Henüz ürün kaydı bulunmuyor.":"No products have been registered yet.",
      "Henüz kayıtlı kullanıcı bulunmuyor.":"No users have been registered yet.",
      "Parti":"Batch","Konum":"Location","SKT":"Expiry Date","Süresi geçmiş":"Expired",
      "30 gün içinde":"Within 30 days","Normal":"Normal","Parti kaydı bulunmuyor.":"No batch records found.",
      "Parti Bazlı Çıkış (FEFO)":"Batch-based Issue (FEFO)","Uygun Partilerden Çıkış Yap":"Issue from Eligible Batches",
      "Birim Dönüşümü":"Unit Conversion","Alternatif Birim Kodu":"Alternative Unit Code",
      "Temel birim karşılığı":"Equivalent in Base Units","Dönüşümü Kaydet":"Save Conversion",
      "Temel Birim":"Base Unit","Alternatif Birim":"Alternative Unit","Katsayı":"Factor",
      "Ek dönüşüm tanımlanmamış.":"No additional conversions defined.",
      "Transferi Yola Çıkar":"Dispatch Transfer","Hedef Depo Teslim Bekleyenler":"Transfers Awaiting Receipt",
      "İstek Sahibi":"Requested By","Bekleyen transfer yok.":"No pending transfers.",
      "Personel Depo Yetkilendirmesi":"Staff Warehouse Permissions","Erişimleri Kaydet":"Save Permissions",
      "Barkodu Ürüne Ata":"Assign Barcode to Product","Barkod değer":"Barcode value",
      "Barkodu okutun veya yazın":"Scan or enter barcode","Ürünü Bul":"Find Product",
      "Kamerayı Aç":"Open Camera","Kamerayı Kapat":"Close Camera",
      "Bekleyen çevrimdışı taslakları gönder":"Sync Pending Offline Drafts","Taslakları temizle":"Clear Drafts",
      "Çevrimdışı çalışma alanı":"Offline Workspace","Cihaz verileri hazırlanıyor…":"Preparing device data…",
      "Bağlantı yeniden kuruldu":"Connection restored","Çevrimdışı":"Offline",
      "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.":"Your session has expired. Please sign in again.",
      "Bu işlem için yönetici yetkisi gereklidir.":"Manager permission is required for this action.",
      "E-posta veya parola hatalı.":"Incorrect email or password.",
      "Giriş işlemi şu anda tamamlanamıyor.":"Sign-in cannot be completed right now.",
      "Başarılı":"Success","Hata":"Error","Uyarı":"Warning","İşlem başarılı.":"Operation completed successfully.",
      "Bir hata oluştu.":"An error occurred.","Lütfen tekrar deneyin.":"Please try again.",
      "Silmek istediğinizden emin misiniz?":"Are you sure you want to delete this?",
      "Kayıt bulunamadı.":"No record found.","Sonuç bulunamadı.":"No results found.",
      "Tümünü Gör":"View All","Detay":"Details","Geri":"Back","İleri":"Next",
      "Sayfa":"Page","Toplam":"Total","Filtrele":"Filter","Dışa Aktar":"Export",
      "Word olarak indir":"Download as Word","PDF olarak indir":"Download as PDF",
      "Başlangıç":"Start","Bitiş":"End","Not":"Note","İşlem Notu":"Operation Note",
      "Onay Bekliyor":"Awaiting Approval","Onaylandı":"Approved","Reddedildi":"Rejected"
    },
    de: {
      "Ana Sayfa":"Startseite","Stok İşlemleri":"Lagerbewegungen","Transfer":"Umlagerung",
      "Ürün Ekle":"Produkt hinzufügen","Yeni Ürün Ekle":"Neues Produkt hinzufügen","Ürün Ara":"Produkte suchen",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Verwalten Sie Produkte und zeigen Sie den Produktkatalog an.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"Produkte im Lager anzeigen und verwalten.",
      "Stok miktarını güncelle":"Bestand aktualisieren","Güncel stok miktarlarını gör":"Aktuelle Bestände anzeigen",
      "İşlem geçmişini incele":"Bewegungsverlauf anzeigen","Kayıtlı Ürünler":"Registrierte Produkte",
      "Kayıtlı Depolar":"Registrierte Lager","Kayıtlı Kullanıcılar":"Registrierte Benutzer",
      "Yeni Depo Oluştur":"Neues Lager erstellen","Yeni Raf / Konum Oluştur":"Neues Regal / neuen Standort erstellen",
      "Depo seçin":"Lager auswählen","Depo Oluştur":"Lager erstellen","Konum Oluştur":"Standort erstellen",
      "Ürün kodu":"Produktcode","Ürün adı":"Produktname","Barkod":"Barcode","Açıklama":"Beschreibung",
      "Ölçü Birimi":"Maßeinheit","Birim seçiniz":"Einheit auswählen","Kaydet":"Speichern",
      "İptal":"Abbrechen","Güncelle":"Aktualisieren","Sil":"Löschen","Düzenle":"Bearbeiten",
      "Durum":"Status","Aktif":"Aktiv","Pasif":"Inaktiv","İşlemler":"Aktionen",
      "Kullanıcı Oluştur":"Benutzer erstellen","Ad Soyad":"Vor- und Nachname","Kullanıcı Rolü":"Benutzerrolle",
      "Geçici Şifre":"Temporäres Passwort","Kritik Stok":"Kritischer Bestand",
      "Stok Ara":"Bestand suchen","Stok kaydı bulunamadı.":"Keine Bestandsdaten gefunden.",
      "Henüz ürün kaydı bulunmuyor.":"Noch keine Produkte registriert.",
      "Parti":"Charge","Konum":"Standort","Süresi geçmiş":"Abgelaufen","30 gün içinde":"Innerhalb von 30 Tagen",
      "Birim Dönüşümü":"Einheitenumrechnung","Alternatif Birim":"Alternative Einheit","Temel Birim":"Basiseinheit",
      "Transferi Yola Çıkar":"Transfer versenden","Bekleyen transfer yok.":"Keine ausstehenden Transfers.",
      "Erişimleri Kaydet":"Zugriffe speichern","Ürünü Bul":"Produkt finden",
      "Kamerayı Aç":"Kamera öffnen","Kamerayı Kapat":"Kamera schließen",
      "Çevrimdışı çalışma alanı":"Offline-Arbeitsbereich","Çevrimdışı":"Offline",
      "Bağlantı yeniden kuruldu":"Verbindung wiederhergestellt","Onayla":"Bestätigen","Reddet":"Ablehnen",
      "Bekleyen":"Ausstehend","Tamamlandı":"Abgeschlossen","Onaylandı":"Genehmigt","Reddedildi":"Abgelehnt",
      "Dışa Aktar":"Exportieren","Word olarak indir":"Als Word herunterladen","PDF olarak indir":"Als PDF herunterladen",
      "Geri":"Zurück","İleri":"Weiter","Detay":"Details","Filtrele":"Filtern"
    },
    fr: {
      "Ana Sayfa":"Accueil","Stok İşlemleri":"Opérations de stock","Transfer":"Transfert",
      "Ürün Ekle":"Ajouter un produit","Yeni Ürün Ekle":"Ajouter un nouveau produit","Ürün Ara":"Rechercher des produits",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Gérez les produits et consultez le catalogue.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"Consultez et gérez les produits de l’entrepôt.",
      "Stok miktarını güncelle":"Mettre à jour le stock","Güncel stok miktarlarını gör":"Voir les quantités actuelles",
      "İşlem geçmişini incele":"Consulter l’historique","Kayıtlı Ürünler":"Produits enregistrés",
      "Kayıtlı Depolar":"Entrepôts enregistrés","Kayıtlı Kullanıcılar":"Utilisateurs enregistrés",
      "Yeni Depo Oluştur":"Créer un entrepôt","Yeni Raf / Konum Oluştur":"Créer un rayon / emplacement",
      "Depo seçin":"Sélectionner un entrepôt","Depo Oluştur":"Créer l’entrepôt","Konum Oluştur":"Créer l’emplacement",
      "Ürün kodu":"Code produit","Ürün adı":"Nom du produit","Barkod":"Code-barres","Açıklama":"Description",
      "Ölçü Birimi":"Unité de mesure","Birim seçiniz":"Sélectionner une unité","Kaydet":"Enregistrer",
      "İptal":"Annuler","Güncelle":"Mettre à jour","Sil":"Supprimer","Düzenle":"Modifier",
      "Durum":"Statut","Aktif":"Actif","Pasif":"Inactif","İşlemler":"Actions",
      "Kullanıcı Oluştur":"Créer un utilisateur","Ad Soyad":"Nom complet","Kullanıcı Rolü":"Rôle utilisateur",
      "Geçici Şifre":"Mot de passe temporaire","Kritik Stok":"Stock critique",
      "Stok Ara":"Rechercher le stock","Stok kaydı bulunamadı.":"Aucun stock trouvé.",
      "Henüz ürün kaydı bulunmuyor.":"Aucun produit enregistré pour le moment.",
      "Parti":"Lot","Konum":"Emplacement","Süresi geçmiş":"Expiré","30 gün içinde":"Dans les 30 jours",
      "Birim Dönüşümü":"Conversion d’unités","Alternatif Birim":"Unité alternative","Temel Birim":"Unité de base",
      "Transferi Yola Çıkar":"Expédier le transfert","Bekleyen transfer yok.":"Aucun transfert en attente.",
      "Erişimleri Kaydet":"Enregistrer les accès","Ürünü Bul":"Trouver le produit",
      "Kamerayı Aç":"Ouvrir la caméra","Kamerayı Kapat":"Fermer la caméra",
      "Çevrimdışı çalışma alanı":"Espace de travail hors ligne","Çevrimdışı":"Hors ligne",
      "Bağlantı yeniden kuruldu":"Connexion rétablie","Onayla":"Confirmer","Reddet":"Refuser",
      "Bekleyen":"En attente","Tamamlandı":"Terminé","Onaylandı":"Approuvé","Reddedildi":"Refusé",
      "Dışa Aktar":"Exporter","Word olarak indir":"Télécharger en Word","PDF olarak indir":"Télécharger en PDF",
      "Geri":"Retour","İleri":"Suivant","Detay":"Détails","Filtrele":"Filtrer"
    },
    es: {
      "Ana Sayfa":"Inicio","Stok İşlemleri":"Operaciones de inventario","Transfer":"Transferencia",
      "Ürün Ekle":"Añadir producto","Yeni Ürün Ekle":"Añadir nuevo producto","Ürün Ara":"Buscar productos",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Gestione los productos y consulte el catálogo.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"Consulte y gestione los productos del almacén.",
      "Stok miktarını güncelle":"Actualizar existencias","Güncel stok miktarlarını gör":"Ver cantidades actuales",
      "İşlem geçmişini incele":"Consultar historial","Kayıtlı Ürünler":"Productos registrados",
      "Kayıtlı Depolar":"Almacenes registrados","Kayıtlı Kullanıcılar":"Usuarios registrados",
      "Yeni Depo Oluştur":"Crear almacén","Yeni Raf / Konum Oluştur":"Crear estante / ubicación",
      "Depo seçin":"Seleccionar almacén","Depo Oluştur":"Crear almacén","Konum Oluştur":"Crear ubicación",
      "Ürün kodu":"Código del producto","Ürün adı":"Nombre del producto","Barkod":"Código de barras","Açıklama":"Descripción",
      "Ölçü Birimi":"Unidad de medida","Birim seçiniz":"Seleccionar unidad","Kaydet":"Guardar",
      "İptal":"Cancelar","Güncelle":"Actualizar","Sil":"Eliminar","Düzenle":"Editar",
      "Durum":"Estado","Aktif":"Activo","Pasif":"Inactivo","İşlemler":"Acciones",
      "Kullanıcı Oluştur":"Crear usuario","Ad Soyad":"Nombre completo","Kullanıcı Rolü":"Rol de usuario",
      "Geçici Şifre":"Contraseña temporal","Kritik Stok":"Inventario crítico",
      "Stok Ara":"Buscar inventario","Stok kaydı bulunamadı.":"No se encontraron registros de inventario.",
      "Henüz ürün kaydı bulunmuyor.":"Aún no hay productos registrados.",
      "Parti":"Lote","Konum":"Ubicación","Süresi geçmiş":"Caducado","30 gün içinde":"En 30 días",
      "Birim Dönüşümü":"Conversión de unidades","Alternatif Birim":"Unidad alternativa","Temel Birim":"Unidad base",
      "Transferi Yola Çıkar":"Enviar transferencia","Bekleyen transfer yok.":"No hay transferencias pendientes.",
      "Erişimleri Kaydet":"Guardar permisos","Ürünü Bul":"Buscar producto",
      "Kamerayı Aç":"Abrir cámara","Kamerayı Kapat":"Cerrar cámara",
      "Çevrimdışı çalışma alanı":"Espacio de trabajo sin conexión","Çevrimdışı":"Sin conexión",
      "Bağlantı yeniden kuruldu":"Conexión restablecida","Onayla":"Confirmar","Reddet":"Rechazar",
      "Bekleyen":"Pendiente","Tamamlandı":"Completado","Onaylandı":"Aprobado","Reddedildi":"Rechazado",
      "Dışa Aktar":"Exportar","Word olarak indir":"Descargar en Word","PDF olarak indir":"Descargar en PDF",
      "Geri":"Atrás","İleri":"Siguiente","Detay":"Detalles","Filtrele":"Filtrar"
    },
    ru: {
      "Ana Sayfa":"Главная","Stok İşlemleri":"Операции с запасами","Transfer":"Перемещение",
      "Ürün Ekle":"Добавить товар","Yeni Ürün Ekle":"Добавить новый товар","Ürün Ara":"Поиск товаров",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"Управление товарами и просмотр каталога.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"Просмотр товаров на складе и управление ими.",
      "Stok miktarını güncelle":"Обновить количество","Güncel stok miktarlarını gör":"Текущие остатки",
      "İşlem geçmişini incele":"История операций","Kayıtlı Ürünler":"Зарегистрированные товары",
      "Kayıtlı Depolar":"Зарегистрированные склады","Kayıtlı Kullanıcılar":"Зарегистрированные пользователи",
      "Yeni Depo Oluştur":"Создать склад","Yeni Raf / Konum Oluştur":"Создать полку / место хранения",
      "Depo seçin":"Выберите склад","Depo Oluştur":"Создать склад","Konum Oluştur":"Создать место хранения",
      "Ürün kodu":"Код товара","Ürün adı":"Название товара","Barkod":"Штрихкод","Açıklama":"Описание",
      "Ölçü Birimi":"Единица измерения","Birim seçiniz":"Выберите единицу","Kaydet":"Сохранить",
      "İptal":"Отмена","Güncelle":"Обновить","Sil":"Удалить","Düzenle":"Изменить",
      "Durum":"Статус","Aktif":"Активен","Pasif":"Неактивен","İşlemler":"Действия",
      "Kullanıcı Oluştur":"Создать пользователя","Ad Soyad":"Полное имя","Kullanıcı Rolü":"Роль пользователя",
      "Geçici Şifre":"Временный пароль","Kritik Stok":"Критический остаток",
      "Stok Ara":"Поиск остатков","Stok kaydı bulunamadı.":"Записи об остатках не найдены.",
      "Henüz ürün kaydı bulunmuyor.":"Товары ещё не зарегистрированы.",
      "Parti":"Партия","Konum":"Место хранения","Süresi geçmiş":"Срок истёк","30 gün içinde":"В течение 30 дней",
      "Birim Dönüşümü":"Преобразование единиц","Alternatif Birim":"Альтернативная единица","Temel Birim":"Базовая единица",
      "Transferi Yola Çıkar":"Отправить перемещение","Bekleyen transfer yok.":"Нет ожидающих перемещений.",
      "Erişimleri Kaydet":"Сохранить права доступа","Ürünü Bul":"Найти товар",
      "Kamerayı Aç":"Открыть камеру","Kamerayı Kapat":"Закрыть камеру",
      "Çevrimdışı çalışma alanı":"Автономная рабочая область","Çevrimdışı":"Не в сети",
      "Bağlantı yeniden kuruldu":"Соединение восстановлено","Onayla":"Подтвердить","Reddet":"Отклонить",
      "Bekleyen":"Ожидает","Tamamlandı":"Завершено","Onaylandı":"Одобрено","Reddedildi":"Отклонено",
      "Dışa Aktar":"Экспорт","Word olarak indir":"Скачать в Word","PDF olarak indir":"Скачать в PDF",
      "Geri":"Назад","İleri":"Далее","Detay":"Подробности","Filtrele":"Фильтр"
    },
    ar: {
      "Ana Sayfa":"الرئيسية","Stok İşlemleri":"عمليات المخزون","Transfer":"نقل",
      "Ürün Ekle":"إضافة منتج","Yeni Ürün Ekle":"إضافة منتج جديد","Ürün Ara":"البحث عن المنتجات",
      "Ürünleri yönetin ve ürün kataloğunu görüntüleyin.":"إدارة المنتجات وعرض كتالوج المنتجات.",
      "Depodaki ürünleri görüntüleyin ve yönetin.":"عرض منتجات المستودع وإدارتها.",
      "Stok miktarını güncelle":"تحديث كمية المخزون","Güncel stok miktarlarını gör":"عرض الكميات الحالية",
      "İşlem geçmişini incele":"مراجعة سجل العمليات","Kayıtlı Ürünler":"المنتجات المسجلة",
      "Kayıtlı Depolar":"المستودعات المسجلة","Kayıtlı Kullanıcılar":"المستخدمون المسجلون",
      "Yeni Depo Oluştur":"إنشاء مستودع جديد","Yeni Raf / Konum Oluştur":"إنشاء رف / موقع جديد",
      "Depo seçin":"اختر المستودع","Depo Oluştur":"إنشاء مستودع","Konum Oluştur":"إنشاء موقع",
      "Ürün kodu":"رمز المنتج","Ürün adı":"اسم المنتج","Barkod":"الباركود","Açıklama":"الوصف",
      "Ölçü Birimi":"وحدة القياس","Birim seçiniz":"اختر وحدة","Kaydet":"حفظ",
      "İptal":"إلغاء","Güncelle":"تحديث","Sil":"حذف","Düzenle":"تعديل",
      "Durum":"الحالة","Aktif":"نشط","Pasif":"غير نشط","İşlemler":"الإجراءات",
      "Kullanıcı Oluştur":"إنشاء مستخدم","Ad Soyad":"الاسم الكامل","Kullanıcı Rolü":"دور المستخدم",
      "Geçici Şifre":"كلمة مرور مؤقتة","Kritik Stok":"مخزون حرج",
      "Stok Ara":"البحث في المخزون","Stok kaydı bulunamadı.":"لم يتم العثور على سجلات للمخزون.",
      "Henüz ürün kaydı bulunmuyor.":"لا توجد منتجات مسجلة بعد.",
      "Parti":"دفعة","Konum":"الموقع","Süresi geçmiş":"منتهي الصلاحية","30 gün içinde":"خلال 30 يوماً",
      "Birim Dönüşümü":"تحويل الوحدات","Alternatif Birim":"الوحدة البديلة","Temel Birim":"الوحدة الأساسية",
      "Transferi Yola Çıkar":"إرسال التحويل","Bekleyen transfer yok.":"لا توجد تحويلات معلقة.",
      "Erişimleri Kaydet":"حفظ الصلاحيات","Ürünü Bul":"العثور على المنتج",
      "Kamerayı Aç":"فتح الكاميرا","Kamerayı Kapat":"إغلاق الكاميرا",
      "Çevrimdışı çalışma alanı":"مساحة العمل دون اتصال","Çevrimdışı":"غير متصل",
      "Bağlantı yeniden kuruldu":"تمت استعادة الاتصال","Onayla":"تأكيد","Reddet":"رفض",
      "Bekleyen":"قيد الانتظار","Tamamlandı":"مكتمل","Onaylandı":"تمت الموافقة","Reddedildi":"مرفوض",
      "Dışa Aktar":"تصدير","Word olarak indir":"تنزيل بصيغة Word","PDF olarak indir":"تنزيل بصيغة PDF",
      "Geri":"رجوع","İleri":"التالي","Detay":"التفاصيل","Filtrele":"تصفية"
    }
  };
  Object.entries(EXTENDED_DICT).forEach(([language, entries]) => {
    Object.assign(DICT[language], entries);
  });

  const PAGE_TRANSLATIONS = {
  "en": {
    "Ürün Yönetimi": "Product Management",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "View and manage warehouse products.",
    "Stok İşlemleri": "Stock Operations",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "Record stock entering or leaving the warehouse.",
    "Yeni Stok İşlemi": "New Stock Operation",
    "İşlem Türü": "Operation Type",
    "Stok Transferi": "Stock Transfer",
    "Ürünleri depolar veya raflar arasında taşıyın.": "Move products between warehouses or shelves.",
    "Yeni Transfer Oluştur": "Create New Transfer",
    "Stok Sayımı": "Stock Count",
    "Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.": "Compare physical stock quantities with system records.",
    "Yeni Sayım Kaydı": "New Count Record",
    "Stok Durumu": "Stock Status",
    "Ürünlerin güncel miktarlarını ve konumlarını inceleyin.": "Review current product quantities and locations.",
    "Depo ve Raf Yönetimi": "Warehouse and Shelf Management",
    "Depoları ve depo içindeki raf konumlarını yönetin.": "Manage warehouses and shelf locations.",
    "Depo Adı": "Warehouse Name",
    "Yeni Kullanıcı Oluştur": "Create New User",
    "Sistem kullanıcılarını ve erişim rollerini yönetin.": "Manage system users and access roles.",
    "Rapor Filtreleri": "Report Filters",
    "Başlangıç Tarihi": "Start Date",
    "Bitiş Tarihi": "End Date",
    "Barkod / QR ile Ürün Bul": "Find Product by Barcode / QR",
    "Barkod atanacak ürün": "Product to Assign Barcode",
    "Barkod değeri": "Barcode Value",
    "Barkodu Ürüne Ata": "Assign Barcode to Product",
    "Telefon kamerası destekleniyorsa barkodu okutun; desteklenmiyorsa kodu elle yazın.": "Scan the barcode with your phone camera or enter it manually.",
    "Parti / Lot Bazlı Stok Girişi": "Batch / Lot Stock Entry",
    "Son Kullanma Tarihi": "Expiry Date",
    "Parti Kodu": "Batch Code",
    "Parti Bazlı Çıkış (FEFO)": "Batch-based Issue (FEFO)",
    "Birim Dönüşümü": "Unit Conversion",
    "Transfer Teslim Alma": "Receive Transfer",
    "Teslim Al": "Receive",
    "Transferi Yola Çıkar": "Dispatch Transfer",
    "Onay Bekleyen İşlemler": "Operations Awaiting Approval",
    "İşlem Geçmişi": "Operation History",
    "Kaynak Depo": "Source Warehouse",
    "Hedef Depo": "Destination Warehouse",
    "Kaynak Konum": "Source Location",
    "Hedef Konum": "Destination Location",
    "Miktar": "Quantity",
    "Açıklama": "Description",
    "İşlem Tarihi": "Operation Date",
    "Kullanıcı": "User",
    "Filtreleri Uygula": "Apply Filters",
    "Filtreleri Temizle": "Clear Filters",
    "Raporu Görüntüle": "View Report",
    "Raporu Word olarak indir": "Download Report as Word",
    "Raporu PDF olarak indir": "Download Report as PDF",
    "Toplam Stok": "Total Stock",
    "Aktif Ürün": "Active Products",
    "Kritik Stok Kaydı": "Low Stock Records",
    "Son Stok Hareketleri": "Recent Stock Movements",
    "İşlem Türlerine Göre Miktar": "Quantity by Operation Type",
    "Kritik stok kayıtları": "Low Stock Records",
    "Son stok hareketleri": "Recent Stock Movements",
    "Depo Personeli": "Warehouse Staff",
    "Depo Yöneticisi": "Warehouse Manager"
  },
  "de": {
    "Ürün Yönetimi": "Produktverwaltung",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "Lagerprodukte anzeigen und verwalten.",
    "Stok İşlemleri": "Lagerbewegungen",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "Wareneingänge und Warenausgänge erfassen.",
    "Yeni Stok İşlemi": "Neue Lagerbewegung",
    "İşlem Türü": "Bewegungsart",
    "Stok Transferi": "Lagerumbuchung",
    "Ürünleri depolar veya raflar arasında taşıyın.": "Produkte zwischen Lagern oder Regalen bewegen.",
    "Yeni Transfer Oluştur": "Neue Umlagerung erstellen",
    "Stok Sayımı": "Inventur",
    "Yeni Sayım Kaydı": "Neuen Zählbeleg erstellen",
    "Stok Durumu": "Lagerbestand",
    "Depo ve Raf Yönetimi": "Lager- und Regalverwaltung",
    "Depo Adı": "Lagername",
    "Yeni Kullanıcı Oluştur": "Neuen Benutzer erstellen",
    "Rapor Filtreleri": "Berichtsfilter",
    "Başlangıç Tarihi": "Startdatum",
    "Bitiş Tarihi": "Enddatum",
    "Barkod / QR ile Ürün Bul": "Produkt per Barcode / QR finden",
    "Barkod değeri": "Barcodewert",
    "Son Kullanma Tarihi": "Verfallsdatum",
    "Parti Kodu": "Chargencode",
    "Birim Dönüşümü": "Einheitenumrechnung",
    "Transfer Teslim Alma": "Umlagerung empfangen",
    "Teslim Al": "Empfangen",
    "Kaynak Depo": "Quelllager",
    "Hedef Depo": "Ziellager",
    "Miktar": "Menge",
    "Açıklama": "Beschreibung",
    "İşlem Tarihi": "Buchungsdatum",
    "Kullanıcı": "Benutzer",
    "Filtreleri Uygula": "Filter anwenden",
    "Filtreleri Temizle": "Filter zurücksetzen",
    "Raporu Görüntüle": "Bericht anzeigen",
    "Toplam Stok": "Gesamtbestand",
    "Aktif Ürün": "Aktive Produkte",
    "Depo Personeli": "Lagermitarbeiter",
    "Depo Yöneticisi": "Lagerleiter"
  },
  "fr": {
    "Ürün Yönetimi": "Gestion des produits",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "Consultez et gérez les produits de l’entrepôt.",
    "Stok İşlemleri": "Opérations de stock",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "Enregistrez les entrées et sorties de stock.",
    "Yeni Stok İşlemi": "Nouvelle opération de stock",
    "İşlem Türü": "Type d’opération",
    "Stok Transferi": "Transfert de stock",
    "Ürünleri depolar veya raflar arasında taşıyın.": "Déplacez les produits entre entrepôts ou rayons.",
    "Yeni Transfer Oluştur": "Créer un transfert",
    "Stok Sayımı": "Inventaire",
    "Yeni Sayım Kaydı": "Nouvel inventaire",
    "Stok Durumu": "État du stock",
    "Depo ve Raf Yönetimi": "Gestion des entrepôts et rayons",
    "Depo Adı": "Nom de l’entrepôt",
    "Yeni Kullanıcı Oluştur": "Créer un utilisateur",
    "Rapor Filtreleri": "Filtres du rapport",
    "Başlangıç Tarihi": "Date de début",
    "Bitiş Tarihi": "Date de fin",
    "Barkod / QR ile Ürün Bul": "Trouver un produit par code-barres / QR",
    "Barkod değeri": "Valeur du code-barres",
    "Son Kullanma Tarihi": "Date d’expiration",
    "Parti Kodu": "Code du lot",
    "Birim Dönüşümü": "Conversion d’unités",
    "Transfer Teslim Alma": "Réception du transfert",
    "Teslim Al": "Réceptionner",
    "Kaynak Depo": "Entrepôt source",
    "Hedef Depo": "Entrepôt cible",
    "Miktar": "Quantité",
    "Açıklama": "Description",
    "İşlem Tarihi": "Date de l’opération",
    "Kullanıcı": "Utilisateur",
    "Filtreleri Uygula": "Appliquer les filtres",
    "Filtreleri Temizle": "Effacer les filtres",
    "Raporu Görüntüle": "Afficher le rapport",
    "Toplam Stok": "Stock total",
    "Aktif Ürün": "Produits actifs",
    "Depo Personeli": "Personnel d’entrepôt",
    "Depo Yöneticisi": "Responsable d’entrepôt"
  },
  "es": {
    "Ürün Yönetimi": "Gestión de productos",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "Consulte y gestione los productos del almacén.",
    "Stok İşlemleri": "Operaciones de inventario",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "Registre entradas y salidas del almacén.",
    "Yeni Stok İşlemi": "Nueva operación de inventario",
    "İşlem Türü": "Tipo de operación",
    "Stok Transferi": "Transferencia de inventario",
    "Ürünleri depolar veya raflar arasında taşıyın.": "Mueva productos entre almacenes o estanterías.",
    "Yeni Transfer Oluştur": "Crear transferencia",
    "Stok Sayımı": "Recuento de inventario",
    "Yeni Sayım Kaydı": "Nuevo recuento",
    "Stok Durumu": "Estado del inventario",
    "Depo ve Raf Yönetimi": "Gestión de almacenes y estanterías",
    "Depo Adı": "Nombre del almacén",
    "Yeni Kullanıcı Oluştur": "Crear nuevo usuario",
    "Rapor Filtreleri": "Filtros del informe",
    "Başlangıç Tarihi": "Fecha de inicio",
    "Bitiş Tarihi": "Fecha de finalización",
    "Barkod / QR ile Ürün Bul": "Buscar producto por código de barras / QR",
    "Barkod değeri": "Valor del código de barras",
    "Son Kullanma Tarihi": "Fecha de caducidad",
    "Parti Kodu": "Código de lote",
    "Birim Dönüşümü": "Conversión de unidades",
    "Transfer Teslim Alma": "Recibir transferencia",
    "Teslim Al": "Recibir",
    "Kaynak Depo": "Almacén de origen",
    "Hedef Depo": "Almacén de destino",
    "Miktar": "Cantidad",
    "Açıklama": "Descripción",
    "İşlem Tarihi": "Fecha de operación",
    "Kullanıcı": "Usuario",
    "Filtreleri Uygula": "Aplicar filtros",
    "Filtreleri Temizle": "Limpiar filtros",
    "Raporu Görüntüle": "Ver informe",
    "Toplam Stok": "Inventario total",
    "Aktif Ürün": "Productos activos",
    "Depo Personeli": "Personal de almacén",
    "Depo Yöneticisi": "Responsable del almacén"
  },
  "ru": {
    "Ürün Yönetimi": "Управление товарами",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "Просмотр товаров на складе и управление ими.",
    "Stok İşlemleri": "Операции с запасами",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "Оформление поступления и выдачи товаров.",
    "Yeni Stok İşlemi": "Новая операция с запасами",
    "İşlem Türü": "Тип операции",
    "Stok Transferi": "Перемещение запасов",
    "Ürünleri depolar veya raflar arasında taşıyın.": "Перемещение товаров между складами и полками.",
    "Yeni Transfer Oluştur": "Создать перемещение",
    "Stok Sayımı": "Инвентаризация",
    "Yeni Sayım Kaydı": "Новая запись инвентаризации",
    "Stok Durumu": "Состояние запасов",
    "Depo ve Raf Yönetimi": "Управление складами и полками",
    "Depo Adı": "Название склада",
    "Yeni Kullanıcı Oluştur": "Создать пользователя",
    "Rapor Filtreleri": "Фильтры отчёта",
    "Başlangıç Tarihi": "Дата начала",
    "Bitiş Tarihi": "Дата окончания",
    "Barkod / QR ile Ürün Bul": "Найти товар по штрихкоду / QR",
    "Barkod değeri": "Значение штрихкода",
    "Son Kullanma Tarihi": "Срок годности",
    "Parti Kodu": "Код партии",
    "Birim Dönüşümü": "Преобразование единиц",
    "Transfer Teslim Alma": "Приём перемещения",
    "Teslim Al": "Принять",
    "Kaynak Depo": "Склад-отправитель",
    "Hedef Depo": "Склад-получатель",
    "Miktar": "Количество",
    "Açıklama": "Описание",
    "İşlem Tarihi": "Дата операции",
    "Kullanıcı": "Пользователь",
    "Filtreleri Uygula": "Применить фильтры",
    "Filtreleri Temizle": "Сбросить фильтры",
    "Raporu Görüntüle": "Просмотреть отчёт",
    "Toplam Stok": "Общий запас",
    "Aktif Ürün": "Активные товары",
    "Depo Personeli": "Складской сотрудник",
    "Depo Yöneticisi": "Заведующий складом"
  },
  "ar": {
    "Ürün Yönetimi": "إدارة المنتجات",
    "Depodaki ürünleri görüntüleyin ve yönetin.": "عرض منتجات المستودع وإدارتها.",
    "Stok İşlemleri": "عمليات المخزون",
    "Depoya ürün girişi veya depodan ürün çıkışı yapın.": "تسجيل إدخال المنتجات إلى المستودع وإخراجها.",
    "Yeni Stok İşlemi": "عملية مخزون جديدة",
    "İşlem Türü": "نوع العملية",
    "Stok Transferi": "نقل المخزون",
    "Ürünleri depolar veya raflar arasında taşıyın.": "نقل المنتجات بين المستودعات أو الأرفف.",
    "Yeni Transfer Oluştur": "إنشاء عملية نقل جديدة",
    "Stok Sayımı": "جرد المخزون",
    "Yeni Sayım Kaydı": "سجل جرد جديد",
    "Stok Durumu": "حالة المخزون",
    "Depo ve Raf Yönetimi": "إدارة المستودعات والأرفف",
    "Depo Adı": "اسم المستودع",
    "Yeni Kullanıcı Oluştur": "إنشاء مستخدم جديد",
    "Rapor Filtreleri": "عوامل تصفية التقرير",
    "Başlangıç Tarihi": "تاريخ البداية",
    "Bitiş Tarihi": "تاريخ النهاية",
    "Barkod / QR ile Ürün Bul": "البحث عن منتج بالباركود أو QR",
    "Barkod değeri": "قيمة الباركود",
    "Son Kullanma Tarihi": "تاريخ انتهاء الصلاحية",
    "Parti Kodu": "رمز الدفعة",
    "Birim Dönüşümü": "تحويل الوحدات",
    "Transfer Teslim Alma": "استلام التحويل",
    "Teslim Al": "استلام",
    "Kaynak Depo": "المستودع المصدر",
    "Hedef Depo": "المستودع الهدف",
    "Miktar": "الكمية",
    "Açıklama": "الوصف",
    "İşlem Tarihi": "تاريخ العملية",
    "Kullanıcı": "المستخدم",
    "Filtreleri Uygula": "تطبيق عوامل التصفية",
    "Filtreleri Temizle": "مسح عوامل التصفية",
    "Raporu Görüntüle": "عرض التقرير",
    "Toplam Stok": "إجمالي المخزون",
    "Aktif Ürün": "المنتجات النشطة",
    "Depo Personeli": "موظف المستودع",
    "Depo Yöneticisi": "مدير المستودع"
  }
};
  Object.entries(PAGE_TRANSLATIONS).forEach(([language, entries]) => Object.assign(DICT[language], entries));

  const FORM_TRANSLATIONS = {
    en: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"Compare physical stock quantities with system records.","Yeni Sayım Kaydı":"New Count Record","Ürün seçin":"Select a product","Konum seçin":"Select a location","Fiziksel Sayım Miktarı":"Physical Count Quantity","Sayım sonucunu girin":"Enter the counted quantity","Sayım Açıklaması":"Count Notes","Sayım açıklamasını girin (zorunlu)":"Enter count notes (required)","Sayım Kaydı Oluştur":"Create Count Record","Sayım Kayıtları":"Count Records","Sistem Miktarı":"System Quantity","Sayım Miktarı":"Counted Quantity","Fark":"Difference","Henüz sayım kaydı bulunmuyor.":"No count records yet.","Yönetici İşlemleri":"Manager Actions","Bekleyen sayım kayıtlarını inceleyerek onaylayabilir veya reddedebilirsiniz.":"Review, approve or reject pending count records.","Sayım farklarının stoklara uygulanması yalnızca yönetici onayıyla yapılmalıdır.":"Count differences may only be applied to stock after manager approval.","Sayımı Onayla":"Approve Count","Sayımı Reddet":"Reject Count","Onay bekleyen sayım bulunmuyor.":"No counts awaiting approval.","Depoya ürün girişi veya depodan ürün çıkışı yapın.":"Record stock entering or leaving the warehouse.","Yeni Stok İşlemi":"New Stock Operation","İşlem türü seçin":"Select transaction type","Hasarlı Ürün Girişi (Karantina)":"Damaged Goods Receipt (Quarantine)","İşlem miktarını girin":"Enter transaction quantity","İşlem Açıklaması":"Transaction Notes","İşlem hakkında açıklama (isteğe bağlı)":"Add a note (optional)","İşlemi Kaydet":"Save Transaction","İşlem Kuralları":"Transaction Rules","İşlem miktarı sıfırdan büyük olmalıdır.":"Transaction quantity must be greater than zero.","Stok çıkışında mevcut stok miktarı kontrol edilir.":"Available stock is checked for stock issues.","Yetersiz stok durumunda işlem gerçekleştirilmez.":"Transactions are blocked when stock is insufficient.","Başarılı işlemlerde stok miktarı güncellenir.":"Stock is updated after successful transactions.","Her işlem kullanıcı ve tarih bilgisiyle kayıt altına alınır.":"Every transaction is recorded with user and date.","Ürünleri depolar veya raflar arasında taşıyın.":"Move products between warehouses or shelves.","Yeni Transfer Oluştur":"Create New Transfer","Transfer Miktarı":"Transfer Quantity","Miktar girin":"Enter quantity","Kaynak Depo / Raf":"Source Warehouse / Shelf","Kaynak konum seçin":"Select source location","Hedef Depo / Raf":"Destination Warehouse / Shelf","Hedef konum seçin":"Select destination location","Transfer açıklaması (isteğe bağlı)":"Transfer note (optional)","Transfer İşlem Kuralları":"Transfer Rules","Kaynak konumda yeterli stok bulunmalıdır.":"The source location must have sufficient stock.","Kaynak ve hedef konum aynı olamaz.":"Source and destination locations must be different.","Kaynak stok transfer isteğiyle ayrılır; hedef depo teslim aldığında stoğa eklenir.":"Source stock is reserved by the transfer request and added to destination stock upon receipt.","İşlem, kullanıcı ve tarih bilgileriyle kayıt altına alınmalıdır.":"The transaction must be recorded with user and date."},
    de: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"Vergleichen Sie physische Bestände mit den Systemdaten.","Yeni Sayım Kaydı":"Neuer Inventurdatensatz","Ürün seçin":"Produkt auswählen","Konum seçin":"Standort auswählen","Fiziksel Sayım Miktarı":"Physischer Zählbestand","Sayım sonucunu girin":"Gezählte Menge eingeben","Sayım Açıklaması":"Inventurnotiz","Sayım Kaydı Oluştur":"Inventur erfassen","Sayım Kayıtları":"Inventurdatensätze","Sistem Miktarı":"Systemmenge","Sayım Miktarı":"Gezählte Menge","Fark":"Differenz","Henüz sayım kaydı bulunmuyor.":"Noch keine Inventurdatensätze vorhanden.","Yönetici İşlemleri":"Verwaltungsaktionen","Sayımı Onayla":"Inventur bestätigen","Sayımı Reddet":"Inventur ablehnen","Yeni Stok İşlemi":"Neuer Lagerbewegungsvorgang","İşlem türü seçin":"Vorgangsart auswählen","İşlem miktarını girin":"Menge eingeben","İşlemi Kaydet":"Vorgang speichern","İşlem Kuralları":"Vorgangsregeln","Yeni Transfer Oluştur":"Neue Umlagerung erstellen","Transfer Miktarı":"Umlagerungsmenge","Kaynak konum seçin":"Quellstandort auswählen","Hedef konum seçin":"Zielstandort auswählen","Transfer İşlem Kuralları":"Umlagerungsregeln"},
    fr: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"Comparez les quantités physiques avec les données du système.","Yeni Sayım Kaydı":"Nouveau comptage","Ürün seçin":"Sélectionner un produit","Konum seçin":"Sélectionner un emplacement","Fiziksel Sayım Miktarı":"Quantité comptée physiquement","Sayım sonucunu girin":"Saisir la quantité comptée","Sayım Açıklaması":"Note de comptage","Sayım Kaydı Oluştur":"Créer le comptage","Sayım Kayıtları":"Enregistrements de comptage","Sistem Miktarı":"Quantité système","Sayım Miktarı":"Quantité comptée","Fark":"Écart","Henüz sayım kaydı bulunmuyor.":"Aucun comptage pour le moment.","Yönetici İşlemleri":"Actions du responsable","Sayımı Onayla":"Approuver le comptage","Sayımı Reddet":"Rejeter le comptage","Yeni Stok İşlemi":"Nouvelle opération de stock","İşlem türü seçin":"Sélectionner le type d’opération","İşlem miktarını girin":"Saisir la quantité","İşlemi Kaydet":"Enregistrer l’opération","İşlem Kuralları":"Règles des opérations","Yeni Transfer Oluştur":"Créer un transfert","Transfer Miktarı":"Quantité transférée","Kaynak konum seçin":"Choisir l’emplacement source","Hedef konum seçin":"Choisir l’emplacement cible","Transfer İşlem Kuralları":"Règles de transfert"},
    es: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"Compare las cantidades físicas con los registros del sistema.","Yeni Sayım Kaydı":"Nuevo registro de inventario","Ürün seçin":"Seleccionar producto","Konum seçin":"Seleccionar ubicación","Fiziksel Sayım Miktarı":"Cantidad del recuento físico","Sayım sonucunu girin":"Introduzca la cantidad contada","Sayım Açıklaması":"Nota del recuento","Sayım Kaydı Oluştur":"Crear registro","Sayım Kayıtları":"Registros de inventario","Sistem Miktarı":"Cantidad del sistema","Sayım Miktarı":"Cantidad contada","Fark":"Diferencia","Henüz sayım kaydı bulunmuyor.":"Aún no hay registros de inventario.","Yönetici İşlemleri":"Acciones del administrador","Sayımı Onayla":"Aprobar recuento","Sayımı Reddet":"Rechazar recuento","Yeni Stok İşlemi":"Nueva operación de stock","İşlem türü seçin":"Seleccionar tipo de operación","İşlem miktarını girin":"Introducir cantidad","İşlemi Kaydet":"Guardar operación","İşlem Kuralları":"Reglas de operación","Yeni Transfer Oluştur":"Crear nuevo traslado","Transfer Miktarı":"Cantidad del traslado","Kaynak konum seçin":"Seleccionar ubicación de origen","Hedef konum seçin":"Seleccionar ubicación de destino","Transfer İşlem Kuralları":"Reglas de traslado"},
    ru: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"Сравните фактическое количество с данными системы.","Yeni Sayım Kaydı":"Новая запись инвентаризации","Ürün seçin":"Выберите товар","Konum seçin":"Выберите местоположение","Fiziksel Sayım Miktarı":"Фактическое количество","Sayım sonucunu girin":"Введите результат подсчёта","Sayım Açıklaması":"Примечание к инвентаризации","Sayım Kaydı Oluştur":"Создать запись","Sayım Kayıtları":"Записи инвентаризации","Sistem Miktarı":"Количество в системе","Sayım Miktarı":"Фактическое количество","Fark":"Разница","Henüz sayım kaydı bulunmuyor.":"Записей инвентаризации пока нет.","Yönetici İşlemleri":"Действия руководителя","Sayımı Onayla":"Подтвердить инвентаризацию","Sayımı Reddet":"Отклонить инвентаризацию","Yeni Stok İşlemi":"Новая складская операция","İşlem türü seçin":"Выберите тип операции","İşlem miktarını girin":"Введите количество","İşlemi Kaydet":"Сохранить операцию","İşlem Kuralları":"Правила операций","Yeni Transfer Oluştur":"Создать перемещение","Transfer Miktarı":"Количество перемещения","Kaynak konum seçin":"Выберите исходное место","Hedef konum seçin":"Выберите целевое место","Transfer İşlem Kuralları":"Правила перемещения"},
    ar: {"Fiziksel stok miktarlarını sistem kayıtlarıyla karşılaştırın.":"قارن الكميات الفعلية بسجلات النظام.","Yeni Sayım Kaydı":"سجل جرد جديد","Ürün seçin":"اختر منتجاً","Konum seçin":"اختر موقعاً","Fiziksel Sayım Miktarı":"الكمية الفعلية للجرد","Sayım sonucunu girin":"أدخل نتيجة الجرد","Sayım Açıklaması":"ملاحظات الجرد","Sayım Kaydı Oluştur":"إنشاء سجل الجرد","Sayım Kayıtları":"سجلات الجرد","Sistem Miktarı":"كمية النظام","Sayım Miktarı":"الكمية المعدودة","Fark":"الفرق","Henüz sayım kaydı bulunmuyor.":"لا توجد سجلات جرد بعد.","Yönetici İşlemleri":"إجراءات المدير","Sayımı Onayla":"اعتماد الجرد","Sayımı Reddet":"رفض الجرد","Yeni Stok İşlemi":"عملية مخزون جديدة","İşlem türü seçin":"اختر نوع العملية","İşlem miktarını girin":"أدخل الكمية","İşlemi Kaydet":"حفظ العملية","İşlem Kuralları":"قواعد العمليات","Yeni Transfer Oluştur":"إنشاء تحويل جديد","Transfer Miktarı":"كمية التحويل","Kaynak konum seçin":"اختر الموقع المصدر","Hedef konum seçin":"اختر الموقع المستهدف","Transfer İşlem Kuralları":"قواعد التحويل"}
  };
  const LOGIN_TRANSLATIONS = {
    en: {"Mobil Depo ve Stok Yönetim Sistemi":"Mobile Warehouse and Stock Management System","Parolanızı girin":"Enter your password","Yetkili kullanıcı erişimi":"Authorized users only"},
    de: {"Mobil Depo ve Stok Yönetim Sistemi":"Mobile Lager- und Bestandsverwaltung","Parolanızı girin":"Passwort eingeben","Yetkili kullanıcı erişimi":"Nur für autorisierte Benutzer"},
    fr: {"Mobil Depo ve Stok Yönetim Sistemi":"Gestion mobile des entrepôts et des stocks","Parolanızı girin":"Saisissez votre mot de passe","Yetkili kullanıcı erişimi":"Accès réservé aux utilisateurs autorisés"},
    es: {"Mobil Depo ve Stok Yönetim Sistemi":"Gestión móvil de almacén e inventario","Parolanızı girin":"Introduzca su contraseña","Yetkili kullanıcı erişimi":"Solo usuarios autorizados"},
    ru: {"Mobil Depo ve Stok Yönetim Sistemi":"Мобильное управление складом и запасами","Parolanızı girin":"Введите пароль","Yetkili kullanıcı erişimi":"Только для авторизованных пользователей"},
    ar: {"Mobil Depo ve Stok Yönetim Sistemi":"إدارة المستودعات والمخزون عبر الهاتف","Parolanızı girin":"أدخل كلمة المرور","Yetkili kullanıcı erişimi":"للمستخدمين المصرح لهم فقط"}
  };
  Object.entries(LOGIN_TRANSLATIONS).forEach(([language, entries]) => Object.assign(DICT[language], entries));
  Object.entries(FORM_TRANSLATIONS).forEach(([language, entries]) => Object.assign(DICT[language], entries));

  // Core application vocabulary shared by every authenticated screen.
  // Keep this catalog explicit so non-English locales do not silently fall
  // back to Turkish for the most frequently used warehouse workflows.
  const CORE_TRANSLATIONS = {
    en: {
      "Ana Sayfa":"Home","Ana menü":"Main menu","Çıkış Yap":"Sign Out","Genel Bakış":"Overview",
      "Depo operasyonlarınızın genel durumu.":"Overview of your warehouse operations.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Manage your warehouse and stock operations here.",
      "Toplam Ürün":"Total Products","Toplam Stok":"Total Stock","Kritik Stok Kaydı":"Critical Stock Records",
      "Kritik Stok Bildirimleri":"Critical Stock Notifications","Hızlı İşlemler":"Quick Actions",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"Quick access to frequently used warehouse operations.",
      "Ürünleri Görüntüle":"View Products","Ürün bilgilerini incele":"Review product information",
      "Stok Sorgula":"Check Stock","Güncel stok miktarlarını gör":"View current stock quantities",
      "Fiziksel sayım kaydı oluştur":"Create a physical count record","İşlem geçmişini incele":"Review transaction history",
      "Stok miktarını güncelle":"Update stock quantity","Ürünleri farklı konumlara aktar":"Move products to different locations",
      "Ürün Yönetimi":"Product Management","Depodaki ürünleri görüntüleyin ve yönetin.":"View and manage warehouse products.",
      "Yeni Ürün Ekle":"Add New Product","Ürün Ara":"Search Products","Ürün Kodu":"Product Code","Ürün Adı":"Product Name",
      "Ölçü Birimi":"Unit of Measure","Birim seçiniz":"Select a unit","Kilogram":"Kilogram","Litre":"Litre","Metre":"Meter",
      "Kutu":"Box","Adet":"Piece","Barkod / QR kod değeri (isteğe bağlı)":"Barcode / QR code (optional)",
      "Kayıtlı Ürünler":"Registered Products","Durum":"Status","Aktif":"Active","Pasif":"Inactive",
      "Pasife Al":"Deactivate","Etkinleştir":"Activate","Henüz ürün kaydı bulunmuyor.":"No products have been registered yet.",
      "Stok Ara":"Search Stock","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"View current product quantities and locations.",
      "Sorgula":"Search","Mevcut Stok Kayıtları":"Current Stock Records","Depo":"Warehouse","Raf":"Shelf",
      "Miktar":"Quantity","Kritik Seviye":"Critical Level","Kritik Stok":"Critical Stock","Normal":"Normal",
      "Stok kaydı bulunamadı.":"No stock records found.","Hareket Ara":"Search Movements",
      "Tüm İşlemler":"All Transactions","Stok Girişi":"Stock In","Stok Çıkışı":"Stock Out",
      "Filtrele":"Filter","İşlem Geçmişi":"Transaction History","İşlem No":"Transaction No.",
      "İşlem Türü":"Transaction Type","Kaynak":"Source","Hedef":"Destination","İşlemi Yapan":"Performed By",
      "Tarih":"Date","Henüz stok hareketi bulunmuyor.":"No stock movements yet.",
      "Yeni Depo Oluştur":"Create New Warehouse","Yeni Raf / Konum Oluştur":"Create New Shelf / Location",
      "Depo Adı":"Warehouse Name","Depo Kodu":"Warehouse Code","Konum Kodu":"Location Code",
      "Raf / Konum Adı":"Shelf / Location Name","Adres":"Address","Kaydet":"Save","İptal":"Cancel",
      "Düzenle":"Edit","Sil":"Delete","İşlemler":"Actions","Açıklama":"Description",
      "Personel":"Staff","Kullanıcı Yönetimi":"User Management","Yeni Kullanıcı Oluştur":"Create New User",
      "Ad Soyad":"Full Name","Geçici Şifre":"Temporary Password","Kullanıcı Rolü":"User Role",
      "Kullanıcı Oluştur":"Create User","Kayıtlı Kullanıcılar":"Registered Users","Rol":"Role",
      "Yönetici":"Manager","Depo Yöneticisi":"Warehouse Manager","Depo Personeli":"Warehouse Staff",
      "Raporlar":"Reports","Depo Raporları":"Warehouse Reports","Başlangıç Tarihi":"Start Date",
      "Bitiş Tarihi":"End Date","Raporu Filtrele":"Filter Report","Toplam":"Total",
      "Bekleyen":"Pending","Tamamlandı":"Completed","Onayla":"Approve","Reddet":"Reject",
      "Transfer":"Transfer","Kaynak Depo":"Source Warehouse","Hedef Depo":"Destination Warehouse",
      "Kaynak Konum":"Source Location","Hedef Konum":"Destination Location","Transferi Yola Çıkar":"Dispatch Transfer",
      "Ürün Ekle":"Add Product","Ürünü Kaydet":"Save Product","Ara":"Search","Temizle":"Clear",
      "Dil":"Language","Çevrimdışı":"Offline","Bağlantı yeniden kuruldu":"Connection restored"
    },
    de: {
      "Ana Sayfa":"Startseite","Ana menü":"Hauptmenü","Çıkış Yap":"Abmelden","Genel Bakış":"Übersicht",
      "Depo operasyonlarınızın genel durumu.":"Überblick über Ihre Lagerabläufe.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Verwalten Sie hier Ihre Lager- und Bestandsvorgänge.",
      "Toplam Ürün":"Produkte gesamt","Toplam Stok":"Gesamtbestand","Kritik Stok Kaydı":"Kritische Bestände",
      "Kritik Stok Bildirimleri":"Meldungen zu kritischen Beständen","Hızlı İşlemler":"Schnellzugriffe",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"Schneller Zugriff auf häufig verwendete Lagerfunktionen.",
      "Ürünleri Görüntüle":"Produkte anzeigen","Ürün bilgilerini incele":"Produktinformationen ansehen",
      "Stok Sorgula":"Bestand prüfen","Güncel stok miktarlarını gör":"Aktuelle Bestandsmengen anzeigen",
      "Fiziksel sayım kaydı oluştur":"Inventur erfassen","İşlem geçmişini incele":"Vorgangsverlauf ansehen",
      "Stok miktarını güncelle":"Bestand aktualisieren","Ürünleri farklı konumlara aktar":"Produkte an andere Lagerorte verschieben",
      "Ürün Yönetimi":"Produktverwaltung","Depodaki ürünleri görüntüleyin ve yönetin.":"Produkte im Lager anzeigen und verwalten.",
      "Yeni Ürün Ekle":"Neues Produkt hinzufügen","Ürün Ara":"Produkte suchen","Ürün Kodu":"Produktcode","Ürün Adı":"Produktname",
      "Ölçü Birimi":"Maßeinheit","Birim seçiniz":"Einheit auswählen","Kilogram":"Kilogramm","Litre":"Liter","Metre":"Meter",
      "Kutu":"Karton","Adet":"Stück","Barkod / QR kod değeri (isteğe bağlı)":"Barcode- / QR-Code (optional)",
      "Kayıtlı Ürünler":"Registrierte Produkte","Durum":"Status","Aktif":"Aktiv","Pasif":"Inaktiv",
      "Pasife Al":"Deaktivieren","Etkinleştir":"Aktivieren","Henüz ürün kaydı bulunmuyor.":"Noch keine Produkte registriert.",
      "Stok Ara":"Bestand suchen","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"Aktuelle Mengen und Lagerorte der Produkte anzeigen.",
      "Sorgula":"Suchen","Mevcut Stok Kayıtları":"Aktuelle Bestandsdaten","Depo":"Lager","Raf":"Regal",
      "Miktar":"Menge","Kritik Seviye":"Kritischer Grenzwert","Kritik Stok":"Kritischer Bestand","Normal":"Normal",
      "Stok kaydı bulunamadı.":"Keine Bestandsdaten gefunden.","Hareket Ara":"Bewegungen suchen",
      "Tüm İşlemler":"Alle Vorgänge","Stok Girişi":"Wareneingang","Stok Çıkışı":"Warenausgang",
      "Filtrele":"Filtern","İşlem Geçmişi":"Vorgangsverlauf","İşlem No":"Vorgangsnummer",
      "İşlem Türü":"Vorgangstyp","Kaynak":"Quelle","Hedef":"Ziel","İşlemi Yapan":"Ausgeführt von",
      "Tarih":"Datum","Henüz stok hareketi bulunmuyor.":"Noch keine Lagerbewegungen vorhanden.",
      "Yeni Depo Oluştur":"Neues Lager erstellen","Yeni Raf / Konum Oluştur":"Neues Regal / neuen Standort erstellen",
      "Depo Adı":"Lagername","Depo Kodu":"Lagercode","Konum Kodu":"Standortcode",
      "Raf / Konum Adı":"Regal- / Standortname","Adres":"Adresse","Kaydet":"Speichern","İptal":"Abbrechen",
      "Düzenle":"Bearbeiten","Sil":"Löschen","İşlemler":"Aktionen","Açıklama":"Beschreibung",
      "Personel":"Personal","Kullanıcı Yönetimi":"Benutzerverwaltung","Yeni Kullanıcı Oluştur":"Neuen Benutzer erstellen",
      "Ad Soyad":"Vollständiger Name","Geçici Şifre":"Temporäres Passwort","Kullanıcı Rolü":"Benutzerrolle",
      "Kullanıcı Oluştur":"Benutzer erstellen","Kayıtlı Kullanıcılar":"Registrierte Benutzer","Rol":"Rolle",
      "Yönetici":"Administrator","Depo Yöneticisi":"Lagerleiter","Depo Personeli":"Lagermitarbeiter",
      "Raporlar":"Berichte","Depo Raporları":"Lagerberichte","Başlangıç Tarihi":"Startdatum",
      "Bitiş Tarihi":"Enddatum","Raporu Filtrele":"Bericht filtern","Toplam":"Gesamt",
      "Bekleyen":"Ausstehend","Tamamlandı":"Abgeschlossen","Onayla":"Bestätigen","Reddet":"Ablehnen",
      "Transfer":"Transfer","Kaynak Depo":"Quelllager","Hedef Depo":"Ziellager",
      "Kaynak Konum":"Quellstandort","Hedef Konum":"Zielstandort","Transferi Yola Çıkar":"Transfer versenden",
      "Ürün Ekle":"Produkt hinzufügen","Ürünü Kaydet":"Produkt speichern","Ara":"Suchen","Temizle":"Zurücksetzen",
      "Dil":"Sprache","Çevrimdışı":"Offline","Bağlantı yeniden kuruldu":"Verbindung wiederhergestellt"
    },
    fr: {
      "Ana Sayfa":"Accueil","Ana menü":"Menu principal","Çıkış Yap":"Déconnexion","Genel Bakış":"Vue d’ensemble",
      "Depo operasyonlarınızın genel durumu.":"Vue d’ensemble de vos opérations d’entrepôt.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Gérez ici vos opérations d’entrepôt et de stock.",
      "Toplam Ürün":"Nombre total de produits","Toplam Stok":"Stock total","Kritik Stok Kaydı":"Stocks critiques",
      "Kritik Stok Bildirimleri":"Alertes de stock critique","Hızlı İşlemler":"Actions rapides",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"Accès rapide aux opérations d’entrepôt fréquentes.",
      "Ürünleri Görüntüle":"Voir les produits","Ürün bilgilerini incele":"Consulter les informations du produit",
      "Stok Sorgula":"Consulter le stock","Güncel stok miktarlarını gör":"Voir les quantités actuelles",
      "Fiziksel sayım kaydı oluştur":"Créer un inventaire physique","İşlem geçmişini incele":"Consulter l’historique",
      "Stok miktarını güncelle":"Mettre à jour le stock","Ürünleri farklı konumlara aktar":"Déplacer les produits vers d’autres emplacements",
      "Ürün Yönetimi":"Gestion des produits","Depodaki ürünleri görüntüleyin ve yönetin.":"Consultez et gérez les produits de l’entrepôt.",
      "Yeni Ürün Ekle":"Ajouter un produit","Ürün Ara":"Rechercher des produits","Ürün Kodu":"Code produit","Ürün Adı":"Nom du produit",
      "Ölçü Birimi":"Unité de mesure","Birim seçiniz":"Sélectionnez une unité","Kilogram":"Kilogramme","Litre":"Litre","Metre":"Mètre",
      "Kutu":"Boîte","Adet":"Pièce","Barkod / QR kod değeri (isteğe bağlı)":"Code-barres / QR (facultatif)",
      "Kayıtlı Ürünler":"Produits enregistrés","Durum":"Statut","Aktif":"Actif","Pasif":"Inactif",
      "Pasife Al":"Désactiver","Etkinleştir":"Activer","Henüz ürün kaydı bulunmuyor.":"Aucun produit enregistré pour le moment.",
      "Stok Ara":"Rechercher le stock","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"Consultez les quantités et emplacements actuels des produits.",
      "Sorgula":"Rechercher","Mevcut Stok Kayıtları":"Stocks actuels","Depo":"Entrepôt","Raf":"Rayon",
      "Miktar":"Quantité","Kritik Seviye":"Seuil critique","Kritik Stok":"Stock critique","Normal":"Normal",
      "Stok kaydı bulunamadı.":"Aucun stock trouvé.","Hareket Ara":"Rechercher des mouvements",
      "Tüm İşlemler":"Toutes les opérations","Stok Girişi":"Entrée de stock","Stok Çıkışı":"Sortie de stock",
      "Filtrele":"Filtrer","İşlem Geçmişi":"Historique des opérations","İşlem No":"N° d’opération",
      "İşlem Türü":"Type d’opération","Kaynak":"Source","Hedef":"Destination","İşlemi Yapan":"Effectué par",
      "Tarih":"Date","Henüz stok hareketi bulunmuyor.":"Aucun mouvement de stock pour le moment.",
      "Yeni Depo Oluştur":"Créer un entrepôt","Yeni Raf / Konum Oluştur":"Créer un rayon / emplacement",
      "Depo Adı":"Nom de l’entrepôt","Depo Kodu":"Code de l’entrepôt","Konum Kodu":"Code d’emplacement",
      "Raf / Konum Adı":"Nom du rayon / emplacement","Adres":"Adresse","Kaydet":"Enregistrer","İptal":"Annuler",
      "Düzenle":"Modifier","Sil":"Supprimer","İşlemler":"Actions","Açıklama":"Description",
      "Personel":"Personnel","Kullanıcı Yönetimi":"Gestion des utilisateurs","Yeni Kullanıcı Oluştur":"Créer un utilisateur",
      "Ad Soyad":"Nom complet","Geçici Şifre":"Mot de passe temporaire","Kullanıcı Rolü":"Rôle utilisateur",
      "Kullanıcı Oluştur":"Créer l’utilisateur","Kayıtlı Kullanıcılar":"Utilisateurs enregistrés","Rol":"Rôle",
      "Yönetici":"Administrateur","Depo Yöneticisi":"Responsable d’entrepôt","Depo Personeli":"Personnel d’entrepôt",
      "Raporlar":"Rapports","Depo Raporları":"Rapports d’entrepôt","Başlangıç Tarihi":"Date de début",
      "Bitiş Tarihi":"Date de fin","Raporu Filtrele":"Filtrer le rapport","Toplam":"Total",
      "Bekleyen":"En attente","Tamamlandı":"Terminé","Onayla":"Valider","Reddet":"Refuser",
      "Transfer":"Transfert","Kaynak Depo":"Entrepôt source","Hedef Depo":"Entrepôt de destination",
      "Kaynak Konum":"Emplacement source","Hedef Konum":"Emplacement cible","Transferi Yola Çıkar":"Expédier le transfert",
      "Ürün Ekle":"Ajouter un produit","Ürünü Kaydet":"Enregistrer le produit","Ara":"Rechercher","Temizle":"Effacer",
      "Dil":"Langue","Çevrimdışı":"Hors ligne","Bağlantı yeniden kuruldu":"Connexion rétablie"
    },
    es: {
      "Ana Sayfa":"Inicio","Ana menü":"Menú principal","Çıkış Yap":"Cerrar sesión","Genel Bakış":"Resumen",
      "Depo operasyonlarınızın genel durumu.":"Resumen de las operaciones del almacén.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Gestione aquí las operaciones del almacén y el inventario.",
      "Toplam Ürün":"Total de productos","Toplam Stok":"Inventario total","Kritik Stok Kaydı":"Registros de stock crítico",
      "Kritik Stok Bildirimleri":"Alertas de stock crítico","Hızlı İşlemler":"Acciones rápidas",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"Acceso rápido a las operaciones habituales del almacén.",
      "Ürünleri Görüntüle":"Ver productos","Ürün bilgilerini incele":"Consultar información del producto",
      "Stok Sorgula":"Consultar inventario","Güncel stok miktarlarını gör":"Ver cantidades actuales",
      "Fiziksel sayım kaydı oluştur":"Crear un recuento físico","İşlem geçmişini incele":"Consultar el historial",
      "Stok miktarını güncelle":"Actualizar cantidad","Ürünleri farklı konumlara aktar":"Mover productos a otras ubicaciones",
      "Ürün Yönetimi":"Gestión de productos","Depodaki ürünleri görüntüleyin ve yönetin.":"Consulte y gestione los productos del almacén.",
      "Yeni Ürün Ekle":"Añadir producto","Ürün Ara":"Buscar productos","Ürün Kodu":"Código del producto","Ürün Adı":"Nombre del producto",
      "Ölçü Birimi":"Unidad de medida","Birim seçiniz":"Seleccione una unidad","Kilogram":"Kilogramo","Litre":"Litro","Metre":"Metro",
      "Kutu":"Caja","Adet":"Unidad","Barkod / QR kod değeri (isteğe bağlı)":"Código de barras / QR (opcional)",
      "Kayıtlı Ürünler":"Productos registrados","Durum":"Estado","Aktif":"Activo","Pasif":"Inactivo",
      "Pasife Al":"Desactivar","Etkinleştir":"Activar","Henüz ürün kaydı bulunmuyor.":"Todavía no hay productos registrados.",
      "Stok Ara":"Buscar inventario","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"Consulte las cantidades y ubicaciones actuales.",
      "Sorgula":"Consultar","Mevcut Stok Kayıtları":"Registros de inventario actuales","Depo":"Almacén","Raf":"Estante",
      "Miktar":"Cantidad","Kritik Seviye":"Nivel crítico","Kritik Stok":"Stock crítico","Normal":"Normal",
      "Stok kaydı bulunamadı.":"No se encontraron registros de inventario.","Hareket Ara":"Buscar movimientos",
      "Tüm İşlemler":"Todas las operaciones","Stok Girişi":"Entrada de inventario","Stok Çıkışı":"Salida de inventario",
      "Filtrele":"Filtrar","İşlem Geçmişi":"Historial de operaciones","İşlem No":"N.º de operación",
      "İşlem Türü":"Tipo de operación","Kaynak":"Origen","Hedef":"Destino","İşlemi Yapan":"Realizado por",
      "Tarih":"Fecha","Henüz stok hareketi bulunmuyor.":"Todavía no hay movimientos de inventario.",
      "Yeni Depo Oluştur":"Crear almacén","Yeni Raf / Konum Oluştur":"Crear estante / ubicación",
      "Depo Adı":"Nombre del almacén","Depo Kodu":"Código del almacén","Konum Kodu":"Código de ubicación",
      "Raf / Konum Adı":"Nombre del estante / ubicación","Adres":"Dirección","Kaydet":"Guardar","İptal":"Cancelar",
      "Düzenle":"Editar","Sil":"Eliminar","İşlemler":"Acciones","Açıklama":"Descripción",
      "Personel":"Personal","Kullanıcı Yönetimi":"Gestión de usuarios","Yeni Kullanıcı Oluştur":"Crear usuario",
      "Ad Soyad":"Nombre completo","Geçici Şifre":"Contraseña temporal","Kullanıcı Rolü":"Rol de usuario",
      "Kullanıcı Oluştur":"Crear usuario","Kayıtlı Kullanıcılar":"Usuarios registrados","Rol":"Rol",
      "Yönetici":"Administrador","Depo Yöneticisi":"Gerente de almacén","Depo Personeli":"Personal de almacén",
      "Raporlar":"Informes","Depo Raporları":"Informes del almacén","Başlangıç Tarihi":"Fecha de inicio",
      "Bitiş Tarihi":"Fecha de fin","Raporu Filtrele":"Filtrar informe","Toplam":"Total",
      "Bekleyen":"Pendiente","Tamamlandı":"Completado","Onayla":"Aprobar","Reddet":"Rechazar",
      "Transfer":"Transferencia","Kaynak Depo":"Almacén de origen","Hedef Depo":"Almacén de destino",
      "Kaynak Konum":"Ubicación de origen","Hedef Konum":"Ubicación de destino","Transferi Yola Çıkar":"Enviar transferencia",
      "Ürün Ekle":"Añadir producto","Ürünü Kaydet":"Guardar producto","Ara":"Buscar","Temizle":"Limpiar",
      "Dil":"Idioma","Çevrimdışı":"Sin conexión","Bağlantı yeniden kuruldu":"Conexión restablecida"
    },
    ru: {
      "Ana Sayfa":"Главная","Ana menü":"Главное меню","Çıkış Yap":"Выйти","Genel Bakış":"Обзор",
      "Depo operasyonlarınızın genel durumu.":"Обзор складских операций.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"Управляйте складом и запасами здесь.",
      "Toplam Ürün":"Всего товаров","Toplam Stok":"Общий запас","Kritik Stok Kaydı":"Критические остатки",
      "Kritik Stok Bildirimleri":"Уведомления о критических остатках","Hızlı İşlemler":"Быстрые действия",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"Быстрый доступ к часто используемым операциям.",
      "Ürünleri Görüntüle":"Просмотр товаров","Ürün bilgilerini incele":"Просмотр информации о товаре",
      "Stok Sorgula":"Проверить остатки","Güncel stok miktarlarını gör":"Просмотр текущего количества",
      "Fiziksel sayım kaydı oluştur":"Создать запись инвентаризации","İşlem geçmişini incele":"История операций",
      "Stok miktarını güncelle":"Обновить количество","Ürünleri farklı konumlara aktar":"Переместить товары в другие места",
      "Ürün Yönetimi":"Управление товарами","Depodaki ürünleri görüntüleyin ve yönetin.":"Просмотр и управление товарами на складе.",
      "Yeni Ürün Ekle":"Добавить товар","Ürün Ara":"Поиск товаров","Ürün Kodu":"Код товара","Ürün Adı":"Название товара",
      "Ölçü Birimi":"Единица измерения","Birim seçiniz":"Выберите единицу","Kilogram":"Килограмм","Litre":"Литр","Metre":"Метр",
      "Kutu":"Коробка","Adet":"Штука","Barkod / QR kod değeri (isteğe bağlı)":"Штрихкод / QR-код (необязательно)",
      "Kayıtlı Ürünler":"Зарегистрированные товары","Durum":"Статус","Aktif":"Активен","Pasif":"Неактивен",
      "Pasife Al":"Деактивировать","Etkinleştir":"Активировать","Henüz ürün kaydı bulunmuyor.":"Товары пока не зарегистрированы.",
      "Stok Ara":"Поиск остатков","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"Просмотр текущего количества и расположения товаров.",
      "Sorgula":"Найти","Mevcut Stok Kayıtları":"Текущие остатки","Depo":"Склад","Raf":"Полка",
      "Miktar":"Количество","Kritik Seviye":"Критический уровень","Kritik Stok":"Критический остаток","Normal":"Норма",
      "Stok kaydı bulunamadı.":"Записи об остатках не найдены.","Hareket Ara":"Поиск движений",
      "Tüm İşlemler":"Все операции","Stok Girişi":"Приход","Stok Çıkışı":"Расход",
      "Filtrele":"Фильтр","İşlem Geçmişi":"История операций","İşlem No":"Номер операции",
      "İşlem Türü":"Тип операции","Kaynak":"Источник","Hedef":"Назначение","İşlemi Yapan":"Исполнитель",
      "Tarih":"Дата","Henüz stok hareketi bulunmuyor.":"Движений запасов пока нет.",
      "Yeni Depo Oluştur":"Создать склад","Yeni Raf / Konum Oluştur":"Создать полку / место",
      "Depo Adı":"Название склада","Depo Kodu":"Код склада","Konum Kodu":"Код места",
      "Raf / Konum Adı":"Название полки / места","Adres":"Адрес","Kaydet":"Сохранить","İptal":"Отмена",
      "Düzenle":"Изменить","Sil":"Удалить","İşlemler":"Действия","Açıklama":"Описание",
      "Personel":"Персонал","Kullanıcı Yönetimi":"Управление пользователями","Yeni Kullanıcı Oluştur":"Создать пользователя",
      "Ad Soyad":"Полное имя","Geçici Şifre":"Временный пароль","Kullanıcı Rolü":"Роль пользователя",
      "Kullanıcı Oluştur":"Создать пользователя","Kayıtlı Kullanıcılar":"Зарегистрированные пользователи","Rol":"Роль",
      "Yönetici":"Администратор","Depo Yöneticisi":"Заведующий складом","Depo Personeli":"Сотрудник склада",
      "Raporlar":"Отчёты","Depo Raporları":"Складские отчёты","Başlangıç Tarihi":"Дата начала",
      "Bitiş Tarihi":"Дата окончания","Raporu Filtrele":"Фильтровать отчёт","Toplam":"Итого",
      "Bekleyen":"Ожидает","Tamamlandı":"Завершено","Onayla":"Подтвердить","Reddet":"Отклонить",
      "Transfer":"Перемещение","Kaynak Depo":"Исходный склад","Hedef Depo":"Склад назначения",
      "Kaynak Konum":"Исходное место","Hedef Konum":"Целевое место","Transferi Yola Çıkar":"Отправить перемещение",
      "Ürün Ekle":"Добавить товар","Ürünü Kaydet":"Сохранить товар","Ara":"Поиск","Temizle":"Очистить",
      "Dil":"Язык","Çevrimdışı":"Не в сети","Bağlantı yeniden kuruldu":"Соединение восстановлено"
    },
    ar: {
      "Ana Sayfa":"الرئيسية","Ana menü":"القائمة الرئيسية","Çıkış Yap":"تسجيل الخروج","Genel Bakış":"نظرة عامة",
      "Depo operasyonlarınızın genel durumu.":"نظرة عامة على عمليات المستودع.",
      "Depo ve stok işlemlerinizi buradan yönetebilirsiniz.":"يمكنك إدارة المستودع والمخزون من هنا.",
      "Toplam Ürün":"إجمالي المنتجات","Toplam Stok":"إجمالي المخزون","Kritik Stok Kaydı":"سجلات المخزون الحرج",
      "Kritik Stok Bildirimleri":"تنبيهات المخزون الحرج","Hızlı İşlemler":"إجراءات سريعة",
      "Sık kullanılan depo işlemlerine hızlı erişim.":"وصول سريع إلى عمليات المستودع الشائعة.",
      "Ürünleri Görüntüle":"عرض المنتجات","Ürün bilgilerini incele":"مراجعة معلومات المنتج",
      "Stok Sorgula":"الاستعلام عن المخزون","Güncel stok miktarlarını gör":"عرض الكميات الحالية",
      "Fiziksel sayım kaydı oluştur":"إنشاء سجل جرد فعلي","İşlem geçmişini incele":"مراجعة سجل العمليات",
      "Stok miktarını güncelle":"تحديث كمية المخزون","Ürünleri farklı konumlara aktar":"نقل المنتجات إلى مواقع أخرى",
      "Ürün Yönetimi":"إدارة المنتجات","Depodaki ürünleri görüntüleyin ve yönetin.":"عرض منتجات المستودع وإدارتها.",
      "Yeni Ürün Ekle":"إضافة منتج جديد","Ürün Ara":"البحث عن المنتجات","Ürün Kodu":"رمز المنتج","Ürün Adı":"اسم المنتج",
      "Ölçü Birimi":"وحدة القياس","Birim seçiniz":"اختر وحدة","Kilogram":"كيلوغرام","Litre":"لتر","Metre":"متر",
      "Kutu":"صندوق","Adet":"قطعة","Barkod / QR kod değeri (isteğe bağlı)":"الباركود / رمز QR (اختياري)",
      "Kayıtlı Ürünler":"المنتجات المسجلة","Durum":"الحالة","Aktif":"نشط","Pasif":"غير نشط",
      "Pasife Al":"إلغاء التفعيل","Etkinleştir":"تفعيل","Henüz ürün kaydı bulunmuyor.":"لا توجد منتجات مسجلة بعد.",
      "Stok Ara":"البحث في المخزون","Ürünlerin güncel miktarlarını ve konumlarını inceleyin.":"عرض الكميات والمواقع الحالية للمنتجات.",
      "Sorgula":"بحث","Mevcut Stok Kayıtları":"سجلات المخزون الحالية","Depo":"المستودع","Raf":"الرف",
      "Miktar":"الكمية","Kritik Seviye":"المستوى الحرج","Kritik Stok":"مخزون حرج","Normal":"طبيعي",
      "Stok kaydı bulunamadı.":"لم يتم العثور على سجلات مخزون.","Hareket Ara":"البحث عن الحركات",
      "Tüm İşlemler":"كل العمليات","Stok Girişi":"إدخال مخزون","Stok Çıkışı":"إخراج مخزون",
      "Filtrele":"تصفية","İşlem Geçmişi":"سجل العمليات","İşlem No":"رقم العملية",
      "İşlem Türü":"نوع العملية","Kaynak":"المصدر","Hedef":"الوجهة","İşlemi Yapan":"نفّذ بواسطة",
      "Tarih":"التاريخ","Henüz stok hareketi bulunmuyor.":"لا توجد حركات مخزون بعد.",
      "Yeni Depo Oluştur":"إنشاء مستودع جديد","Yeni Raf / Konum Oluştur":"إنشاء رف / موقع جديد",
      "Depo Adı":"اسم المستودع","Depo Kodu":"رمز المستودع","Konum Kodu":"رمز الموقع",
      "Raf / Konum Adı":"اسم الرف / الموقع","Adres":"العنوان","Kaydet":"حفظ","İptal":"إلغاء",
      "Düzenle":"تعديل","Sil":"حذف","İşlemler":"الإجراءات","Açıklama":"الوصف",
      "Personel":"الموظفون","Kullanıcı Yönetimi":"إدارة المستخدمين","Yeni Kullanıcı Oluştur":"إنشاء مستخدم جديد",
      "Ad Soyad":"الاسم الكامل","Geçici Şifre":"كلمة مرور مؤقتة","Kullanıcı Rolü":"دور المستخدم",
      "Kullanıcı Oluştur":"إنشاء مستخدم","Kayıtlı Kullanıcılar":"المستخدمون المسجلون","Rol":"الدور",
      "Yönetici":"مدير","Depo Yöneticisi":"مدير المستودع","Depo Personeli":"موظف المستودع",
      "Raporlar":"التقارير","Depo Raporları":"تقارير المستودع","Başlangıç Tarihi":"تاريخ البدء",
      "Bitiş Tarihi":"تاريخ الانتهاء","Raporu Filtrele":"تصفية التقرير","Toplam":"الإجمالي",
      "Bekleyen":"قيد الانتظار","Tamamlandı":"مكتمل","Onayla":"اعتماد","Reddet":"رفض",
      "Transfer":"نقل","Kaynak Depo":"المستودع المصدر","Hedef Depo":"المستودع الهدف",
      "Kaynak Konum":"الموقع المصدر","Hedef Konum":"الموقع الهدف","Transferi Yola Çıkar":"إرسال النقل",
      "Ürün Ekle":"إضافة منتج","Ürünü Kaydet":"حفظ المنتج","Ara":"بحث","Temizle":"مسح",
      "Dil":"اللغة","Çevrimdışı":"غير متصل","Bağlantı yeniden kuruldu":"تم استعادة الاتصال"
    }
  };
  Object.entries(CORE_TRANSLATIONS).forEach(([language, entries]) => Object.assign(DICT[language], entries));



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
  function readLanguageCookie() {
    try {
      const item = document.cookie.split(";").map(part => part.trim())
        .find(part => part.startsWith("depotakip_language="));
      if (!item) return null;
      const value = decodeURIComponent(item.slice("depotakip_language=".length));
      return SUPPORTED.includes(value) ? value : null;
    } catch (_) { return null; }
  }
  function persistLanguage(language) {
    if (!SUPPORTED.includes(language)) return;
    try { localStorage.setItem(STORAGE_KEY, language); } catch (_) {}
    try {
      document.cookie = "depotakip_language=" + encodeURIComponent(language) +
        "; Max-Age=31536000; Path=/; SameSite=Lax" +
        (window.location.protocol === "https:" ? "; Secure" : "");
    } catch (_) {}
  }
  function getLanguage() {
    // Cookie is the durable fallback for Safari/iOS storage restrictions.
    const cookieLanguage = readLanguageCookie();
    if (cookieLanguage) return cookieLanguage;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(saved)) {
        persistLanguage(saved);
        return saved;
      }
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
      // Translate fixed form controls and select choices, but never user-entered values.
      if (element.matches("input[type=button],input[type=submit],input[type=reset],button")) {
        const value = element.value || element.textContent;
        const translated = value && DICT[currentLanguage] && DICT[currentLanguage][normalize(value)];
        if (translated) {
          if ("value" in element && element.tagName === "INPUT") element.value = translated;
          else if (!element.children.length) element.textContent = translated;
        }
      }
      if (element.matches("select")) {
        Array.from(element.options).forEach((option) => {
          const translated = DICT[currentLanguage] && DICT[currentLanguage][normalize(option.textContent)];
          if (translated) option.textContent = translated;
        });
      }
    });
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = currentLanguage === "ar" ? "rtl" : "ltr";
    document.body.classList.toggle("rtl-layout", currentLanguage === "ar");
    document.querySelectorAll("[data-language-picker]").forEach((select) => {
      if (select.value !== currentLanguage) select.value = currentLanguage;
    });
  }
  function buildPicker() {
    let selectors = Array.from(document.querySelectorAll("[data-language-picker]"));
    if (!selectors.length) {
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
      const auth = document.querySelector(".auth-card");
      const sidebar = document.querySelector(".sidebar");
      const wrapper = document.createElement("div");
      wrapper.className = "language-picker-wrap";
      if (auth) {
        wrapper.classList.add("auth-language");
        wrapper.appendChild(select);
        auth.insertBefore(wrapper, auth.firstChild);
      } else if (sidebar) {
        wrapper.classList.add("sidebar-language");
        wrapper.appendChild(select);
        const brand = sidebar.querySelector(".sidebar-brand");
        if (brand) brand.insertAdjacentElement("afterend", wrapper);
        else sidebar.insertBefore(wrapper, sidebar.firstChild);
      } else {
        wrapper.classList.add("floating-language");
        wrapper.appendChild(select);
        document.body.appendChild(wrapper);
      }
      selectors = [select];
    }

    // Some layouts render more than one picker (header + sidebar). Bind every
    // visible control; binding only querySelector() leaves the others inert.
    selectors.forEach((select) => {
      if (select.dataset.languageBound !== "true") {
        select.dataset.languageBound = "true";
        select.addEventListener("change", () => {
          const selected = SUPPORTED.includes(select.value) ? select.value : "tr";
          currentLanguage = selected;
          persistLanguage(selected);
          window.location.reload();
        });
      }
      select.value = currentLanguage;
    });
  }
  function init() {
    buildPicker();
    translatePage();
    // Re-translate newly inserted static interface messages (e.g. alerts).
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") translateTextNode(record.target);
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) translateTextNode(node);
          else if (node.nodeType === Node.ELEMENT_NODE) {
            const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) translateTextNode(walker.currentNode);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();