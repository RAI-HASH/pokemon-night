// Weltbuch 10b/10c: Gegner wachsen mit der Weltstufe, Material, Gebietstruhen, Pech-Schutz, Fähigkeitsdeckel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gegnerLeben, gegnerSchaden, bossLeben, aktVon, faehigkeitDeckel } from '../src/abenteuer/balance.js';
import { materialWurf, splitterPech, gebietMaterial } from '../src/abenteuer/material.js';
import { MATERIALIEN, GEBIET_MATERIAL, GEBIET_WAFFEN, FAMILIEN_MATERIAL } from '../data/abenteuer/material.js';
import { WS_LEBEN } from '../data/abenteuer/balance.js';
import { truheBeute } from '../src/abenteuer/beute.js';
import { WAFFEN } from '../data/abenteuer/waffen.js';
import { ITEMS } from '../data/items/items.js';
import { REGIONEN } from '../data/world/weltbuch.js';

test('Gegner: Leben und Schaden steigen mit der Weltstufe, Familien und Elite verändern sie', () => {
  assert.equal(gegnerLeben('schatten', 1), 3);
  assert.equal(gegnerLeben('schatten', 12), 66);
  for (let ws = 2; ws <= 12; ws++) {
    assert.ok(gegnerLeben('schatten', ws) > gegnerLeben('schatten', ws - 1), `WS ${ws}`);
    assert.ok(gegnerSchaden('schatten', ws) >= gegnerSchaden('schatten', ws - 1), `WS ${ws}`);
  }
  assert.ok(gegnerLeben('geist', 6) < gegnerLeben('schatten', 6), 'Geister sind zerbrechlicher');
  assert.equal(gegnerLeben('schatten', 5, true), gegnerLeben('schatten', 5) * 3, 'Elite: dreifaches Leben');
  assert.equal(gegnerSchaden('schatten', 5, { elite: true }), gegnerSchaden('schatten', 5) + 1);
  assert.equal(gegnerSchaden('schatten', 1), 1, 'am Anfang ein halbes Herz');
  assert.equal(gegnerSchaden('schatten', 0), 1, 'Weltstufe 0 zählt als 1');
  assert.ok(bossLeben(1) >= 50 && bossLeben(12) === Math.round(WS_LEBEN[12] / 3 * 50));
});

test('Akt und Fähigkeitsdeckel: aus der Geschichte oder der stärksten besuchten Gegend', () => {
  assert.equal(aktVon({}), 0);
  assert.equal(faehigkeitDeckel({}), 3, 'im Prolog bis Stufe 3');
  assert.equal(aktVon({ akt: 4 }), 4);
  assert.equal(faehigkeitDeckel({ akt: 10 }), 20);
  assert.ok(aktVon({ visited: { startdorf: true, wurzeltempel: true } }) >= 0);
});

test('Material: alle bekannt, im Beutel mit Zweck; jede Region hat ihr Gebietsmaterial', () => {
  for (const r of Object.keys(REGIONEN)) assert.ok(MATERIALIEN[GEBIET_MATERIAL[r]], r);
  for (const l of Object.values(FAMILIEN_MATERIAL)) for (const id of l) assert.ok(MATERIALIEN[id], id);
  for (const [id, m] of Object.entries(MATERIALIEN)) {
    assert.equal(ITEMS[id]?.name, m.name, id);
    assert.match(ITEMS[id].desc, /Für:/);
  }
  for (const [r, l] of Object.entries(GEBIET_WAFFEN)) for (const id of l) assert.ok(WAFFEN[id] && WAFFEN[id].selten <= (['moor', 'orkland'].includes(r) ? 4 : 3), id);   // spät auch episch
  assert.equal(gebietMaterial('startdorf'), 'raunholz');
});

test('Materialwurf: etwa 35 % normal, Elite sicher zwei, nie dreimal dasselbe hintereinander', () => {
  let r = 1;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let n = 0;
  for (let i = 0; i < 2000; i++) n += materialWurf('schatten', { zufall: rnd }).length;
  assert.ok(n > 600 && n < 800, `${n} von 2000`);
  const elite = materialWurf('schatten', { elite: true, zufall: rnd });
  assert.ok(elite.length >= 2);
  const merk = { letzte: [] };
  const folge = [];
  for (let i = 0; i < 30; i++) folge.push(...materialWurf('spucker', { elite: true, zufall: () => 0.01, merk }).filter((id) => id !== 'raunholz'));
  for (let i = 2; i < folge.length; i++) assert.ok(!(folge[i] === folge[i - 1] && folge[i] === folge[i - 2]), `Dreierserie bei ${i}`);
});

test('Sternsplitter-Schutz: nach 120 Punkten, Elite zählt 5', () => {
  const f = {};
  let ja = 0;
  for (let i = 0; i < 119; i++) ja += splitterPech(f) ? 1 : 0;
  assert.equal(ja, 0);
  assert.equal(splitterPech(f), true);
  for (let i = 0; i < 23; i++) assert.equal(splitterPech(f, true), false);
  assert.equal(splitterPech(f, true), true);
});

test('Truhen: Gebietsmaterial (1–3), Waffen aus dem Gebietstopf, nach 6 Truhen ohne Waffe sicher eine', () => {
  const flags = { klasse: 'krieger' };
  assert.equal(truheBeute(2, {}, () => 0.99, 'gold', 'grenzmark').items.raunholz, 3);
  for (let i = 0; i < 5; i++) assert.equal(truheBeute(2, flags, () => 0.99, 'silber', 'grenzmark').waffe, null);
  const w = truheBeute(2, flags, () => 0.99, 'silber', 'grenzmark').waffe;
  assert.ok(GEBIET_WAFFEN.grenzmark.includes(w), `Waffe aus dem Topf: ${w}`);
  assert.equal(flags.ohneWaffe, 0);
  const holz = truheBeute(1, {}, () => 0.5, 'holz', 'kueste');
  assert.equal(holz.items.salzperle, 1);
});
