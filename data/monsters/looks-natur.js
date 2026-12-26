// Aussehen der zwölf "Natur"-Monster (Format: siehe looks.js). Jedes ist einzeln entworfen,
// der Grund für das Design steht im Pokédex-Eintrag (data/monsters/dex.js).
// Kleine Helfer sparen Schreibarbeit: E = Ellipse, P = Vieleck.

const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
const eyes = (kind, at) => ({ r: 'head', t: 'eyes', layer: 7, kind, at });
const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 7, kind, at });
const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
const cheeks = (col, y = 22, rx = 2, ry = 1.5, dx = 8.5) => [
  E('head', 6, col, [20 - dx, y, rx, ry], { ring: false, show: 'front' }),
  E('head', 6, col, [20 + dx, y, rx, ry], { ring: false, show: 'front' }),
];
const mirror = (pts) => pts.map(([x, y]) => [40 - x, y]);
/** Strahlen im Halbkreis um einen Mittelpunkt (für Stacheln, Blütenkronen). */
const fan = (r, layer, col, [cx, cy], angles, inner, outer, width, x = {}) =>
  angles.map((deg) => {
    const a = (deg * Math.PI) / 180;
    const [ux, uy] = [Math.sin(a), -Math.cos(a)];
    const [vx, vy] = [Math.cos(a), Math.sin(a)];
    const pt = (d, s) => [+(cx + ux * d + vx * s).toFixed(1), +(cy + uy * d + vy * s).toFixed(1)];
    return P(r, layer, col, [pt(inner, -width), pt(outer, 0), pt(inner, width)], x);
  });

export const LOOKS_NATUR = {
  // ---------- Haselmon: Haselnuss mit geschuppter Kappe ----------
  haselmon: {
    colors: { body: '#c98f4e', belly: '#ecca90', accent: '#8a8f3c', accent2: '#4f9a3c', eye: '#2a1a10' },
    tex: 'grain',
    parts: [
      E('legs', 2, '#9a6a34', [13, 37, 4.2, 2.3]), E('legs', 2, '#9a6a34', [27, 37, 4.2, 2.3]),
      P('body', 2, 'body', [[15, 32], [20, 39.5], [25, 32]]),
      E('body', 3, 'body', [20, 25.5, 11.8, 11.8]),
      E('body', 4, 'belly', [20, 29.5, 7, 6.2], { ring: false, show: 'front' }),
      E('body', 4, 'body', [8.2, 27, 2.6, 3.6]), E('body', 4, 'body', [31.8, 27, 2.6, 3.6]),
      P('crest', 4, '#6a4a2a', [[19, 7], [19.4, 2], [21.2, 2], [21.6, 7]]),
      P('crest', 5, 'accent2', [[21, 3.5], [26, 0.8], [31, 2.6], [26, 5.8]]),
      P('crest', 5, 'accent2', [[19, 4], [14, 1.8], [9.5, 4.2], [14.5, 6.6]]),
      P('head', 5, 'accent', [[8.4, 16], [10.8, 19.8], [14, 17], [17, 20], [20, 17.6], [23, 20], [26, 17], [29.2, 19.8], [31.6, 16], [29, 9], [20, 6], [11, 9]]),
      dots('head', 6, '#6a6f2a', [[13, 11, 1], [20, 9.4, 1], [27, 11, 1], [16.5, 14, 1], [23.5, 14, 1], [10.5, 14.5, 0.9], [29.5, 14.5, 0.9]]),
      eyes('big', [15.5, 24, 24.5]), mouth('smile', [20, 29.2]),
      ...cheeks('#f0a070', 27, 2, 1.4, 9.5),
    ],
  },

  // ---------- Funkwurm: Glühwürmchen-Raupe mit leuchtendem Hinterteil ----------
  funkwurm: {
    colors: { body: '#6a5a9a', belly: '#c9b8f0', accent: '#eaff5a', accent2: '#a8ff3c', eye: '#1a1030' },
    parts: [
      E('tail', 0, '#f6ffb8', [33.5, 32, 6.6, 6.6], { ring: false }),
      P('tail', 1, 'body', [[27, 33], [32, 30], [34, 33], [29, 37]]),
      E('tail', 2, 'accent', [33.5, 32, 4.4, 4.4]),
      E('legs', 1, '#4a3a7a', [14, 38, 3.4, 1.8]), E('legs', 1, '#4a3a7a', [26, 38, 3.4, 1.8]),
      E('body', 2, 'body', [20, 32, 9.8, 6.2]),
      E('body', 4, 'belly', [20, 33, 6.2, 3.6], { ring: false, show: 'front' }),
      E('body', 3, 'body', [20, 25, 8.8, 5.6]),
      E('body', 4, 'belly', [20, 26, 5.2, 3.6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [10.8, 25, 2.2, 3]), E('body', 4, 'body', [29.2, 25, 2.2, 3]),
      P('ears', 1, 'body', [[14, 9], [10.6, 2.6], [12.6, 1.8], [16.4, 8]]),
      P('ears', 1, 'body', mirror([[14, 9], [10.6, 2.6], [12.6, 1.8], [16.4, 8]])),
      E('ears', 2, 'accent', [11.4, 2.2, 2.3, 2.3]), E('ears', 2, 'accent', [28.6, 2.2, 2.3, 2.3]),
      E('head', 5, 'body', [20, 15, 10.6, 9.6]),
      dots('head', 6, 'accent', [[11.6, 9.6, 0.8], [28.4, 9.6, 0.8], [20, 7, 0.8], [15.5, 7.8, 0.6], [24.5, 7.8, 0.6]]),
      eyes('big', [15.5, 15.5, 24.5]), mouth('smile', [20, 21]),
    ],
  },

  // ---------- Tümpelo: Schnecke mit Seerose auf dem Haus ----------
  tuempelo: {
    colors: { body: '#9ed8c0', belly: '#d6f2e4', accent: '#4d7fd0', accent2: '#e8f4ff', eye: '#16302c' },
    parts: [
      E('legs', 2, 'belly', [16, 37, 8, 1.6]),
      E('body', 3, 'body', [17.5, 32, 14.5, 6]),
      E('body', 4, 'belly', [16, 34.4, 10.5, 3], { ring: false, show: 'front' }),
      E('tail', 2, 'accent', [27, 22.5, 10.6, 11]),
      E('tail', 3, 'accent2', [27, 22.5, 7.4, 7.8], { ring: false }),
      E('tail', 4, 'accent', [27, 22.7, 5.2, 5.4], { ring: false }),
      E('tail', 5, 'accent2', [27, 22.8, 2.9, 3], { ring: false }),
      E('crest', 6, '#4fa05a', [26, 11.4, 5.4, 1.9]),
      E('crest', 7, '#f6a8c8', [27.5, 10, 1.9, 1.9], { ring: false }),
      E('crest', 7, '#fff0a8', [27.5, 10, 0.7, 0.7], { ring: false }),
      P('ears', 4, 'body', [[8.6, 18], [7.2, 9.6], [10.2, 9.2], [12, 17]]),
      P('ears', 4, 'body', [[15.4, 17], [16.8, 9.6], [19.8, 9.8], [19.4, 18]]),
      E('ears', 5, '#ffe9f2', [8.6, 8.8, 2.1, 2.1]), E('ears', 5, '#ffe9f2', [18.4, 9, 2.1, 2.1]),
      E('head', 5, 'body', [13.5, 23, 8.4, 7.8]),
      eyes('big', [10.6, 23, 16.8]), mouth('smile', [13.7, 28.2]),
      E('head', 6, '#f6a8c8', [8, 27, 1.7, 1.2], { ring: false, show: 'front' }),
      E('head', 6, '#f6a8c8', [19.4, 27, 1.7, 1.2], { ring: false, show: 'front' }),
    ],
  },

  // ---------- Klippkrab: Felskrabbe mit Hammer-Scheren ----------
  klippkrab: {
    colors: { body: '#b08f78', belly: '#e0cdb8', accent: '#6e7f94', accent2: '#f0e8d8', eye: '#2a1e18' },
    tex: 'stone',
    parts: [
      P('legs', 1, 'accent', [[8, 28], [2, 33], [4.4, 35.4], [10, 31]]),
      P('legs', 1, 'accent', mirror([[8, 28], [2, 33], [4.4, 35.4], [10, 31]])),
      P('legs', 1, 'accent', [[10, 31], [6.5, 38], [9, 38.6], [13, 33.4]]),
      P('legs', 1, 'accent', mirror([[10, 31], [6.5, 38], [9, 38.6], [13, 33.4]])),
      P('crest', 2, 'accent', [[11, 21], [12.4, 11], [18, 15], [21, 8], [25.5, 14.5], [29, 10], [29.6, 21]]),
      E('body', 3, 'body', [20, 27.5, 13.5, 8.6]),
      dots('body', 5, 'accent2', [[12.4, 28.6, 1], [14.6, 31.6, 0.8], [27, 31, 1], [29.4, 27.6, 0.9], [11, 24.8, 0.7]]),
      P('body', 5, 'accent', [[11, 25], [17, 21], [19, 26], [13, 29]], { show: 'back' }),
      P('body', 5, 'accent', [[29, 25], [23, 21], [21, 26], [27, 29]], { show: 'back' }),
      E('body', 4, 'body', [6.2, 20.5, 5.1, 5.6]), E('body', 4, 'body', [33.8, 20.5, 5.1, 5.6]),
      P('body', 5, 'accent', [[2.2, 17], [3, 8.6], [8.6, 14], [8.4, 17.4]]),
      P('body', 5, 'accent', mirror([[2.2, 17], [3, 8.6], [8.6, 14], [8.4, 17.4]])),
      P('body', 5, 'accent', [[9.4, 15.6], [11.8, 9.6], [11.6, 17]]),
      P('body', 5, 'accent', mirror([[9.4, 15.6], [11.8, 9.6], [11.6, 17]])),
      E('head', 5, 'body', [20, 20, 8.6, 7.2]),
      E('head', 6, 'belly', [20, 24, 5, 3], { ring: false, show: 'front' }),
      eyes('sharp', [15.8, 19.6, 24.2]), mouth('smile', [20, 25]),
    ],
  },

  // ---------- Kolibrix: Kolibri mit verschwommenen Flügeln ----------
  kolibrix: {
    colors: { body: '#2fb89a', belly: '#f2e6ff', accent: '#e0409a', accent2: '#bff5ec', eye: '#10282a' },
    parts: [
      P('ears', 1, 'accent2', [[12.4, 20], [2.4, 6.4], [0.8, 12.6], [3.6, 20.4], [11.6, 25]]),
      P('ears', 1, 'accent2', mirror([[12.4, 20], [2.4, 6.4], [0.8, 12.6], [3.6, 20.4], [11.6, 25]])),
      P('ears', 1, 'accent2', [[12, 25], [3, 23.4], [4.4, 29.4], [12.4, 29]]),
      P('ears', 1, 'accent2', mirror([[12, 25], [3, 23.4], [4.4, 29.4], [12.4, 29]])),
      P('tail', 0, 'accent', [[16, 32], [13.6, 39.4], [19.6, 36], [26.4, 39.4], [24, 32]]),
      E('legs', 2, '#3a3040', [16.8, 36.6, 2.4, 1.2]), E('legs', 2, '#3a3040', [23.2, 36.6, 2.4, 1.2]),
      E('body', 3, 'body', [20, 27, 8.4, 8.8]),
      E('body', 4, 'belly', [20, 31, 5.4, 5.4], { ring: false, show: 'front' }),
      E('body', 5, 'accent', [20, 23, 4.8, 3.2], { ring: false, show: 'front' }),
      P('crest', 6, 'accent', [[17, 8.6], [15.8, 3.2], [19.4, 7], [21, 1.8], [22.6, 7], [25.6, 4], [23.4, 9]]),
      E('head', 5, 'body', [20, 15, 8.9, 8]),
      P('head', 6, '#3a3040', [[18.2, 19.6], [21.8, 19.6], [20, 30]]),
      eyes('big', [16, 15, 24]),
    ],
  },

  // ---------- Laternix: Laterne mit Flamme und Geisterhänden ----------
  laternix: {
    colors: { body: '#ffe9a0', belly: '#fff6d0', accent: '#3a3a58', accent2: '#ff9a3c', eye: '#2a1830' },
    parts: [
      dots('crest', 1, 'accent', [[12, 9, 1.1], [12.8, 5.8, 1.1], [15, 3.5, 1.1], [17.5, 2.3, 1.1], [20, 2, 1.1], [22.5, 2.3, 1.1], [25, 3.5, 1.1], [27.2, 5.8, 1.1], [28, 9, 1.1]]),
      E('legs', 2, 'accent', [14, 37.2, 3, 1.8]), E('legs', 2, 'accent', [26, 37.2, 3, 1.8]),
      E('body', 3, 'accent', [20, 33.6, 8, 3.3]),
      E('body', 4, '#cfe0ff', [6.6, 24, 2.7, 4]), E('body', 4, '#cfe0ff', [33.4, 24, 2.7, 4]),
      P('head', 3, 'body', [[12, 11], [28, 11], [31, 24], [29, 31], [11, 31], [9, 24]]),
      E('head', 4, 'belly', [20, 21.6, 8.6, 9.2], { ring: false, show: 'front' }),
      P('head', 5, 'accent', [[13.4, 11.6], [14.6, 11.6], [13.6, 30.6], [12.2, 30.6]], { ring: false }),
      P('head', 5, 'accent', mirror([[13.4, 11.6], [14.6, 11.6], [13.6, 30.6], [12.2, 30.6]]), { ring: false }),
      P('head', 6, 'accent', [[10.6, 12.4], [14, 7.2], [26, 7.2], [29.4, 12.4]]),
      P('crest', 6, 'accent2', [[17.4, 8], [18, 3.4], [20, 6], [22, 2.6], [22.6, 8]]),
      eyes('big', [16, 21.4, 24]), mouth('open', [20, 27.2]),
    ],
  },

  // ---------- Zunderfux: Fuchs, dessen Schweif wie eine Fackel glimmt ----------
  zunderfux: {
    colors: { body: '#e8742a', belly: '#fff0d8', accent: '#ffcf3a', accent2: '#a8321c', eye: '#2a1410' },
    tex: 'grain',
    parts: [
      P('tail', 0, 'body', [[27, 36], [34, 35], [38, 28], [37, 19], [33, 12.6], [31, 15.6], [33, 22], [31, 28], [27, 30]]),
      P('tail', 1, 'accent', [[33, 12.6], [35.4, 4.6], [38, 12.4], [37.4, 19], [34.2, 17]]),
      P('tail', 2, '#ff8a2c', [[34.4, 13.2], [35.6, 8.6], [36.8, 13.6], [35.6, 16]], { ring: false }),
      P('ears', 1, 'body', [[9, 14], [7.6, 1.6], [17, 9]]),
      P('ears', 1, 'body', mirror([[9, 14], [7.6, 1.6], [17, 9]])),
      P('ears', 2, 'accent2', [[10.6, 12], [9.8, 5.2], [14.6, 9.6]], { ring: false }),
      P('ears', 2, 'accent2', mirror([[10.6, 12], [9.8, 5.2], [14.6, 9.6]]), { ring: false }),
      E('legs', 2, 'accent2', [15, 37.6, 3.3, 2]), E('legs', 2, 'accent2', [25, 37.6, 3.3, 2]),
      E('body', 3, 'body', [20, 30, 8.6, 7.6]),
      E('body', 4, 'belly', [20, 31.6, 5.6, 5.6], { ring: false, show: 'front' }),
      E('body', 4, 'body', [11, 30, 2.2, 3.6]), E('body', 4, 'body', [29, 30, 2.2, 3.6]),
      E('head', 5, 'body', [20, 18, 11, 8.6]),
      P('head', 6, 'belly', [[9.8, 19.6], [5.4, 22.4], [9.6, 25.2], [13.4, 23]]),
      P('head', 6, 'belly', mirror([[9.8, 19.6], [5.4, 22.4], [9.6, 25.2], [13.4, 23]])),
      E('head', 6, 'belly', [20, 23, 5.4, 3.6], { ring: false, show: 'front' }),
      dots('head', 7, '#2a1410', [[20, 21.2, 1.1]], { show: 'front' }),
      P('crest', 6, 'accent', [[18.2, 11.4], [20, 6.4], [21.8, 11.4]], { ring: false }),
      eyes('sharp', [14.6, 17.4, 25.4]), mouth('smile', [20, 25.2]),
    ],
  },

  // ---------- Distax: Distel mit Blütenkrone und Blattarmen ----------
  distax: {
    colors: { body: '#7fbf6a', belly: '#d8efb8', accent: '#9a4fc8', accent2: '#c58be8', eye: '#14281a' },
    parts: [
      ...fan('crest', 1, 'accent', [20, 15], [-78, -52, -26, 0, 26, 52, 78], 7, 16.5, 2.5),
      ...fan('crest', 2, 'accent2', [20, 15], [-65, -39, -13, 13, 39, 65], 7, 13.6, 2.1),
      E('crest', 4, 'accent', [20, 7.6, 6.2, 3]),
      P('body', 4, '#5a9a4a', [[11, 23], [7.4, 21.4], [6, 24], [2, 24], [3, 27], [1, 29], [5, 30], [6, 32.4], [11, 29]]),
      P('body', 4, '#5a9a4a', mirror([[11, 23], [7.4, 21.4], [6, 24], [2, 24], [3, 27], [1, 29], [5, 30], [6, 32.4], [11, 29]])),
      E('legs', 2, '#5a9a4a', [14, 37.4, 4, 2.2]), E('legs', 2, '#5a9a4a', [26, 37.4, 4, 2.2]),
      E('body', 3, 'body', [20, 29.4, 9.6, 8]),
      E('body', 4, 'belly', [20, 31, 6, 5.6], { ring: false, show: 'front' }),
      dots('body', 5, 'accent2', [[14.6, 27, 0.8], [25.4, 27, 0.8], [20, 25.4, 0.8]], { show: 'back' }),
      E('head', 5, 'body', [20, 17, 9.6, 8.4]),
      eyes('big', [15.5, 17, 24.5]), mouth('smile', [20, 22.4]),
      ...cheeks('#f0a0b8', 21, 1.8, 1.3, 7.5),
    ],
  },

  // ---------- Mondmotte: Nachtfalter mit Mondsichel-Flügeln ----------
  mondmotte: {
    colors: { body: '#f4ecff', belly: '#ffffff', accent: '#4a3a8a', accent2: '#ffe9a0', eye: '#241a40' },
    tex: 'grain',
    parts: [
      P('ears', 1, 'accent', [[14, 19], [7, 8], [1, 4.6], [0.6, 17], [3, 25], [9, 27.6], [14, 25]]),
      P('ears', 1, 'accent', mirror([[14, 19], [7, 8], [1, 4.6], [0.6, 17], [3, 25], [9, 27.6], [14, 25]])),
      P('ears', 1, 'accent', [[14, 25], [6, 28], [3, 35], [10, 37.4], [14, 31]]),
      P('ears', 1, 'accent', mirror([[14, 25], [6, 28], [3, 35], [10, 37.4], [14, 31]])),
      E('ears', 2, 'accent2', [6.6, 15.4, 3.9, 4.3], { ring: false }),
      E('ears', 3, 'accent', [8.1, 14.6, 3.5, 3.9], { ring: false }),
      E('ears', 2, 'accent2', [33.4, 15.4, 3.9, 4.3], { ring: false }),
      E('ears', 3, 'accent', [31.9, 14.6, 3.5, 3.9], { ring: false }),
      dots('ears', 3, 'accent2', [[4.2, 22, 0.8], [10, 10.4, 0.7], [5.6, 32, 0.7], [35.8, 22, 0.8], [30, 10.4, 0.7], [34.4, 32, 0.7]]),
      E('legs', 2, 'accent', [17, 37.4, 2.2, 1.5]), E('legs', 2, 'accent', [23, 37.4, 2.2, 1.5]),
      E('body', 3, 'body', [20, 28, 7.6, 8.6]),
      E('body', 4, 'belly', [20, 31, 4.8, 5], { ring: false, show: 'front' }),
      P('body', 5, 'belly', [[12, 22], [14, 26.4], [17, 23.4], [20, 27], [23, 23.4], [26, 26.4], [28, 22], [24, 20], [16, 20]], { ring: false }),
      P('crest', 4, 'accent', [[16, 9.4], [11.6, 1.8], [14.4, 2.6], [18, 8.4]]),
      P('crest', 4, 'accent', mirror([[16, 9.4], [11.6, 1.8], [14.4, 2.6], [18, 8.4]])),
      E('head', 5, 'body', [20, 16, 8.6, 8]),
      eyes('big', [16, 16, 24]), mouth('smile', [20, 21.6]),
    ],
  },

  // ---------- Spuligel: Igel mit Kupferspulen als Stacheln ----------
  spuligel: {
    colors: { body: '#a8896c', belly: '#f2e2cc', accent: '#d6803a', accent2: '#7ad8ff', eye: '#201410' },
    tex: 'grain',
    parts: [
      ...fan('crest', 1, 'accent', [20, 24], [-96, -72, -48, -24, 0, 24, 48, 72, 96], 8, 19.5, 2.6),
      ...fan('crest', 2, '#a85a24', [20, 24], [-84, -60, -36, -12, 12, 36, 60, 84], 8, 16, 2.2),
      dots('crest', 3, 'accent2', [[-96, -72, -48, -24, 0, 24, 48, 72, 96].map((d) => (d * Math.PI) / 180)].flat().map((a) => [+(20 + Math.sin(a) * 19.8).toFixed(1), +(24 - Math.cos(a) * 19.8).toFixed(1), 1])),
      E('legs', 2, '#8a6a50', [14, 37.4, 4, 2.2]), E('legs', 2, '#8a6a50', [26, 37.4, 4, 2.2]),
      E('body', 3, 'body', [20, 28, 10.6, 9]),
      E('body', 4, 'belly', [20, 30.4, 6.8, 6.4], { ring: false, show: 'front' }),
      E('body', 4, 'body', [9.8, 29, 2.3, 3.4]), E('body', 4, 'body', [30.2, 29, 2.3, 3.4]),
      E('ears', 4, 'body', [11, 13, 3, 3.2]), E('ears', 4, 'body', [29, 13, 3, 3.2]),
      E('ears', 5, 'accent', [11, 13.4, 1.5, 1.8], { ring: false }), E('ears', 5, 'accent', [29, 13.4, 1.5, 1.8], { ring: false }),
      E('head', 5, 'body', [20, 19, 9.8, 8]),
      E('head', 6, 'belly', [20, 22.6, 5.6, 4.2], { ring: false, show: 'front' }),
      dots('head', 7, '#201410', [[20, 24, 1.3]], { show: 'front' }),
      eyes('big', [15, 18, 25]),
    ],
  },

  // ---------- Hortino: Hamster mit vollen Backentaschen ----------
  hortino: {
    colors: { body: '#e8c07a', belly: '#fff4dc', accent: '#b8743a', accent2: '#3a3a3a', eye: '#2a1a10' },
    tex: 'grain',
    parts: [
      E('tail', 0, 'belly', [32, 34, 2.6, 2.6]),
      E('ears', 1, 'accent', [10.4, 9.6, 3.7, 3.9]), E('ears', 1, 'accent', [29.6, 9.6, 3.7, 3.9]),
      E('ears', 2, '#f4b0b0', [10.4, 10, 2, 2.3], { ring: false }), E('ears', 2, '#f4b0b0', [29.6, 10, 2, 2.3], { ring: false }),
      E('legs', 2, 'accent', [14, 37.6, 4, 2.2]), E('legs', 2, 'accent', [26, 37.6, 4, 2.2]),
      E('body', 3, 'body', [20, 29, 12, 8.6]),
      E('body', 4, 'belly', [20, 31, 8, 6.4], { ring: false, show: 'front' }),
      E('body', 4, 'accent', [20, 24.4, 8, 4], { ring: false, show: 'back' }),
      E('head', 4, 'body', [8.6, 21.4, 5.6, 5.2]), E('head', 4, 'body', [31.4, 21.4, 5.6, 5.2]),
      E('head', 5, 'body', [20, 18, 12.4, 9.4]),
      E('body', 6, 'body', [15.4, 29.6, 2.3, 2.3], { show: 'front' }), E('body', 6, 'body', [24.6, 29.6, 2.3, 2.3], { show: 'front' }),
      E('body', 7, 'accent2', [20, 29, 2, 3.4], { show: 'front' }),
      dots('body', 8, '#ffffff', [[20, 28.2, 0.5], [20, 30, 0.5]], { show: 'front' }),
      eyes('big', [15.4, 17.4, 24.6]), mouth('smile', [20, 22.6]),
      ...cheeks('#f4a0a0', 22, 2.4, 1.6, 11.5),
    ],
  },

  // ---------- Zapfstein: Tropfstein mit Kristallen und fallendem Tropfen ----------
  zapfstein: {
    colors: { body: '#cdbfa6', belly: '#e9e0cc', accent: '#8e8068', accent2: '#7ad0f0', eye: '#241e16' },
    tex: 'stone',
    parts: [
      P('legs', 2, 'accent2', [[5, 38], [3.6, 30.6], [9, 37]]),
      P('legs', 2, 'accent2', mirror([[5, 38], [3.6, 30.6], [9, 37]])),
      P('legs', 2, 'accent2', [[8.4, 38], [7.6, 33], [12.6, 38]]),
      P('legs', 2, 'accent2', mirror([[8.4, 38], [7.6, 33], [12.6, 38]])),
      P('body', 3, 'body', [[20, 7], [27.5, 18], [32, 30], [33, 37.4], [7, 37.4], [8, 30], [12.5, 18]]),
      P('body', 4, 'accent', [[9, 29], [31, 29], [31.3, 31], [8.7, 31]], { ring: false }),
      P('body', 4, 'accent', [[8, 34], [32, 34], [32.1, 36], [7.9, 36]], { ring: false }),
      E('head', 5, 'belly', [20, 21.6, 8.4, 7.6], { ring: false, show: 'front' }),
      P('crest', 6, 'accent2', [[20, 0.8], [22.2, 4], [20, 5.6], [17.8, 4]]),
      eyes('big', [16, 21, 24]), mouth('smile', [20, 26.2]),
    ],
  },
};
