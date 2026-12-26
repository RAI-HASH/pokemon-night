// Das Monsterdex: welche Arten hast du gesehen, welche gefangen? Reine Funktionen, gut testbar.
//
// Gespeichert wird in flags.dex = { seen: { glimmo: true }, caught: { glimmo: true } }.
// "Gefangen" zählt auch alles, was du im Team oder in der Box hast (Start-Monster, Geschenke, Fusionen).

import { MONSTERS } from '../../monsters/registry.js';
import { DEX } from '../../../data/monsters/dex.js';

/** Alle Dex-Plätze in fester Reihenfolge: [{ no: 1, id: 'glimmo' }, ...]. */
export function dexList() {
  return Object.keys(MONSTERS).filter((id) => DEX[id]).map((id, i) => ({ no: i + 1, id }));
}

export function ensureDex(flags) {
  flags.dex ??= {};
  flags.dex.seen ??= {};
  flags.dex.caught ??= {};
  return flags.dex;
}

export function markSeen(flags, monster) {
  const id = monster?.species;
  if (id && DEX[id]) ensureDex(flags).seen[id] = true;
}

export function markCaught(flags, monster) {
  const id = monster?.species;
  if (!id || !DEX[id]) return;
  const dex = ensureDex(flags);
  dex.seen[id] = true;
  dex.caught[id] = true;
}

/** Trägt alles aus Team und Box ein (auch für alte Spielstände). */
export function syncDex(flags, monsters) {
  ensureDex(flags);
  for (const m of monsters) markCaught(flags, m);
}

/** { seen, caught, total } */
export function dexCounts(flags) {
  const dex = ensureDex(flags);
  const ids = dexList().map((e) => e.id);
  return { seen: ids.filter((id) => dex.seen[id]).length, caught: ids.filter((id) => dex.caught[id]).length, total: ids.length };
}

/** 'caught' | 'seen' | 'unknown' */
export function stateOf(flags, id) {
  const dex = ensureDex(flags);
  return dex.caught[id] ? 'caught' : dex.seen[id] ? 'seen' : 'unknown';
}
