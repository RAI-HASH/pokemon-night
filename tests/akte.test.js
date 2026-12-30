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
