// Fusion: zwei Monster werden dauerhaft zu einem neuen, einzigartigen Wesen.
//
// Regeln:
//  - Stufe 0 = normales Monster. Aus zwei Monstern entsteht ein Monster der Stufe
//    (höchste Stufe der beiden) + 1. Stufe 3 ist die Endstufe und kann nicht mehr fusioniert werden.
//  - Dieselben zwei Eltern ergeben immer dasselbe Kind (fester "Seed"), verschiedene Eltern
//    fast sicher ein anderes Aussehen: Teile von beiden Eltern, gemischte Farben, gedrehter Farbton.
//  - Die Eltern verschwinden aus dem Team, das Kind kommt an die Stelle des ersten.

import { LOOKS } from '../../monsters/registry.js';
import { MOVES } from '../../../data/moves/moves.js';
import { mix, shiftHue } from '../../monsters/color.js';
import {
  speciesOf, fusionLevel, xpForLevel, maxHp, movesOf, lookOf, ensureMoves, MAX_MOVES,
} from '../../monsters/monster.js';

export const MAX_FUSION = 3;
const ROLES = ['head', 'body', 'legs', 'tail', 'ears', 'crest'];

export const canFuse = (m) => fusionLevel(m) < MAX_FUSION;

// ---------- Zufall mit festem Seed ----------
function hashString(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function rng(seed) {                                   // kleiner, wiederholbarer Zufallsgenerator
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Name ----------
export function fusedName(a, b) {
  const first = a.slice(0, Math.ceil(a.length / 2));
  const second = b.slice(Math.floor(b.length / 2)).toLowerCase();
  let name = first + second;
  if (name.length > 10) name = first.slice(0, 5) + second.slice(-5);
  return name;
}

// ---------- Aussehen ----------
/** Macht aus einem Aussehen ein eigenständiges: alle Farben als Hex, jedes Teil mit Rolle. */
function flatten(look) {
  return {
    eye: look.colors.eye,
    body: look.colors.body,
    glow: look.colors.glow,                    // Leuchtfarbe der Augen, Randlicht, Kontrast und Oberfläche
    rim: look.colors.rim,                      // wandern mit, damit auch Fusionen aus Raubtier-Teilen
    punch: look.punch ?? 1,                    // dunkel und leuchtend aussehen
    tex: look.tex,
    parts: look.parts.map((p) => (p.col === undefined ? { ...p } : { ...p, col: look.colors[p.col] ?? p.col })),
  };
}

export function mixLooks(lookA, lookB, seed, level) {
  const A = flatten(lookA);
  const B = flatten(lookB);
  const rand = rng(seed);

  // Pro Rolle entscheidet der Zufall, welches Elternteil sie liefert; Kopf und Körper kommen von
  // verschiedenen Eltern, damit man immer beide erkennt.
  const source = {};
  for (const role of ROLES) source[role] = rand() < 0.5 ? A : B;
  source.body = source.head === A ? B : A;

  const avgBody = mix(A.body, B.body, 0.5);
  const hue = Math.round((rand() * 70 - 35) * 100) / 100;             // jedes Kind bekommt eine eigene Farbnote
  const shade = (rand() - 0.5) * 0.12;                  // leichte Helligkeits-Note: auch bei blassen Farben bleibt jedes Kind einzigartig
  const lighten = (c) => mix(c, shade > 0 ? '#ffffff' : '#000000', Math.abs(shade));
  const tint = (c) => (c === undefined || c === '#ffffff' ? c : lighten(shiftHue(mix(c, avgBody, 0.28), hue)));

  const parts = [];
  for (const role of ROLES) {
    for (const p of source[role].parts) {
      if (p.r !== role) continue;
      const q = p.col === undefined ? { ...p } : { ...p, col: tint(p.col) };
      parts.push(q);
    }
  }
  const head = source.head;
  const accent = shiftHue(mix('#ffd23c', avgBody, 0.2), hue);

  // Je höher die Stufe, desto mehr Schmuck: Stirn-Juwel ab Stufe 2, Schulter-Zacken in der Endstufe.
  if (level >= 2) {
    parts.push({ r: 'crest', t: 'e', layer: 8, col: accent, c: [20, 12, 1.8, 2.2] });
  }
  if (level >= 3) {
    parts.push({ r: 'body', t: 'p', layer: 2, col: accent, pts: [[8, 26], [3, 20], [11, 24]] });
    parts.push({ r: 'body', t: 'p', layer: 2, col: accent, pts: [[32, 26], [37, 20], [29, 24]] });
  }
  const glow = head.glow ?? (source.body.glow);
  const rim = head.rim ?? source.body.rim;
  const colors = { eye: shiftHue(head.eye, hue), body: tint(avgBody) };
  if (glow) colors.glow = shiftHue(glow, hue);
  if (rim) colors.rim = shiftHue(rim, hue);
  const out = { colors, parts };
  if (Math.max(A.punch, B.punch) > 1) out.punch = Math.max(A.punch, B.punch);
  if (head.tex) out.tex = head.tex;
  return out;
}

// ---------- Werte, Attacken ----------
function mixBase(a, b, level) {
  const bonus = 1 + 0.1 * level;                        // jede Stufe macht stärker
  const out = {};
  for (const k of ['hp', 'atk', 'def', 'spd']) out[k] = Math.round(((a[k] + b[k]) / 2) * bonus);
  return out;
}

/** Die stärksten Attacken beider Eltern (höchstens 4). */
function mixMoves(ma, mb) {
  const ids = [...new Set([...ma, ...mb])];
  return ids.sort((x, y) => MOVES[y].power - MOVES[x].power).slice(0, MAX_MOVES);
}

/** Lernliste des Kindes: alles, was ein Elternteil lernt (jeweils beim früheren Level). */
function mixLearnsets(la = [], lb = []) {
  const first = new Map();
  for (const [lv, id] of [...la, ...lb]) first.set(id, Math.min(first.get(id) ?? 999, lv));
  return [...first.entries()].map(([id, lv]) => [lv, id]).sort((x, y) => x[0] - y[0]);
}

// ---------- Fusion ----------
/** Liefert das neue Monster (verändert die Eltern nicht). */
export function fuse(a, b) {
  if (!canFuse(a) || !canFuse(b)) throw new Error('Endstufe kann nicht fusioniert werden');
  const sa = speciesOf(a);
  const sb = speciesOf(b);
  const level = Math.max(fusionLevel(a), fusionLevel(b)) + 1;
  const monsterLevel = Math.max(1, Math.floor((a.level + b.level) / 2));
  const seed = hashString(`${sa.name}+${sb.name}+${level}`);

  const custom = {
    name: fusedName(sa.name, sb.name),
    type: sa.type,
    base: mixBase(sa.base, sb.base, level),
    learnset: mixLearnsets(sa.learnset, sb.learnset),
    xpYield: Math.round(((sa.xpYield + sb.xpYield) / 2) * (1 + 0.2 * level)),
    catchRate: Math.min(sa.catchRate, sb.catchRate),
    fusion: { level, parents: [sa.name, sb.name] },
    look: mixLooks(resolveLook(a), resolveLook(b), seed, level),
  };
  const moves = mixMoves(ensureMoves(a).moves, ensureMoves(b).moves);
  const child = { species: 'fusion', custom, level: monsterLevel, xp: xpForLevel(monsterLevel), hp: 0, moves, pp: [] };
  child.hp = maxHp(child);
  child.pp = movesOf(child).map((m) => m.pp);
  return child;
}

/** Aussehen eines Monsters im Format von looks.js (auch für schon fusionierte). */
function resolveLook(m) {
  const l = lookOf(m);
  return typeof l === 'string' ? LOOKS[l] : toLookFormat(l);
}

// Ein fusioniertes Aussehen hat schon Hex-Farben; für flatten() brauchen wir das alte Format.
function toLookFormat(l) {
  const colors = { eye: l.colors.eye, body: l.colors.body };
  if (l.colors.glow) colors.glow = l.colors.glow;
  if (l.colors.rim) colors.rim = l.colors.rim;
  const out = { colors, parts: l.parts };
  if (l.punch) out.punch = l.punch;
  if (l.tex) out.tex = l.tex;
  return out;
}

/** Fusioniert zwei Monster im Team (Plätze i und j). Eltern raus, Kind an die Stelle des ersten. */
export function fuseInParty(party, i, j) {
  if (i === j) throw new Error('Zwei verschiedene Monster wählen');
  const child = fuse(party[i], party[j]);
  const first = Math.min(i, j);
  const second = Math.max(i, j);
  party.splice(second, 1);
  party[first] = child;
  return child;
}
