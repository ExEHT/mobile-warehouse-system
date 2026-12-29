"use strict";

document.addEventListener("DOMContentLoaded", () => {
    setupBarcodeScanner();
    setupOfflineDrafts();
});

function setupBarcodeScanner() {
    const input = document.getElementById("barcode-value");
    const result = document.getElementById("barcode-result");
    const video = document.getElementById("barcode-video");
    const reader = document.getElementById("barcode-reader");
    const start = document.getElementById("barcode-start");
    const stop = document.getElementById("barcode-stop");
    const lookup = document.getElementById("barcode-lookup");
    if (!input || !result || !video || !reader || !start || !stop || !lookup) return;
    const formats = ["qr_code","aztec","codabar","code_39","code_93","code_128","data_matrix","ean_13","ean_8","itf","pdf417","upc_a","upc_e"];
    let stream = null, detector = null, scanner = null, active = false;
    const stopCamera = async () => {
        active = false;
        if (scanner) { try { if (scanner.isScanning) await scanner.stop(); scanner.clear(); } catch (_) {} scanner = null; }
        if (stream) stream.getTracks().forEach(track => track.stop());
        stream = null; video.srcObject = null; video.hidden = true; reader.hidden = true; start.disabled = false; stop.disabled = true;
    };
    const findProduct = async () => {
        const code = input.value.trim();
        if (!code) { result.textContent = "Önce barkod veya QR kodu okutun ya da girin."; return; }
        result.textContent = "Ürün aranıyor…";
        try {
            const response = await fetch("/api/product-lookup?code=" + encodeURIComponent(code), {credentials:"same-origin"});
            const data = await response.json();
            if (response.ok) { result.textContent = data.product_code + " — " + data.product_name + " (Birim: " + data.unit + ") · Depo kayıtlarında bulundu."; return; }
            if (response.status !== 404) throw new Error(data.error || "Ürün sorgulanamadı.");
            const external = await fetch("https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(code) + ".json", {headers:{"Accept":"application/json"}});
            if (!external.ok) throw new Error("Kod okundu ancak ürün bilgisi alınamadı. Ürünü yerel kataloğa ekleyebilirsiniz.");
            const payload = await external.json(), p = payload && payload.product;
            if (!payload || payload.status !== 1 || !p) { result.textContent = "Kod okundu: " + code + ". Depo kataloğunda ve genel ürün kataloğunda eşleşme yok. Ürünü barkoduyla kaydedebilirsiniz."; return; }
            const name = p.product_name || p.product_name_tr || p.generic_name || "Ürün adı bulunamadı";
            result.textContent = "Kod: " + code + " · " + name + (p.brands ? " · Marka: " + p.brands : "") + (p.quantity ? " · " + p.quantity : "") + ". Genel ürün kataloğundan bulundu; depo kataloğunuza henüz kayıtlı değil.";
        } catch (error) { result.textContent = "Okunan kod: " + code + ". " + (error.message || "Ürün bilgisi alınamadı."); }
    };
    lookup.addEventListener("click", findProduct);
    input.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); findProduct(); } });
    stop.addEventListener("click", stopCamera);
    const decoded = async value => { if (!value) return; input.value = value; result.textContent = "Okunan kod: " + value; await stopCamera(); await findProduct(); };
    start.addEventListener("click", async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { result.textContent = "Kamera erişimi desteklenmiyor. HTTPS bağlantısı ve tarayıcı kamera izni gerekir."; return; }
        start.disabled = true;
        try {
            if ("BarcodeDetector" in window) {
                const available = await BarcodeDetector.getSupportedFormats();
                const supported = formats.filter(format => available.includes(format));
                if (supported.length) detector = new BarcodeDetector({formats:supported});
            }
            if (detector) {
                stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
                video.srcObject = stream; video.hidden = false; await video.play(); active = true; stop.disabled = false;
                const scan = async () => { if (!active) return; try { const codes = await detector.detect(video); if (codes.length && codes[0].rawValue) { await decoded(codes[0].rawValue); return; } } catch (_) {} if (active) requestAnimationFrame(scan); };
                requestAnimationFrame(scan); return;
            }
            if (!window.Html5Qrcode || !window.Html5QrcodeSupportedFormats) throw new Error("Çok formatlı okuyucu yüklenemedi. Sayfayı yenileyin.");
            const enumNames = ["QR_CODE","AZTEC","CODABAR","CODE_39","CODE_93","CODE_128","DATA_MATRIX","EAN_13","EAN_8","ITF","PDF_417","UPC_A","UPC_E"];
            const supported = enumNames.map(name => window.Html5QrcodeSupportedFormats[name]).filter(value => value !== undefined);
            reader.hidden = false; scanner = new Html5Qrcode("barcode-reader", {formatsToSupport:supported,verbose:false});
            await scanner.start({facingMode:"environment"}, {fps:12,qrbox:(width,height)=>({width:Math.min(width*0.9,480),height:Math.min(height*0.55,240)}),disableFlip:false}, decoded, () => {});
            stop.disabled = false;
        } catch (error) { await stopCamera(); result.textContent = error.name === "NotAllowedError" ? "Kamera izni reddedildi. Tarayıcı ayarlarından bu site için kameraya izin verin." : error.name === "NotFoundError" ? "Cihazda kullanılabilir kamera bulunamadı." : (error.message || "Kamera açılamadı. HTTPS ve kamera iznini kontrol edin."); }
    });
}
function setupOfflineDrafts() {
    const status = document.getElementById("connection-status");
    if (!("indexedDB" in window)) return;
    const openDb = () => new Promise((resolve, reject) => {
        const req = indexedDB.open("warehouse-offline", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("drafts", { keyPath: "id", autoIncrement: true });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    const withStore = async (mode, callback) => {
        const db = await openDb();
        return new Promise((resolve, reject) => {
            const tx = db.transaction("drafts", mode);
            const store = tx.objectStore("drafts");
            const value = callback(store);
            tx.oncomplete = () => { db.close(); resolve(value); };
            tx.onerror = () => { db.close(); reject(tx.error); };
        });
    };
    const updateStatus = async () => {
        try {
            const db = await openDb();
            const tx = db.transaction("drafts", "readonly");
            const req = tx.objectStore("drafts").count();
            req.onsuccess = () => {
                if (!status) return;
                const count = req.result;
                if (count) {
                    status.hidden = false;
                    status.className = "connection-status is-reconnected";
                    status.textContent = `${count} çevrimdışı işlem taslağı cihazınızda bekliyor. Bağlantı geldiğinde kontrol edip gönderebilirsiniz.`;
                }
                db.close();
            };
        } catch (_) { /* Offline drafts remain a progressive enhancement. */ }
    };

    document.querySelectorAll('form[data-offline-draft="true"]').forEach(form => {
        form.addEventListener("submit", async event => {
            if (navigator.onLine !== false) return;
            event.preventDefault();
            if (form.dataset.confirm && !window.confirm(form.dataset.confirm)) return;
            event.stopImmediatePropagation();
            const fields = [];
            new FormData(form).forEach((value, key) => {
                if (key !== "csrf_token" && typeof value === "string") fields.push([key, value]);
            });
            try {
                await withStore("readwrite", store => store.add({
                    action: form.action, fields, savedAt: new Date().toISOString()
                }));
                if (status) {
                    status.hidden = false;
                    status.className = "connection-status is-offline";
                    status.textContent = "İşlem cihazda taslak olarak saklandı. Henüz stoklara işlenmedi. İnternet gelince tekrar kontrol edip göndermeniz gerekir.";
                }
                await updateStatus();
            } catch (_) {
                if (status) status.textContent = "Taslak kaydedilemedi. Bu işlemi tekrar çevrimiçi olduğunuzda yapın.";
            }
        });
    });

    const clearButton = document.getElementById("clear-offline-drafts");
    if (clearButton) {
        clearButton.addEventListener("click", async () => {
            if (!confirm("Cihazda bekleyen tüm çevrimdışı taslakları silmek istiyor musunuz?")) return;
            await withStore("readwrite", store => store.clear());
            updateStatus();
        });
    }

    const flushButton = document.getElementById("send-offline-drafts");
    if (flushButton) {
        flushButton.addEventListener("click", async () => {
            if (!navigator.onLine) { alert("Taslakları göndermek için internet bağlantısı gerekir."); return; }
            const token = document.querySelector('input[name="csrf_token"]')?.value;
            if (!token) { alert("Güvenlik anahtarı bulunamadı. Sayfayı yenileyin."); return; }
            const db = await openDb();
            const tx = db.transaction("drafts", "readonly");
            const req = tx.objectStore("drafts").getAll();
            req.onsuccess = async () => {
                const drafts = req.result;
                let sent = 0;
                for (const draft of drafts) {
                    const body = new URLSearchParams();
                    draft.fields.forEach(([key, value]) => body.append(key, value));
                    body.append("csrf_token", token);
                    try {
                        const response = await fetch(draft.action, {
                            method: "POST", body, credentials: "same-origin",
                            headers: { "Content-Type": "application/x-www-form-urlencoded" }
                        });
                        const html = await response.text();
                        if (response.ok && html.includes("alert-success")) {
                            await withStore("readwrite", store => store.delete(draft.id));
                            sent++;
                        }
                    } catch (_) { break; }
                }
                db.close();
                alert(`${sent} taslak sunucu tarafından başarılı yanıtla işlendi. Kalan taslakları ve Stok Hareketleri sayfasını kontrol edin.`);
                updateStatus();
            };
        });
    }
    window.addEventListener("online", updateStatus);
    updateStatus();
}
