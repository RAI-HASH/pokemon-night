// Trainer-Kämpfe: mehrere Gegner-Monster, kein Fangen, keine Flucht, Belohnung.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import { createMonster } from '../src/monsters/monster.js';

function setup(enemyTeam, party = [createMonster('glimmo', 40)], items = { fangstein: 2 }) {
  const state = { result: null, money: 0, caught: 0 };
  const [first, ...queue] = enemyTeam;
  const battle = new Battle({
    party, items, enemy: first,
    trainer: { name: 'Test-Trainer', queue, reward: 500 },
    addCaught: () => { state.caught++; return 'party'; },
    addMoney: (n) => { state.money += n; },
    onEnd: (r) => { state.result = r; },
  });
  let pressed = null;
  const input = { consume: (n) => (pressed === n ? ((pressed = null), true) : false), consumeDirPress: () => null, isDown: () => false };
  const press = (n) => { pressed = n; battle.update(0.016, input); };
  const skip = (limit = 80) => { for (let i = 0; i < limit && battle.phase === 'text' && !state.result; i++) { pressed = 'a'; battle.update(1, input); } };
  skip();
  return { battle, state, press, skip, items };
}

test('Trainer schickt nach dem ersten Monster das zweite los', () => {
  const weak = [createMonster('fluffo', 2), createMonster('laubi', 2)];
  weak.forEach((m) => { m.hp = 1; });
  const { battle, state, press, skip } = setup(weak);
  press('a'); press('a'); skip();                         // Kampf -> Attacke
  assert.equal(battle.enemy.species, 'laubi');
  assert.equal(state.result, null);
  assert.equal(battle.phase, 'menu');
  press('a'); press('a'); skip();
  assert.equal(state.result, 'win');
  assert.equal(state.money, 500);                         // nur die Trainer-Belohnung
});

test('Trainer-Monster kann man nicht fangen (Stein bleibt im Beutel)', () => {
  const { battle, state, press, skip, items } = setup([createMonster('fluffo', 5)]);
  battle.menuIndex = 1; press('a'); press('a'); skip();   // Beutel -> Fangstein
  assert.equal(items.fangstein, 2);
  assert.equal(state.caught, 0);
  assert.equal(battle.phase, 'menu');
});

test('Vor einem Trainer kann man nicht fliehen', () => {
  const { battle, state, press, skip } = setup([createMonster('fluffo', 5)]);
  battle.menuIndex = 3; press('a'); skip();
  assert.equal(state.result, null);
  assert.equal(battle.phase, 'menu');
});
