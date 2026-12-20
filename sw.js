// Keeps the journal opening offline. Your entries live in the phone's storage, not here.
const CACHE = "grimoire-v3";
const FILES = ["./", "index.html", "manifest.json", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "crystals/selenite.webp", "crystals/tigers-eye.webp", "crystals/citrine.webp", "crystals/aquamarine.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const same = url.origin === location.origin;
  // Always ask GitHub for the newest copy (skipping the phone's 10-minute browser cache); use the saved copy only when offline.
  const req = same ? new Request(e.request, {cache: "no-cache"}) : e.request;
  e.respondWith(fetch(req).then(r => {
    if (r.ok && same) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
