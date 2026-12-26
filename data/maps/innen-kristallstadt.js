// Pflegehaus und Laden von Kristallstadt (gleicher Aufbau wie in Startdorf, aber andere Ausgänge).
// "respawn" im Pflegehaus: Hier wachst du nach einer Niederlage auf, sobald du dich hier hast heilen lassen.

import { pflegehaus, laden } from './innen.js';

export const pflegehausKS = {
  ...pflegehaus,
  id: 'pflegehaus_ks',
  warps: {
    '4,7': { map: 'kristallstadt', x: 4, y: 5, dir: 'down' },
    '5,7': { map: 'kristallstadt', x: 4, y: 5, dir: 'down' },
  },
  respawn: { map: 'kristallstadt', x: 4, y: 5, dir: 'down' },
};

export const ladenKS = {
  ...laden,
  id: 'laden_ks',
  warps: {
    '4,7': { map: 'kristallstadt', x: 24, y: 5, dir: 'down' },
    '5,7': { map: 'kristallstadt', x: 24, y: 5, dir: 'down' },
  },
};
