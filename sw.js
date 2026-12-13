const CACHE = "immerse-v6";
const FILES = ["./", "index.html", "quran.json", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/amiri-quran.woff2", "fonts/kufi-400.woff2", "fonts/kufi-600.woff2", "sizes.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // keep downloaded recitations, drop old copies of the app
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith("audio-")).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Safari asks for audio in byte ranges, so saved files are answered piece by piece
async function fromAudioCache(req, clean) {
  const hit = await caches.match(clean || req.url);
  if (!hit) return clean ? fetch(clean, { mode: "cors" }) : fetch(req);
  const range = req.headers.get("range");
  if (!range) return hit;
  const buf = await hit.arrayBuffer();
  const len = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let start = 0, end = len - 1;
  if (m) {
    if (m[1] === "" && m[2] !== "") { start = Math.max(0, len - Number(m[2])); }
    else { start = Number(m[1] || 0); if (m[2] !== "") end = Math.min(Number(m[2]), len - 1); }
  }
  if (start >= len) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${len}` } });
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${len}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes"
    }
  });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  // saved recitations from everyayah.com are marked ?off=1 by the page
  if (u.hostname === "everyayah.com" && u.searchParams.has("off")) {
    e.respondWith(fromAudioCache(req, u.origin + u.pathname)); return;
  }
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith(".mp3")) { e.respondWith(fromAudioCache(req)); return; }
  if (u.pathname.includes("/audio/")) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      });
      return hit ? (net.catch(() => {}), hit) : net;
    })
  );
});
