// Die Kampf-Rechnung. Reine Funktionen ohne Bildschirm -> leicht zu testen (siehe tests/).
// "rng" ist die Zufallsfunktion; in Tests setzen wir eine feste ein.

import { EFFECT } from '../../data/types/types.js';
import { MONSTERS } from '../../data/monsters/monsters.js';
import { statsOf, typeOf, movesOf, maxHp } from '../monsters/monster.js';

export function typeFactor(moveType, defenderType) {
  return EFFECT[moveType]?.[defenderType] ?? 1;
}

/** Schaden einer Attacke. Gibt { damage, factor, crit } zurück. */
export function calcDamage(attacker, defender, move, rng = Math.random) {
  const atk = statsOf(attacker).atk;
  const def = statsOf(defender).def;
  const base = Math.floor(Math.floor(((2 * attacker.level) / 5 + 2) * move.power * atk / def) / 50) + 2;
  const factor = typeFactor(move.type, typeOf(defender));
  const crit = rng() < 1 / 16;
  const roll = 0.85 + rng() * 0.15;                      // kleine Zufallsschwankung
  const damage = Math.max(1, Math.floor(base * factor * roll * (crit ? 1.5 : 1)));
  return { damage, factor, crit };
}

/** Erfahrung fürs Besiegen. */
export function xpReward(enemy) {
  return Math.max(1, Math.floor((MONSTERS[enemy.species].xpYield * enemy.level) / 7));
}

/** Wahrscheinlichkeit (0 bis 1), dass ein Fangstein klappt: je weniger KP, desto besser. */
export function catchChance(enemy, bonus = 1) {
  const ratio = enemy.hp / maxHp(enemy);
  const rate = MONSTERS[enemy.species].catchRate / 255;
  return Math.min(0.95, Math.max(0.05, (1 - 0.7 * ratio) * rate * 1.5 * bonus));
}

/** Geld fürs Besiegen eines wilden Monsters. */
export function moneyReward(enemy) {
  return enemy.level * 12;
}

/** Flucht klappt immer, wenn man schneller ist, sonst mit 50 %. */
export function fleeSucceeds(player, enemy, rng = Math.random) {
  return statsOf(player).spd >= statsOf(enemy).spd || rng() < 0.5;
}

export function pickEnemyMove(enemy, rng = Math.random) {
  const moves = movesOf(enemy);
  return moves[Math.floor(rng() * moves.length)];
}

/** Wählt aus einer Begegnungs-Tabelle { species, min, max, weight } ein wildes Monster. */
export function pickEncounter(table, rng = Math.random) {
  const total = table.reduce((sum, e) => sum + e.weight, 0);
  let roll = rng() * total;
  const entry = table.find((e) => (roll -= e.weight) < 0) ?? table[table.length - 1];
  const level = entry.min + Math.floor(rng() * (entry.max - entry.min + 1));
  return { species: entry.species, level };
}
