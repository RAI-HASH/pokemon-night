// Ein Monster im Spiel ist ein kleines Objekt: { species, level, xp, hp, moves, pp }.
// moves = die aktiven Attacken (IDs, höchstens 4), pp = übrige Einsätze je Attacke.
// Alles andere (Werte, Attacken, Name) wird aus den Daten in data/monsters/ berechnet.
// So bleibt der Spielstand klein und Änderungen an den Daten wirken sofort.
//
// Ausnahme Fusion: Ein verschmolzenes Monster hat keine Art in monsters.js. Es trägt seine
// Art-Daten selbst mit sich ("custom": Name, Typ, Werte, Attacken, Aussehen, Fusions-Stufe).

import { MONSTERS } from './registry.js';
import { MOVES } from '../../data/moves/moves.js';

export const MAX_LEVEL = 100;

// Anlagen: Jedes Monster hat eigene, feste Zusatzwerte (0 bis ANLAGE_MAX) für KP, Angriff, Abwehr und Tempo.
// Dadurch sind zwei Monster derselben Art auf demselben Level nicht gleich stark. Sie entstehen beim Erschaffen
// zufällig und bleiben für immer (auch nach Entwicklung). Ohne Anlagen (sehr alter Spielstand) zählen sie als 0.
export const ANLAGE_MAX = 15;
export const STAT_KEYS = ['hp', 'atk', 'def', 'spd'];
export const STAT_NAMES = { hp: 'KP', atk: 'Angriff', def: 'Abwehr', spd: 'Tempo' };

const calcStat = (base, level, isHp, anlage = 0) =>
  Math.floor(((base + anlage) * 2 * level) / 100) + (isHp ? level + 10 : 5);

/** Würfelt neue Anlagen. */
export const zufallsAnlagen = (rng = Math.random) => Object.fromEntries(STAT_KEYS.map((k) => [k, Math.floor(rng() * (ANLAGE_MAX + 1))]));

/** Ältere Monster ohne Anlagen bekommen welche (einmalig, danach im Spielstand). */
export function ensureAnlagen(m, rng = Math.random) {
  if (!m.anlagen) m.anlagen = zufallsAnlagen(rng);
  return m;
}

/** Gesamte Erfahrung, die man für ein Level braucht. */
export const xpForLevel = (level) => level ** 3;

/** Die Art-Daten eines Monsters: eigene (Fusion) oder aus monsters.js. */
export const speciesOf = (m) => m.custom ?? MONSTERS[m.species];

/** Fusions-Stufe: 0 = normales Monster, 1 und 2 = fusioniert, 3 = Endstufe. */
export const fusionLevel = (m) => m.custom?.fusion?.level ?? 0;

/** Was drawMonster zum Zeichnen braucht: eigenes Aussehen (Fusion) oder die Art-ID. */
export const lookOf = (m) => m.custom?.look ?? m.species;

export function statsOf(m) {
  const b = speciesOf(m).base;
  const l = m.level;
  const a = m.anlagen ?? {};
  return { hp: calcStat(b.hp, l, true, a.hp), atk: calcStat(b.atk, l, false, a.atk), def: calcStat(b.def, l, false, a.def), spd: calcStat(b.spd, l, false, a.spd) };
}

export const maxHp = (m) => statsOf(m).hp;
export const nameOf = (m) => speciesOf(m).name;
export const typeOf = (m) => speciesOf(m).type;
export const MAX_MOVES = 4;

/** Welche Attacken kann ein Monster dieser Art auf dem Level? (die letzten 4 der Lernliste) */
export function movesForLevel(learnset, level) {
  const ids = [];
  for (const [lv, id] of learnset) if (lv <= level && !ids.includes(id)) ids.push(id);
  return ids.slice(-MAX_MOVES);
}

/** Ältere Spielstände haben noch keine eigene Attacken-Liste: hier wird sie nachgetragen. */
export function ensureMoves(m) {
  if (!Array.isArray(m.moves)) m.moves = movesForLevel(speciesOf(m).learnset ?? [], m.level);
  return m;
}

export const movesOf = (m) => ensureMoves(m).moves.map((id) => MOVES[id]);

/** Attacken, die beim Aufstieg von Level "from" auf "to" neu dazukommen (und noch nicht bekannt sind). */
export function newMovesBetween(m, from, to) {
  const known = ensureMoves(m).moves;
  const out = [];
  for (const [lv, id] of speciesOf(m).learnset ?? []) {
    if (lv > from && lv <= to && !known.includes(id) && !out.includes(id)) out.push(id);
  }
  return out;
}
export const isAlive = (m) => m.hp > 0;

export function createMonster(species, level, { anlagen = zufallsAnlagen() } = {}) {
  const m = { species, level, xp: xpForLevel(level), hp: 0, moves: null, pp: [], anlagen };
  ensureMoves(m);
  m.hp = maxHp(m);
  m.pp = movesOf(m).map((mv) => mv.pp);
  return m;
}

/** Ältere Spielstände haben noch keine PP: hier werden sie nachgetragen. */
export function ensurePP(m) {
  const moves = movesOf(m);
  if (!Array.isArray(m.pp) || m.pp.length !== moves.length) m.pp = moves.map((mv) => mv.pp);
  return m;
}

export const hasPP = (m) => ensurePP(m).pp.some((p) => p > 0);

/** Heilt um höchstens "amount" KP. Gibt zurück, wie viel wirklich geheilt wurde. */
export function healBy(m, amount) {
  const before = m.hp;
  m.hp = Math.min(maxHp(m), m.hp + amount);
  return m.hp - before;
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

/** Volle Heilung: alle KP und alle PP (Attacken sind wieder aufgeladen). */
export function healAll(party) {
  for (const m of party) {
    m.hp = maxHp(m);
    m.pp = movesOf(m).map((mv) => mv.pp);
    m.status = null;                              // auch alle Zustände sind weg
    m.sleep = 0;
  }
}
