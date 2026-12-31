// Tageszeit, Wetter, Beeren und versteckte Fundstücke der Karten. Wird in index.js auf die Karten angewendet.

import { hash01 } from '../../src/systems/zeit/zeit.js';
import { TILE_INFO } from './tiles.js';

// Klima: bestimmt, wie oft es regnet, nebelt oder schneit (Tabellen: src/systems/zeit/zeit.js). Ohne Eintrag: 'mild'.
export const CLIMATE_OF = {
  salzbucht: 'nass', floszroute: 'nass', nebelmoor: 'nass', route5: 'nass',
  felsheim: 'sandig', route4: 'sandig', route3: 'sandig',
  aschendorf: 'aschig', route6: 'aschig',
  frostpfad: 'kalt', frostzinne: 'kalt', frostheiligtum: 'kalt', nachtgipfel: 'kalt',
};

// Monster, die nur nachts auftauchen (zusätzlich zur normalen Tabelle der Karte).
export const NIGHT_ENCOUNTERS = {
  fluesterwald: [{ species: 'nebuli', min: 4, max: 6, weight: 20 }],
  route2: [{ species: 'nachtfang', min: 9, max: 11, weight: 14 }, { species: 'nebuli', min: 8, max: 10, weight: 10 }],
  route3: [{ species: 'nachtfang', min: 18, max: 21, weight: 14 }, { species: 'schemi', min: 17, max: 20, weight: 10 }],
  route5: [{ species: 'nachtfang', min: 33, max: 36, weight: 12 }, { species: 'laternix', min: 33, max: 36, weight: 10 }],
  route6: [{ species: 'nachtfang', min: 40, max: 43, weight: 12 }, { species: 'schattenfalke', min: 40, max: 43, weight: 8 }],
  nebelmoor: [{ species: 'sternenwisch', min: 35, max: 38, weight: 10 }],
};

// Beerenbüsche: Feld "2" an diesen Stellen (x, y). Sie stehen frei auf Gras neben den Wegen.
export const BERRY_BUSHES = {
  fluesterwald: [[15, 7], [10, 3]],
  kristallstadt: [[21, 12]],
  route2: [[5, 6]],
  salzbucht: [[4, 9]],
  voltburg: [[10, 14]],
  route3: [[4, 6], [23, 6]],
  felsheim: [[24, 10]],
  route4: [[12, 13], [3, 17]],
  windkamm: [[17, 18]],
  route5: [[20, 6]],
  route6: [[15, 6], [5, 16]],
  aschendorf: [[6, 7]],
  aeternum: [[27, 3]],
};

// Versteckte Fundstücke: unsichtbar im Boden, ein Glitzern verrät sie in der Nähe. Mit A davor stehen = aufheben.
// Die Stelle wird aus dem Kartennamen berechnet (immer dieselbe, auf freiem Boden abseits von Türen, Figuren und Büschen).
// Hinten angehängt: Edelsteine, alte Baupläne (plan_) und Möbel (moebel_) fürs Heimatdorf (data/dorf/schaetze.js).
// Nur hinten anhängen, sonst rutschen die schon gefundenen Stücke auf andere Felder.
export const HIDDEN_ITEMS = {
  startdorf: [['heiltrank', 1]],
  fluesterwald: [['heiltrank', 1], ['edel_topas', 2], ['edel_smaragd', 2]],
  kristallhoehle: [['kraftelixier', 1], ['edel_amethyst', 2]],
  kristallstadt: [['heiltrank', 2]],
  route2: [['edel_topas', 3], ['heiltrank', 1], ['plan_edelbrunnen', 1]],
  salzbucht: [['kraftelixier', 1], ['moebel_schatztruhe', 1]],
  voltburg: [['kraftelixier', 1], ['plan_rubinlaterne', 1]],
  floszroute: [['edel_rubin', 1]],
  route3: [['kraftelixier', 2], ['heiltrank', 1], ['moebel_schatzkarte', 1]],
  felsheim: [['edel_rubin', 2], ['edel_topas', 3]],
  bergwerk: [['kraftelixier', 1], ['edel_rubin', 2]],
  route4: [['kraftelixier', 2], ['heiltrank', 1], ['edel_saphir', 2]],
  windkamm: [['edel_rubin', 2]],
  route5: [['lebenssaft', 1], ['kraftelixier', 1], ['plan_zauberturm', 1]],
  nebelmoor: [['lebenssaft', 1]],
  route6: [['lebenssaft', 1], ['edel_rubin', 2]],
  aschendorf: [['kraftelixier', 2], ['moebel_drachenei', 1]],
  perlinsel: [['edel_saphir', 1], ['lebenssaft', 1], ['edel_saphir', 2]],
  frostpfad: [['kraftelixier', 3]],
  frostzinne: [['edel_saphir', 1], ['moebel_eiskristall', 1]],
  frostheiligtum: [['edel_amethyst', 1], ['kraftelixier', 1]],
  aeternum: [['lebenssaft', 2], ['edel_saphir', 1], ['edel_sternsplitter', 1]],
  nachtgipfel: [['edel_saphir', 2], ['edel_sternsplitter', 1]],
  // Wildnis-Wege (werden erst später gebaut, siehe mitFunden)
  moosweg: [['heiltrank', 2], ['heiltrank', 1]],
  klippenpfad: [['kraftelixier', 1], ['edel_rubin', 1]],
  geroellsteig: [['edel_rubin', 1], ['kraftelixier', 1]],
  schilfpfad: [['edel_saphir', 1], ['lebenssaft', 1]],
  glutsteig: [['heiltrank', 2], ['edel_saphir', 1]],
  eiswindweg: [['heiltrank', 1], ['edel_amethyst', 1]],
  sternenpfad: [['edel_saphir', 2], ['lebenssaft', 2]],
};
// Freier Boden: begehbar, ohne Fähigkeit, ohne Rutsch-, Wind- oder Schadensfeld, kein Weg (Wege sind zu offensichtlich)
const isGround = (c) => {
  const t = TILE_INFO[c];
  return !!t && !t.solid && !t.requires && !t.slide && !t.push && !t.hazard && !t.wind && t.name !== 'path' && c !== ',';
};

function spotsFor(m, n) {
  const key = (x, y) => `${x},${y}`;
  const busy = new Set([...Object.keys(m.warps ?? {}), ...Object.keys(m.interact ?? {}), ...(m.npcs ?? []).map((o) => key(o.x, o.y))]);
  if (m.spawn) busy.add(key(m.spawn.x, m.spawn.y));
  for (const e of (m.events ?? []).filter((v) => v.area.w * v.area.h <= 80)) for (let y = e.area.y; y < e.area.y + e.area.h; y++) for (let x = e.area.x; x < e.area.x + e.area.w; x++) busy.add(key(x, y));
  const free = (x, y) => isGround(m.rows[y]?.[x]);
  const cand = [];
  for (let y = 1; y < m.rows.length - 1; y++) for (let x = 1; x < m.rows[0].length - 1; x++) {
    if (!free(x, y) || busy.has(key(x, y))) continue;
    let near = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (busy.has(key(x + dx, y + dy))) near = true;
    const open = [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([dx, dy]) => free(x + dx, y + dy) || ',,'.includes(m.rows[y + dy]?.[x + dx])).length;
    if (!near && open >= 3) cand.push([x, y]);
  }
  cand.sort((a, b) => hash01(m.id, a[0] * 97 + a[1]) - hash01(m.id, b[0] * 97 + b[1]));
  const out = [];
  for (const c of cand) if (out.every((o) => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) > 6)) out.push(c);
  return out.slice(0, n);
}

/** Nur die versteckten Fundstücke (für Karten, die erst nach withUmwelt entstehen, z. B. Wildnis-Wege). */
export function mitFunden(m) {
  if (!HIDDEN_ITEMS[m.id] || m.hidden) return m;
  const found = spotsFor(m, HIDDEN_ITEMS[m.id].length);
  if (!found.length) return m;
  return { ...m, hidden: Object.fromEntries(found.map(([x, y], i) => [`${x},${y}`, { item: HIDDEN_ITEMS[m.id][i][0], n: HIDDEN_ITEMS[m.id][i][1], id: `fund_${m.id}_${i}` }])) };
}

/** Wendet Klima, Nacht-Monster und Beerenbüsche auf eine Karte an (gibt eine neue Karte zurück). */
export function withUmwelt(m) {
  const bushes = BERRY_BUSHES[m.id] ?? [];
  const rows = bushes.length
    ? m.rows.map((row, y) => bushes.reduce((r, [bx, by]) => (by === y ? r.slice(0, bx) + '2' + r.slice(bx + 1) : r), row))
    : m.rows;
  const night = NIGHT_ENCOUNTERS[m.id];
  const found = HIDDEN_ITEMS[m.id] ? spotsFor({ ...m, rows }, HIDDEN_ITEMS[m.id].length) : [];
  const hidden = Object.fromEntries(found.map(([x, y], i) => [`${x},${y}`, { item: HIDDEN_ITEMS[m.id][i][0], n: HIDDEN_ITEMS[m.id][i][1], id: `fund_${m.id}_${i}` }]));
  return {
    ...m,
    rows,
    ...(found.length ? { hidden } : {}),
    ...(CLIMATE_OF[m.id] ? { climate: CLIMATE_OF[m.id] } : {}),
    ...(night && m.encounters ? { encounters: [...m.encounters, ...night.map((e) => ({ ...e, when: 'nacht' }))] } : {}),
  };
}
