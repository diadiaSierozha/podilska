"""Збирає копію сайту для артефакту claude.ai у build/artifact (без самих документів — артефакт має межу 256 файлів)."""
import os, shutil, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
S, B = os.path.join(R, "site"), os.path.join(R, "build", "artifact")
shutil.rmtree(B, ignore_errors=True)
shutil.copytree(S, B, ignore=shutil.ignore_patterns("files"))
p = os.path.join(B, "data", "dytiachyi.json")
if os.path.exists(p):
    d = json.load(open(p, encoding="utf-8"))
    for m in d: m["file"] = ""
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
n = sum(len(f) for _, _, f in os.walk(B)); print("файлів:", n)
# в артефакті лишаємо лише перше фото кожної новини (менше файлів для публікації)
p = os.path.join(B, "data", "news.json")
d = json.load(open(p, encoding="utf-8")); keep = set()
for n in d:
    n["photos"] = n["photos"][:1]; keep.update(n["photos"])
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
for f in os.listdir(os.path.join(B, "news", "img")):
    if "news/img/" + f not in keep: os.remove(os.path.join(B, "news", "img", f))
print("фото лишилось:", len(keep))
