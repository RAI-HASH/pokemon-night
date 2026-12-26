// Platzhalter-Grafik für Monster: ein kleiner Kobold aus Pixeln (16x16), pro Art mit eigenen
// Farben und Merkmal (Flamme, Flosse, Blatt, Ohren). Später ersetzen wir das durch echte
// Pixel-Sprites aus assets/sprites/monsters/.

import { MONSTERS } from '../../data/monsters/monsters.js';

const OUTLINE = '#1b1b2e';

// Merkmale als Liste von [x, y]-Pixeln auf dem 16x16-Raster
const FEATURES = {
  flame: [[8, 2], [7, 3], [8, 3], [9, 3], [7, 4], [8, 4], [9, 4]],
  fin: [[8, 3], [7, 4], [8, 4], [9, 4], [2, 10], [1, 10], [1, 9], [13, 10], [14, 10], [14, 9]],
  leaf: [[6, 3], [7, 3], [7, 4], [8, 4], [9, 3], [10, 3], [9, 4]],
  ears: [[4, 3], [4, 4], [5, 4], [4, 5], [11, 3], [11, 4], [10, 4], [11, 5]],
};

const inBody = (x, y) => {
  const dx = (x + 0.5 - 8) / 5.8;
  const dy = (y + 0.5 - 10) / 5;
  return dx * dx + dy * dy <= 1;
};
const inBelly = (x, y) => {
  const dx = (x + 0.5 - 8) / 3.2;
  const dy = (y + 0.5 - 11) / 3;
  return dx * dx + dy * dy <= 1;
};

/**
 * Zeichnet ein Monster.
 * @param x,y   linke obere Ecke  @param size  Kantenlänge in Pixeln
 * @param opts  back: von hinten zeigen, t: Zeit für das sanfte Wippen
 */
export function drawMonster(ctx, speciesId, x, y, size, { back = false, t = 0 } = {}) {
  const look = MONSTERS[speciesId].look;
  const u = size / 16;
  const bob = Math.round(Math.sin(t * 3) * 0.4 * u);
  const px = (gx, gy, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x + gx * u), Math.round(y + gy * u + bob), Math.ceil(u), Math.ceil(u));
  };

  const accentOf = (gx, gy) => (gy <= 3 && look.feature === 'flame' ? '#fff3b0' : look.accent);

  for (let gy = 0; gy < 16; gy++) {
    for (let gx = 0; gx < 16; gx++) {
      if (!inBody(gx, gy)) continue;
      const edge = !inBody(gx - 1, gy) || !inBody(gx + 1, gy) || !inBody(gx, gy - 1) || !inBody(gx, gy + 1);
      if (edge) px(gx, gy, OUTLINE);
      else if (!back && inBelly(gx, gy)) px(gx, gy, look.belly);
      else px(gx, gy, look.body);
    }
  }
  for (const [gx, gy] of FEATURES[look.feature] ?? []) px(gx, gy, accentOf(gx, gy));

  if (!back) {
    for (const ex of [6, 10]) {
      px(ex, 8, '#ffffff');
      px(ex, 9, OUTLINE);
    }
    for (const mx of [7, 8, 9]) px(mx, 12, OUTLINE);
  }
}
