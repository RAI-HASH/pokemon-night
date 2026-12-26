// Tests für den Kampfturm (Endgame-Serie aus 5 Kämpfen).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TOWER_ROUNDS, towerLevel, towerPool, towerTeam, towerTrainer, towerPrize, ensureTower } from '../src/systems/kampfturm/kampfturm.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { createMonster } from '../src/monsters/monster.js';
import { ITEMS } from '../data/items/items.js';
import { MAPS } from '../data/maps/index.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { TILE_INFO } from '../data/maps/tiles.js';

const party = (...lv) => lv.map((l) => ({ level: l }));

test('Stärke: richtet sich nach dem besten Monster, steigt je Runde, bleibt zwischen 5 und 100', () => {
  const p = party(30, 72, 12);
  const levels = Array.from({ length: TOWER_ROUNDS }, (_, i) => towerLevel(p, i + 1));
  assert.deepEqual(levels, [70, 72, 74, 76, 78]);
  assert.equal(towerLevel(party(1), 1), 5, 'Minimum 5');
  assert.equal(towerLevel(party(99), 5), 100);
});

test('Pool: auf niedrigem Level keine Endstufen, auf hohem keine Vorstufen vor ihrer Entwicklung', () => {
  const low = towerPool(10);
  assert.ok(low.length > 5);
  for (const id of low) assert.ok(!MONSTERS[id].evolvesFrom || 10 >= MONSTERS[id].evolvesFrom.level, id);
  const high = towerPool(80);
  for (const id of high) {
    for (const to of MONSTERS[id].evolvesTo ?? []) assert.ok(80 < (MONSTERS[to]?.evolvesFrom?.level ?? 999), `${id} müsste sich schon entwickelt haben`);
  }
});

test('Team: 3 verschiedene Monster (ab Runde 4: 4), gültige Arten, letztes etwas stärker', () => {
  for (let round = 1; round <= TOWER_ROUNDS; round++) {
    for (let i = 0; i < 20; i++) {
      const team = towerTeam(40, round);
      assert.equal(team.length, round >= 4 ? 4 : 3);
      assert.equal(new Set(team.map((m) => m.species)).size, team.length);
      for (const m of team) assert.ok(createMonster(m.species, m.level).hp > 0);
      assert.equal(team.at(-1).level, 41);
    }
  }
});

test('Trainer: Name, Team, Belohnung steigt mit Runde und Level', () => {
  const a = towerTrainer(1, 50);
  const b = towerTrainer(5, 60);
  assert.match(a.name, /^Turmkämpfer(in)? \S+$/);
  assert.ok(b.reward > a.reward);
});

test('Preis: Münzen und existierende Gegenstände', () => {
  const p = towerPrize(70);
  assert.ok(p.money > 3000);
  for (const id of Object.keys(p.items)) assert.ok(ITEMS[id], id);
});

test('ensureTower legt den Spielstand-Eintrag an und lässt vorhandene Werte', () => {
  const f = {};
  assert.deepEqual(ensureTower(f), { best: 0, wins: 0 });
  f.tower.best = 3;
  assert.equal(ensureTower(f).best, 3);
});

test('Karte: Eingang in Aeternum führt in den Turm und zurück, Theke startet die Serie, Champion-Trainer existiert', () => {
  const ae = MAPS.aeternum;
  const door = Object.entries(ae.warps).find(([, w]) => w.map === 'kampfturm');
  assert.ok(door);
  const [dx, dy] = door[0].split(',').map(Number);
  assert.equal(ae.rows[dy][dx], 'D');
  const turm = MAPS.kampfturm;
  assert.equal(turm.indoor, true);
  const back = Object.values(turm.warps);
  assert.ok(back.length >= 1 && back.every((w) => w.map === 'aeternum' && w.x === dx && w.y === dy + 1));
  assert.ok(!TILE_INFO[ae.rows[dy + 1][dx]].solid, 'vor der Tür ist frei');
  const w = door[1];
  assert.ok(!TILE_INFO[turm.rows[w.y][w.x]].solid, 'Ankunftsfeld im Turm ist frei');
  assert.ok(Object.values(turm.interact).some((e) => e.tower));
  assert.ok(TRAINERS.aeon, 'Champion Aeon');
});
