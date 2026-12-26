// Die Kampf-Rechnung. Reine Funktionen ohne Bildschirm -> leicht zu testen (siehe tests/).
// "rng" ist die Zufallsfunktion; in Tests setzen wir eine feste ein.

import { EFFECT } from '../../data/types/types.js';
import { statsOf, typeOf, movesOf, maxHp, speciesOf } from '../monsters/monster.js';
import { TYPE_STATUS, IMMUNE } from '../../data/moves/status.js';
import { weatherFactor } from '../systems/zeit/zeit.js';
import { abilityOf } from '../monsters/ability.js';
import { CONTACT } from '../../data/monsters/faehigkeiten.js';

export function typeFactor(moveType, defenderType) {
  return EFFECT[moveType]?.[defenderType] ?? 1;
}

/** Schaden einer Attacke. Gibt { damage, factor, crit } zurück. */
export function calcDamage(attacker, defender, move, rng = Math.random, weather = 'klar') {
  const atk = statsOf(attacker).atk * (attacker.status === 'brand' ? 0.5 : 1);   // Verbrennung schwächt Angriffe
  const def = statsOf(defender).def;
  const base = Math.floor(Math.floor(((2 * attacker.level) / 5 + 2) * move.power * atk / def) / 50) + 2;
  const factor = typeFactor(move.type, typeOf(defender));
  const crit = rng() < 1 / 16;
  const roll = 0.85 + rng() * 0.15;                      // kleine Zufallsschwankung
  const damage = Math.max(1, Math.floor(base * factor * roll * (crit ? 1.5 : 1) * weatherFactor(weather, move.type) * abilityFactor(attacker, defender, move)));
  return { damage, factor, crit };
}

/** Fähigkeiten, die den Schaden ändern: Notkraft (Angreifer), Dickfell und Frostpanzer (Verteidiger). */
export function abilityFactor(attacker, defender, move) {
  let f = 1;
  if (abilityOf(attacker).id === 'notkraft' && attacker.hp < maxHp(attacker) / 3) f *= 1.3;
  const d = abilityOf(defender).id;
  if (d === 'dickfell') f *= 0.85;
  if (d === 'frostpanzer' && move.type === 'feuer') f *= 0.7;
  return f;
}

/** Erfahrung fürs Besiegen. */
export function xpReward(enemy) {
  return Math.max(1, Math.floor((speciesOf(enemy).xpYield * enemy.level) / 5));
}

/** Wahrscheinlichkeit (0 bis 1), dass ein Fangstein klappt: je weniger KP, desto besser. */
export function catchChance(enemy, bonus = 1) {
  const ratio = enemy.hp / maxHp(enemy);
  const rate = speciesOf(enemy).catchRate / 255;
  return Math.min(0.95, Math.max(0.05, (1 - 0.7 * ratio) * rate * 1.5 * bonus));
}

/** Geld fürs Besiegen eines wilden Monsters (wilde Kämpfe sind beliebig oft machbar, darum weniger als bei Trainern). */
export function moneyReward(enemy) {
  return enemy.level * 10;
}

/** Flucht klappt immer, wenn man schneller ist, sonst mit 50 %. */
export function fleeSucceeds(player, enemy, rng = Math.random) {
  return statsOf(player).spd >= statsOf(enemy).spd || rng() < 0.5;
}

export function pickEnemyMove(enemy, rng = Math.random, target = null) {
  let moves = movesOf(enemy);
  if (target) {                                                // sinnlose Status-Attacken meiden
    const useful = moves.filter((mv) => {
      if (mv.effect?.status) return !target.status && !isImmune(target, mv.effect.status);
      if (mv.effect?.heal) return enemy.hp < maxHp(enemy) * 0.6;
      return true;
    });
    if (useful.length) moves = useful;
  }
  return moves[Math.floor(rng() * moves.length)];
}

/** Wählt aus einer Begegnungs-Tabelle { species, min, max, weight } ein wildes Monster. */
export function pickEncounter(table, rng = Math.random, phase = 'tag') {
  table = table.filter((e) => !e.when || [e.when].flat().includes(phase));     // when: 'nacht' = nur zu dieser Tageszeit
  const total = table.reduce((sum, e) => sum + e.weight, 0);
  let roll = rng() * total;
  const entry = table.find((e) => (roll -= e.weight) < 0) ?? table[table.length - 1];
  const level = entry.min + Math.floor(rng() * (entry.max - entry.min + 1));
  return { species: entry.species, level };
}

// ---------------- Zustände ----------------

/** Schnelligkeit im Kampf: Lähmung halbiert sie. */
export function effSpeed(m) {
  return statsOf(m).spd * (m.status === 'laehmung' ? 0.5 : 1) * (abilityOf(m).id === 'windlauf' ? 1.15 : 1);
}

/** Ist das Monster gegen den Zustand geschützt (durch Typ oder Fähigkeit)? */
export function isImmune(m, kind) {
  const a = abilityOf(m).id;
  if (a === 'spukschleier' && kind === 'schlaf') return true;
  if (a === 'frostpanzer' && kind === 'brand') return true;
  return IMMUNE[kind].includes(typeOf(m));
}

/** Berührungs-Fähigkeit des Verteidigers: Zustand für den Angreifer oder null. */
export function contactStatus(attacker, defender, move, rng = Math.random) {
  const kind = CONTACT[abilityOf(defender).id];
  if (!kind || !(move.power > 0) || attacker.status || attacker.hp <= 0) return null;
  if (isImmune(attacker, kind)) return null;
  return rng() < 0.3 ? kind : null;
}

/** Chance (0 bis 1), dass eine Attacke ihren Zustand auslöst. */
export function statusChance(move) {
  if (!TYPE_STATUS[move.type]) return 0;
  return move.power >= 100 ? 0.3 : move.power >= 80 ? 0.2 : 0.1;
}

/** Löst die Attacke einen Zustand beim Verteidiger aus? Gibt die Zustands-ID oder null zurück. */
export function rollStatus(move, defender, rng = Math.random) {
  const kind = TYPE_STATUS[move.type];
  if (!kind || defender.status || defender.hp <= 0) return null;
  if (isImmune(defender, kind)) return null;
  return rng() < statusChance(move) ? kind : null;
}

/** Wirkt eine Status-Attacke auf den Verteidiger? Gibt null (ja) oder den Grund zurück: 'schon' | 'immun'. */
export function statusBlock(move, defender) {
  const kind = move.effect?.status;
  if (!kind) return null;
  if (defender.status) return 'schon';
  if (isImmune(defender, kind)) return 'immun';
  return null;
}

/** Setzt einen Zustand (Schlaf dauert 1 bis 3 Runden). */
export function applyStatus(m, kind, rng = Math.random) {
  m.status = kind;
  m.sleep = kind === 'schlaf' ? 1 + Math.floor(rng() * 3) : 0;
}

export function clearStatus(m) {
  m.status = null;
  m.sleep = 0;
}

/** Schaden am Rundenende: Gift 1/8, Verbrennung 1/16 der Max-KP. */
export function statusDamage(m) {
  if (m.status === 'gift') return Math.max(1, Math.floor(maxHp(m) / 8));
  if (m.status === 'brand') return Math.max(1, Math.floor(maxHp(m) / 16));
  return 0;
}

/**
 * Darf das Monster in dieser Runde angreifen? Zählt dabei den Schlaf herunter.
 * Gibt 'ok' | 'wakes' (wacht auf und greift an) | 'sleeps' | 'paralyzed' zurück.
 */
export function actCheck(m, rng = Math.random) {
  if (m.status === 'schlaf') {
    m.sleep = (m.sleep ?? 1) - 1;
    if (m.sleep > 0) return 'sleeps';
    clearStatus(m);
    return 'wakes';
  }
  if (m.status === 'laehmung' && rng() < 0.25) return 'paralyzed';
  return 'ok';
}
