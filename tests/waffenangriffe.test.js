// Y-Angriffe: jede Waffe hat zwei eigene Angriffe, beide treffen, Bosse sind gedeckelt, Abklingzeit gilt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { WAFFEN } from '../data/abenteuer/waffen.js';
import { WAFFEN_ANGRIFFE, Y_WERTE } from '../data/abenteuer/waffenangriffe.js';

const ROWS = Array.from({ length: 21 }, () => '.'.repeat(31));
const eingabe = (y = false) => ({ dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: (k) => k === 'y' && y });
function aufbau(klasse, waffe) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, { x: 15, y: 10, dir: 'right' });
  const a = new Abenteuer({ flags: { klasse, kraft: {}, waffe: { [klasse]: waffe }, waffen: { [waffe]: 1 } }, zufall: () => 0.5 });
  w.abenteuer = a; w.teleport({ x: 15, y: 10, dir: 'right' }); a.gegner = [];
  a.waffe = () => ({ id: waffe, ...WAFFEN[waffe], spur: ['funke', WAFFEN[waffe].farben[0], WAFFEN[waffe].farben[1]] });
  return { w, a };
}
const gegner = (a, x, y, o = {}) => { const g = { id: `g${a.gegner.length}`, art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 999, kpMax: 999, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0, ...o }; a.gegner.push(g); return g; };
const lauf = (w, sek, input = eingabe()) => { for (let t = 0; t < sek - 1e-9; t += 0.02) w.update(0.02, input); };
const FORMEN = { krieger: [['sichel', 'stoss', 'beben'], ['sturm', 'sturz', 'saeulen']], magier: [['lanze', 'strahl', 'bombe'], ['nova', 'regen', 'sog']] };

test('Jede Waffe hat einen Standard- und einen Spezialangriff mit Namen und passender Form', () => {
  for (const [id, w] of Object.entries(WAFFEN)) {
    const y = WAFFEN_ANGRIFFE[id];
    assert.ok(y, id);
    const [std, spez] = FORMEN[w.klasse];
    assert.ok(std.includes(y.std.form) && y.std.name, `${id} std`);
    assert.ok(spez.includes(y.spez.form) && y.spez.name, `${id} spez`);
  }
});

for (const id of Object.keys(WAFFEN)) {
  test(`Y halten: Spezialangriff trifft (${id})`, () => {
    const k = WAFFEN[id].klasse;
    const { w, a } = aufbau(k, id);
    const g = gegner(a, 16.6, 10);
    lauf(w, Y_WERTE.laden + 0.1, eingabe(true)); lauf(w, 2);                        // halten (antippen = Nebenwaffe, tests/nebenwaffen.test.js)
    assert.ok(999 - g.kp >= 4, `Spezial trifft (${999 - g.kp})`);
  });
}

test('Spezialangriff: Abklingzeit, großer Boss höchstens 12 % je Angriff', () => {
  const { w, a } = aufbau('krieger', 'sternenfall');
  const boss = gegner(a, 17.5, 10, { boss: true, art: 'daemonenfuerst', kp: 300, kpMax: 300 });
  lauf(w, Y_WERTE.laden + 0.1, eingabe(true)); lauf(w, 2);
  assert.ok(300 - boss.kp > 0 && 300 - boss.kp <= Math.ceil(300 * Y_WERTE.bossAnteil) + 15, `Boss (${300 - boss.kp})`);
  const vor = boss.kp;
  lauf(w, Y_WERTE.laden + 0.1, eingabe(true)); lauf(w, 0.1);
  assert.ok(a.yWirk.length === 0, 'noch in der Abklingzeit');
  assert.ok(boss.kp >= vor - 15);
});

test('Laufen und 2× schnell A: der Standardangriff der Waffe (mit Abklingzeit), im Stehen bleibt A normal', () => {
  for (const id of ['uebungsschwert', 'frostklinge', 'holzstab', 'sturmstab']) {
    const k = WAFFEN[id].klasse;
    const { w, a } = aufbau(k, id);
    const g = gegner(a, 17.2, 10);
    const laufen = { dir: null, vec: { x: 1, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: () => false };
    w.update(0.02, laufen);
    a.schwert(w); w.update(0.02, laufen); a.schwert(w);
    const name = WAFFEN_ANGRIFFE[id].std.name;
    assert.ok(a.zahlen.some((z) => z.n === name), `${id}: ${name}`);
    lauf(w, 1);
    assert.ok(g.kp < 999, `${id} trifft`);
    a.zahlen = [];
    a.schwert(w); w.update(0.02, laufen); a.schwert(w);
    assert.ok(!a.zahlen.some((z) => z.n === name), `${id}: Abklingzeit`);
    const s = aufbau(k, id);
    s.a.schwert(s.w); s.w.update(0.02, eingabe()); s.a.schwert(s.w);
    assert.ok(!s.a.zahlen.some((z) => z.n === name), `${id}: im Stehen kein Standardangriff`);
  }
});
