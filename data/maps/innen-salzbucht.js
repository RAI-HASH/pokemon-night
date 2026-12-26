// Pflegehaus, Laden und Wasser-Arena von Salzbucht.

import { pflegehaus, laden, arena } from './innen.js';

export const pflegehausSB = {
  ...pflegehaus,
  id: 'pflegehaus_sb',
  warps: {
    '4,7': { map: 'salzbucht', x: 5, y: 5, dir: 'down' },
    '5,7': { map: 'salzbucht', x: 5, y: 5, dir: 'down' },
  },
  respawn: { map: 'salzbucht', x: 5, y: 5, dir: 'down' },
};

export const ladenSB = {
  ...laden,
  id: 'laden_sb',
  warps: {
    '4,7': { map: 'salzbucht', x: 25, y: 5, dir: 'down' },
    '5,7': { map: 'salzbucht', x: 25, y: 5, dir: 'down' },
  },
};

export const arenaWasser = {
  ...arena,
  id: 'arena_wasser',
  name: 'Wasser-Arena',
  warps: {
    '4,8': { map: 'salzbucht', x: 15, y: 5, dir: 'down' },
    '5,8': { map: 'salzbucht', x: 15, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'meeri', sight: 0 },
    { x: 5, y: 5, dir: 'left', look: 'trainerBlue', trainer: 'tom', sight: 3 },
  ],
};
