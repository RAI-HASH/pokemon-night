// Team-Reihenfolge ändern (reine Funktion, testbar). Das erste lebende Monster kämpft zuerst.

/** Tauscht zwei Monster im Team. Gibt true zurück, wenn getauscht wurde. */
export function swapParty(party, i, j) {
  if (i === j || i < 0 || j < 0 || i >= party.length || j >= party.length) return false;
  [party[i], party[j]] = [party[j], party[i]];
  return true;
}
