// Entwicklungs-Stufen der drei Starter (Glimmo, Tropfi, Laubi). Jede Stufe baut auf dem Körper der Vorstufe auf
// (gleiche Silhouette, damit man den Wandel erkennt), wird aber umgeformt und bekommt neue Teile:
//   Flammolch / Magmador   (Salamander -> Lava-Drache)
//   Flutlachs / Tidenwal   (Fisch -> Meeres-Gigant)
//   Sprossbock / Eichenkönig (Hirschkalb -> Waldkönig)
// Bausteine: kit.js. Aussehen der Vorstufen: looks-tiere.js. Pokédex mit Grund: dex-starter.js

import { E, P, T, V, eyes, mouth, dots } from './kit.js';
import { LOOKS_TIERE } from './looks-tiere.js';

const side = (kind, at, x = {}) => eyes(kind, at, { facing: -1, ...x });

/**
 * Formt ein Aussehen um: streckt/staucht um den Punkt (ax, ay). sx = breiter/schmaler, sy = höher/flacher.
 * Alle Teile (Ellipsen, Vielecke, Röhren, Punkte, Augen, Mund) werden mitgenommen.
 */
export function reshape(look, { sx = 1, sy = 1, ax = 20, ay = 39 }, { colors = {}, keep = () => true, extra = [], ...rest } = {}) {
  const X = (x) => ax + (x - ax) * sx;
  const Y = (y) => ay + (y - ay) * sy;
  const k = (sx + sy) / 2;
  const pt = ([x, y]) => [X(x), Y(y)];
  const parts = look.parts.filter(keep).map((p) => {
    if (p.t === 'e') return { ...p, c: [X(p.c[0]), Y(p.c[1]), p.c[2] * sx, p.c[3] * sy] };
    if (p.t === 'p' || p.t === 'vein') return { ...p, pts: p.pts.map(pt) };
    if (p.t === 'tube') return { ...p, pts: p.pts.map(pt), w: p.w.map((w) => w * k) };
    if (p.t === 'dots') return { ...p, pts: p.pts.map(([x, y, r]) => [X(x), Y(y), r * k]) };
    if (p.t === 'eyes') return { ...p, at: p.at.length === 3 ? [X(p.at[0]), Y(p.at[1]), X(p.at[2])] : [X(p.at[0]), Y(p.at[1])], s: (p.s ?? 1) * k };
    if (p.t === 'mouth') return { ...p, at: [X(p.at[0]), Y(p.at[1])] };
    return p;
  });
  return { ...look, ...rest, colors: { ...look.colors, ...colors }, parts: [...parts, ...extra] };
}

const G = LOOKS_TIERE.glimmo;
const TR = LOOKS_TIERE.tropfi;
const L = LOOKS_TIERE.laubi;

export const LOOKS_STARTER = {
  // ---------- Flammolch: Glimmo wird länger, bekommt Hörner und eine größere Schwanzflamme ----------
  flammolch: reshape(G, { sx: 0.96, sy: 1.18 }, {
    colors: { body: '#e4582a', belly: '#ffd9a0', accent: '#ffc43c', accent2: '#a62a1c', rim: '#ffb860', glow: '#ffd060' },
    extra: [
      T('ears', 5, 'accent2', [[9.4, 18.6], [10.2, 13.4], [8.4, 9.6]], 2.4, 0.4),
      T('ears', 5, 'accent2', [[12.6, 18.2], [14.4, 13.8], [13.2, 10.2]], 2, 0.4),
      T('ears', 6, 'accent', [[9.6, 17.4], [10.2, 14], [9, 11.4]], 1, 0.2, { ring: false, norim: true }),
      P('tail', 3, 'accent', [[35, 24], [37.2, 8], [39, 24]], { ring: false, norim: true }),
      V('body', 6, [[14, 28], [18, 24.4], [22, 27.2], [26, 24.6]], 0.8, 0.4),
    ],
  }),

  // ---------- Magmador: Lava-Drache, dunkler Fels, glühende Risse, Schulterplatten und Hörnerkrone ----------
  magmador: reshape(G, { sx: 0.97, sy: 1.12, ay: 39.5 }, {
    colors: { body: '#4a2a2a', belly: '#9a4a2a', accent: '#ff8a1c', accent2: '#2a1616', rim: '#ff6a1a', glow: '#ffc040', eye: '#0a0a12' },
    soft: false, punch: 1.25, tex: 'grain',
    extra: [
      // Hörnerkrone
      T('ears', 5, 'accent2', [[8.4, 19.4], [8, 13], [5.6, 8.4]], 3, 0.4),
      T('ears', 5, 'accent2', [[12.6, 19], [14.4, 12.6], [13, 8]], 2.6, 0.4),
      T('ears', 6, 'accent', [[8.6, 17.6], [8.4, 13.4], [7, 10.6]], 1.2, 0.2, { ring: false, norim: true }),
      // Schulterplatten und Rückenzacken
      P('crest', 7, 'accent2', [[14, 25.4], [16, 17], [20, 24.4], [18, 27.4]]),
      P('crest', 7, 'accent2', [[21, 24.4], [25, 16.4], [28.4, 25.4], [24, 27.6]]),
      // Glutkern und Lavarisse
      E('body', 6, 'accent', [20, 29.6, 3.6, 3], { ring: false, norim: true }),
      E('body', 7, '#ffd870', [20, 29.6, 1.8, 1.4], { ring: false, norim: true }),
      V('body', 7, [[13, 31], [16, 34], [19, 31.6]], 1, 0.4), V('body', 7, [[24, 31.6], [28, 34.4], [31, 33]], 1, 0.4),
      P('tail', 3, 'accent', [[34.6, 22], [36.8, 5], [38.8, 22]], { ring: false, norim: true }),
      P('tail', 4, '#ffd870', [[35.8, 20], [36.8, 10], [37.8, 20]], { ring: false, norim: true }),
    ],
  }),

  // ---------- Flutlachs: Tropfi wird zum kräftigen Lachs mit Hakenkiefer und Doppel-Rückenflosse ----------
  flutlachs: reshape(TR, { sx: 1, sy: 1.16, ay: 24 }, {
    colors: { body: '#2f72d4', belly: '#dcf2ff', accent: '#5fd8ff', accent2: '#1c4aa6', rim: '#c8f4ff' },
    extra: [
      P('crest', 3, 'accent2', [[24, 8.4], [30.4, 1.6], [29, 11.4]]),
      P('crest', 4, 'accent', [[25.6, 9], [29.4, 4], [28.4, 10.6]], { ring: false }),
      P('legs', 3, 'accent', [[20, 30], [24.6, 38], [27.4, 29.6]]),
      P('head', 7, 'accent2', [[5.4, 26.2], [2.6, 28.8], [6.8, 28]], { ring: false }),
    ],
  }),

  // ---------- Tidenwal: Meeres-Gigant mit Flossenkrone, Stoßzahn und leuchtenden Gezeiten-Adern ----------
  tidenwal: reshape(TR, { sx: 1, sy: 1.2, ay: 25 }, {
    colors: { body: '#1f4a9c', belly: '#b8e0f4', accent: '#4fe0e8', accent2: '#12296a', rim: '#7ae8ff', glow: '#6ff4ff' },
    soft: false, punch: 1.25, tex: 'grain',
    extra: [
      P('crest', 5, 'accent2', [[8, 11.4], [10.4, 3.4], [14, 10]]),
      P('crest', 5, 'accent2', [[12.4, 9.4], [16.6, 1.4], [19.6, 8.6]]),
      P('crest', 6, 'accent', [[11, 8.2], [12, 6], [13, 8]], { ring: false, norim: true }),
      P('legs', 4, 'accent2', [[19, 31], [23, 39], [28, 30]]),
      T('head', 7, 'belly', [[5, 25.6], [2, 29.4], [1.6, 34]], 2.4, 0.3),
      V('body', 7, [[14, 18], [19, 16.6], [24, 18.6], [28, 22]], 1, 0.4), V('body', 7, [[12, 27], [18, 29], [24, 28]], 0.9, 0.4),
    ],
  }),

  // ---------- Sprossbock: Laubi wächst zum Jungbock: größeres Geweih mit Blättern ----------
  sprossbock: reshape(L, { sx: 0.94, sy: 0.94, ax: 20, ay: 39 }, {
    colors: { body: '#6eae4c', belly: '#ecf4c4', accent: '#27883a', accent2: '#9be856', rim: '#d8ff9a' },
    extra: [
      T('crest', 5, 'accent', [[9.4, 7.6], [6.4, 4.4], [3.4, 5.2]], 1.4, 0.4),
      T('crest', 5, 'accent', [[13.4, 7.8], [16.4, 4.4], [19.8, 5.4]], 1.4, 0.4),
      E('crest', 6, 'accent2', [3.2, 5, 2.2, 1.3], { rot: 20 }), E('crest', 6, 'accent2', [20, 5.4, 2.4, 1.4], { rot: -20 }),
      E('body', 6, 'accent', [20, 25, 4.4, 1.8], { ring: false }),
    ],
  }),

  // ---------- Eichenkönig: Waldkönig mit Geweih wie eine Baumkrone, Rindenfell und Moos ----------
  eichenkoenig: reshape(L, { sx: 0.9, sy: 0.9, ax: 20, ay: 39.4 }, {
    colors: { body: '#7a5530', belly: '#e0cf9c', accent: '#2f7a34', accent2: '#8be35a', rim: '#e8ffb0', glow: '#c8ff7a' },
    soft: false, punch: 1.2, tex: 'grain',
    extra: [
      T('crest', 5, 'body', [[9.6, 8.4], [5.4, 5.4], [2.4, 6.8]], 1.8, 0.4),
      T('crest', 5, 'body', [[13.2, 8.6], [17.6, 5.2], [21.4, 6.4]], 1.8, 0.4),
      T('crest', 5, 'body', [[7.2, 6.2], [5.6, 2.4]], 1.2, 0.4), T('crest', 5, 'body', [[18, 5.6], [19, 2]], 1.2, 0.4),
      ...[[2.8, 6.4], [5.6, 2.2], [19.2, 1.8], [21.8, 6.2], [11.4, 1.6]].map(([x, y]) => E('crest', 6, 'accent2', [x, y, 2.4, 1.5], { rot: -25 })),
      E('body', 6, 'accent', [22, 22.4, 6, 2.2], { ring: false }), E('body', 7, 'accent2', [19.4, 21.6, 2.2, 0.9], { ring: false, norim: true }),
      E('body', 6, 'accent', [26, 25.6, 3, 1.4], { ring: false }),
    ],
  }),
};
