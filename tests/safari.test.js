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

// ---------- Safari-Kampfmodus ----------

import { Battle } from '../src/battle/battle.js';
import { createMonster } from '../src/monsters/monster.js';

function safariBattle({ rng, balls = 5, enemy = createMonster('haselmon', 30) }) {
  const party = [createMonster('glimmo', 10)];
  const items = { safaristein: balls };
  const st = { result: null, caught: 0 };
  const b = new Battle({ party, items, enemy, safari: true, rng, addCaught: () => { st.caught++; return 'party'; }, addMoney: () => {}, onEnd: (r) => { st.result = r; } });
  const input = { consume: (k) => k === 'a', consumeDirPress: () => null, dir: () => null };
  const skip = () => { for (let i = 0; i < 80 && b.phase === 'text' && !st.result; i++) b.update(1, input); };
  skip();
  return { b, st, items, skip };
}
const run = (t, script) => { t.b._run(script); t.skip(); };

test('Safari-Kampf: Menü ist Stein/Köder/Werfen/Flucht, kein Angriff des Monsters', () => {
  const t = safariBattle({ rng: () => 0.99 });
  assert.equal(t.b.safari, true);
  assert.equal(t.b.phase, 'menu');
  const hp = t.b.active.hp;
  run(t, t.b.safariBait());
  assert.equal(t.b.active.hp, hp, 'dein Monster wird nie getroffen');
  assert.equal(t.st.result, null);
});

test('Stein: bei Glück gefangen, Stein verbraucht; bei Pech bleibt das Monster', () => {
  const win = safariBattle({ rng: () => 0 });
  run(win, win.b.safariBall());
  assert.equal(win.st.result, 'caught');
  assert.equal(win.items.safaristein, 4);
  const lose = safariBattle({ rng: () => 0.999 });
  run(lose, lose.b.safariBall());
  assert.equal(lose.st.result, null);
  assert.equal(lose.items.safaristein, 4);
});

test('Köder macht Fangen schwerer, Werfen leichter; beides ändert die Fluchtneigung', () => {
  const t = safariBattle({ rng: () => 0.999 });
  const m0 = t.b.safariMod;
  run(t, t.b.safariBait());
  assert.ok(t.b.safariMod < m0 && t.b.safariRisk < 0);
  const u = safariBattle({ rng: () => 0.999 });
  run(u, u.b.safariRock());
  assert.ok(u.b.safariMod > m0 && u.b.safariRisk > 0);
});

test('Das Monster kann weglaufen, du kannst gehen, ohne Steine endet die Begegnung', () => {
  const runaway = safariBattle({ rng: () => 0 });
  run(runaway, runaway.b.safariRock());
  assert.equal(runaway.st.result, 'flee');
  const go = safariBattle({ rng: () => 0.5 });
  run(go, go.b.safariRun());
  assert.equal(go.st.result, 'flee');
  const empty = safariBattle({ rng: () => 0.999, balls: 0 });
  run(empty, empty.b.safariBall());
  assert.equal(empty.st.result, 'flee');
  const last = safariBattle({ rng: () => 0.999, balls: 1 });
  run(last, last.b.safariBall());
  assert.equal(last.st.result, 'flee', 'nach dem letzten Stein ist Schluss');
});

test('Ohne Safari bleibt der Kampf-Modus unverändert', () => {
  const party = [createMonster('glimmo', 10)];
  const b = new Battle({ party, items: {}, enemy: createMonster('fluffo', 3), addCaught: () => 'party', addMoney: () => {}, onEnd: () => {} });
  assert.equal(b.safari, false);
});
