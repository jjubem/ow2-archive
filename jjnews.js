/* JJ.GG 경기 뉴스 자동 생성기 v0.1 (연승 주어 표시: 팀 / 맵 / 멤버 영웅) — data.js(OW2_SEED) 만으로, 선택적으로 carry_v1.js(점수판)까지 */
(function(root){
const NAME = n => n === '명상' ? '여니' : n;
const ORDER = ['주정','남극','여니','거북','정성','바움'];
function gen(SEED, CARRY){
  const A = SEED.matches.slice();            // 시간순(m1 → m894)
  const out = {};                            // id → [{type, score, h, l}]
  let ws = 0, ls = 0;                        // 팀 연승·연패
  const mapRec = {};                         // 맵 → {w,l,ws}
  const firstPick = {};                      // "멤버|영웅" → 첫 판 id
  const heroRec = {};                        // "멤버|영웅" → {w,g,ws}
  const dayRec = {};                         // 날짜 → {w,l,last}
  for (const m of A){ const d = dayRec[m.d] ||= {w:0,l:0,ids:[]}; d.ids.push(m.id); }
  const carryByKey = {};
  if (CARRY && CARRY.rows){
    // carry rows: 날짜 d + 그 날 g번째 판 → data.js id로 맞춤 (같은 날짜 순서)
    for (const r of CARRY.rows){ const k = r.d + '|' + r.g; (carryByKey[k] ||= []).push(r); }
  }
  const dayIdx = {};
  A.forEach((m, i) => {
    const H = [], win = m.w === 1;
    const di = (dayIdx[m.d] = (dayIdx[m.d] || 0) + 1);
    // 1) 팀 연승·연패
    const pws = ws, pls = ls;
    if (win){ ws++; ls = 0; } else { ls++; ws = 0; }
    if (win && ws >= 3) H.push({t:'연승', s: 50 + ws*5, h:`팀 ${ws}연승`});
    if (!win && pws >= 4) H.push({t:'연승 마감', s: 45 + pws*4, h:`팀 ${pws}연승에서 멈춤`});
    if (win && pls >= 3) H.push({t:'연패 탈출', s: 55 + pls*4, h:`팀 ${pls}연패 끊음`});
    if (!win && ls >= 4) H.push({t:'연패', s: 30 + ls*3, h:`팀 ${ls}연패`});
    // 2) 맵
    const mr = mapRec[m.m] ||= {w:0,l:0,ws:0};
    if (win && mr.w === 0 && mr.l >= 2) H.push({t:'맵 첫 승', s: 60 + mr.l*2, h:`${m.m} ${mr.l}패 끝에 첫 승`});
    win ? (mr.w++, mr.ws++) : (mr.l++, mr.ws = 0);
    if (win && mr.ws >= 4) H.push({t:'맵 연승', s: 40 + mr.ws*5, h:`${m.m} 맵 ${mr.ws}연승`});
    // 3) 멤버 × 영웅
    for (const [mem0, hero] of Object.entries(m.p || {})){
      const mem = NAME(mem0), k = mem + '|' + hero;
      const hr = heroRec[k] ||= {w:0,g:0,ws:0};
      if (!firstPick[k]){ firstPick[k] = m.id; if (i > 30) H.push({t:'첫 픽', s: win ? 42 : 20, h:`${mem} ${hero} 첫 출격${win ? ' 승리' : ''}`}); }
      hr.g++; win ? (hr.w++, hr.ws++) : (hr.ws = 0);
      if (win && hr.ws >= 5) H.push({t:'영웅 연승', s: 38 + hr.ws*3, h:`${mem} ${hero} ${hr.ws}연승째`});
      if ([50,100,150,200].includes(hr.g)) H.push({t:'영웅 판수', s: 35 + hr.g/10, h:`${mem} ${hero} ${hr.g}번째 판 (${(hr.w/hr.g*100).toFixed(1)}%)`});
    }
    // 4) 판수 기념
    const no = i + 1;
    if (no % 100 === 0 || no === 500) H.push({t:'판수 기념', s: 70, h:`주정뱅이팀 ${no}번째 판`});
    // 5) 하루 성적 (헤드라인 후보 아님 · 그 날 마지막 판에 꼬리표로)
    const dr = dayRec[m.d]; win ? dr.w++ : dr.l++;
    const dayEnd = dr.ids[dr.ids.length-1] === m.id ? `${+m.d.slice(5,7)}월 ${+m.d.slice(8)}일 ${dr.w}승 ${dr.l}패 마감` : '';
    // 6) 점수판 있으면: 최다 처치 · 1죽음 이하
    const rows = carryByKey[m.d + '|' + di];
    if (rows && rows.length && rows[0].m === m.m){
      const ours = rows.filter(r => ORDER.includes(r.p));
      ours.sort((a,b) => b.a[0] - a.a[0]);
      const top = ours[0];
      if (top && top.a[0] >= 20) H.push({t:'최다 처치', s: 45 + top.a[0], h:`${top.p} ${top.h} ${top.a[0]}처치`});
      const iron = ours.filter(r => r.a[4] <= 1 && r.a[0] >= 10)[0];
      if (iron) H.push({t:'노데스급', s: 48, h:`${iron.p} ${iron.h} ${iron.a[0]}처치 ${iron.a[4]}죽음`});
    }
    // 헤드라인 조립: 점수 순 → 같은 멤버·영웅 문구는 합치고, 맵 이름이 이미 나오면 꼬리에서 뺌
    H.sort((a,b) => b.s - a.s);
    const pick = [];
    for (const x of H){
      const key = x.h.split(' ').slice(0,2).join(' ');
      const same = pick.find(p => p.h.startsWith(key) && key.split(' ').length === 2 && !/^\d/.test(key));
      if (same){ const extra = x.h.slice(key.length).trim(); const dz = extra.match(/^\d+처치\s*(.+)$/); if (dz && /\d+처치/.test(same.h)) { if (!same.h.includes(dz[1])) same.h = same.h.replace(/(\d+처치)/, '$1 ' + dz[1]); } else if (!same.h.includes(extra)) same.h += '·' + extra; continue; }
      if (pick.length < 2) pick.push({...x});
    }
    const lead = pick.map(p => p.h).join(', ');
    const tail = lead.includes(m.m) ? (win ? '승리' : '패배') : `${m.m} ${win ? '승리' : '패배'}`;
    const main = lead ? `${lead}… ${tail}` : `${m.m} ${win ? '승리' : '패배'}`;
    const line = Object.entries(m.p||{}).map(([a,h]) => `${NAME(a)} ${h}`).join(' · ');
    out[m.id] = {id:m.id, d:m.d, map:m.m, w:m.w, score: H[0] ? H[0].s : 0, tags: pick.map(x=>x.t), h: main, l: line, day: dayEnd};
  });
  return out;
}
root.JJNEWS = {gen};
})(typeof window !== 'undefined' ? window : globalThis);
