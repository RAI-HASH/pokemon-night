// Erwachsenen-Stil: Raubtier-Augen, Krallen, Hörner, Röhren-Gliedmaßen, hartes Licht mit Randlicht.
// Neue Teil-Art:  { t: 'tube', pts: [[x, y], ...], w: [Dicke Anfang, Dicke Ende], col, layer, r }
//   = geschwungene, sich verjüngende Röhre (Schweif, Horn, Kralle, Arm, Fangarm). pts = Mittellinie.
// Ellipsen können sich drehen: rot: Grad.   Farben-Block: glow = Augen-/Leuchtfarbe, rim = Randlicht, punch im Look = Kontrast.
// Augen: kind 'fierce'.   Mund: kind 'fangs' | 'snarl'.

const E = (r, layer, col, c, x = {}) => ({ r, t: 'e', layer, col, c, ...x });
const P = (r, layer, col, pts, x = {}) => ({ r, t: 'p', layer, col, pts, ...x });
const T = (r, layer, col, pts, w0, w1, x = {}) => ({ r, t: 'tube', layer, col, pts, w: [w0, w1], ...x });
const eyes = (kind, at) => ({ r: 'head', t: 'eyes', layer: 8, kind, at });
const mouth = (kind, at) => ({ r: 'head', t: 'mouth', layer: 8, kind, at });
const dots = (r, layer, col, pts, x = {}) => ({ r, t: 'dots', layer, col, pts, ...x });
const mx = (pts) => pts.map(([x, y]) => [40 - x, y]);
/** Teil und sein Spiegelbild (links/rechts). */
const pair = (make, pts, ...args) => [make(pts, ...args), make(mx(pts), ...args)];

export const LOOKS_KREATUR = {
  // ---------- Brandjäger: schlanker Aschewolf, die Mähne glüht wie Glut ----------
  brandjaeger: {
    colors: { body: '#3d3238', belly: '#5e4b55', accent: '#ff7a1c', accent2: '#e8dfce', eye: '#0e0e16', glow: '#ffbf47', rim: '#ff6a1a' },
    punch: 1.3, tex: 'grain',
    parts: [
      // Schweif mit Glutspitze
      T('tail', 0, 'body', [[27, 33], [33, 33], [37, 27], [36, 18], [32, 11]], 6, 1.6),
      T('tail', 1, 'accent', [[32, 11], [33.6, 6.4], [32.2, 1.8]], 3.4, 0.4, { norim: true }),
      T('tail', 1, '#ffd060', [[32.4, 10], [33.2, 7], [32.6, 4.4]], 1.6, 0.2, { ring: false, norim: true }),
      // Hinterbeine und Rumpf
      E('legs', 2, 'body', [12, 33.5, 4, 5]), E('legs', 2, 'body', [28, 33.5, 4, 5]),
      E('body', 3, 'body', [20, 27, 8.2, 10.4]),
      E('body', 4, 'belly', [20, 29.5, 4.6, 7.4], { ring: false, show: 'front' }),
      // glühende Risse im Fell
      T('body', 5, 'accent', [[15.4, 22], [17, 26], [15.8, 31]], 1.2, 0.5, { ring: false, norim: true }),
      T('body', 5, 'accent', [[24.6, 22], [23, 26], [24.2, 31]], 1.2, 0.5, { ring: false, norim: true }),
      // Vorderbeine mit Krallen
      ...pair(T.bind(null, 'body', 4, 'body'), [[14, 22], [11.6, 28.5], [12.6, 35.4]], 5, 3.4),
      E('legs', 5, 'body', [12.6, 35.8, 3.6, 2.1]), E('legs', 5, 'body', [27.4, 35.8, 3.6, 2.1]),
      ...[-1.8, 0, 1.8].flatMap((d) => [
        T('legs', 6, 'accent2', [[12.6 + d, 36.6], [12.4 + d * 1.5, 38.4]], 1.3, 0.2, { ring: false }),
        T('legs', 6, 'accent2', [[27.4 + d, 36.6], [27.6 + d * 1.5, 38.4]], 1.3, 0.2, { ring: false }),
      ]),
      // Glutmähne um den Hals
      ...[[[13, 15], [8.5, 13.5], [5.5, 8.5]], [[13.5, 18], [8, 19], [3.8, 16.6]], [[14.5, 20.6], [9.6, 23.6], [6, 22.6]]].flatMap((m) => [
        T('crest', 2, 'accent', m, 4, 0.5, { norim: true }), T('crest', 2, 'accent', mx(m), 4, 0.5, { norim: true }),
      ]),
      // Kopf: Keil mit langer Schnauze
      P('ears', 3, 'body', [[12.4, 10.5], [10.6, -0.4], [18, 6.2]], { sharp: false }),
      P('ears', 3, 'body', [[27.6, 10.5], [29.4, -0.4], [22, 6.2]]),
      P('ears', 4, 'accent', [[13.4, 9.2], [12, 3], [16.6, 6.8]], { ring: false }),
      P('ears', 4, 'accent', [[26.6, 9.2], [28, 3], [23.4, 6.8]], { ring: false }),
      P('head', 5, 'body', [[12.4, 9.4], [15.6, 6], [24.4, 6], [27.6, 9.4], [25.8, 15], [23.6, 20.4], [22.2, 24.4], [17.8, 24.4], [16.4, 20.4], [14.2, 15]]),
      P('head', 6, 'belly', [[17.4, 16.6], [22.6, 16.6], [22.2, 23.6], [17.8, 23.6]], { ring: false }),
      E('head', 7, '#0e0e16', [20, 20.2, 1.6, 1]),
      T('head', 7, 'accent', [[14, 14.6], [12.6, 18.4]], 1, 0.4, { ring: false, norim: true }),
      T('head', 7, 'accent', [[26, 14.6], [27.4, 18.4]], 1, 0.4, { ring: false, norim: true }),
      eyes('fierce', [15.6, 11.8, 24.4]), mouth('fangs', [20, 22.4]),
    ],
  },

  // ---------- Glutalpha: das Rudelalpha, Hörner, Glutkern in der Brust, zwei Fackelschweife ----------
  glutalpha: {
    colors: { body: '#32282e', belly: '#52424b', accent: '#ff7a1c', accent2: '#e8dfce', eye: '#0e0e16', glow: '#ffd04a', rim: '#ff5a14' },
    punch: 1.35, tex: 'grain',
    parts: [
      // zwei Fackelschweife
      T('tail', 0, 'body', [[26, 34], [32, 34.5], [37, 29], [37.6, 20], [34, 12]], 6.4, 1.6),
      T('tail', 1, 'accent', [[34, 12], [36, 7], [34.4, 2]], 3.8, 0.4, { norim: true }),
      T('tail', 0, 'body', [[27, 32], [31, 31], [35, 25], [34.4, 17]], 5, 1.4, { layer: -1 }),
      T('tail', 1, 'accent', [[34.4, 17], [36, 13.4], [35.2, 9.6]], 3, 0.4, { norim: true }),
      // Hinterläufe, Rumpf
      E('legs', 2, 'body', [10.4, 33.5, 4.6, 5.2]), E('legs', 2, 'body', [29.6, 33.5, 4.6, 5.2]),
      E('body', 3, 'body', [20, 26.5, 10.4, 11.4]),
      E('body', 4, 'belly', [20, 29.5, 6, 8], { ring: false, show: 'front' }),
      // Glutkern in der Brust
      E('body', 5, 'accent', [20, 25.6, 3.5, 4.6], { ring: false, show: 'front', norim: true }),
      E('body', 6, '#ffd060', [20, 25.6, 1.9, 2.6], { ring: false, show: 'front', norim: true }),
      T('body', 5, 'accent', [[14.6, 21.4], [16.6, 26], [15, 31]], 1.3, 0.5, { ring: false, norim: true }),
      T('body', 5, 'accent', [[25.4, 21.4], [23.4, 26], [25, 31]], 1.3, 0.5, { ring: false, norim: true }),
      // Schultern und Vorderläufe
      E('body', 4, 'body', [9.4, 21.6, 5.4, 5.2]), E('body', 4, 'body', [30.6, 21.6, 5.4, 5.2]),
      T('body', 5, 'accent', [[6.6, 19.6], [9, 21.2], [8.6, 24]], 1.1, 0.4, { ring: false, norim: true }),
      T('body', 5, 'accent', [[33.4, 19.6], [31, 21.2], [31.4, 24]], 1.1, 0.4, { ring: false, norim: true }),
      T('body', 5, 'body', [[10, 24], [8.6, 30], [10.4, 36]], 6.4, 4.4),
      T('body', 5, 'body', [[30, 24], [31.4, 30], [29.6, 36]], 6.4, 4.4),
      E('legs', 6, 'body', [10.2, 36.2, 4.4, 2.3]), E('legs', 6, 'body', [29.8, 36.2, 4.4, 2.3]),
      ...[-2.2, 0, 2.2].flatMap((d) => [
        T('legs', 7, 'accent2', [[10.2 + d, 37], [9.8 + d * 1.6, 39.2]], 1.7, 0.2, { ring: false }),
        T('legs', 7, 'accent2', [[29.8 + d, 37], [30.2 + d * 1.6, 39.2]], 1.7, 0.2, { ring: false }),
      ]),
      // Flammenmähne
      ...[[[13, 13], [8, 11], [4.4, 5.6]], [[12.6, 16], [6.6, 16], [2.2, 12]], [[13, 19], [7, 21], [3, 19.6]], [[16, 9], [13, 5], [11.6, 0.8]]].flatMap((m) => [
        T('crest', 2, 'accent', m, 4.6, 0.5, { norim: true }), T('crest', 2, 'accent', mx(m), 4.6, 0.5, { norim: true }),
      ]),
      // Hörner nach hinten gebogen
      T('crest', 4, 'accent2', [[15, 7.4], [12.4, 3.4], [8.6, 1.8]], 3.2, 0.3),
      T('crest', 4, 'accent2', [[25, 7.4], [27.6, 3.4], [31.4, 1.8]], 3.2, 0.3),
      // Kopf mit langer Schnauze und Narbe
      P('ears', 3, 'body', [[13.4, 9.6], [11.6, 2.6], [17.8, 6.8]]), P('ears', 3, 'body', [[26.6, 9.6], [28.4, 2.6], [22.2, 6.8]]),
      P('head', 5, 'body', [[12, 9], [15.4, 5.4], [24.6, 5.4], [28, 9], [26.4, 15], [24.6, 20.8], [23.2, 25.2], [16.8, 25.2], [15.4, 20.8], [13.6, 15]]),
      P('head', 6, 'belly', [[17, 16.4], [23, 16.4], [22.8, 24.6], [17.2, 24.6]], { ring: false }),
      E('head', 7, '#0e0e16', [20, 19.4, 1.8, 1.1]),
      T('head', 7, '#9a7a70', [[13.2, 8.6], [14.4, 12], [13.4, 15.4]], 0.9, 0.5, { ring: false, norim: true }),
      eyes('fierce', [15.5, 11.4, 24.5]), mouth('snarl', [20, 22.6]),
    ],
  },

  // ---------- Felsenscherer: Panzer aus Steinplatten, Kristalle auf dem Rücken ----------
  felsenscherer: {
    colors: { body: '#6f675f', belly: '#8d8277', accent: '#b8683a', accent2: '#d9d1be', eye: '#0e0e16', glow: '#ffb030', rim: '#8fb8ff' },
    punch: 1.3, tex: 'stone',
    parts: [
      // Beine
      ...[[[9, 29], [3.6, 31], [2.2, 37.6]], [[10.6, 31.6], [6.4, 35.4], [6.2, 39]]].flatMap((l) => [T('legs', 1, 'body', l, 3.6, 1.2), T('legs', 1, 'body', mx(l), 3.6, 1.2)]),
      // Kristalle auf dem Rücken
      ...[[[15, 17], [13.4, 9.6]], [[20, 15.6], [20.4, 6.6]], [[25, 17], [27, 10.4]]].map((c) => T('crest', 2, '#9fd0ff', c, 3.8, 0.3)),
      // Panzer
      E('body', 3, 'body', [20, 27, 14.2, 9.2]),
      E('body', 5, 'accent', [11.6, 24.4, 4.4, 2.5], { rot: -24 }), E('body', 5, 'accent', [28.4, 24.4, 4.4, 2.5], { rot: 24 }),
      E('body', 5, 'belly', [20, 31.2, 9, 3.4], { show: 'front' }),
      T('body', 6, 'accent', [[9, 28.6], [13, 30], [16, 29.4]], 1.1, 0.5, { ring: false }),
      T('body', 6, 'accent', [[31, 28.6], [27, 30], [24, 29.4]], 1.1, 0.5, { ring: false }),
      // Hammerscheren
      T('body', 4, 'body', [[10.6, 24], [6.4, 20.4]], 5, 4.6), T('body', 4, 'body', [[29.4, 24], [33.6, 20.4]], 5, 4.6),
      E('body', 5, 'body', [5.6, 15.6, 5.2, 6.4], { rot: -12 }), E('body', 5, 'body', [34.4, 15.6, 5.2, 6.4], { rot: 12 }),
      T('body', 6, 'body', [[3, 12.4], [2.2, 6.6], [6.4, 2.8]], 4.2, 1.1), T('body', 6, 'body', [[37, 12.4], [37.8, 6.6], [33.6, 2.8]], 4.2, 1.1),
      T('body', 6, 'body', [[8.4, 11.8], [10.6, 7.4], [9.4, 4]], 3.2, 0.9), T('body', 6, 'body', [[31.6, 11.8], [29.4, 7.4], [30.6, 4]], 3.2, 0.9),
      // Kopf
      E('head', 5, 'body', [20, 20.2, 7.4, 5.2]),
      E('head', 6, 'accent', [20, 15.6, 6.4, 1.6], { ring: false }),
      T('head', 7, 'accent2', [[12.6, 18], [10.8, 15]], 1.4, 0.3, { ring: false }),
      T('head', 7, 'accent2', [[27.4, 18], [29.2, 15]], 1.4, 0.3, { ring: false }),
      eyes('fierce', [16.2, 19.6, 23.8]), mouth('fangs', [20, 24.4]),
    ],
  },

  // ---------- Granitkoloss: riesige Faust links, Kristallkeule rechts, ein ganzer Kristallgarten auf dem Rücken ----------
  granitkoloss: {
    colors: { body: '#5f5851', belly: '#7a7066', accent: '#b8683a', accent2: '#d9d1be', eye: '#0e0e16', glow: '#ffb030', rim: '#8fb8ff' },
    punch: 1.35, tex: 'stone',
    parts: [
      ...[[[8, 29], [2.6, 31], [1.8, 37.6]], [[10, 32], [5.4, 35.6], [5.6, 39]]].flatMap((l) => [T('legs', 1, 'body', l, 4, 1.3), T('legs', 1, 'body', mx(l), 4, 1.3)]),
      // Kristallgarten
      ...[[[12, 18], [8.4, 9], [6, 2.4]], [[16, 15], [14.6, 6], [14, 0.8]], [[21, 14], [21.6, 5], [22.6, 0.4]], [[26, 15.4], [28, 7], [30.6, 2]], [[29.6, 18.4], [32.6, 11], [35, 6.6]]].map((c, i) => T('crest', 2, i % 2 ? '#9fd0ff' : '#c4b0ff', c, 4.6, 0.3)),
      E('body', 3, 'body', [20, 26.6, 15.4, 10.6]),
      E('body', 4, 'belly', [20, 31, 10, 4.6], { show: 'front' }),
      E('body', 5, 'accent', [12, 22.4, 5.6, 2.8], { rot: -22 }), E('body', 5, 'accent', [28, 22.4, 5.6, 2.8], { rot: 22 }),
      E('body', 5, 'accent', [20, 29.4, 5, 1.6], { ring: false, show: 'front' }),
      T('body', 6, 'accent', [[8.8, 28], [13, 30.6], [16.6, 30]], 1.2, 0.5, { ring: false }),
      T('body', 6, 'accent', [[31.2, 28], [27, 30.6], [23.4, 30]], 1.2, 0.5, { ring: false }),
      // linke Faust: ein Felsbrocken
      T('body', 4, 'body', [[10.4, 25], [7.4, 22]], 6.2, 5.8),
      E('body', 5, 'body', [7, 15.4, 6.2, 7.4], { rot: -10 }),
      E('body', 6, 'belly', [5.8, 13, 3.4, 2.4], { ring: false, rot: -30 }),
      T('body', 6, 'accent', [[4, 18], [6.6, 15.6], [6.2, 11.4]], 1.3, 0.5, { ring: false }),
      // rechte Keule: Kristall
      T('body', 4, 'body', [[29.6, 25], [34, 21]], 5.4, 5),
      E('body', 5, 'body', [34.6, 17, 3.8, 4.6]),
      ...[[[33, 14.6], [30.6, 8.8]], [[35, 13.6], [36, 5.6]], [[36.8, 15.4], [39, 9.6]]].map((c) => T('body', 6, '#9fd0ff', c, 3.4, 0.3)),
      // Kopf
      E('head', 5, 'body', [20, 19.4, 7.8, 5.2]),
      E('head', 6, 'accent', [20, 14.8, 6.8, 1.7], { ring: false }),
      T('head', 7, 'accent2', [[12.4, 17.6], [10.4, 13.6]], 1.6, 0.3, { ring: false }),
      T('head', 7, 'accent2', [[27.6, 17.6], [29.6, 13.6]], 1.6, 0.3, { ring: false }),
      T('head', 7, '#9a8a78', [[24, 15.2], [26, 18.8], [24.4, 21.8]], 0.9, 0.4, { ring: false, norim: true }),
      eyes('fierce', [16, 18.9, 24]), mouth('snarl', [20, 23.8]),
    ],
  },

  // ---------- Irrlichtwächter: kapuzentragender Geist mit Hakenstab und Laterne ----------
  irrlichtwaechter: {
    colors: { body: '#2b3148', belly: '#3d4666', accent: '#64ffd0', accent2: '#d8d2c0', eye: '#05070c', glow: '#8cffe0', rim: '#4cf0c0' },
    punch: 1.3,
    parts: [
      // Geisterfeuer-Zungen am Saum
      ...[[[8, 37], [6, 31], [8.6, 27]], [[32, 37], [34, 31], [31.4, 27]], [[14, 38.6], [13, 34]], [[26, 38.6], [27, 34]]].map((w) => T('legs', 0, 'accent', w, 3, 0.4, { norim: true })),
      // Stab mit Laterne
      T('crest', 1, '#6a5a48', [[33.6, 39.4], [33.6, 14], [32.4, 6.4], [27.4, 4.2]], 1.8, 1.3),
      E('crest', 2, 'accent', [25.2, 8.4, 3.4, 3.6], { ring: false, norim: true }),
      E('crest', 3, '#eafff6', [25.2, 8.6, 1.5, 1.8], { ring: false, norim: true }),
      P('crest', 3, '#3a3a4a', [[21.4, 5.6], [29, 5.6], [28.4, 7.2], [22, 7.2]]),
      P('crest', 3, '#3a3a4a', [[22, 10.6], [28.4, 10.6], [29, 12], [21.4, 12]]),
      // Robe
      P('body', 3, 'body', [[11, 38.4], [9.4, 26], [12.6, 15], [20, 11.4], [27.4, 15], [30.6, 26], [29, 38.4], [25.4, 35.4], [22, 38.8], [19, 35.2], [15.8, 38.6]]),
      P('body', 4, 'belly', [[17, 38], [16.4, 24], [20, 20], [23.6, 24], [23, 38]], { ring: false, show: 'front' }),
      T('body', 5, 'accent', [[14.4, 30], [17, 33], [16.4, 37]], 1.1, 0.4, { ring: false, norim: true }),
      T('body', 5, 'accent', [[25.6, 30], [23, 33], [23.6, 37]], 1.1, 0.4, { ring: false, norim: true }),
      // Ärmel und Knochenhände
      T('body', 5, 'body', [[12.4, 20], [8, 25], [7.4, 29.6]], 6, 3.2),
      T('body', 5, 'body', [[27.6, 20], [31.6, 24], [32.6, 28]], 6, 3.2),
      ...[-1.4, 0, 1.4].flatMap((d) => [T('body', 6, 'accent2', [[7.4 + d * 0.6, 30], [7 + d * 1.6, 33.2]], 1, 0.2, { ring: false })]),
      ...[-1.2, 0, 1.2].flatMap((d) => [T('body', 6, 'accent2', [[33 + d * 0.5, 27.6], [33.4 + d * 0.5, 31]], 1, 0.2, { ring: false })]),
      // Kapuze mit leerem Gesicht
      E('head', 5, 'body', [20, 14.6, 7.8, 7.4]),
      P('head', 4, 'body', [[12.4, 17], [14, 8], [20, 5.6], [26, 8], [27.6, 17]]),
      E('head', 6, '#05070c', [20, 15.6, 5, 5.2], { ring: false }),
      eyes('void', [17.4, 15.2, 22.6]),
    ],
  },

  // ---------- Seelenhirte: Geweih, Knochenmaske, Kette aus Seelenlichtern ----------
  seelenhirte: {
    colors: { body: '#23283c', belly: '#363e5c', accent: '#64ffd0', accent2: '#e2dccb', eye: '#05070c', glow: '#8cffe0', rim: '#4cf0c0' },
    punch: 1.35,
    parts: [
      ...[[[6.6, 38.6], [4, 31], [7.4, 25]], [[33.4, 38.6], [36, 31], [32.6, 25]], [[13, 39], [12, 34]], [[27, 39], [28, 34]], [[20, 39.4], [20.4, 35.6]]].map((w) => T('legs', 0, 'accent', w, 3.2, 0.4, { norim: true })),
      // Robe, hoch und schmal
      P('body', 3, 'body', [[10, 38.8], [8.6, 24], [11.6, 15], [20, 11], [28.4, 15], [31.4, 24], [30, 38.8], [26, 36], [22.6, 39.4], [19, 35.8], [15, 39.2]]),
      P('body', 4, 'belly', [[16, 38], [15.4, 22], [20, 17], [24.6, 22], [24, 38]], { ring: false, show: 'front' }),
      // Ketten mit Seelenlichtern
      ...[[[14, 20], [11, 27], [12.4, 32]], [[26, 20], [29, 27], [27.6, 32]]].flatMap((c) => [
        T('body', 5, 'accent2', c, 0.9, 0.9, { ring: false }),
        E('body', 6, 'accent', [c[2][0], c[2][1] + 2, 2.2, 2.6], { ring: false, norim: true }),
        E('body', 7, '#eafff6', [c[2][0], c[2][1] + 2, 1, 1.2], { ring: false, norim: true }),
      ]),
      E('body', 6, 'accent', [20, 27.4, 2.8, 3.2], { ring: false, norim: true, show: 'front' }),
      E('body', 7, '#eafff6', [20, 27.4, 1.3, 1.6], { ring: false, norim: true, show: 'front' }),
      // Arme
      T('body', 5, 'body', [[12, 18], [7, 22], [6.4, 28]], 6.2, 3),
      T('body', 5, 'body', [[28, 18], [33, 22], [33.6, 28]], 6.2, 3),
      ...[-1.5, 0, 1.5].flatMap((d) => [
        T('body', 6, 'accent2', [[6.4 + d * 0.6, 28.6], [5.8 + d * 1.7, 33]], 1.1, 0.2, { ring: false }),
        T('body', 6, 'accent2', [[33.6 + d * 0.6, 28.6], [34.2 + d * 1.7, 33]], 1.1, 0.2, { ring: false }),
      ]),
      // Geweih
      ...[[[15.4, 8.4], [12, 5], [8.6, 4.4], [5.6, 1.8]], [[12, 5], [11, 0.8]], [[9.6, 4.6], [7.4, 8]], [[17, 6.6], [16.4, 1.2]]].flatMap((a) => [
        T('crest', 3, 'accent2', a, 2.6, 0.4), T('crest', 3, 'accent2', mx(a), 2.6, 0.4),
      ]),
      // Kopf: Knochenmaske in Kapuze
      P('head', 4, 'body', [[12, 16.6], [13, 7.6], [20, 4.8], [27, 7.6], [28, 16.6]]),
      E('head', 5, 'accent2', [20, 11.6, 5.8, 7.2]),
      E('head', 6, '#05070c', [20, 15.8, 1.5, 1.7], { ring: false }),
      T('head', 6, '#05070c', [[17.4, 18], [17.2, 21]], 0.8, 0.5, { ring: false, norim: true }),
      T('head', 6, '#05070c', [[20, 18.4], [20, 21.4]], 0.8, 0.5, { ring: false, norim: true }),
      T('head', 6, '#05070c', [[22.6, 18], [22.8, 21]], 0.8, 0.5, { ring: false, norim: true }),
      eyes('void', [17.2, 10.8, 22.8]),
    ],
  },
};
