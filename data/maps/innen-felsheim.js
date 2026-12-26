// Pflegehaus, Laden und Gestein-Arena von Felsheim.

import { pflegehaus, laden, arena } from './innen.js';

export const pflegehausFH = {
  ...pflegehaus,
  id: 'pflegehaus_fh',
  warps: {
    '4,7': { map: 'felsheim', x: 5, y: 5, dir: 'down' },
    '5,7': { map: 'felsheim', x: 5, y: 5, dir: 'down' },
  },
  respawn: { map: 'felsheim', x: 5, y: 5, dir: 'down' },
};

export const ladenFH = {
  ...laden,
  id: 'laden_fh',
  warps: {
    '4,7': { map: 'felsheim', x: 19, y: 5, dir: 'down' },
    '5,7': { map: 'felsheim', x: 19, y: 5, dir: 'down' },
  },
};

export const arenaGestein = {
  ...arena,
  id: 'arena_gestein',
  name: 'Gestein-Arena',
  warps: {
    '4,8': { map: 'felsheim', x: 12, y: 5, dir: 'down' },
    '5,8': { map: 'felsheim', x: 12, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'granit', sight: 0 },
    { x: 3, y: 5, dir: 'right', look: 'trainerRed', trainer: 'bruno', sight: 3 },
  ],
};
