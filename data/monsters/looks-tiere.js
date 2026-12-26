// Tier-Körperformen: jedes Monster stellt ein anderes Wesen dar (Salamander, Fisch, Hirsch, Schlange, Hai, Wolf, Kuh ...).
// Die meisten sind in Seitenansicht gezeichnet und schauen nach links (Einzel-Auge: eyes(..., [x, y], { facing: -1 })).
// Pokédex-Texte und der Grund für jedes Design: data/monsters/dex.js. Bausteine: kit.js

import { E, P, T, eyes, mouth, dots, TT, PP } from './kit.js';

const side = (kind, at, x = {}) => eyes(kind, at, { facing: -1, ...x });

export const LOOKS_TIERE = {
  // ---------- Glimmo: Feuer-Salamander ----------
  glimmo: {
    colors: { body: '#f08038', belly: '#ffe0a8', accent: '#ffd23c', accent2: '#d9402a', eye: '#0a0f24', rim: '#ffd070' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'body', [[28, 31], [33, 34.4], [37, 31], [37.4, 25]], 7, 2.4),
      P('tail', 1, 'accent2', [[35.4, 26], [37.2, 14.6], [39.2, 26]]),
      P('tail', 2, 'accent', [[36.2, 25.6], [37.2, 18.6], [38.4, 25.6]], { ring: false, norim: true }),
      T('legs', 0, 'accent2', [[19, 32], [19, 36], [17.4, 38.4]], 3.6, 2.4), T('legs', 0, 'accent2', [[31, 32], [32.4, 36], [31, 38.4]], 3.6, 2.4),
      T('legs', 1, 'body', [[27, 31], [28.4, 35], [26.4, 38.4]], 4.6, 3), T('legs', 1, 'body', [[15, 31], [14.6, 35], [12, 38.4]], 4.4, 3),
      ...[10.4, 12.2, 14].map((x) => T('legs', 2, 'belly', [[x, 38.4], [x - 0.6, 39.6]], 1, 0.2, { ring: false })),
      P('crest', 2, 'accent2', [[14, 24.6], [16.4, 17.4], [19, 24]]), P('crest', 2, 'accent2', [[19.4, 23.6], [22.4, 15.6], [25, 23.6]]), P('crest', 2, 'accent2', [[25.4, 24], [28.6, 17.6], [30.6, 25.6]]),
      P('crest', 3, 'accent', [[16, 23.6], [16.8, 19.4], [18.2, 23.2]], { ring: false }), P('crest', 3, 'accent', [[21.6, 23], [22.4, 18], [23.6, 23]], { ring: false }), P('crest', 3, 'accent', [[27.2, 23.6], [28.4, 19.6], [29.2, 24]], { ring: false }),
      E('body', 3, 'body', [21, 29, 11.6, 6.4]),
      E('body', 4, 'belly', [19.6, 31.8, 8.6, 3.2], { ring: false }),
      dots('body', 5, 'accent', [[17, 27, 0.8], [22, 26, 0.8], [26, 27.4, 0.8]], { ring: false }),
      P('ears', 4, 'accent2', [[13.4, 21], [18.6, 16.6], [16.6, 22.6], [19, 25.6], [14, 25.4]]),
      E('head', 5, 'body', [10, 24.4, 7, 5.8]), E('head', 6, 'body', [5.2, 26.4, 4.2, 3.2]),
      E('head', 7, 'belly', [8.6, 27.4, 4.2, 1.8], { ring: false }),
      dots('head', 8, '#3a1a1a', [[2.6, 25.8, 0.6]]),
      side('glossy', [9.6, 23], { s: 1.05, lid: 0.2 }), mouth('smile', [6.4, 28.6]),
    ],
  },

  // ---------- Tropfi: Tropfen-Fisch ----------
  tropfi: {
    colors: { body: '#4a90e2', belly: '#c4e6ff', accent: '#7fd0ff', accent2: '#2a5fb8', eye: '#0a0f24', rim: '#bff0ff' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 1, 'accent2', [[29, 19], [38.4, 8], [35.4, 20.6], [38.6, 33], [29, 24]]),
      P('tail', 2, 'accent', [[30.6, 20.6], [36, 13], [34, 21], [36.4, 29], [30.6, 23]], { ring: false }),
      P('crest', 2, 'accent2', [[13.6, 15.8], [19, 5.4], [26.6, 14.8]]), P('crest', 3, 'accent', [[16, 14.4], [19.2, 8.6], [23, 14]], { ring: false }),
      P('legs', 2, 'accent2', [[19.6, 29.4], [15.6, 36.6], [24, 30.6]]), P('legs', 2, 'accent2', [[25, 28.4], [24.6, 34], [30, 27.4]]),
      E('body', 3, 'body', [20, 22, 13.6, 8.8]), E('body', 3, 'body', [28.6, 22, 4, 4.6]),
      E('body', 4, 'belly', [18.6, 26, 10, 4.4], { ring: false }),
      dots('body', 5, 'accent', [[22, 17.6, 0.8], [25.4, 20.6, 0.8], [23, 24, 0.8], [27, 18.6, 0.7], [19.6, 20, 0.7]], { ring: false }),
      P('ears', 4, 'accent', [[16.6, 23.4], [10.6, 31], [18.8, 28.4]]),
      E('head', 5, 'body', [12.4, 21.6, 7.8, 7.6]),
      T('head', 6, 'accent2', [[16.6, 16.4], [18, 21.6], [16.6, 27]], 1.2, 1.2, { ring: false }),
      E('head', 6, 'belly', [8.2, 25, 3.4, 2], { ring: false }),
      side('glossy', [11, 19.6], { s: 1.15, lid: 0.1 }), mouth('dot', [5.8, 24.8]),
    ],
  },

  // ---------- Laubi: Sprossen-Hirschkalb ----------
  laubi: {
    colors: { body: '#7bbf5a', belly: '#e8f4c0', accent: '#2f9e44', accent2: '#8be35a', eye: '#0a0f24', rim: '#d8ff9a' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 1, 'accent2', [[31, 25.6], [37, 21.4], [35.6, 28.4]]),
      T('legs', 0, 'accent', [[17.4, 31], [17.8, 35], [17.2, 38.6]], 2.8, 1.8), T('legs', 0, 'accent', [[29, 31], [29.4, 35], [29.8, 38.6]], 2.8, 1.8),
      T('legs', 1, 'body', [[14, 31], [13.4, 35], [13.2, 38.6]], 3.2, 2), T('legs', 1, 'body', [[26, 31], [26.4, 35], [26.6, 38.6]], 3.2, 2),
      ...[13.2, 26.6, 17.2, 29.8].map((x) => E('legs', 2, '#3a3028', [x, 38.8, 1.4, 0.9], { ring: false })),
      E('body', 3, 'body', [22, 27.6, 10.4, 5.8]), E('body', 4, 'belly', [21, 30.4, 7.4, 2.6], { ring: false }),
      T('body', 3, 'body', [[14, 26.4], [11.6, 20], [10.8, 14.8]], 7.2, 5.4),
      dots('body', 5, '#f0ffd8', [[18, 24.4, 0.8], [22, 23.6, 0.8], [26, 24.8, 0.8], [20, 26.6, 0.7], [24.4, 27, 0.7]], { ring: false }),
      E('head', 5, 'body', [8.8, 12.4, 5.2, 4.6]), E('head', 6, 'belly', [4.8, 14.2, 3.2, 2.4]),
      dots('head', 8, '#2a2030', [[2.2, 13.6, 0.9]]),
      P('ears', 4, 'accent2', [[11.8, 10], [17.4, 5.4], [14.2, 12.4]]),
      T('crest', 3, 'accent', [[10.6, 8.4], [11.2, 3.6], [8.6, 0.8]], 1.8, 0.6), T('crest', 3, 'accent', [[11, 4.8], [14, 2.6]], 1.2, 0.5),
      E('crest', 4, 'accent2', [8.4, 1.6, 2.2, 1.3], { rot: -35 }), E('crest', 4, 'accent2', [14.4, 2.4, 2.2, 1.3], { rot: -20 }),
      side('glossy', [7.2, 11.6], { s: 1, lid: 0.1 }), mouth('dot', [3.8, 16]),
    ],
  },

  // ---------- Fluffo: geduckter Hase, Lauscher ----------
  fluffo: {
    colors: { body: '#c9a37a', belly: '#f6e8d0', accent: '#a67c52', accent2: '#f0a0a8', eye: '#0a0f24', rim: '#fff0d0' },
    soft: true, tex: 'speckle',
    parts: [
      E('tail', 1, 'belly', [33, 31, 3.6, 3.4]),
      T('ears', 1, 'accent', [[10.4, 17.6], [11.4, 8], [16.6, 2.8]], 3.6, 1.6),
      T('ears', 2, 'body', [[12, 17.8], [16.4, 8], [25, 3.4]], 4, 1.8), T('ears', 3, 'accent2', [[12.8, 17], [16.4, 9.4], [23, 4.8]], 2, 0.8, { ring: false }),
      T('legs', 1, 'body', [[11.4, 30], [10.4, 34], [8.4, 37.4]], 3.8, 2.6), E('legs', 2, 'body', [7.4, 37.6, 3, 1.4]),
      E('legs', 2, 'body', [26.4, 32.6, 6.2, 5.2]), E('legs', 3, 'body', [21, 37.4, 6, 1.8]),
      E('body', 3, 'body', [22, 29, 10.6, 7.6]), E('body', 4, 'belly', [18.6, 32.4, 6.6, 3.4], { ring: false }),
      E('head', 5, 'body', [9.4, 22.6, 6.8, 5.8]), E('head', 6, 'belly', [5, 24.6, 3.6, 2.6]),
      dots('head', 8, '#e8788c', [[2.4, 23.6, 1.1]]),
      P('head', 8, '#fffaf0', [[3.6, 26.2], [5.4, 26.2], [5.2, 28.4], [3.8, 28.4]], { sharp: true }),
      P('crest', 4, 'belly', [[11, 17.8], [14.4, 14.4], [15.4, 19.4]]),
      side('glossy', [7.6, 21], { s: 1.15, lid: 0.15 }),
    ],
  },

  // ---------- Zappel: Gewitter-Wiesel, langer Körper, Blitzschweif ----------
  zappel: {
    colors: { body: '#78d4f0', belly: '#f4fbff', accent: '#ffd23c', accent2: '#2a8ac0', eye: '#0a0f24', glow: '#fff3a0', rim: '#fff3a0' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 0, 'accent', [[27, 33], [32.4, 27.4], [30, 26], [35.6, 19], [33.2, 17.8], [39, 6.4], [34.4, 16.6], [37, 17.6], [31.4, 24.6], [33.6, 25.8], [28.6, 34]], { sharp: true, norim: true }),
      P('tail', 1, '#fffbe0', [[28.4, 32.6], [32.2, 28.2], [30.6, 27.2], [35, 20.6], [33.8, 19.8], [37.4, 10.6], [34.6, 18.4], [35.8, 19.4], [31.2, 25.6], [32.6, 26.4], [29.6, 32.8]], { sharp: true, ring: false, norim: true }),
      T('legs', 0, 'accent2', [[17, 33], [17, 36.6], [15.6, 38.4]], 3, 2), T('legs', 0, 'accent2', [[30, 34], [30.6, 37], [29.6, 38.4]], 3, 2),
      T('body', 3, 'body', [[12, 27], [20, 30], [28, 31.4]], 11, 9.4),
      T('body', 4, 'belly', [[13, 30], [20, 33], [27, 34]], 3.6, 3.2, { ring: false }),
      T('legs', 1, 'accent2', [[13, 32], [12, 36], [10.6, 38.4]], 3.6, 2.2), T('legs', 1, 'accent2', [[25, 34], [24.6, 37], [23, 38.4]], 3.6, 2.2),
      E('ears', 3, 'body', [8, 18.8, 2.6, 2.8]),
      E('head', 5, 'body', [8.4, 23.4, 6.6, 5.6]), E('head', 6, 'belly', [6.2, 25.6, 4, 2.8], { ring: false }),
      E('ears', 6, 'body', [11.8, 19, 2.8, 3]), E('ears', 7, 'accent', [11.8, 19.4, 1.4, 1.6], { ring: false }),
      dots('head', 8, '#1a1a28', [[3.4, 24.8, 1]]), dots('head', 7, 'accent', [[11.6, 26.6, 1.6]], { ring: false }),
      P('crest', 4, 'accent', [[9, 18.6], [10, 13.2], [11.4, 17.6], [13.6, 14], [13.4, 18.8]], { sharp: true }),
      side('glossy', [7, 22.4], { s: 1.1, lid: 0.25 }), mouth('smile', [4.8, 27.4]),
    ],
  },

  // ---------- Kiesel: Fels-Schildkröte ----------
  kiesel: {
    colors: { body: '#a39a8a', belly: '#e0d6c0', accent: '#6e6558', accent2: '#e8a040', eye: '#0a0f24', rim: '#ffe0b0' },
    soft: true, tex: 'stone',
    parts: [
      T('tail', 1, 'body', [[34, 32], [37, 34], [38.4, 36.6]], 3.4, 0.8),
      E('legs', 1, 'accent', [19, 36, 3.6, 2.4]), E('legs', 1, 'accent', [24.6, 36, 3.6, 2.4]),
      E('legs', 2, 'body', [13.4, 35.4, 4.4, 3.2]), E('legs', 2, 'body', [29.6, 35.4, 4.4, 3.2]),
      E('body', 2, 'belly', [22, 32.4, 12, 3.4]),
      E('body', 3, 'body', [22, 25.4, 13.4, 10.4]),
      E('body', 4, 'accent', [22, 19, 5, 2.6], { ring: false }), E('body', 4, 'accent', [14, 25, 3.4, 4.4], { ring: false, rot: 12 }), E('body', 4, 'accent', [30, 25, 3.4, 4.4], { ring: false, rot: -12 }), E('body', 4, 'accent', [22, 28, 5, 3], { ring: false }),
      T('body', 5, 'belly', [[12.4, 20.6], [22, 22.4], [31.6, 20.6]], 0.9, 0.9, { ring: false, norim: true }),
      P('crest', 5, 'accent2', [[18.6, 16.6], [20.6, 8.6], [23, 16.6]]), P('crest', 5, 'accent2', [[24.6, 17.6], [27.6, 11.4], [28.6, 18.6]]), P('crest', 5, 'accent2', [[14.4, 19.2], [14.4, 12.4], [18, 17.6]]),
      T('head', 4, 'body', [[10.6, 30], [7.4, 28.4], [5.6, 26.6]], 5.4, 4.8),
      E('ears', 4, 'body', [8.4, 22.6, 1.8, 1.8]),
      E('head', 5, 'body', [5.8, 26.4, 4.8, 4.2]),
      side('glossy', [4.8, 25.2], { s: 0.95, lid: 0.55 }), mouth('dot', [3.2, 28.6]),
    ],
  },

  // ---------- Pieps: kleiner Singvogel im Profil ----------
  pieps: {
    colors: { body: '#6ac0f0', belly: '#fff4e0', accent: '#f09838', accent2: '#3a7ac8', eye: '#0a0f24', rim: '#d0f0ff' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 1, 'accent2', [[28, 26], [38.6, 30], [37, 34.6], [27, 31.4]]), T('tail', 2, 'body', [[28, 28], [36, 31.4]], 1.2, 0.6, { ring: false }),
      T('legs', 1, 'accent', [[19.4, 33], [18.6, 36.6], [16.8, 38.6]], 1.8, 1.2), T('legs', 1, 'accent', [[24, 33], [24, 36.6], [22.2, 38.6]], 1.8, 1.2),
      T('legs', 2, 'accent', [[16.8, 38.4], [14.6, 39]], 1.2, 0.6, { ring: false }), T('legs', 2, 'accent', [[22.2, 38.4], [20, 39]], 1.2, 0.6, { ring: false }),
      E('body', 3, 'body', [22, 26.4, 9.4, 8.2]), E('body', 4, 'belly', [19.4, 29.2, 6.2, 5], { ring: false }),
      E('ears', 5, 'accent2', [24.6, 26, 6.4, 3.6], { rot: 24 }),
      E('head', 5, 'body', [13, 17.6, 6.6, 6.2]),
      P('head', 6, 'accent', [[7.4, 16.6], [1.6, 19.2], [7.6, 21.2]]),
      P('crest', 4, 'accent2', [[11.6, 12.4], [13, 6.4], [15, 11], [17.6, 8.2], [16.8, 13.4]]),
      side('glossy', [10.6, 16.4], { s: 1.15, lid: 0.05 }),
    ],
  },

  // ---------- Wolkina: Nebel-Rochen mit Eisflügeln ----------
  wolkina: {
    colors: { body: '#e8f0ff', belly: '#ffffff', accent: '#a0b8f0', accent2: '#f0a0c8', eye: '#0a0f24', rim: '#c8e4ff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'body', [[20, 27], [22.4, 31.4], [17.4, 35.4], [20.6, 39]], 3.2, 0.5),
      ...PP('ears', 1, 'accent', [[18, 15], [1.4, 19.4], [4, 24.4], [10, 26.4], [19, 26]]),
      ...TT('ears', 2, '#e8f4ff', [[17, 17.4], [8, 20.6], [3.4, 22]], 1, 0.3, { ring: false }),
      ...TT('ears', 2, '#e8f4ff', [[17, 21.4], [10, 24], [6.4, 25]], 1, 0.3, { ring: false }),
      ...TT('legs', 2, 'body', [[17, 26], [15.6, 31], [13.6, 34.4]], 2.8, 0.6),
      E('body', 3, 'body', [20, 21.4, 6.4, 6.4]), E('body', 4, 'belly', [20, 24, 4.2, 3.6], { ring: false }),
      E('head', 5, 'body', [20, 14.8, 7, 6]),
      ...TT('crest', 3, 'accent', [[16.6, 10], [14.6, 5.6], [15.6, 3]], 2, 0.4),
      dots('head', 7, 'accent2', [[13.4, 17.8, 1.7], [26.6, 17.8, 1.7]], { ring: false }),
      eyes('glossy', [16.2, 14.8, 23.8], { s: 1.1, lid: 0, iris: '#6a7ad8' }), mouth('dot', [20, 19.4]),
    ],
  },

  // ---------- Schemi: Dachboden-Fledermaus ----------
  schemi: {
    colors: { body: '#6a5a9a', belly: '#9a88d0', accent: '#2a1f4a', accent2: '#ffe05a', eye: '#ffe05a', rim: '#b8a8ff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 1, 'accent', [[20, 31], [22, 35], [25.6, 36.6]], 2, 0.5),
      ...PP('ears', 1, 'accent', [[15.6, 19], [1.4, 9], [3.6, 16.4], [0.8, 22.6], [6.4, 25.4], [4.4, 31.6], [11.4, 28.6], [15.4, 29]]),
      ...TT('ears', 2, 'body', [[15.4, 20], [6, 13], [1.6, 10]], 1, 0.4, { ring: false }),
      ...TT('ears', 2, 'body', [[15, 22.6], [6, 22.6], [1.4, 22.8]], 1, 0.4, { ring: false }),
      ...TT('ears', 2, 'body', [[15, 25.6], [8, 28.6], [4.6, 31.4]], 1, 0.4, { ring: false }),
      ...TT('legs', 2, 'body', [[17.6, 31], [16, 35], [15.4, 38]], 2.8, 1.6),
      ...[16, 17.4, 14.6].map((x) => T('legs', 3, 'accent2', [[x, 37.6], [x - 0.4, 39.2]], 0.9, 0.2, { ring: false })),
      ...[24, 22.6, 25.4].map((x) => T('legs', 3, 'accent2', [[x, 37.6], [x + 0.4, 39.2]], 0.9, 0.2, { ring: false })),
      E('body', 3, 'body', [20, 25.4, 5.8, 7.6]), E('body', 4, 'belly', [20, 26.8, 3.6, 5.6], { ring: false, show: 'front' }),
      ...PP('crest', 3, 'body', [[14.8, 13], [11.4, 1.6], [19, 9.4]]), ...PP('crest', 4, 'accent', [[15.6, 12], [13.6, 5], [18, 9.8]], { ring: false }),
      E('head', 5, 'body', [20, 16, 6.8, 6]),
      eyes('glossy', [16.8, 16.2, 23.2], { s: 1.15, lid: 0.4, base: '#ffe86a', iris: '#ffb020' }), mouth('fangs', [20, 20.8]),
    ],
  },

  // ---------- Rankviper: Efeu-Natter, aufgerichtet mit Haube ----------
  rankviper: {
    colors: { body: '#4a9a52', belly: '#e8f0b0', accent: '#e8d048', accent2: '#2a6a3a', eye: '#0a0f24', glow: '#ffe86a', rim: '#d8ff9a' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 1, 'body', [[38, 35.4], [36.2, 38.2], [30, 38.6]], 1.4, 4.6),
      T('legs', 2, 'body', [[30, 38], [18, 39], [8, 37.4], [7, 33], [13, 30.6]], 6.6, 6.6),
      T('body', 3, 'body', [[13, 30.6], [26, 28.6], [31, 23.6], [24, 19.4], [16, 20]], 6.6, 6),
      T('body', 4, 'body', [[16, 20], [10, 15.6], [9, 10]], 6, 5.2),
      T('legs', 3, 'belly', [[28, 38.4], [18, 39.2], [9, 37.6]], 2.2, 2.2, { ring: false, norim: true }),
      dots('body', 5, 'accent', [[22, 28.4, 1.1], [29.6, 25, 1.1], [26, 20.4, 1.1], [18, 20.4, 1.1], [12.4, 17.6, 1], [11.6, 31, 1], [10, 36, 1.1], [20, 38.6, 1.1]], { ring: false }),
      dots('body', 5, 'accent2', [[26, 28.4, 0.9], [30.8, 21.6, 0.9], [20, 19.8, 0.9], [14, 18, 0.8]], { ring: false }),
      P('head', 4, 'accent2', [[1.8, 13], [9, 2.6], [16.2, 13], [12, 17.6], [6, 17.6]]),
      P('head', 5, 'accent', [[4.8, 12.6], [9, 6.4], [13.2, 12.6], [9, 15.6]], { ring: false }),
      E('head', 6, 'body', [9, 9.6, 4.6, 4]),
      T('head', 7, '#e8405a', [[9, 13.2], [9, 16.8], [7.6, 18.6]], 0.8, 0.4, { ring: false }), T('head', 7, '#e8405a', [[9, 16.8], [10.4, 18.6]], 0.6, 0.3, { ring: false }),
      eyes('glossy', [7, 9, 11], { s: 0.75, lid: 0.7, base: '#ffe86a', iris: '#d08010' }),
    ],
  },

  // ---------- Zangor: Hirschkäfer mit Zangen-Kiefern ----------
  zangor: {
    colors: { body: '#2f5a52', belly: '#6a8a70', accent: '#c8a040', accent2: '#1c2f2c', eye: '#0a0f24', glow: '#ffe070', rim: '#9ff0d8' },
    soft: true, tex: 'speckle', punch: 1.15,
    parts: [
      ...TT('legs', 1, 'accent2', [[15, 26], [8, 26], [4, 31], [3.4, 36.6]], 2.6, 1.2),
      ...TT('legs', 1, 'accent2', [[15, 30], [8.6, 33], [6.4, 37.8]], 2.6, 1.2),
      ...TT('legs', 1, 'accent2', [[16, 22], [9.4, 20.6], [5.4, 24]], 2.4, 1.2),
      E('tail', 2, 'accent2', [20, 37.8, 3.8, 1.6]),
      E('body', 3, 'body', [20, 28.6, 10.6, 10]),
      T('body', 5, 'accent2', [[20, 20], [20, 38]], 0.9, 0.9, { ring: false }),
      E('body', 5, 'belly', [15.4, 25, 2.4, 4.6], { ring: false, rot: 14 }), E('body', 5, 'belly', [24.6, 25, 2.4, 4.6], { ring: false, rot: -14 }),
      E('body', 4, 'body', [20, 19.8, 7.6, 4.4]),
      ...TT('ears', 3, 'accent2', [[18.6, 10.6], [16.4, 6], [17.6, 2.6]], 1, 0.5),
      ...TT('crest', 4, 'accent', [[17.6, 13.6], [10.6, 10.6], [10, 4.6], [14.2, 2.6]], 3.4, 1),
      ...PP('crest', 5, 'accent', [[10.6, 9.6], [14.2, 9.6], [11.8, 6.6]], { sharp: true }),
      E('head', 5, 'accent2', [20, 14.4, 5.6, 4.4]),
      eyes('glossy', [17.4, 14.4, 22.6], { s: 0.75, lid: 0.5, base: '#ffe070', iris: '#e0a020' }),
    ],
  },

  // ---------- Nachtfang: Mondwolf ----------
  nachtfang: {
    colors: { body: '#3a4468', belly: '#8a94c0', accent: '#e8e4ff', accent2: '#1e2440', eye: '#0a0f24', glow: '#ffe45a', rim: '#b8c8ff' },
    soft: true, tex: 'speckle', punch: 1.15,
    parts: [
      T('tail', 0, 'body', [[30, 27], [36, 27.4], [38.6, 33], [36.4, 38]], 5.8, 1.6), E('tail', 1, 'accent', [36.8, 36.8, 1.4, 2], { rot: 30, ring: false }),
      T('legs', 0, 'accent2', [[16, 30], [16.4, 35], [15, 38.6]], 3.4, 2), T('legs', 0, 'accent2', [[28, 30], [29, 35], [28.6, 38.6]], 3.4, 2),
      T('legs', 1, 'body', [[12, 29], [11, 34], [8.6, 38.6]], 4, 2.4), T('legs', 1, 'body', [[25, 30], [24.6, 35], [23, 38.6]], 4, 2.4),
      E('legs', 2, 'body', [7.8, 38.4, 2.6, 1.2]), E('legs', 2, 'body', [22.4, 38.4, 2.6, 1.2]),
      E('body', 3, 'body', [22, 26.4, 11, 6.6]), E('body', 4, 'body', [13.4, 27, 6.4, 6.6]),
      E('body', 4, 'belly', [22, 30.2, 8, 2.8], { ring: false }),
      P('crest', 2, 'accent', [[10, 19], [13, 12.4], [16, 18.4], [19, 13], [22, 19.6], [25, 15.4], [27.4, 22], [17, 26.4], [11, 24.6]]),
      P('head', 6, 'body', [[1.6, 21.4], [6, 17.6], [12, 18.4], [12, 24.4], [6, 24.6]]),
      E('head', 5, 'body', [9.4, 20.4, 5.8, 5]),
      dots('head', 8, '#1a1a28', [[2.4, 21.8, 1]]),
      P('ears', 4, 'body', [[8, 16.4], [8.6, 8.2], [13.4, 15.4]]), P('ears', 3, 'accent2', [[12.4, 15.8], [15.2, 8.8], [17.6, 16]]),
      E('head', 7, 'accent', [8.6, 15.8, 1.2, 2], { ring: false, rot: 20 }),
      side('fierce', [8.4, 19.6]), mouth('fangs', [5.6, 23.6]),
    ],
  },

  // ---------- Rüdan: treuer Hofhund ----------
  ruedan: {
    colors: { body: '#c89a5e', belly: '#f6e6c8', accent: '#8a5a30', accent2: '#d94a4a', eye: '#0a0f24', glow: '#ffd23c', rim: '#ffe8c0' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'body', [[30, 26], [34, 22], [35.6, 15.6]], 4.2, 1.8),
      T('legs', 0, 'accent', [[17, 31], [17.4, 35.4], [16, 38.6]], 3.4, 2.4), T('legs', 0, 'accent', [[30, 31], [31, 35.4], [30, 38.6]], 3.4, 2.4),
      T('legs', 1, 'body', [[13, 30], [12.4, 35], [10.6, 38.6]], 4.2, 3), T('legs', 1, 'body', [[26, 31], [26, 35], [24.4, 38.6]], 4.2, 3),
      E('legs', 2, 'belly', [10, 38.4, 2.8, 1.3]), E('legs', 2, 'belly', [24, 38.4, 2.8, 1.3]),
      E('body', 3, 'body', [21.6, 27.6, 10.4, 6.6]), E('body', 4, 'belly', [18, 31.4, 7, 2.8], { ring: false }),
      E('head', 5, 'body', [9.8, 20, 6.2, 5.6]), E('head', 6, 'belly', [4.6, 22.6, 3.8, 2.8]),
      E('head', 6, 'accent', [9.6, 17.4, 3, 2.4], { ring: false }),
      dots('head', 8, '#1a1a28', [[1.8, 21.8, 1.4]]),
      P('head', 7, '#ff8aa0', [[5, 25], [6.6, 25], [6.2, 28.6], [5, 27.6]]),
      E('ears', 4, 'accent', [14, 21.8, 2.8, 5], { rot: -12 }),
      T('head', 7, 'accent2', [[15, 23.4], [16.6, 28.4]], 2.2, 2.2, { ring: false }), dots('head', 8, 'glow', [[16.2, 29.6, 1]], { ring: false }),
      side('glossy', [8.2, 19.2], { s: 1.1, lid: 0.1 }),
    ],
  },

  // ---------- Kuhloss: massige Weide-Kuh ----------
  kuhloss: {
    colors: { body: '#fafafa', belly: '#f0d8d8', accent: '#2a2a34', accent2: '#f090a0', eye: '#0a0f24', glow: '#ffd23c', rim: '#ffffff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'body', [[33, 22], [36.2, 28], [35.4, 33.4]], 1.8, 1.2), E('tail', 1, 'accent', [35.4, 35, 1.6, 2.2]),
      T('legs', 0, 'body', [[17, 31], [17, 35], [16.6, 38.6]], 4.4, 3.6), T('legs', 0, 'body', [[31.6, 31], [32, 35], [31.6, 38.6]], 4.4, 3.6),
      T('legs', 1, 'body', [[12, 31], [11.6, 35], [11, 38.6]], 4.8, 4), T('legs', 1, 'body', [[27, 31], [27.4, 35], [27, 38.6]], 4.8, 4),
      ...[11, 27, 16.6, 31.6].map((x) => E('legs', 2, 'accent', [x, 38.8, 2, 0.9], { ring: false })),
      E('body', 2, 'accent2', [25, 33, 3.4, 2.6]),
      E('body', 3, 'body', [21.6, 25.6, 13, 8.4]),
      E('body', 4, 'accent', [16, 22.6, 4, 3], { ring: false, rot: 20 }), E('body', 4, 'accent', [27, 26, 4.4, 3.4], { ring: false }), E('body', 4, 'accent', [22, 31, 3, 2], { ring: false }),
      E('ears', 4, 'body', [12.6, 18.6, 3, 1.6], { rot: -20 }), E('ears', 5, 'accent2', [12.6, 18.8, 1.6, 0.8], { ring: false, rot: -20 }),
      T('crest', 3, '#e8d8a0', [[9.4, 16.6], [8, 12.6], [10.8, 11.6]], 2, 0.8),
      E('head', 5, 'body', [8, 21.4, 5.8, 5.6]), E('head', 6, 'accent2', [4.2, 24, 3.6, 3.2]),
      E('head', 6, 'accent', [9.8, 19.6, 2.4, 2.6], { ring: false }),
      dots('head', 8, '#8a3a4a', [[3, 24.4, 0.6], [5.4, 24.6, 0.6]]),
      E('head', 7, 'glow', [12.6, 27.4, 1.7, 2], {}),
      side('glossy', [7.8, 20.2], { s: 1.05, lid: 0.1 }),
    ],
  },

  // ---------- Zackosaur: Panzer-Dino mit Rückenplatten ----------
  zackosaur: {
    colors: { body: '#7a9a52', belly: '#d8e0a0', accent: '#e8742a', accent2: '#4a6a34', eye: '#0a0f24', rim: '#e8ffb0' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 1, 'body', [[28, 28], [34, 29.4], [38, 25], [38.6, 19.4]], 9, 2.4),
      P('tail', 2, '#efe6c8', [[36.6, 21.4], [39.6, 16.6], [39.8, 22.6]]), P('tail', 2, '#efe6c8', [[35.6, 26.4], [39.4, 26.4], [36.4, 29.8]]),
      T('legs', 0, 'accent2', [[17, 31], [17.6, 35], [17, 38.6]], 5.4, 4.4), T('legs', 0, 'accent2', [[32, 31], [32.4, 35], [32, 38.6]], 5.4, 4.4),
      T('legs', 1, 'body', [[12, 31], [11, 35], [10.6, 38.6]], 6, 5), T('legs', 1, 'body', [[27, 31], [27.6, 35], [27, 38.6]], 6, 5),
      ...[10.6, 27, 17, 32].map((x) => E('legs', 2, 'belly', [x, 38.8, 2.4, 0.9], { ring: false })),
      ...[[14, 21], [19, 18.4], [24, 18.4], [29, 21.4]].map(([x, y], i) => P('crest', 2, 'accent', [[x - 3.2, y + 3.6], [x, y - 6 - (i === 1 || i === 2 ? 1 : 0)], [x + 3.2, y + 3.6]])),
      E('body', 3, 'body', [21, 27, 13, 8.2]), E('body', 4, 'belly', [19, 31, 9, 3.6], { ring: false }),
      dots('body', 5, 'accent2', [[16, 25, 1], [21, 24, 1], [26, 25, 1], [19, 28, 0.8], [24, 28.4, 0.8]], { ring: false }),
      T('head', 4, 'body', [[10, 25], [7, 23.4], [5.4, 23.4]], 7, 5.4),
      E('ears', 4, 'accent', [9.8, 20.4, 1.6, 2.2]),
      E('head', 5, 'body', [5.4, 23.6, 4.8, 3.8]), P('head', 6, 'accent2', [[1, 25], [3, 22.2], [4.2, 26.6]]),
      side('glossy', [5.8, 22.4], { s: 0.9, lid: 0.45 }), mouth('dot', [2.8, 26.2]),
    ],
  },

  // ---------- Donnerwyrm: Gewitter-Drache, lang und schlangenartig ----------
  donnerwyrm: {
    colors: { body: '#2f6fb8', belly: '#e8f0ff', accent: '#ffd23c', accent2: '#1a3f78', eye: '#0a0f24', glow: '#fff3a0', rim: '#a8d8ff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 1, 'body', [[32, 33], [36, 35], [38.6, 38.2]], 4, 0.8), P('tail', 2, 'accent', [[35.4, 35], [38.6, 32.4], [38, 37]]),
      T('legs', 1, 'accent2', [[12, 29.4], [10.4, 33.4], [8, 35.6]], 3, 1.6), T('legs', 1, 'accent2', [[24, 32], [24, 36], [22, 38]], 3, 1.6),
      ...[[8, 35.6], [22, 38]].map(([x, y]) => T('legs', 2, 'accent', [[x, y], [x - 1.8, y + 1.2]], 1, 0.2, { ring: false })),
      T('body', 3, 'body', [[10.6, 15], [6.4, 22], [10, 29.4], [20, 31.4], [30, 28.6], [34, 33.6]], 7.4, 4.8),
      T('body', 4, 'belly', [[11.8, 16], [8.2, 22], [11.2, 28.6], [20, 30.6], [29, 28]], 2.4, 2, { ring: false, norim: true }),
      P('crest', 2, 'accent', [[3.6, 20.4], [0.8, 17], [2.6, 24.4]]), P('crest', 2, 'accent', [[4.4, 27.6], [0.6, 28.4], [4.6, 31.6]]),
      P('crest', 2, 'accent', [[14, 26.4], [14.6, 22], [18.6, 25.6]]), P('crest', 2, 'accent', [[24, 24], [27.4, 19.6], [28, 26]]),
      P('crest', 6, 'accent', [[26, 17], [29, 11.6], [27.6, 11.4], [31.6, 4.6], [28.6, 11], [30.2, 11.4]], { sharp: true, norim: true }),
      P('head', 6, 'body', [[0.8, 10.8], [5, 7.8], [9, 8.4], [9, 13.8], [5, 14]]),
      E('head', 5, 'body', [9.4, 10.6, 6.2, 5]),
      T('head', 7, 'accent', [[3, 12.4], [0.6, 16.2], [1.6, 20]], 0.9, 0.3, { ring: false }),
      T('crest', 3, 'accent2', [[10.6, 6], [12, 2], [16, 1.2]], 1.8, 0.6), T('crest', 3, 'accent2', [[12, 3.2], [13.2, 0.4]], 1.2, 0.4),
      P('ears', 4, 'accent', [[13.4, 9.4], [18.6, 6.4], [16.6, 12.4]]),
      side('glossy', [8.2, 9.6], { s: 0.95, lid: 0.55, base: '#fff3a0', iris: '#ffb020' }), mouth('fangs', [4.4, 12.6]),
    ],
  },

  // ---------- Sägehai: Hai mit Sägen-Schnauze ----------
  saegehai: {
    colors: { body: '#6a86a8', belly: '#e8f0f8', accent: '#3a5070', accent2: '#ffffff', eye: '#0a0f24', rim: '#c8e8ff' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 1, 'accent', [[29, 19], [38.4, 8], [35.4, 20.6], [38.6, 33], [29, 24]]),
      P('crest', 2, 'accent', [[17, 15], [23.4, 5.4], [27.4, 15.4]]),
      P('legs', 2, 'accent', [[22.6, 27.4], [19, 33.6], [27.6, 28.4]]), P('legs', 2, 'accent', [[27.6, 26.8], [28.6, 32], [32, 26]]),
      E('body', 3, 'body', [20, 21, 13.2, 7.4]), E('body', 3, 'body', [28.4, 21.6, 4, 3.6]),
      E('body', 4, 'belly', [18.6, 24.4, 10, 3.6], { ring: false }),
      ...[0, 1.6, 3.2].map((d) => T('body', 5, 'accent', [[14 + d, 17.6], [15 + d, 21], [14 + d, 24.6]], 0.9, 0.9, { ring: false })),
      P('ears', 4, 'accent', [[14, 23.4], [9.4, 31.4], [18.4, 27.6]]),
      T('head', 6, 'belly', [[7, 21], [3, 21.6], [0.6, 21.8]], 4.6, 1.4),
      ...[2.2, 4.4, 6.6].flatMap((x) => [P('head', 7, '#ffffff', [[x - 1, 23.2], [x, 25.8], [x + 1, 23]], { sharp: true }), P('head', 7, '#ffffff', [[x - 1, 20.4], [x, 17.8], [x + 1, 20.2]], { sharp: true, show: 'both' })]),
      E('head', 5, 'body', [11.6, 20.6, 7.6, 6]),
      side('glossy', [9.4, 18.8], { s: 0.9, lid: 0.6 }),
    ],
  },

  // ---------- Sturzaar: Adler im Sturzflug ----------
  sturzaar: {
    colors: { body: '#7a5a3a', belly: '#f0e4c8', accent: '#e8b028', accent2: '#3a2a1c', eye: '#0a0f24', rim: '#ffe0a0' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 1, 'accent2', [[15.6, 30], [24.4, 30], [27, 38.6], [20, 36.6], [13, 38.6]]),
      ...PP('ears', 1, 'accent2', [[15, 17], [1, 6], [0.6, 14], [3, 15.4], [2.6, 22], [6, 22.6], [7, 28], [15, 25]]),
      ...PP('ears', 2, 'body', [[15.6, 17.6], [6, 11.4], [5.6, 16.4], [7.8, 17.4], [15, 23]]),
      ...TT('legs', 3, 'accent', [[16.4, 29], [15.4, 34], [13, 37.6]], 3.4, 1.6),
      ...[[12, 38.4, 10.8, 39.6], [13.2, 38.4, 13, 39.8], [14.4, 38, 15, 39.4]].flatMap(([x1, y1, x2, y2]) => [T('legs', 4, 'accent', [[x1, y1], [x2, y2]], 1, 0.2, { ring: false }), T('legs', 4, 'accent', [[40 - x1, y1], [40 - x2, y2]], 1, 0.2, { ring: false })]),
      E('body', 3, 'body', [20, 24, 7, 9.6]), E('body', 4, 'belly', [20, 26, 5, 7], { ring: false }),
      dots('body', 5, 'body', [[18, 24, 0.8], [22, 24, 0.8], [20, 27, 0.8], [18, 29.6, 0.7], [22, 29.6, 0.7]], { ring: false }),
      ...PP('crest', 3, 'belly', [[15, 9.4], [13, 4.4], [18, 8]]),
      E('head', 5, 'belly', [20, 13.4, 6, 5.4]),
      P('head', 7, 'accent', [[17.4, 15.4], [20, 22.6], [22.6, 15.4], [20, 13.6]]),
      eyes('glossy', [16.6, 12.8, 23.4], { s: 0.95, lid: 0.85, base: '#ffd23c', iris: '#e07010' }),
    ],
  },
};
