// Die Welt nach dem Weltbuch: neue Namen, sichere Orte und Weltstufe jeder Karte.
// Daten: data/world/weltbuch.js. Gilt nur im Abenteuer (Spielmodus ohne Monster, data/spielmodus.js).

import { WELT, REGIONEN } from '../../data/world/weltbuch.js';

/** Eintrag einer Außenkarte (oder undefined für Häuser, Dungeons, Arenen). */
export const weltVon = (id) => WELT[id];

/** Sicher heißt: Zuflucht oder Außenposten. Dort gibt es keine Gegner. */
export const istSicher = (id) => {
  const w = WELT[id];
  return !!w && w.art !== 'kampf';
};

/** Kampfkarte aus dem Weltbuch (Wildnis, Ruinen, Lager, Höhlen). */
export const istKampf = (id) => WELT[id]?.art === 'kampf';

/** Name der Region, z. B. „Grenzmark“. */
export const regionName = (id) => REGIONEN[WELT[id]?.region] ?? '';

/** Weltstufe 1..12 einer Karte; nachts eine mehr. Für Karten ohne Eintrag: ersatz. */
export function weltstufe(id, nacht = false, ersatz = 1) {
  const ws = WELT[id]?.ws ?? ersatz;
  return Math.min(12, ws + (nacht ? 1 : 0));
}

/** Wörter aus dem alten Monster-Spiel, die es in der dunklen Welt nicht mehr gibt (Weltbuch Kapitel 13). */
export const WORTE = [
  [/Pflegeh(a|ä)us/g, (_, a) => (a === 'a' ? 'Heilerhaus' : 'Heilerhäus')],
  [/Arena-Orden/g, 'Hüterstrophen'],
  [/\bOrden\b/g, 'Strophen'],
  [/\bTrainern\b/g, 'Kriegern'],
  [/\bTrainer\b/g, 'Krieger'],
  [/\bSiegel\b/g, 'Strophe'],
  [/Fangsteine?/g, 'Fackeln'],
];

/** Langen Schildtext in Zeilen bis 90 Zeichen teilen, erst an Sätzen, dann an Kommas (Textboxen bleiben lesbar). */
export function zeilen(text, max = 90) {
  const out = [];
  for (const satz of text.replace(/\.$/, '').split('. ')) {
    let z = '';
    for (const t of satz.split(', ')) {
      const neu = z ? `${z}, ${t}` : t;
      if (neu.length + 1 > max && z) { out.push(`${z},`); z = t; } else z = neu;
    }
    out.push(`${z}.`);
  }
  return out;
}

/**
 * Benennt die Karten im Spiel um (Banner, Reisekarte, Häuser „Haus in …“) und setzt dunkle Schilder an die Ortseingänge.
 * Ein Schild, dessen erste Zeile der alte Ortsname ist, wird zu [neuer Name, was dort lauert].
 * Gibt die Liste [alt, neu] zurück (für Tests).
 */
export function benenneUm(maps) {
  const paare = [];
  for (const [id, w] of Object.entries(WELT)) {
    const m = maps[id];
    if (!m || !m.name || m.name === w.name) continue;
    paare.push([m.name, w.name]);
  }
  paare.sort((a, b) => b[0].length - a[0].length);                  // „Moosgrotte, Tiefe“ vor „Moosgrotte“
  const ersetze = (t) => {
    if (typeof t !== 'string') return t;
    for (const [alt, neu] of paare) if (t.includes(alt)) t = t.split(alt).join(neu);
    for (const [alt, neu] of WORTE) t = t.replace(alt, neu);
    return t;
  };
  const alteNamen = new Map(paare.map(([a, n]) => [a, n]));
  for (const m of Object.values(maps)) {
    const w = WELT[m.id];
    if (w) m.name = w.name;
    else if (m.name) m.name = ersetze(m.name);
    for (const [k, v] of Object.entries(m.interact ?? {})) {
      if (!Array.isArray(v) || typeof v[0] !== 'string' || v[0].startsWith('Ein Buch:')) continue;   // Bücher bleiben, bis die Bibliotheken neu geschrieben sind
      const neu = alteNamen.get(v[0]);
      const ziel = [...alteNamen.values()].includes(v[0]) ? v[0] : neu;
      const eintrag = ziel && Object.values(WELT).find((x) => x.name === ziel);
      m.interact[k] = eintrag ? [eintrag.name, ...zeilen(eintrag.text), ...v.slice(2).map(ersetze)] : v.map(ersetze);
    }
    for (const n of m.npcs ?? []) if (Array.isArray(n.text)) n.text = n.text.map(ersetze);
  }
  return paare;
}
