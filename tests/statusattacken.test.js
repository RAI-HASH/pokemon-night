// Tests für Status-Attacken (Schlummerlied, Giftwolke, Donnerwelle, Glutschleier, Erholung).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Battle } from '../src/battle/battle.js';
import { createMonster as erschaffe, maxHp, movesOf } from '../src/monsters/monster.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 }, ...mehr });
import { MONSTERS } from '../src/monsters/registry.js';
import { pickEnemyMove, statusBlock } from '../src/battle/battle-logic.js';
import { MOVES, STATUS_MOVES } from '../data/moves/moves.js';
import { STATUS_LEARN } from '../data/monsters/status-attacken.js';
import { STATUS } from '../data/moves/status.js';
import { TYPES } from '../data/types/types.js';

const hi = () => 0.99;   // Treffer-Würfel verfehlt bei acc < 100
const lo = () => 0;      // trifft immer

const battleOf = (p, e, rng = lo) => new Battle({ party: [p], items: {}, enemy: e, addCaught: () => 'party', addMoney() {}, onEnd() {}, rng });
const play = (gen) => { const out = []; for (const s of gen) { s.apply?.(); if (s.text) out.push(s.text); } return out; };

test('Status-Attacken: vollständig und ohne Schaden-Wert', () => {
  for (const [id, mv] of Object.entries(STATUS_MOVES)) {
    assert.equal(MOVES[id], mv);
    assert.equal(mv.power, 0, id);
    assert.ok(TYPES[mv.type] && mv.pp > 0, id);
    assert.ok(mv.effect.heal || STATUS[mv.effect.status], id);
  }
});

test('Lernlisten: Arten gibt es, Attacke wird richtig einsortiert, Startattacke bleibt eine Schadensattacke', () => {
  for (const [id, [lv, mv]] of Object.entries(STATUS_LEARN)) {
    const sp = MONSTERS[id];
    assert.ok(sp, `${id} fehlt`);
    assert.ok(MOVES[mv].effect, mv);
    assert.ok(sp.learnset.some(([l, m]) => l === lv && m === mv), id);
    assert.deepEqual(sp.learnset.map(([l]) => l), [...sp.learnset.map(([l]) => l)].sort((a, b) => a - b), `${id}: Reihenfolge`);
    assert.ok(sp.learnset.filter(([l]) => l === 1).some(([, m]) => !MOVES[m].effect), `${id}: Start braucht Schaden`);
  }
  assert.ok(createMonster('nebuli', 12).moves.includes('schlummerlied'));
  assert.ok(!createMonster('nebuli', 8).moves.includes('schlummerlied'));
});

test('Schlummerlied: Gegner schläft; schon ein Zustand → nichts; Schutz-Typ → nichts; daneben bei Pech', () => {
  const me = createMonster('nebuli', 12);
  const idx = me.moves.indexOf('schlummerlied');
  let enemy = createMonster('fluffo', 10);
  let b = battleOf(me, enemy);
  const t = play(b.attack('player', MOVES.schlummerlied, idx));
  assert.equal(enemy.status, 'schlaf');
  assert.ok(t.some((x) => /eingeschlafen/.test(x)), t.join('|'));
  assert.equal(enemy.hp, maxHp(enemy), 'kein Schaden');
  assert.equal(me.pp[idx], MOVES.schlummerlied.pp - 1);

  const t2 = play(b.attack('player', MOVES.schlummerlied, idx));
  assert.ok(t2.some((x) => /schon einen Zustand/.test(x)));

  enemy = createMonster('fluffo', 10);
  b = battleOf(me, enemy, hi);
  play(b.attack('player', MOVES.schlummerlied, idx));
  assert.equal(enemy.status ?? null, null, 'daneben');

  const laubi = createMonster('laubi', 10);          // Pflanze: immun gegen Gift
  assert.equal(statusBlock(MOVES.giftwolke, laubi), 'immun');
  const tt = play(battleOf(me, laubi).attack('player', MOVES.giftwolke, -1));
  assert.ok(tt.some((x) => /geschützt/.test(x)));
  assert.equal(laubi.status ?? null, null);
});

test('Giftwolke, Donnerwelle, Glutschleier lösen ihren Zustand aus', () => {
  for (const [id, kind] of [['giftwolke', 'gift'], ['donnerwelle', 'laehmung'], ['glutschleier', 'brand']]) {
    const e = createMonster('kiesel', 10);
    play(battleOf(createMonster('fluffo', 10), e).attack('player', MOVES[id], -1));
    assert.equal(e.status, kind, id);
  }
});

test('Erholung: heilt die Hälfte, nicht über das Maximum, nichts bei vollen KP', () => {
  const me = createMonster('kuhloss', 16);
  const b = battleOf(me, createMonster('fluffo', 5));
  me.hp = 1;
  play(b.attack('player', MOVES.erholung, -1));
  assert.equal(me.hp, 1 + Math.ceil(maxHp(me) / 2));
  me.hp = maxHp(me) - 2;
  play(b.attack('player', MOVES.erholung, -1));
  assert.equal(me.hp, maxHp(me));
  const t = play(b.attack('player', MOVES.erholung, -1));
  assert.ok(t.some((x) => /schon alle KP/.test(x)));
});

test('Gegner-KI: nutzt keine sinnlosen Status-Attacken', () => {
  const foe = createMonster('nebuli', 12);                      // Schlummerlied + Schadensattacken
  const target = createMonster('fluffo', 10);
  const picks = (t) => new Set(Array.from({ length: 200 }, () => pickEnemyMove(foe, Math.random, t).name));
  assert.ok(picks(target).has('Schlafsang'), 'frisches Ziel: darf einschläfern');
  applyStatusMark(target);
  assert.ok(!picks(target).has('Schlafsang'), 'Ziel hat schon einen Zustand');
  const healer = createMonster('kuhloss', 16);
  const hp = (full) => { healer.hp = full ? maxHp(healer) : 3; return new Set(Array.from({ length: 200 }, () => pickEnemyMove(healer, Math.random, target).name)); };
  assert.ok(!hp(true).has('Erholung'));
  assert.ok(hp(false).has('Erholung'));
});

test('Ganzer Kampf: Status-Attacke in der Runde, Gegner schläft und verpasst seinen Zug', () => {
  const me = createMonster('nebuli', 12);
  const enemy = createMonster('fluffo', 10);
  const b = battleOf(me, enemy);
  const idx = me.moves.indexOf('schlummerlied');
  me.hp = maxHp(me);
  const t = play(b.turn({ move: movesOf(me)[idx], index: idx }));
  assert.equal(enemy.status, 'schlaf');
  assert.ok(t.some((x) => /eingeschlafen/.test(x)));
  assert.ok(t.some((x) => /schläft tief/.test(x)) || enemy.sleep >= 2, 'Schlaf hält mindestens eine Runde');
});

function applyStatusMark(m) { m.status = 'gift'; }
