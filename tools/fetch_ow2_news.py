#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""블리자드 공식 오버워치 패치노트·뉴스에서 최신 소식 3건을 긁어 ow2_news.json으로 저장.

- 출처(둘 다 blizzard.com 공식 한국어 페이지):
    https://overwatch.blizzard.com/ko-kr/news/
    https://overwatch.blizzard.com/ko-kr/news/patch-notes/
- 넥슨 이벤트 등 다른 사이트는 다루지 않는다.
- 표준 라이브러리(urllib.request, re, json, html)만 사용한다.
- 페이지에서 실제로 못 찾은 링크·날짜는 지어내지 않는다(없으면 필드 생략).
- 두 페이지 모두 실패하면 기존 ow2_news.json을 건드리지 않고 종료코드 1로 끝난다.

실행: python3 tools/fetch_ow2_news.py
"""
import json
import re
import urllib.request
from html import unescape

BASE = "https://overwatch.blizzard.com"
NEWS_URL = BASE + "/ko-kr/news/"
PATCH_URL = BASE + "/ko-kr/news/patch-notes/"
# 이 스크립트는 <repo>/tools/ 안에 있다고 가정 → 저장 위치는 <repo>/ow2_news.json
_HERE = __file__.replace("\\", "/").rsplit("/", 1)[0]
OUT_PATH = _HERE.rsplit("/", 1)[0] + "/ow2_news.json" if "/" in _HERE else "ow2_news.json"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0 Safari/537.36")
MAX_PER_SOURCE = 2   # 출처당 최대 2건
MAX_ITEMS = 3        # 합쳐서 최대 3건


def fetch(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept-Language": "ko-KR,ko;q=0.9",
        "Accept": "text/html,application/xhtml+xml",
    })
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", "replace")


def clean(s):
    """태그 제거 + 엔티티 복원 + 공백 정리."""
    return " ".join(unescape(re.sub(r"<[^>]+>", " ", s)).split())


_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def kst_date(iso):
    """'2026-12-07T19:10:00.000Z' → KST(UTC+9) 기준 'YYYY-MM-DD'. datetime 미사용."""
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})", iso or "")
    if not m:
        return ""
    y, mo, d, h, _mi = map(int, m.groups())
    h += 9
    if h >= 24:
        h -= 24
        d += 1
        leap = y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)
        dim = 29 if (mo == 2 and leap) else _DAYS[mo - 1]
        if d > dim:
            d = 1
            mo += 1
            if mo > 12:
                mo = 1
                y += 1
    return "%04d-%02d-%02d" % (y, mo, d)


def parse_patch(page):
    """패치노트 페이지: <div class="anchor" id="patch-YYYY-MM-DD"> + 날짜 + h3 제목."""
    out = []
    pat = re.compile(
        r'<div class="anchor" id="(patch-\d{4}-\d{2}-\d{2})"></div>\s*'
        r'<div class="PatchNotes-labels">\s*'
        r'<div class="PatchNotes-date">([^<]*)</div>\s*</div>\s*'
        r'<h3 class="PatchNotes-patchTitle">(.*?)</h3>', re.S)
    for m in pat.finditer(page):
        anchor, date_txt, title = m.group(1), clean(m.group(2)), clean(m.group(3))
        dm = re.search(r"(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일", date_txt)
        if not title:
            continue
        item = {"kind": "패치노트", "title": title}
        if dm:
            item["date"] = "%s-%02d-%02d" % (dm.group(1), int(dm.group(2)), int(dm.group(3)))
        item["url"] = PATCH_URL + "#" + anchor
        out.append(item)
    return out


def parse_news(page):
    """새소식 페이지: <a href="/news/..."> 안의 h3 제목 + blz-timestamp."""
    out = []
    pat = re.compile(r'<a\b[^>]*href="(/news/[^"]+)"[^>]*>(.*?)</a>', re.S)
    for m in pat.finditer(page):
        href, inner = m.group(1), m.group(2)
        tm = re.search(r"<h[1-6]\b[^>]*>(.*?)</h[1-6]>", inner, re.S)
        if not tm:
            continue
        title = clean(tm.group(1))
        if not title:
            continue
        item = {"kind": "공식 뉴스", "title": title}
        sm = re.search(r'<blz-timestamp[^>]*timestamp="([^"]+)"', inner)
        if sm:
            d = kst_date(sm.group(1))
            if d:
                item["date"] = d
        url = BASE + "/ko-kr" + href
        if not url.endswith("/") and "?" not in url:
            url += "/"
        item["url"] = url
        out.append(item)
    return out


def load_existing_summaries():
    """기존 ow2_news.json의 항목별 summary를 URL 기준으로 보존한다(없거나 실패하면 빈 dict)."""
    try:
        with open(OUT_PATH, encoding="utf-8") as f:
            data = json.load(f)
    except Exception:
        return {}
    out = {}
    for it in data.get("items", []) if isinstance(data, dict) else []:
        if not isinstance(it, dict):
            continue
        url, summary = it.get("url"), it.get("summary")
        if isinstance(url, str) and url and isinstance(summary, str) and summary.strip():
            out[url] = summary.strip()
    return out


def dedupe(items):
    seen, out = set(), []
    for it in items:
        key = (it.get("title", ""), it.get("url", ""))
        if key in seen:
            continue
        seen.add(key)
        out.append(it)
    return out


def main():
    patch, news = [], []
    ok = 0
    try:
        patch = parse_patch(fetch(PATCH_URL))
        ok += 1
        print("패치노트 페이지: %d건 파싱" % len(patch))
    except Exception as e:  # 네트워크/파싱 실패해도 다른 출처는 계속
        print("패치노트 페이지 실패:", e)
    try:
        news = parse_news(fetch(NEWS_URL))
        ok += 1
        print("새소식 페이지: %d건 파싱" % len(news))
    except Exception as e:
        print("새소식 페이지 실패:", e)
    if not ok:
        print("둘 다 실패 — 기존 ow2_news.json 유지, 종료")
        raise SystemExit(1)

    # 날짜 최신순(날짜 없는 항목은 뒤로). 같은 날짜면 페이지 순서 유지.
    key = lambda it: it.get("date", "")
    patch = sorted(dedupe(patch), key=key, reverse=True)[:MAX_PER_SOURCE]
    news = sorted(dedupe(news), key=key, reverse=True)[:MAX_PER_SOURCE]
    items = sorted(patch + news, key=key, reverse=True)[:MAX_ITEMS]

    prev_summaries = load_existing_summaries()
    for it in items:
        s = prev_summaries.get(it.get("url", ""))
        if s:
            it["summary"] = s

    data = {
        "source": [NEWS_URL, PATCH_URL],
        "items": items,
    }
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("저장:", OUT_PATH, "(%d건)" % len(items))
    for it in items:
        print(" -", it.get("date", "날짜없음"), "|", it["kind"], "|", it["title"], "|", it["url"])


if __name__ == "__main__":
    main()
