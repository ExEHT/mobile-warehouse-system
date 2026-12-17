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
    let stream = null, detector = null, scanner = null, active = false;
    const findProduct = async () => {
        const code = input.value.trim();
        if (!code) { result.textContent = "Önce barkod veya ürün kodu girin."; return; }
        try {
            const response = await fetch(`/api/product-lookup?code=${encodeURIComponent(code)}`, { credentials: "same-origin" });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Ürün bulunamadı.");
            result.textContent = `${data.product_code} — ${data.product_name} (Birim: ${data.unit})`;
        } catch (error) { result.textContent = error.message; }
    };
    lookup.addEventListener("click", findProduct);
    input.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); findProduct(); } });
    stop.addEventListener("click", async () => {
        active = false;
        if (scanner) { try { if (scanner.isScanning) await scanner.stop(); scanner.clear(); } catch (_) {} scanner = null; }
        if (stream) stream.getTracks().forEach(track => track.stop());
        stream = null; video.srcObject = null; video.hidden = true; reader.hidden = true; start.disabled = false; stop.disabled = true;
    });
    start.addEventListener("click", async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { result.textContent = "Bu tarayıcı kamera erişimini desteklemiyor. Ürün kodunu elle girebilirsiniz."; return; }
        start.disabled = true;
        try {
            if ("BarcodeDetector" in window) {
                detector = new BarcodeDetector({ formats: ["qr_code", "ean_13", "ean_8", "code_128", "upc_a", "upc_e"] });
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
                video.srcObject = stream; video.hidden = false; await video.play(); active = true; stop.disabled = false;
                const scan = async () => {
                    if (!active) return;
                    try { const codes = await detector.detect(video); if (codes.length && codes[0].rawValue) { input.value = codes[0].rawValue; result.textContent = `Okunan kod: ${input.value}`; await stop.click(); await findProduct(); return; } } catch (_) {}
                    if (active) requestAnimationFrame(scan);
                };
                requestAnimationFrame(scan); return;
            }
            if (!window.Html5Qrcode) throw new Error("Barkod okuyucu yüklenemedi. Sayfayı yenileyip tekrar deneyin.");
            reader.hidden = false; scanner = new Html5Qrcode("barcode-reader");
            await scanner.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 180 } }, async decoded => {
                input.value = decoded; result.textContent = `Okunan kod: ${decoded}`; await stop.click(); await findProduct();
            }, () => {});
            stop.disabled = false;
        } catch (error) {
            if (stream) stream.getTracks().forEach(track => track.stop()); stream = null;
            if (scanner) { try { if (scanner.isScanning) await scanner.stop(); scanner.clear(); } catch (_) {} scanner = null; }
            video.hidden = true; reader.hidden = true; start.disabled = false; stop.disabled = true;
            result.textContent = error.name === "NotAllowedError" ? "Kamera izni reddedildi. Tarayıcı ayarlarından bu site için kameraya izin verin." : error.name === "NotFoundError" ? "Cihazda kullanılabilir kamera bulunamadı." : (error.message || "Kamera açılamadı. Kamera iznini kontrol edin.");
        }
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
