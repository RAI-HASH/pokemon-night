// Burg um das Heimatdorf: Mauer, Türme, Tore und Marktplatz mit Händlern (src/dorf/dorf.js, Bilder src/dorf/burgbild.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grund, dorfKarte, neuesDorf, tafelFreiraeumen, bauFehler, MARKT, MARKT_STAENDE, HAENDLER } from '../src/dorf/dorf.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { BURG_BILDER } from '../src/dorf/burgbild.js';

test('Burgmauer: rundherum Mauer oder Turm, nur Schilder stecken darin', () => {
  const G = grund({});
  for (let y = 0; y < 24; y++) for (let x = 0; x < 30; x++) {
    if (x > 0 && x < 29 && y > 0 && y < 23) continue;
    assert.ok(['П', 'Ф', 'ɀ'].includes(G[y][x]), `${x},${y}: ${G[y][x]}`);
  }
  for (const c of 'ПФЦЧШ') assert.ok(BURG_BILDER.has(TILE_INFO[c].name), c);
});

test('Gekauftes Land: ein offenes Tor in der Mauer', () => {
  const G = grund({ land: { wald: true, strand: true } });
  for (const y of [10, 11, 12]) assert.equal(G[y][29], 'Ц');
  for (const x of [12, 13, 14]) assert.equal(G[23][x], 'Ц');
  assert.equal(TILE_INFO['Ц'].solid, false);
});

test('Marktplatz: Stände mit Händlern, am Stand handelt man, bauen geht dort nicht', () => {
  const d = neuesDorf();
  const m = dorfKarte(d, { dorfname: 'Test' });
  MARKT_STAENDE.forEach((s, i) => {
    assert.equal(m.rows[s.y][s.x], 'Ш');
    assert.equal(m.interact[`${s.x},${s.y}`].dorf, 'haendler');
    assert.ok(m.npcs.some((n) => n.x === s.x && n.y === s.y - 1 && n.look === HAENDLER[i].look));
  });
  assert.ok(bauFehler(d, 'feld', 23, 7), 'auf dem Pflaster wird nicht gebaut');
});

test('Alte Spielstände: was auf dem Marktplatz stand, wird verschoben', () => {
  const d = neuesDorf();
  d.objekte.push({ id: 'alt', art: 'feld', x: 24, y: 7 });
  for (let i = 0; i < 60 && tafelFreiraeumen(d); i++);
  const o = d.objekte.find((q) => q.id === 'alt');
  assert.ok(!o || o.x < MARKT.x0 || o.x > MARKT.x1 || o.y < MARKT.y0 || o.y > MARKT.y1);
});
