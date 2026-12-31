// Tierleben: Tauben in Städten, Hasen in der Wildnis, Tiere erschrecken und kommen wieder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { makeTierleben, tierBilder } from '../src/world/tierleben.js';
import { WIEDER_DA } from '../data/world/tierleben.js';

const name = (c) => TILE_INFO[c]?.name;
const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => { o[k] = v; return true; } });   // Attrappe: zeichnet nichts

test('Städte haben Tauben, Routen haben Hasen, Plätze sind fest', () => {
  const stadt = makeTierleben(MAPS.voltburg, name);
  assert.ok(stadt.some((t) => t.art === 'tauben'));
  assert.ok(!stadt.some((t) => t.art === 'hasen'));
  const route = makeTierleben(MAPS.route3, name);
  assert.ok(route.some((t) => t.art === 'hasen'));
  assert.ok(!route.some((t) => t.art === 'tauben'));
  assert.deepEqual(makeTierleben(MAPS.route3, name).map((t) => [t.x, t.y]), route.map((t) => [t.x, t.y]));
});

test('Hasen erschrecken, wenn man kommt, und sind später wieder da; nachts und bei Regen weg', () => {
  const liste = makeTierleben(MAPS.route3, name).filter((t) => t.art === 'hasen').slice(0, 1);
  const h = liste[0];
  const o = { T: 16, camX: h.x * 16 - 100, camY: h.y * 16 - 100, W: 200, H: 200, phase: 'tag', weather: 'klar' };
  assert.equal(tierBilder(ctx, liste, { ...o, time: 5, spieler: [h.x + 9, h.y] }).length, 1);
  tierBilder(ctx, liste, { ...o, time: 6, spieler: [h.x + 1, h.y] });
  assert.equal(h.weg, 6, 'erschreckt');
  tierBilder(ctx, liste, { ...o, time: 6.5, spieler: [h.x + 1, h.y] });
  assert.equal(h.weg, 6, 'bleibt geflohen');
  tierBilder(ctx, liste, { ...o, time: 6 + WIEDER_DA + 1, spieler: [h.x + 9, h.y] }).forEach((b) => b.draw());
  assert.equal(tierBilder(ctx, liste, { ...o, time: 30, phase: 'nacht', spieler: null }).length, 0);
  assert.equal(tierBilder(ctx, liste, { ...o, time: 30, weather: 'regen', spieler: null }).length, 0);
});

test('Alle Karten bauen ihr Tierleben ohne Fehler, jedes Tier zeichnet sich', () => {
  for (const [id, m] of Object.entries(MAPS)) {
    if (m.indoor || m.cave || !m.rows?.length) continue;
    const l = makeTierleben(m, name);
    for (const phase of ['tag', 'nacht']) {
      tierBilder(ctx, l, { T: 16, camX: 0, camY: 0, W: 99999, H: 99999, phase, weather: 'klar', time: 3.3, spieler: null }).forEach((b) => b.draw());
    }
    assert.ok(Array.isArray(l), id);
  }
});
