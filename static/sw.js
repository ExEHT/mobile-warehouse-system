const CACHE_NAME = "warehouse-shell-v10";
const SHELL = [
  "/static/css/style.css",
  "/static/js/app.js",
  "/static/js/recovery.js",
  "/static/js/i18n.js",
  "/static/js/advanced.js",
  "/static/offline.js",
  "/static/offline.html",
  "/static/manifest.webmanifest",
  "/static/icon.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith("warehouse-shell-") && key !== CACHE_NAME)
      .map(key => caches.delete(key))
  )));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) return response;
      if (response.status >= 500) return caches.match("/static/offline.html").then(page => page || response);
      return response;
    }).catch(async () =>
      (await caches.match("/static/offline.html")) ||
      new Response("Çevrimdışı çalışma alanı önbellekte bulunamadı. Önce internetle giriş yapıp paneli açın.", {
        status: 503, headers: {"Content-Type":"text/plain; charset=utf-8"}
      })
    ));
    return;
  }
  if (url.pathname.startsWith("/static/")) {
    event.respondWith(caches.match(event.request).then(cached =>
      cached || fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
    ));
  }
});
