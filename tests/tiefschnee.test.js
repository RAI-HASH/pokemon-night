// Tiefschnee (Feld 'e'): wilde Monster, und man kommt nur langsam voran (src/world/world.js, SCHNEE_TEMPO).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { TILE_INFO } from '../data/maps/tiles.js';

const input = (dir) => ({ dir, consume: () => false, consumeDirPress: () => null, isDown: () => false });
/** Wie weit kommt man in 1,5 Sekunden nach rechts? */
function strecke(boden) {
  const map = { id: 'testschnee', rows: [boden.repeat(12), boden.repeat(12)], warps: {}, npcs: [] };
  const w = new World(map, { x: 0, y: 0, dir: 'right' });
  for (let i = 0; i < 30; i++) w.update(0.05, input('right'));
  return w.p.x;
}

test('Tiefschnee bremst, normaler Schnee nicht', () => {
  assert.equal(TILE_INFO.e.slow, true);
  assert.ok(!TILE_INFO.i.slow);
  const schnee = strecke('i'), tief = strecke('e');
  assert.ok(schnee >= 5, `im Schnee nur ${schnee} Felder`);
  assert.ok(tief < schnee * 0.75 && tief >= 2, `Tiefschnee ${tief} gegen Schnee ${schnee}`);
});
