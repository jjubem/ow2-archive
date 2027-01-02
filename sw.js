// 주정뱅이팀 웹앱 서비스 워커
// 원칙: 항상 서버 최신본이 먼저. 저장본은 연결이 안 될 때만 쓰고, 썼다는 사실을 페이지에 알린다.
// 그래서 data.js가 바뀌어도 이 파일의 버전을 올릴 필요가 없다.
const CACHE = "jj-app-v1";
const SLOW_MS = 8000;        // 이만큼 기다려도 답이 없으면 저장본
const SLOW_AGAIN_MS = 1000;  // 이미 저장본을 쓴 화면은 나머지 파일도 오래 기다리지 않음
const CORE = [
  "opgg.html", "ps.html", "archive.html", "namuwiki.html", "roles.html", "app.js", "manifest.webmanifest",
  "fancafe.html", "fancafe_data.js", "jjstock.html", "jjgi.html", "jjnav.js", "jjnews.js",
  "data.js", "carry_v1.js", "deep_v3.js", "ps_cards_v4.js", "ps_shape3_v1.js", "subroles.js", "saber.js", "stats20.js",
  "img/players/jujeong.webp", "img/players/namgeuk.webp", "img/players/yeoni.webp",
  "img/players/geobuk.webp", "img/players/jeongseong.webp", "img/players/baum.webp"
];
const usedSaved = new Set(); // 저장본을 받은 화면(client id)

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) =>
    Promise.allSettled(CORE.map((u) => c.add(new Request(u, { cache: "no-cache" }))))));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("jj-app-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (!req.url.startsWith(self.registration.scope)) return;
  if (req.headers.has("x-jj-check")) return; // app.js의 새 버전 확인은 저장본을 거치지 않는다

  // no-cache = 브라우저에 남은 파일도 매번 서버에 최신인지 확인
  const network = fetch(new Request(req, { cache: "no-cache" }));
  e.waitUntil(network.then(async (res) => {
    if (!res.ok || res.status !== 200) return;
    const copy = res.clone();
    await (await caches.open(CACHE)).put(req, copy);
  }).catch(() => {}));

  e.respondWith((async () => {
    let timer;
    const slow = new Promise((r) => { timer = setTimeout(r, usedSaved.has(e.clientId) ? SLOW_AGAIN_MS : SLOW_MS, null); });
    const res = await Promise.race([network.catch(() => null), slow]);
    clearTimeout(timer);
    if (res) return res;
    const saved = await caches.match(req, { cacheName: CACHE, ignoreSearch: true });
    if (!saved) return network;
    usedSaved.add(e.resultingClientId || e.clientId);
    return saved;
  })());
});

self.addEventListener("message", (e) => {
  if (e.data === "used-saved?" && e.ports[0]) e.ports[0].postMessage(usedSaved.has(e.source && e.source.id));
});
