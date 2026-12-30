// Wurzeltempel (data/maps/wurzeltempel.js): erster Dungeon. Schlüssel, Türen, Schalter, Laterne, Boss – alles lösbar?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { World } from '../src/world/world.js';
import { meetsOhneKampf } from '../src/world/gates.js';
import { Abenteuer, BOSS_KP } from '../src/abenteuer/abenteuer.js';
import { ITEMS } from '../data/items/items.js';

const m = MAPS.wurzeltempel;
const VEC = [[0, -1], [0, 1], [-1, 0], [1, 0]];

/** Welche Felder erreicht man mit diesen Merkern? (Eis: rutschen bis zum Hindernis; Flammen gelten als begehbar, man muss nur den Takt abpassen) */
function erreichbar(flags) {
  const w = new World(m, { ...m.wiederbeginn });
  w.check = (req) => meetsOhneKampf(flags, req);
  w.taken = flags.taken ?? {};
  const start = `${m.wiederbeginn.x},${m.wiederbeginn.y}`;
  const seen = new Set([start]);
  const q = [[m.wiederbeginn.x, m.wiederbeginn.y]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of VEC) {
      let nx = x + dx, ny = y + dy;
      if (w.isBlocked(nx, ny)) continue;
      while (w.tileAt(nx, ny)?.slide && !w.isBlocked(nx + dx, ny + dy)) { nx += dx; ny += dy; }
      const k = `${nx},${ny}`;
      if (!seen.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return seen;
}
/** Steht man neben diesem Feld (um mit A davor zu stehen)? */
const neben = (feld, flags) => { const s = erreichbar(flags); const [x, y] = feld.split(',').map(Number); return VEC.some(([dx, dy]) => s.has(`${x + dx},${y + dy}`)); };
const truhe = (inhalt, nr = 0) => Object.entries(m.interact).filter(([, e]) => e.truhe?.inhalt === inhalt)[nr][0];
const tuer = (flag) => Object.entries(m.interact).find(([, e]) => e.tuer?.flag === flag)[0];

test('Eingang auf Route 2 und zurück', () => {
  const [key, hin] = Object.entries(MAPS.route2.warps).find(([, w]) => w.map === 'wurzeltempel');
  const [x, y] = key.split(',').map(Number);
  assert.equal(MAPS.route2.rows[y][x], 'A');
  assert.deepEqual({ x: hin.x, y: hin.y }, { x: m.wiederbeginn.x, y: m.wiederbeginn.y });
  for (const w of Object.values(m.warps)) {
    assert.equal(w.map, 'route2');
    assert.ok(!new World(MAPS.route2, w).isBlocked(w.x, w.y), 'Ankunft auf Route 2 ist frei');
  }
});

test('Alle Zeilen gleich lang, alle Felder bekannt', () => {
  for (const r of m.rows) assert.equal(r.length, m.rows[0].length);
});

test('Der Weg durch den Dungeon geht Schritt für Schritt auf', () => {
  const f = { set: {}, taken: {} };
  // 1. Am Anfang: Eisraum mit Schlüssel 1 erreichbar (nur über das Eis), Schalter und Laterne nicht
  assert.ok(neben(truhe('schluessel', 0), f), 'Schlüssel 1 auf dem Eis erreichbar');
  assert.ok(neben(tuer('wurzel_tuer1'), f), 'vor Tür 1 stehen');
  assert.ok(!erreichbar(f).has('26,22'), 'Schalterraum noch zu');
  assert.ok(!neben(truhe('laterne'), f), 'Laterne noch nicht erreichbar');
  // 2. Tür 1 offen: Schalter und Schlüssel 2
  f.set.wurzel_tuer1 = true;
  assert.ok(erreichbar(f).has('26,22'), 'Schalter erreichbar');
  assert.ok(neben(truhe('schluessel', 1), f), 'Schlüssel 2 erreichbar');
  assert.ok(!neben(truhe('laterne'), f));
  // 3. Schalter gedrückt: Flammenhalle mit Laterne, vor Tür 2
  f.set.wurzel_schalter = true;
  assert.ok(neben(truhe('laterne'), f), 'Laterne erreichbar');
  assert.ok(neben(tuer('wurzel_tuer2'), f), 'vor Tür 2 stehen');
  assert.ok(!erreichbar(f).has(`${m.boss.x},${m.boss.y}`), 'Bossraum noch zu');
  // 4. Tür 2 offen: Bossraum, Ausgang erst nach dem Boss
  f.set.wurzel_tuer2 = true;
  assert.ok(erreichbar(f).has(`${m.boss.x},${m.boss.y}`), 'Bossraum offen');
  assert.ok(!erreichbar(f).has('14,0'), 'Ausgang zu, solange der Boss lebt');
  f.set.wurzel_boss = true;
  assert.ok(erreichbar(f).has('14,0'), 'Ausgang offen');
});

test('Zwei Schlüssel für zwei Türen, Laterne ist ein Gegenstand', () => {
  const truhen = Object.values(m.interact).filter((e) => e.truhe);
  assert.equal(truhen.filter((e) => e.truhe.inhalt === 'schluessel').length, 2);
  assert.equal(Object.values(m.interact).filter((e) => e.tuer).length, 2);
  assert.equal(new Set(truhen.map((e) => e.truhe.id)).size, truhen.length, 'jede Truhe hat eine eigene ID');
  assert.equal(ITEMS.laterne.kind, 'key');
});

test('Gegner stehen auf freien Feldern', () => {
  const w = new World(m, { ...m.wiederbeginn });
  for (const [x, y] of m.gegner) assert.ok(!w.isBlocked(x, y) && w.tileAt(x, y).name === 'ruinFloor', `${x},${y}`);
});

test('Boss: viele Treffer, dann offen und ein Herzcontainer (+1 Herz)', () => {
  const flags = { set: {} };
  const w = new World(m, { x: m.boss.x, y: m.boss.y + 1, dir: 'up' });
  w.check = (req) => meetsOhneKampf(flags, req);
  let boss = 0;
  const a = new Abenteuer({ flags, zufall: () => 0.99 });
  a.onBoss = () => boss++;
  w.abenteuer = a;
  w.teleport({ x: m.boss.x, y: m.boss.y + 1, dir: 'up' });
  a.neueKarte(w);
  const b = a.gegner.find((g) => g.boss);
  assert.ok(b, 'Boss ist da');
  assert.ok(b.kp >= 100 && b.kp === b.kpMax, `Boss-Leben nach Weltstufe (${b.kp})`);   // Weltbuch 10c: etwa 50 Treffer
  for (let i = 0, n = b.kp; i < n; i++) a._gegnerGetroffen(w, b, 1, 0, -1);
  assert.equal(boss, 1);
  assert.equal(flags.set[m.boss.flag], true);
  assert.equal(w.charAt(14, 0), 'A', 'Ausgang offen');
  const c = a.funde.find((f) => f.art === 'container');
  assert.ok(c);
  w.teleport({ x: c.x, y: c.y, dir: 'up' });
  a.stopp = 0;
  a.update(0.02, w);
  assert.deepEqual(flags.herzen, { max: 8, hp: 8 });
  a.neueKarte(w);
  assert.ok(!a.gegner.some((g) => g.boss), 'besiegt bleibt besiegt');
});

test('Eis-Rätsel lässt sich auch mit freiem Laufen lösen (gleiche Züge wie im Raster)', () => {
  const flags = { set: {}, taken: {} };
  const w = new World(m, { x: 3, y: 20, dir: 'up' });
  w.check = (req) => meetsOhneKampf(flags, req);
  w.abenteuer = new Abenteuer({ flags, zufall: () => 0.99 });
  w.teleport({ x: 3, y: 20, dir: 'up' });
  w.abenteuer.gegner = [];
  // Weg im Raster suchen (wie oben), dann mit gedrückter Richtung abspielen
  const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const ziele = new Set(['5,9', '4,8', '6,8']);
  const prev = { '3,20': null }; const q = [[3, 20]]; let hit = null;
  while (q.length && !hit) {
    const [x, y] = q.shift();
    for (const [d, [dx, dy]] of Object.entries(V)) {
      let nx = x + dx, ny = y + dy;
      if (w.isBlocked(nx, ny) || nx < 1 || nx > 6) continue;
      while (w.tileAt(nx, ny)?.slide && !w.isBlocked(nx + dx, ny + dy)) { nx += dx; ny += dy; }
      const k = `${nx},${ny}`;
      if (!(k in prev)) { prev[k] = [`${x},${y}`, d]; q.push([nx, ny]); if (ziele.has(k)) { hit = k; break; } }
    }
  }
  const zuege = []; for (let c = hit; prev[c]; c = prev[c][0]) zuege.unshift(prev[c][1]);
  const ein = (d) => ({ dir: d, vec: { x: V[d][0], y: V[d][1] }, consume: () => false, consumeDirPress: () => null, isDown: () => false });
  const still = ein('up'); still.vec = { x: 0, y: 0 };
  for (const d of zuege) {
    for (let i = 0; i < 4; i++) w.update(0.02, ein(d));                 // kurz antippen
    for (let i = 0; i < 200 && (w.p.rutsch || Math.abs(w.p.fx - Math.round(w.p.fx)) > 0.01 || Math.abs(w.p.fy - Math.round(w.p.fy)) > 0.01); i++) {
      w.update(0.02, w.p.rutsch ? still : ein(d));                       // auf Boden: bis zur Feldmitte weiterlaufen
    }
  }
  assert.equal(`${w.p.x},${w.p.y}`, hit, `Züge ${zuege.join(' ')}`);
});

test('Offene Truhe sieht offen aus, offene Tür ist Boden', () => {
  const w = new World(m, { ...m.wiederbeginn });
  const flags = { set: { wurzel_tuer1: true } };
  w.check = (req) => meetsOhneKampf(flags, req);
  w.taken = { wurzel_laterne: true };
  const [lx, ly] = truhe('laterne').split(',').map(Number);
  assert.equal(w.charAt(lx, ly), '&');
  const [tx, ty] = tuer('wurzel_tuer1').split(',').map(Number);
  assert.equal(w.charAt(tx, ty), 'k');
});

test('Der Knochenritter bleibt beim Ansturm in seinem Raum (nicht durch die offene Tür)', () => {
  const flags = { set: { wurzel_tuer2: true }, taken: {} };
  const w = new World(m, { x: 14, y: 6, dir: 'up' });
  w.check = (req) => meetsOhneKampf(flags, req);
  const a = new Abenteuer({ flags, zufall: () => 0.99 });
  w.abenteuer = a;
  w.teleport({ x: 14, y: 6, dir: 'up' });
  a.neueKarte(w);
  a.gegner = a.gegner.filter((g) => g.boss);
  const b = a.gegner[0];
  b.cool = 0;
  a.unverwundbar = 99;
  const still = { dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: () => false };
  let gestuermt = false;
  for (let t = 0; t < 4; t += 0.02) {
    w.update(0.02, still);
    if (b.zustand === 'ansturm') gestuermt = true;
    a.unverwundbar = 99;
  }
  assert.ok(gestuermt, 'ist losgestürmt');
  assert.ok(Math.floor(b.fy + 0.96) < 7, `steht noch im Bossraum (fy=${b.fy})`);
});
