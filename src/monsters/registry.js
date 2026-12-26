// Zentrale Liste aller Monster-Arten und Aussehen: von Hand gemachte (data/monsters/monsters.js, looks.js)
// plus die aus den Linien erzeugten (Proportionen: data/monsters/proportions.js) (data/monsters/lines.js). Alles im Spiel liest nur von hier.

import { MONSTERS as HAND } from '../../data/monsters/monsters.js';
import { LOOKS as HAND_LOOKS } from '../../data/monsters/looks.js';
import { ARTEN_NATUR } from '../../data/monsters/arten-natur.js';
import { ARTEN_KREATUR } from '../../data/monsters/arten-kreatur.js';
import { ARTEN_TIERE } from '../../data/monsters/arten-tiere.js';
import { ARTEN_EISNACHT } from '../../data/monsters/arten-eisnacht.js';
import { looksEisNacht } from '../../data/monsters/looks-eisnacht.js';
import { LOOKS_STARTER } from '../../data/monsters/looks-starter.js';
import { ARTEN_STARTER } from '../../data/monsters/arten-starter.js';
import { ARTEN_STEIN } from '../../data/monsters/arten-stein.js';
import { looksStein } from '../../data/monsters/looks-stein.js';
import { ARTEN_REIFE } from '../../data/monsters/arten-reife.js';
import { looksReife } from '../../data/monsters/looks-reife.js';
import { LOOKS_NATUR } from '../../data/monsters/looks-natur.js';
import { LOOKS_KREATUR } from '../../data/monsters/looks-kreatur.js';
import { LINES } from '../../data/monsters/lines.js';
import { PROPORTIONS } from '../../data/monsters/proportions.js';
import { applyProportions } from './proportions.js';
import { buildLines } from './generator/species.js';
import { STATUS_LEARN } from '../../data/monsters/status-attacken.js';
import { TEST_ENTWICKLUNG } from '../../data/monsters/test-entwicklung.js';

const generated = buildLines(LINES);

const merged = { ...HAND, ...ARTEN_NATUR, ...ARTEN_KREATUR, ...ARTEN_TIERE, ...ARTEN_EISNACHT, ...ARTEN_STARTER, ...ARTEN_STEIN, ...ARTEN_REIFE, ...generated.monsters };

/** Trägt bei jeder Vorstufe ein, wohin sie sich entwickelt (evolvesTo), aus den evolvesFrom-Angaben der Entwicklungen. */
function linkEvolutions(all) {
  const out = Object.fromEntries(Object.entries(all).map(([id, sp]) => [id, { ...sp, evolvesTo: [...(sp.evolvesTo ?? [])] }]));
  for (const [id, sp] of Object.entries(out)) {
    const from = sp.evolvesFrom?.id;
    if (from && out[from] && !out[from].evolvesTo.includes(id)) out[from].evolvesTo.push(id);
  }
  return out;
}

/**
 * Test-Schalter (data/monsters/test-entwicklung.js): Entwicklungs-Stufen vereinheitlichen. Die eigentliche Stufe
 * bleibt als evolvesFrom.eigentlich erhalten. Steinentwicklungen (ohne level) bleiben, wie sie sind.
 */
export function stufenVereinheitlichen(all, { an, ersteStufe, zweiteStufe }) {
  if (!an) return all;
  const out = {};
  for (const [id, sp] of Object.entries(all)) {
    const ev = sp.evolvesFrom;
    if (!ev || ev.level == null) { out[id] = sp; continue; }
    const zweite = !!all[ev.id]?.evolvesFrom;           // Vorstufe ist selbst schon eine Entwicklung
    out[id] = { ...sp, evolvesFrom: { ...ev, level: zweite ? zweiteStufe : ersteStufe, eigentlich: ev.level } };
  }
  return out;
}

export const MONSTERS = stufenVereinheitlichen(linkEvolutions(merged), TEST_ENTWICKLUNG);
for (const [id, [lv, mv]] of Object.entries(STATUS_LEARN)) {            // Status-Attacke in die Lernliste einsortieren
  const sp = MONSTERS[id];
  if (sp) sp.learnset = [...sp.learnset, [lv, mv]].sort((a, b) => a[0] - b[0]);
}
const slim = (looks) => Object.fromEntries(Object.entries(looks).map(([id, look]) =>
  [id, PROPORTIONS[id] === false ? look : applyProportions(look, PROPORTIONS[id])]));

const soft = (looks) => Object.fromEntries(Object.entries(looks).map(([id, l]) => [id, { ...l, soft: true }]));
const BASE_LOOKS = { ...soft(slim({ ...HAND_LOOKS })), ...slim({ ...LOOKS_NATUR }), ...soft(LOOKS_KREATUR), ...generated.looks };
export const LOOKS = { ...BASE_LOOKS, ...LOOKS_STARTER, ...looksStein(BASE_LOOKS), ...looksReife(BASE_LOOKS), ...looksEisNacht(BASE_LOOKS) };
export const SPECS = generated.specs;       // Beschreibungen der erzeugten Monster (für Tests und Galerien)
