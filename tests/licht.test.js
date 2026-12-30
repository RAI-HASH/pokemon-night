// Phase 3: Dunkelheit, Rastfeuer, Glockenschlag (src/world/licht.js, src/abenteuer/abenteuer.js glockenschlag).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, RASTFEUER } from '../data/maps/index.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { dunkelheit, lichtRadius } from '../src/world/licht.js';

test('Dunkelheit: Wildnis nachts finster, Zuflucht heller, Höhlen mit Laterne heller, Glockenschläge machen es dunkler', () => {
  assert.equal(dunkelheit(MAPS.fluesterwald, 0), 0, 'tagsüber hell');
  assert.ok(dunkelheit(MAPS.fluesterwald, 1) > 0.6, 'nachts finster');
  assert.ok(dunkelheit(MAPS.startdorf, 1) < dunkelheit(MAPS.fluesterwald, 1), 'Zuflucht heller');
  assert.ok(dunkelheit(MAPS.kristallhoehle, 0, 0, true) < dunkelheit(MAPS.kristallhoehle, 0, 0, false), 'Laterne hilft');
  assert.ok(dunkelheit(MAPS.fluesterwald, 1, 5) > dunkelheit(MAPS.fluesterwald, 1, 0));
  assert.ok(lichtRadius(true) > lichtRadius(false));
});

test('Rastfeuer: auf vielen Kampfkarten, ein Feuerfeld mit Rast-Eintrag, alle Nachbarn begehbar', () => {
  const ids = Object.keys(RASTFEUER);
  assert.ok(ids.length >= 30, `${ids.length} Rastfeuer`);
  for (const id of ids) {
    const [x, y] = RASTFEUER[id], m = MAPS[id];
    assert.equal(m.rows[y][x], 'ǻ', id);
    assert.ok(m.interact[`${x},${y}`]?.rastfeuer, id);
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) assert.ok('.,:'.includes(m.rows[y + dy][x + dx]), `${id}: Nachbar frei`);
  }
  assert.ok(!RASTFEUER.startdorf && !RASTFEUER.kristallstadt, 'nicht in Zufluchten');
});

test('Glockenschlag: Tote stehen 3 bis 6 Felder um dich auf, eine Stufe stärker', () => {
  const flags = { set: {} };
  const w = new World(MAPS.fluesterwald, { x: 10, y: 8, dir: 'down' });
  w.check = (req) => meetsOhneKampf(flags, req);
  const a = new Abenteuer({ flags, zufall: () => 0.4 });
  w.abenteuer = a;
  a.neueKarte(w);
  const vorher = a.gegner.length;
  const n = a.glockenschlag(w);
  assert.ok(n >= 1 && n <= 4);
  assert.equal(a.gegner.length, vorher + n);
  for (const g of a.gegner.slice(-n)) {
    const d = Math.abs(g.fx - w.p.x) + Math.abs(g.fy - w.p.y);
    assert.ok(d >= 3 && d <= 6, `Abstand ${d}`);
    assert.equal(g.ws, a._ws + 1);
  }
});
