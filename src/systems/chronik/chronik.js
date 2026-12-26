// Chroniken der neuen Dörfer und Städte (Texte: data/story/chroniken.js). Reine Funktionen, ohne Bildschirm (testbar).
// Stand im Spielstand: flags.chronik = { ortId: Zahl der gehörten Kapitel }. Das letzte Kapitel gibt ein einmaliges Geschenk.

import { DORF_CHRONIK, STADT_CHRONIK } from '../../../data/story/chroniken.js';
import { ORTE, trainerId } from '../../../data/maps/orte.js';
import { ORT_GEBER } from '../quests/quests-orte.js';

const STEINE = ['blitzstein', 'flutstein', 'blattstein', 'erdstein', 'mondstein', 'windstein'];
const orte = Object.fromEntries(ORTE.map((o) => [o.id, o]));

/** Bedingung eines Kapitels: { quests: [ids] } (alle erledigt) oder { trainer: [ids] } (alle besiegt) oder null. */
function bedingungen(o) {
  const geber = ORT_GEBER.filter((g) => g.ort === o.id).sort((a, b) => a.rang - b.rang);
  if (o.typ === 'dorf') return [null, { quests: geber.flatMap((g) => g.quests) }, { trainer: [trainerId(o, 0)] }];
  return [null, { quests: geber[0].quests }, { quests: geber[1].quests }, { trainer: [trainerId(o, 0), trainerId(o, 1)] }];
}

function baue() {
  const out = {};
  DORF_CHRONIK.forEach(([id, name, kapitel, danach], n) => {
    const o = orte[id];
    const stufe = o.lv <= 12 ? { fangstein: 5, kraftelixier: 1 } : o.lv <= 35 ? { hyperheiler: 2, kraftelixier: 1 } : { lebenssaft: 2, hyperheiler: 1 };
    const stein = n % 6 === 5 ? { [STEINE[Math.floor(n / 6) % STEINE.length]]: 1 } : {};
    out[id] = { id, ort: o, name, kapitel, danach, cond: bedingungen(o), geschenk: { money: o.lv * 40, items: { ...stufe, ...stein } }, look: n % 2 ? 'gelehrte' : 'granny' };
  });
  STADT_CHRONIK.forEach(([id, name, kapitel, danach, wahrzeichen], n) => {
    const o = orte[id];
    out[id] = { id, ort: o, name, kapitel, danach, wahrzeichen, cond: bedingungen(o), geschenk: { money: o.lv * 80, items: { goldstein: 1, lebenssaft: 2, hyperheiler: 3, [STEINE[n % STEINE.length]]: 1 } }, look: 'gelehrte' };
  });
  return out;
}

export const CHRONIKEN = baue();
export const CHRONIK_IDS = Object.keys(CHRONIKEN);

/** Chronisten als Figuren für platziereGeber (src/world/leben.js). */
export const CHRONISTEN = CHRONIK_IDS.map((id) => ({ ort: id, look: CHRONIKEN[id].look, name: CHRONIKEN[id].name, chronik: id }));

const erfuellt = (c, flags) => !c
  || (c.quests ?? []).every((q) => flags.quests?.[q] === 'done')
  && (c.trainer ?? []).every((t) => flags.defeated?.[t]);

/** Wie viele Kapitel sind schon freigeschaltet (nacheinander)? */
export function freigeschaltet(id, flags) {
  const c = CHRONIKEN[id];
  let n = 0;
  while (n < c.kapitel.length && erfuellt(c.cond[n], flags)) n++;
  return n;
}

export const gehoert = (id, flags) => flags.chronik?.[id] ?? 0;

const meisterSieg = (flags) => !!flags.defeated?.aeon;

/**
 * Der Spieler spricht den Chronisten an. Gibt { lines, gehoert, geschenk } zurück:
 * neue Zeilen, neue Zahl gehörter Kapitel und (nur beim letzten Kapitel) das Geschenk.
 * Verändert den Spielstand nicht; das macht der Aufrufer (game.js).
 */
export function sprich(id, flags) {
  const c = CHRONIKEN[id];
  const total = c.kapitel.length;
  const heard = gehoert(id, flags);
  const open = freigeschaltet(id, flags);
  const mit = (zeilen) => zeilen.map((z) => `${c.name}|${z}`);
  if (heard < open) {
    const n = heard + 1;
    const lines = mit([`${c.ort.name}, Teil ${n} von ${total}.`, ...c.kapitel[heard]]);
    if (n === total) lines.push(...mit(['Das war die ganze Geschichte. Nimm das hier als Dank fürs Zuhören.']));
    return { lines, gehoert: n, geschenk: n === total ? c.geschenk : null };
  }
  if (heard >= total) {
    return { lines: mit(meisterSieg(flags) ? c.danach : [`Du kennst jetzt die ganze Geschichte von ${c.ort.name}.`, 'Erzähl sie weiter, damit sie nicht vergessen wird.']), gehoert: heard, geschenk: null };
  }
  const wer = c.cond[heard];
  const hinweis = wer?.quests ? 'Hilf erst den Leuten hier im Ort bei ihren Sorgen. Dann erzähle ich weiter.'
    : c.ort.typ === 'dorf' ? 'Erst muss im Dorf Ruhe einkehren: Besiege den Trainer hier. Dann erzähle ich den Rest.'
      : 'Erst müssen die Herausforderer der Stadt besiegt sein. Dann erzähle ich den Rest.';
  return { lines: mit([`Du hast Teil ${heard} von ${total} gehört.`, hinweis]), gehoert: heard, geschenk: null };
}

/** Wie sprich(), aber bucht Kapitel und Geschenk gleich im Spielstand. st = { flags, items, money } (wird verändert). */
export function sprichUndBuche(id, st) {
  st.flags.chronik ??= {};
  const r = sprich(id, st.flags);
  st.flags.chronik[id] = r.gehoert;
  if (r.geschenk) {
    st.money += r.geschenk.money;
    for (const [item, n] of Object.entries(r.geschenk.items)) st.items[item] = (st.items[item] ?? 0) + n;
  }
  return r;
}

/** Fortschritt eines Ortes für die Weltkarte. null für Orte ohne Chronik (die alten). */
export function fortschritt(id, flags) {
  const c = CHRONIKEN[id];
  if (!c) return null;
  const geber = ORT_GEBER.filter((g) => g.ort === id);
  const quests = geber.flatMap((g) => g.quests);
  const trainer = c.ort.typ === 'dorf' ? [trainerId(c.ort, 0)] : [trainerId(c.ort, 0), trainerId(c.ort, 1)];
  const qd = quests.filter((q) => flags.quests?.[q] === 'done').length;
  const td = trainer.filter((t) => flags.defeated?.[t]).length;
  const hd = gehoert(id, flags);
  return {
    quests: [qd, quests.length], trainer: [td, trainer.length], chronik: [hd, c.kapitel.length],
    komplett: qd === quests.length && td === trainer.length && hd === c.kapitel.length,
  };
}

/** Das Wahrzeichen einer Stadt wird an den Text des Ortsschilds gehängt. */
export function mitWahrzeichen(map) {
  const c = CHRONIKEN[map.id];
  if (!c?.wahrzeichen || !map.interact) return map;
  const [titel, ...zeilen] = c.wahrzeichen;
  const interact = { ...map.interact };
  const key = Object.keys(interact).find((k) => Array.isArray(interact[k]) && interact[k][0] === c.ort.schild[0]);
  if (!key) return map;
  interact[key] = [...interact[key], `Sehenswert: ${titel}.`, ...zeilen];
  return { ...map, interact };
}

/** Wie viele der neuen Orte sind komplett erledigt (Aufgaben, Trainer, Chronik)? */
export function komplettZaehler(flags) {
  return { komplett: CHRONIK_IDS.filter((id) => fortschritt(id, flags).komplett).length, gesamt: CHRONIK_IDS.length };
}
