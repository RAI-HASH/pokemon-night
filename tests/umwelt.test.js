// Tests für Tageszeit, Wetter und Beeren.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { phaseOf, weatherFor, weatherFactor, isOutdoor, CLIMATE, hash01 } from '../src/systems/zeit/zeit.js';
import { berryAt, berryReady, pickBerry, minutesLeft, BERRY_REGROW_MINUTES } from '../src/systems/beeren/beeren.js';
import { drawAtmosphere } from '../src/world/atmosphere.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
import { ITEMS } from '../data/items/items.js';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';

const never = () => 0.99;

test('Tageszeit: Grenzen der vier Phasen', () => {
  const at = Object.fromEntries([0, 4, 5, 7, 8, 17, 18, 20, 21, 23].map((h) => [h, phaseOf(h)]));
  assert.deepEqual(at, { 0: 'nacht', 4: 'nacht', 5: 'morgen', 7: 'morgen', 8: 'tag', 17: 'tag', 18: 'abend', 20: 'abend', 21: 'nacht', 23: 'nacht' });
});

test('Wetter: gleiche Zeit und Karte ergeben immer dasselbe, drinnen immer klar', () => {
  const t = Date.UTC(2026, 5, 1, 12, 0);
  assert.equal(weatherFor(MAPS.route2, t), weatherFor(MAPS.route2, t + 5 * 60000 - 1 - (t % (20 * 60000))));
  for (const id of ['pflegehaus', 'arena', 'kristallhoehle']) assert.equal(weatherFor(MAPS[id], t), 'klar', id);
});

test('Wetter: Klima bestimmt die Möglichkeiten und die Verteilung stimmt grob', () => {
  const count = (map) => {
    const c = {};
    for (let i = 0; i < 3000; i++) { const w = weatherFor(map, i * 20 * 60000); c[w] = (c[w] ?? 0) + 1; }
    return c;
  };
  const kalt = count(MAPS.frostpfad);
  assert.deepEqual(Object.keys(kalt).sort(), ['klar', 'schnee']);
  const nass = count(MAPS.nebelmoor);
  assert.ok(nass.regen > nass.klar * 0.9 && nass.nebel > 600, JSON.stringify(nass));
  const sandig = count(MAPS.felsheim);
  assert.deepEqual(Object.keys(sandig).sort(), ['klar', 'sand']);
  assert.ok(sandig.sand > 1200 && sandig.klar > 1200, JSON.stringify(sandig));
  const aschig = count(MAPS.aschendorf);
  assert.deepEqual(Object.keys(aschig).sort(), ['asche', 'klar']);
  assert.ok(aschig.asche > 1000, JSON.stringify(aschig));
  const trocken = count({ id: 'testkarte', climate: 'trocken' });
  assert.ok(!trocken.regen && !trocken.schnee && trocken.klar > 2500);
  for (const id of Object.keys(MAPS)) if (MAPS[id].climate) assert.ok(CLIMATE[MAPS[id].climate], id);
  assert.ok(hash01('a', 1) >= 0 && hash01('a', 1) < 1);
});

test('Beeren: pflücken, Pause, Nachwachsen, immer dieselbe Beere pro Busch', () => {
  const flags = {};
  const t0 = 1_700_000_000_000;
  assert.equal(berryReady(flags, 'route2', 5, 6, t0), true);
  const got = pickBerry(flags, 'route2', 5, 6, t0);
  assert.ok(got.n >= 1 && got.n <= 3 && ITEMS[got.id], JSON.stringify(got));
  assert.equal(got.id, berryAt('route2', 5, 6).id);
  assert.equal(pickBerry(flags, 'route2', 5, 6, t0 + 60000), null);
  assert.equal(minutesLeft(flags, 'route2', 5, 6, t0 + 60000), BERRY_REGROW_MINUTES - 1);
  assert.ok(pickBerry(flags, 'route2', 5, 6, t0 + BERRY_REGROW_MINUTES * 60000));
  assert.equal(berryReady(flags, 'route2', 9, 9, t0), true, 'anderer Busch unabhängig');
});

test('Beerenbüsche stehen auf Außenkarten, frei zugänglich, ohne Weg zu versperren', () => {
  let n = 0;
  for (const m of Object.values(MAPS)) {
    for (let y = 0; y < m.rows.length; y++) for (let x = 0; x < m.rows[0].length; x++) {
      if (m.rows[y][x] !== '2') continue;
      n++;
      assert.ok(isOutdoor(m), `${m.id}: Busch drinnen`);
      let free = 0;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!TILE_INFO[m.rows[y + dy]?.[x + dx]]?.solid) free++;
      assert.ok(free >= 3, `${m.id} (${x},${y}): zu eng`);
      assert.ok(!m.warps?.[`${x},${y}`] && !m.interact?.[`${x},${y}`], `${m.id}: Busch auf Tür/Schild`);
    }
  }
  assert.ok(n >= 15);
});

test('Atmosphäre lässt sich für jede Tageszeit und jedes Wetter zeichnen', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => { calls++; }), set: () => true });
  for (const phase of ['morgen', 'tag', 'abend', 'nacht']) for (const weather of ['klar', 'regen', 'nebel', 'schnee']) drawAtmosphere(ctx, 400, 600, 40, 3.2, { phase, weather });
  drawAtmosphere(ctx, 400, 600, 40, 0, null);
  assert.ok(calls > 100);
});
