// Prüft alle Karten: gleiche Zeilenlänge, bekannte Zeichen, Türen führen auf begehbare Felder.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import startdorf from '../data/maps/startdorf.js';
import fluesterwald from '../data/maps/fluesterwald.js';
import kristallhoehle from '../data/maps/kristallhoehle.js';
import kristallstadt from '../data/maps/kristallstadt.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import * as innen from '../data/maps/innen.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { ITEMS } from '../data/items/items.js';
import { SHOPS } from '../data/items/shops.js';

const maps = { startdorf, fluesterwald, kristallhoehle, kristallstadt, ...innen };
const solidAt = (m, x, y) => TILE_INFO[m.rows[y]?.[x]]?.solid ?? true;

for (const [id, m] of Object.entries(maps)) {
  test(`Karte ${id}: Zeilen gleich lang, nur bekannte Felder`, () => {
    const w = m.rows[0].length;
    m.rows.forEach((row, y) => {
      assert.equal(row.length, w, `Zeile ${y}`);
      for (const c of row) assert.ok(TILE_INFO[c], `unbekanntes Feld "${c}" in Zeile ${y}`);
    });
  });

  test(`Karte ${id}: Türen und Ausgänge stimmen`, () => {
    for (const [key, wp] of Object.entries(m.warps ?? {})) {
      const [x, y] = key.split(',').map(Number);
      assert.equal(solidAt(m, x, y), false, `Tür ${key} liegt auf festem Feld`);
      const target = maps[wp.map];
      assert.ok(target, `Ziel-Karte ${wp.map} fehlt`);
      assert.equal(solidAt(target, wp.x, wp.y), false, `Ziel ${wp.x},${wp.y} in ${wp.map} ist fest`);
      assert.ok(!target.warps?.[`${wp.x},${wp.y}`], 'Ziel liegt direkt auf einer Tür (Endlosschleife)');
    }
    for (const n of m.npcs ?? []) assert.equal(solidAt(m, n.x, n.y), false, `Figur ${n.x},${n.y}`);
  });
}

test('Jeder Trainer auf einer Karte existiert und hat ein Team', () => {
  for (const m of Object.values(maps)) {
    for (const n of m.npcs ?? []) {
      if (!n.trainer) continue;
      assert.ok(TRAINERS[n.trainer], `Trainer ${n.trainer} fehlt in trainers.js`);
      assert.ok(TRAINERS[n.trainer].team.length > 0);
    }
  }
});

test('Laden verkauft nur Gegenstände, die es gibt, mit Preis', () => {
  for (const shop of Object.values(SHOPS)) {
    for (const id of shop.stock) {
      assert.ok(ITEMS[id], id);
      assert.ok(ITEMS[id].price > 0, `${id} hat keinen Preis`);
    }
  }
});
