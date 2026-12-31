// Nachspiel (Kapitel 2): Rhea-Rückkampf, Tür am Nachtgipfel, Schlafkammer mit dem Schlafenden, Stimmen nach der Liga.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { ITEMS } from '../data/items/items.js';
import { meets } from '../src/world/gates.js';

const vorLiga = { defeated: {}, abilities: {}, badges: [], set: {}, starter: 'glimmo' };
const nachLiga = { ...vorLiga, defeated: { aeon: true, vael: true } };

test('Die Tür am Nachtgipfel führt in die Schlafkammer, aber erst nach dem Sieg über Aeon', () => {
  const w = MAPS.nachtgipfel.warps['4,6'];
  assert.equal(w.map, 'schlafkammer');
  assert.equal(meets(vorLiga, w.requires), false);
  assert.equal(meets(nachLiga, w.requires), true);
  assert.ok(w.lockedText.length > 0);
  assert.equal(MAPS.nachtgipfel.rows[6][4], 'A');
  assert.equal(MAPS.schlafkammer.warps['6,9'].map, 'nachtgipfel');
});

