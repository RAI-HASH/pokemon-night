// Kampfbild: Im Textfeld steht immer nur EINE Sache (Text ODER Menü ODER Attacken), nichts übereinander.
// Ein Zeichenbrett ohne Bildschirm schreibt mit, welche Wörter gemalt werden.
import { test } from 'node:test';
import assert from 'node:assert/strict';

function brett(woerter) {
  const grad = { addColorStop() {} };
  return new Proxy({}, {
    get: (t, k) => {
      if (k === 'measureText') return (s) => ({ width: String(s).length * 8 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad;
      if (k === 'getImageData' || k === 'createImageData') return (x, y, w = 1, h = 1) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h });
      if (k === 'fillText') return (s) => woerter.push(String(s));
      if (k in t) return t[k];
      return () => {};
    },
    set: (t, k, v) => { t[k] = v; return true; },
  });
}

test('Kampftext und Kampfmenü werden nie gleichzeitig gemalt (auch mit Level-Fenster)', async () => {
  const woerter = [];
  globalThis.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => brett([]) }) };
  globalThis.ImageData ??= class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  const { Battle } = await import('../src/battle/battle.js');
  const { createMonster } = await import('../src/monsters/monster.js');
  const b = new Battle({ party: [createMonster('glimmo', 20)], items: {}, enemy: createMonster('pieps', 5), onEnd: () => {}, onEvolve: (m, t, w) => w() });
  const male = () => { woerter.length = 0; b.render(brett(woerter), 390, 760, 35); return woerter.join(' | '); };

  assert.equal(b.phase, 'text');
  b.shown = b.text.length;
  let bild = male();
  assert.match(bild, /erscheint/);
  assert.doesNotMatch(bild, /Beutel|Flucht/, 'im Text-Schritt darf kein Menü stehen');

  b.statsUp = { vorher: { hp: 1, atk: 1, def: 1, spd: 1 }, nachher: { hp: 3, atk: 2, def: 1, spd: 2 } };
  bild = male();
  assert.match(bild, /Angriff/);
  assert.doesNotMatch(bild, /Beutel|Flucht/, 'auch mit Level-Fenster kein Menü');
  b.statsUp = null;

  b.phase = 'menu';
  bild = male();
  assert.match(bild, /Beutel/);
  assert.doesNotMatch(bild, /erscheint/, 'im Menü kein alter Text');
});
