// Tageszeit und Wetter. Reine Funktionen (ohne Bildschirm), damit sie sich testen lassen.
//
// Tageszeit: im Abenteuer gilt die Weltuhr (weltZeit, 20 Minuten pro Tag). phaseOf ist die alte Geräteuhr (Monster-Modus).
// Das Wetter wird alle 20 Minuten neu "gewürfelt", aber aus der Uhrzeit und dem Karten-Namen berechnet:
// Es muss nicht gespeichert werden, und wer die Karte wieder betritt, sieht dasselbe Wetter.

export const PHASES = ['morgen', 'tag', 'abend', 'nacht'];

export function phaseOf(hour) {
  if (hour >= 21 || hour < 5) return 'nacht';
  if (hour < 8) return 'morgen';
  if (hour < 18) return 'tag';
  return 'abend';
}

// ---- Weltuhr (Abenteuer): ein ganzer Tag dauert 20 Minuten, für alle gleich (aus der echten Uhrzeit berechnet) ----
// Ablauf: Morgendämmerung 1/8, Tag 1/2 (10 Minuten hell), Abenddämmerung 1/8, Nacht 1/4.
export const TAG_MINUTEN = 20;
export const TAG_TEILE = [['morgen', 0.125], ['tag', 0.5], ['abend', 0.125], ['nacht', 0.25]];

/**
 * Stand der Weltuhr zu einem Zeitpunkt (ms seit 1970).
 * @returns {{ phase:string, anteil:number, inPhase:number, stunde:number, minute:number, nacht:number, rot:number }}
 *   anteil = 0..1 durch den ganzen Tag, inPhase = 0..1 durch die Tageszeit,
 *   nacht = 0..1 wie dunkel es ist (weich übergeblendet), rot = 0..1 Morgen-/Abendrot,
 *   stunde/minute = Uhrzeit auf der Spieluhr (Morgendämmerung beginnt um 6:00).
 */
export function weltZeit(nowMs) {
  const laenge = TAG_MINUTEN * 60000;
  const anteil = (((nowMs % laenge) + laenge) % laenge) / laenge;
  let rest = anteil, phase = 'nacht', inPhase = 0;
  for (const [p, l] of TAG_TEILE) {
    if (rest < l) { phase = p; inPhase = rest / l; break; }
    rest -= l;
  }
  const weich = (x) => x * x * (3 - 2 * x);
  const nacht = phase === 'nacht' ? 1 : phase === 'tag' ? 0 : phase === 'abend' ? weich(inPhase) : 1 - weich(inPhase);
  const rot = phase === 'abend' || phase === 'morgen' ? Math.sin(inPhase * Math.PI) : 0;
  const stunden = (anteil * 24 + 6) % 24;
  return { phase, anteil, inPhase, stunde: Math.floor(stunden), minute: Math.floor((stunden % 1) * 60), nacht, rot };
}

/** Farbüberzug für die Außenwelt je Tageszeit (rgba) oder null. */
export const TINT = {
  morgen: 'rgba(255,190,140,0.14)',
  tag: null,
  abend: 'rgba(255,110,50,0.20)',
  nacht: 'rgba(8,26,30,0.45)',                     // Düsterwald: tiefes Petrol statt kräftigem Blau
};

export const isOutdoor = (map) => !map.indoor && !map.cave;

// Klima einer Karte (map.climate): wie oft welches Wetter. Ohne Angabe: 'mild'.
export const CLIMATE = {
  mild: { klar: 60, regen: 25, nebel: 15 },
  nass: { klar: 30, regen: 40, nebel: 30 },
  trocken: { klar: 90, nebel: 10 },
  kalt: { klar: 45, schnee: 55 },
  sandig: { klar: 50, sand: 50 },        // Wüsten- und Felsgegenden: Sandsturm
  aschig: { klar: 55, asche: 45 },       // Vulkangegend: Aschefall
};

export const WEATHER_NAME = { klar: 'Klar', regen: 'Regen', nebel: 'Nebel', schnee: 'Schnee', sand: 'Sandsturm', asche: 'Aschefall' };
export const WEATHER_TEXT = {
  regen: 'Es regnet.',
  nebel: 'Dichter Nebel liegt in der Luft.',
  schnee: 'Es schneit.',
  sand: 'Ein Sandsturm tobt.',
  asche: 'Asche regnet vom Himmel.',
};

/** Wirkung aufs Kampf-Wetter: Faktor für den Schaden je Attacken-Typ. */
export const WEATHER_BOOST = {
  regen: { wasser: 1.3, feuer: 0.7 },
  schnee: { eis: 1.3, feuer: 0.8 },
  nebel: { geist: 1.3, nacht: 1.15 },
  sand: { gestein: 1.3, flug: 0.8 },
  asche: { feuer: 1.2, pflanze: 0.8, wasser: 0.9 },
};

export const weatherFactor = (weather, moveType) => WEATHER_BOOST[weather]?.[moveType] ?? 1;

/** Kleine, gleichmäßige Zufallszahl 0..1 aus Text und Zahl (immer dasselbe Ergebnis). */
export function hash01(text, n = 0) {
  let h = 2166136261 ^ n;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

export const WEATHER_MINUTES = 20;

/** Wetter einer Außenkarte zu einem Zeitpunkt (ms seit 1970). Innen und Höhlen: immer 'klar'. */
export function weatherFor(map, nowMs) {
  if (!isOutdoor(map)) return 'klar';
  const table = CLIMATE[map.climate ?? 'mild'];
  const slot = Math.floor(nowMs / (WEATHER_MINUTES * 60000));
  const total = Object.values(table).reduce((a, b) => a + b, 0);
  let roll = hash01(map.id, slot) * total;
  for (const [w, weight] of Object.entries(table)) if ((roll -= weight) < 0) return w;
  return 'klar';
}
