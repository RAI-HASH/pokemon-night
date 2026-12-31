// Baut die Tempel der Völker (Daten: data/maps/tempel.js). Sie stehen dort, wo früher die Arenen waren.
// Im Spiel: interact-Einträge { tempel: 'priester' | 'schale' | 'altar' } (game.js, _tempel).

import { TEMPEL, TEMPEL_PLAN, TEMPEL_PRIESTER, TEMPEL_GLAEUBIGE, TEMPEL_VOLK } from '../../data/maps/tempel.js';

/** Eine Tempelkarte. */
export function tempelKarte(t) {
  const v = TEMPEL_VOLK[t.volk] ?? TEMPEL_VOLK.mensch;
  const rows = [...TEMPEL_PLAN];
  const h = rows.length;
  const ausgang = rows[h - 2].indexOf('X');
  const interact = {};
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'Л') interact[`${x},${y}`] = x === TEMPEL_PRIESTER.x ? { tempel: 'priester' } : { tempel: 'altar' };
    if (c === 'М') interact[`${x},${y}`] = { tempel: 'schale' };
  }));
  return {
    id: t.id, name: t.name, indoor: true, tempel: t.volk,
    rows,
    warps: { [`${ausgang},${h - 2}`]: { map: t.ort, x: t.tuer[0], y: t.tuer[1] + 1, dir: 'down' } },
    entry: { x: ausgang, y: h - 3, dir: 'up' },
    interact,
    npcs: [
      { ...TEMPEL_PRIESTER, dir: 'down', look: v.priester, text: v.gruss },
      ...TEMPEL_GLAEUBIGE.map((p, i) => ({ ...p, look: v.glaeubige[i][0], text: v.glaeubige[i][1] })),
    ],
  };
}

export const TEMPEL_KARTEN = TEMPEL.map(tempelKarte);
