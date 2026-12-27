// Haus von innen: Karte, Möbel stellen, verschieben, wegräumen, Tapete und Boden, Sammelregal, Bilder.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MOEBEL, TAPETEN, BOEDEN, HAUS_START, HERD_REZEPTE } from '../data/dorf/moebel.js';
import { DORF_ITEMS, REZEPTE } from '../data/dorf/bauplaene.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { drawTile } from '../src/world/draw.js';
import { MOEBEL_BILDER } from '../src/dorf/moebelbild.js';
import { neuesDorf, dorfKarte, DORF_TUER, stelleHer } from '../src/dorf/dorf.js';
import {
  innenAnlegen, hausKarte, moebelFehler, moebelOrt, moebelAuf, stelle, verschiebeMoebel, wegraeumen, insLager, ausLager,
  musterWaehlen, hatMuster, regalLegen, regalNehmen, schatzErlaubt, HAUS_ANKUNFT, HAUS_MATTE, HAUS_KISTE,
} from '../src/dorf/haus.js';
import { ortKey } from '../src/online/online.js';

const ctx = { fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, stroke() {}, rect() {}, clip() {}, arc() {}, fill() {}, save() {}, restore() {}, createRadialGradient: () => ({ addColorStop() {} }), set fillStyle(v) {}, set strokeStyle(v) {}, set lineWidth(v) {}, set globalAlpha(v) {} };
const BILD_NAMEN = new Set(Object.values(TILE_INFO).map((t) => t.name));

test('Jedes Möbel hat ein Bild in der Karte; neue Bilder lassen sich zeichnen', () => {
  for (const [art, m] of Object.entries(MOEBEL)) {
    assert.ok(BILD_NAMEN.has(m.bild), `${art}: Bild ${m.bild} fehlt in tiles.js`);
    assert.ok((m.preis > 0 || m.fund) && m.b >= 1 && m.h >= 1, art);   // Fundstücke (Abenteuer-Welt) kosten nichts
    const t = Object.values(TILE_INFO).find((i) => i.name === m.bild);
    assert.equal(!t.solid, !!m.begehbar, `${art}: begehbar passt nicht`);
  }
  for (const name of MOEBEL_BILDER) assert.ok(BILD_NAMEN.has(name), name);
  const innen = { tapete: 'sterne', boden: 'parkett', regal: { '1,2': ['fisch_koi', 'kristall', null] }, fische: ['fisch_karpfen', 'fisch_koi'] };
  for (const phase of ['tag', 'nacht']) for (const name of [...MOEBEL_BILDER, 'innerWall', 'floor', 'bed', 'sofa']) {
    for (const nb of [() => null, () => name]) drawTile(ctx, name, 0, 0, 32, 1, 2, 3, { phase, innen: () => innen }, nb);
  }
  for (const tapete of Object.keys(TAPETEN)) for (const ty of [0, 1]) drawTile(ctx, 'innerWall', 0, 0, 32, 3, ty, 1, { innen: () => ({ tapete }) });
  for (const boden of Object.keys(BOEDEN)) drawTile(ctx, 'floor', 0, 0, 32, 3, 4, 1, { innen: () => ({ boden }) });
});

test('Neues Haus: Grundeinrichtung, Tür nach draußen, Kiste zum Einrichten', () => {
  const d = neuesDorf(0);
  innenAnlegen(d);
  assert.equal(d.innen.moebel.length, HAUS_START.length);
  const m = hausKarte(d, { name: 'Test' });
  assert.ok(m.hausInnen && m.indoor && !m.besuch);
  for (const [x, y] of HAUS_MATTE) assert.deepEqual(m.warps[`${x},${y}`], { map: 'heimatdorf', x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' });
  assert.equal(m.interact[`${HAUS_KISTE.x},${HAUS_KISTE.y}`].was, 'kiste');
  assert.equal(TILE_INFO[m.rows[2][1]].name, 'bed');
  assert.ok(!TILE_INFO[m.rows[HAUS_ANKUNFT.y][HAUS_ANKUNFT.x]].solid);
  const fenster = d.innen.moebel.find((o) => o.art === 'fenster');
  assert.equal(TILE_INFO[m.rows[1][fenster.x]].name, 'fenster');
  const freund = hausKarte({ objekte: [] }, { name: 'Mia' }, { id: 'freundeshaus', besuch: true });   // Freund ohne Hausdaten
  assert.equal(freund.warps[`${HAUS_MATTE[0][0]},${HAUS_MATTE[0][1]}`].map, 'freundesdorf');
  assert.equal(freund.name, 'Haus von Mia');
  assert.ok(Object.values(freund.interact).every((e) => e.besuch));
  assert.equal(dorfKarte(d, null).interact[`${DORF_TUER.x},${DORF_TUER.y}`].dorf, 'haus');
  assert.equal(ortKey('hausinnen', 'a', 'b'), 'haus:a');
  assert.equal(ortKey('freundeshaus', 'a', 'b'), 'haus:b');
});

test('Möbel stellen: Wandbilder nur an die Wand, nichts vor die Tür, niemand wird eingesperrt', () => {
  const innen = innenAnlegen({});
  innen.moebel = [];
  assert.equal(moebelFehler(innen, 'sofa', 3, 3), null);
  assert.match(moebelFehler(innen, 'sofa', 3, 1), /Boden/);
  assert.match(moebelFehler(innen, 'wanduhr', 3, 3), /Wand/);
  assert.equal(moebelFehler(innen, 'wanduhr', 3, 1), null);
  assert.match(moebelFehler(innen, 'stuhl', 5, 7), /Tür/);
  assert.match(moebelFehler(innen, 'stuhl', 0, 4), /passt/);
  assert.match(moebelFehler(innen, 'stuhl', 4, 4, { spieler: { x: 4, y: 4 } }), /stehst/);
  stelle(innen, 'tisch', 3, 3);
  assert.match(moebelFehler(innen, 'stuhl', 4, 3), /schon/);
  assert.equal(moebelFehler(innen, 'teppich_rot', 3, 4), null);        // Teppich geht überall, wo frei ist
  stelle(innen, 'stuhl', 2, 2); stelle(innen, 'stuhl', 1, 3);         // Ecke (1,2) wäre mit einem dritten Stuhl zu
  assert.match(moebelFehler(innen, 'kommode', 3, 2), /versperrt/);
  assert.deepEqual(moebelOrt('sofa', 5, 5, 'up'), { x: 5, y: 4 });
  assert.deepEqual(moebelOrt('sofa', 5, 5, 'left'), { x: 3, y: 5 });
  assert.deepEqual(moebelOrt('doppelbett', 5, 5, 'down'), { x: 5, y: 6 });
});

test('Kaufen, aufstellen, verschieben, wegräumen: es geht nichts verloren', () => {
  const innen = innenAnlegen({});
  insLager(innen, 'sammelregal');
  assert.ok(ausLager(innen, 'sammelregal'));
  assert.ok(!ausLager(innen, 'sammelregal'));
  const o = stelle(innen, 'sammelregal', 4, 4);
  assert.equal(moebelAuf(innen, 4, 4), o);
  verschiebeMoebel(innen, o, 8, 3);
  assert.equal(moebelAuf(innen, 4, 4), null);
  const items = { fisch_koi: 1, kristall: 2, saat_weizen: 3 };
  assert.ok(!schatzErlaubt('saat_weizen') && !schatzErlaubt('angel') && schatzErlaubt('fisch_koi') && schatzErlaubt('gemuesesuppe'));
  assert.ok(regalLegen(innen, items, o, 0, 'fisch_koi'));
  assert.ok(regalLegen(innen, items, o, 1, 'kristall'));
  assert.ok(!regalLegen(innen, items, o, 2, 'saat_weizen'));
  assert.ok(!regalLegen(innen, items, o, 3, 'kristall'));              // Regal hat nur drei Plätze
  assert.ok(regalLegen(innen, items, o, 1, 'kristall'));               // austauschen: der alte kommt zurück
  assert.deepEqual(items, { fisch_koi: 0, kristall: 1, saat_weizen: 3 });
  assert.equal(hausKarte({ innen }).innen.regal['8,3'][0], 'fisch_koi');
  assert.equal(regalNehmen(innen, items, o, 1), 'kristall');
  assert.deepEqual(wegraeumen(innen, o), ['fisch_koi']);               // Schätze kommen beim Wegräumen zurück
  assert.equal(innen.lager.sammelregal, 1);
});

test('Tapete und Boden: einmal kaufen, dann jederzeit wechseln', () => {
  const innen = innenAnlegen({});
  assert.ok(hatMuster(innen, 'tapete', 'creme') && !hatMuster(innen, 'tapete', 'sterne'));
  assert.equal(musterWaehlen(innen, 'tapete', 'sterne', 10), null);    // zu wenig Geld
  assert.equal(musterWaehlen(innen, 'tapete', 'sterne', 1000), TAPETEN.sterne.preis);
  assert.equal(musterWaehlen(innen, 'tapete', 'creme', 0), 0);
  assert.equal(musterWaehlen(innen, 'tapete', 'sterne', 0), 0);        // gehört dir schon
  assert.equal(musterWaehlen(innen, 'boden', 'marmor', 1000), BOEDEN.marmor.preis);
  assert.deepEqual([innen.tapete, innen.boden], ['sterne', 'marmor']);
});

test('Am Herd kochen: neue Gerichte lassen sich verkaufen', () => {
  for (const [id, r] of Object.entries(HERD_REZEPTE)) {
    assert.ok(REZEPTE[id] && DORF_ITEMS[r.macht]?.wert > 0, id);
    for (const z of Object.keys(r.aus)) assert.ok(DORF_ITEMS[z], `${id}: ${z}`);
  }
  const items = { tomate: 3 };
  assert.ok(stelleHer(items, 'tomatensuppe'));
  assert.deepEqual(items, { tomate: 0, tomatensuppe: 1 });
});
