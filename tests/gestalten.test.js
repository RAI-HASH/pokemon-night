// Dorf gestalten: Verschieben, Umfärben, Deko auf dem Wasser und die vielen neuen Baupläne.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TILE_INFO } from '../data/maps/tiles.js';
import { BAUPLAENE, BAU_GRUPPEN } from '../data/dorf/bauplaene.js';
import { DEKO_BILDER } from '../src/dorf/dekobild.js';
import { drawTile } from '../src/world/draw.js';
import {
  neuesDorf, dorfKarte, bauFehler, baue, reisseAb, verschiebe, objektAuf, farbWahl, faerbe, istHaus, pflanze, stufe,
} from '../src/dorf/dorf.js';

const MIN = 60000;

test('Jeder Bauplan hat eine Gruppe der Bautafel, ein eigenes Feld und ein Bild', () => {
  const felder = new Set();
  for (const [art, b] of Object.entries(BAUPLAENE)) {
    assert.ok(b.fest || BAU_GRUPPEN.includes(b.gruppe), `${art}: Gruppe ${b.gruppe}`);   // fest: steht von Anfang an (Runenstein)
    if (b.haus) continue;
    assert.ok(TILE_INFO[b.feld], `${art}: Feld ${b.feld} fehlt in tiles.js`);
    assert.ok(!felder.has(b.feld), `${art}: Feld doppelt`);
    felder.add(b.feld);
  }
  for (const n of DEKO_BILDER) assert.ok(Object.values(TILE_INFO).some((t) => t.name === n), `${n} hat kein Feld`);
  assert.ok(Object.keys(BAUPLAENE).length >= 55);
});

test('Alle Dorf-Felder lassen sich zeichnen (auch nachts, mit Farben)', () => {
  const ctx = { fillRect() {}, beginPath() {}, arc() {}, fill() {}, set fillStyle(v) {} };
  for (const b of Object.values(BAUPLAENE)) {
    if (b.haus) continue;
    const name = TILE_INFO[b.feld].name;
    for (const fx of [{}, { phase: 'nacht', stil: () => Object.keys(b.stile ?? { x: 1 })[0] }]) {
      drawTile(ctx, name, 0, 0, 32, 3, 4, 1.5, fx, (dx) => (dx === 1 ? name : 'grass'));
    }
  }
});

test('Verschieben: Acker behält seine Saat, Stall seine Zeit, Gebäude nehmen die Farmtruhe mit', () => {
  const d = neuesDorf(0);
  const acker = d.objekte[0];
  pflanze(acker, 'saat_weizen', 0);
  assert.equal(bauFehler(d, 'feld', 10, 13, { ohne: acker }), null);
  verschiebe(d, acker, 10, 13);
  assert.deepEqual([acker.x, acker.y, acker.saat], [10, 13, 'saat_weizen']);
  assert.equal(stufe(acker, 60 * MIN), 3);
  assert.equal(objektAuf(d, 7, 7), null);                            // alter Platz ist frei
  const scheune = baue(d, 'scheune', 12, 9);
  assert.equal(bauFehler(d, 'scheune', 12, 9, { ohne: scheune }), null);   // Platz, auf dem es selbst steht, zählt als frei
  assert.equal(bauFehler(d, 'scheune', 13, 9), 'Du hast schon eine Scheune.');
  assert.equal(bauFehler(d, 'scheune', 16, 12, { ohne: scheune }), null); // beim Verschieben ist das erlaubt
  verschiebe(d, scheune, 16, 12);
  assert.deepEqual(scheune.anbau, { x: 19, y: 15 });
  assert.equal(objektAuf(d, 19, 15), scheune);
});

test('Brücke und Seerose: nur auf Wasser; auf einem gebauten Teich kommt der Teich beim Abreißen zurück', () => {
  const d = neuesDorf(0);
  assert.equal(bauFehler(d, 'bruecke', 12, 12), 'Das geht nur auf Wasser.');
  assert.equal(bauFehler(d, 'bruecke', 4, 18), null);                // See im Dorf
  baue(d, 'teich', 14, 14);
  assert.equal(bauFehler(d, 'seerose', 14, 14), null);
  const rose = baue(d, 'seerose', 14, 14);
  assert.equal(d.objekte.filter((o) => o.art === 'teich').length, 0); // die Seerose liegt jetzt im Teich
  const karte = dorfKarte(d, null);
  assert.equal(TILE_INFO[karte.rows[14][14]].name, 'seerose');
  reisseAb(d, rose);
  assert.ok(d.objekte.some((o) => o.art === 'teich' && o.x === 14 && o.y === 14));
  const bruecke = baue(d, 'bruecke', 4, 18);
  assert.equal(TILE_INFO[dorfKarte(d, null).rows[18][4]].solid, false);   // man kann über den See laufen
  assert.equal(bauFehler(d, 'bruecke', 5, 18, { ohne: bruecke }), null);
});

test('Umfärben: Dach und Wand pro Gebäude, eigenes Haus, Zaun-Stil, Beete tauschen die Farbe', () => {
  const d = neuesDorf(0);
  const stall = baue(d, 'huehnerstall', 12, 9);
  assert.deepEqual(farbWahl(d, stall).map((w) => w.was), ['dach', 'wand']);
  assert.ok(faerbe(d, stall, 'dach', 'Blue'));
  assert.ok(faerbe(d, stall, 'wand', 'rosa'));
  assert.equal(faerbe(d, stall, 'wand', 'gibtsnicht'), false);
  let karte = dorfKarte(d, null);
  assert.equal(TILE_INFO[karte.rows[9][12]].name, 'gebaeudeBau');     // eigenes großes Bild (src/dorf/gebaeudebild.js) ...
  assert.equal(stall.dach, 'Blue');                                   // ... das die neuen Farben selbst liest
  assert.equal(stall.wand, 'rosa');

  assert.ok(istHaus(4, 3) && !istHaus(6, 4));
  faerbe(d, 'haus', 'dach', 'Purple');
  faerbe(d, 'haus', 'wand', 'holz');
  karte = dorfKarte(d, { dach: 'Green' });
  assert.equal(TILE_INFO[karte.rows[2][3]].name, 'roofPurple');      // Haus-Farbe schlägt die Profil-Farbe
  assert.equal(karte.stil['2,4'], 'holz');

  const zaun = baue(d, 'zaun', 15, 15);
  faerbe(d, zaun, 'stil', 'weiss');
  assert.equal(dorfKarte(d, null).stil['15,15'], 'weiss');
  const beet = baue(d, 'beet_rot', 16, 15);
  faerbe(d, beet, 'art', 'beet_blau');
  assert.equal(TILE_INFO[dorfKarte(d, null).rows[15][16]].name, 'beetBlau');
  assert.deepEqual(farbWahl(d, baue(d, 'bank', 17, 15)), []);         // eine Bank hat nur eine Farbe
  assert.deepEqual(farbWahl(d, baue(d, 'schmiede', 20, 9)), []);      // die Zwergenschmiede bleibt, wie sie ist
});
