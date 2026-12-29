"""Координати сіл, яких немає серед громад сайту (OpenStreetMap Nominatim, лише назви сіл)."""
import json, time, urllib.request, urllib.parse, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'dani', 'arkhiv', 'coords-extra.json')
Q = {'Клебань': 'Клебань, Тульчинський район, Вінницька область',
     'Ходаки': 'Ходаки, Жмеринський район, Вінницька область',
     'Широка Гребля': 'Широка Гребля, Вінницька область',
     'Зведенівка': 'Зведенівка, Вінницька область',
     'Сінгури': 'Сінгури, Житомирська область',
     'Летківка': 'Летківка, Вінницька область',
     'Мовчани': 'Мовчани, Вінницька область',
     'Тернівка': 'Тернівка, Крижопільська громада, Вінницька область',
     'Довжок': 'Довжок, Вінницька область',
     'Медвеже Вушко': 'Медвеже Вушко, Вінницька область',
     'Гальчин': 'Гальчин, Житомирська область',
     'Паплинці': 'Паплинці, Хмельницька область',
     'Ялтушків': 'Ялтушків, Вінницька область',
     'Ревуха': 'Ревуха, Хмельницька область',
     'Лугини': 'Лугини, Житомирська область',
     'Пожарки': 'Пожарки, Житомирська область',
     'Слобода-Почапинецька': 'Почапинці, Хмільницький район, Вінницька область',
     'Грицев': 'Грицев, Хмельницька область',
     'Пулини': 'Пулини, Житомирська область'}
res = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
for k, q in Q.items():
    if k in res: continue
    u = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': q, 'format': 'json', 'limit': 1, 'countrycodes': 'ua'})
    r = urllib.request.Request(u, headers={'User-Agent': 'church-history-site-builder/1.0'})
    try:
        j = json.load(urllib.request.urlopen(r, timeout=20))
        res[k] = [float(j[0]['lat']), float(j[0]['lon'])] if j else None
    except Exception as e:
        res[k] = None
    print(k, res[k]); time.sleep(1.2)
json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
