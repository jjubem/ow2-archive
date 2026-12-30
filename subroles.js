/* 주정뱅이팀 세부 역할군 — 분류는 이 파일에서만 고친다.
   위키 · 기록보관소 · 주정GG · 주정PS · 역할군 기준(roles.html)이 전부 여기를 읽는다. 판수·승률·비중은 각 페이지가 알아서 다시 센다.
   고치는 법: heroes에서 영웅 이름을 다른 줄로 옮기거나, name(이름)을 바꾸거나, 줄을 더하고 뺀다. 솜브라만 공격·지원 두 칸이 따로 있다. */
window.OW2_SUBROLES = (() => {
  const DATE = "2026-12-26";
  const GROUPS = [
    { role: "돌격", name: "다이브탱", en: "DIVE TANK", color: "#22d3ee", heroes: "디바 윈스턴 레킹볼 둠피스트 해저드",
      why: "기동력 진입으로 뒷라인을 직접 찌르거나 고지대를 점령해 교전을 여는 탱커군." },
    { role: "돌격", name: "브롤탱", en: "BRAWL TANK", color: "#8b5cf6", heroes: "라인하르트 라마트라 마우가 정커퀸 오리사 로드호그",
      why: "정면·근거리에서 몸으로 버티며 맞싸움·난전으로 공간을 밀고 나가는 탱커군." },
    { role: "돌격", name: "방벽탱", en: "BARRIER TANK", color: "#3b82f6", heroes: "시그마 자리야 도미나 디몬",
      why: "방벽·보호막·중거리 견제로 팀원 피해를 흡수하고 전선을 안정적으로 고정하는 탱커군." },

    { role: "공격", name: "원거리딜", tag: "멘딜", en: "HITSCAN", color: "#f97316", heroes: "캐서디 애쉬 솔져 위도우 소전 프레야 시에라 엠레 바스티온",
      why: "정면·중장거리에서 히트스캔/정확도로 지속 화력과 헤드 압박을 담당하는 딜러군." },
    { role: "공격", name: "포킹딜", en: "POKE", color: "#eab308", heroes: "파라 에코 한조 정크랫 토르비욘 시메트라 메이",
      why: "투사체·범위 공격·설치물, 그리고 메이의 <b>벽·둔화 지역 장악</b> 같은 변칙 화력으로 전선을 흔드는 딜러군." },
    { role: "공격", name: "플랭커", tag: "섭딜", en: "FLANKER", color: "#ef4444", heroes: "트레이서 겐지 리퍼 벤처 솜브라 안란 허드슨 벤데타 시온",
      why: "측면·후방 우회 기동으로 상대 뒷라인(힐러/원거리딜)을 끊어 내는 교란형 딜러군." },

    { role: "지원", name: "딜서폿", tag: "D", en: "DAMAGE SUPPORT", color: "#14b8a6", heroes: "일리아리 우양 젠야타 모이라 솜브라 브리기테",
      why: "10분당 피해가 높은 공격형 서포터. 우리 팀 D≥1 승리 공식의 핵심!" },
    { role: "지원", name: "중간힐", tag: "M", en: "MIXED HEAL", color: "#3b82f6", heroes: "아나 루시우 미즈키",
      why: "딜과 힐·유틸의 균형이 잡힌 하이브리드 서포터." },
    { role: "지원", name: "고치유", tag: "H", en: "HIGH HEAL", color: "#22c55e", heroes: "캣 키리코 바티스트 주노 독트린 라이프위버",
      why: "팀 유지력과 세이브 스킬 비중이 큰 고치유 서포터." },
    { role: "지원", name: "메르시", en: "MERCY", color: "#ec4899", heroes: "메르시",
      why: "힐비중이 혼자 멀리 떨어진 단독 극단치." }
  ];

  // ── 아래는 고칠 일 없음 ──
  const ROLES = ["돌격", "공격", "지원"], BROAD = { 돌격: "탱커", 공격: "딜러", 지원: "힐러" }, OFFICIAL = { 탱커: "돌격", 딜러: "공격", 힐러: "지원" };
  const ALIAS = { "D.Va": "디바", "D.VA": "디바", "D.Mon": "디몬", "D.MON": "디몬", "솔저: 76": "솔져", "솔저:76": "솔져", "위도우메이커": "위도우", "벤쳐": "벤처", "제트팩 캣": "캣", "딜브라": "솜브라", "공격 솜브라": "솜브라", "솜브라(공격)": "솜브라", "솜브라(지원)": "솜브라", "지원 솜브라": "솜브라" };
  const canon = h => ALIAS[h] || h;
  GROUPS.forEach(g => { g.heroes = g.heroes.split(/\s+/).filter(Boolean).map(canon); g.broad = BROAD[g.role]; });
  const list = role => GROUPS.filter(g => g.role === (OFFICIAL[role] || role));
  const label = (h, role) => h === "솜브라" ? `${OFFICIAL[role] || role} 솜브라` : h;
  // 영웅 → 세부 역할군. role(돌격/공격/지원 또는 탱커/딜러/힐러)은 솜브라처럼 두 칸인 영웅을 가를 때 쓴다. 표에 없는 영웅은 그 역할의 마지막 칸으로 보내고 콘솔에 알린다.
  const warned = new Set();
  function of(hero, role) {
    if (!role && (hero === "딜브라" || hero === "공격 솜브라")) role = "공격";
    if (!role && canon(hero) === "솜브라") role = "지원";
    const h = canon(hero), pool = role ? list(role) : GROUPS, hit = pool.find(g => g.heroes.includes(h));
    if (hit) return hit;
    if (!warned.has(hero + role)) { warned.add(hero + role); console.warn(`subroles.js에 없는 영웅: ${hero}${role ? ` (${role})` : ""}`); }
    const other = pool.filter(g => g.heroes.length > 1);
    return other[other.length - 1] || pool[pool.length - 1];
  }
  // 영웅별 판수(h) → 비중. 퍼센트 합이 100이 되게 소수부가 큰 칸부터 1씩 더한다.
  function share(h, role) {
    const gs = list(role), ns = gs.map(() => 0);
    for (const [hero, n] of Object.entries(h)) ns[gs.indexOf(of(hero, role))] += n;
    const tot = ns.reduce((a, b) => a + b, 0) || 1, ex = ns.map(n => n / tot * 100), pct = ex.map(Math.floor);
    ex.map((_, i) => i).sort((a, b) => (pct[a] - ex[a]) - (pct[b] - ex[b])).slice(0, 100 - pct.reduce((a, b) => a + b, 0)).forEach(i => pct[i]++);
    return { groups: gs.map((g, i) => ({ k: g.name, short: g.name, n: ns[i], pct: pct[i] })), rep: ns.indexOf(Math.max(...ns)) };
  }
  // 주정PS·GG 카드 자료(ps_shape3_v1.js)에 지금 분류를 입힌다
  const P = window.OW2_PS_SHAPE3;
  if (P) {
    P.subroles = Object.fromEntries(ROLES.map(r => [r, list(r).map(g => ({ k: g.name, short: g.name, color: g.color, heroes: g.heroes, disp: g.heroes.map(h => label(h, r)) }))]));
    for (const c of Object.values(P.cards)) for (const [r, d] of Object.entries(c)) for (const x of [d, d.r20]) if (x && x.sub && x.sub.h) Object.assign(x.sub, share(x.sub.h, r));
  }
  return { date: DATE, roles: ROLES, groups: GROUPS, list, of, canon, label };
})();
