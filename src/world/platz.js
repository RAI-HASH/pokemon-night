// Freie Plätze für Figuren und Zierde: begehbare, offene Felder, die nichts blockieren (reine Funktionen, testbar).

import { TILE_INFO } from '../../data/maps/tiles.js';
import { hash01 } from '../systems/zeit/zeit.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Sind alle acht Felder rund um (x, y) begehbar? Dann zerschneidet eine Figur auf (x, y) keinen Weg. */
export function ringOffen(offen, x, y) {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!offen(x + dx, y + dy)) return false;
  return true;
}

/**
 * Freie Felder einer Karte. belegt = Menge "x,y", die schon vergeben ist.
 * Ein Feld ist frei, wenn man dort stehen darf, alle vier Nachbarn begehbar sind (keine Engstelle),
 * es nicht neben einer Tür liegt und kein Eintrag/keine Figur dort ist.
 * opts.wegOk: auch auf Wegen (',') stehen? Standard nein. opts.begegnungOk: auch auf Höhlenboden und hohem Gras.
 */
export function freiePlaetze(map, belegt = new Set(), { wegOk = false, rand = 0, begegnungOk = false } = {}) {
  const w = map.rows[0].length;
  const h = map.rows.length;
  const info = (x, y) => TILE_INFO[map.rows[y]?.[x]];
  const offen = (x, y) => { const t = info(x, y); return !!t && !t.solid && !t.requires; };
  const nearWarp = (x, y) => [[0, 0], ...D4, [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([dx, dy]) => map.warps?.[`${x + dx},${y + dy}`]);
  const out = [];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const t = info(x, y);
      if (!offen(x, y) || t.encounter && !begegnungOk || t.hazard || t.push || t.slide || t.berry) continue;
      if (!wegOk && map.rows[y][x] === ',') continue;
      const key = `${x},${y}`;
      if (belegt.has(key) || map.interact?.[key] || map.hidden?.[key] || map.gates?.[key] || map.plates?.[key]) continue;
      if (!ringOffen(offen, x, y)) continue;                     // 3x3 ringsum frei: so kann eine Figur nie einen Weg versperren
      if (nearWarp(x, y)) continue;
      out.push([x, y]);
    }
  }
  // gemischte, aber feste Reihenfolge
  return out
    .map(([x, y]) => ({ x, y, k: hash01(`${map.id}p${rand}`, x * 131 + y) }))
    .sort((a, b) => a.k - b.k)
    .map(({ x, y }) => [x, y]);
}

/** Wählt n Plätze, die voneinander mindestens "abstand" Felder entfernt sind. */
export function verteile(plaetze, n, abstand = 3) {
  const gewaehlt = [];
  for (const [x, y] of plaetze) {
    if (gewaehlt.length >= n) break;
    if (gewaehlt.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) >= abstand)) gewaehlt.push([x, y]);
  }
  return gewaehlt;
}

/**
 * Alle Felder, die man von start aus zu Fuß erreicht (Menge "x,y"). Feste Kacheln und die Felder in sperre
 * (Leute, Treppen, Türen) betritt man nicht.
 */
export function erreichbareFelder(rows, start, sperre = new Set()) {
  const offen = (x, y) => { const t = TILE_INFO[rows[y]?.[x]]; return !!t && !t.solid && !sperre.has(`${x},${y}`); };
  const seen = new Set([start.join(',')]);
  const q = [start];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of D4) {
      const k = `${x + dx},${y + dy}`;
      if (!seen.has(k) && offen(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); }
    }
  }
  return seen;
}

/** Kann man (x, y) mit A erreichen: steht man auf einem erreichbaren Nachbarfeld? */
export const mitAErreichbar = (felder, x, y) => D4.some(([dx, dy]) => felder.has(`${x + dx},${y + dy}`));
