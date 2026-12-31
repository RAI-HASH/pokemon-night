// Beute im Abenteuer: Truhen, die alle 20 Minuten neu auftauchen, und gerechtes Teilen zu zweit (50/50).
// Ohne Zeichnen (tests/beute.test.js).

import { EDELSTEINE, FUNDSTUECKE } from '../../data/dorf/schaetze.js';
import { zufallsWaffe } from './waffenwahl.js';
import { GEBIET_MATERIAL, GEBIET_WAFFEN, BEUTE_CHANCEN } from '../../data/abenteuer/material.js';

/** So oft gibt es auf jeder Karte draußen eine neue Truhe (an einem neuen Platz). */
export const TRUHEN_TAKT_MIN = 20;

/** Nummer des aktuellen 20-Minuten-Abschnitts (für beide Spieler gleich: gleiche Truhen, gleiche Gegner). */
export const zyklus = (now = Date.now()) => Math.floor(now / (TRUHEN_TAKT_MIN * 60000));

/** Zufallszahlen aus einem Text (gleicher Text = gleiche Zahlen, auf beiden Handys). */
export function gesaet(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Truhen gibt es in drei Sorten: Holz (oft), Silber (selten, besser), Gold (sehr selten, richtig gut). */
export const TRUHEN = {
  holz: { name: 'Truhe', faktor: 1, waffe: 0, steine: 0, fund: 0 },
  silber: { name: 'Silbertruhe', faktor: 1.8, waffe: 0.15, steine: 1, fund: 0.5 },
  gold: { name: 'Goldtruhe', faktor: 3, waffe: 0.35, steine: 2, fund: 1 },
};

/** Welche Sorte eine neue Truhe hat: weiter draußen öfter Silber und Gold. */
export function truheSorte(stufe, zufall = Math.random) {
  const r = zufall();
  if (r < 0.06 + stufe * 0.02) return 'gold';
  if (r < 0.3 + stufe * 0.04) return 'silber';
  return 'holz';
}

/**
 * Was in einer Truhe liegt. stufe = Gefahr der Gegend (1..5): weiter draußen ist mehr drin. sorte: holz, silber, gold.
 * Gibt { muenzen, items: { id: n }, waffe } zurück.
 */
export function truheBeute(stufe, flags, zufall = Math.random, sorte = 'holz', region = null) {
  const s = TRUHEN[sorte] ?? TRUHEN.holz;
  const muenzen = Math.round((20 * stufe + zufall() * 15 * stufe) * s.faktor);   // Prüfer: vorher etwa doppelt so viel wie das Weltbuch vorsieht
  const items = {};
  const steine = Object.keys(EDELSTEINE).filter((id) => id !== 'edel_sternsplitter');
  const stein = () => { const id = steine[Math.floor(zufall() * steine.length)]; items[id] = (items[id] ?? 0) + 1; };
  if (zufall() < 0.45 + stufe * 0.05) stein();
  for (let i = 0; i < s.steine; i++) stein();                          // Silber und Gold: sicher Edelsteine
  if (zufall() < stufe * 0.08) stein();
  if ((stufe >= 3 || sorte === 'gold') && zufall() < 0.06 * stufe + (sorte === 'gold' ? 0.3 : 0)) items.edel_sternsplitter = 1;
  if (zufall() < 0.35) items.heiltrank = 1;
  if ((stufe >= 3 || sorte !== 'holz') && zufall() < 0.15 + (sorte === 'gold' ? 0.3 : 0)) items.lebenssaft = 1;
  if (zufall() < s.fund) {                                             // wertvolles Fundstück
    const max = sorte === 'gold' ? (stufe >= 3 ? 3 : 2) : 1;
    const topf = Object.keys(FUNDSTUECKE).filter((id) => FUNDSTUECKE[id].selten <= max);
    const id = topf[Math.floor(zufall() * topf.length)];
    items[id] = (items[id] ?? 0) + 1;
  }
  const mat = GEBIET_MATERIAL[region];                                 // Weltbuch 10b: 1–3 Gebietsmaterialien
  if (mat) items[mat] = (items[mat] ?? 0) + ({ holz: 1, silber: 2, gold: 3 }[sorte] ?? 1);
  const gebiet = region && GEBIET_WAFFEN[region] ? GEBIET_WAFFEN[region] : null;
  const schutz = sorte !== 'holz' && (flags.ohneWaffe ?? 0) + 1 >= BEUTE_CHANCEN.waffenSchutz;   // Waffen-Schutz: nach 6 Silber-/Goldtruhen sicher eine
  let waffe = null;
  if ((schutz || zufall() < 0.1 + stufe * 0.03 + s.waffe) && !(gebiet && !gebiet.length)) {
    const alle = gebiet && gebiet.every((id) => flags.waffen?.[id]);   // ganzer Topf gefunden: Waffenessenz statt Waffe
    if (alle) items.waffenessenz = (items.waffenessenz ?? 0) + 1;
    else waffe = zufallsWaffe(flags, zufall, sorte === 'gold' || stufe >= 4 ? 3 : sorte === 'silber' || stufe >= 2 ? 2 : 1, { gebiet, klasse: flags.klasse ?? null, eigen: BEUTE_CHANCEN.eigeneKlasse });
  }
  if (sorte !== 'holz') flags.ohneWaffe = waffe || items.waffenessenz ? 0 : (flags.ohneWaffe ?? 0) + 1;
  return { muenzen, items, waffe };
}

/**
 * Beute gerecht teilen: die Hälfte geht an den anderen. Ungerade Reste wechseln sich ab (flags.teilWechsel),
 * damit auf Dauer jeder genau gleich viel bekommt. Waffen bekommen beide (der andere eine Kopie).
 * Gibt { meins, seins } zurück, jeweils { muenzen, items }.
 */
export function teilen(beute, flags) {
  const meins = { muenzen: 0, items: {} };
  const seins = { muenzen: 0, items: {} };
  const halb = (n) => {
    const h = Math.floor(n / 2);
    if (n % 2 === 0) return [n - h, h];
    flags.teilWechsel = !flags.teilWechsel;                          // ungerade: einmal ich, einmal du
    return flags.teilWechsel ? [h + 1, h] : [h, h + 1];
  };
  [meins.muenzen, seins.muenzen] = halb(beute.muenzen ?? 0);
  for (const [id, n] of Object.entries(beute.items ?? {})) {
    const [a, b] = halb(n);
    if (a) meins.items[id] = a;
    if (b) seins.items[id] = b;
  }
  if (beute.waffe) seins.waffe = beute.waffe;
  if (beute.neben) seins.neben = beute.neben;
  return { meins, seins };
}
