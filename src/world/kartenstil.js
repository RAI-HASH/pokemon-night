// Aussehen jeder Karte passend zur Gegend (Weltbuch). Höhlen und Dungeons: Farben von Fels und Boden, Schmuck am Boden und Wandfackeln.
//   Grenzmark  violettgrau, Spinnennetze und Knochen      Salzküste  nass, blaugrün, Pfützen
//   Zwerge     warmbraun, Erzadern                       Eisöde     eisblau, Raureif und Eiszapfen
//   Bleichmoor grünlich, leuchtende Pilze                Rußberge   rußig rot, glühende Risse
// Auch verlassene Orte (zerstörte Dörfer laut Weltbuch) erkennt dieses Modul: dort ist niemand mehr daheim.

import { PALAESTE } from '../../data/maps/palast.js';
import { weltVon } from '../abenteuer/welt.js';
import { WELT } from '../../data/world/weltbuch.js';

/** Grundfarben des Felses (Reihenfolge wie in draw.js) und des Höhlenbodens. */
const FELS = ['#4a4862', '#5a5876', '#6e6c8e', '#56546e', '#6a6888', '#38364c', '#8a88a8', '#b2b0cc', '#c8c6de', '#34324a', '#3a3850', '#5e5c7a', '#28263a'];
const BODEN = ['#4c4660', '#443e58', '#5e5878', '#3a3450', '#7a7498', '#38324a', '#6a6488'];

const ARTEN = {
  grenzmark: { ton: '#7a6aa0', staerke: 0.15, deko: 'netz' },
  kueste: { ton: '#4a8a96', staerke: 0.42, deko: 'pfuetze' },
  zwerge: { ton: '#a0784a', staerke: 0.48, deko: 'erz' },
  eis: { ton: '#9ac8f0', staerke: 0.5, deko: 'frost', heller: 0.12 },
  moor: { ton: '#5a8a5a', staerke: 0.42, deko: 'pilz' },
  orkland: { ton: '#a04a3a', staerke: 0.45, deko: 'glut' },
  elben: { ton: '#6a9a8a', staerke: 0.35, deko: 'pilz' },
  totenfelder: { ton: '#8a8470', staerke: 0.35, deko: 'netz' },
  gipfel: { ton: '#4a4a6a', staerke: 0.3, deko: 'frost' },
};

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const zuHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Färbt eine Farbe zur Tönung hin, die Helligkeit bleibt ungefähr gleich. */
export function toenen(farbe, ton, staerke, heller = 0) {
  const c = hex(farbe), t = hex(ton);
  const hell = (v) => (v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) || 1;
  const k = hell(c) / hell(t);
  return zuHex(c.map((v, i) => v * (1 - staerke) + t[i] * k * staerke + 255 * heller * (v / 255)));
}

const vorrat = new Map();

const GRANIT = FELS.map((f) => toenen(f, '#8a8a96', 0.45));
const RUSSFELS = FELS.map((f) => toenen(f, '#4a3a34', 0.4));

/** Aussehen einer Höhle: { fels: [13 Farben], boden: [7 Farben], deko } oder null (keine Höhle). */
export function hoehlenStil(map) {
  if (!map?.cave) return null;
  const region = weltVon(map.id)?.region ?? 'grenzmark';
  if (vorrat.has(region)) return vorrat.get(region);
  const a = ARTEN[region] ?? ARTEN.grenzmark;
  const stil = {
    region, deko: a.deko,
    fels: FELS.map((f) => toenen(f, a.ton, a.staerke, a.heller ?? 0)),
    boden: BODEN.map((f) => toenen(f, a.ton, a.staerke, a.heller ?? 0)),
  };
  vorrat.set(region, stil);
  return stil;
}

/** Hängt an dieser Wand eine Fackel? (Nur jede fünfte bis sechste Wand zum Boden hin, fest je Feld.) */
export const fackelHier = (x, y) => ((x * 7 + y * 13) % 11 + 11) % 11 === 0 || ((x * 5 + y * 3) % 13 + 13) % 13 === 0;

/**
 * Alle Wandfackeln einer Karte (Höhle oder Dungeon): Wände, unter denen begehbarer Boden liegt.
 * name(x, y) gibt den Feldnamen. Liefert [[x, y], ...]. Fackeln stehen mindestens 3 Felder auseinander.
 */
const LEUCHTEN = new Set(['laterne', 'steinlaterne', 'sternlaterne', 'rubinlaterne', 'fackel', 'lagerfeuer', 'elbenlampe', 'kohlebecken', 'lichterkette']);

/** Laternen, Feuerschalen, Elbenlampen, Lichterketten: sie schneiden nachts einen Lichtkreis in die Dunkelheit. */
export function lichterFinden(map, name) {
  if (!map?.rows || map.indoor && !map.cave) return [];
  const liste = [];
  map.rows.forEach((row, y) => [...row].forEach((_, x) => { if (LEUCHTEN.has(name(x, y))) liste.push([x, y]); }));
  return liste;
}

export function fackelnFinden(map, name) {
  if (!map?.cave && !map?.dg) return [];
  const wand = map.dg ? 'dgWand' : 'rock';
  const boden = map.dg ? (n) => n?.startsWith('dg') && n !== 'dgWand' && n !== 'dgAbgrund' && n !== 'dgLava' : (n) => n === 'caveFloor';
  const liste = [];
  for (let y = 0; y < map.rows.length - 1; y++) {
    for (let x = 0; x < map.rows[0].length; x++) {
      if (name(x, y) !== wand || !boden(name(x, y + 1)) || !fackelHier(x, y)) continue;
      if (liste.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
      liste.push([x, y]);
    }
  }
  return liste;
}

const WOERTER_VERLASSEN = /verlassen|verbrannt|zerstört|ruinen|ehemalig|aufgegeben|geplündert|versunken|niedergebrannt/i;

/** Ist dieser Ort laut Weltbuch zerstört oder verlassen (nur Kampfkarten, keine Zufluchten)? */
export function istVerlassen(mapId) {
  const w = WELT[mapId];
  return !!w && w.art === 'kampf' && WOERTER_VERLASSEN.test(w.text ?? '');
}

/**
 * Alles, was draw.js über die Karte wissen muss (kommt in world.fx): Höhlenstil, Fackeln, verlassen.
 * name(x, y) gibt den Feldnamen. Gibt auch die Fackel-Liste zurück (für das Licht).
 */
export function kartenFx(map, name) {
  const fackeln = fackelnFinden(map, name);
  const an = new Set(fackeln.map(([x, y]) => `${x},${y}`));
  const v = volkVon(map?.id);
  const region = weltVon(map?.id)?.region;
  return {
    hoehle: hoehlenStil(map), fackeln, fackelAn: (x, y) => an.has(`${x},${y}`), verlassen: istVerlassen(map?.id),
    lichter: lichterFinden(map, name),                              // Laternen und Feuer: Lichtkreise in der Nacht (game.js _licht)
    volk: v,                                                          // wie die Häuser aussehen (draw.js)
    tempel: map?.tempel ?? null,
    mauer: map?.mauer ?? null,                                       // Stil der Stadtmauer (data/maps/stadtmauer.js)
    palastVolk: PALAESTE.find((p) => p.ort === map?.id)?.volk ?? null,   // Palast in dieser Stadt: wie er von außen aussieht (src/world/palastbild.js)                                     // Tempel: welches Volk dort betet (src/world/tempelbild.js)
    schneeDecke: !map?.cave && !map?.indoor && (region === 'zwerge' || region === 'eis' || region === 'gipfel'),
    elbenwald: !map?.cave && !map?.indoor && region === 'elben',
    orkland: !map?.cave && !map?.indoor && region === 'orkland',   // verbrannte Erde, verkohlte Bäume (draw.js)
    fels: map?.cave || map?.indoor ? null                            // draußen: Granit in den Bergen, rußiger Fels im Orkland
      : region === 'zwerge' || region === 'eis' || region === 'gipfel' ? GRANIT : region === 'orkland' ? RUSSFELS : null,
  };
}

const ORK_LAGER = /\bork[- ]?(spählager|lager|vorposten|plünderer|brandschatzer|schiff)|plündererlager|belagerungslager der orks/i;

/**
 * Welches Volk wohnt hier? 'ork' (Zelte aus Fell und Knochen), 'elben' (Holzhäuser mit Laubdach im Düsterwald),
 * 'zwerge' (Steinhäuser mit Schnee in den Bergen) oder null (Menschen: Fachwerk).
 */
export function volkVon(mapId) {
  const w = weltVon(mapId);
  if (!w) return null;
  if (w.region === 'orkland' || ORK_LAGER.test(w.text ?? '')) return 'ork';
  if (w.region === 'elben' || w.volk === 'elben') return 'elben';
  if (w.region === 'zwerge' || w.volk === 'granitbund' || w.volk === 'rote_esse') return 'zwerge';
  return null;
}
