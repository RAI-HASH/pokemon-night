// Eigene Zauberarten der Stäbe: Stacheln aus dem Boden, Blitze, Strahl, Giftlache.
// Jede trifft, verhält sich wie versprochen, und beim Zeichnen gibt es nie NaN oder negative Radien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { WAFFEN } from '../data/abenteuer/waffen.js';
import { WAFFEN_KUNST } from '../data/abenteuer/waffenkunst.js';
import { zeichneGeschoss } from '../src/abenteuer/waffenbild.js';

function strengeFlaeche() {
  const pruefen = (name, args) => { for (const v of args) if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`${name}: ${args.join(', ')}`); };
  const ctx = {
    measureText: (s) => ({ width: String(s).length * 8 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    arc(...a) { pruefen('arc', a); if (a[2] < 0) throw new Error(`arc: negativer Radius ${a[2]}`); },
    ellipse(...a) { pruefen('ellipse', a); if (a[2] < 0 || a[3] < 0) throw new Error('ellipse: negativer Radius'); },
  };
  return new Proxy(ctx, { get: (t, k) => (k in t ? t[k] : (...a) => pruefen(String(k), a)), set: () => true });
}

const ROWS = Array.from({ length: 25 }, () => '.'.repeat(35));
function aufbau(waffe, kugel = 1) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, { x: 10, y: 12, dir: 'right' });
  let n = 0;
  const a = new Abenteuer({ flags: { klasse: 'magier', kraft: { kugel, fels: 1, wirbel: 1, schlag: 1 }, waffe: { magier: waffe } }, zufall: () => ((n = (n * 9301 + 49297) % 233280) / 233280) });
  w.abenteuer = a;
  w.teleport({ x: 10, y: 12, dir: 'right' });
  a.gegner = [];
  return { w, a };
}
const gegner = (a, x, y) => { const g = { id: `g${a.gegner.length}`, art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 99, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0 }; a.gegner.push(g); return g; };
const eingabe = () => ({ dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: () => false });
function laufen(w, a, sek) {
  const ctx = strengeFlaeche();
  for (let i = 0; i < sek * 30; i++) { w.update(1 / 30, eingabe()); for (const k of a.geschosse) zeichneGeschoss(ctx, k, 32, 0, 0, i / 30); }
}

test('Acht Stäbe haben eine eigene Zauberart, die anderen schießen weiter Kugeln', () => {
  const arten = Object.entries(WAFFEN_KUNST).filter(([id]) => WAFFEN[id].klasse === 'magier').map(([, k]) => k.zauber?.art ?? 'kugel');
  for (const art of ['boden', 'blitz', 'strahl', 'lache', 'kugel']) assert.ok(arten.includes(art), `${art} fehlt`);
  for (const [id, k] of Object.entries(WAFFEN_KUNST)) if (k.zauber) assert.ok(k.zauber.name && k.zauber.text, `${id}: Name und Text der Zauberart`);
});

test('Erd-, Eis- und Knochenstacheln laufen über den Boden und spießen alle Gegner in der Reihe auf', () => {
  for (const stab of ['kristallstab', 'eisstab', 'knochenstab']) {
    const { w, a } = aufbau(stab);
    const nah = gegner(a, 12, 12), fern = gegner(a, 14, 12);
    a._zauber(w);
    const b = a.geschosse.find((k) => k.art === 'boden');
    assert.ok(b, `${stab}: Stachelreihe`);
    laufen(w, a, 1.6);
    assert.ok(nah.kp < 99 && fern.kp < 99, `${stab}: beide getroffen (${nah.kp}, ${fern.kp})`);
    assert.ok(b.stacheln.length >= 5, `${stab}: mehrere Stacheln`);
    assert.equal(a.geschosse.filter((k) => k.art === 'boden').length, 0, 'verschwindet wieder');
  }
});

test('Stacheln hören an Mauern auf', () => {
  const rows = ROWS.map((r, y) => (y === 12 ? r.slice(0, 12) + '#' + r.slice(13) : r));
  const w = new World({ id: 'testwand', rows, warps: {}, npcs: [] }, { x: 10, y: 12, dir: 'right' });
  const a = new Abenteuer({ flags: { klasse: 'magier', kraft: { kugel: 1 }, waffe: { magier: 'eisstab' } }, zufall: () => 0.5 });
  w.abenteuer = a; w.teleport({ x: 10, y: 12, dir: 'right' }); a.gegner = [];
  const hinter = gegner(a, 14, 12);
  a._zauber(w);
  laufen(w, a, 1);
  assert.equal(hinter.kp, 99, 'hinter der Mauer nicht getroffen');
});

test('Blitz trifft sofort und springt weiter, der Himmelsblitz noch einmal mehr', () => {
  for (const [stab, mind] of [['sturmstab', 2], ['gewitterstab', 3]]) {
    const { w, a } = aufbau(stab, 10);
    const gs = [gegner(a, 13, 12), gegner(a, 15, 12), gegner(a, 16.5, 13), gegner(a, 18, 12)];
    a._zauber(w);
    assert.ok(gs.filter((g) => g.kp < 99).length >= mind, `${stab}: mindestens ${mind} getroffen`);
    assert.ok(a.geschosse.some((k) => k.art === 'blitzschlag'));
    laufen(w, a, 0.5);
    assert.equal(a.geschosse.filter((k) => k.art === 'blitzschlag').length, 0);
  }
});

test('Höllenstrahl brennt durch die ganze Linie, aber nicht daneben', () => {
  const { w, a } = aufbau('hoellenauge');
  const a1 = gegner(a, 12, 12), a2 = gegner(a, 15, 12), neben = gegner(a, 13, 16);
  a._zauber(w);
  assert.ok(a1.kp < 99 && a2.kp < 99, 'beide in der Linie');
  assert.equal(neben.kp, 99, 'daneben nicht');
  laufen(w, a, 0.5);
});

test('Giftlache: platzt beim Gegner und ätzt weiter', () => {
  const { w, a } = aufbau('sumpfstab');
  const g = gegner(a, 13, 12);
  a._zauber(w);
  laufen(w, a, 0.4);
  const nachAufprall = g.kp;
  assert.ok(nachAufprall < 99, 'Aufprall trifft');
  g.benommen = 99; g.vx = 0; g.vy = 0;
  laufen(w, a, 1.6);
  assert.ok(g.kp < nachAufprall, 'die Lache ätzt weiter');
  laufen(w, a, 1.5);
  assert.equal(a.geschosse.filter((k) => k.art === 'lache').length, 0, 'die Lache trocknet');
});

test('Ohne Gegner: alle Zauberarten laufen ins Leere, ohne Fehler', () => {
  for (const stab of ['kristallstab', 'eisstab', 'sturmstab', 'gewitterstab', 'hoellenauge', 'sumpfstab', 'frostkrone', 'knochenstab']) {
    const { w, a } = aufbau(stab, 20);
    for (let i = 0; i < 3; i++) { a.zauberPause = 0; a._zauber(w); }
    laufen(w, a, 3);
    assert.equal(a.geschosse.length, 0, `${stab}: alles wieder weg`);
  }
});
