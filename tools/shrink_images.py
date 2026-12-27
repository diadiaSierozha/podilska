"""Зменшує фото новин до 1100 px по більшій стороні (JPEG q78) — сайт відкривається швидше."""
import os, glob
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "news", "img")
for p in glob.glob(os.path.join(D, "*.jpg")):
    im = Image.open(p)
    if max(im.size) <= 1100: continue
    im.thumbnail((1100, 1100)); im.convert("RGB").save(p, "JPEG", quality=78, optimize=True)
