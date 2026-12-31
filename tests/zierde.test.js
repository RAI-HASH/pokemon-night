// Zierde der Welt (src/world/zierde.js) und eingerichtete Häuser (src/world/einrichten.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, ZIERDE, EINGERICHTET } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { ZIERDE_ZEICHEN } from '../data/maps/zierde.js';
import { VORLAGEN } from '../data/maps/einrichtung.js';
import { ZIERDE_BILDER } from '../src/world/zierdebild.js';
import { volkVon } from '../src/world/kartenstil.js';

test('Jedes Zierde-Zeichen ist eine Kachel, jede neue Kachel hat ein Bild', () => {
  for (const c of ZIERDE_ZEICHEN) assert.ok(TILE_INFO[c], `Zeichen ${c} fehlt in tiles.js`);
  const namen = new Set(Object.values(TILE_INFO).map((t) => t.name));
  for (const n of ZIERDE_BILDER) assert.ok(namen.has(n), `Bild ${n} ohne Kachel`);
});

test('Jede Zuflucht hat ein Thema, Nachbarthemen wechseln sich ab', () => {
  assert.ok(Object.keys(ZIERDE).length >= 10, 'zu wenige geschmückte Orte');
  const je = {};
  for (const [id, thema] of Object.entries(ZIERDE)) (je[volkVon(id) ?? 'mensch'] ??= []).push(thema);
  for (const [volk, l] of Object.entries(je)) if (l.length >= 3) assert.ok(new Set(l).size >= 3, `${volk}: immer dasselbe Thema`);
});

test('Prunkbrunnen stehen immer als ganzer 3x3-Block', () => {
  for (const m of Object.values(MAPS)) {
    m.rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== 'Φ') return;
      const links = row[x - 1] === 'Φ' ? (row[x - 2] === 'Φ' ? 2 : 1) : 0;
      const oben = m.rows[y - 1]?.[x] === 'Φ' ? (m.rows[y - 2]?.[x] === 'Φ' ? 2 : 1) : 0;
      for (let dx = 0; dx < 3; dx++) for (let dy = 0; dy < 3; dy++) assert.equal(m.rows[y - oben + dy][x - links + dx], 'Φ', `${m.id} ${x},${y}`);
    }));
  }
});

test('Die kleinen Häuser sind eingerichtet, Ausgang und Bewohner bleiben frei', () => {
  assert.ok(EINGERICHTET >= 60, `nur ${EINGERICHTET} Häuser eingerichtet`);
  for (const l of Object.values(VORLAGEN)) for (const v of l) assert.ok(v.length === 8 && v.every((r) => r.length === 8), 'Vorlage nicht 8x8');
  for (const m of Object.values(MAPS)) {
    if (!m.indoor || m.rows.length !== 8 || !m.innen) continue;
    for (const n of m.npcs ?? []) assert.equal(TILE_INFO[m.rows[n.y][n.x]].solid, false, `${m.id}: Bewohner auf Möbel`);
    for (const k of Object.keys(m.warps ?? {})) { const [x, y] = k.split(',').map(Number); assert.equal(m.rows[y][x], 'X', `${m.id}: Ausgang weg`); }
  }
});
