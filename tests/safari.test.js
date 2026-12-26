// Tests für die Safari-Zone (Gebühr, Schritte, Ende, seltene Monster).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SAFARI_FEE, SAFARI_STEPS, SAFARI_BALLS, SAFARI_BALL_ID, startSafari, safariStep, endSafari, safariActive } from '../src/systems/safari/safari.js';
import { MAPS } from '../data/maps/index.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { ITEMS } from '../data/items/items.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { meets } from '../src/world/gates.js';
import { pickEncounter } from '../src/battle/battle-logic.js';

const game = (money = 1000) => ({ money, items: {}, flags: { set: {} } });

test('Start: Gebühr wird abgezogen, Steine und Schritte gibt es, Tor-Merker ist gesetzt', () => {
  const g = game(700);
  assert.equal(startSafari(g), true);
  assert.equal(g.money, 700 - SAFARI_FEE);
  assert.equal(g.items[SAFARI_BALL_ID], SAFARI_BALLS);
  assert.equal(g.flags.safari.steps, SAFARI_STEPS);
  assert.equal(meets(g.flags, { flag: 'safari_pass' }), true);
  assert.equal(safariActive(g.flags), true);
});

test('Start scheitert ohne Geld oder wenn schon eine Safari läuft', () => {
  const poor = game(SAFARI_FEE - 1);
  assert.equal(startSafari(poor), false);
  assert.equal(poor.money, SAFARI_FEE - 1);
  assert.ok(!poor.flags.safari);
  const g = game();
  startSafari(g);
  const money = g.money;
  assert.equal(startSafari(g), false);
  assert.equal(g.money, money);
});

test('Schritte zählen herunter bis 0, nie darunter, ohne Safari passiert nichts', () => {
  const g = game();
  startSafari(g);
  for (let i = 0; i < SAFARI_STEPS - 1; i++) assert.ok(safariStep(g.flags) > 0);
  assert.equal(safariStep(g.flags), 0);
  assert.equal(safariStep(g.flags), 0);
  assert.equal(safariStep({}), 0);
});

test('Ende: Safari-Steine und Tor-Merker verschwinden', () => {
  const g = game();
  startSafari(g);
  endSafari(g);
  assert.ok(!g.flags.safari);
  assert.ok(!(SAFARI_BALL_ID in g.items));
  assert.equal(meets(g.flags, { flag: 'safari_pass' }), false);
  endSafari(g);                                                  // zweimal ist harmlos
});

test('Stein-Gegenstand: Fangstein-Art mit gutem Bonus, nicht käuflich', () => {
  const it = ITEMS[SAFARI_BALL_ID];
  assert.equal(it.kind, 'ball');
  assert.ok(it.catchBonus > ITEMS.fangstein.catchBonus);
  assert.ok(!it.price);
});

test('Karten: Eingang in Perlinsel, Tor nur mit Merker, Rückweg offen, Zone nur durchs Tor', () => {
  const pi = MAPS.perlinsel;
  const door = Object.entries(pi.warps).find(([, w]) => w.map === 'safaritor');
  assert.ok(door);
  const [dx, dy] = door[0].split(',').map(Number);
  assert.equal(pi.rows[dy][dx], 'D');
  assert.ok(!TILE_INFO[pi.rows[dy + 1][dx]].solid);
  const gate = MAPS.safaritor;
  assert.equal(gate.indoor, true);
  const toZone = Object.entries(gate.warps).filter(([, w]) => w.map === 'safari');
  assert.ok(toZone.length >= 1);
  for (const [, w] of toZone) assert.deepEqual(w.requires, { flag: 'safari_pass' });
  for (const [key] of toZone) {
    const [x, y] = key.split(',').map(Number);
    assert.ok(!TILE_INFO[gate.rows[y][x]].solid, 'Tor-Feld begehbar');
  }
  assert.ok(Object.values(gate.interact).some((e) => e.safari));
  const zone = MAPS.safari;
  assert.equal(zone.safari, true);
  for (const w of Object.values(zone.warps)) assert.equal(w.map, 'safaritor');
  assert.equal(Object.values(MAPS).filter((m) => m.id !== 'safaritor' && Object.values(m.warps ?? {}).some((w) => w.map === 'safari')).length, 0);
});

test('Seltene Monster: nur hier zu finden, und alle drei sind fangbar', () => {
  const only = ['haselmon', 'spuligel', 'finsterhirsch'];
  for (const id of only) {
    assert.ok(MONSTERS[id], id);
    for (const m of Object.values(MAPS)) {
      const has = (m.encounters ?? []).some((e) => e.species === id);
      assert.equal(has, m.id === 'safari', `${id} in ${m.id}`);
    }
  }
  const seen = new Set();
  for (let i = 0; i < 800; i++) seen.add(pickEncounter(MAPS.safari.encounters, Math.random, 'tag').species);
  for (const id of only) assert.ok(seen.has(id), id);
  for (const e of MAPS.safari.encounters) assert.ok(MONSTERS[e.species], e.species);
});
