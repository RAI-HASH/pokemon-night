// Baukasten für die Innenräume einer Stadt: Pflegehaus, Laden und Arena aus den Vorlagen in innen.js.
// Jeder Raum bekommt seine Türen zurück nach draußen (Fußmatte -> Platz vor der Tür der Stadt).

import { pflegehaus, laden, arena } from './innen.js';

/**
 * @param {object} o
 * @param {string} o.key        Kürzel der Stadt (Karten heißen pflegehaus_<key>, laden_<key>)
 * @param {string} o.town       Karten-ID der Stadt draußen
 * @param {number[]} o.pflege   Tür des Pflegehauses [x, y] (draußen)
 * @param {number[]} o.shop     Tür des Ladens
 * @param {number[]} o.arenaDoor Tür der Arena
 * @param {string} o.arenaId    Karten-ID der Arena
 * @param {string} o.arenaName  Anzeigename
 * @param {string} o.leader     Trainer-ID des Arenaleiters
 * @param {string} o.helper     Trainer-ID des Arena-Trainers
 */
export function stadtInnen({ key, town, pflege, shop, arenaDoor, arenaId, arenaName, leader, helper }) {
  const back = (door) => {
    const w = { map: town, x: door[0], y: door[1] + 1, dir: 'down' };
    return { '4,7': w, '5,7': w };
  };
  return {
    pflegehaus: { ...pflegehaus, id: `pflegehaus_${key}`, warps: back(pflege), respawn: { map: town, x: pflege[0], y: pflege[1] + 1, dir: 'down' } },
    laden: { ...laden, id: `laden_${key}`, warps: back(shop) },
    arena: {
      ...arena,
      id: arenaId,
      name: arenaName,
      warps: { '4,8': { map: town, x: arenaDoor[0], y: arenaDoor[1] + 1, dir: 'down' }, '5,8': { map: town, x: arenaDoor[0], y: arenaDoor[1] + 1, dir: 'down' } },
      npcs: [
        { x: 4, y: 2, dir: 'down', look: 'leader', trainer: leader, sight: 0 },
        { x: 5, y: 5, dir: 'left', look: 'trainerBlue', trainer: helper, sight: 3 },
      ],
    },
  };
}
