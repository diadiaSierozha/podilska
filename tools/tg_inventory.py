"""Лише ЧИТАННЯ: опис вмісту груп (теми форуму, кількість файлів за типами). Нічого не качає.
py tg_inventory.py <chat_id> [<chat_id>...]  -> dani/inventar-<id>.json"""
import os, sys, json, collections
from dotenv import load_dotenv
from telethon.sync import TelegramClient
from telethon.tl.functions.messages import GetForumTopicsRequest
sys.stdout.reconfigure(encoding="utf-8")
TG = r"C:\Users\Адмін\Documents\Служіння\telegram"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dani")
load_dotenv(os.path.join(TG, ".env"))

def kind(m):
    if m.photo: return "фото"
    if m.video or (m.document and (m.document.mime_type or "").startswith("video")): return "відео"
    if m.document:
        mt = m.document.mime_type or ""
        if mt.startswith("audio") or m.voice: return "аудіо"
        return "документ"
    if m.text and ("http://" in m.text or "https://" in m.text): return "посилання"
    if m.text: return "текст"
    return "інше"

with TelegramClient(os.path.join(TG, "ministry"), int(os.getenv("TG_API_ID")), os.getenv("TG_API_HASH")) as c:
    for cid in sys.argv[1:]:
        ent = c.get_entity(int(cid))
        topics = {}
        if getattr(ent, "forum", False):
            r = c(GetForumTopicsRequest(peer=ent, offset_date=None, offset_id=0, offset_topic=0, limit=100))
            topics = {t.id: t.title for t in r.topics if hasattr(t, "title")}
        stat = collections.defaultdict(collections.Counter)
        items = []
        for m in c.iter_messages(ent, limit=None):
            if m.action: continue
            tid = 1
            if m.reply_to and getattr(m.reply_to, "forum_topic", False):
                tid = m.reply_to.reply_to_top_id or m.reply_to.reply_to_msg_id
            k = kind(m)
            stat[tid][k] += 1
            fname = None
            if m.document:
                for a in m.document.attributes:
                    if hasattr(a, "file_name"): fname = a.file_name
            items.append({"id": m.id, "date": m.date.strftime("%Y-%m-%d"), "topic": tid,
                          "kind": k, "file": fname, "size": m.document.size if m.document else None,
                          "text": (m.text or "")[:300], "grouped": m.grouped_id})
        res = {"chat": ent.title, "id": cid, "topics": {str(k): v for k, v in topics.items()},
               "stat": {str(t): dict(v) for t, v in stat.items()}, "items": items}
        json.dump(res, open(os.path.join(OUT, f"inventar-{cid}.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("==", ent.title, len(items), "повідомлень")
        for t, v in sorted(stat.items(), key=lambda x: -sum(x[1].values())):
            print(f"  [{t}] {topics.get(t, 'General' if t==1 else '?')}: {dict(v)}")
