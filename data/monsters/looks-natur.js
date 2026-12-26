// Aussehen der zwölf "Natur"-Monster, neu im Stil der Konzeptbilder: große glänzende Augen, weiche Farbverläufe,
// klare Silhouetten, Leuchteffekte. Der Grund für jedes Design steht im Pokédex (data/monsters/dex.js).
//
// Helfer:  E = Ellipse   P = Vieleck   T = Röhre (geschwungen, wird dünner)   eyes/mouth = Gesicht   dots = Punkte
// Vorstufen (Zunderfux, Klippkrab, Laternix) entstehen aus ihrer Endform: verkleinert, ohne Hörner/Kristalle, mit großen Kinderaugen.

import { LOOKS_KREATUR } from './looks-kreatur.js';

const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
const T = (r, layer, col, pts, w0, w1, x = {}) => ({ r, t: 'tube', layer, col, pts, w: [w0, w1], ...x });
const eyes = (kind, at, x = {}) => ({ r: 'head', t: 'eyes', layer: 8, kind, at, ...x });
const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 8, kind, at });
const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
const mx = (pts, c = 20) => pts.map(([x, y]) => [2 * c - x, y]);
/** Röhre und ihr Spiegelbild. */
const TT = (r, layer, col, pts, w0, w1, x = {}, c = 20) => [T(r, layer, col, pts, w0, w1, x), T(r, layer, col, mx(pts, c), w0, w1, x)];
const PP = (r, layer, col, pts, x = {}, c = 20) => [P(r, layer, col, pts, x), P(r, layer, col, mx(pts, c), x)];
/** Strahlen im Halbkreis um einen Mittelpunkt (Stacheln, Blütenkronen). */
const fan = (r, layer, col, [cx, cy], angles, inner, outer, w0, x = {}) => angles.map((deg) => {
  const a = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.sin(a), -Math.cos(a)];
  return T(r, layer, col, [[cx + ux * inner, cy + uy * inner], [cx + ux * (inner + outer) / 2, cy + uy * (inner + outer) / 2], [cx + ux * outer, cy + uy * outer]], w0, 0.25, x);
});

/** Macht aus einer Endform die Vorstufe: kleiner (Boden bleibt unten), ohne bestimmte Teile, mit großen Kinderaugen. */
function junior(look, s, { drop = () => false, eye, mouthAt, extra = [] }) {
  const X = (x) => +(20 + (x - 20) * s).toFixed(2);
  const Y = (y) => +(38.5 + (y - 38.5) * s).toFixed(2);
  const parts = look.parts.filter((p) => p.t !== 'eyes' && p.t !== 'mouth' && !drop(p)).map((p) => {
    if (p.t === 'e') return { ...p, c: [X(p.c[0]), Y(p.c[1]), +(p.c[2] * s).toFixed(2), +(p.c[3] * s).toFixed(2)] };
    if (p.t === 'p') return { ...p, pts: p.pts.map(([x, y]) => [X(x), Y(y)]) };
    if (p.t === 'tube') return { ...p, pts: p.pts.map(([x, y]) => [X(x), Y(y)]), w: p.w.map((w) => +(w * s).toFixed(2)) };
    if (p.t === 'dots') return { ...p, pts: p.pts.map(([x, y, r]) => [X(x), Y(y), +(r * s).toFixed(2)]) };
    return p;
  });
  const mid = X((eye[0] + eye[2]) / 2);                          // Augen behalten Abstand, sonst stoßen die großen Kinderaugen zusammen
  const gap = Math.max(3.5, ((eye[2] - eye[0]) / 2) * s + 0.8);
  parts.push(eyes('glossy', [+(mid - gap).toFixed(2), Y(eye[1]), +(mid + gap).toFixed(2)], { s: eye[3] ?? 1.1, lid: eye[4] ?? 0.3 }));
  parts.push(mouth('dot', [X(mouthAt[0]), Y(mouthAt[1])]));
  return { ...look, soft: true, parts: [...parts, ...extra] };
}

export const LOOKS_NATUR = {
  // ---------- Haselmon: Haselnuss mit geschuppter Kappe wie ein Helm ----------
  haselmon: {
    colors: { body: '#b87a3e', belly: '#e8c68a', accent: '#7d8a34', accent2: '#4c6a2a', eye: '#1a1a28', rim: '#ffd9a0' },
    soft: true, tex: 'speckle',
    parts: [
      P('tail', 0, 'body', [[16.6, 33], [20, 39.4], [23.4, 33]]),                       // die Nussspitze
      E('legs', 2, 'body', [13.4, 34.4, 4.6, 3.6]), E('legs', 2, 'body', [26.6, 34.4, 4.6, 3.6]),
      E('body', 3, 'body', [20, 25, 10.6, 12]),
      E('body', 4, 'belly', [20, 28, 6.6, 8.6], { ring: false, show: 'front' }),
      ...TT('body', 4, 'body', [[10.8, 20.6], [6.6, 26], [8, 31]], 5.4, 4),
      ...[8, 32].map((x) => E('body', 5, 'body', [x, 31.8, 3.8, 3.2])),
      ...[6.2, 8, 9.8].flatMap((x) => [T('body', 6, 'accent2', [[x, 33], [x - 0.2, 35.2]], 1.2, 0.2, { ring: false }), T('body', 6, 'accent2', [[40 - x, 33], [40 - x + 0.2, 35.2]], 1.2, 0.2, { ring: false })]),
      E('ears', 4, 'body', [10, 14, 2.8, 2.8]), E('ears', 4, 'body', [30, 14, 2.8, 2.8]),
      E('head', 5, 'accent', [20, 12.6, 11.8, 8.4]),                                    // Kappe
      ...[-1, 0, 1].flatMap((r) => [-3, -2, -1, 0, 1, 2, 3].filter((i) => Math.abs(i) <= 2.6 - Math.abs(r) * 0.7).map((i) =>
        E('head', 6, '#92a042', [20 + i * 3.3 + (r % 2 ? 0 : 1.6), 9.6 + (r + 1) * 3.2 - Math.abs(i) * 0.25, 1.9, 1.5], { ring: false }))),
      E('head', 7, 'belly', [20, 19, 8.2, 5.2]),
      T('crest', 6, 'accent2', [[20, 5.4], [21, 2.6], [24.4, 1.2]], 2.2, 1.1),
      eyes('glossy', [15.6, 19, 24.4], { s: 1, lid: 0.55 }), mouth('dot', [20, 22]),
    ],
  },

  // ---------- Funkwurm: Glühwürmchen-Raupe, richtet sich auf, Hinterteil leuchtet ----------
  funkwurm: {
    colors: { body: '#3d2f6b', belly: '#7b66c4', accent: '#c8ff4a', accent2: '#241a46', eye: '#0a0f24', glow: '#e8ff7a', rim: '#c8ff4a' },
    soft: true, tex: 'speckle', punch: 1.15,
    parts: [
      E('tail', 1, 'accent', [31.4, 33.6, 5.4, 4.8], { norim: true }),
      E('tail', 2, '#f4ffc8', [31, 33.2, 3, 2.6], { ring: false, norim: true }),
      E('body', 3, 'body', [24, 34.2, 5.8, 4.8]), E('body', 3, 'body', [17.4, 32.4, 6.2, 5.6]),
      E('body', 3, 'body', [12.4, 27, 6.4, 6.2]), E('body', 3, 'body', [13.4, 20.4, 6.2, 6.2]),
      ...[[24, 34.2, 5.8, 4.8], [17.4, 32.4, 6.2, 5.6], [12.4, 27, 6.4, 6.2]].map(([x, y, rx, ry]) =>
        E('body', 4, 'belly', [x - 0.4, y + 0.4, rx * 0.5, ry * 0.78], { ring: false, show: 'front' })),
      ...[[21, 31.2], [15, 26.4], [12.6, 22.4]].map(([x, y]) => T('body', 5, 'accent', [[x - 3, y], [x, y + 1.2], [x + 3, y]], 0.9, 0.5, { ring: false, norim: true })),
      E('head', 5, 'body', [15.6, 12.6, 7.8, 6.8]),
      E('head', 6, 'belly', [15.6, 14.4, 5.4, 4.2], { ring: false }),
      ...TT('head', 7, 'accent2', [[12, 17.6], [10.2, 20.2]], 1.5, 0.3, { ring: false }, 15.6),
      ...TT('crest', 2, 'body', [[12, 7.4], [8.6, 3], [9.6, 0.8]], 1.6, 0.8, {}, 15.6),
      dots('crest', 3, 'glow', [[9.6, 1.2, 1.5], [21.6, 1.2, 1.5]], { norim: true }),
      ...[[9, 31.6], [14.6, 36.6], [21, 38], [26, 38]].map(([x, y], i) => T('legs', 1, 'accent2', [[x + 2, y - 3.6], [x, y], [x - 1, 38.8]], 1.8, 0.8)),
      eyes('glossy', [12.4, 12.6, 18.8], { s: 1, lid: 0.35 }), mouth('dot', [15.6, 17]),
    ],
  },

  // ---------- Tümpelo: Teich-Schnecke, Seerose auf dem Haus, Augen auf Stielen ----------
  tuempelo: {
    colors: { body: '#58c8b4', belly: '#c8f2e0', accent: '#2f6fd0', accent2: '#cfe8ff', eye: '#0a0f24', rim: '#bff0ff' },
    soft: true, tex: 'speckle',
    parts: [
      E('legs', 2, 'body', [19.6, 35.2, 16.6, 3.8]),
      E('legs', 3, 'belly', [18, 36.4, 11, 1.6], { ring: false, show: 'front' }),
      T('tail', 1, 'body', [[31, 35.4], [35.4, 35.6], [38.6, 33.6]], 5, 0.8),
      E('body', 3, 'body', [12.6, 29.4, 6.4, 6.6]),
      E('head', 5, 'body', [10.4, 23.4, 6.6, 5.6]),
      E('head', 6, 'belly', [10.2, 25.2, 4.2, 3], { ring: false, show: 'front' }),
      T('ears', 3, 'body', [[8.4, 20.6], [6.2, 14], [5.8, 10]], 2.4, 1.8),
      T('ears', 3, 'body', [[13, 20], [15.4, 13.4], [16, 9.6]], 2.4, 1.8),
      E('body', 4, 'accent', [26.4, 21.4, 10.8, 12.6], { rot: -10 }),                   // das Haus
      T('body', 5, 'accent2', [[26.4, 21.6], [28.8, 22.4], [29, 19], [25, 17.8], [22.6, 21.6], [24.4, 26.2], [30.4, 27], [33.2, 21.2], [31, 14.8]], 1.5, 0.7, { ring: false }),
      E('body', 6, 'accent2', [22.4, 14.2, 2.6, 1.6], { ring: false, rot: -30 }),      // Glanz
      E('crest', 6, '#3f9a4a', [23.4, 9.2, 4.4, 1.5], { rot: 8 }),
      E('crest', 7, '#ff8fb8', [27.6, 8.4, 3.4, 2]), E('crest', 8, '#ffd23c', [27.6, 8.2, 1.3, 0.9], { ring: false }),
      eyes('glossy', [5.8, 10, 16], { s: 0.8, lid: 0.2 }), mouth('dot', [10.4, 25.2]),
    ],
  },

  // ---------- Klippkrab: Jungtier des Granitkoloss-Stammbaums ----------
  klippkrab: junior(LOOKS_KREATUR.felsenscherer, 0.72, {
    drop: (p) => p.r === 'crest',
    eye: [16.2, 19.6, 23.8, 0.95, 0.2], mouthAt: [20, 24],
  }),

  // ---------- Kolibrix: schwebender Nektar-Vogel mit Nadelschnabel ----------
  kolibrix: {
    colors: { body: '#1fa89a', belly: '#f2fbff', accent: '#ff4f9a', accent2: '#c6f6ff', eye: '#0a0f24', rim: '#9ffcf0' },
    soft: true, tex: 'speckle',
    parts: [
      ...PP('ears', 1, 'accent2', [[15.6, 19], [4, 6.4], [0.8, 12.6], [3.6, 20.4], [11.4, 24.6]]),
      ...PP('ears', 1, 'accent2', [[16, 25], [4.6, 29.6], [7.4, 37.4], [15, 32]]),
      ...TT('ears', 2, 'belly', [[15, 19.6], [8, 11], [3.4, 11.4]], 1.1, 0.3, { ring: false }),
      ...TT('ears', 2, 'belly', [[15, 20.6], [8.6, 18], [4.2, 19]], 1.1, 0.3, { ring: false }),
      ...[16.4, 20, 23.6].map((x, i) => T('tail', 2, i === 1 ? 'accent' : 'body', [[20, 31], [x, 36], [x + (x - 20) * 0.5, 39.2]], 2.6, 0.3)),
      ...TT('legs', 3, '#2a2a3a', [[18, 32], [17.4, 36.4]], 1.2, 0.7),
      E('body', 3, 'body', [20, 24, 6, 9.4]),
      E('body', 4, 'belly', [20, 26.2, 3.6, 6.6], { ring: false, show: 'front' }),
      E('body', 5, 'accent', [20, 19.6, 3.6, 2.4], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 13.2, 6.6, 6]),
      P('crest', 4, 'accent', [[16.6, 8.6], [17.8, 2.4], [19.8, 7.4], [22, 1.4], [23.2, 8.6]]),
      T('head', 6, '#2a2a3a', [[20, 15.8], [20.2, 22], [19.8, 29]], 2, 0.25),
      eyes('glossy', [16.6, 12.8, 23.4], { s: 1.05, lid: 0.3 }),
    ],
  },

  // ---------- Laternix: Jungtier des Irrlichtwächters ----------
  laternix: junior(LOOKS_KREATUR.irrlichtwaechter, 0.7, {
    drop: (p) => p.r === 'crest' && p.t === 'p',
    eye: [17.2, 18, 22.8, 0.9, 0], mouthAt: [20, 22.6],
  }),

  // ---------- Zunderfux: Jungtier des Brandjägers ----------
  zunderfux: junior(LOOKS_KREATUR.brandjaeger, 0.72, {
    drop: (p) => p.r === 'crest',
    eye: [15.6, 12.6, 24.4, 0.95, 0.2], mouthAt: [20, 22.4],
  }),

  // ---------- Distax: Distel-Kämpfer, Blütenkrone aus Stacheln, Blattklingen ----------
  distax: {
    colors: { body: '#5aa24a', belly: '#d6efb0', accent: '#a43fd0', accent2: '#e0a8f4', eye: '#0a0f24', rim: '#d8ff9a' },
    soft: true, tex: 'speckle',
    parts: [
      ...[-84, -64, -44, -24, -8, 8, 24, 44, 64, 84].flatMap((d, i) => fan('crest', 1, 'accent', [20, 14.4], [d], 4.6, 13.4 + (i % 2 ? 0.6 : -0.6), 3)),
      ...[-70, -42, -14, 14, 42, 70].flatMap((d) => fan('crest', 2, 'accent2', [20, 14.4], [d], 4.6, 9.6, 2)),
      ...PP('body', 2, '#4a9040', [[14, 22], [7.4, 18.6], [8.4, 22.2], [2.4, 22.8], [6, 26], [2.6, 29.4], [8.6, 29], [10.4, 33], [13.6, 28]]),
      ...TT('legs', 2, 'body', [[16.4, 33.6], [14.6, 36.8], [11.4, 38.6]], 4.4, 2.2),
      ...[-1.6, 0, 1.6].flatMap((d) => [T('legs', 3, 'accent2', [[12.2 + d, 38.4], [11 + d * 1.6, 39.6]], 1.2, 0.2, { ring: false }), T('legs', 3, 'accent2', [[27.8 - d, 38.4], [29 - d * 1.6, 39.6]], 1.2, 0.2, { ring: false })]),
      T('tail', 1, 'body', [[25.6, 34], [32, 35.4], [36.6, 31], [35.6, 25.4]], 3.4, 0.8),
      P('tail', 2, 'accent', [[33.2, 35], [34.8, 38], [36, 34]]), P('tail', 2, 'accent', [[37, 30], [39.4, 31.6], [37.4, 27.6]]),
      E('body', 3, 'body', [20, 28.6, 7.6, 8.6]),
      E('body', 4, 'belly', [20, 29.8, 4.6, 6.2], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 17.8, 6.8, 6.2]),
      E('head', 6, 'belly', [20, 20, 4.4, 3.2], { ring: false, show: 'front' }),
      eyes('glossy', [16.8, 17.8, 23.2], { s: 1, lid: 0.75 }), mouth('fangs', [20, 21.4]),
    ],
  },

  // ---------- Mondmotte: Nachtfalter mit Mondsicheln auf den Flügeln ----------
  mondmotte: {
    colors: { body: '#f0eeff', belly: '#ffffff', accent: '#232a6a', accent2: '#f8e9a8', eye: '#0a0f24', rim: '#b8c4ff' },
    soft: true, tex: 'speckle',
    parts: [
      ...PP('ears', 1, 'accent', [[16, 17], [3.6, 1.8], [0.6, 11.6], [1.8, 23.4], [11.6, 26]]),
      ...PP('ears', 1, 'accent', [[16, 24], [2.6, 28.4], [5.8, 37.4], [15.4, 32.6]]),
      ...[[6.6, 11.8], [34.6, 11.8]].map(([x, y]) => E('ears', 2, 'accent2', [x, y, 3.6, 3.6], { ring: false })),
      ...[[7.9, 10.9], [33.3, 10.9]].map(([x, y]) => E('ears', 3, 'accent', [x, y, 3.2, 3.2], { ring: false })),
      dots('ears', 3, 'accent2', [[10, 20, 0.7], [5, 30, 0.7], [8, 16, 0.5], [30, 20, 0.7], [35, 30, 0.7], [32, 16, 0.5]], {}),
      E('tail', 2, 'body', [20, 34.2, 3.6, 4.6]),
      ...TT('legs', 2, 'body', [[17.4, 32], [15, 36], [14, 38.4]], 1.6, 0.6),
      E('body', 3, 'body', [20, 25.6, 5.6, 9.2]),
      P('body', 4, 'belly', [[14.8, 19], [20, 22.6], [25.2, 19], [22.4, 26], [20, 24.2], [17.6, 26]], { ring: false, show: 'front' }),
      E('head', 5, 'body', [20, 14.2, 6.2, 5.6]),
      P('crest', 4, 'belly', [[16.4, 10], [20, 6.4], [23.6, 10]], { ring: false }),
      ...TT('crest', 2, 'accent2', [[17.4, 9.6], [13.4, 4.6], [10.4, 1.4]], 1.3, 0.3),
      ...fan('crest', 2, 'accent2', [12.4, 3.8], [-70, -40], 0.8, 3.6, 1),
      eyes('glossy', [16.6, 14.4, 23.4], { s: 1.1, lid: 0.2 }), mouth('dot', [20, 18.2]),
    ],
  },

  // ---------- Spuligel: Igel mit Kupferspulen-Stacheln, Funken an den Spitzen ----------
  spuligel: {
    colors: { body: '#7a5236', belly: '#e8c8a0', accent: '#d98a3a', accent2: '#7fd8ff', eye: '#0a0f24', glow: '#fff3a0', rim: '#ffd9a0' },
    soft: true, tex: 'speckle', punch: 1.1,
    parts: [
      ...fan('crest', 1, 'accent', [20, 25], [-88, -70, -52, -34, -16, 0, 16, 34, 52, 70, 88], 7, 19.8, 3.4),
      ...fan('crest', 2, '#a8601e', [20, 25], [-79, -61, -43, -25, -8, 8, 25, 43, 61, 79], 7, 15.6, 3),
      ...fan('crest', 3, 'accent2', [20, 25], [-88, -70, -52, -34, -16, 0, 16, 34, 52, 70, 88], 15, 19.8, 1.1, { norim: true, ring: false }),
      dots('crest', 9, 'glow', [[3.4, 25.4, 0.7], [7, 13, 0.7], [20, 4.4, 0.8], [33, 13, 0.7], [36.6, 25.4, 0.7]], { norim: true }),
      ...TT('legs', 2, 'body', [[14.4, 34], [13, 37], [11.4, 38.4]], 4.6, 2.8),
      ...[-1.4, 0, 1.4].flatMap((d) => [T('legs', 3, 'belly', [[11.8 + d, 38.2], [11 + d * 1.4, 39.6]], 1.2, 0.2, { ring: false }), T('legs', 3, 'belly', [[28.2 - d, 38.2], [29 - d * 1.4, 39.6]], 1.2, 0.2, { ring: false })]),
      E('body', 3, 'body', [20, 28, 9.8, 9.4]),
      E('body', 4, 'belly', [20, 30.6, 6.2, 6.4], { ring: false, show: 'front' }),
      ...TT('body', 5, 'body', [[11.6, 25.4], [8.4, 29.6], [10, 33.4]], 4.2, 3.2),
      E('head', 5, 'body', [20, 21.4, 8.4, 6.6]),
      E('head', 6, 'belly', [20, 23.6, 6.2, 4.4], { ring: false, show: 'front' }),
      E('head', 7, 'belly', [20, 25.6, 3.6, 2.6], { ring: false, show: 'front' }),
      dots('head', 9, '#1a1a28', [[20, 26.2, 1.4]], { show: 'front' }),
      eyes('glossy', [15.8, 20.4, 24.2], { s: 1, lid: 0.8 }),
    ],
  },

  // ---------- Hortino: stämmiger Hamster-Hortler mit Vorratsbacken und Körnerstreifen ----------
  hortino: {
    colors: { body: '#c8955a', belly: '#f2dcb4', accent: '#3a2a22', accent2: '#fff3d8', eye: '#0a0f24', rim: '#ffe0b0' },
    soft: true, tex: 'speckle',
    parts: [
      E('tail', 1, 'body', [31, 35.2, 2.8, 2.4]),
      E('legs', 2, 'body', [14, 35.8, 5, 3]), E('legs', 2, 'body', [26, 35.8, 5, 3]),
      E('body', 3, 'body', [20, 27, 12, 10.6]),
      E('body', 4, 'belly', [20, 29.4, 7.8, 7.6], { ring: false, show: 'front' }),
      ...[[10.6, 22.4, 13.4, 26.6, 12, 31.4], [14.6, 19.8, 16.8, 25.4, 15.4, 30.8]].flatMap(([a, b, c, d, e, f]) => [
        T('body', 5, 'accent', [[a, b], [c, d], [e, f]], 1.3, 0.5, { ring: false, norim: true }),
        T('body', 5, 'accent', [[40 - a, b], [40 - c, d], [40 - e, f]], 1.3, 0.5, { ring: false, norim: true }),
      ]),
      ...TT('body', 4, 'body', [[10, 22.6], [6.6, 27.8], [9.6, 31.6]], 5, 3.8),
      E('ears', 4, 'body', [11.4, 9.4, 3.6, 3.6]), E('ears', 4, 'body', [28.6, 9.4, 3.6, 3.6]),
      E('ears', 5, 'belly', [11.4, 9.6, 2, 2], { ring: false }), E('ears', 5, 'belly', [28.6, 9.6, 2, 2], { ring: false }),
      E('head', 5, 'body', [20, 16.4, 9.6, 7.6]),
      E('head', 6, 'belly', [10.8, 20.4, 5.4, 4.6], { ring: false }), E('head', 6, 'belly', [29.2, 20.4, 5.4, 4.6], { ring: false }),
      E('head', 6, 'belly', [20, 19.4, 5, 3.4], { ring: false, show: 'front' }),
      E('body', 6, 'accent2', [9.4, 31.6, 1.9, 3], { rot: 20 }),
      T('body', 7, 'accent', [[8.4, 29.8], [10.4, 33.2]], 0.9, 0.9, { ring: false, norim: true }),
      P('head', 8, '#fff8e8', [[18.4, 20.4], [21.6, 20.4], [21.4, 24.2], [18.6, 24.2]], { sharp: true }),
      T('head', 9, '#c8b890', [[20, 20.6], [20, 24]], 0.5, 0.5, { ring: false }),
      dots('head', 9, '#1a1a28', [[20, 18.8, 1.3]], { show: 'front' }),
      eyes('glossy', [15.6, 15.6, 24.4], { s: 1, lid: 0.55 }),
    ],
  },

  // ---------- Zapfstein: Tropfstein-Wächter, Ringe wie Baumringe, Tropfen über der Spitze ----------
  zapfstein: {
    colors: { body: '#9a9384', belly: '#c9c2b0', accent: '#5ab8ff', accent2: '#d8f0ff', eye: '#0a0f24', glow: '#7fe8ff', rim: '#9fe0ff' },
    soft: true, tex: 'stone', punch: 1.1,
    parts: [
      T('tail', 1, 'body', [[30, 35.6], [35, 36.6], [37.8, 33.4]], 3.4, 0.9),
      ...PP('legs', 2, 'accent', [[2.8, 37.8], [4.4, 29], [7.6, 37.8]]), ...PP('legs', 2, 'accent', [[7.8, 38.6], [10, 31.8], [12.4, 38.6]]),
      P('body', 3, 'body', [[7, 37.6], [13.4, 23], [16.8, 13], [20, 5.6], [23.2, 13], [26.6, 23], [33, 37.6]]),
      ...[[14, 15.4, 24.6], [20, 14, 26], [26, 12.2, 27.8], [32, 10, 30]].map(([y, a, b]) =>
        T('body', 5, 'belly', [[a, y], [20, y + 1.8], [b, y]], 1.5, 1.5, { ring: false, show: 'front' })),
      ...TT('body', 6, 'body', [[14.6, 25], [8, 28.6], [5.6, 34.6]], 4.6, 1.2),
      E('head', 6, 'belly', [20, 18, 5.2, 3.8], { ring: false }),
      P('crest', 8, 'accent', [[20, 0.4], [21.7, 2.7], [20, 4], [18.3, 2.7]], { norim: true, sharp: true }),
      dots('crest', 9, 'accent2', [[19.4, 2.2, 0.5]], { norim: true }),
      eyes('void', [17, 18, 23]), mouth('dot', [20, 21]),
    ],
  },
};
