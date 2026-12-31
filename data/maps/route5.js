// Route 5 (Flussroute): von der Ost-Brücke in Voltburg nach Osten, Richtung Nebelmoor.
// Ein Fluss (nur mit Floß), eine Buschwand (Sichel), eine Fluss-Insel und eine Nische hinter einem Busch.
// Alle Zeilen sind 34 Zeichen lang.

export default {
  id: 'route5',
  name: 'Route 5',
  spawn: { x: 1, y: 7, dir: 'right' },
  respawn: null,

  rows: [
    '##################################',
    '#.........###.........#..........#',
    '#..GGGGG..WWW.######..#.GGGGGG...#',
    '#..GGGGG..WWW.u..T.#..#.GGGGGG...#',
    '#..GGGGG..WWW.######..#.GGGGGG...#',
    '#.........WWW.........#..........#',
    '#.f.....S.WWW.....f...u....f.....#',
    ',,,,,,,,,,WWW,,,,,,,,,u,,,,,,,,,,,',
    '#.........WWW.........u..........#',
    '#....f....W.W..GGGGG..#..GGGGG...#',
    '#.........WTW..GGGGG..#..GGGGG.f.#',
    '#.....f...WWW..GGGGG..#..GGGGG...#',
    '#.........###.........#..........#',
    '##################################',
  ],

  warps: {
    '0,7': { map: 'voltburg', x: 32, y: 13, dir: 'left' },
    '33,7': { map: 'nebelmoor', x: 1, y: 14, dir: 'right' },
  },

  interact: {
    '8,6': ['Route 5', 'Westen: Voltburg. Osten: Nebelmoor.', 'Der Fluss ist tief. Ein Floß hilft!'],
    '11,10': { item: 'lebenssaft', n: 2, id: 'route5_insel', leave: '.' },
    '17,3': { item: 'edel_saphir', n: 2, id: 'route5_busch', leave: '.' },
  },

  npcs: [
    { x: 5, y: 8, dir: 'right', look: 'trainerBlue', trainer: 'jan', sight: 3 },
    { x: 17, y: 7, dir: 'down', look: 'trainerGreen', trainer: 'lotte', sight: 3 },
    { x: 27, y: 6, dir: 'down', look: 'trainerRed', trainer: 'rolf', sight: 3 },
  ],

  encounters: [
    { species: 'tuempelo', min: 33, max: 36, weight: 16 },
    { species: 'quallo', min: 33, max: 36, weight: 14 },
    { species: 'moosling', min: 33, max: 36, weight: 14 },
    { species: 'rankviper', min: 33, max: 36, weight: 12 },
    { species: 'ampero', min: 33, max: 36, weight: 12 },
    { species: 'wolkina', min: 33, max: 36, weight: 10 },
    { species: 'schemi', min: 33, max: 36, weight: 8 },
  ],
};
