// Tägliche Kopfgelder, Tagesbonus-Serie, Pech-Schutz und Steintausch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kopfgelder, kopfgeldZaehlen, tagesbonus, tagNummer, pechZaehlen, pechVorbei, PECH_GRENZE, steinTausch } from '../src/abenteuer/kopfgeld.js';

const TAG = 86400000;
const jetzt = Date.UTC(2026, 11, 28, 12);

test('Drei Kopfgelder pro Tag, gleich für alle, am nächsten Tag neue', () => {
  const a = {}, b = {};
  const la = kopfgelder(a, jetzt), lb = kopfgelder(b, jetzt);
  assert.equal(la.length, 3);
  assert.deepEqual(la.map((k) => k.text), lb.map((k) => k.text), 'beide Spieler gleich');
  assert.equal(new Set(la.map((k) => k.art)).size, 3, 'drei verschiedene Arten');
  assert.ok(la[2].splitter && la[2].lohn > la[0].lohn, 'das schwerste gibt einen Sternsplitter');
  kopfgelder(a, jetzt + TAG);
  assert.equal(a.kopfgeld.tag, tagNummer(jetzt + TAG));
});

test('Kopfgelder zählen hoch und melden sich genau einmal als erledigt', () => {
  const f = {};
  f.kopfgeld = { tag: tagNummer(jetzt), liste: [{ art: 'gegner', ziel: 3, stand: 0, fertig: false, lohn: 100, text: 'x' }, { art: 'kammer', ziel: 5, stand: 0, fertig: false, lohn: 200, text: 'y' }] };
  assert.equal(kopfgeldZaehlen(f, 'gegner', 1, jetzt).length, 0);
  kopfgeldZaehlen(f, 'gegner', 1, jetzt);
  assert.equal(kopfgeldZaehlen(f, 'gegner', 1, jetzt).length, 1);
  assert.equal(kopfgeldZaehlen(f, 'gegner', 1, jetzt).length, 0, 'nicht zweimal');
  kopfgeldZaehlen(f, 'kammer', 4, jetzt);
  kopfgeldZaehlen(f, 'kammer', 2, jetzt);
  assert.equal(f.kopfgeld.liste[1].stand, 4, 'Kammer: höchster Wert zählt');
});

test('Tagesbonus: einmal pro Tag, Serie wächst bis 7 (Sternsplitter), Lücke setzt zurück', () => {
  const f = {};
  assert.equal(tagesbonus(f, jetzt).serie, 1);
  assert.equal(tagesbonus(f, jetzt + 1000), null, 'heute schon');
  let b;
  for (let i = 1; i < 7; i++) b = tagesbonus(f, jetzt + i * TAG);
  assert.equal(b.serie, 7);
  assert.equal(b.splitter, true);
  assert.equal(b.muenzen, 350);
  assert.equal(tagesbonus(f, jetzt + 7 * TAG).serie, 1, 'nach 7 von vorn');
  assert.equal(tagesbonus(f, jetzt + 10 * TAG).serie, 1, 'Lücke: von vorn');
});

test('Pech-Schutz und Steintausch', () => {
  const f = {};
  for (let i = 1; i < PECH_GRENZE; i++) assert.equal(pechZaehlen(f), false);
  assert.equal(pechZaehlen(f), true);
  pechZaehlen(f); pechVorbei(f);
  assert.equal(f.pech, 0);
  const items = { edel_topas: 4 };
  assert.equal(steinTausch(items, 'edel_topas', 'edel_rubin'), true);
  assert.deepEqual(items, { edel_topas: 1, edel_rubin: 1 });
  assert.equal(steinTausch(items, 'edel_topas', 'edel_rubin'), false);
});
