// Das Monster-System ist ganz entfernt: Kampf-Sperren gelten als erfüllt, Menü ohne Team und Monsterdex,
// alte Spielstände verlieren nur die Monster-Sachen aus dem Beutel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { meets, meetsOhneKampf } from '../src/world/gates.js';
import { PauseMenu } from '../src/ui/pause.js';
import { ITEMS, ALTE_SACHEN, alteSachenRaus } from '../data/items/items.js';
import { SHOPS } from '../data/items/shops.js';

const leer = { set: {}, defeated: {}, badges: [], abilities: {} };

test('Kampf-Sperren aus der Monster-Zeit sind offen, Merker zählen weiter', () => {
  for (const req of [{ defeated: 'aeon' }, { badge: 'eis' }, { starter: true }, { ability: 'sichel' },
    { all: [{ ability: 'ruinenschluessel1' }, { defeated: 'kira' }] }]) {
    assert.equal(meets(leer, req), false, JSON.stringify(req));
    assert.equal(meetsOhneKampf(leer, req), true, JSON.stringify(req));
  }
  assert.equal(meetsOhneKampf(leer, { flag: 'rune_frost_1' }), false, 'Runen muss man trotzdem lesen');
  assert.equal(meetsOhneKampf({ ...leer, set: { rune_frost_1: true } }, { flag: 'rune_frost_1' }), true);
  assert.equal(meetsOhneKampf(leer, { not: { starter: true } }), false, 'Szenen vor dem Start-Monster laufen nicht');
});

test('Pausemenü: Beutel, Ausrüstung und Karte, kein Team und kein Monsterdex', () => {
  const l = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getItems: () => ({}), getMoney: () => 0 }).labels();
  assert.ok(l.includes('Beutel') && l.includes('Karte') && l.includes('Ausrüstung'));
  assert.ok(!l.includes('Team') && !l.includes('Monsterdex'));
});

test('Alter Spielstand: nur Monster-Sachen fliegen raus, Tränke, Schlüssel, Material und Edelsteine bleiben', () => {
  const beutel = { fangstein: 5, goldstein: 1, mondstein: 2, heilbeere: 3, hyperheiler: 1, heiltrank: 4, laterne: 1, knochenstaub: 7, edel_rubin: 2 };
  alteSachenRaus(beutel);
  assert.deepEqual(beutel, { heiltrank: 4, laterne: 1, knochenstaub: 7, edel_rubin: 2 });
  for (const id of ALTE_SACHEN) assert.ok(!ITEMS[id], `${id} gibt es noch`);
});

test('Läden verkaufen nur Tränke und Edelsteine, alles mit Preis', () => {
  for (const s of Object.values(SHOPS)) for (const id of s.stock) {
    assert.ok(ITEMS[id], id);
    assert.ok(!['ball', 'stone', 'cure'].includes(ITEMS[id].kind), `${id}: Monster-Sache im Laden`);
  }
});

test('Die Monster-Teile sind wirklich weg', () => {
  for (const pfad of ['src/battle', 'src/monsters', 'src/systems/dex', 'src/systems/box', 'src/systems/fusion', 'src/systems/safari', 'src/systems/kampfturm', 'data/monsters', 'data/moves', 'data/types']) {
    assert.ok(!existsSync(new URL(`../${pfad}`, import.meta.url)), `${pfad} gibt es noch`);
  }
  const spiel = readFileSync(new URL('../src/core/game.js', import.meta.url), 'utf8');
  for (const wort of ['mitMonstern', 'this.party', 'startBattle', 'Battle(']) assert.ok(!spiel.includes(wort), `game.js: ${wort}`);
});
