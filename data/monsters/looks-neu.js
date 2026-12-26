// Aussehen der zehn Monster der zweiten Runde (Format: siehe looks.js).
// Kleine Helfer sparen Schreibarbeit: E = Ellipse, P = Vieleck.

const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
const eyes = (kind, at) => ({ r: 'head', t: 'eyes', layer: 7, kind, at });
const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 7, kind, at });
const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
const cheeks = (col, y = 22, rx = 2, ry = 1.5) => [
  E('head', 6, col, [11.5, y, rx, ry], { ring: false, show: 'front' }),
  E('head', 6, col, [28.5, y, rx, ry], { ring: false, show: 'front' }),
];

export const LOOKS_NEU = {
  // ---------- Zappel: himmelblauer Elektro-Marder mit gelbem Blitz-Schweif ----------
  zappel: {
    colors: { body: '#78d4f0', belly: '#f4fbff', accent: '#ffd23c', accent2: '#2a8ac0', eye: '#12303f' },
    parts: [
      // dicker Blitz-Schweif in Z-Form
      P('tail', 0, 'accent', [[27, 34], [33, 33], [36, 26], [31, 25], [37, 14], [39, 15], [35, 23], [40, 23], [34, 36], [27, 37]]),
      // runde Ohren mit gelber Mitte
      E('ears', 1, 'body', [10, 10, 4.6, 5.4]),
      E('ears', 1, 'body', [30, 10, 4.6, 5.4]),
      E('ears', 2, 'accent', [10, 11, 2.3, 3], { ring: false }),
      E('ears', 2, 'accent', [30, 11, 2.3, 3], { ring: false }),
      E('legs', 2, 'accent2', [14, 37, 4, 2.3]),
      E('legs', 2, 'accent2', [26, 37, 4, 2.3]),
      E('body', 3, 'body', [20, 29, 9, 8.5]),
      E('body', 4, 'belly', [20, 31, 5.8, 6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [10.5, 29, 2.4, 3.6]),
      E('body', 4, 'body', [29.5, 29, 2.4, 3.6]),
      P('body', 5, 'accent', [[17, 22], [23, 22], [20, 27], [23, 27], [17, 35], [19, 29], [16, 29]], { ring: false, show: 'back' }),
      E('head', 5, 'body', [20, 18, 10, 8.5]),
      eyes('big', [15.5, 18, 24.5]),
      mouth('smile', [20, 23]),
      ...cheeks('#ffd23c', 22, 2.6, 2.2),
      P('crest', 6, 'accent', [[17, 10], [19, 4], [20, 7], [23, 2], [22, 10]]),
    ],
  },

  // ---------- Ampero: blauer Frosch mit Antennen-Kugeln ----------
  ampero: {
    colors: { body: '#3a6fd8', belly: '#ffe05a', accent: '#ffd23c', accent2: '#1e3f94', eye: '#12203a' },
    parts: [
      E('tail', 0, 'accent2', [31, 35, 3.4, 2.6]),
      P('ears', 1, 'accent2', [[13, 12], [11, 3], [14, 3], [16, 11]]),
      P('ears', 1, 'accent2', [[27, 12], [29, 3], [26, 3], [24, 11]]),
      E('ears', 2, 'accent', [12.5, 3, 2.6, 2.6]),
      E('ears', 2, 'accent', [27.5, 3, 2.6, 2.6]),
      E('legs', 2, 'accent2', [9, 36, 5.2, 3]),
      E('legs', 2, 'accent2', [31, 36, 5.2, 3]),
      E('body', 3, 'body', [20, 29, 12, 8]),
      E('body', 4, 'belly', [20, 31, 8, 6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [8.5, 29, 2.6, 3.8]),
      E('body', 4, 'body', [31.5, 29, 2.6, 3.8]),
      dots('body', 5, 'accent', [[13, 27, 1.5], [27, 27, 1.5], [20, 25, 1.5]], { show: 'back' }),
      E('head', 5, 'body', [20, 19, 12.5, 8]),
      eyes('big', [14, 16, 26]),
      mouth('open', [20, 23.5]),
      ...cheeks('#9ad0ff', 22.5, 2.2, 1.4),
      P('crest', 6, 'accent', [[17, 11], [20, 7], [23, 11], [21, 12], [20, 9], [19, 12]]),
    ],
  },

  // ---------- Kiesel: Stein-Schildkröte mit Kristallen ----------
  kiesel: {
    colors: { body: '#a39a8a', belly: '#e0d6c0', accent: '#6e6558', accent2: '#e8a040', eye: '#1a1410' },
    parts: [
      E('tail', 0, 'accent', [33, 34, 4.2, 3.4]),
      E('legs', 2, 'accent', [12, 37, 4.6, 2.5]),
      E('legs', 2, 'accent', [28, 37, 4.6, 2.5]),
      E('body', 3, 'body', [20, 27, 13, 10.5]),
      P('body', 4, 'accent', [[10, 25], [15, 17], [21, 21], [18, 29], [11, 31]], { show: 'back' }),
      P('body', 4, 'accent', [[24, 20], [30, 18], [31, 28], [24, 30]], { show: 'back' }),
      E('body', 4, 'belly', [20, 32, 7.5, 4.5], { ring: false, show: 'front' }),
      E('body', 4, 'body', [8, 30, 2.4, 3.4]),
      E('body', 4, 'body', [32, 30, 2.4, 3.4]),
      E('ears', 2, 'accent', [11, 15, 3.2, 3]),
      E('ears', 2, 'accent', [29, 15, 3.2, 3]),
      E('head', 5, 'body', [20, 19, 9, 7.5]),
      eyes('sleepy', [16, 19, 24]),
      mouth('smile', [20, 23.5]),
      ...cheeks('#e8a040', 22.5, 1.8, 1.3),
      P('crest', 6, 'accent2', [[15, 11], [17, 2], [20, 10]]),
      P('crest', 6, 'accent2', [[19, 10], [22, 0], [25, 10]]),
      P('crest', 7, '#f8d890', [[16.5, 9], [17.2, 5], [18.4, 9]], { ring: false }),
    ],
  },

  // ---------- Brockus: breiter Felsen-Golem mit Edelsteinen ----------
  brockus: {
    colors: { body: '#8a8f98', belly: '#c8ccd4', accent: '#5a5f68', accent2: '#58d0c8', eye: '#10181a' },
    parts: [
      P('tail', 0, 'accent', [[27, 33], [34, 31], [37, 36], [30, 37]]),
      E('legs', 2, 'accent', [12.5, 36.5, 5.6, 3]),
      E('legs', 2, 'accent', [27.5, 36.5, 5.6, 3]),
      E('ears', 2, 'accent', [6.5, 22, 5.4, 5.6]),
      E('ears', 2, 'accent', [33.5, 22, 5.4, 5.6]),
      dots('ears', 3, 'accent2', [[6.5, 21, 1.4], [33.5, 21, 1.4]]),
      E('body', 3, 'body', [20, 28.5, 12.5, 9.5]),
      E('body', 4, 'belly', [20, 31, 8, 6.5], { ring: false, show: 'front' }),
      P('body', 4, 'accent', [[12, 24], [20, 26], [28, 24], [26, 29], [14, 29]], { ring: false, show: 'front' }),
      E('body', 4, 'body', [7.5, 31, 3.2, 4.6]),
      E('body', 4, 'body', [32.5, 31, 3.2, 4.6]),
      P('head', 5, 'body', [[12, 11], [28, 11], [30, 22], [10, 22]]),
      P('head', 6, 'accent', [[12, 11], [28, 11], [28, 13], [12, 13]], { ring: false }),
      eyes('sharp', [15.5, 17, 24.5]),
      mouth('open', [20, 21]),
      P('crest', 6, 'accent2', [[14, 11], [16, 3], [19, 11]]),
      P('crest', 6, 'accent2', [[20, 11], [23, 1], [26, 11]]),
      P('crest', 7, '#b0f4ee', [[22, 9], [23, 4], [24, 9]], { ring: false }),
    ],
  },

  // ---------- Pieps: blaues Vögelchen ----------
  pieps: {
    colors: { body: '#6ac0f0', belly: '#fff4e0', accent: '#f09838', accent2: '#3a7ac8', eye: '#10203a' },
    parts: [
      P('tail', 0, 'accent2', [[17, 33], [15, 39], [19, 37], [22, 39], [24, 37], [26, 39], [24, 33]]),
      P('ears', 1, 'accent2', [[11, 22], [3, 25], [2, 32], [7, 31], [11, 30]]),
      P('ears', 1, 'accent2', [[29, 22], [37, 25], [38, 32], [33, 31], [29, 30]]),
      P('ears', 2, 'body', [[10, 24], [5, 26], [5, 29], [10, 28]], { ring: false }),
      P('ears', 2, 'body', [[30, 24], [35, 26], [35, 29], [30, 28]], { ring: false }),
      E('legs', 2, 'accent', [16, 37, 3.2, 1.8]),
      E('legs', 2, 'accent', [24, 37, 3.2, 1.8]),
      E('body', 3, 'body', [20, 28, 9.5, 8.5]),
      E('body', 4, 'belly', [20, 30, 6.5, 6.5], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 17, 9.5, 8.5]),
      eyes('big', [15.5, 16, 24.5]),
      P('head', 7, 'accent', [[17, 19], [23, 19], [20, 24.5]]),
      ...cheeks('#ff9a8a', 21, 2, 1.4),
      P('crest', 6, 'accent2', [[17, 9], [15, 3], [19, 7], [22, 1], [23, 9]]),
    ],
  },

  // ---------- Wolkina: flauschige Wolken-Taube ----------
  wolkina: {
    colors: { body: '#e8f0ff', belly: '#ffffff', accent: '#a0b8f0', accent2: '#f0a0c8', eye: '#1a2038' },
    parts: [
      E('tail', 0, 'accent', [32, 33, 4.5, 3.6]),
      E('tail', 1, 'body', [35, 31, 3, 2.6]),
      P('ears', 1, 'accent', [[12, 21], [5, 14], [2, 20], [4, 24], [1, 28], [5, 31], [12, 30]]),
      P('ears', 1, 'accent', [[28, 21], [35, 14], [38, 20], [36, 24], [39, 28], [35, 31], [28, 30]]),
      P('ears', 2, 'body', [[11, 22], [6, 17], [4, 21], [6, 24], [4, 28], [11, 29]], { ring: false }),
      P('ears', 2, 'body', [[29, 22], [34, 17], [36, 21], [34, 24], [36, 28], [29, 29]], { ring: false }),
      E('legs', 2, 'accent2', [16, 37, 3, 1.8]),
      E('legs', 2, 'accent2', [24, 37, 3, 1.8]),
      E('body', 3, 'body', [20, 28, 10.5, 8]),
      E('body', 3, 'body', [11.5, 30, 4, 4]),
      E('body', 3, 'body', [28.5, 30, 4, 4]),
      E('body', 4, 'belly', [20, 30, 7, 5.5], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 17, 9.5, 8.5]),
      E('head', 5, 'body', [12.5, 19, 3.2, 3.2]),
      E('head', 5, 'body', [27.5, 19, 3.2, 3.2]),
      eyes('sleepy', [16, 17, 24]),
      mouth('smile', [20, 21.5]),
      ...cheeks('#f0a0c8', 20.5, 2, 1.4),
      E('crest', 6, 'accent2', [20, 8, 2.2, 3.4]),
      E('crest', 7, 'belly', [19.4, 7, 0.9, 1.4], { ring: false }),
    ],
  },

  // ---------- Schemi: Laken-Geist mit gelben Augen ----------
  schemi: {
    colors: { body: '#7a6aa8', belly: '#b8a8e0', accent: '#403060', accent2: '#ffe05a', eye: '#ffe05a' },
    parts: [
      P('tail', 0, 'belly', [[29, 28], [35, 25], [38, 19], [35, 20], [32, 24], [28, 25]]),
      P('ears', 1, 'body', [[11, 12], [8, 2], [18, 8]]),
      P('ears', 1, 'body', [[29, 12], [32, 2], [22, 8]]),
      P('ears', 2, 'accent', [[10.4, 8], [9, 4], [13, 6.5]], { ring: false }),
      P('ears', 2, 'accent', [[29.6, 8], [31, 4], [27, 6.5]], { ring: false }),
      P('legs', 2, 'body', [[8, 29], [32, 29], [34, 37], [29, 34], [25, 38], [20, 34], [15, 38], [11, 34], [6, 37]]),
      E('body', 3, 'body', [20, 24, 12, 9.5]),
      E('body', 4, 'belly', [20, 27, 7, 6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [7.5, 25, 2.4, 4]),
      E('body', 4, 'body', [32.5, 25, 2.4, 4]),
      P('body', 5, 'accent', [[18, 18], [22, 18], [23, 32], [17, 32]], { ring: false, show: 'back' }),
      E('head', 5, 'body', [20, 15, 10.5, 8.5]),
      { r: 'head', t: 'e', layer: 6, col: 'accent', ring: false, show: 'front', c: [15.5, 15, 3.4, 3.4] },
      { r: 'head', t: 'e', layer: 6, col: 'accent', ring: false, show: 'front', c: [24.5, 15, 3.4, 3.4] },
      eyes('sharp', [15.5, 15, 24.5]),
      mouth('open', [20, 20.5]),
      E('crest', 6, 'belly', [20, 6.5, 2.2, 3.2]),
    ],
  },

  // ---------- Nebuli: Nebel-Geist mit Laterne ----------
  nebuli: {
    colors: { body: '#4a4070', belly: '#7e72b8', accent: '#ffb840', accent2: '#a0f0e0', eye: '#fff0c0' },
    parts: [
      P('tail', 0, 'belly', [[28, 29], [34, 31], [38, 27], [36, 33], [31, 35]]),
      P('ears', 1, 'belly', [[11, 16], [4, 12], [6, 18], [2, 24], [11, 21]]),
      P('ears', 1, 'belly', [[29, 16], [36, 12], [34, 18], [38, 24], [29, 21]]),
      P('legs', 2, 'belly', [[11, 31], [29, 31], [28, 38], [24, 34], [20, 39], [16, 34], [12, 38]]),
      E('body', 3, 'body', [20, 26, 10.5, 9]),
      E('body', 4, 'belly', [20, 28, 6.5, 5.5], { ring: false, show: 'front' }),
      E('body', 4, 'body', [9, 27, 2.4, 3.8]),
      E('body', 4, 'body', [31, 27, 2.4, 3.8]),
      dots('body', 5, 'accent2', [[15, 24, 1.1], [25, 26, 1.1], [20, 22, 1.1]], { show: 'back' }),
      E('head', 5, 'body', [20, 17, 9.5, 8]),
      { r: 'head', t: 'e', layer: 6, col: 'belly', ring: false, show: 'front', c: [20, 19, 6.5, 5] },
      eyes('big', [16, 17, 24]),
      mouth('smile', [20, 22]),
      P('crest', 5, 'accent', [[19.2, 10], [19.6, 4], [20.4, 4], [20.8, 10]], { ring: false }),
      E('crest', 6, 'accent', [20, 3.6, 3.6, 3.6]),
      E('crest', 7, 'accent2', [20, 3.6, 1.7, 1.7], { ring: false }),
    ],
  },

  // ---------- Moosling: Pilz-Wesen mit rotem Hut ----------
  moosling: {
    colors: { body: '#c8a878', belly: '#f4e8d0', accent: '#d8483c', accent2: '#ffffff', eye: '#2a1a14' },
    parts: [
      E('tail', 0, 'accent', [31, 34, 3.8, 3]),
      dots('tail', 1, 'accent2', [[30, 33, 1], [32.5, 34.5, 0.9]]),
      E('ears', 2, '#5cb050', [8, 20, 3.2, 3]),
      E('ears', 2, '#5cb050', [32, 20, 3.2, 3]),
      E('ears', 2, '#8be35a', [9.5, 18.5, 1.6, 1.4], { ring: false }),
      E('legs', 2, 'belly', [15, 37, 3.8, 2.2]),
      E('legs', 2, 'belly', [25, 37, 3.8, 2.2]),
      E('body', 3, 'body', [20, 30, 8, 7]),
      E('body', 4, 'belly', [20, 32, 5, 4.6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [11, 31, 2.2, 3.2]),
      E('body', 4, 'body', [29, 31, 2.2, 3.2]),
      E('head', 5, 'body', [20, 19.5, 8.5, 7.5]),
      eyes('sleepy', [16, 20.5, 24]),
      mouth('smile', [20, 24.5]),
      ...cheeks('#ff9a9a', 23.5, 1.8, 1.3),
      E('crest', 6, 'accent', [20, 9.5, 14, 6.8]),
      dots('crest', 7, 'accent2', [[12, 9, 1.7], [18, 5.5, 1.9], [25, 7, 1.7], [29.5, 11.5, 1.5], [21, 11.5, 1.3]]),
    ],
  },

  // ---------- Quallo: rosa Qualle mit Schirm ----------
  quallo: {
    colors: { body: '#f090c0', belly: '#ffe0f0', accent: '#c05898', accent2: '#80e8f0', eye: '#2a1030' },
    parts: [
      P('tail', 0, 'accent2', [[28, 23], [34, 25], [37, 31], [35, 38], [33, 32], [30, 28]]),
      P('legs', 1, 'accent', [[12, 26], [9, 33], [11, 39], [14, 34], [16, 27]]),
      P('legs', 1, 'accent', [[18, 27], [17, 35], [20, 39], [23, 35], [22, 27]]),
      P('legs', 1, 'accent', [[24, 27], [26, 34], [29, 39], [31, 33], [28, 26]]),
      E('ears', 2, 'accent2', [7.5, 18, 2.6, 4]),
      E('ears', 2, 'accent2', [32.5, 18, 2.6, 4]),
      E('body', 3, 'belly', [20, 25, 7, 5.6]),
      E('body', 4, 'body', [10, 26, 2.2, 3.6]),
      E('body', 4, 'body', [30, 26, 2.2, 3.6]),
      E('head', 5, 'body', [20, 15, 12.5, 10]),
      E('head', 6, 'belly', [20, 22.5, 9, 2.2], { ring: false, show: 'front' }),
      dots('head', 6, 'belly', [[13, 9, 1.6], [26, 8, 1.4], [30, 13, 1.2]], { ring: false }),
      eyes('big', [15, 16, 25]),
      mouth('smile', [20, 21.5]),
      ...cheeks('#ff6aa8', 20.5, 2.4, 1.6),
      E('crest', 6, 'accent2', [20, 3.5, 2.8, 2.2]),
      E('crest', 7, '#ffffff', [19.2, 3, 0.9, 0.7], { ring: false }),
    ],
  },
};
