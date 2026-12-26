// Kristallstadt: Route mit zwei Trainern und die erste Arena (violettes Dach).
// Alle Zeilen sind 24 Zeichen lang.

export default {
  id: 'kristallstadt',
  name: 'Kristallstadt',
  spawn: { x: 11, y: 14, dir: 'up' },
  respawn: null,

  rows: [
    '########################',
    '#......................#',
    '#.......NNNNNN.........#',
    '#.......nnOnnn.........#',
    '#.......HHHDHH.........#',
    '#..........,...........#',
    '#..........,...........#',
    '#..........,...........#',
    '#..GGGG....,....GGG....#',
    '#..GGGG....,....GGG....#',
    '#..........,...........#',
    '#.ff.......,.......ff..#',
    '#..........,...........#',
    '#..........,...........#',
    '#..........,...........#',
    '###########,############',
  ],

  warps: {
    '11,4': { map: 'arena', x: 4, y: 7, dir: 'up' },
    '11,15': { map: 'startdorf', x: 12, y: 18, dir: 'up' },
  },

  interact: {},

  // Trainer: sight = so viele Felder weit sehen sie in Blickrichtung
  npcs: [
    { x: 9, y: 10, dir: 'right', look: 'trainerBlue', trainer: 'timo', sight: 3 },
    { x: 14, y: 6, dir: 'left', look: 'trainerGreen', trainer: 'mia', sight: 4 },
  ],

  encounters: [
    { species: 'fluffo', min: 5, max: 8, weight: 40 },
    { species: 'laubi', min: 5, max: 8, weight: 25 },
    { species: 'glimmo', min: 5, max: 7, weight: 20 },
    { species: 'tropfi', min: 5, max: 7, weight: 15 },
  ],
};
