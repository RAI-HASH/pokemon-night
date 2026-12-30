// Weltplan-Werkzeug (tools/weltkarte.html): jede Außenkarte bekommt einen Platz, nichts überlappt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { ORTE } from '../data/maps/orte.js';
import { auslegen, ueberlappungen, verbindungen, artVon, ARTEN } from '../tools/weltkarte-aufbau.js';

test('Weltkarte: alle Außenkarten liegen ohne Überlappung', () => {
  const pos = auslegen(MAPS);
  const draussen = Object.values(MAPS).filter((m) => !m.indoor);
  assert.equal(Object.keys(pos).length, draussen.length);
  for (const m of draussen) {
    const p = pos[m.id];
    assert.ok(p && p.x >= 0 && p.y >= 0, m.id);
    assert.equal(p.w, m.rows[0].length);
    assert.equal(p.h, m.rows.length);
  }
  assert.deepEqual(ueberlappungen(pos), []);
});

test('Weltkarte: Verbindungen zeigen nur auf Außenkarten, jede Karte hat eine Art', () => {
  for (const k of verbindungen(MAPS)) assert.ok(!MAPS[k.nach].indoor && !MAPS[k.von].indoor);
  for (const m of Object.values(MAPS).filter((x) => !x.indoor)) assert.ok(ARTEN[artVon(m, ORTE)], m.id);
});
