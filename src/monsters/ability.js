// Welche Fähigkeit hat ein Monster? (Daten: data/monsters/faehigkeiten.js)

import { ABILITIES, ABILITY_BY_TYPE } from '../../data/monsters/faehigkeiten.js';
import { speciesOf } from './monster.js';

const sum = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Die Fähigkeits-ID einer Art (feste Wahl nach Typ, oder die eigene der Art). */
export function abilityIdOf(sp) {
  if (sp.ability) return sp.ability;
  const list = ABILITY_BY_TYPE[sp.type] ?? ABILITY_BY_TYPE.normal;
  return list[sum(sp.name ?? '') % list.length];
}

/** Die Fähigkeit eines Monsters: { id, name, text }. */
export function abilityOf(m) {
  const id = abilityIdOf(speciesOf(m));
  return { id, ...ABILITIES[id] };
}
