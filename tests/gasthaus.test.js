// Gasthäuser (früher Pflegehäuser): Name, Wirt, Obergeschoss mit Betten, Treppen in beide Richtungen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, GASTHAEUSER } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';

test('Jedes alte Pflegehaus ist ein Gasthaus mit eigenem Namen und Obergeschoss', () => {
  assert.ok(GASTHAEUSER.length >= 10, `nur ${GASTHAEUSER.length} Gasthäuser`);
  for (const g of GASTHAEUSER) {
    const unten = MAPS[g.id], oben = MAPS[g.oben];
    assert.ok(unten.name.includes(g.name), unten.name);
    for (const m of [unten, oben]) {                                // hier wacht man nach dem Umfallen auf: begehbar, keine Figur
      const r = m.respawn;
      assert.equal(r.map, g.id, `${m.id}: Aufwachen nicht im Gasthaus`);
      assert.ok(!TILE_INFO[unten.rows[r.y][r.x]].solid, `${m.id}: Aufwach-Punkt in Möbeln`);
      assert.ok(!unten.npcs.some((n) => n.x === r.x && n.y === r.y), `${m.id}: Aufwach-Punkt auf einer Figur`);
    }
    assert.ok(oben, `${g.oben} fehlt`);
    assert.ok(Object.values(unten.interact).some((e) => e?.nurse), `${g.id}: Wirt fehlt`);
    assert.ok(!unten.rows.join('').includes('Q'), `${g.id}: alter PC steht noch da`);
    assert.ok(Object.values(oben.interact).some((e) => e?.gasthof), `${g.oben}: kein Bett`);
    const hoch = Object.values(unten.warps).find((w) => w.map === g.oben);
    const runter = Object.values(oben.warps).find((w) => w.map === g.id);
    assert.ok(hoch && runter, `${g.id}: Treppe fehlt`);
  }
});

test('Gasthäuser im selben Volk heißen verschieden, solange Namen da sind', () => {
  const je = {};
  for (const g of GASTHAEUSER) (je[g.volk] ??= []).push(g.name);
  for (const [volk, namen] of Object.entries(je)) {
    if (namen.length <= 3) assert.equal(new Set(namen).size, namen.length, `${volk}: ${namen}`);
  }
  assert.ok(new Set(GASTHAEUSER.map((g) => g.name)).size >= 12, 'zu viele gleiche Namen');
});
