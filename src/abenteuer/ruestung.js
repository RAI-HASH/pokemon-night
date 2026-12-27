// Rüstung: finden, anlegen und was sie zusammen bewirkt. Daten: data/abenteuer/ruestung.js.

import { RUESTUNG, PLAETZE } from '../../data/abenteuer/ruestung.js';
import { WAFFEN } from '../../data/abenteuer/waffen.js';

/** Ein Rüstungsteil finden. Ist der Platz frei, wird es gleich angelegt. Gibt Textzeilen zurück. */
export function ruestungFinden(flags, id) {
  const r = RUESTUNG[id];
  if (!r) return [];
  flags.ruestungen ??= {};
  flags.ruestung ??= {};
  if (flags.ruestungen[id]) return [`${r.name}! Das hast du schon.`];
  flags.ruestungen[id] = true;
  const zeilen = [`Rüstung gefunden: ${r.name}! (${PLAETZE[r.platz]})`, r.text];
  if (!flags.ruestung[r.platz]) { flags.ruestung[r.platz] = id; zeilen.push('Du legst sie gleich an.'); ruestungAnwenden(flags); } else zeilen.push('Anlegen im Pausemenü unter „Ausrüstung“.');
  return zeilen;
}

/** Alles zusammen, was Waffe und Rüstung gerade bewirken. */
export function werte(flags) {
  const w = { herzen: 0, schutz: 0, tempo: 0, gier: 0, heil: 0, dornen: 0, staerke: 0 };
  for (const id of Object.values(flags.ruestung ?? {})) {
    const r = RUESTUNG[id];
    if (!r || !flags.ruestungen?.[id]) continue;
    for (const k of Object.keys(w)) if (r[k]) w[k] = k === 'heil' ? (w.heil ? Math.min(w.heil, r.heil) : r.heil) : w[k] + r[k];
  }
  const kl = flags.klasse === 'magier' ? 'magier' : 'krieger';
  w.gier += WAFFEN[flags.waffe?.[kl]]?.gier ?? 0;
  w.schutz = Math.min(0.4, w.schutz);
  return w;
}

/** Zeilen für das Ausrüstungs-Menü eines Platzes. */
export function teileFuer(flags, platz) {
  return Object.keys(RUESTUNG).filter((id) => RUESTUNG[id].platz === platz && flags.ruestungen?.[id]);
}

/** Herzen der Rüstung auf die Herzleiste übertragen (nach dem Anlegen oder Ablegen und beim Laden). */
export function ruestungAnwenden(flags) {
  if (!flags.herzen) return;
  const soll = werte(flags).herzen;
  const ist = flags.herzen.extra ?? 0;
  if (soll === ist) return;
  flags.herzen.max = Math.max(2, flags.herzen.max + soll - ist);
  flags.herzen.extra = soll;
  flags.herzen.hp = Math.min(flags.herzen.max, flags.herzen.hp + Math.max(0, soll - ist));
}
