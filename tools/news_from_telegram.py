"""Стрічка новин сайту з ВІДКРИТОЇ сторінки каналу t.me/s/novyny_podilla (без ключів, лише читання).
Дописує нові дописи в site/data/news.json, фото кладе в site/news/img/ (щоб сайт не залежав від Telegram).
py tools/news_from_telegram.py [--pages 10]"""
import re, os, sys, json, html, urllib.request, time
CH = "novyny_podilla"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
DATA = os.path.join(ROOT, "data", "news.json")
IMG = os.path.join(ROOT, "news", "img")
os.makedirs(IMG, exist_ok=True)
PAGES = int(sys.argv[sys.argv.index("--pages") + 1]) if "--pages" in sys.argv else 10
MAX_KEEP = 300
UA = {"User-Agent": "Mozilla/5.0 (site builder)"}

def get(url, binary=False):
    r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
    return r if binary else r.decode("utf-8")

def clean(t):
    t = re.sub(r"<br\s*/?>", "\n", t)
    t = re.sub(r"<a [^>]*href=\"([^\"]+)\"[^>]*>(.*?)</a>", lambda m: m.group(2), t, flags=re.S)
    t = re.sub(r"<[^>]+>", "", t)
    return html.unescape(t).strip()

def parse(page):
    res = []
    for block in page.split('tgme_widget_message_wrap')[1:]:
        m = re.search(r'data-post="' + CH + r'/(\d+)"', block)
        if not m: continue
        pid = int(m.group(1))
        tm = re.search(r'<time datetime="([^"]+)"', block)
        tx = re.search(r'class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>', block, re.S)
        photos = re.findall(r"tgme_widget_message_photo_wrap[^\"]*\"[^>]*background-image:url\('([^']+)'\)", block)
        video = "tgme_widget_message_video" in block
        res.append({"id": pid, "date": tm.group(1) if tm else "", "text": clean(tx.group(1)) if tx else "",
                    "photos_src": photos, "video": video})
    return res

def title_of(text):
    first = text.split("\n")[0].strip()
    if len(first) > 110:
        s = re.split(r"(?<=[.!?])\s", first)
        first = s[0] if len(s[0]) <= 140 else first[:110].rsplit(" ", 1)[0] + "…"
    return first

old = json.load(open(DATA, encoding="utf-8")) if os.path.exists(DATA) else []
known = {n["id"]: n for n in old}
url = f"https://t.me/s/{CH}"
got = []
for _ in range(PAGES):
    items = parse(get(url))
    if not items: break
    got += items
    if min(i["id"] for i in items) in known and len(known) > 0 and _ > 0: break
    url = f"https://t.me/s/{CH}?before={min(i['id'] for i in items)}"
    time.sleep(1)

# альбом у Telegram = кілька дописів з одним текстом; склеюємо фото до допису з текстом
got.sort(key=lambda x: x["id"])
merged, last = [], None
for it in got:
    if not it["text"] and last and it["id"] - last["id"] <= 10 and it["date"][:16] == last["date"][:16]:
        last["photos_src"] += it["photos_src"]; continue
    merged.append(it); last = it
new = 0
for it in merged:
    if it["id"] in known or not it["text"] or len(it["text"]) < 40: continue
    imgs = []
    for k, src in enumerate(it["photos_src"][:6]):
        fn = f"{it['id']}-{k}.jpg"
        p = os.path.join(IMG, fn)
        if not os.path.exists(p):
            try: open(p, "wb").write(get(src, True))
            except Exception as e: print("фото не скачалось", it["id"], e); continue
        imgs.append("news/img/" + fn)
    known[it["id"]] = {"id": it["id"], "date": it["date"], "title": title_of(it["text"]), "text": it["text"],
                       "photos": imgs, "video": it["video"], "link": f"https://t.me/{CH}/{it['id']}"}
    new += 1
allnews = sorted(known.values(), key=lambda x: -x["id"])[:MAX_KEEP]
json.dump(allnews, open(DATA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"нових: {new}, усього: {len(allnews)}")
