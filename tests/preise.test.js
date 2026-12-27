// Preise: alles zwischen 1 und 1000 Münzen, und die Reihenfolge passt (Besseres kostet mehr).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAUPLAENE, ARBEITER, SCHWERTER, DORF_ITEMS } from '../data/dorf/bauplaene.js';
import { ITEMS } from '../data/items/items.js';
import { LAND } from '../data/dorf/land.js';
import { HERZAMULETT } from '../data/dorf/schaetze.js';

const alle = () => [
  ...Object.entries(BAUPLAENE).filter(([, b]) => b.preis).map(([id, b]) => [id, b.preis]),
  ...Object.entries(ARBEITER).map(([id, a]) => [id, a.preis]),
  ...SCHWERTER.filter((s) => s.preis).map((s) => [s.name, s.preis]),
  ...Object.entries(ITEMS).filter(([, i]) => i.price).map(([id, i]) => [id, i.price]),
  ...Object.entries(LAND).map(([id, l]) => [id, l.preis]),
  ...Object.entries(DORF_ITEMS).filter(([, i]) => i.wert).map(([id, i]) => [id, i.wert]),
  ['herzamulett', HERZAMULETT.preis],
];

test('Alle Preise und Werte liegen zwischen 1 und 1000 Münzen', () => {
  for (const [id, p] of alle()) assert.ok(p >= 1 && p <= 1000, `${id}: ${p}`);
});

test('Rangfolge: bessere Schwerter und größeres Land kosten mehr', () => {
  const s = SCHWERTER.filter((x) => x.preis).map((x) => x.preis);
  assert.deepEqual(s, [...s].sort((a, b) => a - b));
  assert.ok(LAND.wald.preis < LAND.strand.preis && LAND.strand.preis < LAND.berg.preis);
  assert.ok(DORF_ITEMS.edel_sternsplitter.wert > DORF_ITEMS.edel_rubin.wert && DORF_ITEMS.edel_rubin.wert > DORF_ITEMS.edel_topas.wert);
  assert.ok(DORF_ITEMS.brot.wert > DORF_ITEMS.weizen.wert * 3 - 1, 'Brot lohnt sich mehr als der Weizen dafür');
});
