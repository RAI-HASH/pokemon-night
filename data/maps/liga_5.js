// Liga, Halle der Champion: Aeon wartet. Nach dem Sieg ist das Spiel (in der Hauptstory) geschafft.
// Alle Zeilen sind 10 Zeichen lang.

export default {
  id: 'liga_5',
  name: 'Liga: Champion',
  spawn: { x: 4, y: 9, dir: 'up' },
  respawn: null,
  indoor: true,

  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'w________w',
    'w________w',
    'wp______pw',
    'w________w',
    'w________w',
    'w________w',
    'wp______pw',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],

  warps: {
    '4,10': { map: 'liga_4', x: 4, y: 2, dir: 'down' },
    '5,10': { map: 'liga_4', x: 4, y: 2, dir: 'down' },
  },

  interact: {
  },

  npcs: [
    { x: 4, y: 3, dir: 'down', look: 'leader', trainer: 'aeon', sight: 6 },
  ],
};
