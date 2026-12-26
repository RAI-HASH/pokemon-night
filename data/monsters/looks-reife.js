// Aussehen der acht Level-Entwicklungen (arten-reife.js): aus den Vorstufen umgeformt (reshape), mit neuen Teilen.

import { E, P, T, V } from './kit.js';
import { reshape } from './looks-starter.js';

const S = { sx: 0.94, sy: 0.94, ax: 20, ay: 39 };

/** base = alle Aussehen der Vorstufen (registry.js). */
export function looksReife(base) {
  return {
    wollmantel: reshape(base.fluffo, S, {
      colors: { body: '#d8b48a', belly: '#fff2dc', accent: '#8a5c34', accent2: '#f0a0a8', rim: '#fff6e0' },
      extra: [
        E('body', 6, 'belly', [11, 27, 6.2, 5], { ring: false }),
        E('body', 7, 'belly', [14, 31, 4.4, 3.6], { ring: false }),
        T('crest', 6, 'accent', [[11, 15], [8, 10], [12, 9]], 2, 0.4),
        T('crest', 6, 'accent', [[14, 14], [13, 8.4], [16, 9]], 1.8, 0.4),
      ],
    }),
    gigavolt: reshape(base.ampero, { sx: 0.9, sy: 0.9, ax: 20, ay: 39 }, {
      colors: { body: '#2a52b8', belly: '#fff08a', accent: '#ffe23c', accent2: '#14295e', rim: '#c8e0ff', glow: '#fff3a0' },
      extra: [
        T('crest', 6, 'accent', [[13, 8], [10, 4], [12, 1.4]], 1.4, 0.3),
        T('crest', 6, 'accent', [[27, 8], [30, 4], [28, 1.4]], 1.4, 0.3),
        V('body', 7, [[12, 20], [17, 17], [23, 17], [28, 20]], 1.1, 0.4),
        V('body', 7, [[13, 28], [18, 31], [23, 31], [27, 28]], 1, 0.4),
      ],
    }),
    monolith: reshape(base.brockus, { sx: 0.96, sy: 0.94, ax: 20, ay: 39 }, {
      colors: { body: '#6a6f7a', belly: '#a8acb6', accent: '#3a3f48', accent2: '#58f0e0', rim: '#c0fff4', glow: '#80fff0' },
      soft: false, punch: 1.2,
      extra: [
        P('crest', 6, 'accent2', [[14, 9], [15.4, 1.6], [18, 8.6]]),
        P('crest', 6, 'accent2', [[22, 8.6], [24.6, 1], [26.6, 9.4]]),
        P('crest', 7, '#e8fffc', [[15.2, 7.4], [15.6, 4], [16.8, 7.2]], { ring: false, norim: true }),
        V('body', 7, [[12, 24], [17, 27], [23, 26], [28, 30]], 1, 0.4),
      ],
    }),
    wolkenhort: reshape(base.wolkina, S, {
      colors: { body: '#c8d4ee', belly: '#f4f8ff', accent: '#6a7ec4', accent2: '#f0a0c8', rim: '#e4eeff' },
      extra: [
        T('crest', 5, 'accent', [[9, 18], [4, 14], [3, 9]], 2.4, 0.4),
        T('crest', 5, 'accent', [[31, 18], [36, 14], [37, 9]], 2.4, 0.4),
        E('crest', 6, 'accent', [20, 6, 5, 2.2], { ring: false }),
      ],
    }),
    nebelgeist: reshape(base.nebuli, { sx: 0.9, sy: 0.9, ax: 20, ay: 39 }, {
      colors: { body: '#2e2858', belly: '#6a5ea8', accent: '#ffd870', accent2: '#8af0d8', rim: '#8af0d8', glow: '#fff0c0' },
      extra: [
        T('crest', 6, 'accent2', [[13, 12], [9, 6], [6, 6.4]], 2, 0.3),
        T('crest', 6, 'accent2', [[27, 12], [31, 6], [34, 6.4]], 2, 0.3),
        E('crest', 7, '#fff0c0', [14.6, 9.6, 1.4, 1.4], { ring: false, norim: true }),
        E('crest', 7, '#fff0c0', [25.4, 9.6, 1.4, 1.4], { ring: false, norim: true }),
      ],
    }),
    funkelflug: reshape(base.kolibrix, { sx: 0.92, sy: 0.92, ax: 20, ay: 39 }, {
      colors: { body: '#12b88a', belly: '#f6fff4', accent: '#ff3f8a', accent2: '#ffe05a', rim: '#b8fff0' },
      extra: [
        T('tail', 3, 'accent', [[30, 31], [36, 36], [39, 39]], 1.4, 0.3),
        T('tail', 3, 'accent2', [[29, 30], [35, 33], [38.6, 36]], 1.2, 0.3),
        T('crest', 6, 'accent', [[18, 8], [17, 3.6], [20.6, 5]], 1.2, 0.3),
      ],
    }),
    nusswaechter: reshape(base.haselmon, S, {
      colors: { body: '#9a6a34', belly: '#e8c68a', accent: '#4f8a2a', accent2: '#2c5a1c', rim: '#ffe0a8' },
      extra: [
        P('crest', 6, '#4f8a2a', [[9, 18], [3.6, 12], [12, 13.6]]),
        P('crest', 6, '#4f8a2a', [[31, 18], [36.4, 12], [28, 13.6]]),
        E('crest', 7, 'accent2', [20, 6, 6, 3.2]),
        E('crest', 8, '#d8a050', [20, 4.8, 2, 1.4], { ring: false, norim: true }),
      ],
    }),
    teichregent: reshape(base.tuempelo, { sx: 0.94, sy: 0.92, ax: 21, ay: 39 }, {
      colors: { body: '#38a898', belly: '#b8ecd8', accent: '#1f56b8', accent2: '#ffffff', rim: '#c8f4ff' },
      extra: [
        E('crest', 6, '#2c8a4c', [25, 10, 5.4, 1.8]),
        E('crest', 7, '#ff9ac8', [25, 8.8, 2.2, 1.4]),
        E('crest', 6, '#2c8a4c', [32, 14, 3.4, 1.3]),
        E('crest', 7, '#ffffff', [32, 13.2, 1.3, 0.9], { ring: false, norim: true }),
      ],
    }),
  };
}
