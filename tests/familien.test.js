// Weltbuch 6a/6c: neue Gegner-Familien, Regionen, Rudel mit Alpha, die 17 Wächter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer, GEGNER_ARTEN } from '../src/abenteuer/abenteuer.js';
import { zeichneGegnerBild, ZERFALL } from '../src/abenteuer/gegnerbild.js';
import { GEBIET_GEGNER, WAECHTER, trophaeId } from '../data/abenteuer/gegner.js';
import { REGIONEN } from '../data/world/weltbuch.js';
import { FAMILIEN } from '../data/abenteuer/balance.js';
import { FAMILIEN_MATERIAL } from '../data/abenteuer/material.js';
import { BEUTE } from '../data/dorf/schaetze.js';
import { ITEMS } from '../data/items/items.js';

const welt = (id, flags = { set: {} }) => {
  const w = new World(MAPS[id], { x: 1, y: 1, dir: 'down' });
  w.check = (req) => meetsOhneKampf(flags, req);
  let r = 7;
  const a = new Abenteuer({ flags, zufall: () => ((r = (r * 9301 + 49297) % 233280) / 233280) });
  w.abenteuer = a;
  return { w, a, flags };
};

test('Jede Region hat Gegner; jede neue Art hat Werte, Bild, Zerfall, Material und Edelsteine', () => {
  for (const r of Object.keys(REGIONEN)) assert.ok(GEBIET_GEGNER[r]?.length >= 4, r);
  const neu = ['spinne', 'wolf', 'ork', 'goblin'];
  const ctx = { fillRect() {}, beginPath() {}, arc() {}, fill() {}, set fillStyle(v) {}, globalAlpha: 1 };
  for (const art of [...new Set(Object.values(GEBIET_GEGNER).flat())]) {
    assert.ok(GEGNER_ARTEN[art], art);
    for (const dir of ['up', 'down', 'left', 'right']) zeichneGegnerBild(ctx, art, 0, 0, 32, dir, { laeuft: true, schritt: 1, time: 1.2, alpha: art === 'wolf' });
  }
  for (const art of neu) {
    assert.ok(GEGNER_ARTEN[art].wie, `${art} verhält sich wie eine alte Art`);
    assert.ok(ZERFALL[art] && FAMILIEN[art] && FAMILIEN_MATERIAL[art] && BEUTE[art], art);
  }
});

test('Grenzmark: im Raunwald leben Spinnen, im Wolfsbirken-Rudel ist ein Alpha; fällt er, flieht das Rudel', () => {
  const { w, a } = welt('fluesterwald');
  a.neueKarte(w);
  assert.ok(a._artenFuer(MAPS.fluesterwald, 2).filter((x) => x === 'spinne').length >= 3, 'Raunwald: viele Spinnen');
  const b = welt('birkenau', { set: {}, waechter: { graue_mutter: { tot: true } } });
  b.a.neueKarte(b.w);
  const alpha = b.a.gegner.find((g) => g.alpha);
  assert.ok(alpha && alpha.art === 'wolf' && alpha.elite, 'Alpha ist ein Elite-Wolf');
  b.a._gegnerGetroffen(b.w, alpha, 9999, 1, 0);
  assert.ok(!b.a.gegner.some((g) => g.art === 'wolf'), 'die anderen Wölfe sind weg');
});

test('17 Wächter: auf echten Karten, stark, mit Trophäe; Leben bleibt beim Gehen, besiegt bleibt besiegt', () => {
  assert.equal(WAECHTER.length, 17);
  for (const wa of WAECHTER) {
    assert.ok(MAPS[wa.karte], wa.karte);
    assert.ok(ITEMS[trophaeId(wa)]?.name === wa.trophae, wa.id);
  }
  const { w, a, flags } = welt('birkenau');
  let da = 0, tot = null;
  a.onWaechterDa = () => da++;
  a.onWaechter = (id) => { tot = id; };
  a.neueKarte(w);
  const g = a.gegner.find((x) => x.waechter === 'graue_mutter');
  assert.ok(g && g.name === 'Die Graue Mutter' && g.kp > 300, `Wächter da (${g?.kp})`);
  assert.equal(da, 1);
  assert.ok(!w.isBlocked(Math.round(g.fx), Math.round(g.fy)));
  g.kp -= 100;
  const rest = g.kp;
  a.neueKarte(w);
  assert.equal(a.gegner.find((x) => x.waechter)?.kp, rest, 'heilt nicht');
  const g2 = a.gegner.find((x) => x.waechter);
  a._gegnerGetroffen(w, g2, g2.kp, 0, -1);
  assert.equal(tot, 'graue_mutter');
  assert.equal(flags.waechter.graue_mutter.tot, true);
  a.neueKarte(w);
  assert.ok(!a.gegner.some((x) => x.waechter));
});
