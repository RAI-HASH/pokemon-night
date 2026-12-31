// Der Einrichter: möbliert die kleinen, fast leeren Wohnhäuser (8x8) nach dem Volk ihres Ortes (Daten: data/maps/einrichtung.js).
// Bewohner, Ankunftsfeld, Ausgang und alles mit A bleiben frei. Danach wird geprüft, ob man jeden Bewohner
// und den Ausgang noch erreicht; wenn nicht, bleibt das Haus, wie es war.

import { VORLAGEN, STOFFE, MOEBEL_TEXTE } from '../../data/maps/einrichtung.js';
import { TILE_INFO } from '../../data/maps/tiles.js';
import { volkVon } from './kartenstil.js';
import { hash01 } from '../systems/zeit/zeit.js';
import { erreichbareFelder, mitAErreichbar } from './platz.js';

const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Ist das Haus fast leer (höchstens zwei Möbel)? */
const fastLeer = (m) => m.rows.slice(1, -1).join('').replace(/[w_X]/g, '').length <= 2;

/** Kommt man vom Start zu allen Zielen (oder direkt daneben)? Bewohner stehen im Weg. */
function erreichbar(rows, start, ziele, leute) {
  const offen = (x, y) => !leute.has(`${x},${y}`) && TILE_INFO[rows[y]?.[x]] && !TILE_INFO[rows[y][x]].solid;
  const seen = new Set([start.join(',')]);
  const q = [start];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of D4) {
      const k = `${x + dx},${y + dy}`;
      if (seen.has(k) || !offen(x + dx, y + dy)) continue;
      seen.add(k); q.push([x + dx, y + dy]);
    }
  }
  return ziele.every(([x, y]) => seen.has(`${x},${y}`) || D4.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)));
}

/** Richtet ein Haus ein. ankunft = [x, y], wo man von draußen ankommt. Gibt die neue Karte zurück (oder die alte). */
export function richteEin(map, ankunft) {
  if (!map?.indoor || map.cave || map.rows.length !== 8 || map.rows[0].length !== 8 || !fastLeer(map)) return map;
  const ort = Object.values(map.warps ?? {})[0]?.map;
  const volk = volkVon(ort) ?? 'mensch';
  const z = (n) => hash01(`einrichten:${map.id}`, n);
  const vorlagen = VORLAGEN[volk] ?? VORLAGEN.mensch;
  const nr = Number(/(\d+)$/.exec(map.id)?.[1] ?? 0);              // Nummer des Hauses im Ort: Nachbarhäuser sehen verschieden aus
  const stoffe = STOFFE[volk] ?? STOFFE.mensch;
  const vorlage = vorlagen[(nr + Math.floor(z(1) * vorlagen.length)) % vorlagen.length];
  const [tapete, boden] = stoffe[(nr + Math.floor(z(2) * stoffe.length)) % stoffe.length];

  const frei = new Set();                                            // hier darf nichts hin
  for (const n of map.npcs ?? []) frei.add(`${n.x},${n.y}`);
  for (const k of [...Object.keys(map.interact ?? {}), ...Object.keys(map.warps ?? {})]) frei.add(k);
  if (ankunft) frei.add(ankunft.join(','));
  const rows = vorlage.map((row, y) => [...row].map((c, x) => {
    const alt = map.rows[y][x];
    if (alt === 'X' || c === 'X') return alt;                       // Ausgang bleibt, wo er war
    if (frei.has(`${x},${y}`)) return alt === 'w' ? 'w' : '_';
    return c;
  }).join(''));
  const ziele = [...(map.npcs ?? []).map((n) => [n.x, n.y]), ...Object.keys(map.warps ?? {}).map((k) => k.split(',').map(Number))];
  const start = ankunft ?? ziele[ziele.length - 1];
  if (!start || !erreichbar(rows, start, ziele, new Set((map.npcs ?? []).map((n) => `${n.x},${n.y}`)))) return map;

  const interact = { ...map.interact };
  const felder = erreichbareFelder(rows, start, new Set([...(map.npcs ?? []).map((n) => `${n.x},${n.y}`), ...Object.keys(map.warps ?? {})]));
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    const t = MOEBEL_TEXTE[c];
    if (t && mitAErreichbar(felder, x, y) && !interact[`${x},${y}`]) interact[`${x},${y}`] = [t[(x + y) % t.length]];
  }));
  return { ...map, rows, interact, innen: { tapete, boden } };
}

/** Richtet alle kleinen Wohnhäuser ein. Gibt die Zahl der eingerichteten Häuser zurück. */
export function richteAlleEin(MAPS) {
  const ankunft = {};
  for (const m of Object.values(MAPS)) {
    if (m.indoor) continue;
    for (const w of Object.values(m.warps ?? {})) ankunft[w.map] ??= [w.x, w.y];
  }
  let n = 0;
  for (const id of Object.keys(MAPS)) {
    const neu = richteEin(MAPS[id], ankunft[id]);
    if (neu !== MAPS[id]) { MAPS[id] = neu; n++; }
  }
  return n;
}
