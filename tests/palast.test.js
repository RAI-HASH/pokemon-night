// Paläste der Völker: Türen passen in beide Richtungen, Thron erreichbar, Geschenk nur einmal (data/maps/palast.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { PALAESTE } from '../data/maps/palast.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { Game } from '../src/core/game.js';

test('Paläste: Tür in der Stadt führt hinein, Ausgang führt zurück', () => {
  for (const p of PALAESTE) {
    const stadt = MAPS[p.ort], palast = MAPS[p.id];
    assert.ok(palast?.palast, p.id);
    const hin = stadt.warps[`${p.tuer[0]},${p.tuer[1]}`];
    assert.equal(hin?.map, p.id, `${p.ort}: Tür ${p.tuer}`);
    const zurueck = Object.values(palast.warps)[0];
    assert.equal(zurueck.map, p.ort);
    assert.equal(TILE_INFO[stadt.rows[zurueck.y][zurueck.x]]?.solid, false, `${p.ort}: vor der Tür ist Platz`);
  }
});

test('Paläste: von der Tür aus kommt man vor die Thronstufen', () => {
  for (const p of PALAESTE) {
    const m = MAPS[p.id];
    const frei = (x, y) => TILE_INFO[m.rows[y]?.[x]]?.solid === false && !m.npcs.some((n) => n.x === x && n.y === y);
    const seen = new Set([`${m.entry.x},${m.entry.y}`]), q = [[m.entry.x, m.entry.y]];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && frei(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    const stufen = Object.entries(m.interact).filter(([, e]) => e.palast).map(([k]) => k.split(',').map(Number));
    assert.ok(stufen.length === 3);
    assert.ok(stufen.some(([x, y]) => seen.has(`${x},${y + 1}`)), p.id);
  }
});

test('Herrscher schenkt beim ersten Besuch, danach nicht mehr', () => {
  const g = Object.create(Game.prototype);
  g.flags = {}; g.items = {}; g.money = 0; g.save = () => true;
  g.world = { map: MAPS.burg_hohenwall };
  g.dialog = { open(t, cb) { cb?.(); } };
  g._palast();
  assert.equal(g.money, 150); assert.equal(g.items.heiltrank, 3);
  g._palast();
  assert.equal(g.money, 150, 'nur einmal');
});
