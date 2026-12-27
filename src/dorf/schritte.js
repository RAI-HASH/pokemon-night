// Erste Schritte: welches Ziel gerade dran ist, und ob es geschafft wurde (Daten: data/dorf/schritte.js).
import { ERSTE_SCHRITTE } from '../../data/dorf/schritte.js';

/** Das Ziel, das gerade dran ist (oder null, wenn alle geschafft sind). */
export function naechsterSchritt(dorf) {
  const fertig = dorf.schritte ?? [];
  return ERSTE_SCHRITTE.find((s) => !fertig.includes(s.id)) ?? null;
}

/** Welche Ziele sind (der Reihe nach) geschafft? Merkt sie sich und gibt sie zurück (für die Belohnung), sonst []. */
export function schrittPruefen(dorf) {
  const geschafft = [];
  for (let s = naechsterSchritt(dorf); s && s.pruefe(dorf); s = naechsterSchritt(dorf)) {
    (dorf.schritte ??= []).push(s.id);
    geschafft.push(s);
  }
  return geschafft;
}
