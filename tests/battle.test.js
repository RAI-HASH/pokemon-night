// Tests für Monster und Kampf-Rechnung. Ausführen:  npm test   (oder: node --test tests/)

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createMonster as erschaffe, gainXp, maxHp, xpForLevel, xpProgress, healAll, MAX_LEVEL } from '../src/monsters/monster.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 }, ...mehr });
import { typeFactor, calcDamage, catchChance, xpReward, fleeSucceeds, pickEncounter } from '../src/battle/battle-logic.js';
import { MOVES } from '../data/moves/moves.js';

const never = () => 0.99;   // kein Volltreffer, höchster Schwankungswert
const always = () => 0;     // immer Volltreffer

test('neues Monster startet mit vollen KP', () => {
  const m = createMonster('glimmo', 5);
  assert.equal(m.hp, maxHp(m));
  assert.equal(m.xp, xpForLevel(5));
});

test('Typen: Feuer schlägt Pflanze, Wasser löscht Feuer, sonst normal', () => {
  assert.equal(typeFactor('feuer', 'pflanze'), 2);
  assert.equal(typeFactor('wasser', 'feuer'), 2);
  assert.equal(typeFactor('feuer', 'wasser'), 0.5);
  assert.equal(typeFactor('normal', 'feuer'), 1);
});

test('sehr effektive Attacke macht mehr Schaden', () => {
  const att = createMonster('glimmo', 10);
  const grass = createMonster('laubi', 10);
  const water = createMonster('tropfi', 10);
  const strong = calcDamage(att, grass, MOVES.funken, never).damage;
  const weak = calcDamage(att, water, MOVES.funken, never).damage;
  assert.ok(strong > weak, `${strong} sollte größer sein als ${weak}`);
});

test('Schaden ist immer mindestens 1; Volltreffer macht mehr', () => {
  const att = createMonster('fluffo', 1);
  const def = createMonster('tropfi', 50);
  assert.ok(calcDamage(att, def, MOVES.rempler, never).damage >= 1);
  const a = createMonster('glimmo', 20);
  const d = createMonster('fluffo', 20);
  assert.ok(calcDamage(a, d, MOVES.funken, always).damage > calcDamage(a, d, MOVES.funken, never).damage);
});

test('Fangchance steigt, wenn das Monster verletzt ist, und bleibt zwischen 5 % und 95 %', () => {
  const m = createMonster('fluffo', 5);
  const full = catchChance(m);
  m.hp = 1;
  const low = catchChance(m);
  assert.ok(low > full);
  assert.ok(full >= 0.05 && low <= 0.95);
});

test('Level-Aufstieg: Level steigt, KP wachsen mit', () => {
  const m = createMonster('glimmo', 5);
  const before = maxHp(m);
  const { levelsGained } = gainXp(m, xpForLevel(7) - m.xp);
  assert.equal(levelsGained, 2);
  assert.equal(m.level, 7);
  assert.ok(maxHp(m) > before);
  assert.equal(m.hp, maxHp(m));
});

test('Level 100 ist die Obergrenze', () => {
  const m = createMonster('laubi', 99);
  gainXp(m, 10 ** 9);
  assert.equal(m.level, MAX_LEVEL);
  assert.equal(xpProgress(m), 1);
});

test('Erfahrungs-Belohnung ist mindestens 1 und wächst mit dem Level', () => {
  assert.ok(xpReward(createMonster('fluffo', 1)) >= 1);
  assert.ok(xpReward(createMonster('fluffo', 20)) > xpReward(createMonster('fluffo', 5)));
});

test('Flucht klappt immer, wenn man schneller ist', () => {
  const fast = createMonster('glimmo', 20);
  const slow = createMonster('tropfi', 5);
  assert.equal(fleeSucceeds(fast, slow, () => 0.99), true);
});

test('Begegnungs-Tabelle: Art und Level kommen aus der Tabelle', () => {
  const table = [{ species: 'fluffo', min: 2, max: 4, weight: 1 }];
  for (let i = 0; i < 20; i++) {
    const e = pickEncounter(table);
    assert.equal(e.species, 'fluffo');
    assert.ok(e.level >= 2 && e.level <= 4);
  }
});

test('Heilen füllt alle KP auf', () => {
  const party = [createMonster('glimmo', 5), createMonster('laubi', 5)];
  party.forEach((m) => (m.hp = 0));
  healAll(party);
  assert.ok(party.every((m) => m.hp === maxHp(m)));
});
