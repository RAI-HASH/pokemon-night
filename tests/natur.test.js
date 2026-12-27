// Noch mehr Leben: Schafe und Schweine, Haustier, Angeln mit Sammelbuch, Jahreszeiten.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { FISCHE, HAUSTIERE, SAISONS } from '../data/dorf/natur.js';
import { BAUPLAENE, DORF_ITEMS, SAATEN, TIERE, EINMALIG } from '../data/dorf/bauplaene.js';
import { WUENSCHE } from '../data/dorf/auftraege.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { drawTile } from '../src/world/draw.js';
import { zeichneTier, zeichneHaustier } from '../src/dorf/tierbild.js';
import { neuesDorf, dorfKarte, baue, stallBereit, stelleHer } from '../src/dorf/dorf.js';
import { saisonVon, saatJetzt, wasserOrt, fischeHier, fischFangen, fischGroesse, insSammelbuch, fischHinweis } from '../src/dorf/natur.js';

const MIN = 60000;
const ctx = { fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, quadraticCurveTo() {}, stroke() {}, rect() {}, clip() {}, arc() {}, fill() {}, save() {}, restore() {}, createRadialGradient: () => ({ addColorStop() {} }), set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, set globalAlpha(v) {} };

test('Jahreszeiten nach dem Kalender; Jahreszeiten-Saat gibt es nur in ihrer Jahreszeit', () => {
  assert.equal(saisonVon(new Date(2026, 11, 27)), 'winter');
  assert.equal(saisonVon(new Date(2027, 0, 5)), 'winter');
  assert.equal(saisonVon(new Date(2027, 3, 1)), 'fruehling');
  assert.equal(saisonVon(new Date(2027, 6, 1)), 'sommer');
  assert.equal(saisonVon(new Date(2027, 9, 1)), 'herbst');
  for (const [k, s] of Object.entries(SAISONS)) {
    assert.equal(SAATEN[s.saat].saison, k);
    assert.ok(saatJetzt(s.saat, k));
    assert.ok(DORF_ITEMS[s.saat] && DORF_ITEMS[SAATEN[s.saat].wird].wert > 0);
  }
  assert.ok(!saatJetzt('saat_kohl', 'sommer'));
  assert.ok(saatJetzt('saat_weizen', 'sommer'));                       // normale Saat geht immer
});

test('Angeln: welche Fische beißen, hängt von Ort, Jahreszeit und Tageszeit ab', () => {
  assert.ok(fischeHier('teich', 'winter', 'tag').includes('fisch_eisfisch'));
  assert.ok(!fischeHier('teich', 'sommer', 'tag').includes('fisch_eisfisch'));
  assert.ok(!fischeHier('teich', 'winter', 'tag').includes('fisch_wels'));
  assert.ok(fischeHier('teich', 'winter', 'nacht').includes('fisch_wels'));
  assert.ok(fischeHier('meer', 'sommer', 'tag').every((id) => FISCHE[id].ort === 'meer'));
  for (const s of Object.keys(SAISONS)) for (const p of ['morgen', 'tag', 'abend', 'nacht']) for (const o of ['teich', 'meer']) assert.ok(fischeHier(o, s, p).length >= 3, `${o} ${s} ${p}`);
  assert.equal(fischFangen('teich', 'sommer', 'tag', () => 0), fischeHier('teich', 'sommer', 'tag')[0]);
  assert.equal(fischFangen('teich', 'sommer', 'tag', () => 0.9999), fischeHier('teich', 'sommer', 'tag').at(-1));
  for (const [id, f] of Object.entries(FISCHE)) {
    assert.ok(DORF_ITEMS[id]?.wert > 0, id);                           // jeder Fisch lässt sich verkaufen
    const cm = fischGroesse(id);
    assert.ok(cm >= f.cm[0] && cm <= f.cm[1]);
    assert.ok(fischHinweis(id).length > 5);
  }
  assert.equal(fischHinweis('fisch_leuchtqualle'), 'am Meer, im Herbst und Winter, nachts');
  assert.equal(wasserOrt(10, 31), 'meer');
  assert.equal(wasserOrt(5, 18), 'teich');
});

test('Sammelbuch: neue Art gibt Ansehen, merkt den größten Fang', () => {
  const d = neuesDorf(0);
  assert.deepEqual(insSammelbuch(d, 'fisch_karpfen', 30), { neu: true, rekord: true });
  assert.equal(d.ruhm, 5);
  assert.deepEqual(insSammelbuch(d, 'fisch_karpfen', 20), { neu: false, rekord: false });
  assert.deepEqual(insSammelbuch(d, 'fisch_karpfen', 50), { neu: false, rekord: true });
  assert.deepEqual(d.fische.fisch_karpfen, { n: 3, cm: 50 });
  assert.equal(d.ruhm, 5);
});

test('Angeln geht nur vom Ufer aus; am Strand ist es Meer', () => {
  const d = neuesDorf(0);
  d.land = { wald: true, strand: true };
  const m = dorfKarte(d, null);
  const stellen = Object.values(m.interact).filter((e) => e.dorf === 'angeln');
  assert.ok(stellen.length > 10);
  assert.ok(stellen.some((e) => wasserOrt(e.x, e.y) === 'meer'));
  assert.ok(stellen.some((e) => wasserOrt(e.x, e.y) === 'teich'));
  for (const e of stellen) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => TILE_INFO[m.rows[e.y + dy]?.[e.x + dx]]?.solid === false), `${e.x},${e.y}`);
  assert.ok(!m.interact['4,18']);                                       // mitten im See: kommt man nicht hin
});

test('Schafe geben Wolle, Schweine finden Trüffel; daraus werden Pullover und Trüffelbrot', () => {
  const d = neuesDorf(0);
  d.stufe = 3;
  const schafe = baue(d, 'schafweide', 12, 9, 0);
  const schweine = baue(d, 'schweinestall', 18, 9, 0);
  assert.equal(stallBereit(schafe, TIERE.schafweide.alle * MIN), 1);
  assert.equal(stallBereit(schweine, TIERE.schweinestall.alle * MIN), 1);
  const npcs = dorfKarte(d, null).npcs;
  assert.equal(npcs.filter((n) => n.tier === 'schaf').length, 3);
  assert.equal(npcs.filter((n) => n.tier === 'schwein').length, 2);
  const items = { wolle: 3, brot: 1, trueffel: 1 };
  assert.ok(stelleHer(items, 'pullover') && stelleHer(items, 'trueffelbrot'));
  assert.deepEqual([items.pullover, items.trueffelbrot, items.wolle], [1, 1, 0]);
  for (const id of Object.keys(WUENSCHE)) assert.ok(DORF_ITEMS[id], id);
});

test('Tierkorb: einmal bauen, mit A ansprechbar; Hund und Katze haben Fellfarben und Laute', () => {
  const d = neuesDorf(0);
  assert.ok(EINMALIG.has('tierkorb'));
  const korb = baue(d, 'tierkorb', 12, 9);
  assert.equal(dorfKarte(d, null).interact[`${korb.x},${korb.y}`].dorf, 'tierkorb');
  for (const t of Object.values(HAUSTIERE)) assert.ok(Object.keys(t.farben).length >= 3 && t.laute.length >= 3);
});

test('Neue Bilder lassen sich zeichnen (Tiere, Haustiere, Dächer, Tierkorb, Jahreszeiten-Äcker)', () => {
  for (const art of ['schaf', 'schwein']) for (const dir of ['left', 'right']) for (const moving of [false, true]) zeichneTier(ctx, 0, 0, 32, art, dir, 1, moving, { pick: true, kauen: true, zeit: 1 });
  for (const art of ['hund', 'katze']) for (const sitzt of [false, true]) zeichneHaustier(ctx, 0, 0, 32, art, '#a0683a', 'right', 1, !sitzt, { sitzt, wedeln: true, zeit: 2 });
  for (const n of ['eaveBlueWolle', 'eaveBrownTrueffel', 'tierkorb']) drawTile(ctx, n, 0, 0, 32, 1, 1, 2, { phase: 'tag' }, () => 'grass');
  for (const id of Object.keys(SAATEN)) for (const stufe of [0, 1, 2, 3]) {
    drawTile(ctx, 'acker', 0, 0, 32, 1, 1, 2, { feld: () => ({ saat: id, stufe, bild: SAATEN[id].bild }) }, () => 'grass');
  }
  for (const b of ['schafweide', 'schweinestall', 'tierkorb']) assert.ok(BAUPLAENE[b]);
});
