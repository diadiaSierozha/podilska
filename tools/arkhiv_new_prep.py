"""Нові фото з «Медиафайлов» (new-photos.json) -> dani/arkhiv/foto/<допис>_m<fbid>.jpg + аркуші для перевірки дітей (arkushi-new/)."""
import json, os, base64, io
from PIL import Image, ImageDraw, ImageFont
A = os.path.join(os.path.dirname(__file__), '..', 'dani', 'arkhiv')
d = json.load(open(os.path.join(A, 'new-photos.json'), encoding='utf-8'))
os.makedirs(os.path.join(A, 'arkushi-new'), exist_ok=True)
items = []
for fid, v in d.items():
    post = v.get('post') or 'nopost'
    fn = f'{post}_m{fid}.jpg'
    im = Image.open(io.BytesIO(base64.b64decode(v['b64']))).convert('RGB')
    im.save(os.path.join(A, 'foto', fn), quality=90)
    items.append((f'N{len(items)}', fn, im))
font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26)
for s in range(0, len(items), 30):
    sheet = Image.new('RGB', (6 * 310, 5 * 310), 'white'); dr = ImageDraw.Draw(sheet)
    for k, (lab, fn, im) in enumerate(items[s:s + 30]):
        t = im.copy(); t.thumbnail((300, 300)); x, y = (k % 6) * 310, (k // 6) * 310
        sheet.paste(t, (x + 5, y + 5)); dr.text((x + 8, y + 8), lab, fill='red', font=font, stroke_width=2, stroke_fill='white')
    sheet.save(os.path.join(A, 'arkushi-new', f'new-{s // 30:02d}.jpg'), quality=80)
json.dump([(l, f) for l, f, _ in items], open(os.path.join(A, 'items-new.json'), 'w'), indent=0)
print(len(items), 'фото,', (len(items) + 29) // 30, 'аркушів')
