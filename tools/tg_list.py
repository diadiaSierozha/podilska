"""Лише ЧИТАННЯ: групи й канали, схожі на дитячий відділ / конференцію."""
import os, sys
from dotenv import load_dotenv
from telethon.sync import TelegramClient
from telethon.tl.types import Channel
sys.stdout.reconfigure(encoding="utf-8")
TG = r"C:\Users\Адмін\Documents\Служіння\telegram"
load_dotenv(os.path.join(TG, ".env"))
KEYS = ["дит", "вдс", "діт", "дружбо", "поділ", "пк", "слідоп", "дошк", "суботн", "конфер", "пастор", "молод"]
with TelegramClient(os.path.join(TG, "ministry"), int(os.getenv("TG_API_ID")), os.getenv("TG_API_HASH")) as c:
    for d in c.iter_dialogs():
        e = d.entity
        if not isinstance(e, Channel): continue
        n = d.name.lower()
        if any(k in n for k in KEYS):
            kind = "канал" if e.broadcast else ("форум" if getattr(e, "forum", False) else "група")
            print(f"{kind}\t{d.id}\t{getattr(e,'username','') or ''}\t{d.name}")
