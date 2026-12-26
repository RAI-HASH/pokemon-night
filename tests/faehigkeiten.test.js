// Tests für Fähigkeiten (passive Vorteile im Kampf).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import { createMonster as erschaffe, maxHp } from '../src/monsters/monster.js';

// Gleiche Anlagen für alle Test-Monster, damit Vergleiche nur die Fähigkeit messen (Anlagen sind sonst zufällig)
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 8, atk: 8, def: 8, spd: 8 }, ...mehr });
import { MONSTERS } from '../src/monsters/registry.js';
import { abilityOf, abilityIdOf } from '../src/monsters/ability.js';
import { calcDamage, effSpeed, isImmune, contactStatus, rollStatus, statusBlock, abilityFactor } from '../src/battle/battle-logic.js';
import { ABILITIES, ABILITY_BY_TYPE, CONTACT } from '../data/monsters/faehigkeiten.js';
import { MOVES } from '../data/moves/moves.js';
import { TYPES } from '../data/types/types.js';

const hi = () => 0.99;
const lo = () => 0;
const play = (gen) => { const out = []; for (const s of gen) { s.apply?.(); if (s.text) out.push(s.text); } return out; };
const battleOf = (p, e, weather = 'klar', rng = lo) => new Battle({ party: [p], items: {}, enemy: e, weather, addCaught: () => 'party', addMoney() {}, onEnd() {}, rng });
const withAbility = (m, id) => { m.custom = { ...MONSTERS[m.species], ability: id }; return m; };   // Art-Daten mit fester Fähigkeit

test('Jede Art und jeder Typ hat eine gültige Fähigkeit', () => {
  for (const t of Object.keys(TYPES)) {
    assert.ok(ABILITY_BY_TYPE[t]?.length >= 1, t);
    for (const id of ABILITY_BY_TYPE[t]) assert.ok(ABILITIES[id], id);
  }
  for (const id of Object.keys(CONTACT)) assert.ok(ABILITIES[id]);
  const seen = new Set();
  for (const id of Object.keys(MONSTERS)) {
    const a = abilityOf(createMonster(id, 5));
    assert.ok(a.name && a.text, id);
    seen.add(a.id);
  }
  assert.equal(seen.size, Object.keys(ABILITIES).length, 'alle Fähigkeiten kommen vor');
  assert.equal(abilityIdOf(MONSTERS.fluffo), abilityIdOf(MONSTERS.fluffo), 'immer dieselbe');
  assert.equal(abilityIdOf({ name: 'X', type: 'normal', ability: 'statik' }), 'statik', 'eigene Wahl der Art');
});

test('Dickfell, Notkraft, Frostpanzer ändern den Schaden', () => {
  const att = createMonster('fluffo', 20);
  const plain = withAbility(createMonster('kiesel', 20), 'statik');
  const thick = withAbility(createMonster('kiesel', 20), 'dickfell');
  const dmg = (d) => calcDamage(att, d, MOVES.rempler, () => 0.5).damage;
  assert.ok(dmg(thick) < dmg(plain));
  const strong = withAbility(createMonster('fluffo', 20), 'notkraft');
  const base = abilityFactor(strong, plain, MOVES.rempler);
  strong.hp = Math.floor(maxHp(strong) / 3) - 1;
  assert.equal(base, 1);
  assert.equal(abilityFactor(strong, plain, MOVES.rempler), 1.3);
  const frost = withAbility(createMonster('kiesel', 20), 'frostpanzer');
  assert.equal(abilityFactor(att, frost, MOVES.funken), 0.7);
  assert.equal(abilityFactor(att, frost, MOVES.rempler), 1);
});

test('Windlauf macht schneller, Lähmung halbiert weiterhin', () => {
  const a = withAbility(createMonster('fluffo', 20, { anlagen: { hp: 8, atk: 8, def: 8, spd: 8 } }), 'statik');
  const b = withAbility(createMonster('fluffo', 20, { anlagen: { hp: 8, atk: 8, def: 8, spd: 8 } }), 'windlauf');
  assert.ok(Math.abs(effSpeed(b) / effSpeed(a) - 1.15) < 1e-9);
  b.status = 'laehmung';
  assert.ok(Math.abs(effSpeed(b) / effSpeed(a) - 0.575) < 1e-9);
});

test('Spukschleier und Frostpanzer schützen vor Zuständen', () => {
  const geist = withAbility(createMonster('kiesel', 10), 'spukschleier');
  const frost = withAbility(createMonster('kiesel', 10), 'frostpanzer');
  assert.equal(isImmune(geist, 'schlaf'), true);
  assert.equal(isImmune(geist, 'gift'), false);
  assert.equal(isImmune(frost, 'brand'), true);
  assert.equal(statusBlock(MOVES.schlummerlied, geist), 'immun');
  assert.equal(rollStatus(MOVES.funken, frost, lo), null);
});

test('Berührung: Flammenhaut, Giftdorn, Statik schlagen zurück (30 %), nur bei Schadensattacken', () => {
  const att = withAbility(createMonster('fluffo', 10), 'statik');
  for (const [id, kind] of Object.entries(CONTACT)) {
    const def = withAbility(createMonster('kiesel', 10), id);
    const a = withAbility(createMonster('fluffo', 10), 'dickfell');
    assert.equal(contactStatus(a, def, MOVES.rempler, lo), kind, id);
    assert.equal(contactStatus(a, def, MOVES.rempler, hi), null);
    assert.equal(contactStatus(a, def, MOVES.giftwolke, lo), null, 'Status-Attacken berühren nicht');
  }
  assert.equal(contactStatus(att, withAbility(createMonster('kiesel', 10), 'giftdorn'), MOVES.rempler, lo), 'gift');
});

test('Kampf: Giftdorn vergiftet den Angreifer mit Text', () => {
  const me = withAbility(createMonster('fluffo', 15), 'dickfell');
  const foe = withAbility(createMonster('kiesel', 15), 'giftdorn');
  foe.hp = maxHp(foe);
  const t = play(battleOf(me, foe).attack('player', MOVES.rempler, -1));
  assert.ok(t.some((x) => /Giftdorn von .* wirkt/.test(x)), t.join('|'));
  assert.equal(me.status, 'gift');
});

test('Regenfreund heilt im Regen am Rundenende, sonst nicht', () => {
  const me = withAbility(createMonster('tropfi', 15), 'regenfreund');
  const foe = withAbility(createMonster('kiesel', 15), 'dickfell');
  me.hp = 5;
  play(battleOf(me, foe, 'regen').residual());
  assert.equal(me.hp, 5 + Math.max(1, Math.floor(maxHp(me) / 16)));
  const dry = withAbility(createMonster('tropfi', 15), 'regenfreund');
  dry.hp = 5;
  play(battleOf(dry, foe, 'klar').residual());
  assert.equal(dry.hp, 5);
});

test('Schattenhaut: Angriff geht bei Pech (10 %) daneben', () => {
  const me = withAbility(createMonster('fluffo', 15), 'dickfell');
  const foe = withAbility(createMonster('kiesel', 15), 'schattenhaut');
  const before = foe.hp;
  const t = play(battleOf(me, foe, 'klar', lo).attack('player', MOVES.rempler, -1));   // rng 0 < 0.1 → ausgewichen
  assert.ok(t.some((x) => /daneben/.test(x)));
  assert.equal(foe.hp, before);
});
