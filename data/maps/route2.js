// Route 2: von Kristallstadt nach Westen. Büsche versperren den Weg (Sichel nötig, bekommt man von Kira).
// Hinter dem Busch oben liegt ein Fundstück. Das Westende ist noch gesperrt (Salzbucht kommt in Abschnitt B).
// Alle Zeilen sind 28 Zeichen lang.

export default {
  id: 'route2',
  name: 'Route 2',
  spawn: { x: 26, y: 7, dir: 'left' },
  respawn: null,

  rows: [
    '############################',
    '#..GGGGG.....#.....#.......#',
    '#..GGGGG.....#...T.#GGGG...#',
    '#..GGGGG.....#.....#GGGG...#',
    '#............###u###GGGG...#',
    '#....f.......#.........S...#',
    '#S......f....u.............#',
    '#,,,,,,,,,,,,u,,,,,,,,,,,,,,',
    '#............u.............#',
    '#.GGGGG...GGG#GG........f..#',
    '#.GGGGG...GGG#GG......f....#',
    '#.GGGGG...GGG#GG...........#',
    '#............#.............#',
    '############################',
  ],

  warps: {
    '27,7': { map: 'kristallstadt', x: 1, y: 11, dir: 'right' },
  },

  interact: {
    '23,5': ['Route 2', 'Osten: Kristallstadt. Westen: Salzbucht.', 'Büsche schneidet man mit einer Sichel ab.'],
    '1,6': ['Hier wird noch gebaut!', 'Der Weg nach Salzbucht ist noch nicht fertig.'],
    '17,2': { item: 'kraftelixier', n: 1, id: 'route2_elixier', leave: '.' },
  },

  npcs: [
    { x: 20, y: 8, dir: 'left', look: 'trainerBlue', trainer: 'lena', sight: 4 },
    { x: 8, y: 8, dir: 'right', look: 'trainerGreen', trainer: 'jonas', sight: 4 },
  ],

  encounters: [
    { species: 'ruedan', min: 7, max: 10, weight: 16 },
    { species: 'kuhloss', min: 7, max: 10, weight: 10 },
    { species: 'rankviper', min: 7, max: 10, weight: 10 },
    { species: 'fluffo', min: 6, max: 9, weight: 14 },
    { species: 'zappel', min: 6, max: 9, weight: 12 },
    { species: 'pieps', min: 6, max: 9, weight: 10 },
    { species: 'sturzaar', min: 9, max: 11, weight: 4 },
    { species: 'zangor', min: 9, max: 11, weight: 5 },
  ],
};
