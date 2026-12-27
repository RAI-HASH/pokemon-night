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


# --- Nachthimmel: dunkles Lila nach unten heller ---
for y in range(GRID):
    color = "#0b0718" if y < 8 else "#140c2a" if y < 15 else "#1e1240"
    for x in range(GRID):
        put(x, y, color)

# --- Sterne ---
for x, y in [(3, 3), (9, 2), (27, 3), (5, 10), (29, 11), (22, 1), (14, 4)]:
    put(x, y, "#ffffff")
for x, y in [(19, 6), (2, 7), (25, 8)]:
    put(x, y, "#c9a8ff")

# --- Portal: wirbelnder lila Ring hinter dem Stein ---
for y in range(GRID):
    for x in range(GRID):
        d = math.hypot((x - 16) / 1.0, (y - 14) / 1.15)
        if d <= 11.5:
            w = math.atan2(y - 14, x - 16) + d * 0.45          # Spirale
            hell = 0.5 + 0.5 * math.sin(w * 3)
            if d > 9.8:
                put(x, y, "#e0b0ff" if hell > 0.6 else "#a050f0")   # leuchtender Rand
            elif d > 8.6:
                put(x, y, "#5a1a9a")
            else:
                put(x, y, "#7a2ad0" if hell > 0.55 else "#3a0f6a")

# --- Boden ---
for x in range(GRID):
    top = 26 + round(1.2 * math.cos((x - 16) / 6))
    for y in range(top, GRID):
        put(x, y, "#16301e" if y > top else "#2a5a34")

# --- Runenstein: grauer Stein mit leuchtender Rune ---
STEIN, HELL, DUNKEL, RAND = "#8a8aa0", "#b4b4c8", "#5a5a72", "#1d1a2e"
for y in range(9, 28):
    breite = 5 if y > 11 else 4 if y > 9 else 3
    for x in range(16 - breite - 1, 16 + breite + 1):
        put(x, y, RAND)
for y in range(10, 27):
    breite = 5 if y > 11 else 4 if y > 10 else 3
    for x in range(16 - breite, 16 + breite):
        put(x, y, HELL if x < 13 else DUNKEL if x > 18 else STEIN)
# Rune (leuchtendes Lila): Algiz-Zeichen in einem Kreis
GLUT, KERN = "#c060ff", "#f4d8ff"
for y in range(GRID):
    for x in range(GRID):
        if abs(math.hypot(x - 16, y - 18) - 4.6) < 0.5:
            put(x, y, GLUT)
for y in range(14, 23):
    put(16, y, KERN)
for i in range(1, 4):
    put(16 - i, 17 - i, KERN); put(16 + i, 17 - i, KERN)

# Funken
for x, y in [(9, 12), (23, 16), (8, 20), (24, 10)]:
    put(x, y, "#f4d8ff")

# --- Ausgabe ---
OUT.mkdir(parents=True, exist_ok=True)
big = img.resize((512, 512), Image.NEAREST)        # 16x: jedes Pixel bleibt knackig eckig

big.save(OUT / "icon-512.png")
img.resize((192, 192), Image.NEAREST).save(OUT / "icon-192.png")        # genau 6x
big.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")  # iPhone-Home-Bildschirm
img.save(OUT / "favicon-32.png")                                          # Browser-Tab

print("Fertig:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
