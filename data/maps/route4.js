// Route 4 (Kraftring-Pfad): von Voltburg nach Norden, Richtung Windkamm. Der Weg windet sich zwischen Felsen.
// Der erste Felsbrocken liegt schon in Voltburg am Ausgang (Kraftring von Granit aus Felsheim). Hier liegt noch ein Brocken vor einer Nische und ein Busch vor einer zweiten.
// Alle Zeilen sind 20 Zeichen lang.

export default {
  id: 'route4',
  name: 'Route 4',
  spawn: { x: 10, y: 24, dir: 'up' },
  respawn: null,

  rows: [
    '##########,#########',
    '#^^^^^....,..^^^^^^#',
    '#^^^^^....,..^^^^^^#',
    '#^^^^^...f,f.^^^^^^#',
    '#.........,........#',
    '#.........,,,,,....#',
    '#^^....f...GG.,GGG.#',
    '#^^........GG.,GGG.#',
    '#^^....^^^.GG.,^^^^^',
    '#^^....^^^....,o.T.^',
    '#.............,^^^^^',
    '#.............,....#',
    '#...,,,,,,,,,,,.^^^#',
    '#...,.GGGGG.....^^^#',
    '#...,.GGGGG.....f..#',
    '#...,.GGGGG........#',
    '#..f,...^^^.....^^^#',
    '#...,GGGG.......^^^#',
    '#...,GGGG...f......#',
    '#...,GGGG......f...#',
    '#...,,,,,,,........#',
    '#...,^^^^^,S..^^^^^#',
    '#^^^,u...^,GGGG^^^^#',
    '#^^^,^.T.^,GGGG^^^^#',
    '#^^^#^^^^^,GGGG....#',
    '##########,#########',
  ],

  warps: {
    '10,25': { map: 'voltburg', x: 17, y: 1, dir: 'down' },
    '10,0': { map: 'windkamm', x: 16, y: 24, dir: 'up' },
  },

  interact: {
    '11,19': ['Route 4', 'Süden: Voltburg. Norden: Windkamm.', 'Dort oben pfeift immer der Wind!'],
    '17,9': { item: 'kraftelixier', n: 2, id: 'route4_nische', leave: '.' },
    '7,23': { item: 'silberstein', n: 2, id: 'route4_busch', leave: '.' },
  },

  npcs: [
    { x: 7, y: 20, dir: 'down', look: 'trainerBlue', trainer: 'lars', sight: 3 },
    { x: 8, y: 12, dir: 'up', look: 'trainerGreen', trainer: 'mareike', sight: 3 },
    { x: 14, y: 7, dir: 'left', look: 'trainerRed', trainer: 'bjoern', sight: 3 },
  ],

  encounters: [
    { species: 'sturzaar', min: 26, max: 29, weight: 14 },
    { species: 'wolkina', min: 26, max: 29, weight: 16 },
    { species: 'pieps', min: 25, max: 28, weight: 12 },
    { species: 'zangor', min: 26, max: 29, weight: 12 },
    { species: 'kiesel', min: 26, max: 28, weight: 10 },
    { species: 'kuhloss', min: 25, max: 28, weight: 10 },
    { species: 'ruedan', min: 25, max: 28, weight: 10 },
    { species: 'donnerwyrm', min: 28, max: 30, weight: 3 },
  ],
};
