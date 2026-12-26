// Look-Generator: baut aus einer kurzen Beschreibung (Bauplan, Wesensart, Merkmale, Zufallszahl) ein
// vollständiges Aussehen im Teile-Format von data/monsters/looks.js. Gleiche Beschreibung = gleiches Monster.
// So entstehen hunderte Monster, ohne jedes von Hand zu malen. Die Teile haben Rollen (head, body ...),
// deshalb funktioniert die Fusion auch mit erzeugten Monstern.
//
// Beschreibung (spec):
//   plan:         'blob' | 'biped' | 'quad' | 'ghost' | 'bird'      Körperbau
//   temperament:  'A' stabil/ruhig (Steinplatten) | 'B' schnell/instinktiv (Stacheln, Tempostreifen)
//                 | 'C' unstet/fremd (schwebende Splitter, Leuchtaugen)
//   type:         bestimmt die Grundfarbe (siehe HUE)
//   stage:        2 = Basis-Form, 3 = Entwicklung (größer, mehr Details)
//   ears, tail, crest: Merkmale (siehe unten), seed: Zahl für kleine Zufalls-Unterschiede
//   colors:       optional eigene Farben { body, belly, accent, accent2, eye }

import { hsl } from '../color.js';

export const PLANS = ['blob', 'biped', 'quad', 'ghost', 'bird'];
export const EARS = ['none', 'point', 'round', 'horn', 'fin'];
export const TAILS = ['none', 'spike', 'fluff', 'zig', 'whip', 'fin'];
export const CRESTS = ['none', 'spikes', 'gem', 'leaf', 'antenna', 'flame'];
export const TEMPERAMENTS = ['A', 'B', 'C'];

const HUE = { normal: 32, feuer: 14, wasser: 208, pflanze: 112, elektro: 52, gestein: 215, flug: 262, geist: 272, eis: 195, nacht: 250 };

// ---------- kleine Helfer ----------
const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
const eyes = (kind, at) => ({ r: 'head', t: 'eyes', layer: 7, kind, at });
const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 7, kind, at });

/** Zufallszahlen aus einer Startzahl (mulberry32): immer dieselbe Folge für dieselbe Zahl. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Farben ----------
export function makePalette(spec, r) {
  const h = (HUE[spec.type] ?? 200) + (r() - 0.5) * 24;
  const j = r();
  const boost = spec.stage >= 3 ? 6 : 0;
  if (spec.temperament === 'A') {          // Stein: hell, blass, ruhige Farben
    return { body: hsl(h, 12 + j * 8 + boost, 70 + j * 6), belly: hsl(h, 10, 88), accent: hsl(h, 28 + j * 10, 52), accent2: hsl(h + 25, 45 + boost, 66), eye: '#1a2236' };
  }
  if (spec.temperament === 'B') {          // schnell: kräftiger, helle Akzente
    return { body: hsl(h, 38 + j * 10 + boost, 64), belly: hsl(h, 30, 90), accent: hsl(h + 10, 60 + boost, 50), accent2: hsl(h + 40, 82, 70), eye: '#101828' };
  }
  return {                                 // unstet: dunkel mit leuchtenden Akzenten und Augen
    body: hsl(h + 20, 30 + j * 10, 30 + j * 6), belly: hsl(h + 20, 25, 46), accent: hsl(h + 150, 70, 68),
    accent2: hsl(h + 190, 80, 74), eye: hsl(h + 60, 90, 82),
  };
}

// ---------- Körperbauten: geben die Position des Kopfes zurück (für Ohren, Krone ...) ----------
const BODY = {
  blob(parts, { r, S, t }) {
    const hrx = 10.5 + r() * 1.5;
    const hry = 8.8 + r() * 1.2;
    const cy = 19 - S;
    const wide = 0.5 + r();
    parts.push(
      E('legs', 2, 'accent', [14, 37, 4, 2.3]), E('legs', 2, 'accent', [26, 37, 4, 2.3]),
      E('body', 3, 'body', [20, 29 - S * 0.5, 9.5 + S, 8 + S * 0.6]),
      E('body', 4, 'belly', [20, 31, 6 + S * 0.5, 5.5], { ring: false, show: 'front' }),
      E('body', 4, 'body', [10 - S, 29, 2.6, 3.8 + S * 0.5]), E('body', 4, 'body', [30 + S, 29, 2.6, 3.8 + S * 0.5]),
      E('head', 5, 'body', [20, cy, hrx, hry]),
      eyes(t === 'A' && S ? 'sharp' : 'big', [15 - wide * 0.3, cy + 0.5, 25 + wide * 0.3]),
      mouth(t === 'C' ? 'open' : 'smile', [20, cy + 5.2]),
    );
    return { cy, rx: hrx, ry: hry, bodyY: 29 };
  },
  biped(parts, { r, S, t }) {
    const hrx = 7.8 + S * 0.8 + r() * 0.8;
    const hry = 7.2 + S * 0.5;
    const cy = 12.5 - S * 0.5;
    parts.push(
      E('legs', 2, 'accent', [14, 36, 5, 3.4]), E('legs', 2, 'accent', [26, 36, 5, 3.4]),
      E('body', 3, 'body', [20, 25.5, 9.5 + S, 9]),
      E('body', 4, 'belly', [20, 27, 6, 6.5], { ring: false, show: 'front' }),
      E('body', 4, 'body', [8.5 - S * 0.5, 25, 3.6 + S * 0.4, 7.5]), E('body', 4, 'body', [31.5 + S * 0.5, 25, 3.6 + S * 0.4, 7.5]),
      E('body', 5, 'accent', [8.5 - S * 0.5, 32, 3.9 + S * 0.4, 3.2]), E('body', 5, 'accent', [31.5 + S * 0.5, 32, 3.9 + S * 0.4, 3.2]),
      E('head', 5, 'body', [20, cy, hrx, hry]),
      eyes(t === 'C' ? 'big' : 'sharp', [20 - hrx * 0.45, cy + 0.5, 20 + hrx * 0.45]),
      mouth('smile', [20, cy + hry * 0.6]),
    );
    return { cy, rx: hrx, ry: hry, bodyY: 25 };
  },
  quad(parts, { r, S, t }) {
    const hrx = 9 + r() + S * 0.5;
    const hry = 7.8 + S * 0.3;
    const cy = 17;
    parts.push(
      E('body', 3, 'body', [20, 27, 11 + S, 7.5]),
      E('legs', 2, 'body', [13, 34, 3.7, 5.2]), E('legs', 2, 'body', [27, 34, 3.7, 5.2]),
      E('legs', 3, 'accent', [13, 38.2, 4.2, 1.7]), E('legs', 3, 'accent', [27, 38.2, 4.2, 1.7]),
      E('body', 4, 'belly', [20, 30, 6, 4.5], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, cy, hrx, hry]),
      E('head', 6, 'belly', [20, cy + 4, 4.5, 3.3], { ring: false, show: 'front' }),
      eyes(t === 'B' || S ? 'sharp' : 'big', [15.5, cy - 0.5, 24.5]),
      mouth('smile', [20, cy + 6.3]),
    );
    return { cy, rx: hrx, ry: hry, bodyY: 27 };
  },
  ghost(parts, { r, S }) {
    const hrx = 9.5 + r() * 1.2 + S * 0.6;
    const hry = 8.5 + S * 0.4;
    const cy = 15.5 - S * 0.5;
    const sway = (r() - 0.5) * 4;
    parts.push(
      P('legs', 2, 'body', [[10, 26], [30, 26], [28, 33], [25 + sway, 38], [21, 34], [18 + sway, 39], [15, 33], [12, 34]]),
      E('body', 3, 'body', [20, 24, 9 + S, 8.5]),
      E('body', 4, 'belly', [20, 26, 5.5, 5.5], { ring: false, show: 'front' }),
      E('body', 4, 'body', [9.5 - S, 25, 2.3, 3.8]), E('body', 4, 'body', [30.5 + S, 25, 2.3, 3.8]),
      E('head', 5, 'body', [20, cy, hrx, hry]),
      eyes('big', [15.5, cy + 0.3, 24.5]),
      mouth('open', [20, cy + 5]),
    );
    return { cy, rx: hrx, ry: hry, bodyY: 24 };
  },
  bird(parts, { r, S }) {
    const hrx = 9 + r() * 1.2 + S * 0.6;
    const hry = 8 + S * 0.4;
    const cy = 16;
    parts.push(
      P('tail', 0, 'accent', [[17, 33], [15, 39], [19, 37], [22, 39.5], [25, 37], [26, 39], [24, 33]]),
      P('ears', 1, 'accent', [[11, 22], [3 - S * 1.5, 25], [2 - S * 1.5, 32], [7, 31], [11, 30]]),
      P('ears', 1, 'accent', [[29, 22], [37 + S * 1.5, 25], [38 + S * 1.5, 32], [33, 31], [29, 30]]),
      E('legs', 2, 'accent2', [16, 37, 3.2, 1.8]), E('legs', 2, 'accent2', [24, 37, 3.2, 1.8]),
      E('body', 3, 'body', [20, 28, 9.5, 8.5]),
      E('body', 4, 'belly', [20, 30, 6.5, 6.5], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, cy, hrx, hry]),
      eyes('big', [15.5, cy - 0.5, 24.5]),
      P('head', 7, 'accent2', [[17, cy + 2.5], [23, cy + 2.5], [20, cy + 8]]),
    );
    return { cy, rx: hrx, ry: hry, bodyY: 28, noMouth: true, ownEars: true };
  },
};

// ---------- Merkmale ----------
function addEars(parts, kind, a) {
  const { cy, rx, ry } = a;
  const top = cy - ry;
  const L = 20 - rx;
  const R = 20 + rx;
  if (kind === 'point') {
    parts.push(
      P('ears', 1, 'body', [[L + 1, cy - ry * 0.2], [L + 1 - 2, top - 7], [L + rx * 0.7, top + 1]]),
      P('ears', 1, 'body', [[R - 1, cy - ry * 0.2], [R - 1 + 2, top - 7], [R - rx * 0.7, top + 1]]),
      P('ears', 2, 'accent', [[L + 2.4, top - 1.5], [L, top - 6.2], [L + 5, top - 1]], { ring: false }),
      P('ears', 2, 'accent', [[R - 2.4, top - 1.5], [R, top - 6.2], [R - 5, top - 1]], { ring: false }),
    );
  } else if (kind === 'round') {
    parts.push(
      E('ears', 1, 'body', [L + 1, top + 1.5, 3.8, 4.2]), E('ears', 1, 'body', [R - 1, top + 1.5, 3.8, 4.2]),
      E('ears', 2, 'accent', [L + 1, top + 2.2, 1.9, 2.4], { ring: false }), E('ears', 2, 'accent', [R - 1, top + 2.2, 1.9, 2.4], { ring: false }),
    );
  } else if (kind === 'horn') {
    parts.push(
      P('ears', 1, 'accent2', [[20 - rx * 0.6, top + 1.5], [20 - rx * 0.95, top - 8], [20 - rx * 0.15, top - 0.5]]),
      P('ears', 1, 'accent2', [[20 + rx * 0.6, top + 1.5], [20 + rx * 0.95, top - 8], [20 + rx * 0.15, top - 0.5]]),
    );
  } else if (kind === 'fin') {
    parts.push(
      P('ears', 1, 'accent', [[L + 1, cy - 2], [L - 6, cy - 7], [L - 5, cy + 2], [L + 1, cy + 3]]),
      P('ears', 1, 'accent', [[R - 1, cy - 2], [R + 6, cy - 7], [R + 5, cy + 2], [R - 1, cy + 3]]),
    );
  }
}

function addTail(parts, kind, a) {
  const y = a.bodyY + 4;
  if (kind === 'spike') {
    parts.push(P('tail', 0, 'accent', [[27, y + 2], [34, y - 3], [39, y - 11], [37, y - 1], [39, y + 4], [29, y + 5]]));
  } else if (kind === 'fluff') {
    parts.push(E('tail', 0, 'belly', [33, y, 5, 4.5]), E('tail', 1, 'accent2', [34.5, y - 1, 2, 2], { ring: false }));
  } else if (kind === 'zig') {
    parts.push(P('tail', 0, 'accent', [[27, y + 2], [32, y - 1], [29, y - 5], [36, y - 9], [33, y - 14], [39, y - 23], [38, y - 11], [40, y - 8], [34, y - 4], [36, y], [28, y + 5]]));
  } else if (kind === 'whip') {
    parts.push(P('tail', 0, 'accent', [[27, y + 3], [33, y + 5], [38, y + 2], [38, y - 5], [36, y - 3], [36, y], [32, y + 1], [27, y - 1]]));
  } else if (kind === 'fin') {
    parts.push(P('tail', 0, 'accent', [[27, y], [33, y - 3], [38, y - 10], [38, y], [39, y + 5], [33, y + 4], [27, y + 4]]));
  }
}

function addCrest(parts, kind, a) {
  const top = a.cy - a.ry;
  if (kind === 'spikes') {
    for (const i of [-1, 0, 1]) {
      parts.push(P('crest', 6, 'accent', [[20 + i * 4.2 - 2.2, top + 1.2], [20 + i * 4.2 + (i ? i * 0.8 : 0), top - 5.5 - (i === 0 ? 2.5 : 0)], [20 + i * 4.2 + 2.2, top + 1.2]]));
    }
  } else if (kind === 'gem') {
    parts.push(E('crest', 6, 'accent2', [20, top + 0.5, 2.4, 3.4]), E('crest', 7, '#ffffff', [19.3, top - 0.5, 0.8, 1.2], { ring: false }));
  } else if (kind === 'leaf') {
    parts.push(
      P('crest', 6, 'accent2', [[20, top + 1.5], [12, top - 1.5], [8, top - 7.5], [16, top - 6], [20, top - 2]]),
      P('crest', 6, 'accent2', [[20, top + 1.5], [28, top - 1.5], [32, top - 7.5], [24, top - 6], [20, top - 2]]),
    );
  } else if (kind === 'antenna') {
    parts.push(
      P('crest', 5, 'accent', [[19.2, top + 1], [19.6, top - 6], [20.4, top - 6], [20.8, top + 1]], { ring: false }),
      E('crest', 6, 'accent2', [20, top - 7, 2.6, 2.6]),
    );
  } else if (kind === 'flame') {
    parts.push(
      P('crest', 6, 'accent', [[15.5, top + 1.5], [16.5, top - 3.5], [18, top - 6], [20, top - 10], [22, top - 6], [23.5, top - 3.5], [24.5, top + 1.5]]),
      P('crest', 7, 'accent2', [[17.5, top + 1.5], [18.5, top - 2], [20, top - 5], [21.5, top - 2], [22.5, top + 1.5]], { ring: false }),
    );
  }
}

// ---------- Wesensart: Zusatzteile je Temperament ----------
function addTemperament(parts, spec, a, r, S) {
  if (spec.temperament === 'A') {                  // Steinplatten: Schulterplatten, Bauchbänder, Kopfkanten
    const y = a.bodyY;
    parts.push(
      P('body', 5, 'accent', [[13, y - 2], [18.5, y - 3], [18, y + 0.6], [12.5, y + 1.2]], { show: 'front' }),
      P('body', 5, 'accent', [[27, y - 2], [21.5, y - 3], [22, y + 0.6], [27.5, y + 1.2]], { show: 'front' }),
      P('body', 5, 'accent', [[14, y + 5], [26, y + 5], [25, y + 7.2], [15, y + 7.2]], { show: 'front', ring: false }),
    );
    for (let i = 0; i < 2 + S; i++) {
      const x = 12 + i * 5.5 + r() * 2;
      parts.push(P('body', 5, 'accent', [[x, y - 5.5], [x + 4.5, y - 6.2 - r()], [x + 5, y - 3], [x + 0.5, y - 2.4]], { show: 'back' }));
    }
    parts.push(
      P('crest', 6, 'accent', [[a.cy ? 20 - a.rx * 0.7 : 14, a.cy - a.ry + 1.6], [20 - a.rx * 0.1, a.cy - a.ry - 0.8], [20 - a.rx * 0.1, a.cy - a.ry + 2.4], [20 - a.rx * 0.7, a.cy - a.ry + 3.6]]),
      P('crest', 6, 'accent', [[20 + a.rx * 0.7, a.cy - a.ry + 1.6], [20 + a.rx * 0.1, a.cy - a.ry - 0.8], [20 + a.rx * 0.1, a.cy - a.ry + 2.4], [20 + a.rx * 0.7, a.cy - a.ry + 3.6]]),
    );
  } else if (spec.temperament === 'B') {          // Tempo: Rückenstacheln und Windstreifen
    const y = a.bodyY;
    for (let i = 0; i < 2 + S; i++) {
      const x = 14 + i * 4.5;
      parts.push(P('body', 5, 'accent', [[x - 2, y - 4], [x + 0.5, y - 9.5 - r() * 2], [x + 2.5, y - 4]], { show: 'back' }));
    }
    for (let i = 0; i < 3; i++) {
      const yy = a.cy + i * 4.5 + r() * 2;
      parts.push(P('tail', 0, 'belly', [[29 + i, yy], [39.5, yy - 0.6], [39.5, yy + 0.6]], { ring: false }));
    }
  } else {                                         // unstet: schwebende Splitter
    const n = 6 + S * 4;
    for (let i = 0; i < n; i++) {
      const left = i % 2 === 0;
      const x = left ? 1 + r() * 8 : 31 + r() * 8;
      const y = 6 + r() * 30;
      const s = 0.9 + r() * 1.5;
      parts.push(P('tail', 0, r() < 0.5 ? 'accent' : 'accent2', [[x, y], [x + s, y], [x + s, y + s], [x, y + s]], { ring: false }));
    }
  }
}

// ---------- Zusammenbauen ----------
export function makeLook(spec) {
  const r = rng(spec.seed ?? 1);
  const S = (spec.stage ?? 2) >= 3 ? 1 : 0;
  const colors = { ...makePalette(spec, r), ...(spec.colors ?? {}) };
  const parts = [];
  const build = BODY[spec.plan] ?? BODY.blob;
  const anchor = build(parts, { r, S, t: spec.temperament ?? 'A' });
  if (!anchor.ownEars) addEars(parts, spec.ears ?? 'none', anchor);
  addTail(parts, spec.tail ?? 'none', anchor);
  addCrest(parts, spec.crest ?? 'none', anchor);
  addTemperament(parts, spec, anchor, r, S);
  const tex = spec.temperament === 'A' ? 'stone' : 'grain';
  return { colors, parts, tex };
}

/** Kurzer Text aus Bauplan und Merkmalen: zwei Monster mit gleichem Text sehen sich zu ähnlich. */
export const signature = (spec) =>
  [spec.plan, spec.temperament, spec.ears ?? 'none', spec.tail ?? 'none', spec.crest ?? 'none', spec.stage >= 3 ? 3 : 2, spec.type].join('/');
