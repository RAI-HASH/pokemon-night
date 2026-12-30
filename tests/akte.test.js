// Akt II bis IX (data/story/akte.js): Kette ohne Lücken, Bosse stehen frei, die ganze Geschichte ist durchspielbar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, STORY_EVENTS, STORY_BOSSE } from '../data/maps/index.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { AKTE } from '../data/story/akte.js';
import { ITEMS } from '../data/items/items.js';

test('Jeder Akt beginnt, wo der vorige aufhört; alle Karten gibt es; Texte passen in die Box', () => {
  let vorher = 'akt1_ende';
  for (const a of AKTE) {
    assert.equal(a.start, vorher, `Akt ${a.akt} schließt an`);
    for (const s of a.schritte) {
      assert.ok(MAPS[s.karte], s.karte);
      assert.ok(MAPS[s.karte].events.some((e) => e.id === s.id), `${s.karte}: ${s.id}`);
    }
    assert.ok(MAPS[a.boss.karte]?.boss?.flag === a.boss.flag, `${a.boss.karte}: Boss ${a.boss.flag}`);
    assert.ok(STORY_BOSSE[a.boss.flag], a.boss.flag);
    for (const id of Object.keys(a.boss.gibt ?? {})) assert.ok(ITEMS[id], id);
    for (const l of [...a.schritte.flatMap((s) => s.lines), ...a.boss.text, ...a.ende.lines]) assert.ok(l.length <= 160, l);
    vorher = `ev_${a.ende.id}`;
  }
  assert.deepEqual(AKTE.map((a) => a.boss.strophe).filter(Boolean), [2, 3, 4, 5, 6, 7], 'Strophe 2 bis 7');
});

test('Ganze Geschichte im Schnelldurchlauf: jede Szene läuft der Reihe nach, jeder Boss erscheint erst dann, steht frei und fällt', () => {
  const flags = { set: { akt1_ende: true, prolog_ende: true, tessra_boss: true } };
  for (const a of AKTE) {
    for (const s of a.schritte) {
      const ev = STORY_EVENTS[s.karte].find((e) => e.id === s.id);
      assert.ok(meetsOhneKampf(flags, ev.requires), `${s.id} läuft`);
      flags.set[`ev_${s.id}`] = true;
    }
    const m = MAPS[a.boss.karte];
    const w = new World(m, { x: 1, y: 1, dir: 'down' });
    w.check = (req) => meetsOhneKampf(flags, req);
    const ab = new Abenteuer({ flags, zufall: () => 0.5 });
    w.abenteuer = ab;
    ab.neueKarte(w);
    const b = ab.gegner.find((g) => g.boss && !g.waechter);
    assert.equal(b?.name, a.boss.name, `${a.boss.karte}: ${a.boss.name}`);
    assert.ok(!w.isBlocked(Math.round(b.fx), Math.round(b.fy)), `${a.boss.name} steht frei`);
    ab._gegnerGetroffen(w, b, b.kp, 0, -1);
    assert.equal(flags.set[a.boss.flag], true);
    const ende = STORY_EVENTS[a.ende.karte].find((e) => e.id === a.ende.id);
    assert.ok(meetsOhneKampf(flags, ende.requires));
    assert.equal(ende.akt, a.akt + 1);
    flags.set[`ev_${a.ende.id}`] = true;
  }
});

test('Fähre zur Grauinsel fährt nach der Salzbucht-Szene (der Kristallkern ist nicht mehr nötig)', () => {
  const w = MAPS.salzbucht.warps['9,16'];
  assert.equal(w.map, 'perlinsel');
  assert.ok(!meetsOhneKampf({ set: {} }, w.requires));
  assert.ok(meetsOhneKampf({ set: { ev_a2_salzbucht: true } }, w.requires));
});

test('Boss auf derselben Karte wie die letzte Szene erscheint gleich danach; Werkzeuge gibt es als Gegenstand', () => {
  for (const a of AKTE) {
    const letzte = a.schritte.at(-1);
    const ev = STORY_EVENTS[letzte.karte].find((e) => e.id === letzte.id);
    if (letzte.karte === a.boss.karte) assert.equal(ev.danach, 'gegner', a.boss.name);
  }
  for (const id of ['enterhaken', 'zwergenhacke', 'stilleband', 'seelenlaterne', 'kriegstrommel']) assert.equal(ITEMS[id]?.kind, 'key', id);
});

test('Große Bosse geben eine legendäre Waffe, die es wirklich gibt', async () => {
  const { WAFFEN } = await import('../data/abenteuer/waffen.js');
  let n = 0;
  for (const a of AKTE) for (const w of a.boss.waffe ?? []) if (w) { assert.ok(WAFFEN[w], w); n++; }
  assert.ok(n >= 10);
});

test('Akt-Szenen gelten auf der ganzen Karte, auch auf verlängerten Routen', () => {
  for (const a of AKTE) for (const s of [...a.schritte, a.ende]) {
    const m = MAPS[s.karte], ev = m.events.find((e) => e.id === s.id);
    const h = m.rows.length, w = m.rows[0].length;
    for (const [x, y] of [[0, 0], [w - 1, h - 1], [Math.floor(w / 2), Math.floor(h / 2)]]) {
      assert.ok(x >= ev.area.x && y >= ev.area.y && x < ev.area.x + ev.area.w && y < ev.area.y + ev.area.h, `${s.karte}: ${s.id} bei ${x},${y}`);
    }
  }
});
