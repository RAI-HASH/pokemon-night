// Attacken lernen: Start-Attacken je Level, Lernen beim Aufstieg, Ersetzen, Treffsicherheit.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import {
  createMonster, movesOf, ensureMoves, newMovesBetween, gainXp, xpForLevel, ensurePP,
} from '../src/monsters/monster.js';
import { MOVES } from '../data/moves/moves.js';
import { evolve, evolutionFor } from '../src/monsters/evolution.js';
import { MONSTERS } from '../src/monsters/registry.js';

test('Neues Monster kennt die letzten 4 Attacken seiner Lernliste für sein Level', () => {
  assert.deepEqual(createMonster('glimmo', 5).moves, ['rempler', 'funken']);
  assert.deepEqual(createMonster('glimmo', 12).moves, ['rempler', 'funken', 'kratzer', 'glutball']);
  assert.deepEqual(createMonster('glimmo', 30).moves, ['kratzer', 'glutball', 'biss', 'flammenwurf']);
  assert.equal(createMonster('glimmo', 50).moves.length, 4);
  assert.equal(createMonster('glimmo', 50).moves.at(-1), 'infernostoss');
});

test('Alle Attacken in den Lernlisten gibt es wirklich', () => {
  for (const [id, sp] of Object.entries(MONSTERS)) {
    for (const [lv, mv] of sp.learnset) {
      assert.ok(MOVES[mv], `${id}: Attacke ${mv} fehlt`);
      assert.ok(lv >= 1);
    }
  }
});

test('Alter Spielstand ohne moves bekommt die Attacken nachgetragen', () => {
  const old = { species: 'tropfi', level: 8, xp: 512, hp: 20, pp: [35, 25] };
  ensureMoves(old);
  assert.deepEqual(old.moves, ['rempler', 'spritzer', 'kratzer']);
  ensurePP(old);
  assert.equal(old.pp.length, 3);
});

test('newMovesBetween findet nur neue Attacken im Level-Bereich', () => {
  const m = createMonster('glimmo', 6);
  assert.deepEqual(newMovesBetween(m, 6, 7), ['kratzer']);
  assert.deepEqual(newMovesBetween(m, 6, 12), ['kratzer', 'glutball']);
  assert.deepEqual(newMovesBetween(m, 12, 13), []);
});

function fightUntilWin(m, enemyLevel = 5, answers = [], extra = [], onEvolve = null) {
  const enemy = createMonster('fluffo', enemyLevel);
  enemy.hp = 1;
  const state = { result: null };
  const battle = new Battle({
    party: [m, ...extra], items: {}, enemy, onEvolve, addCaught: () => 'party', addMoney: () => {}, onEnd: (r) => { state.result = r; },
  });
  let pressed = null;
  let dir = null;
  const input = {
    consume: (n) => (pressed === n ? ((pressed = null), true) : false),
    consumeDirPress: () => { const d = dir; dir = null; return d; },
    isDown: () => false,
  };
  const tap = (n) => { pressed = n; battle.update(1, input); };
  let guard = 0;
  while (!state.result && guard++ < 300) {
    if (battle.phase === 'text') tap('a');
    else if (battle.phase === 'menu') { battle.menuIndex = 0; tap('a'); }
    else if (battle.phase === 'moves') tap('a');
    else if (battle.phase === 'forget') {
      const choice = answers.shift();
      battle.forgetIndex = choice;
      tap(choice === 4 ? 'b' : 'a');
    }
  }
  return { battle, state };
}

test('Level-Aufstieg mit freiem Platz: Attacke wird einfach gelernt', () => {
  const m = createMonster('glimmo', 6);
  m.xp = xpForLevel(7) - 1;                     // der Sieg bringt Level 7
  fightUntilWin(m, 5);
  assert.equal(m.level >= 7, true);
  assert.ok(m.moves.includes('kratzer'));
  assert.equal(m.pp.length, m.moves.length);
});

test('Bei 4 Attacken: Auswahl, welche vergessen wird', () => {
  const m = createMonster('glimmo', 17);        // kennt rempler, funken, kratzer, glutball
  m.xp = xpForLevel(18) - 1;
  assert.equal(m.moves.length, 4);
  fightUntilWin(m, 5, [0]);                     // Rempler vergessen, Biss lernen
  assert.ok(m.level >= 18);
  assert.ok(m.moves.includes('biss'));
  assert.ok(!m.moves.includes('rempler'));
  assert.equal(m.moves.length, 4);
  assert.equal(m.pp[m.moves.indexOf('biss')], MOVES.biss.pp);
});

test('"Nicht lernen" lässt die Attacken unverändert', () => {
  const m = createMonster('glimmo', 17);
  m.xp = xpForLevel(18) - 1;
  const before = [...m.moves];
  fightUntilWin(m, 5, [4]);
  assert.deepEqual(m.moves, before);
});

test('Attacken mit Trefferchance können danebengehen', () => {
  const m = createMonster('glimmo', 40);
  m.moves = ['wuchtschlag'];
  m.pp = [15];
  const enemy = createMonster('fluffo', 40);
  const hp = enemy.hp;
  const battle = new Battle({ party: [m], items: {}, enemy, addCaught: () => 'party', addMoney: () => {}, onEnd: () => {} });
  const realRandom = Math.random;
  Math.random = () => 0.99;                     // 99 % > 90 % -> daneben
  try {
    const steps = [...battle.attack('player', MOVES.wuchtschlag, 0)];
    assert.equal(steps.some((s) => s.text?.includes('daneben')), true);
  } finally {
    Math.random = realRandom;
  }
  assert.equal(enemy.hp, hp);
  assert.equal(movesOf(m).length, 1);
});

test('Das restliche Team bekommt die halbe Erfahrung (nur lebende Monster)', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('tropfi', 6);
  const ohnmaechtig = createMonster('laubi', 6);
  ohnmaechtig.hp = 0;
  const xp0 = bank.xp, xpK = ohnmaechtig.xp, xpA = m.xp;
  fightUntilWin(m, 5, [], [bank, ohnmaechtig]);
  const gewinn = m.xp - xpA;
  assert.ok(gewinn > 1);
  assert.equal(bank.xp - xp0, Math.floor(gewinn / 2));
  assert.equal(ohnmaechtig.xp, xpK);
});

test('Bank-Monster steigt auf und lernt bei freiem Platz eine Attacke', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('glimmo', 6);
  bank.xp = xpForLevel(7) - 1;
  fightUntilWin(m, 5, [], [bank]);
  assert.ok(bank.level >= 7);
  assert.ok(bank.moves.includes('kratzer'));
  assert.equal(bank.pp.length, bank.moves.length);
});

test('Bank-Monster mit 4 Attacken: Es wird gefragt, welche vergessen wird, und der Kampf geht normal weiter', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('glimmo', 17);     // kennt rempler, funken, kratzer, glutball
  bank.xp = xpForLevel(18) - 1;
  assert.equal(bank.moves.length, 4);
  const aktiv = [...m.moves];
  const { state } = fightUntilWin(m, 5, [0], [bank]);     // Rempler vergessen, Biss lernen
  assert.equal(state.result, 'win');
  assert.ok(bank.level >= 18);
  assert.ok(bank.moves.includes('biss'));
  assert.ok(!bank.moves.includes('rempler'));
  assert.equal(bank.moves.length, 4);
  assert.equal(bank.pp[bank.moves.indexOf('biss')], MOVES.biss.pp);
  assert.deepEqual(m.moves, aktiv);               // das kämpfende Monster bleibt unberührt
});

test('Bank-Monster: "Nicht lernen" lässt die Attacken unverändert', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('glimmo', 17);
  bank.xp = xpForLevel(18) - 1;
  const before = [...bank.moves];
  fightUntilWin(m, 5, [4], [bank]);
  assert.deepEqual(bank.moves, before);
});

test('Entwicklung mitten im Kampf (Bank): Szene läuft, danach geht der Kampf weiter', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('zunderfux', 23);
  bank.xp = xpForLevel(24) - 1;
  const calls = [];
  let resultBeiEntwicklung;
  let state;
  const onEvolve = (mon, to, weiter) => {
    resultBeiEntwicklung = state?.result ?? null;
    calls.push([mon, to]);
    evolve(mon, to);
    weiter();                                     // die Szene ist zu Ende
  };
  ({ state } = fightUntilWin(m, 5, [], [bank], onEvolve));
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], bank);
  assert.equal(calls[0][1], 'brandjaeger');
  assert.equal(resultBeiEntwicklung, null);       // der Kampf war da noch nicht vorbei
  assert.equal(bank.species, 'brandjaeger');
  assert.equal(state.result, 'win');
});

test('Ohne Entwicklungs-Szene im Kampf bleibt die Entwicklung für nach dem Kampf', () => {
  const m = createMonster('glimmo', 6);
  const bank = createMonster('zunderfux', 23);
  bank.xp = xpForLevel(24) - 1;
  fightUntilWin(m, 5, [], [bank]);
  assert.equal(bank.species, 'zunderfux');
  assert.equal(evolutionFor(bank), 'brandjaeger');
});
