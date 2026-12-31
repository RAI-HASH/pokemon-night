// Baut die Paläste der Völker (Daten: data/maps/palast.js).
// Im Spiel: interact-Einträge { palast: 'herrscher' } auf den Thronstufen (game.js, _palast).

import { PALAESTE, PALAST_PLAN, PALAST_THRON, PALAST_WACHEN, PALAST_HOF, PALAST_VOLK } from '../../data/maps/palast.js';

/** Eine Palastkarte. */
export function palastKarte(p) {
  const v = PALAST_VOLK[p.volk] ?? PALAST_VOLK.mensch;
  const rows = [...PALAST_PLAN];
  const h = rows.length;
  const ausgang = rows[h - 2].indexOf('X');
  const interact = {};
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'Ь') interact[`${x},${y}`] = { palast: 'herrscher' }; }));
  return {
    id: p.id, name: p.name, indoor: true, tempel: p.volk, palast: p.volk,
    rows,
    warps: { [`${ausgang},${h - 2}`]: { map: p.ort, x: p.tuer[0], y: p.tuer[1] + 1, dir: 'down' } },
    entry: { x: ausgang, y: h - 3, dir: 'up' },
    interact,
    npcs: [
      { ...PALAST_THRON, dir: 'down', look: v.herrscher.look, text: v.gruss, theke: true },   // theke: man spricht über die Thronstufen
      ...PALAST_WACHEN.map((w) => ({ ...w, look: v.wache, text: ['Sprich mit dem Thron. Von den Stufen aus.'] })),
      ...PALAST_HOF.map((q, i) => ({ ...q, look: v.hof[i][0], text: v.hof[i][1] })),
    ],
  };
}

export const PALAST_KARTEN = PALAESTE.map(palastKarte);
