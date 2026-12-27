// Wege-Test: Von den Ankunftsfeldern jeder Karte aus (Spawn, Ziele fremder Türen) muss man alle Türen, Figuren und Schilder erreichen.
// Sperren, die eine Fähigkeit brauchen, zählen als offen (die Fähigkeit wird später im Spiel bekommen). Gruppen unerreichbarer Felder sind erlaubt (Deko).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';

const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Geheime Eingänge (Einträge mit "secret") sind auch Ankünfte. */
function arrivals() {
  const a = {};
  for (const m of Object.values(MAPS)) (a[m.id] ??= []).push(...(m.spawn ? [[m.spawn.x, m.spawn.y]] : []));
  for (const m of Object.values(MAPS)) {
    for (const w of Object.values(m.warps ?? {})) (a[w.map] ??= []).push([w.x, w.y]);
    for (const e of Object.values(m.interact ?? {})) if (e?.secret) (a[e.secret.map] ??= []).push([e.secret.x, e.secret.y]);
  }
  return a;
}

function reachable(m, starts) {
  const h = m.rows.length;
  const w = m.rows[0].length;
  const open = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const t = TILE_INFO[m.rows[y][x]];
    return !!t && (!t.solid || !!t.requires || !!m.gates?.[`${x},${y}`]);
  };
  const seen = new Set();
  const q = starts.filter(([x, y]) => open(x, y));
  q.forEach(([x, y]) => seen.add(`${x},${y}`));
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of D) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && open(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); }
    }
  }
  return seen;
}

const ARR = arrivals();
const OK_FIGUR = new Set(['pflegehaus:4,2']);       // die Schwester hinter der Theke

for (const m of Object.values(MAPS)) {
  test(`Wege in ${m.id}: Türen, Figuren und Einträge sind erreichbar`, () => {
    assert.ok((ARR[m.id] ?? []).length > 0, 'keine Ankunft (weder Spawn noch Tür hierher)');
    const seen = reachable(m, ARR[m.id]);
    const next = (x, y) => seen.has(`${x},${y}`) || D.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`));
    for (const k of Object.keys(m.warps ?? {})) assert.ok(seen.has(k), `Tür ${k} nicht erreichbar`);
    for (const n of m.npcs ?? []) {
      if (OK_FIGUR.has(`${m.id.replace(/_.*/, '')}:${n.x},${n.y}`)) continue;
      if (n.theke && m.interact?.[`${n.x},${n.y + 1}`]) continue;      // Wirt hinter dem Tresen: man spricht über den Tresen
      assert.ok(next(n.x, n.y), `Figur ${n.x},${n.y} ${n.trainer ?? n.look} nicht erreichbar`);
    }
    for (const k of Object.keys(m.interact ?? {})) {
      const [x, y] = k.split(',').map(Number);
      assert.ok(next(x, y), `Eintrag ${k} nicht erreichbar`);
    }
  });
}
