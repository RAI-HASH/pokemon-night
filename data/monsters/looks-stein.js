// Aussehen der sechs Stein-Entwicklungen. Jede Form baut auf der Vorstufe auf (reshape aus looks-starter.js):
// gleiche Silhouette, größer, kräftigere Farben und neue Teile. Die Arten stehen in arten-stein.js, der Pokédex in dex-stein.js.

import { E, P, T, V } from './kit.js';
import { reshape } from './looks-starter.js';

/** base = alle Aussehen der Vorstufen (registry.js). */
export function looksStein(base) {
  return {
    // Zappel -> Zapparo: Blitzkrone und Gewitterfell
    zapparo: reshape(base.zappel, { sx: 1.06, sy: 1.06, ax: 20, ay: 39 }, {
      colors: { body: '#3a7ae0', belly: '#e8f6ff', accent: '#ffe23c', accent2: '#1a3a96', rim: '#fff7b0', glow: '#fff3a0' },
      extra: [
        P('crest', 7, 'accent', [[7.4, 18], [4.6, 8], [9.8, 14.4], [9, 3.6], [13.4, 13.8], [15.6, 6], [14.6, 17.4]]),
        P('crest', 8, '#fffbd0', [[8.6, 15.4], [7.2, 10.4], [10.4, 13.6]], { ring: false, norim: true }),
        V('body', 7, [[16, 24], [20, 21], [24, 24.6], [29, 22]], 1.1, 0.4),
        V('body', 7, [[14, 31], [19, 29], [25, 31.4]], 0.9, 0.4),
      ],
    }),

    // Quallo -> Quallkron: Schirm mit Krone aus Fangfäden und leuchtenden Perlen
    quallkron: reshape(base.quallo, { sx: 1.1, sy: 1.1, ax: 20, ay: 39 }, {
      colors: { body: '#7a5ad8', belly: '#e8dcff', accent: '#40d8e8', accent2: '#3a2896', rim: '#d8f6ff', glow: '#80f0ff' },
      extra: [
        T('crest', 6, 'accent', [[13, 8], [10, 2.4], [6.6, 4]], 1.4, 0.3),
        T('crest', 6, 'accent', [[20, 6], [20, 0.6], [23.4, 0.2]], 1.4, 0.3),
        T('crest', 6, 'accent', [[27, 8], [30, 2.4], [33.4, 4]], 1.4, 0.3),
        E('crest', 7, '#ffffff', [10, 2.6, 1.2, 1.2], { ring: false, norim: true }),
        E('crest', 7, '#ffffff', [23.4, 0.8, 1.2, 1.2], { ring: false, norim: true }),
        E('crest', 7, '#ffffff', [33.4, 4, 1.2, 1.2], { ring: false, norim: true }),
        V('body', 7, [[12, 14], [16, 10.4], [20, 9.4], [24, 10.4], [28, 14]], 1, 0.4),
      ],
    }),

    // Moosling -> Moosbaron: breiter Waldbaron mit Blätterkragen und Pilzhut
    moosbaron: reshape(base.moosling, { sx: 1.08, sy: 1.1, ax: 20, ay: 39 }, {
      colors: { body: '#6a8a46', belly: '#e8f0c0', accent: '#e8483c', accent2: '#ffffff', rim: '#d8ff9a', glow: '#c8ff7a' },
      extra: [
        P('crest', 6, '#2f7a34', [[8, 20], [3.4, 13], [11.4, 15.6]]),
        P('crest', 6, '#2f7a34', [[32, 20], [36.6, 13], [28.6, 15.6]]),
        P('crest', 7, '#4fb04a', [[11, 14], [8, 6], [15.4, 10.6]]),
        P('crest', 7, '#4fb04a', [[29, 14], [32, 6], [24.6, 10.6]]),
        E('crest', 8, 'accent', [20, 7, 5.4, 3.2]),
        E('crest', 9, 'accent2', [17.6, 6.4, 1.2, 1], { ring: false, norim: true }),
        E('crest', 9, 'accent2', [22.6, 7.6, 1.2, 1], { ring: false, norim: true }),
      ],
    }),

    // Kiesel -> Kieselkoloss: Fels-Koloss mit Kristallen auf dem Rücken
    kieselkoloss: reshape(base.kiesel, { sx: 1.03, sy: 1.14, ax: 21, ay: 38.6 }, {
      colors: { body: '#8a8478', belly: '#d8cfb8', accent: '#5a5246', accent2: '#ff8a3c', rim: '#ffd8a0', glow: '#ffb860' },
      soft: false, punch: 1.2,
      extra: [
        P('crest', 6, 'accent2', [[14, 14], [16.4, 2], [19.6, 13]]),
        P('crest', 6, 'accent2', [[19, 12.6], [23.6, 0.6], [26.6, 13.4]]),
        P('crest', 6, 'accent2', [[25, 14], [30, 5.4], [31.4, 16]]),
        P('crest', 7, '#fff0c0', [[16.2, 11], [16.6, 6], [18.2, 11]], { ring: false, norim: true }),
        P('crest', 7, '#fff0c0', [[21.6, 10], [23, 4.6], [24.4, 10.4]], { ring: false, norim: true }),
        V('body', 7, [[14, 26], [18, 29], [23, 27.4], [28, 30]], 1, 0.4),
      ],
    }),

    // Schemi -> Schemenfürst: Schemen mit Hörnerkrone und glühenden Augenhöhlen
    schemenfuerst: reshape(base.schemi, { sx: 1.04, sy: 1, ax: 20, ay: 39 }, {
      colors: { body: '#3a2a78', belly: '#7a62c8', accent: '#14102a', accent2: '#ff5ac8', rim: '#d8b8ff', glow: '#ff8ae0' },
      extra: [
        T('crest', 6, 'accent2', [[14, 8], [10.4, 3.4], [6.4, 4]], 2, 0.3),
        T('crest', 6, 'accent2', [[26, 8], [29.6, 3.4], [33.6, 4]], 2, 0.3),
        T('crest', 6, 'accent2', [[20, 6], [20, 2.4], [22, 1.6]], 1.8, 0.3),
        V('body', 7, [[13, 20], [17, 24], [23, 24], [27, 20]], 1, 0.4),
      ],
    }),

    // Pieps -> Windpieper: kräftiger Vogel mit langen Schwungfedern und Federhaube
    windpieper: reshape(base.pieps, { sx: 1.1, sy: 1.14, ax: 20, ay: 39 }, {
      colors: { body: '#3a9ae0', belly: '#fff4e0', accent: '#ffc43c', accent2: '#1c58b8', rim: '#e0f6ff', glow: '#bfeaff' },
      extra: [
        T('crest', 6, 'accent', [[13, 13], [12, 6], [15.6, 1.6]], 1.6, 0.3),
        T('crest', 6, 'accent', [[15, 12.6], [16.6, 5], [20.6, 2]], 1.6, 0.3),
        T('crest', 6, 'accent2', [[32, 28], [37, 22], [39.4, 14]], 2.2, 0.4),
        T('crest', 6, 'accent2', [[31, 31], [37.6, 27], [40, 21]], 2, 0.4),
      ],
    }),
  };
}
