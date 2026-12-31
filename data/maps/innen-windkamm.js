// Pflegehaus, Laden, Flugschule und Flug-Arena von Windkamm.

import { pflegehaus, laden, arena } from './innen.js';

export const pflegehausWK = {
  ...pflegehaus,
  id: 'pflegehaus_wk',
  warps: {
    '4,7': { map: 'windkamm', x: 5, y: 5, dir: 'down' },
    '5,7': { map: 'windkamm', x: 5, y: 5, dir: 'down' },
  },
  respawn: { map: 'windkamm', x: 5, y: 5, dir: 'down' },
};

export const ladenWK = {
  ...laden,
  id: 'laden_wk',
  warps: {
    '4,7': { map: 'windkamm', x: 26, y: 5, dir: 'down' },
    '5,7': { map: 'windkamm', x: 26, y: 5, dir: 'down' },
  },
};

// Die alte Flugschule ist jetzt der Mondpalast der Elben (data/maps/palast.js).

export const arenaFlug = {
  ...arena,
  id: 'arena_flug',
  name: 'Flug-Arena',
  warps: {
    '4,8': { map: 'windkamm', x: 16, y: 5, dir: 'down' },
    '5,8': { map: 'windkamm', x: 16, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'boee', sight: 0 },
    { x: 5, y: 5, dir: 'left', look: 'trainerBlue', trainer: 'falko', sight: 3 },
  ],
};
