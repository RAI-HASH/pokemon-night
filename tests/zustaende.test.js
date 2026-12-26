// Tests für Kampf-Zustände: Gift, Verbrennung, Lähmung, Schlaf und die Heilmittel.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import { createMonster as erschaffe, maxHp, healAll, nameOf } from '../src/monsters/monster.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 }, ...mehr });
import { calcDamage, rollStatus, applyStatus, statusDamage, actCheck, effSpeed, statusChance } from '../src/battle/battle-logic.js';
import { MOVES } from '../data/moves/moves.js';
import { ITEMS } from '../data/items/items.js';
import { SHOPS } from '../data/items/shops.js';
import { STATUS, TYPE_STATUS } from '../data/moves/status.js';

const hi = () => 0.99;
const lo = () => 0;

function battleOf(party, enemy, items = {}, rng = hi) {
  return new Battle({ party, items, enemy, addCaught: () => 'party', addMoney: () => {}, onEnd: () => {}, rng });
}
const texts = (gen) => {                           // spielt ein Drehbuch durch und führt jeden Schritt aus
  const out = [];
  for (const s of gen) { s.apply?.(); if (s.text) out.push(s.text); }
  return out;
};

test('Jeder Typ mit Zustand hat Namen, und jede Attacke hat eine Chance zwischen 0 und 30 %', () => {
  for (const kind of Object.values(TYPE_STATUS)) assert.ok(STATUS[kind], kind);
  assert.equal(statusChance(MOVES.funken), 0.1);
  assert.equal(statusChance(MOVES.flammenwurf), 0.2);
  assert.equal(statusChance(MOVES.infernostoss), 0.3);
  assert.equal(statusChance(MOVES.rempler), 0);
});

test('rollStatus: Chance, Schutz-Typen, kein zweiter Zustand', () => {
  const laubi = createMonster('laubi', 10);          // Pflanze
  const glimmo = createMonster('glimmo', 10);        // Feuer
  assert.equal(rollStatus(MOVES.funken, laubi, lo), 'brand');
  assert.equal(rollStatus(MOVES.funken, laubi, hi), null);
  assert.equal(rollStatus(MOVES.funken, glimmo, lo), null, 'Feuer brennt nicht');
  applyStatus(laubi, 'gift');
  assert.equal(rollStatus(MOVES.funken, laubi, lo), null, 'schon ein Zustand');
});

test('Gift 1/8, Verbrennung 1/16, Verbrennung schwächt, Lähmung macht langsam', () => {
  const m = createMonster('fluffo', 30);
  const max = maxHp(m);
  applyStatus(m, 'gift');
  assert.equal(statusDamage(m), Math.floor(max / 8));
  applyStatus(m, 'brand');
  assert.equal(statusDamage(m), Math.floor(max / 16));
  const foe = createMonster('tropfi', 30);
  const plain = createMonster('glimmo', 30);
  const burnt = createMonster('glimmo', 30, { anlagen: plain.anlagen });   // gleiche Anlagen: nur der Brand zählt
  applyStatus(burnt, 'brand');
  assert.ok(calcDamage(burnt, foe, MOVES.rempler, hi).damage < calcDamage(plain, foe, MOVES.rempler, hi).damage);
  const fast = createMonster('glimmo', 30);
  const spd = effSpeed(fast);
  applyStatus(fast, 'laehmung');
  assert.equal(effSpeed(fast), spd * 0.5);
});

test('Schlaf zählt herunter, dann wacht das Monster auf', () => {
  const m = createMonster('glimmo', 10);
  applyStatus(m, 'schlaf', lo);                      // genau 1 Runde
  assert.equal(m.sleep, 1);
  assert.equal(actCheck(m, hi), 'wakes');
  assert.equal(m.status, null);
  applyStatus(m, 'schlaf', hi);                      // 3 Runden
  assert.equal(m.sleep, 3);
  assert.equal(actCheck(m), 'sleeps');
  assert.equal(actCheck(m), 'sleeps');
  assert.equal(actCheck(m), 'wakes');
});

test('Lähmung: manchmal kann das Monster nicht angreifen', () => {
  const m = createMonster('glimmo', 10);
  applyStatus(m, 'laehmung');
  assert.equal(actCheck(m, lo), 'paralyzed');
  assert.equal(actCheck(m, hi), 'ok');
});

test('Im Kampf: eine Attacke kann den Zustand auslösen, und er steht im Text', () => {
  const me = createMonster('glimmo', 30);
  const foe = createMonster('laubi', 30);
  const b = battleOf([me], foe, {}, lo);             // lo: alles klappt (auch Zustand), aber Volltreffer: egal
  const t = texts(b.attack('player', MOVES.flammenwurf, -1));
  assert.ok(t.some((x) => x.includes('verbrannt')), t.join(' | '));
  assert.equal(foe.status, 'brand');
});

test('Rundenende: Gift tut weh, und besiegt werden räumt den Zustand auf', () => {
  const me = createMonster('glimmo', 30);
  const foe = createMonster('tropfi', 30);
  applyStatus(me, 'gift');
  const before = me.hp;
  const b = battleOf([me], foe);
  const t = texts(b.residual());
  assert.ok(t[0].includes('Gift'));
  assert.equal(me.hp, before - Math.floor(maxHp(me) / 8));
  me.hp = 1;
  const t2 = texts(b.residual());
  assert.ok(t2.some((x) => x.includes('besiegt')));
  assert.equal(me.status, null);
});

test('Schlafendes Monster greift nicht an', () => {
  const me = createMonster('glimmo', 30);
  const foe = createMonster('tropfi', 30);
  applyStatus(me, 'schlaf', hi);
  const hp = foe.hp;
  const t = texts(battleOf([me], foe).attack('player', MOVES.rempler, -1));
  assert.ok(t[0].includes('schläft'));
  assert.equal(foe.hp, hp);
});

test('Heilmittel: Gegengift heilt Gift (kostet einen Zug), falsches Mittel wirkt nicht', () => {
  const me = createMonster('glimmo', 30);
  applyStatus(me, 'gift');
  const items = { gegengift: 1, brandsalbe: 1 };
  const b = battleOf([me], createMonster('tropfi', 5), items);
  const none = texts(b.useItem('brandsalbe'));
  assert.ok(none[0].includes('hilft'));
  assert.equal(items.brandsalbe, 1, 'nicht verbraucht');
  assert.equal(me.status, 'gift');
  const ok = texts(b.useItem('gegengift'));
  assert.ok(ok.some((x) => x.includes('nicht mehr vergiftet')));
  assert.equal(items.gegengift, 0);
  assert.equal(me.status, null);
});

test('Hyperheiler heilt jeden Zustand; Pflegehaus heilt alle Zustände', () => {
  assert.equal(ITEMS.hyperheiler.cures, 'all');
  const me = createMonster('glimmo', 30);
  for (const k of Object.keys(STATUS)) {
    applyStatus(me, k);
    const items = { hyperheiler: 1 };
    const b = battleOf([me], createMonster('tropfi', 5), items);
    texts(b.useItem('hyperheiler'));
    assert.equal(me.status, null, k);
  }
  applyStatus(me, 'brand');
  healAll([me]);
  assert.equal(me.status, null);
});

test('Laden verkauft alle Heilmittel', () => {
  for (const id of ['gegengift', 'brandsalbe', 'lockerpuder', 'weckglocke', 'hyperheiler']) {
    assert.ok(SHOPS.laden.stock.includes(id), id);
    assert.equal(ITEMS[id].kind, 'cure');
  }
});

test('Ganzer Kampf mit Zustand läuft durch (Tasten), Schlaf endet nach dem Kampf', () => {
  const me = createMonster('glimmo', 40);
  const foe = createMonster('fluffo', 3);
  applyStatus(me, 'schlaf', hi);
  const done = [];
  const b = new Battle({ party: [me], items: {}, enemy: foe, addCaught: () => 'party', addMoney: () => {}, onEnd: (r) => done.push(r), rng: lo });
  const input = { consume: (n) => n === 'a', consumeDirPress: () => null, isDown: () => false };
  for (let i = 0; i < 400 && !done.length; i++) {
    b.update(1, input);
    if (b.phase === 'menu') { b.menuIndex = 0; }
  }
  assert.deepEqual(done, ['win']);
  assert.notEqual(me.status, 'schlaf');
});
