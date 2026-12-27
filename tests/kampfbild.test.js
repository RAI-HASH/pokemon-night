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

// Zeichenbrett, das Kästen (abgerundete Rechtecke) und Texte mit ihrer Lage mitschreibt.
function messbrett(boxen, texte) {
  const grad = { addColorStop() {} };
  let arcs = [];
  const t = { font: '10px x', textAlign: 'left' };
  const groesse = () => Number(/(\d+(?:\.\d+)?)px/.exec(t.font)?.[1] ?? 10);
  return new Proxy(t, {
    get: (o, k) => {
      if (k === 'measureText') return (s) => ({ width: String(s).length * groesse() * 0.55 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern') return () => grad;
      if (k === 'getImageData' || k === 'createImageData') return (x, y, w = 1, h = 1) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h });
      if (k === 'moveTo') return () => { arcs = []; };
      if (k === 'arcTo') return (x1, y1) => {
        arcs.push([x1, y1]);
        if (arcs.length === 3) boxen.push({ l: arcs[2][0], t: arcs[0][1], r: arcs[0][0], b: arcs[1][1] });
      };
      if (k === 'fillText') return (s, x, y) => {
        const w = String(s).length * groesse() * 0.55;
        const l = o.textAlign === 'right' ? x - w : o.textAlign === 'center' ? x - w / 2 : x;
        texte.push({ s: String(s), l, r: l + w, t: y, b: y + groesse(), x, y });
      };
      if (k in o) return o[k];
      return () => {};
    },
    set: (o, k, v) => { o[k] = v; return true; },
  });
}

test('Kampfmenü: kein Text ragt aus seinem Knopf oder läuft in einen anderen (iPhone, quer, Tablet, breit)', async () => {
  globalThis.document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => brett([]) }) };
  globalThis.ImageData ??= class { constructor(d, w, h) { this.data = d; this.width = w; this.height = h; } };
  const { Battle } = await import('../src/battle/battle.js');
  const { createMonster } = await import('../src/monsters/monster.js');
  const b = new Battle({ party: [createMonster('flammolch', 31)], items: {}, enemy: createMonster('pieps', 3), onEnd: () => {}, onEvolve: (m, t, w) => w() });
  b.phase = 'menu';
  const groessen = { 'iPhone hoch': [390, 520], 'iPhone quer': [800, 330], Tablet: [768, 704], breit: [1000, 750] };
  for (const [name, [W, H]] of Object.entries(groessen)) {
    const T = Math.max(16, Math.round(H >= W ? W / 11 : H / 9));   // wie game._resize
    const boxen = [];
    const texte = [];
    b.render(messbrett(boxen, texte), W, H, T);
    const flaeche = (k) => (k.r - k.l) * (k.b - k.t);
    const feld = boxen.filter((k) => k.b > H * 0.85).sort((a, c) => flaeche(c) - flaeche(a))[0];   // das untere Textfeld
    const imFeld = (x, y) => x >= feld.l && x <= feld.r && y >= feld.t && y <= feld.b;
    const unten = boxen.filter((k) => imFeld(k.l + 1, k.t + 1));    // Textfeld und Menüknöpfe
    assert.ok(texte.some((x) => x.s === 'Beutel'), `${name}: Menü fehlt`);
    for (const tx of texte.filter((x) => imFeld(x.x, x.y))) {
      const drin = unten.filter((k) => tx.x >= k.l && tx.x <= k.r && tx.y >= k.t && tx.y <= k.b).sort((a, c) => flaeche(a) - flaeche(c))[0];
      assert.ok(drin, `${name}: „${tx.s}“ steht in keinem Kasten`);
      assert.ok(tx.r <= drin.r + 1 && tx.l >= drin.l - 1, `${name}: „${tx.s}“ ragt aus seinem Kasten`);
      for (const k of unten) {
        if (k === drin || flaeche(k) >= flaeche(drin)) continue;
        const ueber = tx.l < k.r && tx.r > k.l && tx.t < k.b && tx.b > k.t;
        assert.ok(!ueber, `${name}: „${tx.s}“ läuft in einen anderen Knopf`);
      }
    }
  }
});
