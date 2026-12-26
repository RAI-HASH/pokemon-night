// Kampfturm (Endgame): Eine Serie aus 5 Kämpfen gegen Turm-Kämpfer mit zufälligen Teams.
// Die Stärke richtet sich nach deinem besten Monster. Zwischen den Kämpfen wird nicht geheilt.
// Reine Funktionen ohne Bildschirm (testbar). Der Ablauf im Spiel steckt in core/game.js (_tower…).

import { MONSTERS } from '../../monsters/registry.js';

export const TOWER_ROUNDS = 5;
export const TOWER_CHAMPION_FLAG = 'aeon';       // erst nach dem Sieg über den Champion

const FRAUEN = ['Mika', 'Yara', 'Selma', 'Runa', 'Ida', 'Lenka'];
const MAENNER = ['Torben', 'Knut', 'Ole', 'Jasper', 'Bjarne', 'Finn'];

/** Level der Gegner in einer Runde (1 bis 5): etwas unter deinem besten Monster, steigt je Runde. */
export function towerLevel(party, round) {
  const best = Math.max(5, ...party.map((m) => m.level ?? 0));
  return Math.max(5, Math.min(100, best - 4 + round * 2));
}

/** Arten, die auf diesem Level schon (oder noch) vorkommen dürfen: keine Endstufe auf niedrigem Level. */
export function towerPool(level) {
  return Object.entries(MONSTERS)
    .filter(([, sp]) => !sp.evolvesFrom || level >= sp.evolvesFrom.level)
    .filter(([, sp]) => !sp.evolvesTo?.some((id) => level >= (MONSTERS[id]?.evolvesFrom?.level ?? 999)))   // wer sich schon entwickeln müsste, ist nicht dabei
    .map(([id]) => id);
}

/** Team einer Runde: 3 Monster (ab Runde 4: 4), alle verschiedenen Arten. */
export function towerTeam(level, round, rng = Math.random) {
  const pool = towerPool(level);
  const n = round >= 4 ? 4 : 3;
  const team = [];
  while (team.length < n && pool.length) {
    const species = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    team.push({ species, level: level + (team.length === n - 1 ? 1 : 0) });         // das letzte ist etwas stärker
  }
  return team;
}

export function towerTrainer(round, level, rng = Math.random) {
  const frau = rng() < 0.5;
  const list = frau ? FRAUEN : MAENNER;
  const name = `${frau ? 'Turmkämpferin' : 'Turmkämpfer'} ${list[Math.floor(rng() * list.length)]}`;
  return { name, team: towerTeam(level, round, rng), reward: 150 + level * 10 + round * 50 };
}

/** Belohnung für eine ganze Serie. */
export function towerPrize(level) {
  return { money: 1500 + level * 30, items: { hyperheiler: 2, kraftelixier: 3 } };
}

export function ensureTower(flags) {
  flags.tower ??= { best: 0, wins: 0 };
  return flags.tower;
}
