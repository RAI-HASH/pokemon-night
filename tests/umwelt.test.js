// Tests für Tageszeit, Wetter und Beeren.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { phaseOf, weatherFor, weatherFactor, isOutdoor, CLIMATE, hash01 } from '../src/systems/zeit/zeit.js';
import { berryAt, berryReady, pickBerry, minutesLeft, BERRY_REGROW_MINUTES } from '../src/systems/beeren/beeren.js';
import { calcDamage, pickEncounter } from '../src/battle/battle-logic.js';
import { sceneFor } from '../src/battle/battle-scene.js';
import { Battle } from '../src/battle/battle.js';
import { drawAtmosphere } from '../src/world/atmosphere.js';
import { createMonster as erschaffe } from '../src/monsters/monster.js';

// Feste Anlagen (0) für Test-Monster: Kampf-Vergleiche sollen nicht vom Zufall abhängen
const createMonster = (art, lv, mehr = {}) => erschaffe(art, lv, { anlagen: { hp: 0, atk: 0, def: 0, spd: 0 }, ...mehr });
import { MOVES } from '../data/moves/moves.js';
import { ITEMS } from '../data/items/items.js';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';

const never = () => 0.99;

test('Tageszeit: Grenzen der vier Phasen', () => {
  const at = Object.fromEntries([0, 4, 5, 7, 8, 17, 18, 20, 21, 23].map((h) => [h, phaseOf(h)]));
  assert.deepEqual(at, { 0: 'nacht', 4: 'nacht', 5: 'morgen', 7: 'morgen', 8: 'tag', 17: 'tag', 18: 'abend', 20: 'abend', 21: 'nacht', 23: 'nacht' });
});

test('Wetter: gleiche Zeit und Karte ergeben immer dasselbe, drinnen immer klar', () => {
  const t = Date.UTC(2026, 5, 1, 12, 0);
  assert.equal(weatherFor(MAPS.route2, t), weatherFor(MAPS.route2, t + 5 * 60000 - 1 - (t % (20 * 60000))));
  for (const id of ['pflegehaus', 'arena', 'kristallhoehle']) assert.equal(weatherFor(MAPS[id], t), 'klar', id);
});

test('Wetter: Klima bestimmt die Möglichkeiten und die Verteilung stimmt grob', () => {
  const count = (map) => {
    const c = {};
    for (let i = 0; i < 3000; i++) { const w = weatherFor(map, i * 20 * 60000); c[w] = (c[w] ?? 0) + 1; }
    return c;
  };
  const kalt = count(MAPS.frostpfad);
  assert.deepEqual(Object.keys(kalt).sort(), ['klar', 'schnee']);
  const nass = count(MAPS.nebelmoor);
  assert.ok(nass.regen > nass.klar * 0.9 && nass.nebel > 600, JSON.stringify(nass));
  const sandig = count(MAPS.felsheim);
  assert.deepEqual(Object.keys(sandig).sort(), ['klar', 'sand']);
  assert.ok(sandig.sand > 1200 && sandig.klar > 1200, JSON.stringify(sandig));
  const aschig = count(MAPS.aschendorf);
  assert.deepEqual(Object.keys(aschig).sort(), ['asche', 'klar']);
  assert.ok(aschig.asche > 1000, JSON.stringify(aschig));
  const trocken = count({ id: 'testkarte', climate: 'trocken' });
  assert.ok(!trocken.regen && !trocken.schnee && trocken.klar > 2500);
  for (const id of Object.keys(MAPS)) if (MAPS[id].climate) assert.ok(CLIMATE[MAPS[id].climate], id);
  assert.ok(hash01('a', 1) >= 0 && hash01('a', 1) < 1);
});

test('Kampf-Wetter: Regen stärkt Wasser und schwächt Feuer, Nebel stärkt Geist', () => {
  assert.equal(weatherFactor('regen', 'wasser'), 1.3);
  assert.equal(weatherFactor('regen', 'feuer'), 0.7);
  assert.equal(weatherFactor('klar', 'wasser'), 1);
  const a = createMonster('tropfi', 30);
  const d = createMonster('fluffo', 30);
  const dry = calcDamage(a, d, MOVES.wasserstrahl, never, 'klar').damage;
  const wet = calcDamage(a, d, MOVES.wasserstrahl, never, 'regen').damage;
  assert.ok(wet > dry);
  const fire = createMonster('glimmo', 30);
  assert.ok(calcDamage(fire, d, MOVES.funken, never, 'regen').damage < calcDamage(fire, d, MOVES.funken, never, 'klar').damage);
  const geist = createMonster('schemi', 30);                 // ein und dasselbe Monster (Anlagen sind zufällig)
  assert.ok(calcDamage(geist, d, MOVES.schreck, never, 'nebel').damage > calcDamage(geist, d, MOVES.schreck, never, 'klar').damage);
});

test('Sandsturm und Aschefall: Kampf-Wirkung, Text und Zeichnung', () => {
  assert.equal(weatherFactor('sand', 'gestein'), 1.3);
  assert.equal(weatherFactor('sand', 'flug'), 0.8);
  assert.equal(weatherFactor('asche', 'feuer'), 1.2);
  assert.equal(weatherFactor('asche', 'pflanze'), 0.8);
  const mk = (weather) => new Battle({ party: [createMonster('glimmo', 5)], items: {}, enemy: createMonster('fluffo', 3), weather, addCaught: () => 'party', addMoney() {}, onEnd() {} });
  const texts = (b) => [...b.intro()].map((s) => s.text);
  assert.ok(texts(mk('sand')).includes('Ein Sandsturm tobt.'));
  assert.ok(texts(mk('asche')).includes('Asche regnet vom Himmel.'));
});

test('Kampf: Wettertext zu Beginn, nur wenn es etwas gibt', () => {
  const mk = (weather) => new Battle({ party: [createMonster('glimmo', 5)], items: {}, enemy: createMonster('fluffo', 3), weather, addCaught: () => 'party', addMoney() {}, onEnd() {} });
  const texts = (b) => [...b.intro()].map((s) => s.text);
  assert.ok(texts(mk('regen')).includes('Es regnet.'));
  assert.ok(!texts(mk('klar')).some((t) => /regnet|schneit|Nebel/.test(t)));
});

test('Nacht-Monster: nur nachts in der Tabelle, bei Tag nie', () => {
  const night = ['fluesterwald', 'route2', 'route3', 'route5', 'route6', 'nebelmoor'];
  for (const id of night) {
    const nightEntries = MAPS[id].encounters.filter((e) => e.when === 'nacht');
    assert.ok(nightEntries.length >= 1, id);
    for (let i = 0; i < 300; i++) {
      const day = pickEncounter(MAPS[id].encounters, Math.random, 'tag').species;
      assert.ok(!nightEntries.some((e) => e.species === day) || MAPS[id].encounters.some((e) => !e.when && e.species === day), `${id}: ${day} tagsüber`);
    }
    const seen = new Set();
    for (let i = 0; i < 600; i++) seen.add(pickEncounter(MAPS[id].encounters, Math.random, 'nacht').species);
    assert.ok(nightEntries.every((e) => seen.has(e.species)), `${id}: Nacht-Monster erscheinen`);
  }
  const t = [{ species: 'a', min: 1, max: 1, weight: 1 }, { species: 'b', min: 1, max: 1, weight: 1, when: 'nacht' }];
  assert.equal(pickEncounter(t, () => 0.99, 'tag').species, 'a');
  assert.equal(pickEncounter(t, () => 0.99, 'nacht').species, 'b');
});

test('Kampf-Bühne: Wiese wird abends und nachts zur Abend-Bühne, Arenen bleiben', () => {
  assert.equal(sceneFor('route2', 'tag'), 'wiese');
  assert.equal(sceneFor('route2', 'nacht'), 'abend');
  assert.equal(sceneFor('arena_eis', 'nacht'), 'arena');
  assert.equal(sceneFor('fluesterwald', 'nacht'), 'wald');
});

test('Beeren: pflücken, Pause, Nachwachsen, immer dieselbe Beere pro Busch', () => {
  const flags = {};
  const t0 = 1_700_000_000_000;
  assert.equal(berryReady(flags, 'route2', 5, 6, t0), true);
  const got = pickBerry(flags, 'route2', 5, 6, t0);
  assert.ok(got.n >= 1 && got.n <= 3 && ITEMS[got.id], JSON.stringify(got));
  assert.equal(got.id, berryAt('route2', 5, 6).id);
  assert.equal(pickBerry(flags, 'route2', 5, 6, t0 + 60000), null);
  assert.equal(minutesLeft(flags, 'route2', 5, 6, t0 + 60000), BERRY_REGROW_MINUTES - 1);
  assert.ok(pickBerry(flags, 'route2', 5, 6, t0 + BERRY_REGROW_MINUTES * 60000));
  assert.equal(berryReady(flags, 'route2', 9, 9, t0), true, 'anderer Busch unabhängig');
});

test('Beeren-Items: zwei heilen KP, eine heilt Zustände', () => {
  assert.equal(ITEMS.heilbeere.kind, 'heal');
  assert.equal(ITEMS.saftbeere.kind, 'heal');
  assert.equal(ITEMS.klarbeere.cures, 'all');
  assert.ok(!ITEMS.heilbeere.price, 'nicht im Laden');
});

test('Beerenbüsche stehen auf Außenkarten, frei zugänglich, ohne Weg zu versperren', () => {
  let n = 0;
  for (const m of Object.values(MAPS)) {
    for (let y = 0; y < m.rows.length; y++) for (let x = 0; x < m.rows[0].length; x++) {
      if (m.rows[y][x] !== '2') continue;
      n++;
      assert.ok(isOutdoor(m), `${m.id}: Busch drinnen`);
      let free = 0;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (!TILE_INFO[m.rows[y + dy]?.[x + dx]]?.solid) free++;
      assert.ok(free >= 3, `${m.id} (${x},${y}): zu eng`);
      assert.ok(!m.warps?.[`${x},${y}`] && !m.interact?.[`${x},${y}`], `${m.id}: Busch auf Tür/Schild`);
    }
  }
  assert.ok(n >= 15);
});

test('Atmosphäre lässt sich für jede Tageszeit und jedes Wetter zeichnen', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(k) ? () => ({ addColorStop() {} }) : () => { calls++; }), set: () => true });
  for (const phase of ['morgen', 'tag', 'abend', 'nacht']) for (const weather of ['klar', 'regen', 'nebel', 'schnee']) drawAtmosphere(ctx, 400, 600, 40, 3.2, { phase, weather });
  drawAtmosphere(ctx, 400, 600, 40, 0, null);
  assert.ok(calls > 100);
});
