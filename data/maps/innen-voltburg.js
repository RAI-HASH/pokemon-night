// Pflegehaus, Laden, Kraftwerk und Elektro-Arena von Voltburg.

import { pflegehaus, laden, arena } from './innen.js';

export const pflegehausVB = {
  ...pflegehaus,
  id: 'pflegehaus_vb',
  warps: {
    '4,7': { map: 'voltburg', x: 5, y: 5, dir: 'down' },
    '5,7': { map: 'voltburg', x: 5, y: 5, dir: 'down' },
  },
  respawn: { map: 'voltburg', x: 5, y: 5, dir: 'down' },
};

export const ladenVB = {
  ...laden,
  id: 'laden_vb',
  warps: {
    '4,7': { map: 'voltburg', x: 29, y: 5, dir: 'down' },
    '5,7': { map: 'voltburg', x: 29, y: 5, dir: 'down' },
  },
};

// Das Kraftwerk: Der Techniker braucht das Dynamo-Teil aus dem Bergwerk (Felsheim). Danach hat Voltburg wieder Strom.
export const kraftwerk = {
  id: 'kraftwerk',
  name: 'Kraftwerk',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wQEp__pEQw',
    'w________w',
    'w__KKKK__w',
    'w________w',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'voltburg', x: 24, y: 5, dir: 'down' },
    '5,7': { map: 'voltburg', x: 24, y: 5, dir: 'down' },
  },
  npcs: [
    {
      x: 4, y: 3, dir: 'down', look: 'clerk',
      quest: {
        needs: 'dynamoteil', sets: 'kraftwerk_laeuft',
        ask: ['Der Dynamo ist kaputt!', 'Ein Kapuzenträger hat das Teil ausgebaut und ist nach Westen verschwunden.', 'Im Bergwerk von Felsheim soll er sich versteckt haben.', 'Aber es ist dort stockdunkel! Nimm Licht mit.'],
        done: ['Das Dynamo-Teil! Wunderbar!', 'Ich baue es gleich ein ...', 'Es läuft! Voltburg hat wieder Strom!', 'Die Arena und die Brücke sind wieder offen.'],
        after: ['Der Dynamo brummt wieder. Danke dir!', 'Geh ruhig zur Arena!'],
      },
    },
  ],
  interact: {},
};

export const arenaElektro = {
  ...arena,
  id: 'arena_elektro',
  name: 'Elektro-Arena',
  warps: {
    '4,8': { map: 'voltburg', x: 11, y: 5, dir: 'down' },
    '5,8': { map: 'voltburg', x: 11, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'funka', sight: 0 },
    { x: 5, y: 5, dir: 'left', look: 'trainerGreen', trainer: 'tilda', sight: 3 },
  ],
};
