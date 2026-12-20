// Keeps the journal opening offline. Your entries live in the phone's storage, not here.
const CACHE = "aero-v3";
const FILES = ["./", "index.html", "manifest.json", "sounds/manifest.json", "fonts/open-sans.woff2",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "ui/cursor.png", "ui/pointer.png", "ui/spin-ticks.webp", "ui/speaker.webp", "ui/search.webp", "ui/note.webp",
  "ui/bubbles.webp", "ui/drop.webp", "ui/doc.webp", "ui/folder.webp", "ui/speech.webp"];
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
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html"))));
});
