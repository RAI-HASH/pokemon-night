// Haus von innen (reine Logik): Karte bauen, Möbel stellen, verschieben, wegräumen, Tapete, Boden, Sammelregal.
// Daten: data/dorf/moebel.js. Gespielt wird es in src/dorf/haus-spiel.js.
//
// dorf.innen = { tapete, boden, moebel: [{ id, art, x, y }], lager: { art: Anzahl }, regal: { moebelId: [item | null] }, besitz: ['tapete:rosa', ...], nr }

import { MOEBEL, HAUS_START, TAPETEN, BOEDEN } from '../../data/dorf/moebel.js';
import { DORF_ITEMS } from '../../data/dorf/bauplaene.js';
import { TILE_INFO } from '../../data/maps/tiles.js';
import { DORF_TUER } from './dorf.js';

export const HAUS_B = 12;                                    // Breite des Raums in Feldern (mit Wänden)
export const HAUS_H = 10;
export const HAUS_MATTE = [[5, 8], [6, 8]];                  // Fußmatte: hier geht es raus
export const HAUS_ANKUNFT = { x: 5, y: 7, dir: 'up' };       // hier steht man nach dem Reinkommen
export const HAUS_KISTE = { x: 10, y: 8 };                   // Möbelkiste zum Einrichten (fest)
const FREI_HALTEN = [...HAUS_MATTE, [5, 7], [6, 7], [HAUS_KISTE.x, HAUS_KISTE.y], [HAUS_KISTE.x - 1, HAUS_KISTE.y]];

const ZEICHEN = {};                                           // Bildname → Zeichen in der Karte
for (const [c, t] of Object.entries(TILE_INFO)) ZEICHEN[t.name] ??= c;

const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const k = (x, y) => `${x},${y}`;

/** Haus innen anlegen (alte Spielstände bekommen die Grundeinrichtung). */
export function innenAnlegen(dorf) {
  if (dorf.innen) return dorf.innen;
  dorf.innen = { tapete: 'creme', boden: 'holz', moebel: [], lager: {}, regal: {}, besitz: [], nr: 0 };
  for (const m of HAUS_START) stelle(dorf.innen, m.art, m.x, m.y);
  return dorf.innen;
}

/** Alle Felder, die ein Möbel belegt. */
export function moebelFlaeche(art, x, y) {
  const m = MOEBEL[art];
  const f = [];
  for (let dy = 0; dy < m.h; dy++) for (let dx = 0; dx < m.b; dx++) f.push([x + dx, y + dy]);
  return f;
}

/** Welches Möbel steht auf diesem Feld? */
export function moebelAuf(innen, x, y) {
  return innen?.moebel.find((o) => moebelFlaeche(o.art, o.x, o.y).some(([a, b]) => a === x && b === y)) ?? null;
}

/** Wo käme ein Möbel hin, wenn man in Richtung dir schaut? (linke obere Ecke) */
export function moebelOrt(art, px, py, dir) {
  const { b, h } = MOEBEL[art];
  if (dir === 'up') return { x: px - Math.floor((b - 1) / 2), y: py - h };
  if (dir === 'down') return { x: px - Math.floor((b - 1) / 2), y: py + 1 };
  if (dir === 'left') return { x: px - b, y: py - Math.floor((h - 1) / 2) };
  return { x: px + 1, y: py - Math.floor((h - 1) / 2) };
}

const imRaum = (x, y) => x >= 1 && x <= HAUS_B - 2 && y >= 2 && y <= HAUS_H - 2;

/** Warum geht das hier nicht? (null = passt) */
export function moebelFehler(innen, art, x, y, { spieler = null, ohne = null } = {}) {
  const m = MOEBEL[art];
  if (!m) return 'Unbekanntes Möbel.';
  const felder = moebelFlaeche(art, x, y);
  for (const [a, b] of felder) {
    if (m.wand) { if (b !== 1 || a < 1 || a > HAUS_B - 2) return 'Das gehört an die Wand. Schau zur Wand hoch.'; continue; }
    if (!imRaum(a, b)) return b === 1 ? 'Das gehört auf den Boden.' : 'Das passt hier nicht hin.';
    if (FREI_HALTEN.some(([fx, fy]) => fx === a && fy === b)) return 'Vor der Tür und der Kiste muss Platz bleiben.';
  }
  for (const o of innen.moebel) {
    if (o === ohne) continue;
    if (moebelFlaeche(o.art, o.x, o.y).some(([a, b]) => felder.some(([c, d]) => a === c && b === d))) return 'Da steht schon etwas.';
  }
  if (m.wand || m.begehbar) return null;
  if (spieler && felder.some(([a, b]) => a === spieler.x && b === spieler.y)) return 'Da stehst du gerade.';
  // Niemand darf eingesperrt werden: jedes freie Feld bleibt von der Tür aus erreichbar
  const fest = new Set();
  for (const o of innen.moebel) if (o !== ohne && !MOEBEL[o.art].wand && !MOEBEL[o.art].begehbar) for (const [a, b] of moebelFlaeche(o.art, o.x, o.y)) fest.add(k(a, b));
  for (const [a, b] of felder) fest.add(k(a, b));
  fest.add(k(HAUS_KISTE.x, HAUS_KISTE.y));
  const frei = (a, b) => imRaum(a, b) && !fest.has(k(a, b));
  const start = HAUS_ANKUNFT;
  const seen = new Set([k(start.x, start.y)]);
  const q = [[start.x, start.y]];
  while (q.length) {
    const [a, b] = q.pop();
    for (const [dx, dy] of NB) if (frei(a + dx, b + dy) && !seen.has(k(a + dx, b + dy))) { seen.add(k(a + dx, b + dy)); q.push([a + dx, b + dy]); }
  }
  for (let b = 2; b <= HAUS_H - 2; b++) for (let a = 1; a <= HAUS_B - 2; a++) if (frei(a, b) && !seen.has(k(a, b))) return 'So wäre ein Teil des Zimmers versperrt.';
  return null;
}

/** Möbel aufstellen (ohne Prüfung; vorher moebelFehler fragen). */
export function stelle(innen, art, x, y) {
  innen.nr = (innen.nr ?? 0) + 1;
  const o = { id: innen.nr, art, x, y };
  innen.moebel.push(o);
  return o;
}

export function verschiebeMoebel(innen, o, x, y) {
  o.x = x;
  o.y = y;
}

/** Ins Lager räumen. Gibt die Schätze aus einem Regal zurück (die kommen wieder in den Beutel). */
export function wegraeumen(innen, o) {
  innen.moebel = innen.moebel.filter((m) => m !== o);
  innen.lager[o.art] = (innen.lager[o.art] ?? 0) + 1;
  const schaetze = (innen.regal[o.id] ?? []).filter(Boolean);
  delete innen.regal[o.id];
  return schaetze;
}

export function insLager(innen, art) {
  innen.lager[art] = (innen.lager[art] ?? 0) + 1;
}

/** Ein Möbel aus dem Lager nehmen (false, wenn keins da ist). */
export function ausLager(innen, art) {
  if (!(innen.lager[art] > 0)) return false;
  innen.lager[art] -= 1;
  if (!innen.lager[art]) delete innen.lager[art];
  return true;
}

/** Tapete oder Boden: gehört sie dir schon? (die erste ist umsonst) */
export function hatMuster(innen, was, id) {
  const liste = was === 'tapete' ? TAPETEN : BOEDEN;
  return liste[id]?.preis === 0 || (innen.besitz ?? []).includes(`${was}:${id}`);
}

/** Tapete oder Boden wechseln; kaufen, falls sie dir noch nicht gehört. Gibt den Preis zurück (oder null, wenn es nicht geht). */
export function musterWaehlen(innen, was, id, geld) {
  const liste = was === 'tapete' ? TAPETEN : BOEDEN;
  if (!liste[id]) return null;
  const preis = hatMuster(innen, was, id) ? 0 : liste[id].preis;
  if (preis > geld) return null;
  if (preis) (innen.besitz ??= []).push(`${was}:${id}`);
  innen[was] = id;
  return preis;
}

/** Darf das ins Sammelregal? Alles aus dem Dorf mit Wert (keine Saat, keine Angel). */
export function schatzErlaubt(id) {
  const it = DORF_ITEMS[id];
  return !!it && it.kind === 'dorf' && it.wert > 0 && !id.startsWith('saat_');
}

/** Einen Schatz in einen Platz des Regals legen (nimmt ihn aus dem Beutel). Liegt dort schon einer, kommt der zurück. */
export function regalLegen(innen, items, o, platz, id) {
  const m = MOEBEL[o.art];
  if (!m?.regal || platz < 0 || platz >= m.regal || !schatzErlaubt(id) || !(items[id] > 0)) return false;
  const reihe = (innen.regal[o.id] ??= Array(m.regal).fill(null));
  if (reihe[platz]) items[reihe[platz]] = (items[reihe[platz]] ?? 0) + 1;
  items[id] -= 1;
  reihe[platz] = id;
  return true;
}

/** Schatz aus dem Regal zurück in den Beutel. */
export function regalNehmen(innen, items, o, platz) {
  const id = innen.regal[o.id]?.[platz];
  if (!id) return null;
  items[id] = (items[id] ?? 0) + 1;
  innen.regal[o.id][platz] = null;
  return id;
}

/** Die Karte des Hauses (eigenes: hausinnen, beim Freund: freundeshaus). */
export function hausKarte(dorf, profil = null, { id = 'hausinnen', besuch = false } = {}) {
  const innen = dorf.innen ?? innenAnlegen({});                    // Freund ohne Hausdaten: Grundeinrichtung zeigen
  const rows = [];
  for (let y = 0; y < HAUS_H; y++) {
    const r = [];
    for (let x = 0; x < HAUS_B; x++) r.push(y < 2 || y === HAUS_H - 1 || x === 0 || x === HAUS_B - 1 ? 'w' : '_');
    rows.push(r);
  }
  for (const [x, y] of HAUS_MATTE) rows[y][x] = 'X';
  rows[HAUS_KISTE.y][HAUS_KISTE.x] = ZEICHEN.moebelkiste;
  const interact = { [k(HAUS_KISTE.x, HAUS_KISTE.y)]: { dorf: 'innen', was: 'kiste', besuch } };
  const regal = {};
  for (const o of innen.moebel) {
    const m = MOEBEL[o.art];
    if (!m) continue;
    for (const [x, y] of moebelFlaeche(o.art, o.x, o.y)) {
      if (!rows[y]?.[x]) continue;
      rows[y][x] = ZEICHEN[m.bild];
      if (!m.begehbar) interact[k(x, y)] = { dorf: 'innen', was: 'moebel', id: o.id, besuch };
      if (m.regal) regal[k(x, y)] = innen.regal[o.id] ?? [];
    }
  }
  const raus = { map: besuch ? 'freundesdorf' : 'heimatdorf', x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' };
  return {
    id,
    name: besuch ? `Haus von ${profil?.name ?? 'deinem Freund'}` : 'Dein Haus',
    indoor: true,
    hausInnen: true,
    besuch,
    rows: rows.map((r) => r.join('')),
    spawn: { ...HAUS_ANKUNFT },
    eingang: { ...HAUS_ANKUNFT },
    respawn: raus,
    wiederbeginn: { ...HAUS_ANKUNFT },
    warps: Object.fromEntries(HAUS_MATTE.map(([x, y]) => [k(x, y), raus])),
    interact,
    npcs: [],
    encounters: [],
    innen: { tapete: innen.tapete, boden: innen.boden, regal, fische: Object.keys(dorf.fische ?? {}) },
  };
}
