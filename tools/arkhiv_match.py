"""Звіряє мініатюри вкладки «Медиафайлы» (fbid) з уже зібраними фото з дописів: dani/arkhiv/match.json."""
import json, os, base64, io
import numpy as np
from PIL import Image
A = os.path.join(os.path.dirname(__file__), '..', 'dani', 'arkhiv')
def h(im):
    g = np.asarray(im.convert('L').resize((16, 16), Image.LANCZOS), dtype=float)
    return (g > g.mean()).flatten()
def ar(im): return im.width / im.height
M = json.load(open(os.path.join(A, 'media-thumbs.json'), encoding='utf-8'))
mine = {}
for fn in os.listdir(os.path.join(A, 'foto')):
    im = Image.open(os.path.join(A, 'foto', fn)); mine[fn] = (h(im), ar(im))
names = list(mine); H = np.array([mine[n][0] for n in names])
res = {}; used = {}
for fid in M['order']:
    im = Image.open(io.BytesIO(base64.b64decode(M['thumbs'][fid])))
    d = (H != h(im)).sum(1); j = int(d.argmin())
    res[fid] = {'file': names[j] if d[j] <= 40 else None, 'dist': int(d[j]), 'w': im.width, 'hgt': im.height}
json.dump(res, open(os.path.join(A, 'match.json'), 'w'), indent=0)
got = [v for v in res.values() if v['file']]
print('медіа', len(res), '| збіглося', len(got), '| нових', len(res) - len(got), '| різних наших файлів', len({v['file'] for v in got}), 'з', len(names))
import collections; print(collections.Counter(min(v['dist'] // 10 * 10, 100) for v in res.values()))
