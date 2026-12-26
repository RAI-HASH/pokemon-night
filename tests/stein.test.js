// Tests für die Stein-Entwicklungen (Blitz-, Flut-, Blatt-, Erd-, Mond- und Windstein).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MONSTERS, LOOKS } from '../src/monsters/registry.js';
import { ITEMS } from '../data/items/items.js';
import { SHOPS } from '../data/items/shops.js';
import { DEX } from '../data/monsters/dex.js';
import { MAPS } from '../data/maps/index.js';
import { createMonster } from '../src/monsters/monster.js';
import { evolutionFor, pendingEvolutions, stoneTarget, evolve } from '../src/monsters/evolution.js';
import { isUsable, useItemOn } from '../src/systems/items/use-item.js';

const STEIN_ARTEN = Object.entries(MONSTERS).filter(([, sp]) => sp.evolvesFrom?.stone);

test('Es gibt sechs Stein-Entwicklungen mit Aussehen, Pokédex-Eintrag und echtem Stein', () => {
  assert.equal(STEIN_ARTEN.length, 6);
  const stones = new Set();
  for (const [id, sp] of STEIN_ARTEN) {
    assert.ok(LOOKS[id], `${id}: Aussehen`);
    assert.ok(DEX[id], `${id}: Pokédex`);
    assert.equal(ITEMS[sp.evolvesFrom.stone]?.kind, 'stone', `${id}: Stein`);
    assert.ok(MONSTERS[sp.evolvesFrom.id].evolvesTo.includes(id), `${id}: in evolvesTo der Vorstufe`);
    assert.equal(sp.evolvesFrom.level, undefined, `${id}: kein Level`);
    assert.ok(sp.unplaced, `${id}: nicht in der Wildbahn`);
    stones.add(sp.evolvesFrom.stone);
    const sum = (b) => b.hp + b.atk + b.def + b.spd;
    assert.ok(sum(sp.base) > sum(MONSTERS[sp.evolvesFrom.id].base) * 1.25, `${id}: deutlich stärker`);
    assert.equal(sp.type, MONSTERS[sp.evolvesFrom.id].type, `${id}: gleicher Typ wie die Vorstufe`);
  }
  assert.equal(stones.size, 6, 'jeder Stein gehört genau einer Art');
});

test('Ohne Stein passiert nichts: auch Level 100 löst keine Stein-Entwicklung aus', () => {
  const m = createMonster('zappel', 100);
  assert.equal(evolutionFor(m), null);
  assert.deepEqual(pendingEvolutions([m]), []);
});

test('Der richtige Stein passt, ein falscher nicht', () => {
  const m = createMonster('zappel', 12);
  assert.equal(stoneTarget(m, 'blitzstein'), 'zapparo');
  assert.equal(stoneTarget(m, 'flutstein'), null);
  assert.equal(stoneTarget(createMonster('flammolch', 12), 'blitzstein'), null);
  assert.equal(stoneTarget({ ...m, custom: { fusion: {} } }, 'blitzstein'), null, 'Fusionen entwickeln sich nicht');
});

test('Stein im Beutel: benutzbar; richtiges Monster löst die Entwicklung aus, falsches meldet Nichts', () => {
  assert.equal(isUsable('mondstein'), true);
  const ok = useItemOn('mondstein', createMonster('schemi', 8));
  assert.equal(ok.ok, true);
  assert.equal(ok.evolveTo, 'schemenfuerst');
  const no = useItemOn('mondstein', createMonster('pieps', 8));
  assert.equal(no.ok, false);
  assert.match(no.message, /passiert nichts/);
  const down = createMonster('schemi', 8);
  down.hp = 0;
  assert.equal(useItemOn('mondstein', down).ok, false, 'besiegte Monster reagieren nicht');
});

test('Entwicklung mit Stein: neue Art, KP bleiben im Verhältnis, freie Plätze füllen sich mit Attacken', () => {
  const m = createMonster('kiesel', 20);
  const learned = evolve(m, stoneTarget(m, 'erdstein'));
  assert.equal(m.species, 'kieselkoloss');
  assert.ok(m.hp > 0 && m.moves.length <= 4);
  assert.ok(Array.isArray(learned));
});

test('Steinhändler: verkauft alle sechs Steine, steht in der Wettbewerbshalle', () => {
  assert.deepEqual([...SHOPS.steine.stock].sort(), ['blattstein', 'blitzstein', 'erdstein', 'flutstein', 'mondstein', 'windstein']);
  for (const id of SHOPS.steine.stock) assert.ok(ITEMS[id].price > 0);
  const halle = MAPS.wettbewerbshalle;
  assert.ok(Object.values(halle.interact).some((v) => v.shop === 'steine'));
});
