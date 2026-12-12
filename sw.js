const CACHE = "immerse-v1";
const FILES = ["./", "index.html", "quran.json", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/amiri-quran.woff2", "fonts/kufi-400.woff2", "fonts/kufi-600.woff2"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // audio streams straight from the reciter's server
  if (u.hostname === "everyayah.com") return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && (u.origin === location.origin)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }))
  );
});
