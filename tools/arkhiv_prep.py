"""Розпаковує зібране з групи «Архів ПК» (dani/arkhiv/arkhiv-pk-fb.json): фото -> dani/arkhiv/foto, аркуші-перегляди -> dani/arkhiv/arkushi."""
import json, base64, os, io
from PIL import Image, ImageDraw, ImageFont
B = os.path.join(os.path.dirname(__file__), '..', 'dani', 'arkhiv')
d = json.load(open(os.path.join(B, 'arkhiv-pk-fb.json'), encoding='utf-8'))
os.makedirs(os.path.join(B, 'foto'), exist_ok=True); os.makedirs(os.path.join(B, 'arkushi'), exist_ok=True)
items = []
for i, p in enumerate(d['posts']):
    for j, b in enumerate(d['images'].get(p['key'], [])):
        fn = f"{p['key']}_{j}.jpg"
        im = Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')
        im.save(os.path.join(B, 'foto', fn), quality=90)
        items.append((f"{i}.{j}", fn))
font = ImageFont.truetype('arialbd.ttf', 22)
T, C = 300, 6
per = 30
for s in range(0, len(items), per):
    chunk = items[s:s+per]
    rows = (len(chunk)+C-1)//C
    sheet = Image.new('RGB', (C*T, rows*(T+30)), 'white')
    dr = ImageDraw.Draw(sheet)
    for k, (lab, fn) in enumerate(chunk):
        im = Image.open(os.path.join(B, 'foto', fn)); im.thumbnail((T-6, T-6))
        x, y = (k % C)*T, (k//C)*(T+30)
        sheet.paste(im, (x+3, y+30)); dr.text((x+4, y+2), lab, fill='red', font=font)
    sheet.save(os.path.join(B, 'arkushi', f'arkush-{s//per:02d}.jpg'), quality=80)
print(len(items), 'фото;', (len(items)+per-1)//per, 'аркушів')
json.dump(items, open(os.path.join(B, 'items.json'), 'w'), ensure_ascii=False)
