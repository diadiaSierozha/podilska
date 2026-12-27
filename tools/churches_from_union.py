"""Громади Подільської конференції з відкритої сторінки adventist.ua/churches/ -> site/data/churches.json.
py tools/churches_from_union.py [файл.html]   (без файла — качає сторінку заново)"""
import sys, re, json, html, os, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = sys.argv[1] if len(sys.argv) > 1 else None
if src:
    page = open(src, encoding="utf-8").read()
else:
    req = urllib.request.Request("https://adventist.ua/churches/", headers={"User-Agent": "Mozilla/5.0"})
    page = urllib.request.urlopen(req, timeout=60).read().decode("utf-8")
out = []
for m in re.finditer(r'<article class="adv-ch"(.*?)</article>', page, re.S):
    a, body = m.group(1), m.group(0)
    if "Подільська конференція" not in body: continue
    g = lambda k: (re.search(k + r'="([^"]*)"', a) or [None, ""])[1]
    t = lambda c: html.unescape(re.sub("<[^>]+>", "", (re.search(r'class="' + c + r'"[^>]*>(.*?)</', body, re.S) or [None, ""])[1])).strip()
    name = t("adv-ch__name"); addr = t("adv-ch__addr"); past = t("adv-ch__past").replace("Пастор:", "").strip()
    loc = re.match(r"^(м\.|с\.|смт|сел\.|с-ще)?\s*([^,]+)", addr)
    grp = bool(re.search(r"груп", name, re.I))
    name = re.sub(r"[-\s]*група(\s*група)?\s*$", "", name, flags=re.I).strip(" -")
    out.append({"id": int(g("data-id")), "name": name, "group": grp, "oblast": g("data-g"), "addr": addr,
                "place": (loc.group(0).strip() if loc else name), "pastor": past,
                "lat": float(g("data-lat") or 0), "lng": float(g("data-lng") or 0)})
out.sort(key=lambda x: (x["oblast"], x["name"]))
json.dump(out, open(os.path.join(ROOT, "site", "data", "churches.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
print(len(out), Counter(x["oblast"] for x in out), "без координат:", sum(1 for x in out if not x["lat"]))
