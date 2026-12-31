// Nebenwaffen auf Y antippen: Bumerang (Krieger) und Bannrune (Magier). Schwach, aber jede Art verhält sich anders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { NEBENWAFFEN, START_NEBEN, SAMMEL_NEBEN, NEBEN_PLUS_MAX } from '../data/abenteuer/nebenwaffen.js';
import { FAEHIGKEITEN } from '../data/abenteuer/faehigkeiten.js';
import { nebenFinden, nebenAusgeruestet, nebenAusTruhe, nebenAusKammer, nebenText, zufallsNeben } from '../src/abenteuer/nebenwaffen.js';

const ROWS = Array.from({ length: 21 }, () => '.'.repeat(31));
const eingabe = (y = false) => ({ dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: (k) => k === 'y' && y });
function aufbau(klasse, id, kraft = 1) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, { x: 15, y: 10, dir: 'right' });
  const a = new Abenteuer({ flags: { klasse, kraft: { bumerang: kraft, bann: kraft }, neben: { [klasse]: id }, nebenwaffen: { [id]: true } }, zufall: () => 0.5 });
  w.abenteuer = a; w.teleport({ x: 15, y: 10, dir: 'right' }); a.gegner = [];
  return { w, a };
}
const gegner = (a, x, y, o = {}) => { const g = { id: `g${a.gegner.length}`, art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 99, kpMax: 99, aua: 0, benommen: 99, ko: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0, ...o }; a.gegner.push(g); return g; };
const lauf = (w, sek, input = eingabe()) => { for (let t = 0; t < sek - 1e-9; t += 0.02) w.update(0.02, input); };
const tippen = (w) => { w.update(0.02, eingabe(true)); lauf(w, 0.06, eingabe(true)); w.update(0.02, eingabe()); };   // drücken und loslassen

test('Daten: Bumerangs für den Krieger, Runen für den Magier, jede mit Meisterkunst; Fähigkeiten mit 20 Stufen', () => {
  assert.equal(NEBENWAFFEN[START_NEBEN.krieger].klasse, 'krieger');
  assert.equal(NEBENWAFFEN[START_NEBEN.magier].klasse, 'magier');
  assert.ok(SAMMEL_NEBEN.filter((id) => NEBENWAFFEN[id].klasse === 'krieger').length >= 10);
  assert.ok(SAMMEL_NEBEN.filter((id) => NEBENWAFFEN[id].klasse === 'magier').length >= 8);
  for (const [id, w] of Object.entries(NEBENWAFFEN)) { assert.ok(w.meister && w.farben.length === 4, id); assert.ok(nebenText(w).length > 5); }
  for (const id of ['bumerang', 'bann']) assert.ok(FAEHIGKEITEN[id].stufen[20]);
});

test('Bumerang: fliegt los, trifft hin und zurück je einmal (schwach) und kommt zur Figur zurück', () => {
  const { w, a } = aufbau('krieger', 'holzbumerang');
  const g = gegner(a, 17.5, 10);
  tippen(w);
  assert.equal(a.neben.filter((e) => e.art === 'bumerang').length, 1);
  lauf(w, 2.5);
  assert.equal(a.neben.length, 0, 'zurück gefangen');
  assert.ok(99 - g.kp >= 2 && 99 - g.kp <= 4, `schwach: ${99 - g.kp}`);
});

test('Ein Wurf trifft jeden Gegner hin und zurück nur je einmal, auch mit drei Bumerangs', () => {
  const { w, a } = aufbau('krieger', 'eisenbumerang', 15);
  const g = gegner(a, 17.5, 10);
  tippen(w);
  assert.equal(a.neben.filter((e) => e.art === 'bumerang').length, 3);
  lauf(w, 3);
  assert.ok(99 - g.kp <= 2 * (1 + 1 + 2) + 6, `nicht dreifach: ${99 - g.kp}`);
});

test('Jede Nebenwaffe trifft auf Stufe 1, 10 und 20 und hinterlässt nichts', () => {
  for (const [id, n] of Object.entries(NEBENWAFFEN)) {
    for (const k of [1, 10, 20]) {
      const { w, a } = aufbau(n.klasse, id, k);
      const g = gegner(a, n.klasse === 'magier' ? 16.3 : 17.5, 10);
      tippen(w);
      lauf(w, k >= 20 ? 4.8 : 3.2);                                     // Meisterkunst: kreist erst um dich
      assert.ok(g.kp < 99, `${id} Stufe ${k} trifft`);
      assert.equal(a.neben.filter((e) => e.art === 'bumerang').length, 0, `${id}: Bumerang zurück`);
      assert.ok(a.teilchen.length <= 320);
    }
  }
});

test('Abklingzeit: zweimal schnell Y = nur ein Wurf; Bosse verlieren höchstens 4 % je Wurf', () => {
  const { w, a } = aufbau('krieger', 'holzbumerang');
  tippen(w); lauf(w, 0.1); tippen(w);
  assert.equal(a.neben.filter((e) => e.art === 'bumerang').length, 1);
  const b = aufbau('krieger', 'sternbumerang', 19);
  const boss = gegner(b.a, 16.8, 10, { boss: true, kp: 300, kpMax: 300 });
  tippen(b.w); lauf(b.w, 3);
  assert.ok(300 - boss.kp <= 12, `Boss gedeckelt (${300 - boss.kp})`);
});

test('Bannrune: stößt Gegner weg; Dornrune hält fest, Heilrune heilt', () => {
  const { w, a } = aufbau('magier', 'schutzrune');
  const g = gegner(a, 16.2, 10, { benommen: 0, ko: 0 });
  const x0 = g.fx;
  tippen(w); lauf(w, 0.2);
  assert.ok(g.kp < 99 && g.fx > x0, 'getroffen und weggestoßen');
  const d = aufbau('magier', 'dornrune');
  const g2 = gegner(d.a, 16.2, 10, { benommen: 0, ko: 0 });
  tippen(d.w); lauf(d.w, 0.1);
  assert.ok(g2.benommen > 0.2, 'festgehalten');
  const h = aufbau('magier', 'heilrune');
  h.a.herzen.hp = 2;
  tippen(h.w);
  assert.equal(h.a.herzen.hp, 3);
});

test('Finden: neu = angelegt, wenn seltener; doppelt = +1 bis +5, dann ein Edelstein; Truhen und Dungeon geben welche', () => {
  const flags = { klasse: 'krieger' };
  nebenFinden(flags, 'frostbumerang');
  assert.equal(nebenAusgeruestet(flags, 'krieger'), 'frostbumerang');
  nebenFinden(flags, 'eisenbumerang');
  assert.equal(nebenAusgeruestet(flags, 'krieger'), 'frostbumerang', 'gewöhnlicher ersetzt den seltenen nicht');
  for (let i = 0; i < NEBEN_PLUS_MAX; i++) nebenFinden(flags, 'frostbumerang');
  assert.equal(flags.nebenPlus.frostbumerang, NEBEN_PLUS_MAX);
  const items = {};
  nebenFinden(flags, 'frostbumerang', items);
  assert.equal(Object.values(items).reduce((s, n) => s + n, 0), 1);
  assert.equal(nebenAusTruhe('gold', 3, {}, () => 0.99), null);
  const id = nebenAusTruhe('gold', 3, { klasse: 'magier' }, () => 0.01);
  assert.ok(NEBENWAFFEN[id] && NEBENWAFFEN[id].selten <= 3);
  const dg = nebenAusKammer(5, { klasse: 'krieger' }, () => 0.01, 'flammenschaedel');
  assert.ok(NEBENWAFFEN[dg].selten >= 4);
  assert.ok(NEBENWAFFEN[zufallsNeben({}, () => 0.3, 1, 'magier')].selten === 1);
});
