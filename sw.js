// 인터넷이 되면 새 버전을, 안 되면(또는 2.5초 넘게 느리면) 저장해 둔 버전을 보여줍니다.
const CACHE = "sichung-quiz";
const FILES = ["./", "index.html", "manifest.webmanifest", "fonts/BlackHanSans.woff2", "fonts/IBMPlexSansKR-Bold.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const fresh = fetch(req).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const saved = await caches.match(req, { ignoreSearch: true });
    if (!saved) return fresh;
    // 글꼴과 아이콘은 바뀌지 않으므로 저장본을 바로 사용
    if (/\/(fonts|icons)\//.test(req.url)) return saved;
    const slow = new Promise((r) => setTimeout(() => r(saved), 2500));
    return Promise.race([fresh.then((r) => (r.ok ? r : saved), () => saved), slow]);
  })());
});
