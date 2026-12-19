const CACHE = "ridge-field-manual-ghp-v1";
const BASE = new URL("./", self.location.href).pathname;
const FILES = ["./", "./app.js", "./compass.svg", "./family.js", "./guide.js", "./icon-192.png", "./icon-512.png", "./icons.js", "./index.html", "./knots.js", "./local.json", "./manifest.webmanifest", "./manual.css", "./math.js", "./ridge.js", "./sources.js", "./storage.js", "./tools.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(p => new Request(new URL(p, self.location.href), { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  e.respondWith(caches.match(e.request).then(hit => hit || (e.request.mode === "navigate" ? caches.match(new URL("./index.html", self.location.href)) : null) || fetch(e.request)));
});
