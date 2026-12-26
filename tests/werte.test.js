// Eigene Statuswerte (Anlagen), Level-Fenster im Kampf und Attacken-Infos für den Bericht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMonster, statsOf, ensureAnlagen, gainXp, xpForLevel, ANLAGE_MAX, STAT_KEYS } from '../src/monsters/monster.js';
import { attackeInfo } from '../src/monsters/attacke-info.js';
import { MOVES } from '../data/moves/moves.js';

test('Anlagen: jedes Monster hat eigene Werte zwischen 0 und ANLAGE_MAX', () => {
  const m = createMonster('glimmo', 30);
  for (const k of STAT_KEYS) assert.ok(Number.isInteger(m.anlagen[k]) && m.anlagen[k] >= 0 && m.anlagen[k] <= ANLAGE_MAX, k);
  const schwach = createMonster('glimmo', 50, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 } });
  const stark = createMonster('glimmo', 50, { anlagen: { hp: 15, atk: 15, def: 15, spd: 15 } });
  for (const k of STAT_KEYS) assert.ok(statsOf(stark)[k] > statsOf(schwach)[k], `${k}: Anlage wirkt`);
  const verschieden = new Set(Array.from({ length: 30 }, () => JSON.stringify(createMonster('glimmo', 30).anlagen)));
  assert.ok(verschieden.size > 20, 'Anlagen sind zufällig');
});

test('Alte Monster ohne Anlagen: bekommen einmalig welche, danach bleiben sie', () => {
  const m = createMonster('tropfi', 20);
  delete m.anlagen;
  const ohne = statsOf(m);
  assert.deepEqual(ohne, statsOf(createMonster('tropfi', 20, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 } })));
  ensureAnlagen(m, () => 0.5);
  const fest = { ...m.anlagen };
  ensureAnlagen(m);
  assert.deepEqual(m.anlagen, fest);
});

test('Level-Aufstieg im Kampf: Schritt mit Werten vorher/nachher, A zeigt erst Zuwachs, dann neue Werte', async () => {
  const { Battle } = await import('../src/battle/battle.js');
  const p = createMonster('fluffo', 10);
  p.xp = xpForLevel(11) - 1;
  const e = createMonster('pieps', 5);
  const b = new Battle({ party: [p], items: {}, enemy: e, onEnd: () => {}, onEvolve: (m, to, weiter) => weiter() });
  const gen = b.enemyFainted();
  let schritt;
  let n = 0;
  for (let r = gen.next(); !r.done && n < 30; r = gen.next(), n++) {
    r.value.apply?.();
    if (r.value.statsUp) { schritt = r.value; break; }
  }
  assert.ok(schritt, 'Level-Schritt mit statsUp');
  assert.equal(p.level, 11);
  for (const k of STAT_KEYS) assert.ok(schritt.statsUp.nachher[k] >= schritt.statsUp.vorher[k], k);
  assert.ok(STAT_KEYS.some((k) => schritt.statsUp.nachher[k] > schritt.statsUp.vorher[k]));
});

test('Attacken-Info: Stärke, Genauigkeit und eine Wirkung für jede Attacke', () => {
  for (const [id, mv] of Object.entries(MOVES)) {
    const info = attackeInfo(mv);
    assert.ok(info.wirkung.length > 5 && info.wirkung.length < 120, id);
    assert.match(info.genau, /%|–/, id);
    if (!mv.effect) assert.equal(info.staerke, `St. ${mv.power}`);
  }
  assert.match(attackeInfo(MOVES.flammenwurf).wirkung, /Pflanze/);
  assert.match(attackeInfo(MOVES.flammenwurf).zusatz, /%/);
  assert.match(attackeInfo(MOVES.erholung).wirkung, /Heilt/);
});
