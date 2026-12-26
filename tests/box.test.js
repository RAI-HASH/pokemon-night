// Box: einlagern, holen, tauschen und die Schutzregeln.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createMonster } from '../src/monsters/monster.js';
import { canDeposit, canWithdraw, deposit, withdraw, swap, MAX_PARTY } from '../src/systems/box/box.js';

const mon = (id, lv = 5) => createMonster(id, lv);

test('Einlagern verschiebt ein Monster vom Team in die Box', () => {
  const party = [mon('glimmo'), mon('tropfi')];
  const box = [];
  const m = deposit(party, box, 1);
  assert.equal(m.species, 'tropfi');
  assert.equal(party.length, 1);
  assert.deepEqual(box.map((x) => x.species), ['tropfi']);
});

test('Das letzte Monster kann nicht eingelagert werden', () => {
  const party = [mon('glimmo')];
  assert.equal(canDeposit(party, 0).ok, false);
  assert.equal(deposit(party, [], 0), null);
  assert.equal(party.length, 1);
});

test('Das letzte kampffähige Monster bleibt im Team', () => {
  const fit = mon('glimmo');
  const down = mon('tropfi');
  down.hp = 0;
  const party = [fit, down];
  assert.equal(canDeposit(party, 0).ok, false);   // fit darf nicht gehen, sonst bliebe nur ein besiegtes
  assert.equal(canDeposit(party, 1).ok, true);    // das besiegte darf gehen
});

test('Holen: nur wenn im Team noch Platz ist', () => {
  const party = Array.from({ length: MAX_PARTY }, () => mon('fluffo'));
  const box = [mon('laubi')];
  assert.equal(canWithdraw(party, box, 0).ok, false);
  party.pop();
  const m = withdraw(party, box, 0);
  assert.equal(m.species, 'laubi');
  assert.equal(party.length, MAX_PARTY);
  assert.equal(box.length, 0);
});

test('Tauschen geht auch bei vollem Team und behält die Reihenfolge', () => {
  const party = Array.from({ length: MAX_PARTY }, (_, i) => mon('fluffo', 5 + i));
  const box = [mon('zappel', 9)];
  assert.equal(swap(party, box, 2, 0), true);
  assert.equal(party[2].species, 'zappel');
  assert.equal(box[0].level, 7);
  assert.equal(party.length, MAX_PARTY);
});

test('Tauschen gegen ein besiegtes Monster ist verboten, wenn sonst keins fit wäre', () => {
  const party = [mon('glimmo')];
  const down = mon('tropfi');
  down.hp = 0;
  const box = [down];
  assert.equal(swap(party, box, 0, 0), false);
  assert.equal(party[0].species, 'glimmo');
});

test('Ungültige Plätze machen nichts kaputt', () => {
  const party = [mon('glimmo'), mon('tropfi')];
  const box = [];
  assert.equal(deposit(party, box, 5), null);
  assert.equal(withdraw(party, box, 0), null);
  assert.equal(swap(party, box, 0, 3), false);
  assert.equal(party.length, 2);
});
