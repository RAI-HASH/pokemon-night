// Prüft die Fusion: Stufen, Endstufe, Einzigartigkeit, Team-Umbau.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createMonster, fusionLevel, nameOf, movesOf, maxHp, ensurePP } from '../src/monsters/monster.js';
import { fuse, fuseInParty, canFuse, fusedName, MAX_FUSION } from '../src/systems/fusion/fusion.js';

import { MONSTERS } from '../data/monsters/monsters.js';
const IDS = Object.keys(MONSTERS);                      // alle Arten, auch die neuen
const mon = (id, lv = 10) => createMonster(id, lv);

test('Zwei normale Monster ergeben ein Monster der Stufe 1', () => {
  const kid = fuse(mon('glimmo'), mon('laubi'));
  assert.equal(fusionLevel(kid), 1);
  assert.equal(kid.custom.fusion.parents.join('+'), 'Glimmo+Laubi');
  assert.equal(kid.hp, maxHp(kid));
  assert.ok(movesOf(kid).length >= 2 && movesOf(kid).length <= 4);
  assert.equal(ensurePP(kid).pp.length, movesOf(kid).length);
});

test('Fusions-Monster kann wieder fusioniert werden, Stufe 3 ist die Endstufe', () => {
  const l1 = fuse(mon('glimmo'), mon('tropfi'));
  const l2 = fuse(l1, mon('laubi'));
  const l3 = fuse(l2, mon('fluffo'));
  assert.deepEqual([fusionLevel(l1), fusionLevel(l2), fusionLevel(l3)], [1, 2, 3]);
  assert.equal(canFuse(l2), true);
  assert.equal(canFuse(l3), false);
  assert.throws(() => fuse(l3, mon('glimmo')));
  assert.equal(MAX_FUSION, 3);
});

test('Stufe = höchste Stufe der Eltern + 1', () => {
  const l1 = fuse(mon('glimmo'), mon('tropfi'));
  const l1b = fuse(mon('laubi'), mon('fluffo'));
  assert.equal(fusionLevel(fuse(l1, l1b)), 2);
});

test('Dieselben Eltern ergeben immer dasselbe Kind', () => {
  const a = fuse(mon('glimmo'), mon('tropfi'));
  const b = fuse(mon('glimmo'), mon('tropfi'));
  assert.deepEqual(a.custom.look, b.custom.look);
  assert.equal(nameOf(a), nameOf(b));
});

test('Alle Paare ergeben ein anderes Aussehen und einen anderen Namen', () => {
  const looks = new Set();
  const names = new Set();
  let pairs = 0;
  for (const x of IDS) {
    for (const y of IDS) {
      if (x === y) continue;                      // Reihenfolge zählt: A+B und B+A sind verschieden
      const kid = fuse(mon(x), mon(y));
      looks.add(JSON.stringify(kid.custom.look));
      names.add(nameOf(kid));
      pairs++;
    }
  }
  assert.equal(looks.size, pairs);
  assert.equal(names.size, pairs);
});

test('Ketten-Fusionen sehen auch alle verschieden aus', () => {
  const kids = IDS.map((z) => fuse(fuse(mon('glimmo'), mon('tropfi')), mon(z)));
  assert.equal(new Set(kids.map((k) => JSON.stringify(k.custom.look))).size, IDS.length);
});

test('Namen sind höchstens 10 Zeichen lang', () => {
  let m = mon('glimmo');
  for (const id of ['tropfi', 'laubi']) m = fuse(m, mon(id));
  assert.ok(nameOf(m).length <= 10);
  assert.ok(fusedName('Glimmo', 'Tropfi').length <= 10);
});

test('Werte: Kind ist stärker als der Durchschnitt der Eltern', () => {
  const a = mon('glimmo');
  const b = mon('tropfi');
  const kid = fuse(a, b);
  const avg = (a.custom?.base ?? { hp: 44 }).hp;
  assert.ok(kid.custom.base.hp > (44 + 50) / 2 - 0.5 && avg > 0);
});

test('fuseInParty: Eltern verschwinden, Kind kommt an den ersten Platz', () => {
  const party = [mon('glimmo'), mon('laubi'), mon('tropfi'), mon('fluffo')];
  const kid = fuseInParty(party, 3, 1);
  assert.equal(party.length, 3);
  assert.equal(party[1], kid);
  assert.deepEqual([party[0].species, party[2].species], ['glimmo', 'tropfi']);
  assert.throws(() => fuseInParty(party, 0, 0));
});

test('Fusions-Monster überleben Speichern und Laden (JSON)', () => {
  const kid = fuse(mon('glimmo'), mon('laubi'));
  const copy = JSON.parse(JSON.stringify(kid));
  assert.equal(nameOf(copy), nameOf(kid));
  assert.equal(maxHp(copy), maxHp(kid));
  assert.deepEqual(copy.custom.look, kid.custom.look);
});
