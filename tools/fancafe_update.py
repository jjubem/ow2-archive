#!/usr/bin/env python3
"""가상 팬카페 새 글 도구. 저장소 tools/ 에 두고 저장소 맨 위에서 실행한다.
  python3 tools/fancafe_update.py facts 2027-01-04      그날 경기에서 글감(기록) 뽑기
  python3 tools/fancafe_update.py recent                최근 글과 회원별 최근 말투 보기
  python3 tools/fancafe_update.py add 새글.txt          검사만 (파일 안 바뀜)
  python3 tools/fancafe_update.py add 새글.txt --save   검사 통과하면 fancafe_data.js 에 추가
"""
import json, re, sys, random, datetime as dt, collections as C
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
MEM = {'주정': '주정', '남극': '남극', '명상': '여니', '거북': '거북', '정성': '정성', '바움': '바움'}
BOARDS = ['단체/잡담', '주정', '남극', '여니', '거북', '정성', '바움', '일상/뉴스']
KST = dt.timezone(dt.timedelta(hours=9))
BAN = ['손님', '오미야게', '상자깡', '브~골', '브론즈', 'WAR', '전체 평균', '제육', '대반전', '몇 승', '빅3', '설문', '로또',
       '네이버', '공식', '가중치', '씨발', '시발', '병신', '지랄', '새끼', '좆', 'ㅂㅅ', '쇼츠', '실화냐', '팝콘각', '레전드']

def load(name):
    s = (ROOT / name).read_text(encoding='utf8')
    return json.JSONDecoder().raw_decode(s[re.search(r'=\s*\{', s).end() - 1:])[0]
def matches(): return load('data.js')['matches']
def rate(w): return f'{len(w)}판 {sum(w)}승'
def streak(w):
    n = 0
    for x in reversed(w):
        if x != w[-1]: break
        n += 1
    return n

def facts(day):
    # 기본은 5:5만 센다. 6:6은 판별 목록에만 (6:6)으로 보여 준다.
    ALL = [m for m in matches() if m['d'] == day]; A = [m for m in matches() if m['n'] == 5]
    T = [m for m in A if m['d'] == day]; B = [m for m in A if m['d'] < day]
    if not ALL: sys.exit(f'{day} 경기가 data.js에 없음')
    if not T: sys.exit(f'{day}은 6:6만 {len(ALL)}판. 카페 숫자는 5:5 기준이라 뽑을 글감 없음')
    up = [m for m in A if m['d'] <= day]; W = [m['w'] for m in T]
    print(f'# {day} 글감 (이 숫자만 사실로 쓸 것. 집계는 이날까지, 5:5만)\n그날 {rate(W)}, 순서대로 ' + ''.join('승' if w else '패' for w in W))
    if B:
        last = max(m['d'] for m in B); gap = (dt.date.fromisoformat(day) - dt.date.fromisoformat(last)).days
        print(f'직전 경기일 {last} ({gap}일 만), 그날 {rate([m["w"] for m in B if m["d"] == last])}')
    run = best = 0; cur = None
    for w in W:
        run = run + 1 if w == cur else 1; cur = w
        if run > best: best, bw = run, w
    print(f'그날 최장 {"연승" if bw else "연패"} {best}, 첫 판 {"승" if W[0] else "패"}, 막판 {"승" if W[-1] else "패"}')
    five = [m for m in up if m['n'] == 5]; print(f'5:5 누적 {rate([m["w"] for m in five])}, 시즌{T[-1]["s"]} {rate([m["w"] for m in five if m["s"] == T[-1]["s"]])}')
    print('\n## 판별')
    for i, m in enumerate(ALL, 1):
        print(f'{i}. {m["m"]} {"승" if m["w"] else "패"}{" (6:6)" if m["n"] == 6 else ""} | ' + ', '.join(f'{MEM[k]} {h}' for k, h in m['p'].items() if k in MEM))
    print('\n## 오늘 나온 멤버×영웅 (괄호는 이날까지 전체)')
    for k, nm in MEM.items():
        h = C.OrderedDict()
        for m in T:
            if k in m['p']: h.setdefault(m['p'][k], []).append(m['w'])
        for hero, w in h.items():
            old = [m['w'] for m in B if m['p'].get(k) == hero]; al = old + w; tag = []
            if not old: tag.append('처음 꺼냄')
            for c in (10, 20, 50, 100, 150, 200):
                if len(old) < c <= len(al): tag.append(f'{c}판 돌파')
            if streak(al) >= 4: tag.append(f'{streak(al)}{"연승" if al[-1] else "연패"} 중')
            if len(old) >= 5 and sum(old) / len(old) < .5 <= sum(al) / len(al): tag.append('승률 반 넘김')
            if len(old) >= 5 and sum(old) / len(old) >= .5 > sum(al) / len(al): tag.append('승률 반 밑으로')
            p = [m['d'] for m in B if m['p'].get(k) == hero]
            if p and (dt.date.fromisoformat(day) - dt.date.fromisoformat(p[-1])).days >= 60: tag.append(f'{p[-1]} 이후 처음')
            print(f'- {nm} {hero}: 오늘 {rate(w)} (전체 {rate(al)})' + (' ★ ' + ', '.join(tag) if tag else ''))
    print('\n## 맵')
    for mp in dict.fromkeys(m['m'] for m in T):
        al = [m['w'] for m in up if m['m'] == mp]; s = streak(al)
        print(f'- {mp}: 오늘 {rate([m["w"] for m in T if m["m"] == mp])} (전체 {rate(al)})' + (f' ★ {s}{"연승" if al[-1] else "연패"} 중' if s >= 3 else ''))
    try: R = [r for r in load('carry_v1.js')['rows'] if r['d'] == day and r['p'] != '상대' and not r.get('x')]
    except Exception: R = []
    if R:
        print('\n## 점수판에서 튀는 기록 (처치/피해/치유/도움/죽음)')
        for lab, i, f in (('최다 처치', 0, max), ('최다 피해', 1, max), ('최다 치유', 2, max), ('최다 도움', 3, max), ('최다 죽음', 4, max)):
            r = f(R, key=lambda r: r['a'][i]); print(f'- {lab}: {MEM.get(r["p"], r["p"] if r["p"] != "게스트" else "랜덤")} {r["h"]} {r["a"]} ({r["g"]}판 {r["m"]} {"승" if r["w"] else "패"})')
        for r in R:
            if r['a'][4] == 0: print(f'- 0데스: {MEM.get(r["p"], "랜덤" if r["p"] == "게스트" else r["p"])} {r["h"]} {r["a"]} ({r["g"]}판 {r["m"]})')
    else: print('\n(이날 carry_v1.js 점수판 자료 없음. 처치·데스 숫자는 쓰지 말 것)')

def recent(n=25):
    D = load('fancafe_data.js'); P = sorted(D['posts'], key=lambda p: p['time'])[-n:]
    for p in P:
        print(f'#{p["no"]} [{p["board"]}] {p["title"]} / {p["author"]} {p["time"]}'); print('   ' + ' | '.join(p['body'])[:160])
    c = C.defaultdict(list)
    for p in D['posts']:
        for x in p['comments']: c[x['author']].append(x)
    print('\n자주 나오는 회원의 최근 댓글')
    for a, L in sorted(c.items(), key=lambda t: -len(t[1]))[:25]:
        if a != '-': print(f'- {a} ({len(L)}): ' + ' / '.join(x['text'] for x in sorted(L, key=lambda x: x['time'])[-4:]))

def parse(path, D):
    byno = {p['no']: p for p in D['posts']}; no = max(byno) + 1; cid = max(c['id'] for p in D['posts'] for c in p['comments']) + 1
    new, adds, mem, iss, hl, src, cur, body = [], [], [], [], [], [], None, False; ref = {}
    for ln, l in enumerate(Path(path).read_text(encoding='utf8').splitlines(), 1):
        l = l.rstrip()
        try:
            if not l: continue
            if l[0] == '%': src.append((cur['title'] if cur else '', l[1:].strip()))
            elif l.startswith('!회원|'):
                _, a, d, *x = l.split('|'); mem.append(dict(nick=a, join=d, fav=next((m for m in BOARDS[1:] if m in a), ''), grade='새싹멤버' if d >= '2026-11-01' else '일반멤버'))
                if x: mem[-1]['bio'] = x[0]
                if x[1:]: mem[-1]['tags'] = x[1].split()
                if x[2:]: mem[-1]['avatar'] = x[2]
            elif l.startswith('!이슈|'): _, a, t = l.split('|'); iss.append((a, t))
            elif l.startswith('!하이라이트|'): _, a, b, t = l.split('|'); hl.append((a, b, t))
            elif l.startswith('##'): cur = byno[int(l[2:])]; body = False; adds.append(cur) if cur not in adds else 0
            elif l[0] == '#':
                h, l2 = l[1:].split('=', 1) if re.match(r'#\w+=', l) else ('', l[1:]); b, a, t, ti = l2.split('|', 3)
                cur = dict(no=no, board=b, author=a, time=t, title=ti, body=[], rec=None, hot=False, view=0, comments=[]); new.append(cur); body = True
                if h: ref[h] = no
                no += 1
            elif l == '@@': body = False
            elif body and re.fullmatch(r'추천 \d+', l): cur['rec'] = int(l[3:])
            elif body: cur['body'].append(l)
            else:
                a, t, x = l.lstrip('>').split('|', 2); t = t if len(t) > 11 else cur['time'][:4] + '-' + t
                if cur in adds and len(l.lstrip('>').split('|', 2)[1]) < 12: sys.exit(f'{ln}번째 줄: 옛날 글에 다는 댓글은 연도까지 쓸 것(2027-01-04 21:10): {l}')
                cur['comments'].append(dict(id=cid, author=a, time=t, text=x, reply=l[0] == '>', _new=1)); cid += 1
        except (ValueError, KeyError, TypeError) as e: sys.exit(f'{ln}번째 줄 형식이 틀림: {l}\n  ({e!r})')
    f = lambda t: ref[t] if t in ref else int(t)
    return new, adds, mem, [('', a, f(t)) for a, t in iss], [(a, b, f(t)) for a, b, t in hl], src

def add(path, save):
    D = load('fancafe_data.js'); old = [c['text'] for p in D['posts'] for c in p['comments']]; oldt = {p['title'] for p in D['posts']}
    new, adds, mem, iss, hl, src = parse(path, D); err, warn = [], []
    now = dt.datetime.now(KST).strftime('%Y-%m-%d %H:%M'); join = {m['nick']: m['join'] for m in D['members']}
    try: real = {r['n'] for r in load('carry_v1.js')['rows'] if r.get('n')}
    except Exception: real = set(); warn.append('carry_v1.js를 못 읽어 새 닉과 실제 닉 대조를 못 함')
    for m in mem:
        if m['nick'] in join: err.append(f'이미 있는 회원: {m["nick"]}')
        if any(m['nick'] == r or (len(r) > 2 and r in m['nick']) for r in real): err.append(f'실제 게임 닉과 겹침: {m["nick"]}')
        join[m['nick']] = m['join']
    allc = [(p, c) for p in new + adds for c in p['comments'] if c.get('_new')]
    asof = max(m['d'] for m in matches()); allp = {id(p): p for p in new + adds}.values()
    for x in new + [c for _, c in allc]:
        a, t = x['author'], x['time']; w = x.get('title') or x['text']
        if not re.fullmatch(r'\d{4}-\d\d-\d\d \d\d:\d\d', t): err.append(f'시각 형식(연-월-일 시:분): {w} / {t}'); continue
        if a not in join: err.append(f'없는 회원 {a}: {w}')
        elif t[:10] < join[a]: err.append(f'{a} 가입({join[a]}) 전에 활동: {w}')
        if t > now: err.append(f'미래 시각 {t}: {w}')
        s = w + ' ' + ' '.join(x.get('body', []))
        for b in BAN:
            if b in s: err.append(f'금지어 "{b}": {w}')
        if '~' == s.strip()[-1:]: warn.append(f'물결로 끝남: {w}')
    if new and min(p['time'] for p in new) < max(p['time'] for p in D['posts']): warn.append('이미 있는 최신 글보다 과거 시각의 새 글이 있음. 일부러 그런 게 아니면 고칠 것')
    nc = [c for p in new for c in p['comments']]
    if len(nc) >= 20:
        r = sum(c['reply'] for c in nc) / len(nc)
        if r < .3: warn.append(f'대댓글이 {r:.0%}뿐임. 서로 말을 걸게 고칠 것(40%쯤)')
        for a, k in C.Counter(a for p in new for a in {c['author'] for c in p['comments']}).items():
            if len(new) >= 5 and k > len(new) * .7: warn.append(f'출석부 느낌: {a}가 새 글 {len(new)}개 중 {k}개에 나옴')
    for p in new:
        if p['board'] not in BOARDS: err.append(f'없는 게시판 {p["board"]}: {p["title"]}')
        if p['title'] in oldt: err.append(f'전에 쓴 제목: {p["title"]}')
        if not p['body']: err.append(f'본문 없음: {p["title"]}')
    for p in new:
        for l in p['body']:
            if not l.startswith('[짤'): continue
            m = re.fullmatch(r'\[짤: (.+?) \| (.+)\]', l)
            if not m: err.append(f'짤 형식은 [짤: 주정💤 🧱 | 파일명.jpg]: {l}'); continue
            k = m[1].split()
            if len(k) > 5: err.append(f'짤 조각은 5개까지: {l}')
            for w in k:
                n = re.match(r'[가-힣]+', w)
                if n and n[0] not in BOARDS and n[0] not in D['hero']: err.append(f'짤에 쓸 수 없는 이름 {n[0]}: {l}')
    for p in allp:
        root = last = p['time']; seen = {p['author']}
        th = []
        for c in p['comments']:
            if c['time'] < (last if c['reply'] else root): err.append(f'댓글 시간 순서: {c["text"]}')
            last = c['time']
            if c['reply'] and not th: err.append(f'첫 댓글이 대댓글임: {c["text"]}')
            elif c['reply']: th[-1] += 1
            else: root = c['time']; th.append(0)
            m = re.match(r'@(\S+)', c['text'])
            if m and m[1] not in seen: err.append(f'@{m[1]} 은 이 글에 아직 없음: {c["text"]}')
            seen.add(c['author'])
        if th and max(th) > 7: err.append(f'대댓글 7개 초과: {p["title"]}')
        q = set(re.findall(r'"([^"]+)"', p['title'] + ' '.join(p['body']) + ' '.join(c['text'] for c in p['comments'])))
        if len(q) > 1 and p in new: warn.append(f'한 글에 따옴표 대사 {len(q)}개: {p["title"]}')
    short = lambda x: len(re.sub(r'[\s.?!]', '', re.sub(r'^@\S+\s*', '', x))) <= 4
    T = [c['text'] for _, c in allc]; L = [x for x in T if not short(x)]
    for x, n in C.Counter(L).items():
        if n > 1 or x in old: err.append(f'전에 쓴 댓글과 똑같음: {x}')
    for x, n in C.Counter(re.sub(r'^@\S+\s*', '', x)[:5] for x in L).items():
        if n > 2: warn.append(f'"{x}…"로 시작하는 댓글이 {n}개')
    if len(T) >= 20:
        r = sum(map(short, T)) / len(T); d = sum(bool(re.search(r'\d', x)) for x in T) / len(T)
        if not .15 <= r <= .32: warn.append(f'초단문 비율 {r:.0%} (20~25%가 목표)')
        if d > .15: warn.append(f'숫자 든 댓글 {d:.0%} (15% 이하가 목표)')
    print(f'새 글 {len(new)}, 새 댓글 {len(T)}, 새 회원 {len(mem)}\n\n[숫자 확인] 아래 줄은 facts 결과나 원본과 눈으로 맞출 것')
    for p in new:
        for s in [p['title']] + p['body'] + [c['text'] for c in p['comments']]:
            if re.search(r'\d+\s*(판|승|패|연승|연패|처치|데스|딜|힐|%|퍼|대)', s): print(f'  - {p["title"]} > {s}')
    if src: print('\n[출처 메모] 카페에는 안 올라감'); [print(f'  - {a}: {b}') for a, b in src]
    if warn: print('\n[권장 사항]'); [print('  -', w) for w in warn]
    if err: print('\n[고쳐야 함]'); [print('  -', e) for e in err]; sys.exit('\n저장 안 함')
    if not save: print('\n검사 통과. 저장하려면 --save'); return
    rnd = random.Random(str(new[0]['no'] if new else len(T)))
    for p in new:
        n = len(p['comments']); p['rec'] = p['rec'] if p['rec'] is not None else max(0, min(n, rnd.randint(-2, 5)))
        p['hot'] = p['rec'] >= 15; p['view'] = rnd.randint(9, 30) + n * rnd.randint(5, 11) + p['rec'] * rnd.randint(3, 6)
    for _, c in allc: del c['_new']
    D['posts'] += new; D['members'] += mem; D['issues'] = ([list(x) for x in iss] + D['issues'])[:8]; D['highlights'] = ([list(x) for x in hl] + D['highlights'])[:6]
    F = [m for m in matches() if m['n'] == 5]; S = max(m['s'] for m in F); f = lambda k, a, x=0: dict(k=k, n=len(a), w=sum(m['w'] for m in a), x=x)
    D['record'] = [f('전체', F, 1), f(f'시즌 {S}', [m for m in F if m['s'] == S], 1)] + [f(q[5:].replace('-', '.'), [m for m in F if m['d'] == q]) for q in sorted({m['d'] for m in F})[:-6:-1]]
    D['asof'] = asof
    (ROOT / 'fancafe_data.js').write_text(f'/* 가상 팬카페 데이터. 회원과 글은 창작이고 전적 숫자만 실제다({asof} 경기까지). */\nwindow.FANCAFE_DATA = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf8')
    print(f'\n저장함: 글 {len(D["posts"])}, 댓글 {sum(len(p["comments"]) for p in D["posts"])}, 전적 {asof}까지')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['facts'] and len(a) == 2: facts(a[1])
    elif a[:1] == ['recent']: recent()
    elif a[:1] == ['add'] and len(a) > 1: add(a[1], '--save' in a)
    else: sys.exit(__doc__)
