// Abenteuer-Modus (src/abenteuer/abenteuer.js): Schwert, Gras schneiden, Gegner, Herzen, Funde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer, START_HERZEN, SCHWERT_DAUER, UNVERWUNDBAR, GEGNER_KP } from '../src/abenteuer/abenteuer.js';

const nichts = { dir: null, consume: () => false, consumeDirPress: () => null, isDown: () => false };
const druckA = () => { let einmal = true; return { ...nichts, consume: (k) => (k === 'a' && einmal ? !(einmal = false) : false) }; };

function aufbau(rows, zufall = () => 0.99) {
  const map = { id: 'testwiese', rows, warps: {}, npcs: [] };
  const w = new World(map, { x: 1, y: 1, dir: 'right' });
  const geld = [];
  let tot = 0;
  const a = new Abenteuer({ flags: {}, onGeld: (n) => geld.push(n), onTod: () => tot++, zufall });
  w.abenteuer = a;
  return { w, a, geld, tote: () => tot };
}
const lauf = (w, sek, input = nichts) => { for (let t = 0; t < sek; t += 0.02) w.update(0.02, input); };

test('Start mit 3 Herzen', () => {
  const { a } = aufbau(['.....', '.....']);
  assert.deepEqual(a.herzen, { max: START_HERZEN, hp: START_HERZEN });
  assert.equal(START_HERZEN, 6);
});

test('A vor hohem Gras: Schwert schneidet es (Figur bleibt beim Schlag stehen)', () => {
  const { w, a } = aufbau(['.....', '..G..', '.....']);
  w.update(0.02, druckA());
  assert.ok(a.schlag, 'Schlag läuft');
  assert.ok(a.gesperrt());
  lauf(w, SCHWERT_DAUER + 0.05);
  assert.equal(a.schlag, null);
  assert.equal(w.charAt(2, 1), '.', 'Gras ist ab');
  w.setMap(w.map, { x: 1, y: 1, dir: 'right' });
  assert.equal(w.charAt(2, 1), 'G', 'wächst beim nächsten Betreten nach');
});

test('Gegner: zwei Treffer, dann weg (und vielleicht ein Fund)', () => {
  const { w, a } = aufbau(['.....', '.....', '.....'], () => 0.0);
  a.gegner = [{ x: 2, y: 1, fromX: 2, fromY: 1, wp: 1, moving: false, kp: GEGNER_KP, cool: 99, aua: 0, dir: 'left' }];
  a.unverwundbar = 99;                                  // Berührung zählt hier nicht
  w.update(0.02, druckA());
  lauf(w, SCHWERT_DAUER + 0.05);
  assert.equal(a.gegner.length, 1);
  assert.equal(a.gegner[0].kp, GEGNER_KP - 1);
  a.gegner[0] = { ...a.gegner[0], x: 2, y: 1, fromX: 2, fromY: 1, wp: 1, moving: false, cool: 99 };
  w.update(0.02, druckA());
  lauf(w, SCHWERT_DAUER + 0.05);
  assert.equal(a.gegner.length, 0, 'besiegt');
  assert.equal(a.funde.length, 1, 'mit Zufall 0 bleibt ein Herz liegen');
  assert.equal(a.funde[0].art, 'herz');
});

test('Berührung kostet ein halbes Herz, danach kurz unverwundbar', () => {
  const { w, a } = aufbau(['.....', '.....', '.....']);
  a.gegner = [{ x: 1, y: 1, fromX: 1, fromY: 1, wp: 1, moving: false, kp: 2, cool: 99, aua: 0, dir: 'left' }];
  w.update(0.02, nichts);
  assert.equal(a.herzen.hp, START_HERZEN - 1);
  assert.ok(a.unverwundbar > 0);
  a.gegner[0] = { ...a.gegner[0], x: w.p.x, y: w.p.y, fromX: w.p.x, fromY: w.p.y };
  w.update(0.02, nichts);
  assert.equal(a.herzen.hp, START_HERZEN - 1, 'kein zweiter Treffer sofort');
  lauf(w, UNVERWUNDBAR + 0.1);
  assert.ok(a.herzen.hp < START_HERZEN - 1, 'danach wieder verwundbar');
});

test('Alle Herzen weg: Zusammenbruch, Herzen wieder voll', () => {
  const { w, a, tote } = aufbau(['.....', '.....', '.....']);
  a.herzen.hp = 1;
  a.gegner = [{ x: 1, y: 1, fromX: 1, fromY: 1, wp: 1, moving: false, kp: 2, cool: 99, aua: 0, dir: 'left' }];
  w.update(0.02, nichts);
  assert.equal(tote(), 1);
  assert.equal(a.herzen.hp, a.herzen.max);
});

test('Funde einsammeln: Herz heilt, Münzen landen im Geldbeutel', () => {
  const { w, a, geld } = aufbau(['.....', '.....', '.....']);
  a.herzen.hp = 2;
  a.funde = [{ x: 1, y: 1, art: 'herz', t: 0 }, { x: 1, y: 1, art: 'muenze', wert: 5, t: 0 }];
  w.update(0.02, nichts);
  assert.equal(a.herzen.hp, 4);
  assert.deepEqual(geld, [5]);
  assert.equal(a.funde.length, 0);
});

test('Gegner wohnen im hohen Gras, nicht direkt neben dem Ankunftsfeld', () => {
  const rows = ['..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG', '..........GGGGGGGGGG'];
  const { w, a } = aufbau(rows, Math.random);
  a.neueKarte(w);
  assert.ok(a.gegner.length >= 1 && a.gegner.length <= 5);
  for (const g of a.gegner) {
    assert.equal(w.charAt(g.x, g.y), 'G');
    assert.ok(Math.abs(g.x - 1) + Math.abs(g.y - 1) >= 6);
  }
  const leer = aufbau(['.....', '.....']);
  leer.a.neueKarte(leer.w);
  assert.equal(leer.a.gegner.length, 0, 'ohne hohes Gras keine Gegner (Städte, Häuser)');
});

test('Rückstoß: weg vom Gegner, auch wenn er gerade auf dein Feld läuft', () => {
  const { w, a } = aufbau(['.....', '.....', '.....']);
  w.teleport({ x: 2, y: 1, dir: 'right' });
  a.gegner = [{ x: 2, y: 1, fromX: 3, fromY: 1, wp: 0.5, moving: true, kp: 2, cool: 99, aua: 0, dir: 'left' }];
  w.update(0.02, nichts);
  assert.deepEqual([w.p.x, w.p.y], [1, 1]);
});
