// Logik der Weltkarte (Pausemenü → Karte): welche Orte gibt es, welche sind verbunden, welche kennt der Spieler,
// und wie springt der Cursor mit dem Steuerkreuz von Ort zu Ort. Gezeichnet wird in src/ui/world-map.js.

import { WELTKARTE } from '../../../data/world/weltkarte.js';
import { MAPS } from '../../../data/maps/index.js';

export { WELTKARTE };
export const ORT_IDS = Object.keys(WELTKARTE);

/** Gehört diese Karte zu einem Punkt auf der Weltkarte? (Innenräume zählen nicht.) */
export const istKartenOrt = (id) => Object.prototype.hasOwnProperty.call(WELTKARTE, id);

export const ART = { stadt: 'Stadt', dorf: 'Dorf', route: 'Route', ort: 'Besonderer Ort' };

/** Verbindungen zwischen den Punkten: überall dort, wo eine Tür oder ein Ausgang von einem Ort zum anderen führt. */
function baueKanten() {
  const paare = new Set();
  for (const id of ORT_IDS) {
    for (const w of Object.values(MAPS[id]?.warps ?? {})) {
      if (w.map !== id && istKartenOrt(w.map)) paare.add([id, w.map].sort().join('|'));
    }
  }
  return [...paare].map((p) => p.split('|'));
}
export const KANTEN = baueKanten();

const NACHBARN = new Map(ORT_IDS.map((id) => [id, []]));
for (const [a, b] of KANTEN) { NACHBARN.get(a).push(b); NACHBARN.get(b).push(a); }
export const nachbarn = (id) => NACHBARN.get(id) ?? [];

/** Auf welchem Punkt der Karte steht der Spieler? Innenräume führen über ihre Türen zum nächsten Außenort. */
export function ortVon(mapId) {
  if (istKartenOrt(mapId)) return mapId;
  const gesehen = new Set([mapId]);
  let rand = [mapId];
  while (rand.length) {
    const neu = [];
    for (const id of rand) {
      for (const w of Object.values(MAPS[id]?.warps ?? {})) {
        const ziel = w.map ?? w.secret?.map;
        if (!ziel || gesehen.has(ziel)) continue;
        if (istKartenOrt(ziel)) return ziel;
        gesehen.add(ziel);
        neu.push(ziel);
      }
    }
    rand = neu;
  }
  return null;
}

/** Welche Punkte zeigt die Karte? Besuchte, dazu deren direkte Nachbarn als "?" (so sieht man, wo es weitergeht). */
export function bekannte(visited) {
  const out = new Set();
  for (const id of ORT_IDS) {
    if (!visited[id]) continue;
    out.add(id);
    for (const n of nachbarn(id)) out.add(n);
  }
  return out;
}

export const zaehle = (visited) => ({ besucht: ORT_IDS.filter((id) => visited[id]).length, gesamt: ORT_IDS.length });

const RICHTUNG = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/**
 * Cursor-Sprung: der beste Punkt in Pfeilrichtung (nah dran und möglichst geradeaus).
 * ids = Punkte, die gerade sichtbar sind. Gibt die ID zurück oder null, wenn dort nichts liegt.
 */
export function naechster(von, dir, ids) {
  const [dx, dy] = RICHTUNG[dir];
  const a = WELTKARTE[von];
  let beste = null;
  let besterWert = Infinity;
  for (const id of ids) {
    if (id === von) continue;
    const b = WELTKARTE[id];
    const laengs = (b.x - a.x) * dx + (b.y - a.y) * dy;
    const quer = Math.abs((b.x - a.x) * dy) + Math.abs((b.y - a.y) * dx);
    if (laengs < 0.3) continue;
    const wert = laengs + quer * 2 + (quer > laengs * 1.8 ? 100 : 0);   // außerhalb des Kegels nur zur Not
    if (wert < besterWert) { besterWert = wert; beste = id; }
  }
  return beste;
}

/**
 * Ortsname-Banner beim Betreten: nur für Orte der Weltkarte (nicht für Häuser) und nicht erneut,
 * wenn man aus einem Haus zurück auf denselben Ort kommt. Gibt { id, neu } oder null zurück.
 */
export function bannerFuer(mapId, vorherBesucht, letzterOrt) {
  if (!istKartenOrt(mapId) || mapId === letzterOrt) return null;
  return { id: mapId, neu: !vorherBesucht };
}
