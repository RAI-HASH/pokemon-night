// Waffen finden und ausrüsten (ohne Zeichnen, damit es Tests leicht haben). Daten: data/abenteuer/waffen.js.

import { WAFFEN, FUNDWAFFEN, START_WAFFE, SELTENHEIT } from '../../data/abenteuer/waffen.js';

const ELEMENT_TEXT = { feuer: 'brennt nach', eis: 'bremst Gegner', blitz: 'Blitz springt über', stern: 'durchbohrt Gegner', wucht: 'stößt weit weg', gift: 'vergiftet', seele: 'Besiegte explodieren' };

/** Kurzer Text für Menüs: „+2 Schaden · brennt nach“. */
export function waffenText(w) {
  return [SELTENHEIT[w.selten]?.name, `+${w.bonus} Schaden`, ELEMENT_TEXT[w.element], w.raub ? `${Math.round(w.raub * 100)} % Lebensraub` : null, w.krit ? `${Math.round(w.krit * 100)} % Volltreffer` : null,
    w.gier ? 'mehr Münzen' : null, w.reich > 0 ? 'mehr Reichweite' : null].filter(Boolean).join(' · ');
}

/** Ausgerüstete Waffe einer Klasse (Id). */
export function ausgeruestet(flags, klasse) {
  const id = flags.waffe?.[klasse];
  return WAFFEN[id]?.klasse === klasse ? id : START_WAFFE[klasse];
}

/**
 * Eine Waffe finden. Ist sie besser als die ausgerüstete ihrer Klasse, wird sie gleich angelegt.
 * Gibt Textzeilen für den Dialog zurück.
 */
export function waffeFinden(flags, id) {
  const w = WAFFEN[id];
  if (!w) return [];
  flags.waffen ??= {};
  const neu = !flags.waffen[id];
  flags.waffen[id] = true;
  if (!neu) return [`${w.name}! Die hast du schon.`];
  const zeilen = [`Du hast eine Waffe gefunden: ${w.name}!`, `${waffenText(w)} (${w.klasse === 'magier' ? 'Magier' : 'Krieger'})`];
  const jetzt = WAFFEN[ausgeruestet(flags, w.klasse)];
  if (w.bonus > (jetzt?.bonus ?? 0)) {
    flags.waffe ??= {};
    flags.waffe[w.klasse] = id;
    zeilen.push((flags.klasse === 'magier' ? 'magier' : 'krieger') === w.klasse ? 'Du rüstest sie gleich aus.' : 'Sie liegt für deine andere Klasse bereit (Runenstein).');
  } else zeilen.push('Wechseln kannst du am Runenstein im Heimatdorf.');
  return zeilen;
}

/** Zufällige Fundwaffe: je seltener, desto weniger oft. ohne = schon gefundene meiden, wenn es noch andere gibt. */
export function zufallsWaffe(flags, zufall = Math.random, maxSelten = 3) {
  const gewicht = { 1: 6, 2: 3, 3: 1 };
  let topf = FUNDWAFFEN.filter((id) => WAFFEN[id].selten <= maxSelten);
  const offen = topf.filter((id) => !flags.waffen?.[id]);
  if (offen.length) topf = offen;
  const summe = topf.reduce((s, id) => s + gewicht[WAFFEN[id].selten], 0);
  let r = zufall() * summe;
  for (const id of topf) { r -= gewicht[WAFFEN[id].selten]; if (r < 0) return id; }
  return topf[topf.length - 1] ?? null;
}
