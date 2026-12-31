// Tempel der Völker (statt der alten Arenen): Türen passen, Priester heilt, Opferschale segnet einmal am Tag.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { TEMPEL, TEMPEL_VOLK } from '../data/maps/tempel.js';
import { Game } from '../src/core/game.js';

const frei = (m, x, y) => TILE_INFO[m.rows[y]?.[x]] && !TILE_INFO[m.rows[y][x]].solid && !(m.npcs ?? []).some((n) => n.x === x && n.y === y);

test('Jeder Tempel steht an der alten Arena-Tür, hin und zurück passen', () => {
  for (const t of TEMPEL) {
    const m = MAPS[t.id];
    assert.equal(m.tempel, t.volk, t.id);
    assert.equal(m.name, t.name);
    const hin = Object.values(MAPS[t.ort].warps).find((w) => w.map === t.id);
    assert.ok(hin, `${t.ort} hat eine Tür zum ${t.name}`);
    assert.ok(frei(m, hin.x, hin.y), `man kommt im ${t.name} auf einem freien Feld an`);
    const zurueck = Object.values(m.warps)[0];
    assert.equal(zurueck.map, t.ort);
    assert.ok(frei(MAPS[t.ort], zurueck.x, zurueck.y), `draußen vor dem ${t.name} ist frei`);
  }
});

test('Im Tempel: Priester, Altar und Schalen erreicht man vom Eingang aus', () => {
  for (const t of TEMPEL) {
    const m = MAPS[t.id];
    const seen = new Set([`${m.entry.x},${m.entry.y}`]);
    const q = [[m.entry.x, m.entry.y]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (!seen.has(k) && frei(m, x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); }
      }
    }
    const daneben = (k) => { const [x, y] = k.split(',').map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)); };
    const arten = Object.entries(m.interact).filter(([k]) => daneben(k)).map(([, e]) => e.tempel);
    for (const a of ['priester', 'altar', 'schale']) assert.ok(arten.includes(a), `${t.name}: ${a} erreichbar`);
    for (const n of m.npcs) assert.ok(TEMPEL_VOLK[t.volk], n.look);
  }
});

test('Opferschale: ein Heiltrank am Tag, Priester heilt', () => {
  let geheilt = 0;
  const g = {
    world: { map: MAPS.arena_flug }, flags: {}, items: {}, abenteuer: { heilen: () => geheilt++ },
    dialog: { open: (t, fertig) => fertig?.() }, save: () => true,
  };
  Game.prototype._tempel.call(g, 'schale');
  Game.prototype._tempel.call(g, 'schale');
  assert.equal(g.items.heiltrank, 1, 'nur einmal am Tag');
  Game.prototype._tempel.call(g, 'priester');
  assert.equal(geheilt, 1);
});
