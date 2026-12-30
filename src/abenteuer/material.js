// Wer welches Material fallen lässt (Weltbuch, Kapitel 10b). Daten: data/abenteuer/material.js. Ohne Zeichnen.

import { MATERIALIEN, FAMILIEN_MATERIAL, GEBIET_MATERIAL, BEUTE_CHANCEN } from '../../data/abenteuer/material.js';
import { WELT } from '../../data/world/weltbuch.js';

/** Region einer Karte (grenzmark, kueste, …) oder null. */
export const regionVon = (mapId) => WELT[mapId]?.region ?? null;

/** Gebietsmaterial einer Karte. */
export const gebietMaterial = (mapId) => GEBIET_MATERIAL[regionVon(mapId)] ?? null;

/** Ist das ein Material aus dem Abenteuer? */
export const istMaterial = (id) => !!MATERIALIEN[id];

/**
 * Was ein besiegter Gegner fallen lässt: Liste von Material-Ids (oft leer).
 * Normal: 35 % ein Familienmaterial. Elite: zwei Familienmaterialien und 25 % ein Gebietsmaterial.
 * Keine Dreierserie: dasselbe Material nie dreimal hintereinander, wenn die Familie mehrere hat (merk = { letzte: [] }).
 */
export function materialWurf(art, { elite = false, mapId = null, zufall = Math.random, merk = null } = {}) {
  const fam = FAMILIEN_MATERIAL[art] ?? [];
  const out = [];
  const nimm = () => {
    if (!fam.length) return;
    let id = fam[Math.floor(zufall() * fam.length)];
    const l = merk?.letzte ?? [];
    if (fam.length > 1 && l.length >= 2 && l[l.length - 1] === id && l[l.length - 2] === id) id = fam.find((x) => x !== id);
    if (merk) { merk.letzte = [...l, id].slice(-2); }
    out.push(id);
  };
  if (elite) { nimm(); nimm(); } else if (zufall() < BEUTE_CHANCEN.familie) nimm();
  const gebiet = gebietMaterial(mapId);
  if (elite && gebiet && zufall() < BEUTE_CHANCEN.eliteGebiet) out.push(gebiet);
  return out;
}

/** Sternsplitter-Schutz: Punkte zählen (normal 1, Elite 5). true = jetzt gibt es einen Splitter. */
export function splitterPech(flags, elite = false) {
  flags.pech = (flags.pech ?? 0) + (elite ? BEUTE_CHANCEN.splitterElite : 1);
  if (flags.pech < BEUTE_CHANCEN.splitterGrenze) return false;
  flags.pech = 0;
  return true;
}
