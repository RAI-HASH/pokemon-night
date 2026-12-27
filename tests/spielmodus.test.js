// Spielmodus ohne Monster (data/spielmodus.js): keine Kämpfe, Kampf-Sperren gelten als erfüllt, Menü ohne Team und Monsterdex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIT_MONSTERN } from '../data/spielmodus.js';
import { meets, meetsOhneKampf } from '../src/world/gates.js';
import { PauseMenu } from '../src/ui/pause.js';

const leer = { set: {}, defeated: {}, badges: [], abilities: {} };

test('Schalter steht auf "ohne Monster" (bis Monster wieder eingebaut werden)', () => {
  assert.equal(MIT_MONSTERN, false);
});

test('Ohne Monster: Kampf-Sperren offen, Merker zählen weiter', () => {
  for (const req of [{ defeated: 'aeon' }, { badge: 'eis' }, { starter: true }, { ability: 'sichel' },
    { all: [{ ability: 'ruinenschluessel1' }, { defeated: 'kira' }] }]) {
    assert.equal(meets(leer, req), false, JSON.stringify(req));
    assert.equal(meetsOhneKampf(leer, req), true, JSON.stringify(req));
  }
  assert.equal(meetsOhneKampf(leer, { flag: 'rune_frost_1' }), false, 'Runen muss man trotzdem lesen');
  assert.equal(meetsOhneKampf({ ...leer, set: { rune_frost_1: true } }, { flag: 'rune_frost_1' }), true);
  assert.equal(meetsOhneKampf(leer, { not: { starter: true } }), false, 'Szenen vor dem Start-Monster laufen nicht');
});

test('Pausemenü ohne Monster: Beutel ja, Team und Monsterdex nein', () => {
  const opts = { onSave: () => true, getPlaytime: () => 0, getParty: () => [], getItems: () => ({}), getMoney: () => 0 };
  const ohne = new PauseMenu({ ...opts, mitMonstern: () => false }).labels();
  assert.ok(ohne.includes('Beutel') && ohne.includes('Karte'));
  assert.ok(!ohne.includes('Team') && !ohne.includes('Monsterdex'));
  const mit = new PauseMenu(opts).labels();
  assert.ok(mit.includes('Team') && mit.includes('Monsterdex'));
});
