// Pausemenü passt auf jeden Bildschirm; Ortsname-Banner beim Betreten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { menuLayout } from '../src/ui/pause.js';
import { OrtsBanner } from '../src/ui/ortsbanner.js';
import { bannerFuer } from '../src/systems/weltkarte/weltkarte.js';

test('Pausemenü: Kasten passt in jedes Format, auch mit 9 Einträgen', () => {
  // [Breite, Höhe, Feldgröße T] wie im Spiel: Hochformat 11 Felder breit, Querformat 9 Felder hoch
  const formate = [[390, 760, 35], [375, 667, 34], [320, 568, 29], [800, 360, 40], [667, 375, 42], [568, 320, 36], [1047, 680, 76]];
  for (const [W, H, T] of formate) {
    for (const n of [7, 8, 9, 10]) {
      const l = menuLayout(n, W, H, T);
      assert.ok(l.boxH <= H, `${W}x${H}, ${n} Einträge: Kasten ${l.boxH} höher als Bildschirm`);
      assert.ok(l.y >= 0 && l.y + l.boxH <= H, `${W}x${H}: Kasten ragt heraus`);
      assert.ok(l.x >= 0 && l.x + l.boxW <= W, `${W}x${H}: Kasten zu breit`);
      assert.ok(l.fontSize >= 8, `${W}x${H}: Schrift zu klein (${l.fontSize})`);
    }
  }
});

test('Pausemenü: im Hochformat bleibt alles in Normalgröße, nur niedrige Bildschirme schrumpfen', () => {
  const hoch = menuLayout(9, 390, 760, 35);
  assert.equal(hoch.fontSize, Math.round(35 * 0.5));
  const quer = menuLayout(9, 800, 360, 40);
  assert.ok(quer.fontSize < 20);
  assert.ok(quer.rowH * 9 + quer.headH + quer.footH + quer.pad * 2 <= 360);
});

test('Banner-Logik: nur Orte, nicht doppelt, "neu" nur beim ersten Besuch', () => {
  assert.deepEqual(bannerFuer('birkenau', false, 'startdorf'), { id: 'birkenau', neu: true });
  assert.deepEqual(bannerFuer('birkenau', true, 'startdorf'), { id: 'birkenau', neu: false });
  assert.equal(bannerFuer('birkenau', true, 'birkenau'), null, 'aus dem Haus zurück: kein Banner');
  assert.equal(bannerFuer('birkenau_haus0', false, 'birkenau'), null, 'Häuser haben kein Banner');
  assert.equal(bannerFuer('pflegehaus_ks', false, null), null);
});

test('Banner: gleitet hinein, bleibt stehen, gleitet hinaus, zeichnet ohne Absturz', () => {
  const b = new OrtsBanner();
  assert.equal(b.active, false);
  b.show('Birkenau', true);
  assert.equal(b.active, true);
  assert.equal(b.slide, 0);
  b.update(0.2);
  assert.ok(b.slide > 0 && b.slide < 1);
  b.update(1.0);
  assert.equal(b.slide, 1);
  const grad = { addColorStop() {} };
  const ctx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? (s) => ({ width: String(s).length * 10 }) : k === 'createLinearGradient' ? () => grad : (k in t ? t[k] : () => {})), set: (t, k, v) => { t[k] = v; return true; } });
  b.render(ctx, 390, 760, 35);
  b.update(3);
  assert.equal(b.active, false);
  b.render(ctx, 390, 760, 35);
});
