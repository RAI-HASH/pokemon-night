// Route 3: von Voltburg nach Westen, Richtung Felsheim. Ein kleiner Teich, Gras, zwei Trainer und eine Nische hinter einem Busch.
// Alle Zeilen sind 30 Zeichen lang.

export default {
  id: 'route3',
  name: 'Route 3',
  spawn: { x: 28, y: 7, dir: 'left' },
  respawn: null,

  rows: [
    '##############################',
    '#............................#',
    '#..GGGGGG...........GGGGG....#',
    '#..GGGGGG...........GGGGG....#',
    '#..GGGGGG..f........GGGGG....#',
    '#.........f...S..........f...#',
    '#............................#',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#................------......#',
    '#..GGGG.....GGGGG.~~~~..#u##.#',
    '#..GGGG..f..GGGGG.~~~~.#....##',
    '#..GGGG.....GGGGG.~~~~.#..T.##',
    '#................------#....##',
    '##############################',
  ],

  warps: {
    '29,7': { map: 'voltburg', x: 1, y: 13, dir: 'right' },
    '0,7': { map: 'felsheim', x: 28, y: 11, dir: 'left' },
  },

  interact: {
    '14,5': ['Route 3', 'Osten: Voltburg. Westen: Felsheim.', 'Dort wird nach Erz gegraben.'],
    '26,11': { item: 'silberstein', n: 3, id: 'route3_nische', leave: '.' },
  },

  npcs: [
    { x: 20, y: 6, dir: 'down', look: 'trainerGreen', trainer: 'hanna', sight: 2 },
    { x: 8, y: 8, dir: 'up', look: 'trainerBlue', trainer: 'kai', sight: 2 },
  ],

  encounters: [
    { species: 'ruedan', min: 17, max: 20, weight: 16 },
    { species: 'kuhloss', min: 17, max: 20, weight: 12 },
    { species: 'rankviper', min: 17, max: 20, weight: 12 },
    { species: 'kiesel', min: 17, max: 20, weight: 12 },
    { species: 'zangor', min: 18, max: 21, weight: 6 },
    { species: 'sturzaar', min: 18, max: 21, weight: 5 },
    { species: 'pieps', min: 16, max: 19, weight: 8 },
  ],
};
