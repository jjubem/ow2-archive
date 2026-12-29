#!/usr/bin/env python3
"""ps_shape3_v1.js 생성기 — 5각 '순수 모양' + 세부역할군 비중.

사용: python3 tools/build_shape3_v1.py <master_players.csv> <master_matches.csv> [출력.js]
      (master_v1_20261225. CSV는 저장소에 넣지 않음)

원래 스크립트가 저장소에 없어 기존 ps_shape3_v1.js 결과를 그대로 재현하도록 다시 만든 것.
계산: 집합 = incl_per_min=Y. 영웅별 평소 값 = 같은 역할·영웅을 한 전원(아군·상대) 기록 합 ÷ 분모 합.
      raw = 내 기록 합 ÷ Σ(평소 값 × 내 분모) − 1 (%), 데스는 부호 반전. shape = raw − 다섯 축 평균.
      분모 = 경기 시간. 처치 관여만 분모 = 그 판 상대 팀 데스 합 (시간으로 나누지 않음).
      r20 = 영웅이 확인된 판 중 최근 20판. 평소 값은 전체 판 것을 그대로 씀.
"""
import csv
import json
import sys
from collections import defaultdict

SRC = "master_v1_20261225"
MEMBERS = ["주정", "남극", "여니", "거북", "정성", "바움"]
COLORS = {"주정": "#ef5148", "남극": "#58a8f2", "여니": "#f6cb2e", "거북": "#5ec46c", "정성": "#a98bf0", "바움": "#f472b6"}
ROLES = ["돌격", "공격", "지원"]
ROLE_LIMIT = {"돌격": 20, "공격": 35, "지원": 30}
KP = "kill_part"   # 처치 관여 = 내 처치 ÷ 상대 팀 데스 합


def ax(k, col, desc, inv=False):
    return {"k": k, "col": col, "desc": desc, "inv": inv}


AXES = {
    "돌격": [ax("처치 관여", KP, "처치 비율"), ax("압박", "damage", "피해"), ax("마무리", "eliminations", "처치"),
           ax("생존", "deaths", "덜 죽음", True), ax("연계", "assists", "도움")],
    "공격": [ax("화력", "damage", "피해"), ax("처치", "eliminations", "처치"), ax("생존", "deaths", "덜 죽음", True),
           ax("도움", "assists", "도움"), ax("처치 관여", KP, "처치 비율")],
    "지원": [ax("딜지원", "damage", "피해"), ax("힐집중", "healing", "치유"), ax("마무리", "eliminations", "처치"),
           ax("생존", "deaths", "덜 죽음", True), ax("연계", "assists", "도움")],
}


def sub(k, short, color, heroes, disp=None):
    return {"k": k, "short": short, "color": color, "heroes": heroes, "disp": disp or heroes}


SUBROLES = {
    "돌격": [
        sub("전선·방벽", "전선·방벽", "#3b82f6", ["라인하르트", "시그마", "라마트라", "오리사", "자리야", "도미나", "D.Mon"]),
        sub("다이브·기동", "다이브", "#22d3ee", ["윈스턴", "디바", "둠피스트", "레킹볼", "해저드"]),
        sub("브롤·근접난전", "브롤", "#8b5cf6", ["로드호그", "마우가", "정커퀸"])],
    "공격": [
        sub("원거리·히트스캔/포킹", "원거리", "#f97316", ["캐서디", "솔져", "애쉬", "위도우메이커", "소전", "한조", "엠레", "시에라", "프레야"]),
        sub("플랭커·기습/기동", "플랭커", "#ef4444",
            ["겐지", "트레이서", "리퍼", "벤처", "안란", "벤데타", "시온", "에코", "허드슨", "솜브라"],
            ["겐지", "트레이서", "리퍼", "벤처", "안란", "벤데타", "시온", "에코", "허드슨", "공격 솜브라"]),
        sub("지역장악·포킹", "포킹", "#eab308", ["바스티온", "정크랫", "파라", "토르비욘", "시메트라", "메이"])],
    "지원": [
        sub("딜서폿(D)", "딜서폿", "#14b8a6", ["일리아리", "우양", "젠야타", "모이라", "솜브라", "브리기테"],
            ["일리아리", "우양", "젠야타", "모이라", "지원솜브라", "브리기테"]),
        sub("중간(M)", "중간", "#3b82f6", ["아나", "루시우", "미즈키"]),
        sub("고치유(H)", "고치유", "#22c55e", ["캣", "키리코", "바티스트", "주노", "독트린", "라이프위버"]),
        sub("메르시", "메르시", "#ec4899", ["메르시"])],
}
ALIAS = {"솔저: 76": "솔져", "제트팩 캣": "캣", "D.VA": "디바", "D.Va": "디바", "벤쳐": "벤처", "디몬": "D.Mon", "D.MON": "D.Mon", "위도우": "위도우메이커"}
UNKNOWN = {"?", "미확인", ""}
STATS = ["eliminations", "assists", "deaths", "damage", "healing", "mitigation"]


def read(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def order(m):
    """날짜 → 같은 날은 원장 미연결(s) 먼저, 그다음 원장(m) → 번호 순. 기존 r20 표본과 같은 순서"""
    i = m["master_id"]
    return m["date"], i[0] == "m", int(i[1:])


def load(players, matches):
    ms = {m["master_id"]: m for m in read(matches) if m["incl_per_min"] == "Y"}
    rows = []
    for p in read(players):
        if p["master_id"] not in ms:
            continue
        m = ms[p["master_id"]]
        r = {c: (float(p[c]) if p[c] != "" else None) for c in STATS}
        r.update(id=p["master_id"], side=p["side"], player=p["player"], role=p["role"],
                 hero=ALIAS.get(p["hero"], p["hero"]), order=order(m), min=float(m["duration_min"]))
        rows.append(r)
    deaths = defaultdict(list)
    for r in rows:
        deaths[r["id"], r["side"]].append(r["deaths"])
    for r in rows:
        d = deaths[r["id"], "enemy" if r["side"] == "ally" else "ally"]
        r["opp_deaths"] = sum(d) if d and None not in d else None   # 빈칸이 있으면 0으로 채우지 않고 제외
    return rows, len(ms)


def cell(r, col):
    """(기록, 분모) — 하나라도 비면 None"""
    num, den = (r["eliminations"], r["opp_deaths"]) if col == KP else (r[col], r["min"])
    return None if num is None or den is None else (num, den)


def baseline(rows):
    acc = defaultdict(lambda: [0.0, 0.0])
    for r in rows:
        if r["hero"] in UNKNOWN or r["role"] not in AXES:
            continue
        for a in AXES[r["role"]]:
            c = cell(r, a["col"])
            if c:
                s = acc[r["role"], r["hero"], a["col"]]
                s[0] += c[0]
                s[1] += c[1]
    return {k: n / d for k, (n, d) in acc.items() if d}


def r1(v):
    return round(v, 1) + 0.0


def shape(rows, role, base):
    raw = []
    for a in AXES[role]:
        got = exp = 0.0
        for r in rows:
            c = cell(r, a["col"])
            if c:
                got += c[0]
                exp += base[role, r["hero"], a["col"]] * c[1]
        v = (got / exp - 1) * 100
        raw.append(-v if a["inv"] else v)
    mean = sum(raw) / len(raw)
    return {"raw": [r1(v) for v in raw], "mean": r1(mean), "shape": [r1(v - mean) for v in raw]}


def subs(rows, role, unk):
    ns = [sum(r["hero"] in g["heroes"] for r in rows) for g in SUBROLES[role]]
    tot = len(rows)
    assert sum(ns) == tot, f"세부역할군에 없는 영웅: {role}"
    exact = [n / tot * 100 for n in ns]
    pct = [int(e) for e in exact]   # 합 100: 소수부 큰 순으로 1씩
    for i in sorted(range(len(ns)), key=lambda i: pct[i] - exact[i])[:100 - sum(pct)]:
        pct[i] += 1
    return {"total": tot, "unk": unk, "groups": [{"k": g["k"], "short": g["short"], "n": n, "pct": p}
            for g, n, p in zip(SUBROLES[role], ns, pct)], "rep": ns.index(max(ns))}


def build(rows, n_matches):
    base = baseline(rows)
    mem = [r for r in rows if r["player"] in MEMBERS]
    known = [r for r in mem if r["hero"] not in UNKNOWN]
    cards = {}
    for m in MEMBERS:
        cards[m] = {}
        for role in ROLES:
            ok = sorted((r for r in known if r["player"] == m and r["role"] == role), key=lambda r: r["order"])
            unk = sum(r["player"] == m and r["role"] == role and r["hero"] in UNKNOWN for r in mem)
            s, last = shape(ok, role, base), ok[-20:]
            t = shape(last, role, base)
            cards[m][role] = {"n": len(ok), "unk": unk, **s, "sub": subs(ok, role, unk),
                              "r20": {"n": len(last), "shape": t["shape"], "raw": t["raw"], "mean": t["mean"], "sub": subs(last, role, 0)}}
    return {
        "schema": "ow2_ps_shape3_v1", "built": "2026-12-29",
        "source": f"{SRC} · master_matches.csv incl_per_min=Y {n_matches}판 + master_players.csv",
        "sets": {"per_min": n_matches, "shape_rows": len(known), "unknown_hero_rows": sum(r["hero"] in UNKNOWN for r in rows),
                 "blank_cells_skipped": sum(cell(r, a["col"]) is None for r in rows if r["role"] in AXES for a in AXES[r["role"]])},
        "members": MEMBERS, "colors": COLORS, "roles": ROLES, "roleLimit": ROLE_LIMIT, "axes": AXES, "subroles": SUBROLES, "cards": cards}


HEAD = """/* OW2.PS 5각 3안 '순수 모양' + 세부역할군 비중 v1 — tools/build_shape3_v1.py 로 생성. 손으로 고치지 말 것.
   출처: master_matches.csv incl_per_min=Y {n}판 + master_players.csv ({src}).
   편차 = 영웅별 10분당 기대값 대비 ±% 차이 − 그 5축 평균(순수 모양 · 5축 평균 = 0) · OVR/총점/순위 없음
   처치 관여 = 내 처치 ÷ 그 판 상대 팀 데스 합. 비율이라 10분당으로 나누지 않고, 영웅별 평소 값과의 비교는 같음 */
"""

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    data = build(*load(sys.argv[1], sys.argv[2]))
    out = sys.argv[3] if len(sys.argv) > 3 else "ps_shape3_v1.js"
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(HEAD.format(n=data["sets"]["per_min"], src=SRC)
                + "window.OW2_PS_SHAPE3 = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
