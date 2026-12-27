// Kartenübergänge passen zusammen: Wer eine Karte unten verlässt, kommt auf der nächsten oben an (und so weiter),
// direkt hinter dem Rand, an dem es zurückgeht. Höhlen, Türme und Häuser landen vor ihrem Eingang und zählen hier nicht.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MAPS } from '../data/maps/index.js';

const seite = (m, x, y) => {
  const W = m.rows[0].length, H = m.rows.length;
  return y <= 0 ? 'oben' : y >= H - 1 ? 'unten' : x <= 0 ? 'links' : x >= W - 1 ? 'rechts' : null;
};
const GEGEN = { oben: 'unten', unten: 'oben', links: 'rechts', rechts: 'links' };
const REIN = { oben: [0, 1], unten: [0, -1], links: [1, 0], rechts: [-1, 0] };
const draussen = (m) => m && !m.indoor && !m.cave && !m.dungeon;

test('Wer unten rausgeht, kommt oben an (alle Seiten, alle Karten draußen)', () => {
  let geprueft = 0;
  for (const m of Object.values(MAPS)) {
    if (!draussen(m)) continue;
    for (const [k, w] of Object.entries(m.warps ?? {})) {
      const [x, y] = k.split(',').map(Number);
      const s = seite(m, x, y);
      const z = MAPS[w.map];
      if (!s || !draussen(z)) continue;
      const rueck = Object.keys(z.warps ?? {}).filter((kk) => z.warps[kk].map === m.id).map((kk) => kk.split(',').map(Number)).filter(([a, b]) => seite(z, a, b));
      if (!rueck.length) continue;                                     // kein Rand-Rückweg (z. B. Fähre am Steg)
      const [bx, by] = rueck.sort((p, q) => Math.hypot(p[0] - w.x, p[1] - w.y) - Math.hypot(q[0] - w.x, q[1] - w.y))[0];
      const zs = seite(z, bx, by);
      assert.equal(zs, GEGEN[s], `${m.id} ${k} (${s}) führt nach ${w.map}, Rückweg dort aber ${zs}`);
      const [dx, dy] = REIN[zs];
      assert.ok(Math.abs(bx + dx - w.x) + Math.abs(by + dy - w.y) <= 1, `${m.id} ${k}: Ankunft ${w.map} ${w.x},${w.y} liegt nicht am Rand (${bx},${by})`);
      geprueft++;
    }
  }
  assert.ok(geprueft > 80, `nur ${geprueft} Übergänge geprüft`);
});
