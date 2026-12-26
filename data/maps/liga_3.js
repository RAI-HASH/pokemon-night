// Liga, Halle 3: Der Elite-Trainer wartet vor der Tür. Die Tür öffnet sich erst nach dem Sieg.
// Alle Zeilen sind 10 Zeichen lang.

export default {
  id: 'liga_3',
  name: 'Liga: Halle 3',
  spawn: { x: 4, y: 7, dir: 'up' },
  respawn: null,
  indoor: true,

  rows: [
    'wwwwwwwwww',
    'wwwwDDwwww',
    'w________w',
    'wp______pw',
    'w________w',
    'w________w',
    'wp______pw',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],

  warps: {
    '4,8': { map: 'liga_2', x: 4, y: 2, dir: 'down' },
    '5,8': { map: 'liga_2', x: 4, y: 2, dir: 'down' },
    '4,1': { map: 'liga_4', x: 4, y: 7, dir: 'up', requires: { defeated: 'terra' }, lockedText: ['Die Tür ist versiegelt.', 'Besiege erst den Elite-Trainer!'] },
    '5,1': { map: 'liga_4', x: 4, y: 7, dir: 'up', requires: { defeated: 'terra' }, lockedText: ['Die Tür ist versiegelt.', 'Besiege erst den Elite-Trainer!'] },
  },

  interact: {
  },

  npcs: [
    { x: 4, y: 3, dir: 'down', look: 'leader', trainer: 'terra', sight: 5 },
  ],
};
