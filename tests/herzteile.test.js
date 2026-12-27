// Herzteile (data/world/herzteile.js): liegen erreichbar in der Welt, 4 Teile = 1 neues Herz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { HERZTEILE, HERZTEILE_PRO_HERZ } from '../data/world/herzteile.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer, START_HERZEN, zeichneHerz } from '../src/abenteuer/abenteuer.js';

function welt(id, flags = { set: {}, taken: {} }) {
  const w = new World(MAPS[id], { x: 1, y: 1, dir: 'down' });
  w.check = (r) => meetsOhneKampf(flags, r);
  w.can = () => true;
  return w;
}

/** Alle Felder, die man von den Türen dieser Karte aus erreicht (Felskanten nur nach unten). */
function erreichbar(w, id) {
  const seen = new Set();
  const q = [];
  for (const o of Object.values(MAPS)) for (const z of Object.values(o.warps ?? {})) if (z.map === id && !seen.has(`${z.x},${z.y}`)) { seen.add(`${z.x},${z.y}`); q.push([z.x, z.y]); }
  const RICHTUNG = { '1,0': 'right', '-1,0': 'left', '0,1': 'down', '0,-1': 'up' };
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let nx = x + dx, ny = y + dy;
      const t = w.tileAt(nx, ny);
      if (!t) continue;
      if (t.ledge) { if (t.ledge !== RICHTUNG[`${dx},${dy}`]) continue; nx += dx; ny += dy; }
      if (w.isBlocked(nx, ny) || w.tileAt(nx, ny)?.hazard || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`);
      q.push([nx, ny]);
    }
  }
  return seen;
}

test('Herzteile: eindeutige Namen, auf echten Karten, auf freiem Boden und von einer Tür aus erreichbar', () => {
  assert.equal(new Set(HERZTEILE.map((h) => h.id)).size, HERZTEILE.length);
  assert.ok(HERZTEILE.length % HERZTEILE_PRO_HERZ === 0, 'ergibt ganze Herzen');
  for (const h of HERZTEILE) {
    assert.ok(MAPS[h.map], `${h.id}: Karte ${h.map} gibt es`);
    const w = welt(h.map);
    assert.ok(!w.isBlocked(h.x, h.y), `${h.id}: liegt nicht in Wand/Baum/Wasser`);
    assert.ok(!MAPS[h.map].warps?.[`${h.x},${h.y}`], `${h.id}: nicht auf einer Tür`);
    assert.ok(erreichbar(w, h.map).has(`${h.x},${h.y}`), `${h.id}: erreichbar`);
  }
});

test('Herzteil aufheben: zählt mit, bleibt weg, das vierte gibt ein neues Herz', () => {
  const flags = { set: {}, taken: {} };
  const a = new Abenteuer({ flags, zufall: () => 0.99 });
  const meldungen = [];
  a.onHerzteil = (ganz, n) => meldungen.push([ganz, n]);
  const vier = HERZTEILE.slice(0, 4);
  for (const [i, h] of vier.entries()) {
    const w = welt(h.map, flags);
    w.abenteuer = a;
    w.teleport({ x: h.x, y: h.y, dir: 'down' });
    a.neueKarte(w);
    a.gegner = [];
    assert.ok(a.funde.some((f) => f.art === 'herzteil' && f.id === h.id), `${h.id} liegt da`);
    a.update(0.02, w);
    assert.equal(flags.taken[h.id], true);
    a.neueKarte(w);
    assert.ok(!a.funde.some((f) => f.id === h.id), 'kommt nicht wieder');
    if (i < 3) assert.equal(flags.herzen.max, START_HERZEN);
  }
  assert.deepEqual(meldungen, [[false, 1], [false, 2], [false, 3], [true, 0]]);
  assert.equal(flags.herzen.max, START_HERZEN + 2, 'ein Herz mehr');
  assert.equal(flags.herzen.hp, flags.herzen.max, 'und alle Herzen voll');
});

test('Herzteil und Herz füllen je ein ganzes Herz auf, aber nie über das volle Leben hinaus', () => {
  const flags = { set: {}, taken: {} };
  const a = new Abenteuer({ flags, zufall: () => 0.99 });
  const h = HERZTEILE[0];
  const w = welt(h.map, flags);
  w.abenteuer = a;
  w.teleport({ x: h.x, y: h.y, dir: 'down' });
  a.neueKarte(w);
  a.gegner = [];
  flags.herzen.hp = 2;
  a.update(0.02, w);                                                  // Herzteil aufgehoben
  assert.equal(flags.herzen.hp, 4, 'Herzteil gibt ein ganzes Herz');
  for (const [vorher, nachher] of [[2, 4], [5, START_HERZEN], [START_HERZEN, START_HERZEN]]) {
    flags.herzen.hp = vorher;
    a.funde.push({ x: h.x, y: h.y, art: 'herz', t: 0 });
    a.update(0.02, w);
    assert.equal(flags.herzen.hp, nachher, `Herz bei ${vorher} halben Herzen`);
  }
});

test('Herzteile verschwinden nicht nach einer Weile (anders als Herzen und Münzen von Gegnern)', () => {
  const h = HERZTEILE[0];
  const flags = { set: {}, taken: {} };
  const a = new Abenteuer({ flags, zufall: () => 0.99 });
  const w = welt(h.map, flags);
  w.abenteuer = a;
  w.teleport({ x: h.x + 0, y: h.y - 3, dir: 'down' });
  a.neueKarte(w);
  a.gegner = [];
  for (let t = 0; t < 15; t += 0.1) a.update(0.1, w);
  assert.ok(a.funde.some((f) => f.id === h.id));
});

test('Anzeige: Herz mit 1 bis 3 gefüllten Vierteln', () => {
  const farben = (viertel) => {
    const f = [];
    const ctx = { set fillStyle(v) { f.push(v); }, fillRect() {} };
    zeichneHerz(ctx, 0, 0, 1, 0, viertel);
    return f.filter((c) => c === '#e83048' || c === '#ffb0b8').length;
  };
  assert.ok(farben(1) > 0 && farben(1) < farben(2) && farben(2) < farben(3) && farben(3) < farben(4));
});
