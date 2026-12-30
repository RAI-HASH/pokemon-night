// Waffen finden und ausrüsten (ohne Zeichnen, damit es Tests leicht haben). Daten: data/abenteuer/waffen.js.

import { WAFFEN, FUNDWAFFEN, START_WAFFE, SELTENHEIT, WAFFEN_PLUS_MAX } from '../../data/abenteuer/waffen.js';

const ELEMENT_TEXT = { feuer: 'brennt nach', eis: 'bremst Gegner', blitz: 'Blitz springt über', stern: 'durchbohrt Gegner', wucht: 'stößt weit weg', gift: 'vergiftet', seele: 'Besiegte explodieren' };

/** Kurzer Text für Menüs: „+2 Schaden · brennt nach“. */
export function waffenText(w, plus = 0) {
  return [SELTENHEIT[w.selten]?.name, `+${w.bonus + plus} Schaden${plus ? ` (Stufe +${plus})` : ''}`, ELEMENT_TEXT[w.element], w.raub ? `${Math.round(w.raub * 100)} % Lebensraub` : null, w.krit ? `${Math.round(w.krit * 100)} % Volltreffer` : null,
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
export function waffeFinden(flags, id, items = null, zufall = Math.random) {
  const w = WAFFEN[id];
  if (!w) return [];
  flags.waffen ??= {};
  const neu = !flags.waffen[id];
  flags.waffen[id] = true;
  if (!neu) {                                                           // doppelt: die Waffe wird stärker (bis +5), danach eingeschmolzen
    flags.waffenPlus ??= {};
    const plus = flags.waffenPlus[id] ?? 0;
    if (plus < WAFFEN_PLUS_MAX) {
      flags.waffenPlus[id] = plus + 1;
      return [`${w.name} – die hast du schon!`, `Du schmiedest sie zusammen: ${w.name} +${plus + 1}! Jetzt ${w.bonus + plus + 1} Schaden extra.`];
    }
    const steine = ['edel_topas', 'edel_rubin', 'edel_smaragd', 'edel_saphir', 'edel_amethyst'];
    const a = steine[Math.floor(zufall() * steine.length)], b = steine[Math.floor(zufall() * steine.length)];
    if (items) { items[a] = (items[a] ?? 0) + 1; items[b] = (items[b] ?? 0) + 1; }
    return [`${w.name} +${WAFFEN_PLUS_MAX} ist schon am stärksten.`, 'Du schmilzt die Kopie zu zwei Edelsteinen ein.'];
  }
  const zeilen = [`Du hast eine Waffe gefunden: ${w.name}!`, `${waffenText(w)} (${w.klasse === 'magier' ? 'Magier' : 'Krieger'})`];
  const jetzt = WAFFEN[ausgeruestet(flags, w.klasse)];
  if (w.bonus > (jetzt?.bonus ?? 0)) {
    flags.waffe ??= {};
    flags.waffe[w.klasse] = id;
    zeilen.push((flags.klasse === 'magier' ? 'magier' : 'krieger') === w.klasse ? 'Du rüstest sie gleich aus.' : 'Sie liegt für deine andere Klasse bereit (Runenstein).');
  } else zeilen.push('Wechseln kannst du am Runenstein im Heimatdorf.');
  return zeilen;
}

/**
 * Zufällige Fundwaffe: je seltener, desto weniger oft. Schon gefundene meiden, wenn es noch andere gibt.
 * gebiet: Gebietstopf der Region (Weltbuch 10b), sonst der allgemeine Fundtopf. klasse: 80 % Waffen der eigenen Klasse.
 */
export function zufallsWaffe(flags, zufall = Math.random, maxSelten = 3, { gebiet = null, klasse = null, eigen = 0.8 } = {}) {
  const gewicht = (id) => ({ 1: 6, 2: 3, 3: 1 })[WAFFEN[id].selten] ?? 1;
  let topf = gebiet ? gebiet.filter((id) => WAFFEN[id]) : FUNDWAFFEN.filter((id) => WAFFEN[id].selten <= maxSelten);
  const offen = topf.filter((id) => !flags.waffen?.[id]);
  if (offen.length) topf = offen;
  if (klasse) {                                                         // eigene Klasse zuerst
    const mein = topf.filter((id) => WAFFEN[id].klasse === klasse);
    const fremd = topf.filter((id) => WAFFEN[id].klasse !== klasse);
    if (mein.length && (!fremd.length || zufall() < eigen)) topf = mein; else if (fremd.length) topf = fremd;
  }
  const summe = topf.reduce((s, id) => s + gewicht(id), 0);
  let r = zufall() * summe;
  for (const id of topf) { r -= gewicht(id); if (r < 0) return id; }
  return topf[topf.length - 1] ?? null;
}
