// Automatisches Zielen: jede Aktion (Schlag, Rundumschlag, Sprintschlag, Arkankugel, Felsbrocken) visiert den nächsten lebenden Gegner an.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer, GEGNER_ARTEN, ZIEL_WEITE, ZAUBER_WEITE, FELS_WEITE, WIRBEL_LADEN, SPRINT_LADEN } from '../src/abenteuer/abenteuer.js';

const ROWS = Array.from({ length: 15 }, () => '.'.repeat(21));

/** Eingabe zum Testen: Laufvektor, A gehalten. */
const eingabe = ({ x = 0, y = 0, halten = false } = {}) => {
  const l = Math.hypot(x, y) || 1;
  return { dir: null, vec: { x: x / l, y: y / l }, consume: () => false, consumeDirPress: () => null, isDown: (k) => (k === 'a' ? halten : false) };
};

function aufbau(klasse, start = { x: 10, y: 7, dir: 'right' }, kraft = {}) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, start);
  const a = new Abenteuer({ flags: { klasse, kraft }, zufall: () => 0.5 });
  w.abenteuer = a;
  w.teleport(start);
  a.gegner = [];
  return { w, a };
}
/** Gegner, der still steht (betäubt), mitten auf Feld x, y. */
const gegner = (a, x, y, art = 'schatten') => {
  const g = { id: `g${a.gegner.length}`, art, fx: x, fy: y, vx: 0, vy: 0, kp: GEGNER_ARTEN[art].kp, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0 };
  a.gegner.push(g);
  return g;
};
const lauf = (w, sek, input = eingabe()) => { for (let t = 0; t < sek - 1e-9; t += 0.02) w.update(0.02, input); };
const winkelZu = (w, g) => Math.atan2(g.fy - w.p.fy, g.fx - w.p.fx);
const gleich = (x, y, eps = 0.05) => Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y))) < eps;

test('Krieger: Gegner hinter dir wird anvisiert, die Figur dreht sich um und der Schlag trifft', () => {
  const { w, a } = aufbau('krieger');
  const g = gegner(a, 8.6, 7);                                         // links (in Schwertweite), du schaust nach rechts
  a.schwert(w);
  assert.equal(w.p.dir, 'left');
  assert.ok(gleich(a.schlag.winkel, Math.PI));
  lauf(w, 0.3);
  assert.ok(g.kp < GEGNER_ARTEN.schatten.kp, 'getroffen');
});

test('Immer der nächste Gegner, und bei jedem Tastendruck neu bestimmt', () => {
  const { w, a } = aufbau('krieger');
  const fern = gegner(a, 10, 5);                                       // 2 Felder oben
  const nah = gegner(a, 11, 8);                                        // schräg rechts unten, näher
  a.schwert(w);
  assert.ok(gleich(a.schlag.winkel, winkelZu(w, nah)));
  lauf(w, 0.6);
  a.gegner.splice(a.gegner.indexOf(nah), 1);                           // der nahe ist weg
  a.combo = null;
  a.schwert(w);
  assert.ok(gleich(a.schlag.winkel, winkelZu(w, fern)), 'neues Ziel beim nächsten Drücken');
  assert.equal(w.p.dir, 'up');
});

test('Tote Gegner und Gegner außer Reichweite zählen nicht: dann geht die Aktion in Blickrichtung', () => {
  const { w, a } = aufbau('krieger', { x: 10, y: 7, dir: 'down' });
  gegner(a, 10, 7 - ZIEL_WEITE - 1);                                   // zu weit oben
  const tot = gegner(a, 9, 7); tot.kp = 0;                             // tot (wird gerade entfernt)
  a.schwert(w);
  assert.equal(w.p.dir, 'down');
  assert.ok(gleich(a.schlag.winkel, Math.PI / 2));
});

test('Beim Laufen: die Figur schaut zum Gegner, läuft aber in ihre Richtung weiter', () => {
  const { w, a } = aufbau('krieger');
  gegner(a, 10, 5);                                                    // oben
  const vorher = w.p.fx;
  a.schwert(w);
  lauf(w, 0.15, eingabe({ x: 1 }));                                    // nach rechts laufen
  assert.equal(w.p.dir, 'up', 'Blick zum Gegner');
  assert.ok(w.p.fx > vorher + 0.05, 'läuft weiter nach rechts');
  assert.ok(gleich(a.schlag.winkel, -Math.PI / 2, 0.3));
});

test('Krieger: Rundumschlag und Sprintschlag gehen auf den nächsten Gegner', () => {
  const { w, a } = aufbau('krieger');
  const g = gegner(a, 10, 9);                                          // unten
  a.laden = { t: WIRBEL_LADEN, bereit: true };                         // A war lange gehalten, jetzt losgelassen
  lauf(w, 0.02);
  assert.equal(a.schlag.art, 'wirbel');
  assert.equal(w.p.dir, 'down');
  const s = aufbau('krieger');
  const g2 = gegner(s.a, 12, 5);                                       // schräg rechts oben, in Sprintweite
  s.a.sprintLaden = { t: SPRINT_LADEN, winkel: Math.PI };              // aufgeladen, du liefst nach links
  lauf(s.w, 0.02, eingabe({ x: -1, halten: true }));
  assert.ok(s.a.sprint, 'Sprint gestartet');
  assert.ok(gleich(s.a.sprint.winkel, winkelZu(s.w, g2), 0.2), 'zum Gegner, nicht in Laufrichtung');
  void g;
});

test('Magier: Arkankugeln fliegen zum Gegner, auch hinter dir; ohne Gegner geradeaus', () => {
  const { w, a } = aufbau('magier');
  const g = gegner(a, 10 - (ZAUBER_WEITE - 1), 7);                     // weit links
  a.schwert(w);
  const k = a.geschosse.find((x) => x.art === 'kugel');
  assert.ok(k.vx < 0 && Math.abs(k.vy) < Math.abs(k.vx) * 0.1, 'fliegt nach links');
  assert.equal(w.p.dir, 'left');
  lauf(w, 1);
  assert.ok(g.kp < GEGNER_ARTEN.schatten.kp, 'getroffen');
  const leer = aufbau('magier', { x: 10, y: 7, dir: 'up' });
  leer.a.schwert(leer.w);
  const k2 = leer.a.geschosse[0];
  assert.ok(k2.vy < 0 && Math.abs(k2.vx) < 0.01, 'Blickrichtung oben');
});

test('Magier: Kugeln auf Stufe 5 (Fächer) zielen um den Gegner, der Felsbrocken landet auf ihm', () => {
  const { w, a } = aufbau('magier', undefined, { kugel: 5, fels: 5 });
  const g = gegner(a, 10, 7 + FELS_WEITE - 1);                         // unten
  a.schwert(w);
  const kugeln = a.geschosse.filter((x) => x.art === 'kugel');
  const mittel = kugeln.reduce((s, k) => s + Math.atan2(k.vy, k.vx), 0) / kugeln.length;   // der Fächer liegt um den Gegner herum
  assert.ok(gleich(mittel, winkelZu(w, g) - 0.1, 0.2), 'Fächer zum Gegner');
  a.geschosse = [];
  a._fels(w);
  const f = a.geschosse.find((x) => x.art === 'fels');
  assert.ok(Math.hypot(f.nachX - (g.fx + 0.5), f.nachY - (g.fy + 0.6)) < 0.01, 'Felsbrocken auf den Gegner');
  assert.equal(w.p.dir, 'down');
});

test('Blinzelsprung ist keine Angriffsaktion: B antippen beim Laufen springt in Laufrichtung', () => {
  const { w, a } = aufbau('magier');
  gegner(a, 10, 4);
  const laufB = { ...eingabe({ x: 1 }), isDown: (k) => k === 'b' };
  w.update(0.02, eingabe({ x: 1 }));
  w.update(0.02, laufB);                                               // B frisch gedrückt, beim Laufen nach rechts
  assert.ok(a.sprint && a.sprint.art === 'blink' && gleich(a.sprint.winkel, 0), 'Sprung nach rechts');
});

test('Krieger: B antippen beim Laufen sprintet zum nächsten Gegner, trifft, betäubt 0,5 s und bleibt davor stehen', () => {
  const { w, a } = aufbau('krieger');
  const g = gegner(a, 13, 7);
  g.benommen = 0; g.cool = 99; g.kp = 50;                              // zäh genug, um den Treffer zu überleben
  const kp0 = g.kp;
  w.update(0.02, eingabe({ x: 0, y: 1 }));                             // läuft nach unten, der Gegner steht rechts
  w.update(0.02, { ...eingabe({ x: 0, y: 1 }), isDown: (k) => k === 'b' });
  assert.ok(a.sprint && a.sprint.art === 'sprint' && a.sprint.ziel === g, 'Sprint auf den Gegner');
  lauf(w, 0.2);
  assert.ok(g.kp < kp0, 'getroffen');
  assert.ok(g.ko > 0, 'betäubt');
  assert.ok(w.p.fx < g.fx, 'nicht durchgerannt');
});
