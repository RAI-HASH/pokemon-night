// Wettbewerb (Kristallstadt): Dein Monster tritt in einer Kategorie gegen drei Gegner an. Die Kategorie wechselt jeden Tag.
// Reine Funktionen (testbar). Der Ablauf im Spiel steckt in core/game.js (_contest…), die Auswahl in ui/pick-monster.js.

import { statsOf, movesOf, nameOf, speciesOf, createMonster } from '../../monsters/monster.js';
import { towerPool } from '../kampfturm/kampfturm.js';
import { hash01 } from '../zeit/zeit.js';

export const CATEGORIES = [
  { id: 'staerke', name: 'Stärke', text: 'Wer hat den kräftigsten Angriff?' },
  { id: 'tempo', name: 'Tempo', text: 'Wer ist am schnellsten?' },
  { id: 'zaehigkeit', name: 'Zähigkeit', text: 'Wer steckt am meisten weg?' },
  { id: 'vielfalt', name: 'Vielfalt', text: 'Wer beherrscht die buntesten Attacken?' },
  { id: 'anmut', name: 'Anmut', text: 'Wer macht die beste Figur?' },
];

export const PRIZES = [
  { rank: 1, money: (lv) => 800 + lv * 12, item: ['kraftelixier', 2] },
  { rank: 2, money: (lv) => 400 + lv * 6, item: ['heiltrank', 2] },
  { rank: 3, money: (lv) => 150 + lv * 3, item: null },
  { rank: 4, money: () => 0, item: ['heilbeere', 1] },       // Trostpreis
];

/** Tages-Nummer aus einem Zeitpunkt (ms): wechselt um Mitternacht (Ortszeit). */
export function dayNumber(nowMs) {
  const d = new Date(nowMs);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

export const categoryOfDay = (day) => CATEGORIES[((day % CATEGORIES.length) + CATEGORIES.length) % CATEGORIES.length];

/** Punkte eines Monsters in einer Kategorie. */
export function score(m, catId) {
  const st = statsOf(m);
  switch (catId) {
    case 'staerke': return st.atk * 2 + m.level;
    case 'tempo': return st.spd * 2 + m.level;
    case 'zaehigkeit': return st.hp + st.def * 2;
    case 'vielfalt': return new Set(movesOf(m).map((mv) => mv.type)).size * 60 + movesOf(m).length * 20 + m.level;
    case 'anmut': return Math.round(hash01(speciesOf(m).name ?? '?', 5) * 60) + m.level * 3 + Math.round((m.hp / statsOf(m).hp) * 40);
    default: return 0;
  }
}

/** Drei Gegner: Monster etwa auf deinem Level (±3), jeweils verschiedene Arten. */
export function rivals(level, rng = Math.random) {
  const pool = towerPool(level);
  const out = [];
  while (out.length < 3 && pool.length) {
    const species = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    out.push(createMonster(species, Math.max(2, Math.min(100, level + Math.floor(rng() * 7) - 3))));
  }
  return out;
}

/** Wettbewerb: gibt die Rangliste (nach Punkten) und deinen Platz (1 bis 4) zurück. */
export function runContest(mon, catId, rng = Math.random) {
  const field = [{ name: nameOf(mon), score: score(mon, catId), you: true }, ...rivals(mon.level, rng).map((r) => ({ name: nameOf(r), score: score(r, catId), you: false }))];
  field.sort((a, b) => b.score - a.score || (b.you ? 1 : 0) - (a.you ? 1 : 0));    // bei Gleichstand gewinnt der Spieler
  const rank = field.findIndex((f) => f.you) + 1;
  return { field, rank };
}

export function prizeFor(rank, level) {
  const p = PRIZES[rank - 1];
  return { money: p.money(level), item: p.item };
}

export function ensureContest(flags) {
  flags.contest ??= { day: -1, wins: 0, best: 4 };
  return flags.contest;
}

/** Heute schon teilgenommen? */
export const playedToday = (flags, nowMs) => ensureContest(flags).day === dayNumber(nowMs);
