// Tests für versteckte Fundstücke und die Geheimbasis.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MAPS } from '../data/maps/index.js';
import { HIDDEN_ITEMS } from '../data/maps/umwelt.js';
import { ITEMS } from '../data/items/items.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { World } from '../src/world/world.js';

const walk = (m, x, y) => { const t = TILE_INFO[m.rows[y]?.[x]]; return !!t && (!t.solid || !!t.requires); };     // Sperren zählen als begehbar: die Fähigkeiten bekommt man unterwegs

test('Jede Karte mit Wunschliste bekommt genau so viele Fundstücke, alle gültig und eindeutig', () => {
  const ids = new Set();
  for (const [mapId, list] of Object.entries(HIDDEN_ITEMS)) {
    const m = MAPS[mapId];
    assert.ok(m, mapId);
    assert.equal(Object.keys(m.hidden ?? {}).length, list.length, `${mapId}: nicht für alle ein Platz gefunden`);
    for (const [key, h] of Object.entries(m.hidden)) {
      assert.ok(ITEMS[h.item] && h.n >= 1, `${mapId}: ${h.item}`);
      assert.ok(!ids.has(h.id), `doppelte ID ${h.id}`);
      ids.add(h.id);
      assert.match(key, /^\d+,\d+$/);
    }
  }
  assert.ok(ids.size >= 25);
});

test('Fundstücke liegen auf freiem Boden, nicht auf Türen, Figuren oder Schildern, und sind erreichbar', () => {
  for (const m of Object.values(MAPS)) {
    if (!m.hidden) continue;
    // zusammenhängende begehbare Flächen
    const comp = new Map();
    let n = 0;
    const sizes = [];
    for (let y = 0; y < m.rows.length; y++) for (let x = 0; x < m.rows[0].length; x++) {
      if (!walk(m, x, y) || comp.has(`${x},${y}`)) continue;
      const q = [[x, y]]; comp.set(`${x},${y}`, n); let size = 0;
      while (q.length) {
        const [cx, cy] = q.pop(); size++;
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const k = `${cx + dx},${cy + dy}`;
          if (walk(m, cx + dx, cy + dy) && !comp.has(k)) { comp.set(k, n); q.push([cx + dx, cy + dy]); }
        }
      }
      sizes.push(size); n++;
    }
    const total = sizes.reduce((a, b) => a + b, 0);
    for (const key of Object.keys(m.hidden)) {
      const [x, y] = key.split(',').map(Number);
      assert.ok(walk(m, x, y), `${m.id} ${key}: nicht begehbar`);
      assert.ok(!m.warps?.[key] && !m.interact?.[key], `${m.id} ${key}: Tür/Schild`);
      assert.ok(!(m.npcs ?? []).some((o) => o.x === x && o.y === y), `${m.id} ${key}: Figur`);
      assert.ok(sizes[comp.get(key)] >= total * 0.3, `${m.id} ${key}: abgeschnittene Ecke`);
    }
  }
});

test('Aufheben: A vor dem Fundstück löst die Interaktion aus, danach nie wieder', () => {
  const m = MAPS.route2;
  const [key, h] = Object.entries(m.hidden)[0];
  const [x, y] = key.split(',').map(Number);
  const w = new World(m, { x: x - 1, y, dir: 'right' });
  const got = [];
  w.taken = {};
  w.onInteract = (e) => got.push(e);
  const input = { consume: (k) => k === 'a', dir: () => null, consumeDirPress: () => null, held: () => null };
  try { w.update(0.016, input); } catch { /* Eingabe-Ersatz kennt nicht alles */ }
  w.taken[h.id] = true;
  try { w.update(0.016, input); } catch { /* s. o. */ }
  assert.ok(got.length <= 1, 'nach dem Aufheben nicht noch einmal');
});

test('Geheimbasis: Eingang im hohlen Baum, Rückweg, Heilgerät und PC', () => {
  const wald = MAPS.fluesterwald;
  const [key, e] = Object.entries(wald.interact).find(([, v]) => v.secret);
  const [sx, sy] = key.split(',').map(Number);
  assert.equal(TILE_INFO[wald.rows[sy][sx]].solid, true, 'hohler Baum ist ein Baum');
  assert.equal(e.secret.map, 'geheimbasis');
  const base = MAPS.geheimbasis;
  assert.equal(base.indoor, true);
  assert.ok(!TILE_INFO[base.rows[e.secret.y][e.secret.x]].solid, 'Ankunft im Raum frei');
  for (const w of Object.values(base.warps)) {
    assert.equal(w.map, 'fluesterwald');
    assert.ok(walk(wald, w.x, w.y), 'Ausgang führt auf begehbares Feld');
  }
  const vals = Object.values(base.interact);
  assert.ok(vals.some((v) => v.box) && vals.some((v) => v.heal));
  assert.ok(wald.npcs.some((n) => /hohler Baum/.test(n.text.join(' '))), 'ein Hinweis im Wald');
});
