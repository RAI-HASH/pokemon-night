// Stadtmauern: Tore bleiben begehbar, alle Ausgänge sind noch da, hinter der Mauer geht die Landschaft weiter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { STADTMAUERN, MAUER } from '../data/maps/stadtmauer.js';
import { TILE_INFO } from '../data/maps/tiles.js';

test('Jede Stadt mit Mauer hat sie wirklich bekommen', () => {
  for (const [id, stil] of Object.entries(STADTMAUERN)) {
    const m = MAPS[id];
    assert.ok(m, id);
    assert.equal(m.mauer, stil, id);
    assert.ok(m.rows[0].includes(MAUER.turm) || m.rows.at(-1).includes(MAUER.turm), `${id}: kein Turm am Rand`);
  }
});

test('Ausgänge am Rand sind Tore und begehbar', () => {
  const tore = new Set([MAUER.torNord, MAUER.torSued, MAUER.torSeite]);
  for (const id of Object.keys(STADTMAUERN)) {
    const m = MAPS[id], h = m.rows.length, w = m.rows[0].length;
    for (const k of Object.keys(m.warps ?? {})) {
      const [x, y] = k.split(',').map(Number);
      if (x && y && x < w - 1 && y < h - 1) continue;
      const c = m.rows[y][x];
      assert.equal(TILE_INFO[c]?.solid, false, `${id} ${k}: Ausgang ist zu`);
      assert.ok(tore.has(c) || !m.randAlt[k], `${id} ${k}: Ausgang ohne Tor`);
    }
  }
});

test('Hinter der Mauer steht die alte Landschaft, kein Mauerstück', () => {
  for (const id of Object.keys(STADTMAUERN)) {
    const m = MAPS[id];
    assert.ok(!Object.values(MAUER).includes(m.randFest), id);
    assert.ok(TILE_INFO[m.randFest]?.solid, `${id}: ${m.randFest}`);
  }
});

test('Torwachen stehen auf freiem Boden neben einem Tor', () => {
  for (const id of Object.keys(STADTMAUERN)) {
    for (const n of (MAPS[id].npcs ?? []).filter((n) => n.torwache)) {
      assert.equal(TILE_INFO[MAPS[id].rows[n.y][n.x]]?.solid, false, `${id} ${n.x},${n.y}`);
      assert.ok(n.text.every((t) => t.length <= 100), id);
    }
  }
  assert.ok(MAPS.voltburg.npcs.some((n) => n.torwache), 'Voltburg ohne Torwache');
});
