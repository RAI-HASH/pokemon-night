// Prüft Pokédex-Einträge und Zeichnungen aller Monster.
// Ausführen:  npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MONSTERS, LOOKS } from '../src/monsters/registry.js';
import { DEX } from '../data/monsters/dex.js';
import { applyProportions } from '../src/monsters/proportions.js';

test('Jedes Monster hat einen Pokédex-Eintrag mit Beschreibung und Grund fürs Design', () => {
  for (const [id, sp] of Object.entries(MONSTERS)) {
    if (sp.line) continue;                          // Generator-Monster sind Entwürfe ohne Pokédex
    const d = DEX[id];
    assert.ok(d, `${id}: Pokédex-Eintrag fehlt`);
    assert.ok(d.kategorie?.length >= 6, `${id}: Kategorie`);
    assert.ok(d.hoehe > 0 && d.gewicht > 0, `${id}: Größe/Gewicht`);
    assert.ok(d.text.length >= 50, `${id}: Text zu kurz`);
    assert.ok(d.grund.length >= 60, `${id}: Der Grund fürs Design fehlt oder ist zu kurz`);
  }
  for (const id of Object.keys(DEX)) assert.ok(MONSTERS[id], `Pokédex-Eintrag ohne Monster: ${id}`);
});

test('Kein Pokédex-Text und kein Grund kommt doppelt vor', () => {
  const texts = Object.values(DEX).flatMap((d) => [d.text, d.grund]);
  assert.equal(new Set(texts).size, texts.length);
});

test('Alle Zeichnungen passen ins 40er-Raster (nichts wird abgeschnitten)', () => {
  const edge = (p) => {
    if (p.t === 'e') return [p.c[0] - p.c[2], p.c[0] + p.c[2], p.c[1] - p.c[3], p.c[1] + p.c[3]];
    if (p.t === 'tube') {
      assert.ok(p.pts.length >= 2 && p.w.length === 2 && p.w.every((v) => v > 0), 'Röhre: Punkte und Dicke');
      return [Math.min(...p.pts.map((q) => q[0])), Math.max(...p.pts.map((q) => q[0])), Math.min(...p.pts.map((q) => q[1])), Math.max(...p.pts.map((q) => q[1]))];
    }
    if (p.t === 'p') return [Math.min(...p.pts.map((q) => q[0])), Math.max(...p.pts.map((q) => q[0])), Math.min(...p.pts.map((q) => q[1])), Math.max(...p.pts.map((q) => q[1]))];
    return null;
  };
  for (const [id, look] of Object.entries(LOOKS)) {
    for (const p of look.parts) {
      const e = edge(p);
      if (!e) continue;
      assert.ok(e[0] >= -0.5 && e[1] <= 40.5 && e[2] >= -0.5 && e[3] <= 40.5, `${id}: Teil ragt aus dem Bild (${e.map((v) => v.toFixed(1))})`);
    }
  }
});

test('Proportionen: Kopf kleiner, Körper länger, Füße bleiben am Boden', () => {
  const look = {
    colors: { body: '#fff', eye: '#000' },
    parts: [
      { r: 'legs', t: 'e', col: 'body', c: [20, 37, 4, 2] },
      { r: 'body', t: 'e', col: 'body', c: [20, 28, 8, 8] },
      { r: 'head', t: 'e', col: 'body', c: [20, 16, 10, 8] },
      { r: 'head', t: 'eyes', kind: 'big', at: [16, 16, 24] },
    ],
  };
  const out = applyProportions(look, { head: 0.8, tall: 1.2 });
  const [legs, body, head, eyes] = out.parts;
  assert.deepEqual(legs.c, [20, 37, 4, 2]);
  assert.ok(body.c[3] > 8 * 1.19 && body.c[3] < 8 * 1.21);
  assert.ok(head.c[2] < 10 && head.c[3] < 8);
  assert.ok(head.c[1] < 16);                         // Kopf sitzt höher
  assert.ok(eyes.at[0] > 16 && eyes.at[2] < 24);     // Augen rücken mit dem kleineren Kopf zusammen
  assert.equal(applyProportions({ colors: {}, parts: [] }, {}).parts.length, 0);
});
