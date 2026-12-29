"""Зводить дописи групи «Архів ПК»: стрічка + дочитані окремо -> dani/arkhiv/posts.json (чисті підписи, дати)."""
import json, re, os
B = os.path.join(os.path.dirname(__file__), '..', 'dani', 'arkhiv')
d = json.load(open(os.path.join(B, 'arkhiv-pk-fb.json'), encoding='utf-8'))
extra = {}
for line in open(os.path.join(B, 'dochytano.jsonl'), encoding='utf-8'):
    if line.strip():
        r = json.loads(line); extra[r[0]] = r
MON = {'январь':1,'февраль':2,'март':3,'апрель':4,'май':5,'июнь':6,'июль':7,'август':8,'сентябрь':9,'октябрь':10,'ноябрь':11,'декабрь':12}
def pdate(s):
    m = re.search(r'(\d+)\s+(\S+)\s+(\d{4})', s or '')
    if not m or m.group(2) not in MON: return ''
    return f"{m.group(3)}-{MON[m.group(2)]:02d}-{int(m.group(1)):02d}"
SKIP = re.compile(r'^(\d+\s+\S+(\s+\d{4}\s*г\.)?(\s+в\s+\d+:\d+)?|·|\s*)$')
def clean(c):
    lines = [l.strip() for l in (c or '').split('\n')]
    while lines and SKIP.match(lines[0]): lines.pop(0)
    t = '\n'.join(lines).strip()
    t = re.sub(r'\.\.\.\s*Ещё$|…\s*Ещё$|\s*Ещё$', '…', t)
    t = re.sub(r'\s*—\s*с\s+.*$', '', t, flags=re.S)  # позначки людей Facebook
    t = re.sub(r'https?://\S+', '', t)
    t = re.sub(r'^(Опишіть подію…?|Опишіть подію)\s*', '', t)
    t = re.sub(r'\n?YOUTUBE\.COM\n?', '\n', t)
    t = re.sub(r'[ \t]+', ' ', t); t = re.sub(r'\n{2,}', '\n', t)
    return t.strip()
posts = []
for p in d['posts']:
    k = p['key']; e = extra.get(k)
    author = (e[1] if e else p['author']) or ''
    author = re.split(r'\s+(с|сейчас|обновил|создал|изменил)\s', author)[0].strip()
    date = e[2] if e and e[2] else p['date']
    cap = clean(e[3]) if e else clean(p['cap'])
    cut = bool(e and len(e) > 4 and e[4] == 'cut')
    if p['author'] and ('обновил описание' in p['author'] or 'изменил название' in p['author'] or 'создал группу' in p['author']): continue
    posts.append({'id': k, 'author': author, 'date': pdate(date), 'admin': author == 'Олександр Зайцев',
                  'cap': cap, 'cut': cut, 'nimg': len(d['images'].get(k, [])), 'more': p.get('more') or ''})
seen = {p['id'] for p in posts}
for k, e in extra.items():
    if k not in seen and len(e) > 4 and e[4] == 'new':
        posts.insert(0, {'id': k, 'author': e[1], 'date': pdate(e[2]), 'admin': e[1] == 'Олександр Зайцев', 'cap': clean(e[3]), 'cut': False, 'nimg': 0, 'more': ''})
# повні тексти довгих дописів
ft = os.path.join(B, 'full-texts.json')
if os.path.exists(ft):
    full = json.load(open(ft, encoding='utf-8'))
    for p in posts:
        t = full.get('t_' + p['id'])
        if t: p['cap'] = clean(t); p['cut'] = False
json.dump(posts, open(os.path.join(B, 'posts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(posts), 'дописів;', sum(1 for p in posts if not p['date']), 'без дати;', sum(1 for p in posts if not p['cap']), 'без підпису;', sum(1 for p in posts if not p['nimg']), 'без фото')
