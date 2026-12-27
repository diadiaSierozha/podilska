"""Лише ЧИТАННЯ: качає документи (pdf/doc/docx/ppt/pptx/rtf до 15 МБ) з групи «ВДС Поділля»
в site/viddily/dytiachyi/files/ і пише site/data/dytiachyi.json (теми -> матеріали).
Фото й відео НЕ качаються (на них можуть бути діти). Тему «Фото, відео подій» пропускаємо.
Телефони й e-mail з підписів вирізаються."""
import os, sys, re, json
from dotenv import load_dotenv
from telethon.sync import TelegramClient
sys.stdout.reconfigure(encoding="utf-8")
TG = r"C:\Users\Адмін\Documents\Служіння\telegram"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CHAT = -1002757861659
SKIP_TOPICS = {"Фото, відео подій"}
EXT = ("pdf", "docx", "doc", "pptx", "ppt", "rtf")
MAXB = 15_000_000
FILES = os.path.join(ROOT, "site", "viddily", "dytiachyi", "files")
os.makedirs(FILES, exist_ok=True)
inv = json.load(open(os.path.join(ROOT, "dani", f"inventar-{CHAT}.json"), encoding="utf-8"))
T = inv["topics"]; T.setdefault("1", "Оголошення")
PHONE = re.compile(r"(\+?3?8?[\s(-]*0\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2})|[\w.+-]+@[\w-]+\.[\w.]+")
def scrub(t):
    t = PHONE.sub("…", t or "")
    t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t); t = re.sub(r"https?://\S+", "", t)
    t = t.replace("**", "").replace("__", "")
    return re.sub(r"\s+", " ", t).strip(" -")
want = {i["id"]: i for i in inv["items"] if i["kind"] == "документ" and T.get(str(i["topic"])) not in SKIP_TOPICS
        and (i["file"] or "").rsplit(".", 1)[-1].lower() in EXT and (i["size"] or 0) <= MAXB}
load_dotenv(os.path.join(TG, ".env"))
out = []
with TelegramClient(os.path.join(TG, "ministry"), int(os.getenv("TG_API_ID")), os.getenv("TG_API_HASH")) as c:
    ids = sorted(want)
    for k in range(0, len(ids), 100):
        for m in c.get_messages(CHAT, ids=ids[k:k+100]):
            if not m or not m.document: continue
            i = want[m.id]; ext = i["file"].rsplit(".", 1)[-1].lower()
            fn = f"{m.id}.{ext}"; p = os.path.join(FILES, fn)
            if not os.path.exists(p) or os.path.getsize(p) != m.document.size:
                c.download_media(m, file=p)
            out.append({"id": m.id, "topic": T.get(str(i["topic"]), "Інше"), "title": i["file"].rsplit(".", 1)[0].replace("_", " "),
                        "ext": ext, "size": m.document.size, "date": i["date"], "note": scrub(m.text)[:400],
                        "file": f"viddily/dytiachyi/files/{fn}"})
            print(len(out), fn, flush=True)
json.dump(out, open(os.path.join(ROOT, "site", "data", "dytiachyi.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("готово", len(out))
