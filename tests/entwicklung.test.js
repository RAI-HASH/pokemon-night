// Tests für Entwicklungen: Level-Schwelle, Werte nach der Entwicklung, Abbrechen, Szene.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createMonster, maxHp, movesOf } from '../src/monsters/monster.js';
import { evolutionFor, pendingEvolutions, evolve, declineEvolution } from '../src/monsters/evolution.js';
import { EvolutionScene } from '../src/ui/evolution-scene.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { syncDex, stateOf } from '../src/systems/dex/dex.js';

const input = (...keys) => ({ consume: (k) => keys.includes(k) });

test('Entwicklungs-Daten: Ziel und Quelle passen zusammen, Level sind sinnvoll und steigen', () => {
  let n = 0;
  for (const [id, sp] of Object.entries(MONSTERS)) {
    if (!sp.evolvesFrom || sp.evolvesFrom.stone) continue;                // Stein-Entwicklungen: eigener Test unten
    n++;
    const from = MONSTERS[sp.evolvesFrom.id];
    assert.ok(from, `${id}: Vorstufe ${sp.evolvesFrom.id} fehlt`);
    assert.ok(from.evolvesTo.includes(id), `${id}: nicht in evolvesTo der Vorstufe`);
    assert.ok(sp.evolvesFrom.level >= 10 && sp.evolvesFrom.level <= 70, `${id}: Level`);
    const from2 = from.evolvesFrom;
    if (from2) assert.ok(sp.evolvesFrom.level > from2.level, `${id}: zweite Stufe kommt später`);
    const total = (b) => b.hp + b.atk + b.def + b.spd;
    assert.ok(total(sp.base) > total(from.base), `${id}: stärker als die Vorstufe`);
  }
  assert.ok(n >= 6);
});

test('Zunderfux entwickelt sich erst ab Level 24 (und danach ab 40 weiter)', () => {
  const m = createMonster('zunderfux', 23);
  assert.equal(evolutionFor(m), null);
  m.level = 24;
  assert.equal(evolutionFor(m), 'brandjaeger');
  evolve(m, 'brandjaeger');
  assert.equal(evolutionFor(m), null, 'Level 24 reicht für Stufe 3 nicht');
  m.level = 40;
  assert.equal(evolutionFor(m), 'glutalpha');
});

test('Monster ohne Entwicklung und Fusionen entwickeln sich nie', () => {
  assert.equal(evolutionFor(createMonster('finsterhirsch', 99)), null);
  const fused = createMonster('zunderfux', 50);
  fused.custom = { name: 'X' };
  assert.equal(evolutionFor(fused), null);
});

test('Entwicklung: neue Art, mehr KP (Zuwachs sofort), Attacken füllen freie Plätze', () => {
  const m = createMonster('zunderfux', 24);
  m.moves = ['biss'];                      // drei Plätze frei
  m.pp = [25];
  const before = maxHp(m);
  m.hp = before - 5;
  const learned = evolve(m, 'brandjaeger');
  assert.equal(m.species, 'brandjaeger');
  assert.ok(maxHp(m) > before);
  assert.equal(m.hp, Math.min(maxHp(m), before - 5 + (maxHp(m) - before)));
  assert.ok(learned.length >= 1 && m.moves.length === 1 + learned.length && m.moves.length <= 4);
  assert.equal(m.pp.length, m.moves.length);
  assert.equal(movesOf(m).length, m.moves.length);
  assert.ok(learned.every((id) => MONSTERS.brandjaeger.learnset.some(([lv, x]) => x === id && lv <= 24)));
});

test('Volle Attacken-Liste bleibt unverändert', () => {
  const m = createMonster('zunderfux', 30);
  m.moves = ['biss', 'rempler', 'funken', 'kratzer'];
  m.pp = [25, 35, 25, 30];
  assert.deepEqual(evolve(m, 'brandjaeger'), []);
  assert.equal(m.moves.length, 4);
});

test('Abbrechen: erst beim nächsten Level wieder angeboten', () => {
  const m = createMonster('klippkrab', 26);
  assert.equal(evolutionFor(m), 'felsenscherer');
  declineEvolution(m);
  assert.equal(evolutionFor(m), null);
  m.level = 27;
  assert.equal(evolutionFor(m), 'felsenscherer');
});

test('Szene: Leuchten, Entwicklung, Text, weiter; Dex trägt die neue Art ein', () => {
  const party = [createMonster('laternix', 25), createMonster('fluffo', 25), createMonster('zunderfux', 24)];
  const flags = {};
  let done = false;
  const scene = new EvolutionScene();
  assert.equal(scene.start(party, { onEvolved: () => syncDex(flags, party), onDone: () => { done = true; } }), true);
  assert.equal(scene.active, true);
  scene.update(5, input());                                // Leuchten vorbei
  assert.equal(party[0].species, 'irrlichtwaechter');
  assert.equal(stateOf(flags, 'irrlichtwaechter'), 'caught');
  for (let i = 0; i < 6 && scene.cur.mon === party[0]; i++) scene.update(0.1, input('a'));
  assert.equal(scene.cur.mon, party[2], 'nächstes Monster');
  scene.update(0.2, input('b'));                           // abbrechen
  assert.equal(party[2].species, 'zunderfux');
  assert.equal(party[2].evoDeclined, 24);
  scene.update(0.2, input('a'));
  assert.equal(scene.active, false);
  assert.equal(done, true);
  assert.deepEqual(pendingEvolutions(party), []);
});

test('Szene startet nicht, wenn nichts zu tun ist', () => {
  const scene = new EvolutionScene();
  assert.equal(scene.start([createMonster('finsterhirsch', 50)]), false);
  assert.equal(scene.active, false);
});
