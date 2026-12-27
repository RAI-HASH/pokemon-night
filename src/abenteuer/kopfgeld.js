// Tägliche Kopfgelder (Auftragstafel), Tagesbonus mit Serie und Schutz gegen Pech (Sternsplitter nach 40 Gegnern ohne Splitter).
// Ohne Zeichnen (tests/kopfgeld.test.js). Gespeichert in flags.kopfgeld, flags.tagBonus, flags.pech.

import { gesaet } from './beute.js';

/** Tagesnummer nach Ortszeit (Mitternacht = neuer Tag). */
export function tagNummer(now = Date.now()) {
  const d = new Date(now);
  return Math.floor((now - d.getTimezoneOffset() * 60000) / 86400000);
}

/** Vorlagen: was, wie viel, Lohn. */
const VORLAGEN = [
  { art: 'gegner', n: [15, 25, 40], text: (n) => `Besiege ${n} Gegner`, lohn: [150, 250, 400] },
  { art: 'elite', n: [1, 2, 3], text: (n) => `Besiege ${n} Elite-Gegner (goldener Schimmer)`, lohn: [200, 350, 500] },
  { art: 'truhe', n: [2, 3, 4], text: (n) => `Öffne ${n} Truhen draußen`, lohn: [150, 220, 300] },
  { art: 'kammer', n: [3, 5, 7], text: (n) => `Kämpfe dich bis Kammer ${n} im Dungeon`, lohn: [250, 400, 600] },
  { art: 'kombo', n: [10, 15, 25], text: (n) => `Schaffe eine Kombo von ${n} Treffern`, lohn: [150, 250, 400] },
];

/** Die drei Kopfgelder von heute (für jeden Tag neu, gleich für beide Spieler). */
export function kopfgelder(flags, now = Date.now()) {
  const tag = tagNummer(now);
  if (flags.kopfgeld?.tag === tag) return flags.kopfgeld.liste;
  const rnd = gesaet(`kopfgeld:${tag}`);
  const arten = [...VORLAGEN];
  const liste = [];
  for (let i = 0; i < 3; i++) {
    const v = arten.splice(Math.floor(rnd() * arten.length), 1)[0];
    const stufe = i;                                                       // leicht, mittel, schwer
    liste.push({ art: v.art, ziel: v.n[stufe], text: v.text(v.n[stufe]), lohn: v.lohn[stufe], stand: 0, fertig: false, splitter: stufe === 2 });
  }
  flags.kopfgeld = { tag, liste };
  return liste;
}

/**
 * Etwas ist passiert (art, wert). Bei 'kammer' und 'kombo' zählt der höchste Wert, sonst wird hochgezählt.
 * Gibt die gerade erledigten Kopfgelder zurück (Lohn bekommt der Aufrufer).
 */
export function kopfgeldZaehlen(flags, art, wert = 1, now = Date.now()) {
  const fertig = [];
  for (const k of kopfgelder(flags, now)) {
    if (k.art !== art || k.fertig) continue;
    k.stand = art === 'kammer' || art === 'kombo' ? Math.max(k.stand, wert) : k.stand + wert;
    if (k.stand >= k.ziel) { k.stand = k.ziel; k.fertig = true; fertig.push(k); }
  }
  return fertig;
}

/**
 * Tagesbonus beim ersten Besuch des Tages im Heimatdorf. Serie: jeden Tag hintereinander +1 (bis 7, dann von vorn).
 * Gibt { serie, muenzen, splitter } zurück, oder null, wenn es heute schon einen gab.
 */
export function tagesbonus(flags, now = Date.now()) {
  const tag = tagNummer(now);
  const b = flags.tagBonus;
  if (b?.tag === tag) return null;
  const serie = b && b.tag === tag - 1 ? (b.serie % 7) + 1 : 1;
  flags.tagBonus = { tag, serie };
  return { serie, muenzen: 50 * serie, splitter: serie === 7 };
}

/** Pech-Schutz: nach so vielen Gegnern ohne Sternsplitter gibt es einen geschenkt. */
export const PECH_GRENZE = 40;

/** Ein Gegner besiegt: true = jetzt gibt es einen Sternsplitter (Zähler beginnt von vorn). */
export function pechZaehlen(flags) {
  flags.pech = (flags.pech ?? 0) + 1;
  if (flags.pech < PECH_GRENZE) return false;
  flags.pech = 0;
  return true;
}

/** Ein Sternsplitter wurde gefunden: Pech-Zähler zurück. */
export function pechVorbei(flags) { flags.pech = 0; }

/** Edelsteine tauschen: 3 gleiche gegen 1 anderen. Gibt true zurück, wenn es geklappt hat. */
export function steinTausch(items, von, nach) {
  if (von === nach || (items[von] ?? 0) < 3) return false;
  items[von] -= 3;
  items[nach] = (items[nach] ?? 0) + 1;
  return true;
}
