// Abenteuer-Modus: freies Laufen (src/abenteuer/lauf.js) und Kampfsystem (src/abenteuer/abenteuer.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer, START_HERZEN, SCHWERT_DAUER, WIRBEL_LADEN, WIRBEL_DAUER, UNVERWUNDBAR, GEGNER_ARTEN, ZAUBER_DAUER } from '../src/abenteuer/abenteuer.js';
import { LAUF, blockiert } from '../src/abenteuer/lauf.js';
import { SICHERE_ORTE, OHNE_LEUTE } from '../data/spielmodus.js';
import { MAPS } from '../data/maps/index.js';

/** Eingabe zum Testen: Richtung als Vektor, A frisch gedrückt / gehalten, B gehalten. */
function eingabe({ x = 0, y = 0, a = false, halten = false, b = false } = {}) {
  let frisch = a;
  const l = Math.hypot(x, y) || 1;
  return { dir: null, vec: { x: x / l, y: y / l }, consume: (k) => (k === 'a' && frisch ? !(frisch = false) : false), consumeDirPress: () => null, isDown: (k) => (k === 'a' ? halten : k === 'b' ? b : false) };
}
const ruhe = eingabe();

function aufbau(rows, zufall = () => 0.99, start = { x: 1, y: 1, dir: 'right' }) {
  const map = { id: 'testwiese', rows, warps: {}, npcs: [] };
  const w = new World(map, start);
  const geld = [];
  let tot = 0;
  const a = new Abenteuer({ flags: {}, onGeld: (n) => geld.push(n), onTod: () => tot++, zufall });
  w.abenteuer = a;
  w.teleport(start);
  return { w, a, geld, tote: () => tot };
}
const lauf = (w, sek, input = ruhe) => { for (let t = 0; t < sek - 1e-9; t += 0.02) w.update(0.02, input); };
const gegner = (art, x, y) => ({ art, boss: art === 'boss', fx: x, fy: y, vx: 0, vy: 0, kp: GEGNER_ARTEN[art].kp, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0 });

test('Start mit 3 Herzen', () => {
  const { a } = aufbau(['.....', '.....']);
  assert.deepEqual(a.herzen, { max: START_HERZEN, hp: START_HERZEN });
});

test('Freies Laufen: gleichmäßig, schräg, Wände halten auf', () => {
  const { w } = aufbau(['##########', '#........#', '#........#', '#........#', '##########']);
  lauf(w, 0.5, eingabe({ x: 1 }));
  assert.ok(Math.abs(w.p.fx - (1 + LAUF * 0.5)) < 0.15, `nach 0,5 s bei ${w.p.fx}`);
  assert.ok(w.p.fx % 1 !== 0, 'steht zwischen zwei Feldern (kein Feld-Raster mehr)');
  w.teleport({ x: 2, y: 2, dir: 'down' });
  lauf(w, 0.3, eingabe({ x: 1, y: 1 }));
  assert.ok(w.p.fx > 2.5 && w.p.fy > 2.2, 'schräg laufen geht');
  lauf(w, 3, eingabe({ y: -1 }));
  assert.ok(!blockiert(w, w.p.fx, w.p.fy), 'nicht in der Wand');
  assert.ok(w.p.fy > 0.4 && w.p.fy < 1, `oben an der Wand: ${w.p.fy}`);
});

test('An Ecken gleitet man vorbei statt hängen zu bleiben', () => {
  const { w } = aufbau(['#####', '#...#', '##.##', '#...#', '#####'], undefined, { x: 2, y: 1, dir: 'down' });
  w.p.fx = 2.3;                                     // etwas neben der Lücke
  lauf(w, 1, eingabe({ y: 1 }));
  assert.equal(w.p.y, 3, 'durch die Lücke gerutscht');
});

test('Eis: man rutscht Feld für Feld bis zum Hindernis', () => {
  const { w } = aufbau(['########', '#.4444q#', '########'], undefined, { x: 1, y: 1, dir: 'right' });
  lauf(w, 0.15, eingabe({ x: 1 }));
  lauf(w, 1.5);
  assert.deepEqual([w.p.fx, w.p.fy], [5, 1], 'vor der Säule eingerastet');
});

test('Felskante: von oben hinunterspringen', () => {
  const { w } = aufbau(['.....', '.....', 'jjjjj', '.....', '.....'], undefined, { x: 2, y: 1, dir: 'down' });
  lauf(w, 1, eingabe({ y: 1 }));
  assert.ok(w.p.y >= 3, `unten gelandet (y=${w.p.y})`);
});

test('Schwertschlag im Bogen: trifft vorn und schräg vorn, nicht hinten', () => {
  const { w, a } = aufbau(['.......', '.......', '.......', '.......', '.......'], undefined, { x: 3, y: 2, dir: 'right' });
  const vorn = gegner('schatten', 4, 2), schraeg = gegner('schatten', 4, 3), hinten = gegner('schatten', 2, 2);
  a.gegner = [vorn, schraeg, hinten];
  a.unverwundbar = 99;
  w.update(0.02, eingabe({ a: true }));
  lauf(w, SCHWERT_DAUER + 0.1);
  assert.equal(vorn.kp, 1);
  assert.equal(schraeg.kp, 1);
  assert.equal(hinten.kp, 2, 'hinten nicht getroffen');
  assert.ok(vorn.fx > 4, 'zurückgestoßen');
});

test('Gras schneiden mit dem Schwert', () => {
  const { w } = aufbau(['.....', '..G..', '.....']);
  w.update(0.02, eingabe({ a: true }));
  lauf(w, SCHWERT_DAUER + 0.05);
  assert.equal(w.charAt(2, 1), '.');
  w.setMap(w.map, { x: 1, y: 1, dir: 'right' });
  assert.equal(w.charAt(2, 1), 'G', 'wächst nach');
});

test('Wirbelattacke: A halten lädt, loslassen trifft rundherum doppelt', () => {
  const { w, a } = aufbau(['.......', '.......', '.......', '.......', '.......'], undefined, { x: 3, y: 2, dir: 'right' });
  const hinten = gegner('schatten', 2, 2), oben = gegner('schatten', 3, 1);
  a.gegner = [hinten, oben];
  a.unverwundbar = 99;
  w.update(0.02, eingabe({ a: true, halten: true }));
  lauf(w, SCHWERT_DAUER + WIRBEL_LADEN + 0.1, eingabe({ halten: true }));
  assert.ok(a.laden?.bereit, 'aufgeladen');
  lauf(w, WIRBEL_DAUER + 0.1);
  assert.ok(!a.gegner.includes(hinten) && !a.gegner.includes(oben), 'beide besiegt (2 Schaden)');
});

test('Berührung: halbes Herz, Rückstoß, kurz unverwundbar', () => {
  const { w, a } = aufbau(['.......', '.......', '.......'], undefined, { x: 3, y: 1, dir: 'right' });
  a.gegner = [gegner('schatten', 3.4, 1)];
  w.update(0.02, ruhe);
  assert.equal(a.herzen.hp, START_HERZEN - 1);
  lauf(w, 0.3);
  assert.ok(w.p.fx < 2.8, `zurückgestoßen: ${w.p.fx}`);
  const hp = a.herzen.hp;
  a.gegner[0].fx = w.p.fx; a.gegner[0].fy = w.p.fy;
  w.update(0.02, ruhe);
  assert.equal(a.herzen.hp, hp, 'kein zweiter Treffer sofort');
  lauf(w, UNVERWUNDBAR);
  assert.ok(a.herzen.hp < hp, 'danach wieder verwundbar');
});

test('Magier lädt erst auf (Vorwarnung), schießt dann; das Schwert zerschlägt Kugeln', () => {
  const { w, a } = aufbau(['..........', '..........', '..........'], () => 0.5, { x: 1, y: 1, dir: 'right' });
  const s = gegner('spucker', 6, 1); s.benommen = 0; s.cool = 0;
  a.gegner = [s];
  w.update(0.02, ruhe);
  assert.equal(s.zustand, 'zauber', 'Stab glüht');
  assert.equal(a.kugeln.length, 0, 'noch keine Kugel');
  lauf(w, ZAUBER_DAUER + 0.02);
  assert.equal(a.kugeln.length, 1, 'Kugel fliegt');
  assert.equal(s.dir, 'left', 'schaut dich an');
  a.kugeln[0].fx = 2; a.kugeln[0].fy = 1; a.kugeln[0].vx = 0; a.kugeln[0].vy = 0;
  w.update(0.02, eingabe({ a: true }));
  lauf(w, SCHWERT_DAUER);
  assert.ok(a.kugeln.length === 0 || a.kugeln.every((k) => k.zurueck), 'zurückgeschlagen (oder schon beim Magier eingeschlagen)');
  assert.equal(a.herzen.hp, START_HERZEN);
});

test('Alle Herzen weg: Zusammenbruch, Herzen wieder voll', () => {
  const { w, a, tote } = aufbau(['.....', '.....', '.....']);
  a.herzen.hp = 1;
  a.gegner = [gegner('schatten', 1, 1)];
  w.update(0.02, ruhe);
  assert.equal(tote(), 1);
  assert.equal(a.herzen.hp, a.herzen.max);
});

test('Funde einsammeln: Herz heilt, Münzen landen im Geldbeutel', () => {
  const { w, a, geld } = aufbau(['.....', '.....', '.....']);
  a.herzen.hp = 2;
  a.funde = [{ x: 1, y: 1, art: 'herz', t: 0 }, { x: 1, y: 1, art: 'muenze', wert: 5, t: 0 }];
  w.update(0.02, ruhe);
  assert.equal(a.herzen.hp, 4);
  assert.deepEqual(geld, [5]);
});

test('Gegner wohnen im hohen Gras, nicht direkt am Ankunftsfeld; verschiedene Arten', () => {
  const rows = ['..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG'];
  const { w, a } = aufbau(rows, Math.random);
  a.neueKarte(w);
  assert.ok(a.gegner.length >= 1 && a.gegner.length <= 8);            // mit Skelett-Trupp bis zu drei mehr
  for (const g of a.gegner) {
    assert.equal(w.charAt(g.fx, g.fy), 'G');
    assert.ok(GEGNER_ARTEN[g.art] && !g.boss);
  }
  const leer = aufbau(['.....', '.....']);
  leer.a.neueKarte(leer.w);
  assert.equal(leer.a.gegner.length, 0, 'ohne hohes Gras keine Gegner (Städte, Häuser)');
});

test('Sicherer Ort: Im Startdorf (dort wacht man auf) gibt es keine Gegner, auch nicht im hohen Gras', () => {
  const rows = ['..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG'];
  const { w, a } = aufbau(rows, Math.random);
  w.map.id = 'startdorf';
  a.neueKarte(w);
  assert.equal(a.gegner.length, 0);
  assert.ok(SICHERE_ORTE.has('startdorf'));
  const echt = new World(MAPS.startdorf, { ...MAPS.startdorf.spawn });
  const b = new Abenteuer({ flags: {}, onGeld() {}, onTod() {}, zufall: Math.random });
  echt.abenteuer = b;
  b.neueKarte(echt);
  assert.equal(b.gegner.length, 0, 'echtes Startdorf ohne Gegner');
});

test('A spricht das Nachbarfeld an, auch wenn man nicht genau auf der Feldmitte steht', () => {
  const { w } = aufbau(['.....', '..S..', '.....', '.....'], undefined, { x: 2, y: 2, dir: 'up' });
  let angesprochen = null;
  w.map.interact = { '2,1': { text: 'Schild' } };
  w.onInteract = (e) => { angesprochen = e; };
  for (const fy of [2, 2.2, 1.6]) {
    angesprochen = null;
    w.teleport({ x: 2, y: 2, dir: 'up' });
    w.p.fy = fy;
    w.update(0.02, eingabe({ a: true }));
    assert.ok(angesprochen, `bei fy=${fy}`);
  }
});

test('Ein Treffer unterbricht den Zauber des Magiers', () => {
  const { w, a } = aufbau(['.......', '.......', '.......'], () => 0.5, { x: 2, y: 1, dir: 'right' });
  const s = gegner('spucker', 3, 1); s.benommen = 0; s.cool = 0; s.kp = 5;
  a.gegner = [s];
  a.unverwundbar = 99;
  w.update(0.02, ruhe);
  assert.equal(s.zustand, 'zauber');
  w.update(0.02, eingabe({ a: true }));
  lauf(w, SCHWERT_DAUER + ZAUBER_DAUER);
  assert.equal(a.kugeln.length, 0, 'kein Schuss nach dem Treffer');
});

test('Gegnerbilder: jede Art und Richtung lässt sich zeichnen', async () => {
  const { zeichneGegnerBild, BILD } = await import('../src/abenteuer/gegnerbild.js');
  let n = 0;
  const ctx = { fillRect: () => n++, set fillStyle(v) {} };
  for (const art of Object.keys(BILD)) {
    for (const dir of ['up', 'down', 'left', 'right']) zeichneGegnerBild(ctx, art, 0, 0, 32, dir, { laeuft: true, schritt: 1, zauber: 0.8, aua: true });
  }
  assert.ok(n > 300);
});

test('Dichter Busch: sperrt den Weg, A davor schlägt ihn mit dem Schwert ab, dann geht es weiter', () => {
  const { w, a } = aufbau(['.....', '.u...', '.....'], undefined, { x: 1, y: 0, dir: 'down' });
  w.can = (id) => id !== 'sichel';                                     // wie im Spiel ohne Monster
  let hinweis = 0;
  w.onBlocked = () => hinweis++;
  a.gegner = [];
  lauf(w, 0.6, eingabe({ y: 1 }));
  assert.equal(w.p.y, 0, 'Busch hält auf');
  assert.equal(hinweis, 1, 'Hinweis, wenn man dagegen läuft');
  lauf(w, 1, eingabe({ y: 1 }));
  assert.equal(hinweis, 1, 'nur einmal pro Kartenbesuch');
  w.update(0.02, eingabe({ a: true }));
  assert.ok(a.schlag, 'A vor dem Busch: Schwertschlag statt Hinweis');
  lauf(w, SCHWERT_DAUER + 0.05);
  assert.equal(w.charAt(1, 1), '.', 'abgeschlagen');
  lauf(w, 0.6, eingabe({ y: 1 }));
  assert.ok(w.p.y >= 1, 'jetzt kommt man durch');
});

test('Keine Leute in Höhlen und Dungeons, wohl aber in Städten und Arenen', () => {
  assert.ok(OHNE_LEUTE(MAPS.wurzeltempel));
  assert.ok(OHNE_LEUTE(MAPS.kristallhoehle));
  assert.ok(!OHNE_LEUTE(MAPS.startdorf));
  assert.ok(!OHNE_LEUTE(MAPS.kristallstadt));
  assert.ok(!OHNE_LEUTE(MAPS.arena_geist));
  assert.ok(OHNE_LEUTE(MAPS.route2), 'auf Routen nur Monster');
  assert.ok(!OHNE_LEUTE(MAPS.wiesenrain, new Set(['wiesenrain'])), 'Dörfer haben Leute');
});
