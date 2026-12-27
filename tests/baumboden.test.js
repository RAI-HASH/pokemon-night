// Bäume stehen auf dem Boden ihrer Umgebung: Ein Weg daneben darf im Schnee kein grünes Quadrat erzeugen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawTile } from '../src/world/draw.js';

// Zeichenbrett, das die Füllfarben mitschreibt.
function brett(farben) {
  const grad = { addColorStop() {} };
  const t = {};
  return new Proxy(t, {
    get: (o, k) => {
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad;
      if (k === 'fillRect' || k === 'fill') return () => farben.push(o.fillStyle);
      if (k === 'measureText') return () => ({ width: 1 });
      if (k in o) return o[k];
      return () => {};
    },
    set: (o, k, v) => { o[k] = v; return true; },
  });
}
const farbenVon = (name, nb) => { const f = []; drawTile(brett(f), name, 0, 0, 32, 5, 6, 0, {}, nb); return f; };
const umgebung = (feld) => (dx, dy) => feld[`${dx},${dy}`] ?? 'snow';

test('Nadelbaum im Schnee mit Weg rechts und unten steht auf Schnee, nicht auf Gras', () => {
  const schnee = farbenVon('snow');
  const gras = farbenVon('grass');
  assert.notDeepEqual(schnee.slice(0, 3), gras.slice(0, 3), 'Schnee und Gras sehen verschieden aus');
  const nb = umgebung({ '1,0': 'path', '0,1': 'path', '1,1': 'path', '-1,1': 'path', '1,-1': 'path' });
  const baum = farbenVon('pine', nb);
  assert.deepEqual(baum.slice(0, schnee.length), schnee, 'unter dem Baum liegt Schnee');
});

test('Baum auf der Wiese neben dem Weg bleibt auf Gras', () => {
  const gras = farbenVon('grass');
  const nb = (dx, dy) => (dx === 1 ? 'path' : 'grass');
  const baum = farbenVon('tree', nb);
  assert.deepEqual(baum.slice(0, gras.length), gras);
});
