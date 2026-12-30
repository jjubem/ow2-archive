// 다크·일반 모드 — 모든 페이지가 같은 값을 쓴다. 고른 적이 없으면 그 페이지의 원래 색 그대로 보인다.
(function () {
  "use strict";
  const KEY = "ow2nw_theme"; // 나무위키가 쓰던 이름 그대로
  const PAGE = { // 원래 모드, 주소창 색(일반, 다크)
    "ps.html": ["dark", "#ffffff", "#0b0f19"],
    "opgg.html": ["light", "#f4f5f7", "#10151c"],
    "fancafe.html": ["light", "#2f7d43", "#0b7a3e"]
  }[location.pathname.split("/").pop()];
  if (!PAGE) return;
  const root = document.documentElement;
  const saved = () => { try { const t = localStorage.getItem(KEY); return t === "dark" || t === "light" ? t : null; } catch (e) { return null; } };
  function apply(t) {
    root.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = PAGE[t === "dark" ? 2 : 1];
    document.querySelectorAll("[data-theme-btn]").forEach((b) => {
      b.textContent = t === "dark" ? "☀️" : "🌙";
      b.title = t === "dark" ? "일반모드로" : "다크모드로";
      b.setAttribute("aria-label", b.title + " 바꾸기");
    });
  }
  const sync = () => apply(saved() || PAGE[0]);
  sync(); // 화면이 그려지기 전에 먼저
  document.addEventListener("DOMContentLoaded", sync);
  addEventListener("pageshow", sync); // 뒤로 가기로 돌아왔을 때
  addEventListener("storage", (e) => { if (e.key === KEY || e.key === null) sync(); }); // 다른 탭에서 바꿨을 때
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-theme-btn]")) return;
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    apply(t);
    try { localStorage.setItem(KEY, t); } catch (err) { /* 저장이 막혀 있으면 이 화면에서만 */ }
  });
})();

// 주정뱅이팀 웹앱 — 홈 화면에 설치해서 열었을 때만 동작한다. 일반 브라우저 화면은 그대로다.
(function () {
  "use strict";
  const isApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (!isApp) return;

  const root = document.documentElement;
  root.classList.add("jj-app");

  const PAGES = [
    ["ps.html", "주정PS", '<path d="M5 20V11M12 20V4M19 20v-6"/>'],
    ["opgg.html", "주정GG", '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.7-6 7.5-6s6.7 2 7.5 6"/>'],
    ["archive.html", "기록보관소", '<path d="M3.5 4.5h17v4h-17zM5 8.5v11h14v-11M10 12.5h4"/>'],
    ["namuwiki.html", "나무위키", '<path d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"/>'],
    ["fancafe.html", "팬카페", '<path d="M4 5h16v11H9l-5 4z"/>']
  ];
  const here = location.pathname.split("/").pop();

  const css = document.createElement("style");
  css.textContent = `
    html.jj-app { --jjNav: 56px; }
    html.jj-app .sitenav, html.jj-app .topnav, html.jj-app details.aff { display: none; }
    html.jj-app body { padding-bottom: calc(var(--psAnchorH, 0px) + 28px + var(--jjNav) + env(safe-area-inset-bottom)) !important; }
    html.jj-app .psad-anchor { bottom: calc(var(--jjNav) + env(safe-area-inset-bottom)); }
    html.jj-app .toast, html.jj-app #toast { bottom: calc(var(--psAnchorH, 0px) + 20px + var(--jjNav) + env(safe-area-inset-bottom)); }
    html.jj-app #toTop { bottom: calc(16px + var(--jjNav) + env(safe-area-inset-bottom)); }
    .jj-nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 95; display: flex; justify-content: center;
      height: calc(var(--jjNav) + env(safe-area-inset-bottom)); box-sizing: border-box; padding-bottom: env(safe-area-inset-bottom);
      background: var(--surface, #141a24); border-top: 1px solid var(--border, var(--line, #8884)); view-transition-name: jj-nav; }
    .jj-nav a { flex: 1 1 0; max-width: 180px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      color: var(--muted, #8b9bb4); font-size: 11.5px; font-weight: 700; line-height: 1.2; letter-spacing: -0.2px; text-decoration: none; white-space: nowrap;
      -webkit-tap-highlight-color: transparent; }
    .jj-nav a[aria-current] { color: var(--text, #f0f4f8); font-weight: 800; }
    .jj-nav a:active { opacity: .6; }
    .jj-nav a:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
    .jj-nav svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .jj-nav a[aria-current] svg { stroke-width: 2.5; }
    .jj-bar { position: fixed; z-index: 96; left: 12px; right: 12px; bottom: calc(var(--psAnchorH, 0px) + var(--jjNav) + 10px + env(safe-area-inset-bottom));
      max-width: 480px; margin: 0 auto; display: flex; align-items: center; gap: 10px; padding: 8px 8px 8px 14px; border-radius: 12px;
      background: #17324d; color: #fff; font-size: 13px; font-weight: 700; line-height: 1.4; word-break: keep-all; box-shadow: 0 6px 20px rgba(0,0,0,.35); }
    .jj-bar span { flex: 1; }
    .jj-bar button { flex: none; min-height: 40px; padding: 0 14px; border: 0; border-radius: 8px; background: #fff; color: #17324d; font: inherit; font-weight: 800; cursor: pointer; }
    @media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }`;
  document.head.appendChild(css);

  function showBar(text, button) {
    const old = document.querySelector(".jj-bar");
    if (old) old.remove();
    const bar = document.createElement("div");
    bar.className = "jj-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = "<span></span><button type=\"button\"></button>";
    bar.firstChild.textContent = text;
    bar.lastChild.textContent = button;
    bar.lastChild.onclick = () => location.reload();
    document.body.appendChild(bar);
  }

  function addNav() {
    const nav = document.createElement("nav");
    nav.className = "jj-nav";
    nav.setAttribute("aria-label", "페이지 이동");
    nav.innerHTML = PAGES.map(([href, name, icon]) =>
      `<a href="${href}"${href === here ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${name}</a>`).join("");
    nav.addEventListener("click", (e) => {
      const a = e.target.closest("a[aria-current]");
      if (a && !location.hash) { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
    });
    document.body.appendChild(nav);
  }

  // 앱을 켜 둔 사이 새 파일이 올라왔는지 확인. 쓰던 내용이 날아가지 않게 자동 새로고침 대신 알려만 준다.
  // GitHub Pages는 같은 배포라도 서버마다 etag가 다르다. 그래서 etag는 1차 거름망으로만 쓰고, 다르면 내용까지 비교한다.
  let files = [], base = null, last = 0;
  const seen = new Set(); // 지금 화면과 내용이 같다고 확인된 etag 묶음
  const each = async (opt, read) => (await Promise.all(files.map(async (u) => {
    const r = await fetch(u, opt);
    if (!r.ok) throw new Error(r.status);
    return read(r);
  }))).join("|");
  const stamp = () => each({ method: "HEAD", cache: "no-store" }, (r) => r.headers.get("etag") || r.headers.get("last-modified") || "");
  const content = (cache) => each({ cache, headers: { "x-jj-check": "1" } }, async (r) =>
    [...new Uint8Array(await crypto.subtle.digest("SHA-256", await r.arrayBuffer()))].join(","));
  async function checkNew() {
    if (document.visibilityState !== "visible" || Date.now() - last < 30000) return;
    last = Date.now();
    try {
      if (base === null) base = await content("force-cache");
      const now = await stamp();
      if (seen.has(now)) return;
      if (await content("no-cache") === base) seen.add(now);
      else showBar("새 버전이 올라왔어", "새로고침");
    } catch (e) { /* 연결이 안 되면 다음에 다시 확인 */ }
  }

  async function askSaved() {
    const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (!sw) return;
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => { if (e.data) showBar("연결이 안 돼서 저장된 기록을 보여주는 중", "다시 시도"); };
    sw.postMessage("used-saved?", [ch.port2]);
  }

  document.addEventListener("DOMContentLoaded", () => { addNav(); askSaved(); });
  addEventListener("load", () => {
    if (navigator.serviceWorker) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
    askSaved();
    files = [location.pathname, ...[...document.scripts].map((s) => s.src).filter((s) => s.startsWith(location.origin))];
    checkNew();
    document.addEventListener("visibilitychange", checkNew);
    setInterval(checkNew, 600000);
  });
})();
