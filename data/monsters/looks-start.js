// Aussehen der 14 ersten Monster, im Konzeptbild-Stil (große glänzende Augen, weiche Verläufe, klare Silhouetten).
// Der Grund für jedes Design steht im Pokédex (data/monsters/dex.js). Bausteine: kit.js

import { E, P, T, eyes, mouth, dots, TT, PP, EE, fan } from './kit.js';

export const LOOKS_START = {
  // ---------- Glimmo: Lagerfeuer-Funke mit Ohren, Flammenschwanz ----------
  glimmo: {
    colors: { body: '#f08038', belly: '#ffe0a8', accent: '#ffd23c', accent2: '#d9402a', eye: '#0a0f24', rim: '#ffd070' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'accent2', [[26, 35], [33.4, 35], [37.4, 27], [35.4, 17], [36.6, 9]], 9, 0.6),
      T('tail', 1, 'accent', [[27, 34.6], [32.8, 34], [35.6, 27], [34, 19], [35.6, 12]], 5.4, 0.4, { norim: true }),
      T('tail', 2, '#fff2b0', [[28, 34], [32, 33], [34.4, 27.4], [33.4, 21.6]], 2.6, 0.3, { ring: false, norim: true }),
      ...PP('ears', 1, 'body', [[12, 12.6], [9.6, 1.6], [18, 8.2]]),
      ...PP('ears', 2, 'accent2', [[12.8, 11], [11.4, 4.6], [15.6, 8.4]], { ring: false }),
      ...EE('legs', 2, 'body', [14, 36, 4.6, 2.9]),
      E('body', 3, 'body', [20, 27.4, 8.6, 9.4]),
      E('body', 4, 'belly', [20, 29.2, 5.2, 6.6], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[12.4, 22.4], [9, 27.4], [10.4, 31.4]], 3.8, 2.8),
      ...[[10.4, 32.2], [29.6, 32.2]].map(([x, y]) => E('body', 5, 'body', [x, y, 2.6, 2.2])),
      E('head', 5, 'body', [20, 15.2, 9, 7.8]),
      E('head', 6, 'belly', [20, 18.6, 5.6, 3.6], { ring: false, show: 'front' }),
      P('crest', 4, 'accent', [[17.6, 8.8], [20, 1.4], [22.4, 8.8]]),
      P('crest', 5, '#fff2b0', [[18.8, 8.6], [20, 4.4], [21.2, 8.6]], { ring: false, norim: true }),
      eyes('glossy', [16, 15, 24], { s: 1.05, lid: 0.3 }), mouth('smile', [20, 19.6]),
    ],
  },

  // ---------- Tropfi: fallender Tropfen, spitzer Scheitel, Flossen als Spritzer ----------
  tropfi: {
    colors: { body: '#4a90e2', belly: '#c4e6ff', accent: '#7fd0ff', accent2: '#2a5fb8', eye: '#0a0f24', rim: '#bff0ff' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 0, 'accent2', [[27, 33], [34, 30.4], [38, 36], [32, 38.4], [27, 37]]),
      ...PP('ears', 1, 'accent2', [[11.6, 17.4], [2.8, 12.6], [5.4, 19.8], [2.6, 26.4], [11.4, 25]]),
      ...PP('ears', 2, 'accent', [[10.6, 18.6], [5.4, 15.6], [6.8, 20], [5, 23.4], [10.4, 23.6]], { ring: false }),
      ...EE('legs', 2, 'accent2', [14, 36.6, 4.8, 2.6]),
      E('body', 3, 'body', [20, 28.4, 9.2, 9.2]),
      E('body', 4, 'belly', [20, 30.4, 5.8, 6.8], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[12, 24], [8.4, 28.4], [10, 32]], 3.8, 2.8),
      E('head', 5, 'body', [20, 17.2, 8.8, 8]),
      P('crest', 6, 'body', [[16, 11], [20, 0.8], [24, 11]]),
      E('head', 7, 'accent', [17, 8.6, 1.5, 2.2], { ring: false, rot: 16 }),
      dots('body', 7, 'accent', [[14, 26, 0.9], [26.6, 31, 0.8], [15.6, 33, 0.7]], { ring: false }),
      eyes('glossy', [15.8, 17.4, 24.2], { s: 1.1, lid: 0.1 }), mouth('smile', [20, 22]),
    ],
  },

  // ---------- Laubi: Knospe, die im Frühling aufgeht ----------
  laubi: {
    colors: { body: '#5cc05a', belly: '#d6f5b0', accent: '#2f9e44', accent2: '#8be35a', eye: '#0a0f24', rim: '#d8ff9a' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'accent', [[26, 35], [33, 36], [37, 31], [34.6, 26.6]], 3.4, 1.2),
      E('tail', 1, 'accent2', [34.2, 25.6, 2.4, 2], { rot: 30 }),
      ...PP('ears', 1, 'accent2', [[11.4, 16], [3.4, 10.4], [3, 17], [8.4, 20.4]]),
      ...EE('legs', 2, 'accent', [14, 36.4, 4.8, 2.8]),
      E('body', 3, 'body', [20, 28.6, 9, 8.8]),
      E('body', 4, 'belly', [20, 30.2, 5.6, 6.4], { ring: false, show: 'front' }),
      dots('body', 5, 'accent', [[13.6, 27, 1.2], [26.6, 29, 1.3], [15.6, 33.6, 0.9], [25, 24.4, 1]], { ring: false }),
      ...TT('body', 4, 'body', [[12, 24.4], [8.6, 28.6], [10.2, 32]], 3.8, 2.8),
      E('head', 5, 'body', [20, 17, 9.2, 8]),
      P('crest', 3, 'accent', [[19.4, 10], [8.6, 3.6], [9.4, 9], [15.4, 12.4]]),
      P('crest', 3, 'accent2', [[20.6, 10], [31.4, 3.6], [30.6, 9], [24.6, 12.4]]),
      P('crest', 4, 'accent2', [[19, 9.6], [20, 0.8], [21, 9.6]]),
      T('crest', 5, 'accent', [[20, 9.6], [20.2, 5.4]], 0.9, 0.5, { ring: false }),
      eyes('glossy', [15.8, 17.4, 24.2], { s: 1.1, lid: 0.2 }), mouth('smile', [20, 21.6]),
    ],
  },

  // ---------- Fluffo: Lauscher mit weichem Fell und kleinen Zähnen ----------
  fluffo: {
    colors: { body: '#c9a37a', belly: '#f6e8d0', accent: '#a67c52', accent2: '#f0a0a8', eye: '#0a0f24', rim: '#fff0d0' },
    soft: true, tex: 'speckle',
    parts: [
      E('tail', 1, 'belly', [30.6, 34, 3.8, 3.6]),
      ...EE('ears', 2, 'body', [13.4, 9.6, 3.4, 8.8], { rot: -10 }),
      ...EE('ears', 3, 'accent2', [13.6, 10, 1.6, 6.4], { ring: false, rot: -10 }),
      ...EE('legs', 2, 'body', [13.4, 36.4, 5.6, 2.7]),
      E('body', 3, 'body', [20, 29, 9.2, 8.8]),
      E('body', 4, 'belly', [20, 30.6, 6, 6.8], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[12, 25], [8.8, 29.4], [10.8, 32.6]], 3.8, 2.8),
      E('head', 5, 'body', [20, 18.2, 9.4, 7.8]),
      P('head', 6, 'belly', [[8.2, 21], [11.8, 19], [14, 24.4], [10.4, 25.4]], { ring: false }),
      P('head', 6, 'belly', [[31.8, 21], [28.2, 19], [26, 24.4], [29.6, 25.4]], { ring: false }),
      E('head', 6, 'belly', [20, 22, 4.6, 3.2], { ring: false, show: 'front' }),
      dots('head', 8, '#e8788c', [[20, 20.4, 1.1]], { show: 'front' }),
      P('head', 8, '#fffaf0', [[18.8, 22.4], [21.2, 22.4], [21, 24.8], [19, 24.8]], { sharp: true }),
      eyes('glossy', [15.4, 17.6, 24.6], { s: 1.1, lid: 0.15 }),
    ],
  },

  // ---------- Zappel: Gewitternacht-Marder, Schweif ist ein erstarrter Blitz ----------
  zappel: {
    colors: { body: '#78d4f0', belly: '#f4fbff', accent: '#ffd23c', accent2: '#2a8ac0', eye: '#0a0f24', glow: '#fff3a0', rim: '#fff3a0' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 0, 'accent', [[24, 36], [32, 29.6], [29.4, 27.6], [37.6, 19.4], [34.4, 17.6], [39, 6.4], [32.6, 16.6], [35.4, 18.2], [26.6, 25.6], [29.2, 27], [22, 33.6]], { sharp: true, norim: true }),
      P('tail', 1, '#fffbe0', [[26, 34.4], [31.6, 30.4], [29.6, 28.6], [36, 21.2], [34.4, 20.2], [37, 11.6], [33.8, 19], [35.4, 20.2], [28.6, 26.8], [30.6, 28], [27, 33.6]], { sharp: true, ring: false, norim: true }),
      ...PP('ears', 1, 'body', [[10, 13], [6.6, 4.6], [15.6, 8.4]]),
      ...PP('ears', 2, 'accent', [[11, 11.8], [9, 7.2], [13.6, 9.6]], { ring: false }),
      ...EE('legs', 2, 'accent2', [14.4, 36.8, 4, 2.2]),
      E('body', 3, 'body', [20.6, 29.4, 8.6, 8]),
      E('body', 4, 'belly', [20.4, 30.6, 5.4, 6.2], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[12.8, 25.4], [9.6, 29.8], [11.2, 33.4]], 3.4, 2.6),
      E('head', 5, 'body', [20, 18.2, 9.8, 7.6]),
      E('head', 6, 'belly', [20, 21.4, 5.4, 3.6], { ring: false, show: 'front' }),
      dots('head', 7, 'accent', [[11.4, 21.6, 1.7], [28.6, 21.6, 1.7]], { ring: false, show: 'front' }),
      P('crest', 4, 'accent', [[18, 11.6], [17, 5.4], [19.6, 8.6], [21, 3.2], [22.4, 9.2], [24.4, 6], [23.4, 12]], { sharp: true }),
      dots('head', 8, '#1a1a28', [[20, 20.4, 1.1]], { show: 'front' }),
      eyes('glossy', [15.4, 17.8, 24.6], { s: 1.1, lid: 0.3 }), mouth('smile', [20, 23.4]),
    ],
  },

  // ---------- Ampero: Pfützen-Frosch mit Blitzableiter-Antennen ----------
  ampero: {
    colors: { body: '#3a6fd8', belly: '#ffe05a', accent: '#ffd23c', accent2: '#1e3f94', eye: '#0a0f24', glow: '#fff3a0', rim: '#a8d0ff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'accent', [[27, 35], [32.6, 34.4], [35.6, 29.6]], 2.4, 0.5, { norim: true }),
      ...TT('ears', 2, 'accent2', [[14.6, 11], [11, 5], [10, 2.6]], 1.4, 0.9),
      E('ears', 3, 'accent', [10, 2.8, 2.4, 2.4], { norim: true }), E('ears', 3, 'accent', [30, 2.8, 2.4, 2.4], { norim: true }),
      E('legs', 2, 'accent2', [10, 33.4, 6, 4.4]), E('legs', 2, 'accent2', [30, 33.4, 6, 4.4]),
      ...[-2.4, 0, 2.4].flatMap((d) => [E('legs', 3, 'body', [6.4 + d * 1.4, 37.2, 1.7, 1.3]), E('legs', 3, 'body', [33.6 - d * 1.4, 37.2, 1.7, 1.3])]),
      E('body', 3, 'body', [20, 28.4, 10.4, 8.8]),
      E('body', 4, 'belly', [20, 30.6, 6.6, 6.4], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[11, 25.4], [7.6, 29.4], [9.4, 32.6]], 3.6, 2.6),
      E('head', 5, 'body', [20, 19.4, 11, 7.2]),
      ...EE('head', 6, 'body', [14.2, 12.8, 4.4, 4]),
      T('head', 7, '#1e2a50', [[12.4, 23.6], [20, 25.6], [27.6, 23.6]], 0.8, 0.8, { ring: false }),
      eyes('glossy', [14.2, 13, 25.8], { s: 0.95, lid: 0.25 }),
    ],
  },

  // ---------- Kiesel: Bachkiesel mit Ohren, speichert Wärme ----------
  kiesel: {
    colors: { body: '#a39a8a', belly: '#e0d6c0', accent: '#6e6558', accent2: '#e8a040', eye: '#0a0f24', rim: '#ffe0b0' },
    soft: true, tex: 'stone',
    parts: [
      E('tail', 0, 'body', [31, 35, 3.6, 3]),
      ...EE('ears', 2, 'body', [11.4, 11.6, 4, 4.4]),
      ...EE('ears', 3, 'accent2', [11.6, 12, 2, 2.4], { ring: false }),
      ...EE('legs', 2, 'accent', [13.8, 36.4, 5.2, 2.7]),
      E('body', 3, 'body', [20, 25.8, 12.6, 12.4]),
      E('body', 4, 'belly', [20, 29.4, 7.6, 7.8], { ring: false, show: 'front' }),
      T('body', 5, 'accent', [[11.6, 17.4], [14.4, 21], [12.6, 25.4]], 0.9, 0.4, { ring: false, norim: true }),
      T('body', 5, 'accent', [[28, 31], [25.6, 34], [28.4, 36.4]], 0.9, 0.4, { ring: false, norim: true }),
      ...TT('body', 4, 'body', [[9.6, 22.4], [6.6, 27.6], [9.4, 31.6]], 5, 4),
      E('head', 5, 'body', [20, 18.6, 9.6, 7.4]),
      P('crest', 4, 'accent2', [[17.6, 11.4], [19.4, 6], [20.6, 10.2], [22.4, 5.6], [23.2, 11.6]], { sharp: true }),
      eyes('glossy', [15.8, 18.6, 24.2], { s: 1.05, lid: 0.55 }), mouth('dot', [20, 22.6]),
    ],
  },

  // ---------- Brockus: Geröllhaufen-Riese, Platten wie Schichten, Kristalle wo Blitze einschlugen ----------
  brockus: {
    colors: { body: '#8a8f98', belly: '#c8ccd4', accent: '#5a5f68', accent2: '#58d0c8', eye: '#0a0f24', rim: '#a0f0e8' },
    soft: true, tex: 'stone', punch: 1.1,
    parts: [
      P('tail', 0, 'accent', [[27, 34], [36, 35.4], [37.6, 38], [27, 38]], { sharp: true }),
      ...PP('legs', 2, 'body', [[6.6, 38.4], [7.4, 29], [17, 29], [17.4, 38.4]], { sharp: true }),
      ...PP('legs', 3, 'accent', [[6.6, 38.4], [6.9, 35.6], [17.3, 35.6], [17.4, 38.4]], { sharp: true, ring: false }),
      P('body', 3, 'body', [[8.6, 17], [31.4, 17], [33.4, 31.6], [6.6, 31.6]], { sharp: true }),
      P('body', 4, 'belly', [[13.6, 22.6], [26.4, 22.6], [27.2, 30.6], [12.8, 30.6]], { ring: false, show: 'front', sharp: true }),
      ...PP('body', 5, 'body', [[3.4, 15.6], [12.4, 14], [14, 22], [4.2, 23]], { sharp: true }),
      ...PP('crest', 6, 'accent2', [[6.4, 15.2], [7.6, 7.6], [10.6, 14.6]], { norim: true }),
      ...PP('crest', 6, 'accent2', [[10, 14.4], [12.2, 9.4], [13.4, 14.4]], { norim: true }),
      ...PP('body', 4, 'body', [[2.4, 22.6], [10.4, 21.4], [10.6, 31.4], [3.2, 32.2]], { sharp: true }),
      ...PP('body', 6, 'body', [[2.2, 31], [10.8, 30.4], [11, 38.2], [3, 38.4]], { sharp: true }),
      E('head', 5, 'body', [20, 11.8, 7.4, 6]),
      P('head', 6, 'accent', [[13.4, 9.6], [26.6, 9.6], [25.6, 7.8], [14.4, 7.8]], { sharp: true, ring: false }),
      ...PP('ears', 4, 'body', [[14.8, 8.4], [12.8, 2.4], [18, 6.4]]),
      eyes('glossy', [16.6, 12.4, 23.4], { s: 0.9, lid: 0.7 }), mouth('dot', [20, 16]),
    ],
  },

  // ---------- Pieps: rundes Küken in Himmelsfarben ----------
  pieps: {
    colors: { body: '#6ac0f0', belly: '#fff4e0', accent: '#f09838', accent2: '#3a7ac8', eye: '#0a0f24', rim: '#d0f0ff' },
    soft: true, tex: 'speckle',
    parts: [
      ...[-1, 0, 1].map((d) => T('tail', 1, 'accent2', [[20 + d * 2, 33], [20 + d * 4, 36.4], [20 + d * 5.2, 38.4]], 2.8, 0.5)),
      ...TT('legs', 2, 'accent', [[16.6, 34.6], [16.2, 37.4], [14.6, 38.8]], 1.8, 1.1),
      ...TT('legs', 2, 'accent', [[16.6, 34.6], [16.8, 37.8], [15.8, 39.2]], 1.2, 0.8),
      E('body', 3, 'body', [20, 27.6, 9.6, 9.2]),
      E('body', 4, 'belly', [20, 29.4, 6.4, 6.6], { ring: false, show: 'front' }),
      ...EE('ears', 4, 'accent2', [10.2, 27, 3.8, 6.6], { rot: 14 }),
      E('head', 5, 'body', [20, 16.6, 9.2, 8.2]),
      P('head', 7, 'accent', [[18.2, 19.6], [20, 23.4], [21.8, 19.6]], { sharp: false }),
      P('crest', 4, 'accent2', [[18, 9.4], [18.6, 3.2], [20.4, 8], [22.4, 4.2], [22.4, 9.6]]),
      eyes('glossy', [15.4, 16.4, 24.6], { s: 1.1, lid: 0.05 }),
    ],
  },

  // ---------- Wolkina: Morgennebel, der an Kristallen gefriert, Eisflügel ----------
  wolkina: {
    colors: { body: '#e8f0ff', belly: '#ffffff', accent: '#a0b8f0', accent2: '#f0a0c8', eye: '#0a0f24', rim: '#c8e4ff' },
    soft: true, tex: 'speckle',
    parts: [
      ...TT('tail', 0, 'body', [[24, 35], [30, 37], [35.4, 34]], 4.4, 0.8),
      ...PP('ears', 1, 'accent', [[11.6, 15.4], [2.6, 5.4], [1.4, 13.6], [5.4, 17.6], [2.6, 25.4], [11.4, 24]]),
      ...TT('ears', 2, '#e8f4ff', [[11, 16.4], [5.4, 10.6]], 0.9, 0.3, { ring: false }),
      ...TT('ears', 2, '#e8f4ff', [[11, 19], [5.2, 18.6]], 0.9, 0.3, { ring: false }),
      ...TT('legs', 2, 'body', [[15, 33], [13, 36.6], [11, 38.6]], 4, 1.4),
      E('body', 3, 'body', [20, 27, 8.6, 9.8]),
      E('body', 4, 'belly', [20, 29, 5.4, 7], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 15.8, 9, 8]),
      ...PP('crest', 4, 'accent', [[15.4, 9], [14.4, 3.2], [18, 7.2]]),
      P('crest', 4, 'accent', [[18.4, 8], [20, 1.4], [21.6, 8]]),
      dots('head', 7, 'accent2', [[12, 20.4, 1.7], [28, 20.4, 1.7]], { ring: false, show: 'front' }),
      eyes('glossy', [15.6, 16.2, 24.4], { s: 1.1, lid: 0, iris: '#6a7ad8' }), mouth('dot', [20, 20.6]),
    ],
  },

  // ---------- Schemi: Dachboden-Schatten, nur die Augen leuchten ----------
  schemi: {
    colors: { body: '#6a5a9a', belly: '#9a88d0', accent: '#2a1f4a', accent2: '#ffe05a', eye: '#ffe05a', rim: '#b8a8ff' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'accent', [[26, 33], [33, 33.6], [37, 28.6], [35, 23]], 4.6, 0.6),
      ...PP('ears', 2, 'body', [[11.6, 11.4], [8, 0.8], [17, 7.2]]),
      ...PP('ears', 3, 'accent', [[12.6, 10], [10.2, 4.4], [15.4, 7.6]], { ring: false }),
      P('legs', 2, 'body', [[10.4, 31], [11.4, 38.4], [14.8, 34.6], [18, 38.8], [21, 34.6], [24, 38.8], [27, 34.6], [29.6, 38.4], [29.6, 31]]),
      E('body', 3, 'body', [20, 27, 9.8, 9.2]),
      E('body', 4, 'belly', [20, 29, 5.6, 6.2], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[11.6, 22.4], [6.4, 26.4], [5.8, 32]], 3.6, 1.2),
      ...[[5.8, 32.6], [34.2, 32.6]].flatMap(([x]) => [-1.4, 0, 1.4].map((d) => T('body', 5, 'accent2', [[x + d, 32.4], [x + d * 1.5, 35]], 1, 0.2, { ring: false }))),
      E('head', 5, 'body', [20, 16.4, 10.2, 8.4]),
      eyes('glossy', [15, 16.4, 25], { s: 1.35, lid: 0.55, base: '#ffe86a', iris: '#ffb020' }),
      mouth('fangs', [20, 22.4]),
    ],
  },

  // ---------- Nebuli: Irrlicht, eine leuchtende Kugel verspricht den Weg ----------
  nebuli: {
    colors: { body: '#4a4070', belly: '#7e72b8', accent: '#ffb840', accent2: '#a0f0e0', eye: '#0a0f24', glow: '#fff0c0', rim: '#a0f0e0' },
    soft: true, tex: 'speckle',
    parts: [
      ...TT('tail', 0, 'body', [[24, 33], [31, 36], [36, 33]], 5, 0.7),
      ...PP('ears', 1, 'accent', [[11.6, 18.4], [2.6, 13], [4.4, 20.4], [2, 27], [11, 25.4]]),
      ...TT('legs', 2, 'body', [[15.6, 33], [13.4, 36.6], [11.8, 38.8]], 4.4, 1.2),
      E('body', 3, 'body', [20, 28, 8.6, 9.2]),
      E('body', 4, 'belly', [20, 30, 5.4, 6.4], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 18, 9, 7.8]),
      T('crest', 3, 'accent', [[20, 11], [19, 6.6], [21, 4.2]], 0.9, 0.6, { ring: false }),
      E('crest', 2, '#ffe9b0', [21, 4.6, 4.4, 4.4], { ring: false, norim: true }),
      E('crest', 4, 'accent', [21, 4.6, 3, 3], { norim: true }),
      E('crest', 5, '#fffbe8', [20.4, 3.8, 1.2, 1.2], { ring: false, norim: true }),
      eyes('glossy', [15.8, 18.2, 24.2], { s: 1.1, lid: 0.2, iris: '#e8a020' }), mouth('dot', [20, 22.4]),
    ],
  },

  // ---------- Moosling: gemütlicher Pilz mit Hut als Schirm ----------
  moosling: {
    colors: { body: '#c8a878', belly: '#f4e8d0', accent: '#d8483c', accent2: '#ffffff', eye: '#0a0f24', rim: '#ffe8c0' },
    soft: true, tex: 'speckle',
    parts: [
      E('tail', 0, 'accent', [31, 34.6, 3.2, 2.4]),
      dots('tail', 1, 'accent2', [[30.4, 34, 0.7], [32, 35, 0.6]], { ring: false }),
      ...EE('ears', 2, '#6a9a4a', [10.6, 19.4, 3, 2.2], { rot: -20 }),
      ...EE('legs', 2, 'belly', [14.4, 36.8, 5, 2.4]),
      E('body', 3, 'body', [20, 29.6, 8.6, 8.6]),
      E('body', 4, 'belly', [20, 31, 5.4, 6.2], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[12.4, 26], [9, 30], [10.6, 33.4]], 3.6, 2.6),
      E('head', 5, 'body', [20, 21.6, 8, 5.8]),
      P('crest', 6, 'belly', [[8.6, 17.4], [31.4, 17.4], [27, 20], [13, 20]], { ring: false }),
      E('crest', 7, 'accent', [20, 11.6, 14.6, 8.2]),
      ...[[13, 10, 2.2], [20, 6.2, 2.6], [27.4, 10.4, 2.2], [17.4, 13.6, 1.6], [23.6, 13.6, 1.8], [10.6, 14.6, 1.3], [30, 14.4, 1.3]].map(([x, y, r]) => E('crest', 8, 'accent2', [x, y, r, r * 0.8], { ring: false })),
      eyes('glossy', [16, 22, 24], { s: 1, lid: 0.2 }), mouth('dot', [20, 25.2]),
    ],
  },

  // ---------- Quallo: Qualle, die in den Himmel gestiegen ist ----------
  quallo: {
    colors: { body: '#f090c0', belly: '#ffe0f0', accent: '#c05898', accent2: '#80e8f0', eye: '#0a0f24', rim: '#ffd8f0' },
    soft: true, tex: 'speckle',
    parts: [
      T('tail', 0, 'accent2', [[24, 24], [30, 28], [28, 33], [33, 37], [36.6, 35]], 2.4, 0.5),
      ...[[12, 22, 9, 38.6], [16.6, 24, 14.6, 39], [23.4, 24, 25.4, 39], [28, 22, 31, 38.6]].map(([x1, y1, x2, y2], i) =>
        T('legs', 1, i % 2 ? 'accent' : 'body', [[x1, y1], [(x1 + x2) / 2 + (i % 2 ? 3 : -3), (y1 + y2) / 2], [x2, y2]], 2.8, 0.5)),
      ...PP('ears', 2, 'accent2', [[10.6, 16.4], [4.4, 18.4], [6, 23.4], [11, 21.6]]),
      E('body', 3, 'belly', [20, 22.6, 7.4, 4.8]),
      E('head', 5, 'body', [20, 13, 13, 9.4]),
      E('head', 6, 'belly', [20, 18.2, 11, 3.4], { ring: false, show: 'front' }),
      ...[[12, 12, 2.4], [28, 14, 2], [23, 7, 2.6], [16, 6.4, 1.6]].map(([x, y, r]) => E('crest', 7, '#ffd8ec', [x, y, r, r], { ring: false, norim: true })),
      dots('head', 7, 'accent2', [[8.6, 18, 0.8], [31.4, 18, 0.8], [20, 3.6, 0.8]], { ring: false }),
      eyes('glossy', [15.8, 14, 24.2], { s: 1.15, lid: 0, iris: '#a050c0' }), mouth('dot', [20, 18.6]),
    ],
  },
};
