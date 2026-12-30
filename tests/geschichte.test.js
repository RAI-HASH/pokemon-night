// Die neue Geschichte „Das Letzte Geläut“ im Abenteuer (data/story/geschichte.js): Prolog und Akt I spielbar?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, STORY_EVENTS } from '../data/maps/index.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { GESCHICHTE_EVENTS, GESCHICHTE_NPCS, GESCHICHTE_BOSS_ORTE, GESCHICHTE_BOSSE, PROLOG_NACHT, ODA_ABSCHIED } from '../data/story/geschichte.js';
import { ITEMS } from '../data/items/items.js';
import { aktVon, faehigkeitDeckel } from '../src/abenteuer/balance.js';

const welt = (id, flags) => {
  const m = MAPS[id];
  const w = new World(m, { x: 1, y: 1, dir: 'down' });
  w.check = (req) => meetsOhneKampf(flags, req);
  const a = new Abenteuer({ flags, zufall: () => 0.5 });
  w.abenteuer = a;
  return { m, w, a };
};

test('Alle Szenen und Figuren stehen auf echten Karten, Figuren auf begehbarem Boden', () => {
  for (const [id, evs] of Object.entries(GESCHICHTE_EVENTS)) for (const ev of evs) assert.ok(STORY_EVENTS[id]?.includes(ev), `im Abenteuer läuft die neue Geschichte: ${ev.id}`);
  for (const [id, evs] of Object.entries(GESCHICHTE_EVENTS)) {
    assert.ok(MAPS[id], id);
    for (const ev of evs) {
      assert.ok(MAPS[id].events.some((e) => e.id === ev.id), `${id}: ${ev.id}`);
      assert.ok(ev.lines.length >= 2 && ev.lines.every((l) => l.length <= 140), `${id}: ${ev.id} Textlänge`);
    }
  }
  for (const [id, npcs] of Object.entries(GESCHICHTE_NPCS)) {
    for (const n of npcs) assert.ok(!MAPS[id].rows[n.y]?.[n.x] || '.,:'.includes(MAPS[id].rows[n.y][n.x]), `${id}: ${n.look} auf ${n.x},${n.y}`);
  }
  for (const b of Object.values(GESCHICHTE_BOSSE)) for (const id of Object.keys(b.gibt ?? {})) assert.ok(ITEMS[id], id);
  for (const id of Object.keys(ODA_ABSCHIED.gibt)) assert.ok(ITEMS[id], id);
});

test('Prolog: Vor dem Fest ist Hollerbrunn sicher, in der Nacht der Knochen kommen Skelette, danach wieder Ruhe', () => {
  const flags = { set: {} };
  const { w, a } = welt('startdorf', flags);
  a.neueKarte(w);
  assert.equal(a.gegner.length, 0);
  flags.set.prolog_nacht = true;
  a.neueKarte(w);
  assert.equal(a.gegner.length, PROLOG_NACHT.gegner.length);
  for (const g of a.gegner) {
    assert.equal(g.ws, 1, 'Weltstufe 1: leicht');
    assert.ok(!w.isBlocked(Math.round(g.fx), Math.round(g.fy)), `${g.fx},${g.fy} begehbar`);
  }
  for (const g of [...a.gegner]) a._gegnerGetroffen(w, g, 999, 1, 0);
  assert.equal(a.gegner.length, 0);
  flags.set.prolog_ende = true;
  a.neueKarte(w);
  assert.equal(a.gegner.length, 0);
});

test('Glimmgruft: Spinnmutter Tessra erscheint erst nach dem Prolog, hat ihren Namen und bleibt besiegt', () => {
  const ort = GESCHICHTE_BOSS_ORTE.kristallhoehle;
  assert.equal(MAPS.kristallhoehle.boss.flag, ort.flag);
  const flags = { set: {} };
  const { w, a } = welt('kristallhoehle', flags);
  assert.ok(!w.isBlocked(ort.x, ort.y), 'Boss steht begehbar');
  a.neueKarte(w);
  assert.ok(!a.gegner.some((g) => g.boss));
  flags.set.prolog_ende = true;
  a.neueKarte(w);
  const b = a.gegner.find((g) => g.boss);
  assert.equal(b?.name, 'Spinnmutter Tessra');
  let besiegt = 0;
  a.onBoss = () => besiegt++;
  a._gegnerGetroffen(w, b, b.kp, 0, -1);
  assert.equal(besiegt, 1);
  assert.equal(flags.set.tessra_boss, true);
  a.neueKarte(w);
  assert.ok(!a.gegner.some((g) => g.boss));
  assert.equal(GESCHICHTE_BOSSE.tessra_boss.strophe, 1);
});

test('Akt-Fortschritt: Prolog 0, nach dem Fest Akt I, nach Grauwacht Akt II; der Fähigkeitsdeckel steigt mit', () => {
  assert.equal(aktVon({ set: {} }), 0);
  const akt1 = GESCHICHTE_EVENTS.startdorf.find((e) => e.akt === 1);
  const akt2 = GESCHICHTE_EVENTS.kristallstadt.find((e) => e.akt === 2);
  assert.ok(akt1 && akt2);
  assert.deepEqual(akt2.requires, { flag: 'tessra_boss' }, 'Akt II erst nach Tessra');
  assert.ok(faehigkeitDeckel({ akt: 2 }) > faehigkeitDeckel({ akt: 1 }));
});
