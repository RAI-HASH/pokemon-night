// Dorf wächst: Land kaufen, Rohstoffe, Ansehen und Dorfstufen, Gewächshaus, Imkerei, neue Arbeiter, Auftragstafel.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TILE_INFO } from '../data/maps/tiles.js';
import { BAUPLAENE, DORFSTUFEN, ARBEITER } from '../data/dorf/bauplaene.js';
import { LAND } from '../data/dorf/land.js';
import { AUFTRAEGE_OFFEN } from '../data/dorf/auftraege.js';
import { drawTile } from '../src/world/draw.js';
import {
  neuesDorf, dorfKarte, grund, baue, reisseAb, bauFehler, bauAb, erzDa, ansehen, dorfStufe, stufePruefen, landFehler, kaufeLand,
  tafelFreiraeumen, objektAuf, pflanze, wachsTempo, stufe, stallBereit, inTruhe, arbeiterTick, DORF_ANKUNFT, DORF_AUFTRAEGE,
  DORF_BREITE, DORF_HOEHE,
} from '../src/dorf/dorf.js';
import { auftraegeAuffrischen, liefere, fehltFuer, neuerAuftrag, tagVon } from '../src/dorf/auftraege.js';

const MIN = 60000;
const TAG = new Date(2026, 11, 27, 10).getTime();
const folge = (...z) => { let i = 0; return () => z[i++ % z.length]; };

test('Karte: 44 x 34 Felder; ohne Land Wald mit Schildern, mit allem Land ist jedes begehbare Feld vom Portal aus erreichbar', () => {
  const d = neuesDorf(0);
  for (const land of [{}, { wald: true }, { wald: true, strand: true, berg: true }, { strand: true, berg: true }]) {
    const G = grund({ land });
    assert.equal(G.length, DORF_HOEHE);
    G.forEach((r, y) => { assert.equal(r.length, DORF_BREITE, `Zeile ${y}`); for (const c of r) assert.ok(TILE_INFO[c], `unbekanntes Feld ${c}`); });
  }
  assert.equal(grund({})[11][29], 'ɀ');                               // Schild zum Waldstück
  assert.equal(grund({})[23][13], 'ɀ');                               // Schild zum Strand
  assert.ok(!grund({}).join('').includes('ȫ'));                       // ohne Wald keine Holzstämme
  assert.equal(grund({ land: { wald: true } })[11][29], 'Ц');         // gekauft: das Tor in der Burgmauer ist offen
  assert.equal(grund({ land: { wald: true } })[23][37], 'ɀ');         // jetzt steht das Schild zur Bergwiese im Wald

  d.land = { wald: true, strand: true, berg: true };
  const m = dorfKarte(d, null, { now: 0 });
  const frei = (x, y) => TILE_INFO[m.rows[y]?.[x]]?.solid === false;
  const gesehen = new Set([`${DORF_ANKUNFT.x},${DORF_ANKUNFT.y}`]);
  const schlange = [[DORF_ANKUNFT.x, DORF_ANKUNFT.y]];
  while (schlange.length) {
    const [x, y] = schlange.shift();
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (frei(nx, ny) && !gesehen.has(`${nx},${ny}`)) { gesehen.add(`${nx},${ny}`); schlange.push([nx, ny]); }
  }
  const nichtErreicht = [];
  m.rows.forEach((r, y) => [...r].forEach((c, x) => { if (frei(x, y) && !gesehen.has(`${x},${y}`)) nichtErreicht.push(`${x},${y}`); }));
  assert.deepEqual(nichtErreicht, []);
  for (const zone of ['wald', 'strand', 'berg']) assert.ok(Object.keys(m.interact).every((key) => m.interact[key].zone !== zone), `${zone}: kein Schild mehr`);
});

test('Land kaufen: erst ab der Stufe, die Bergwiese braucht Wald oder Strand, Geld muss reichen', () => {
  const d = neuesDorf(0);
  assert.match(landFehler(d, 'wald', 5000), /Stufe 2/);
  d.stufe = 4;
  assert.match(landFehler(d, 'berg', 5000), /Waldstück oder Strand/);
  assert.match(landFehler(d, 'wald', 100), new RegExp(`fehlen ${LAND.wald.preis - 100}`));
  assert.equal(landFehler(d, 'wald', LAND.wald.preis), null);
  kaufeLand(d, 'wald');
  assert.equal(landFehler(d, 'berg', 5000), null);
  assert.match(landFehler(d, 'wald', 5000), /schon/);
  assert.equal(bauFehler(d, 'bank', 35, 9), null);                     // auf der Lichtung kann man bauen
  assert.equal(bauFehler(d, 'bank', 3, 26), 'Hier ist kein freier Bauplatz.');   // Strand noch nicht gekauft
});

test('Rohstoffe: Holz im Wald, Muscheln am Strand, Kristalle am Berg; abgebaut wachsen sie nach', () => {
  const d = neuesDorf(0);
  d.land = { wald: true, strand: true, berg: true };
  const G = grund(d);
  const finde = (c) => { for (let y = 0; y < G.length; y++) { const x = G[y].indexOf(c); if (x >= 0) return [x, y]; } return null; };
  for (const [c, item, nach] of [['ȫ', 'holz', 4], ['Ⱥ', 'muschel', 6], ['ȼ', 'kristall', 10], ['ê', 'erz', 3]]) {
    const [x, y] = finde(c);
    const e = bauAb(d, x, y, 0, () => 0.99);
    assert.deepEqual([e.item, e.menge], [item, 1]);
    assert.equal(bauAb(d, x, y, MIN, () => 0), null);                  // gerade abgebaut
    assert.notEqual(dorfKarte(d, null, { now: MIN }).rows[y][x], c);   // Baumstumpf, leerer Sand, Geröll
    assert.ok(erzDa(d, x, y, nach * MIN));
  }
  assert.equal(bauAb(neuesDorf(0), ...finde('ȫ'), 0), null);          // ohne gekauften Wald gibt es dort nichts
});

test('Ansehen und Dorfstufe: steigt durchs Bauen und Aufträge, sinkt nicht durchs Abreißen', () => {
  const d = neuesDorf(0);
  assert.equal(dorfStufe(d), 1);
  assert.equal(stufePruefen(d), null);
  const stall = baue(d, 'kuhstall', 12, 9);                          // 600 Münzen = 30 Ansehen
  d.ruhm = 100;
  assert.equal(ansehen(d) >= DORFSTUFEN[1].ab, true);
  assert.equal(stufePruefen(d).name, 'Dorf');
  assert.equal(stufePruefen(d), null);                                 // nur einmal feiern
  reisseAb(d, stall);
  d.ruhm = 0;
  assert.equal(dorfStufe(d), 2);                                       // erreichte Stufe bleibt
});

test('Gewächshaus: Äcker in der Nähe wachsen doppelt so schnell, weiter weg normal', () => {
  const d = neuesDorf(0);
  baue(d, 'gewaechshaus', 12, 9);
  const nah = baue(d, 'feld', 12, 13), fern = baue(d, 'feld', 24, 14);
  assert.equal(wachsTempo(d, nah), 0.5);
  assert.equal(wachsTempo(d, fern), 1);
  pflanze(nah, 'saat_weizen', 0, wachsTempo(d, nah));
  pflanze(fern, 'saat_weizen', 0, wachsTempo(d, fern));
  assert.equal(stufe(nah, 2 * MIN), 3);                                // Weizen braucht sonst 4 Minuten
  assert.notEqual(stufe(fern, 2 * MIN), 3);
});

test('Imkerei: Bienen machen Honig, mit Blumen in der Nähe schneller', () => {
  const d = neuesDorf(0);
  const imkerei = baue(d, 'imkerei', 12, 9, 0);
  assert.equal(stallBereit(imkerei, 7 * MIN, d), 1);
  for (let x = 12; x < 17; x++) baue(d, 'beet_rot', x, 13);
  assert.equal(stallBereit(imkerei, 7 * MIN, d), 1);
  assert.equal(stallBereit(imkerei, 4.3 * MIN, d), 1);                 // 5 Beete: 40 % schneller
  assert.equal(dorfKarte(d, null).npcs.filter((n) => n.stall === imkerei.id).length, 0);   // Bienen sind kein Tier zum Antippen
});

test('Müller mahlt Weizen aus der Farmtruhe, die Weberin webt Flachs', () => {
  const d = neuesDorf(0);
  baue(d, 'muehle', 12, 9);
  baue(d, 'weberei', 18, 9);
  d.arbeiter.mueller = { seit: 0 };
  d.arbeiter.weber = { seit: 0 };
  inTruhe(d, 'weizen', 4);
  const items = { flachs: 3 };
  arbeiterTick(d, items, 12 * MIN);
  assert.equal(items.mehl, 2);
  assert.equal(d.truhe.weizen, 0);
  assert.equal(items.leinen, 1);
  assert.ok(ARBEITER.mueller && ARBEITER.weber);
  const karte = dorfKarte(d, null);
  assert.ok(karte.npcs.some((n) => n.rolle === 'mueller') && karte.npcs.some((n) => n.rolle === 'weber'));
  assert.equal(TILE_INFO[karte.rows[9][12]].name, 'muehleBau');
});

test('Auftragstafel: so viele Aufträge wie die Stufe erlaubt, jeden Tag neue, liefern gibt Lohn, Ansehen und Baupläne', () => {
  const d = neuesDorf(0);
  assert.ok(auftraegeAuffrischen(d, 1, TAG, folge(0.1, 0.5, 0.9, 0.3)));
  assert.equal(d.auftraege.liste.length, AUFTRAEGE_OFFEN[0]);
  assert.equal(auftraegeAuffrischen(d, 1, TAG + MIN, Math.random), false);
  auftraegeAuffrischen(d, 3, TAG + 2 * MIN);
  assert.equal(d.auftraege.liste.length, AUFTRAEGE_OFFEN[2]);           // neue Stufe: mehr Aufträge
  const a = d.auftraege.liste[0];
  assert.ok(Object.keys(a.will).length >= 1 && a.muenzen > 0 && a.ruhm > 0);
  const items = {};
  assert.equal(liefere(d, items, 0, TAG), null);                         // nichts da
  for (const [id, n] of Object.entries(a.will)) { items[id] = n - 1; inTruhe(d, id, 1); }
  assert.deepEqual(fehltFuer(a, items, d.truhe), []);
  const plan = a.plan ?? 'herzbrunnen';
  a.plan = plan;
  assert.equal(liefere(d, items, 0, TAG), a);
  assert.ok(Object.keys(a.will).every((id) => items[id] === 0 && d.truhe[id] === 0));
  assert.equal(d.ruhm, a.ruhm);
  assert.deepEqual(d.plaene, [plan]);
  assert.equal(d.auftraege.liste[0].leer, true);
  auftraegeAuffrischen(d, 3, TAG + 5 * MIN);
  assert.equal(d.auftraege.liste[0].leer, true);                         // noch Wartezeit
  auftraegeAuffrischen(d, 3, TAG + 11 * MIN);
  assert.ok(!d.auftraege.liste[0].leer);
  const morgen = TAG + 24 * 60 * MIN;
  auftraegeAuffrischen(d, 3, morgen);
  assert.equal(d.auftraege.tag, tagVon(morgen));
  for (let i = 0; i < 40; i++) assert.notEqual(neuerAuftrag(d, 5, Math.random).plan, plan);   // schon bekommen: kommt nicht nochmal
});

test('Alte Spielstände: steht etwas auf dem Platz der Auftragstafel, rückt es daneben', () => {
  const d = neuesDorf(0);
  d.objekte.push({ id: 'alt', art: 'bank', x: DORF_AUFTRAEGE.x, y: DORF_AUFTRAEGE.y });
  const r = tafelFreiraeumen(d);
  assert.equal(r.geld, 0);
  assert.notDeepEqual([r.o.x, r.o.y], [DORF_AUFTRAEGE.x, DORF_AUFTRAEGE.y]);
  assert.equal(objektAuf(d, DORF_AUFTRAEGE.x, DORF_AUFTRAEGE.y), null);
  assert.equal(tafelFreiraeumen(d), null);
  assert.equal(dorfKarte(d, null).interact[`${DORF_AUFTRAEGE.x},${DORF_AUFTRAEGE.y}`].dorf, 'auftraege');
});

test('Neue Felder lassen sich zeichnen (Rohstoffe, Tafeln, Schilder, Dächer mit Honig und Leinen)', () => {
  const ctx = { fillRect() {}, beginPath() {}, arc() {}, fill() {}, save() {}, restore() {}, translate() {}, rotate() {}, set fillStyle(v) {}, set globalAlpha(v) {} };
  for (const n of ['holzstamm', 'baumstumpf', 'muschel', 'muschelLeer', 'kristall', 'kristallLeer', 'auftragstafel', 'landSchild', 'eaveYellowHonig', 'eavePurpleLeinen', 'muehleBau', 'glashausBau']) {
    drawTile(ctx, n, 0, 0, 32, 1, 1, 2, { phase: 'nacht' }, () => 'grass');
  }
  assert.ok(Object.values(BAUPLAENE).filter((b) => b.plan).length >= 5);
});

test('Aufträge wünschen am Anfang nur, was das Dorf auch herstellen kann', async () => {
  const { machbar } = await import('../src/dorf/auftraege.js');
  const d = neuesDorf(0);
  d.auftraege ??= { liste: [] };
  assert.equal(machbar(d, 'weizen'), true);
  assert.equal(machbar(d, 'ei'), false, 'ohne Hühnerstall keine Eier');
  assert.equal(machbar(d, 'brot'), false, 'ohne Bäckerei kein Brot');
  assert.equal(machbar(d, 'holz'), false, 'ohne Waldstück kein Holz');
  for (let i = 0; i < 60; i++) for (const id of Object.keys(neuerAuftrag(d, 1, Math.random).will)) assert.ok(machbar(d, id), id);
});
