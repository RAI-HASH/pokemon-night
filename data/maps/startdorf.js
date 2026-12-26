// Erste Test-Karte: Startdorf.
// Jede Zeile ist eine Reihe Felder, Zeichen siehe tiles.js.
// Alle Zeilen müssen gleich lang sein (20 Zeichen).

export default {
  id: 'startdorf',
  name: 'Startdorf',
  spawn: { x: 11, y: 10, dir: 'up' },

  rows: [
    '####################',
    '#..................#',
    '#..ff.....RRRR.....#',
    '#.........HHHH..f..#',
    '#.........HDHH.....#',
    '#..........,.......#',
    '#..........,.......#',
    '#..........,.......#',
    '#..S.......,.......#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#..........,.......#',
    '#.ff.......,....~~~#',
    '#..........,...~~~~#',
    '#..........,..~~~~~#',
    '#.....ff...,..~~~~~#',
    '#..........,.......#',
    '#..........,.......#',
    '####################',
  ],

  // Texte, die erscheinen, wenn man mit A davor steht. Schlüssel: "x,y" des Feldes.
  interact: {
    '3,8': ['Willkommen in Startdorf!', 'Mit B kannst du rennen. Mit A sprichst du mit Dingen und Leuten.'],
    '11,4': 'Die Tür klemmt. Vielleicht später.',
  },
};
