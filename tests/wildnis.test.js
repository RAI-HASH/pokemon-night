// Wildnis: lange Routen mit eigener Höhle (data/maps/wildnis.js, Bauplan src/world/wildnis.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, WILDNIS_FEHLEND } from '../data/maps/index.js';
import { WILDNISSE } from '../data/maps/wildnis.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { ITEMS } from '../data/items/items.js';
import { MONSTERS } from '../src/monsters/registry.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { WELTKARTE } from '../src/systems/weltkarte/weltkarte.js';
import { erreichbar, baueWildnis } from '../src/world/wildnis.js';
import { World } from '../src/world/world.js';

const geht = (c) => { const t = TILE_INFO[c]; return !!t && !t.solid && !t.requires; };
const grid = (m) => m.rows.map((r) => [...r]);
const alleBegehbar = (m) => m.rows.reduce((n, r) => n + [...r].filter(geht).length, 0);
const karten = (spec) => [MAPS[spec.id], MAPS[spec.hoehle.id], MAPS[`${spec.hoehle.id}_2`]];

test('Alle Wildnis-Gebiete sind gebaut und angeschlossen', () => {
  assert.deepEqual(WILDNIS_FEHLEND, []);
  assert.ok(WILDNISSE.length >= 7);
  for (const spec of WILDNISSE) {
    const [r, h1, h2] = karten(spec);
    assert.ok(r && h1 && h2, `${spec.id}: Karten fehlen`);
    assert.ok(Math.max(r.rows.length, r.rows[0].length) >= 48, `${spec.id}: Route zu kurz`);
    assert.ok(h1.cave && h2.cave, `${spec.id}: Höhle ist nicht dunkel`);
    for (const m of [r, h1, h2]) assert.ok(m.rows.every((row) => row.length === m.rows[0].length), `${m.id}: Zeilen ungleich lang`);
    assert.ok(WELTKARTE[spec.id] && WELTKARTE[spec.hoehle.id], `${spec.id}: fehlt auf der Weltkarte`);
  }
});

test('Türen passen in beide Richtungen: Eltern ↔ Route ↔ Höhle ↔ Tiefe', () => {
  for (const spec of WILDNISSE) {
    const [r, h1, h2] = karten(spec);
    const p = MAPS[spec.eltern];
    const hin = (von, nach) => Object.entries(von.warps).filter(([, w]) => w.map === nach.id);
    for (const [a, b] of [[p, r], [r, h1], [h1, h2]]) {
      const ab = hin(a, b), ba = hin(b, a);
      assert.equal(ab.length, 1, `${a.id} → ${b.id}`);
      assert.equal(ba.length, 1, `${b.id} → ${a.id}`);
      // Ankunftsfeld ist begehbar und nicht selbst eine Tür
      for (const [von, w] of [[b, ab[0][1]], [a, ba[0][1]]]) {
        assert.ok(geht(von.rows[w.y][w.x]), `${von.id}: Ankunft ${w.x},${w.y} ist nicht begehbar`);
        assert.ok(!von.warps[`${w.x},${w.y}`], `${von.id}: Ankunft steht auf einer Tür`);
      }
    }
  }
});

test('Jedes begehbare Feld ist erreichbar; der Weg zur Höhle und zur Leiter ist frei (Felsvorsprünge zählen als Wand)', () => {
  for (const spec of WILDNISSE) {
    for (const m of karten(spec)) {
      const w = Object.values(m.warps)[0];
      const startKey = Object.keys(m.warps).find((k) => !geht(m.rows[k.split(',')[1]][k.split(',')[0]]) === false);
      const [sx, sy] = startKey.split(',').map(Number);
      const g = grid(m);
      const ok = erreichbar(g, sx, sy);
      assert.equal(ok.size, alleBegehbar(m), `${m.id}: ${alleBegehbar(m) - ok.size} Felder unerreichbar`);
      for (const k of Object.keys(m.warps)) assert.ok(ok.has(k), `${m.id}: Tür ${k} unerreichbar`);
      assert.ok(w);
    }
  }
});

test('Trainer: existieren, stehen frei, schauen auf begehbares Gelände; Texte passen ins Textfeld', () => {
  let n = 0;
  for (const spec of WILDNISSE) {
    for (const m of karten(spec)) {
      for (const npc of m.npcs.filter((x) => x.trainer)) {
        n++;
        const t = TRAINERS[npc.trainer];
        assert.ok(t, `${npc.trainer} fehlt`);
        assert.ok(geht(m.rows[npc.y][npc.x]), `${npc.trainer} steht in der Wand`);
        const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[npc.dir];
        assert.ok(geht(m.rows[npc.y + dy][npc.x + dx]), `${npc.trainer} schaut gegen die Wand`);
        assert.ok(t.team.length >= 2 && t.team.every((x) => MONSTERS[x.species]), `${npc.trainer}: Team`);
        for (const z of [...t.intro, ...t.win]) assert.ok(z.length <= 96 && z.includes('|'), `${npc.trainer}: ${z}`);
      }
      for (const npc of m.npcs.filter((x) => x.text && !x.trainer)) for (const z of npc.text) assert.ok(z.length <= 96, `${m.id}: ${z}`);
    }
  }
  assert.ok(n >= WILDNISSE.length * 4, 'zu wenige Trainer');
});

test('Fundstücke und Wildmonster sind gültig, Stufen steigen mit der Spielzeit', () => {
  let vorher = 0;
  for (const spec of [...WILDNISSE].sort((a, b) => a.lv - b.lv)) {
    for (const m of karten(spec)) {
      for (const [k, e] of Object.entries(m.interact ?? {})) {
        if (Array.isArray(e)) continue;                                          // Schild
        if (e.rastfeuer) continue;                                               // Rastfeuer (src/world/licht.js)
        const [x, y] = k.split(',').map(Number);
        assert.equal(m.rows[y][x], 'T', `${m.id}: Fundstück ${k} liegt nicht auf einem Ball`);
        assert.ok(ITEMS[e.item], `${m.id}: ${e.item} gibt es nicht`);
        assert.ok(e.id && e.leave, `${m.id}: Fund ohne id/leave`);
      }
      assert.ok(m.encounters.length >= 4, `${m.id}: zu wenige Wildmonster`);
      for (const e of m.encounters) { assert.ok(MONSTERS[e.species], `${m.id}: ${e.species}`); assert.ok(e.min <= e.max && e.min >= spec.lv); }
    }
    assert.ok(MAPS[`${spec.hoehle.id}_2`].encounters.some((e) => !MAPS[spec.hoehle.id].encounters.some((x) => x.species === e.species)), `${spec.id}: unten gibt es nichts Seltenes`);
    assert.ok(spec.lv >= vorher);
    vorher = spec.lv;
  }
});

test('Felsvorsprünge: Boden oben und unten; man springt nur nach unten', () => {
  for (const spec of WILDNISSE) {
    const m = MAPS[spec.id];
    m.rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c !== 'j') return;
      assert.ok(geht(m.rows[y - 1][x]) && geht(m.rows[y + 1][x]), `${m.id}: Vorsprung ${x},${y} ohne Boden`);
    }));
  }
  // Sprung in einer kleinen Testkarte
  const map = { id: 'testkante', rows: ['.....', '..j..', '.....', '.....'], warps: {}, npcs: [] };
  const w = new World(map, { x: 2, y: 0, dir: 'down' });
  const input = (dir) => ({ dir, consume: () => false, consumeDirPress: () => null, isDown: () => false });
  for (let i = 0; i < 60; i++) w.update(0.05, input('down'));
  assert.ok(w.p.y >= 2, 'nach unten über den Vorsprung gesprungen');
  const w2 = new World(map, { x: 2, y: 2, dir: 'up' });
  for (let i = 0; i < 60; i++) w2.update(0.05, input('up'));
  assert.equal(w2.p.y, 2, 'nach oben geht es nicht');
});

test('Gleiche Beschreibung = gleiche Karte (deterministisch), in allen vier Lagen baubar', () => {
  for (const spec of WILDNISSE.slice(0, 3)) {
    for (const ein of ['n', 's', 'w', 'e']) {
      const a = baueWildnis(spec, ein), b = baueWildnis(spec, ein);
      assert.deepEqual(a.route.rows, b.route.rows);
      const m = a.route;
      const g = grid(m);
      assert.equal(erreichbar(g, a.ankunft[0], a.ankunft[1]).size, alleBegehbar(m), `${spec.id}/${ein}: unerreichbare Felder`);
    }
  }
});

test('Sternenpfad ist Nachspiel: der Eingang in Schneeglanz öffnet erst nach dem Sieg über Champion Aeon', async () => {
  const { meets } = await import('../src/world/gates.js');
  assert.ok(TRAINERS.aeon, 'Champion Aeon gibt es');
  const tuer = Object.values(MAPS.schneeglanz.warps).find((w) => w.map === 'sternenpfad');
  assert.ok(tuer, 'Schneeglanz hat einen Eingang zum Sternenpfad');
  assert.deepEqual(tuer.requires, { defeated: 'aeon' });
  assert.ok(tuer.lockedText?.length, 'verschlossener Eingang sagt, warum');
  assert.equal(meets({ defeated: {} }, tuer.requires), false, 'vor dem Champion zu');
  assert.equal(meets({ defeated: { aeon: true } }, tuer.requires), true, 'nach dem Champion offen');
  const andere = WILDNISSE.filter((w) => w.id !== 'sternenpfad')
    .map((w) => Object.values(MAPS[w.eltern].warps).find((x) => x.map === w.id));
  assert.ok(andere.every((x) => x && !x.requires), 'die anderen Wildnis-Eingänge bleiben frei');
});
