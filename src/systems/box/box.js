// Die Box: Lager für alle Monster, die nicht ins Team (6 Plätze) passen.
// Reine Funktionen ohne Bildschirm -> leicht zu testen (siehe tests/box.test.js).

import { isAlive } from '../../monsters/monster.js';

export const MAX_PARTY = 6;

/** Darf das Monster an Platz i aus dem Team in die Box? { ok, reason } */
export function canDeposit(party, i) {
  if (!party[i]) return { ok: false, reason: 'Hier ist kein Monster.' };
  if (party.length <= 1) return { ok: false, reason: 'Das ist dein letztes Monster!' };
  const othersAlive = party.some((m, j) => j !== i && isAlive(m));
  if (!othersAlive) return { ok: false, reason: 'Ein fittes Monster muss bleiben!' };
  return { ok: true };
}

/** Darf das Monster an Platz i aus der Box ins Team? */
export function canWithdraw(party, box, i) {
  if (!box[i]) return { ok: false, reason: 'Hier ist kein Monster.' };
  if (party.length >= MAX_PARTY) return { ok: false, reason: 'Team voll! Erst eins einlagern.' };
  return { ok: true };
}

/** Team -> Box. Gibt das verschobene Monster zurück (oder null, wenn es nicht erlaubt ist). */
export function deposit(party, box, i) {
  if (!canDeposit(party, i).ok) return null;
  const [m] = party.splice(i, 1);
  box.push(m);
  return m;
}

/** Box -> Team. */
export function withdraw(party, box, i) {
  if (!canWithdraw(party, box, i).ok) return null;
  const [m] = box.splice(i, 1);
  party.push(m);
  return m;
}

/** Tauscht ein Team-Monster mit einem Box-Monster (geht auch bei vollem Team). */
export function swap(party, box, partyIndex, boxIndex) {
  if (!party[partyIndex] || !box[boxIndex]) return false;
  const rest = party.filter((_, j) => j !== partyIndex);
  if (!isAlive(box[boxIndex]) && !rest.some(isAlive)) return false;   // sonst gäbe es kein kampffähiges Monster
  const a = party[partyIndex];
  party[partyIndex] = box[boxIndex];
  box[boxIndex] = a;
  return true;
}
