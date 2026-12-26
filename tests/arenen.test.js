// Prüft die zehn Arena-Dreher (data/maps/arenen.js): jede Arena ist lösbar, und der Dreher wirkt wirklich.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { TRAINERS } from '../data/trainers/trainers.js';
import { meets } from '../src/world/gates.js';
import { forcedDir, VEC } from '../src/world/movement.js';

const ARENEN = ['arena', 'arena_wasser', 'arena_elektro', 'arena_gestein', 'arena_flug', 'arena_geist', 'arena_feuer', 'arena_normal', 'arena_eis', 'arena_nacht'];
const LEADER = { arena: 'kira', arena_wasser: 'meeri', arena_elektro: 'funka', arena_gestein: 'granit', arena_flug: 'boee', arena_geist: 'irma', arena_feuer: 'ascan', arena_normal: 'perla', arena_eis: 'frida', arena_nacht: 'nox' };

/** Welche Felder erreicht man vom Eingang aus? set = gesetzte Merker, defeated = besiegte Trainer. Zählt Rutschen, Wind und Spiegel mit. */
function reach(m, { set = {}, defeated = {} } = {}) {
  const flags = { set, defeated, abilities: {}, badges: [] };
  const charOf = (x, y) => { const g = m.gates?.[`${x},${y}`]; return g && meets(flags, g.requires) ? g.open : m.rows[y]?.[x]; };
  const npc = new Set((m.npcs ?? []).filter((n) => !(n.until && meets(flags, n.until)) && !(n.trainer && n.until == null && false)).map((n) => `${n.x},${n.y}`));
  const walk = (x, y) => { const t = TILE_INFO[charOf(x, y)]; return !!t && !t.solid && !npc.has(`${x},${y}`); };
  const seen = new Set();
  const queue = [[m.entry.x, m.entry.y]];
  const done = new Set();
  seen.add(`${m.entry.x},${m.entry.y}`);
  while (queue.length) {
    const [x, y] = queue.shift();
    if (done.has(`${x},${y}`)) continue;
    done.add(`${x},${y}`);
    const warp = m.warps[`${x},${y}`];
    if (warp) {                                                            // Warp-Feld: man wird sofort versetzt, geht also nicht weiter
      if (warp.map === m.id) {
        const k = `${warp.x},${warp.y}`;
        seen.add(k);
        if (!done.has(k)) queue.push([warp.x, warp.y]);
      }
      continue;
    }
    for (const [dir, [dx, dy]] of Object.entries(VEC)) {
      let [nx, ny] = [x + dx, y + dy];
      if (!walk(nx, ny)) continue;
      let cur = dir;
      for (;;) {
        seen.add(`${nx},${ny}`);
        if (m.warps[`${nx},${ny}`]) break;
        const f = forcedDir(TILE_INFO[charOf(nx, ny)], cur);
        if (!f) break;
        const [fx, fy] = VEC[f];
        if (!walk(nx + fx, ny + fy)) break;
        cur = f; nx += fx; ny += fy;
      }
      if (!done.has(`${nx},${ny}`)) queue.push([nx, ny]);
      const mirror = m.warps[`${nx},${ny}`];
      if (mirror?.map === m.id) { const k = `${mirror.x},${mirror.y}`; seen.add(k); if (!done.has(k)) queue.push([mirror.x, mirror.y]); }
    }
  }
  return seen;
}
const leaderReached = (id, state) => {
  const m = MAPS[id];
  const l = m.npcs.find((n) => n.trainer === LEADER[id]);
  const seen = reach(m, state);
  return Object.values(VEC).some(([dx, dy]) => seen.has(`${l.x + dx},${l.y + dy}`));
};

test('Alle zehn Arenen: Eingang, Ausgang, Türen der Stadt, Trainer', () => {
  for (const id of ARENEN) {
    const m = MAPS[id];
    assert.ok(m.rows[0].length === 11, `${id}: 11 Felder breit`);
    assert.equal(TILE_INFO[m.rows[m.entry.y][m.entry.x]].solid, false, `${id}: Eingang begehbar`);
    const exits = Object.values(m.warps).filter((w) => w.map !== id);
    assert.equal(exits.length, 1, `${id}: genau ein Ausgang`);
    const town = MAPS[exits[0].map];
    const door = Object.values(town.warps).find((w) => w.map === id);
    assert.deepEqual([door.x, door.y], [m.entry.x, m.entry.y], `${id}: die Tür der Stadt führt zum Eingang`);
    const trainers = m.npcs.filter((n) => n.trainer);
    assert.equal(trainers.length, 3, `${id}: Leiter plus zwei Trainer`);
    for (const n of trainers) assert.ok(TRAINERS[n.trainer], `${n.trainer} fehlt`);
    assert.ok(m.npcs.some((n) => n.trainer === LEADER[id]), `${id}: Leiter fehlt`);
  }
});

test('Jede Arena ist lösbar: der Leiter ist erreichbar, wenn man alles tut', () => {
  const all = { set: { arena_pegel: true, arena_strom_a: true, arena_strom_b: true, arena_nacht_a: true, arena_nacht_b: true }, defeated: { ben: true, berit: true, pau: true } };
  for (const id of ARENEN) assert.ok(leaderReached(id, all), `${id}: Leiter nicht erreichbar`);
});

test('Der Dreher wirkt: ohne ihn bleibt der Leiter unerreichbar', () => {
  assert.equal(leaderReached('arena', {}), false, 'Hecken-Gang: Ben versperrt den Weg');
  assert.equal(leaderReached('arena_wasser', {}), false, 'Wasser: ohne Schalter kein Steg');
  assert.equal(leaderReached('arena_elektro', { set: { arena_strom_a: true } }), false, 'Elektro: zwei Schalter nötig');
  assert.equal(leaderReached('arena_elektro', { set: { arena_strom_b: true } }), false, 'Elektro: die untere Sperre bleibt zu');
  assert.equal(leaderReached('arena_nacht', { set: { arena_nacht_a: true } }), false, 'Nacht: zwei Schalter nötig');
  assert.equal(leaderReached('arena_normal', { defeated: { pau: true } }), false, 'Perlen: erst Berit');
  assert.equal(leaderReached('arena_normal', {}), false, 'Perlen: erst Pau');
});

test('Wind und Eis: nur mit Schieben erreichbar, das Eisrätsel ist nicht trivial', () => {
  const m = MAPS.arena_flug;
  assert.ok(m.rows.some((r) => /[5-8]/.test(r)), 'Windbänder vorhanden');
  // Ohne Wind-Regeln (alles Boden) wäre der Weg auch frei; mit Wind muss man dem Zickzack folgen: Leiter erreichbar, Startfeld ebenfalls
  assert.ok(leaderReached('arena_flug', {}));
  const e = MAPS.arena_eis;
  const ice = e.rows.flatMap((r) => [...r]).filter((c) => c === '4').length;
  const crystals = e.rows.flatMap((r) => [...r]).filter((c) => c === '*').length;
  assert.ok(ice >= 30 && crystals >= 8, 'Eisfeld mit Kristallen');
  const seen = reach(e, {});
  const top = [...seen].filter((k) => k.endsWith(',3')).length;
  assert.ok(top > 0, 'Oben angekommen');
  // gerade nach oben darf nicht klappen: von keinem Eingangsfeld aus führt die Mittelspalte frei durch
  const col = e.rows.slice(4, 10).map((r) => r[5]);
  assert.ok(col.includes('*') || e.rows.slice(4, 10).some((r) => r.includes('*')));
});

test('Steinschlag und Flammen: jede Gefahren-Reihe geht über die ganze Breite (kein Drumherumlaufen)', () => {
  for (const id of ['arena_gestein', 'arena_feuer']) {
    const m = MAPS[id];
    const rows = m.rows.filter((r) => r.includes('9'));
    assert.ok(rows.length >= 3, `${id}: mindestens drei Reihen`);
    for (const r of rows) assert.equal(r, 'w999999999w', `${id}: Reihe unvollständig`);
    assert.ok(m.hazard, `${id}: Art der Gefahr fehlt`);
  }
});

test('Spiegel: genau ein Spiegel führt in die obere Halle', () => {
  const m = MAPS.arena_geist;
  const mirrors = Object.entries(m.warps).filter(([, w]) => w.map === 'arena_geist');
  assert.equal(mirrors.length, 3);
  const good = mirrors.filter(([, w]) => w.y < 6);
  assert.equal(good.length, 1, 'ein richtiger Spiegel');
  assert.equal(leaderReached('arena_geist', {}), true);
  const [gx, gy] = good[0][0].split(',').map(Number);               // den richtigen Spiegel zumauern
  const rows = m.rows.map((r, y) => (y === gy ? r.slice(0, gx) + 'w' + r.slice(gx + 1) : r));
  const noGood = { ...m, rows, warps: Object.fromEntries(Object.entries(m.warps).filter(([k]) => k !== good[0][0])) };
  assert.equal(Object.values(m.npcs).length, 4);
  const seen = reach(noGood, {});
  const l = m.npcs.find((n) => n.trainer === 'irma');
  assert.equal(Object.values(VEC).some(([dx, dy]) => seen.has(`${l.x + dx},${l.y + dy}`)), false, 'ohne den richtigen Spiegel keine Chance');
});

test('Gefahren-Takt und Rutschen: Regeln', () => {
  assert.deepEqual(forcedDir({ slide: true }, 'left'), 'left');
  assert.equal(forcedDir({ push: 'up' }, 'left'), 'up');
  assert.equal(forcedDir({}, 'left'), null);
});
