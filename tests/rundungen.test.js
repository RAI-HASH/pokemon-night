// Platin-Optik: runde Ecken an Wegen und Inseln, Schatten neben Häusern (src/world/draw.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawTile } from '../src/world/draw.js';

// Zeichenbrett, das jedes gefüllte Rechteck mit Farbe mitschreibt.
function brett(rects) {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get: (o, k) => {
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad;
      if (k === 'fillRect') return (x, y, w, h) => rects.push({ x, y, w, h, c: o.fillStyle });
      if (k === 'measureText') return () => ({ width: 1 });
      if (k in o) return o[k];
      return () => {};
    },
    set: (o, k, v) => { o[k] = v; return true; },
  });
}
const T = 32, U = T / 16;
/** Farbe eines Kunstpixels (0..15) nach dem Zeichnen: das letzte Rechteck, das ihn deckt. */
function pixel(name, nb, px, py) {
  const rects = [];
  drawTile(brett(rects), name, 0, 0, T, 3, 4, 0, {}, nb);
  const x = px * U + 0.5, y = py * U + 0.5;
  return rects.filter((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h).at(-1)?.c;
}
const nur = (feld, sonst) => (dx, dy) => feld[`${dx},${dy}`] ?? sonst;

test('Weg: Außenecke zum Gras ist rund, die Mitte bleibt Weg', () => {
  const nb = nur({ '-1,0': 'grass', '0,-1': 'grass', '-1,-1': 'grass' }, 'path');
  assert.equal(pixel('path', nb, 0, 0), '#6cc04a', 'Ecke oben links zeigt Gras');
  assert.equal(pixel('path', nb, 8, 8), '#dcc48e', 'Mitte ist Weg');
  const gerade = nur({ '0,-1': 'grass' }, 'path');
  assert.notEqual(pixel('path', gerade, 0, 0), '#6cc04a', 'ohne Ecke kein Gras im Weg');
});

test('Insel: Grasecke mit Wasser auf zwei Seiten zeigt Wasser', () => {
  const nb = nur({ '1,0': 'water', '0,1': 'water', '1,1': 'water' }, 'grass');
  assert.equal(pixel('grass', nb, 15, 15), '#2f68bd', 'Ecke unten rechts zeigt Wasser');
  assert.notEqual(pixel('grass', nur({}, 'grass'), 15, 15), '#2f68bd');
});

test('Haus links daneben wirft Schatten auf den Boden rechts', () => {
  const ohne = pixel('grass', nur({}, 'grass'), 1, 8);
  const mit = pixel('grass', nur({ '-1,0': 'wall' }, 'grass'), 1, 8);
  assert.match(mit, /rgba\(20,20,50/);
  assert.notEqual(mit, ohne);
});

test('Sprungkante im Schnee zwischen Zäunen ist eisig, nicht grün', () => {
  const nb = nur({ '-1,0': 'ledge', '1,0': 'snow', '0,-1': 'fence', '0,1': 'fence', '-1,-1': 'fence', '1,-1': 'fence', '-1,1': 'fence', '1,1': 'fence' }, 'snow');
  assert.equal(pixel('ledge', nb, 8, 7), '#c8dcf0');
  assert.equal(pixel('ledge', nur({}, 'grass'), 8, 7), '#3f8a30');
});

test('Felsbrocken und hohes Gras haben runde Außenecken', () => {
  const allein = nur({}, 'grass');
  assert.equal(pixel('rock', allein, 0, 0), '#6cc04a', 'Fels: Ecke oben links zeigt Gras');
  assert.equal(pixel('rock', allein, 15, 15), '#6cc04a', 'Fels: Ecke unten rechts zeigt Gras');
  assert.notEqual(pixel('rock', nur({}, 'rock'), 0, 0), '#6cc04a', 'mitten in der Felswand keine Ecke');
  assert.equal(pixel('tallgrass', allein, 0, 0), '#6cc04a', 'hohes Gras: runde Ecke');
});
