// Route 6: von Nebelmoor nach Norden Richtung Aschendorf. Eine Felswand mitten im Weg (Kletterhaken) und eine Nische hinter einem Busch.
// Alle Zeilen sind 20 Zeichen lang.

export default {
  id: 'route6',
  name: 'Route 6',
  spawn: { x: 10, y: 24, dir: 'up' },
  respawn: null,

  rows: [
    '##########,#########',
    '#^^^^.....,...^^^^^#',
    '#^^^^..GGGG...^^^^^#',
    '#^^^^..GGGG...^^^^^#',
    '#^^^^..GGGG........#',
    '#.........,........#',
    '#....,,,,,,,,,,....#',
    '#....,.............#',
    '#.^^^,^^^......GGG.#',
    '#.^Tu,^^^..GGG.GGG.#',
    '#.^^^,.....GGG.GGG.#',
    '#....,.............#',
    '#^^^^l^^^^^^^^^^^^^#',
    '#....,.............#',
    '#....,......^^^....#',
    '#....,,,,,,.^^^....#',
    '#.........,........#',
    '#^^^......,........#',
    '#^^^..GGGG,....^^^^#',
    '#^^^..GGGG,....^^^^#',
    '#^^^..GGGG,GGGG^^^^#',
    '#.....GGGG,GGGG^^^^#',
    '#.........,GGGG....#',
    '#.........,GGGG....#',
    '#........S,........#',
    '##########,#########',
  ],

  warps: {
    '10,25': { map: 'nebelmoor', x: 16, y: 1, dir: 'down' },
    '10,0': { map: 'aschendorf', x: 16, y: 22, dir: 'up' },
  },

  interact: {
    '9,24': ['Route 6', 'Süden: Nebelmoor. Norden: Aschendorf.', 'Die Felswand braucht einen Kletterhaken.'],
    '3,9': { item: 'silberstein', n: 3, id: 'route6_busch', leave: '.' },
  },

  npcs: [
    { x: 8, y: 15, dir: 'down', look: 'trainerBlue', trainer: 'thea', sight: 3 },
    { x: 5, y: 8, dir: 'right', look: 'trainerRed', trainer: 'knut', sight: 3 },
    { x: 12, y: 6, dir: 'down', look: 'trainerGreen', trainer: 'liv', sight: 3 },
  ],

  encounters: [
    { species: 'zunderfux', min: 40, max: 43, weight: 12 },
    { species: 'glimmo', min: 40, max: 43, weight: 10 },
    { species: 'zangor', min: 40, max: 43, weight: 12 },
    { species: 'zackosaur', min: 40, max: 43, weight: 6 },
    { species: 'kolibrix', min: 40, max: 43, weight: 10 },
    { species: 'mondmotte', min: 40, max: 43, weight: 8 },
    { species: 'rankviper', min: 40, max: 43, weight: 8 },
    { species: 'felsenscherer', min: 40, max: 43, weight: 8 },
    { species: 'distax', min: 40, max: 43, weight: 6 },
  ],
};
