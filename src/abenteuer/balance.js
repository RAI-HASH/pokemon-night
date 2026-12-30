// Rechnung zur Balance (Weltbuch, Kapitel 10c). Zahlen: data/abenteuer/balance.js. Ohne Zeichnen (tests/balance.test.js).

import { WS_LEBEN, WS_SCHADEN, FAMILIEN, ELITE, BOSS_TREFFER, FAEHIGKEIT_DECKEL } from '../../data/abenteuer/balance.js';
import { WELT } from '../../data/world/weltbuch.js';

const ws1 = (ws) => Math.max(1, Math.min(12, Math.round(ws || 1)));

/** Leben eines normalen Gegners der Art auf dieser Weltstufe (mindestens 1). */
export function gegnerLeben(art, ws, elite = false) {
  const f = FAMILIEN[art]?.leben ?? 1;
  return Math.max(1, Math.round(WS_LEBEN[ws1(ws)] * f * (elite ? ELITE.leben : 1)));
}

/** Schaden eines Gegners an dir (halbe Herzen). Bosse treffen ein halbes Herz härter. */
export function gegnerSchaden(art, ws, { elite = false, boss = false } = {}) {
  const f = FAMILIEN[art]?.schaden ?? 1;
  return Math.max(1, Math.round(WS_SCHADEN[ws1(ws)] * f) + (elite ? ELITE.schaden : 0) + (boss ? 1 : 0));
}

/** Leben eines Bosses: etwa 50 Treffer mit dem Schaden, der zur Weltstufe passt (ein Drittel eines normalen Gegners). */
export function bossLeben(ws, treffer = BOSS_TREFFER) {
  return Math.round((WS_LEBEN[ws1(ws)] / 3) * treffer);
}

/** Akt 0 (Prolog) bis 10 (Endspiel): gesetzt durch die Geschichte (flags.akt) oder aus der stärksten besuchten Gegend. */
export function aktVon(flags) {
  let ws = 1;                                                            // nur alte Spielstände (ohne neue Geschichte): die stärkste besuchte Gegend zählt auch
  const alt = !Number.isFinite(flags?.akt) && !flags?.set?.prolog_nacht;
  if (alt) for (const id of Object.keys(flags?.visited ?? {})) if (WELT[id]?.ws > ws) ws = WELT[id].ws;
  return Math.max(0, Math.min(10, Math.max(Number.isFinite(flags?.akt) ? flags.akt : 0, ws - 1)));
}

/** Bis zu welcher Stufe Schmied und Zauberer jetzt lehren. */
export const faehigkeitDeckel = (flags) => FAEHIGKEIT_DECKEL[aktVon(flags)];
