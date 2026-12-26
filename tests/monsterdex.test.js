// Tests fürs Monsterdex: Zählen von gesehen/gefangen, Sync mit Team und Box, Eintragen im Kampf.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { dexList, markSeen, markCaught, syncDex, dexCounts, stateOf, ensureDex } from '../src/systems/dex/dex.js';
import { createMonster } from '../src/monsters/monster.js';
import { Battle } from '../src/battle/battle.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { PauseMenu } from '../src/ui/pause.js';
import { DexView } from '../src/ui/dex-menu.js';

test('Dex-Liste: jede Art genau einmal, Nummern fortlaufend ab 1', () => {
  const list = dexList();
  assert.equal(list.length, Object.keys(MONSTERS).length);
  assert.deepEqual(list.map((e) => e.no), list.map((_, i) => i + 1));
  assert.equal(new Set(list.map((e) => e.id)).size, list.length);
});

test('Gesehen, gefangen und Zählung', () => {
  const flags = {};
  const [a, b, c] = dexList().map((e) => e.id);
  assert.equal(stateOf(flags, a), 'unknown');
  markSeen(flags, { species: a });
  assert.equal(stateOf(flags, a), 'seen');
  markCaught(flags, { species: b });
  assert.equal(stateOf(flags, b), 'caught');
  assert.equal(flags.dex.seen[b], true, 'gefangen zählt auch als gesehen');
  assert.deepEqual(dexCounts(flags), { seen: 2, caught: 1, total: dexList().length });
  markSeen(flags, { species: 'gibtesnicht' });
  markCaught(flags, { custom: {} });
  assert.equal(dexCounts(flags).seen, 2, 'Unbekanntes und Fusionen ändern nichts');
  assert.equal(stateOf(flags, c), 'unknown');
});

test('Alte Spielstände: Team und Box zählen als gefangen', () => {
  const flags = {};
  syncDex(flags, [createMonster('glimmo', 5), createMonster('laubi', 5)]);
  assert.equal(stateOf(flags, 'glimmo'), 'caught');
  assert.equal(stateOf(flags, 'laubi'), 'caught');
  assert.equal(dexCounts(flags).caught, 2);
});

test('Kampf trägt das gegnerische Monster ein, auch das nächste des Trainers', () => {
  const seen = [];
  const party = [createMonster('glimmo', 20)];
  const first = createMonster('fluffo', 3);
  const next = createMonster('tropfi', 3);
  const b = new Battle({ party, items: {}, enemy: first, trainer: { name: 'T', queue: [next], reward: 1 }, addCaught: () => 'party', addMoney: () => {}, onEnd: () => {}, onSeen: (m) => seen.push(m.species) });
  assert.deepEqual(seen, ['fluffo']);
  const steps = b.enemyFainted();
  for (const s of steps) { s.apply?.(); if (s.text?.includes('schickt')) break; }
  assert.deepEqual(seen, ['fluffo', 'tropfi']);
});

test('Dex-Ansicht im Pause-Menü: öffnen, blättern, Seite, zurück', () => {
  const flags = { badges: [] };
  markCaught(flags, { species: dexList()[0].id });
  const pause = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getParty: () => [], getItems: () => ({}), getMoney: () => 0, getFlags: () => ensureDex(flags) && flags });
  assert.ok(pause.labels().includes('Monsterdex'));
  const input = (keys) => ({ consume: (k) => keys.includes(k), consumeDirPress: () => null });
  pause.open();
  pause.index = pause.labels().indexOf('Monsterdex');
  pause.update(input(['a']));
  assert.equal(pause.view, 'dex');
  const dex = pause.dex;
  assert.equal(dex.detail, false);
  dex.update(input([]), 'down');
  assert.equal(dex.index, 1);
  dex.update(input(['a']), null);
  assert.equal(dex.detail, true);
  dex.update(input([]), 'right');
  assert.equal(dex.page, 1);
  dex.update(input(['b']), null);
  assert.equal(dex.detail, false);
  pause.update(input(['b']));
  assert.equal(pause.view, 'menu');
});

test('Dex-Ansicht lässt sich zeichnen (unbekannt, gesehen, gefangen)', () => {
  const calls = [];
  const ctx = new Proxy({ measureText: () => ({ width: 10 }) }, {
    get: (t, k) => (k in t ? t[k] : (/Gradient$/.test(k) ? () => ({ addColorStop() {} }) : (...a) => { calls.push(k); })),
    set: () => true,
  });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };   // Zeichnen der Monster-Bilder ohne Browser
  globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
  const ids = dexList().map((e) => e.id);
  const flags = {};
  markSeen(flags, { species: ids[1] });
  markCaught(flags, { species: ids[2] });
  const v = new DexView({ getFlags: () => ensureDex(flags) && flags });
  v.render(ctx, 400, 600, 40);
  v.detail = true;
  for (const i of [0, 1, 2]) { v.index = i; v.render(ctx, 400, 600, 40); v.page = 1; v.render(ctx, 400, 600, 40); }
  assert.ok(calls.length > 50);
  delete globalThis.document;
  delete globalThis.ImageData;
});
