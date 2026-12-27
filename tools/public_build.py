"""Перед викладанням: якщо самих документів відділів немає в сховищі (їх не публікуємо без дозволу),
прибирає посилання на них у data/*.json — на сайті лишається перелік матеріалів."""
import os, json
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
for dep in ["dytiachyi"]:
    p = os.path.join(S, "data", f"{dep}.json")
    if not os.path.exists(p): continue
    d = json.load(open(p, encoding="utf-8"))
    for m in d:
        if m.get("file") and not os.path.exists(os.path.join(S, m["file"])): m["file"] = ""
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(dep, "з посиланнями:", sum(1 for m in d if m["file"]), "з", len(d))
