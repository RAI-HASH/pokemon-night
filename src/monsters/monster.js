// Ein Monster im Spiel ist ein kleines Objekt: { species, level, xp, hp }.
// Alles andere (Werte, Attacken, Name) wird aus den Daten in data/monsters/ berechnet.
// So bleibt der Spielstand klein und Änderungen an den Daten wirken sofort.

import { MONSTERS } from '../../data/monsters/monsters.js';
import { MOVES } from '../../data/moves/moves.js';

export const MAX_LEVEL = 100;

const calcStat = (base, level, isHp) =>
  Math.floor((base * 2 * level) / 100) + (isHp ? level + 10 : 5);

/** Gesamte Erfahrung, die man für ein Level braucht. */
export const xpForLevel = (level) => level ** 3;

export function statsOf(m) {
  const b = MONSTERS[m.species].base;
  const l = m.level;
  return { hp: calcStat(b.hp, l, true), atk: calcStat(b.atk, l), def: calcStat(b.def, l), spd: calcStat(b.spd, l) };
}

export const maxHp = (m) => statsOf(m).hp;
export const nameOf = (m) => MONSTERS[m.species].name;
export const typeOf = (m) => MONSTERS[m.species].type;
export const movesOf = (m) => MONSTERS[m.species].moves.map((id) => MOVES[id]);
export const isAlive = (m) => m.hp > 0;

export function createMonster(species, level) {
  const m = { species, level, xp: xpForLevel(level), hp: 0 };
  m.hp = maxHp(m);
  return m;
}

/** Gibt Erfahrung. Liefert zurück, wie viele Level aufgestiegen wurden. */
export function gainXp(m, amount) {
  m.xp += amount;
  const oldMax = maxHp(m);
  let levelsGained = 0;
  while (m.level < MAX_LEVEL && m.xp >= xpForLevel(m.level + 1)) {
    m.level++;
    levelsGained++;
  }
  if (levelsGained) m.hp += maxHp(m) - oldMax;   // neue Lebenspunkte kommen gleich dazu
  return { levelsGained };
}

/** Wie weit ist das Monster zum nächsten Level? (0 bis 1) */
export function xpProgress(m) {
  if (m.level >= MAX_LEVEL) return 1;
  const from = xpForLevel(m.level);
  return Math.min(1, Math.max(0, (m.xp - from) / (xpForLevel(m.level + 1) - from)));
}

export function healAll(party) {
  for (const m of party) m.hp = maxHp(m);
}
