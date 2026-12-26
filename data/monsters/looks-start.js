// Aussehen der 14 ersten Monster, im Konzeptbild-Stil (große glänzende Augen, weiche Verläufe, klare Silhouetten).
// Der Grund für jedes Design steht im Pokédex (data/monsters/dex.js). Bausteine: kit.js

import { E, P, T, eyes, mouth, dots, TT, PP, EE, fan } from './kit.js';
// Die Tier-Körperformen (Glimmo, Tropfi, Laubi, Fluffo, Zappel, Kiesel, Pieps, Wolkina, Schemi) stehen in looks-tiere.js.

export const LOOKS_START = {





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
