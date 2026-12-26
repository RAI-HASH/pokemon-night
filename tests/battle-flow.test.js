// Spielt Kämpfe im Terminal durch (mit simulierten Tasten): Wechsel, Beutel, PP, Fangen.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import { createMonster as erschaffe, maxHp, healAll, healBy, movesOf } from '../src/monsters/monster.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 }, ...mehr });

function fakeInput() {
  const queue = new Set();
  let dir = null;
  return {
    press: (n) => queue.add(n),
    dir: (d) => { dir = d; },
    consume: (n) => queue.delete(n),
    consumeDirPress: () => { const d = dir; dir = null; return d; },
    isDown: () => false,
  };
}

function setup({ party, enemy, items = {} }) {
  const state = { result: null, money: 0, caught: [] };
  const battle = new Battle({
    party,
    items,
    enemy,
    addCaught: (m) => { party.push(m); state.caught.push(m); return 'party'; },
    addMoney: (n) => { state.money += n; },
    onEnd: (r) => { state.result = r; },
  });
  const input = fakeInput();
  // A drücken, bis wieder ein Menü kommt (oder der Kampf endet)
  const skipText = (limit = 60) => {
    for (let i = 0; i < limit && battle.phase === 'text' && !state.result; i++) {
      input.press('a');
      battle.update(1, input);
    }
  };
  const press = (name) => { input.press(name); battle.update(0.016, input); };
  skipText();
  return { battle, input, state, skipText, press };
}

test('Wechseln: das gewählte Monster kämpft danach, der Gegner greift an', () => {
  const party = [createMonster('glimmo', 10), createMonster('laubi', 10)];
  const { battle, skipText, press } = setup({ party, enemy: createMonster('fluffo', 3) });
  assert.equal(battle.phase, 'menu');

  battle.menuIndex = 2;                         // Team
  press('a');
  assert.equal(battle.phase, 'party');
  battle.partyIndex = 1;
  press('a');
  skipText();
  assert.equal(battle.active.species, 'laubi');
  assert.equal(battle.phase, 'menu');
});

test('Wechsel auf das aktive oder ein besiegtes Monster wird abgelehnt', () => {
  const party = [createMonster('glimmo', 10), createMonster('laubi', 10)];
  party[1].hp = 0;
  const { battle, press } = setup({ party, enemy: createMonster('fluffo', 3) });
  battle.menuIndex = 2;
  press('a');
  battle.partyIndex = 0;
  press('a');
  assert.equal(battle.phase, 'party');          // geblieben
  battle.partyIndex = 1;
  press('a');
  assert.equal(battle.phase, 'party');
  assert.ok(battle.hintTime > 0);
});

test('Erzwungener Wechsel: nach einem K.o. muss ein anderes Monster gewählt werden', () => {
  const party = [createMonster('glimmo', 5), createMonster('laubi', 5)];
  party[0].hp = 1;
  const enemy = createMonster('fluffo', 50);    // viel stärker und schneller
  const realRandom = Math.random;
  Math.random = () => 0;                        // ungenaue Attacken treffen immer, sonst hängt der Test vom Zufall ab
  try {
    const { battle, state, skipText, press } = setup({ party, enemy });
    press('a');                                 // Kampf
    press('a');                                 // erste Attacke
    skipText();
    assert.equal(battle.phase, 'party');
    assert.equal(battle.forced, true);
    press('b');                                 // Abbrechen geht nicht
    assert.equal(battle.phase, 'party');
    battle.partyIndex = 1;
    press('a');
    skipText();
    assert.equal(battle.active.species, 'laubi');
    assert.equal(battle.phase, 'menu');
    assert.equal(state.result, null);
  } finally {
    Math.random = realRandom;
  }
});

test('Sind alle Monster besiegt, ist der Kampf verloren', () => {
  const party = [createMonster('glimmo', 5)];
  party[0].hp = 1;
  const realRandom = Math.random;
  Math.random = () => 0;                          // ungenaue Attacken treffen immer, sonst wäre der Test vom Zufall abhängig
  try {
    const { state, skipText, press } = setup({ party, enemy: createMonster('fluffo', 50) });
    press('a');
    press('a');
    skipText();
    assert.equal(state.result, 'lose');
  } finally {
    Math.random = realRandom;
  }
});

test('Attacken verbrauchen PP; bei 0 PP geht sie nicht mehr', () => {
  const party = [createMonster('glimmo', 30)];
  const { battle, skipText, press } = setup({ party, enemy: createMonster('fluffo', 2) });
  const before = party[0].pp[0];
  press('a');                                   // Kampf
  press('a');                                   // Rempler
  skipText();
  assert.equal(party[0].pp[0], before - 1);

  party[0].pp[0] = 0;
  battle.phase = 'moves';
  battle.moveIndex = 0;
  press('a');
  assert.equal(battle.phase, 'moves');          // wurde abgelehnt
  assert.ok(battle.hintTime > 0);
});

test('Sind alle PP leer, kämpft das Monster mit Notwehr', () => {
  const party = [createMonster('glimmo', 30)];
  party[0].pp = party[0].pp.map(() => 0);
  const { battle, skipText, press } = setup({ party, enemy: createMonster('fluffo', 2) });
  press('a');                                   // Kampf -> geht direkt los
  assert.equal(battle.phase, 'text');
  assert.match(battle.text, /Notwehr/);
  skipText();
});

test('Heiltrank: heilt, verbraucht einen Trank, kostet einen Zug', () => {
  const party = [createMonster('glimmo', 20)];
  party[0].hp = 5;
  const items = { heiltrank: 2 };
  const { battle, skipText, press } = setup({ party, enemy: createMonster('fluffo', 2), items });
  battle.menuIndex = 1;                         // Beutel
  press('a');
  assert.equal(battle.phase, 'bag');
  press('a');                                   // einziger Gegenstand: Heiltrank
  skipText();
  assert.equal(items.heiltrank, 1);
  assert.ok(party[0].hp > 5);
});

test('Heiltrank bei vollen KP wird nicht verbraucht', () => {
  const party = [createMonster('glimmo', 20)];
  const items = { heiltrank: 1 };
  const { battle, skipText, press } = setup({ party, enemy: createMonster('fluffo', 2), items });
  battle.menuIndex = 1;
  press('a');
  press('a');
  skipText();
  assert.equal(items.heiltrank, 1);
  assert.equal(battle.phase, 'menu');
});

test('Fangstein: bei Glück gefangen, Stein verbraucht, Kampf endet mit "caught"', () => {
  const party = [createMonster('glimmo', 20)];
  const enemy = createMonster('fluffo', 3);
  enemy.hp = 1;
  const items = { fangstein: 3 };
  const realRandom = Math.random;
  const { battle, state, skipText, press } = setup({ party, enemy, items });
  Math.random = () => 0;                        // der Wurf gelingt immer
  try {
    battle.menuIndex = 1;
    press('a');
    press('a');                                 // Fangstein
    skipText();
  } finally {
    Math.random = realRandom;
  }
  assert.equal(state.result, 'caught');
  assert.equal(items.fangstein, 2);
  assert.equal(state.caught.length, 1);
});

test('Sieg gibt Erfahrung und Münzen', () => {
  const party = [createMonster('glimmo', 30)];
  const enemy = createMonster('fluffo', 2);
  enemy.hp = 1;
  const { state, skipText, press } = setup({ party, enemy });
  press('a');
  press('a');
  skipText();
  assert.equal(state.result, 'win');
  assert.ok(state.money > 0);
});

test('Volle Heilung stellt auch die PP wieder her', () => {
  const m = createMonster('glimmo', 10);
  m.hp = 1;
  m.pp = m.pp.map(() => 0);
  healAll([m]);
  assert.equal(m.hp, maxHp(m));
  assert.deepEqual(m.pp, movesOf(m).map((mv) => mv.pp));
  assert.ok(m.pp.every((p) => p > 0));
});

test('healBy heilt nie über die maximalen KP', () => {
  const m = createMonster('laubi', 10);
  m.hp = maxHp(m) - 3;
  assert.equal(healBy(m, 50), 3);
  assert.equal(m.hp, maxHp(m));
});
