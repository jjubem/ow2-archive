#!/usr/bin/env python3
"""ps_shape3_v1.js 생성기 — '순수 모양'(공격·돌격 4각 · 지원 5각) + 세부역할군 비중.

사용: python3 tools/build_shape3_v1.py <master_players.csv> <master_matches.csv> [출력.js]
      (master_v1_20261225. CSV는 저장소에 넣지 않음)

원래 스크립트가 저장소에 없어 기존 ps_shape3_v1.js 결과를 그대로 재현하도록 다시 만든 것.
계산: 집합 = incl_per_min=Y. 모든 값은 10분당.
      O = 내 기록, E = 같은 역할·영웅을 한 전원(아군·상대)의 평소 기록(영웅별 경기 시간으로 가중).
      L = ln((O + c) ÷ (E + c)), 데스는 부호 반전. c = 그 역할 전체의 10분당 평균 (평소 기록이 적은 영웅의 % 폭주 방지).
      SD = 양 팀 전원의 한 판 단위 L의 표준편차(역할·축별). 멤버 기록이 아니라 역할 합동 고정값이라 전체·r20 눈금이 같음.
      점수 = K × L ÷ SD, shape = 점수 − 그 역할 축 평균(4축 또는 5축). raw = O ÷ E − 1 (%, 데스는 부호 반전)로 표시 참고용.
      값은 자르지 않음. 눈금(roleLimit) 자르기는 화면에서 그릴 때만.
      r20 = 영웅이 확인된 판 중 최근 20판. c·SD·평소 기록은 전체 판 것을 그대로 씀.
"""
import csv
import json
import math
import statistics
import sys
from collections import defaultdict

SRC = "master_v1_20261225"
MEMBERS = ["주정", "남극", "여니", "거북", "정성", "바움"]
COLORS = {"주정": "#ef5148", "남극": "#58a8f2", "여니": "#f6cb2e", "거북": "#5ec46c", "정성": "#a98bf0", "바움": "#f472b6"}
ROLES = ["돌격", "공격", "지원"]
K = 35   # 표시 배율: 한 판 흔들림 1 SD = 35
ROLE_LIMIT = {"돌격": 35, "공격": 35, "지원": 35}


def ax(k, col, desc, inv=False):
    return {"k": k, "col": col, "desc": desc, "inv": inv}


FOUR = [ax("화력", "damage", "피해"), ax("처치", "eliminations", "처치"),
        ax("생존", "deaths", "덜 죽음", True), ax("도움", "assists", "도움")]   # 위 → 오른쪽 → 아래 → 왼쪽
AXES = {
    "돌격": FOUR,
    "공격": FOUR,
    "지원": [ax("딜지원", "damage", "피해"), ax("힐집중", "healing", "치유"), ax("처치", "eliminations", "처치"),
           ax("생존", "deaths", "덜 죽음", True), ax("연계", "assists", "도움")],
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
    return rows, len(ms)


def cell(r, col):
    """(기록, 경기 시간) — 빈칸이면 None (0으로 채우지 않음)"""
    return None if r[col] is None else (r[col], r["min"])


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


def log_ratio(o, e, c, inv):
    v = math.log((o + c) / (e + c))
    return -v if inv else v


def scales(rows, base):
    """역할·축별 (완충 c = 역할 10분당 평균, 한 판 단위 L의 SD)"""
    out = {}
    for role, axes in AXES.items():
        for a in axes:
            col = a["col"]
            q = [r for r in rows if r["role"] == role and r["hero"] not in UNKNOWN and r[col] is not None]
            c = 10 * sum(r[col] for r in q) / sum(r["min"] for r in q)
            ls = [log_ratio(10 * r[col] / r["min"], 10 * base[role, r["hero"], col], c, a["inv"]) for r in q]
            out[role, col] = c, statistics.pstdev(ls)
    return out


def shape(rows, role, base, scale):
    raw, pts = [], []
    for a in AXES[role]:
        got = exp = mins = 0.0
        for r in rows:
            v = cell(r, a["col"])
            if v:
                got += v[0]
                exp += base[role, r["hero"], a["col"]] * v[1]
                mins += v[1]
        c, sd = scale[role, a["col"]]
        pts.append(K * log_ratio(10 * got / mins, 10 * exp / mins, c, a["inv"]) / sd)
        v = (got / exp - 1) * 100
        raw.append(-v if a["inv"] else v)
    mean = sum(pts) / len(pts)
    return {"raw": [r1(v) for v in raw], "mean": r1(mean), "shape": [r1(v - mean) for v in pts]}


def subs(rows, unk):
    """영웅별 판수만 저장. 세부역할군으로 묶는 건 subroles.js가 화면에서 한다"""
    h = defaultdict(int)
    for r in rows:
        h[r["hero"]] += 1
    return {"total": len(rows), "unk": unk, "h": dict(sorted(h.items(), key=lambda x: (-x[1], x[0])))}


def build(rows, n_matches):
    base = baseline(rows)
    scale = scales(rows, base)
    mem = [r for r in rows if r["player"] in MEMBERS]
    known = [r for r in mem if r["hero"] not in UNKNOWN]
    cards = {}
    for m in MEMBERS:
        cards[m] = {}
        for role in ROLES:
            ok = sorted((r for r in known if r["player"] == m and r["role"] == role), key=lambda r: r["order"])
            unk = sum(r["player"] == m and r["role"] == role and r["hero"] in UNKNOWN for r in mem)
            s, last = shape(ok, role, base, scale), ok[-20:]
            t = shape(last, role, base, scale)
            cards[m][role] = {"n": len(ok), "unk": unk, **s, "sub": subs(ok, unk),
                              "r20": {"n": len(last), "shape": t["shape"], "raw": t["raw"], "mean": t["mean"], "sub": subs(last, 0)}}
    return {
        "schema": "ow2_ps_shape3_v2", "built": "2026-12-30",
        "source": f"{SRC} · master_matches.csv incl_per_min=Y {n_matches}판 + master_players.csv",
        "sets": {"per_min": n_matches, "shape_rows": len(known), "unknown_hero_rows": sum(r["hero"] in UNKNOWN for r in rows),
                 "blank_cells_skipped": sum(cell(r, a["col"]) is None for r in rows if r["role"] in AXES for a in AXES[r["role"]])},
        "members": MEMBERS, "colors": COLORS, "roles": ROLES, "roleLimit": ROLE_LIMIT, "k": K,
        "scale": {role: {a["col"]: {"c": round(scale[role, a["col"]][0], 3), "sd": round(scale[role, a["col"]][1], 4)} for a in AXES[role]} for role in ROLES}, "axes": AXES, "cards": cards}


HEAD = """/* OW2.PS 3안 '순수 모양'(공격·돌격 4각 · 지원 5각) + 세부역할군 비중 v1 — tools/build_shape3_v1.py 로 생성. 손으로 고치지 말 것.
   출처: master_matches.csv incl_per_min=Y {n}판 + master_players.csv ({src}).
   shape = 35 × ln((내 10분당 + c) ÷ (영웅 평소 10분당 + c)) ÷ 한 판 SD − 그 역할 축 평균(축 평균 = 0) · raw = 영웅 평소 대비 % · OVR/총점/순위 없음 */
"""

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    data = build(*load(sys.argv[1], sys.argv[2]))
    out = sys.argv[3] if len(sys.argv) > 3 else "ps_shape3_v1.js"
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(HEAD.format(n=data["sets"]["per_min"], src=SRC)
                + "window.OW2_PS_SHAPE3 = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
