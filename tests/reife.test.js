// Tests für die acht Level-Entwicklungen aus data/monsters/arten-reife.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MONSTERS, LOOKS } from '../src/monsters/registry.js';
import { DEX } from '../data/monsters/dex.js';
import { ARTEN_REIFE } from '../data/monsters/arten-reife.js';
import { createMonster } from '../src/monsters/monster.js';
import { evolutionFor, evolve } from '../src/monsters/evolution.js';

test('Acht Level-Entwicklungen: Aussehen, Dex, gleicher Typ, deutlich stärker', () => {
  assert.equal(Object.keys(ARTEN_REIFE).length, 8);
  for (const [id, sp] of Object.entries(ARTEN_REIFE)) {
    const from = MONSTERS[sp.evolvesFrom.id];
    assert.ok(LOOKS[id] && DEX[id], id);
    assert.equal(sp.type, from.type, `${id}: Typ`);
    const sum = (b) => b.hp + b.atk + b.def + b.spd;
    assert.ok(sum(sp.base) > sum(from.base) * 1.2, `${id}: stärker`);
    assert.ok(from.evolvesTo.includes(id));
  }
});

test('Jede entwickelt sich genau ab ihrem Level und nicht früher', () => {
  for (const [id, roh] of Object.entries(ARTEN_REIFE)) {
    const sp = MONSTERS[id];                                  // mit Test-Schalter: vereinheitlichte Stufe
    const m = createMonster(sp.evolvesFrom.id, sp.evolvesFrom.level - 1);
    assert.equal(evolutionFor(m), null, `${id}: zu früh`);
    assert.ok(roh.evolvesFrom.level >= sp.evolvesFrom.level || !roh.evolvesFrom.level, `${id}`);
    m.level = sp.evolvesFrom.level;
    assert.equal(evolutionFor(m), id);
    evolve(m, id);
    assert.equal(m.species, id);
    assert.equal(evolutionFor(m), null);
  }
});
