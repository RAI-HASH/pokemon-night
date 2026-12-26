// Entwicklungen: Ab einem bestimmten Level wird aus einem Monster die nächste Stufe.
// Die Daten stehen bei der Ziel-Art: evolvesFrom: { id: 'zunderfux', level: 24 } (arten-kreatur.js).
// Reine Funktionen ohne Bildschirm, damit man sie testen kann. Die Szene dazu: ui/evolution-scene.js.

import { MONSTERS } from './registry.js';
import { MOVES } from '../../data/moves/moves.js';
import { maxHp, ensureMoves, MAX_MOVES } from './monster.js';

/** In welche Art könnte sich dieses Monster jetzt entwickeln? (id oder null) Fusionen entwickeln sich nicht. */
export function evolutionFor(m) {
  if (m.custom || m.hp == null) return null;
  if (m.evoDeclined === m.level) return null;               // du hast B gedrückt: erst beim nächsten Level wieder
  const sp = MONSTERS[m.species];
  for (const id of sp?.evolvesTo ?? []) {
    const need = MONSTERS[id]?.evolvesFrom?.level;
    if (need != null && m.level >= need) return id;
  }
  return null;
}

/** Passt dieser Stein zu diesem Monster? Gibt die Ziel-Art zurück (id) oder null. Fusionen entwickeln sich nicht. */
export function stoneTarget(m, stoneId) {
  if (m.custom || m.hp == null) return null;
  return (MONSTERS[m.species]?.evolvesTo ?? []).find((id) => MONSTERS[id]?.evolvesFrom?.stone === stoneId) ?? null;
}

/** Alle Monster im Team, die sich jetzt entwickeln können: [{ mon, to }]. */
export function pendingEvolutions(party) {
  return party.map((mon) => ({ mon, to: evolutionFor(mon) })).filter((e) => e.to);
}

/**
 * Führt die Entwicklung durch: neue Art, KP-Zuwachs bleibt erhalten, freie Attacken-Plätze
 * werden mit Attacken der neuen Art gefüllt (die höchsten Level zuerst). Gibt die neuen Attacken zurück.
 */
export function evolve(m, toId) {
  const oldMax = maxHp(m);
  ensureMoves(m);
  m.species = toId;
  m.evoDeclined = null;
  m.hp = Math.min(maxHp(m), m.hp + Math.max(0, maxHp(m) - oldMax));    // neue Lebenspunkte kommen gleich dazu
  const learned = [];
  const candidates = (MONSTERS[toId].learnset ?? []).filter(([lv]) => lv <= m.level).sort((a, b) => b[0] - a[0]);
  for (const [, id] of candidates) {
    if (m.moves.length >= MAX_MOVES) break;
    if (m.moves.includes(id) || !MOVES[id]) continue;
    m.moves.push(id);
    m.pp?.push(MOVES[id].pp);
    learned.push(id);
  }
  return learned;
}

/** B gedrückt: nicht entwickeln, aber beim nächsten Level wieder anbieten. */
export function declineEvolution(m) {
  m.evoDeclined = m.level;
}
