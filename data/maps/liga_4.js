// Liga, Halle 4: Der Elite-Trainer wartet vor der Tür. Die Tür öffnet sich erst nach dem Sieg.
// Alle Zeilen sind 10 Zeichen lang.

export default {
  id: 'liga_4',
  name: 'Liga: Halle 4',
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
    '4,8': { map: 'liga_3', x: 4, y: 2, dir: 'down' },
    '5,8': { map: 'liga_3', x: 4, y: 2, dir: 'down' },
    '4,1': { map: 'liga_5', x: 4, y: 9, dir: 'up', requires: { defeated: 'voss' }, lockedText: ['Die Tür ist versiegelt.', 'Besiege erst den Elite-Trainer!'] },
    '5,1': { map: 'liga_5', x: 4, y: 9, dir: 'up', requires: { defeated: 'voss' }, lockedText: ['Die Tür ist versiegelt.', 'Besiege erst den Elite-Trainer!'] },
  },

  interact: {
  },

  npcs: [
    { x: 4, y: 3, dir: 'down', look: 'leader', trainer: 'voss', sight: 5 },
  ],
};
