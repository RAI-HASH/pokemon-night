#!/usr/bin/env python3
"""Malt das App-Icon als 32x32-Pixelbild und erzeugt daraus alle nötigen PNG-Größen.

Aufruf (im Projektordner):  python3 tools/make-icons.py
Ergebnis:                   public/icons/*.png
"""
import math
from pathlib import Path

from PIL import Image, ImageColor

GRID = 32
OUT = Path(__file__).resolve().parent.parent / "public" / "icons"

img = Image.new("RGB", (GRID, GRID))
px = img.load()


def put(x, y, color):
    if 0 <= x < GRID and 0 <= y < GRID:
        px[x, y] = ImageColor.getrgb(color)   # "#rrggbb" -> (r, g, b)


# --- Nachthimmel: Farbbänder von oben nach unten ---
for y in range(GRID):
    color = "#0d1033" if y < 9 else "#161645" if y < 16 else "#241f66"
    for x in range(GRID):
        put(x, y, color)

# --- Sterne ---
for x, y in [(3, 3), (9, 6), (15, 2), (6, 11), (28, 14), (19, 5), (2, 16), (12, 9)]:
    put(x, y, "#ffffff")
for x, y in [(20, 2), (4, 7), (26, 4)]:
    put(x, y, "#9fa8ff")

# --- Mond (Sichel): großer gelber Kreis minus versetzter Kreis ---
for y in range(GRID):
    for x in range(GRID):
        in_moon = math.hypot(x - 23, y - 9) <= 6.2
        in_cut = math.hypot(x - 26, y - 7) <= 5.4
        if in_moon and not in_cut:
            put(x, y, "#f8e27a")

# --- Hügel ---
for x in range(GRID):
    top = 25 + round(1.5 * math.cos((x - 22) / 5))
    for y in range(top, GRID):
        put(x, y, "#14301f" if y > top else "#1f4d2e")

# --- Monster (kleiner grüner Kobold) ---
BODY, LIGHT, DARK = "#6fd36a", "#9af08f", "#3f9a44"
for y in range(GRID):
    for x in range(GRID):
        d = math.hypot(x - 12, y - 21)
        if d <= 5.2:
            put(x, y, BODY)
            if d > 4.0 and y > 22:
                put(x, y, DARK)             # Schatten unten
            if x - 12 < -1 and y - 21 < -1 and d > 2.5 and d < 4.2:
                put(x, y, LIGHT)            # Glanzlicht oben links
# Ohren
for x, y in [(8, 15), (8, 16), (9, 16), (16, 15), (16, 16), (15, 16)]:
    put(x, y, BODY)
# Augen (weiß mit Pupille)
for ex in (10, 14):
    put(ex, 20, "#ffffff"); put(ex + 1, 20, "#ffffff")
    put(ex, 21, "#ffffff"); put(ex + 1, 21, "#ffffff")
    put(ex + 1, 21, "#1b1b2e")
# Mund
for x in (11, 12, 13):
    put(x, 24, "#1b1b2e")

# --- Ausgabe ---
OUT.mkdir(parents=True, exist_ok=True)
big = img.resize((512, 512), Image.NEAREST)        # 16x: jedes Pixel bleibt knackig eckig

big.save(OUT / "icon-512.png")
img.resize((192, 192), Image.NEAREST).save(OUT / "icon-192.png")        # genau 6x
big.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")  # iPhone-Home-Bildschirm
img.save(OUT / "favicon-32.png")                                          # Browser-Tab

print("Fertig:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
