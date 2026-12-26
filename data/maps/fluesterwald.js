// Flüsterwald: dichter Kiefernwald mit hohem Gras, einem Teich und dem Eingang zur Kristallhöhle.
// Alle Zeilen sind 22 Zeichen lang.

export default {
  id: 'fluesterwald',
  name: 'Flüsterwald',
  spawn: { x: 1, y: 8, dir: 'right' },
  respawn: null,

  rows: [
    'tttttttttttttttttttttt',
    'tt""""""tt"""""""^^^tt',
    't""GGG""t""""""""^^^"t',
    't""GGG""t""""""""^A^"t',
    't"""""""t"""""""",,""t',
    't"""""""t"""""",,""""t',
    't"""""""""""",,""""""t',
    't"GGGG"""",,"""""""""t',
    ',,,,,,,,,,,,"""""""""t',
    't"GGGG"""""""""""""""t',
    't""""""""""~~~"""""""t',
    't"""""""""~~~~"""""""t',
    't""""""""""~~~"""""""t',
    'tttttttttttttttttttttt',
  ],

  warps: {
    '0,8': { map: 'startdorf', x: 22, y: 9, dir: 'left' },
    '18,3': { map: 'kristallhoehle', x: 8, y: 12, dir: 'up' },
  },

  interact: {},
  npcs: [],

  encounters: [
    { species: 'laubi', min: 3, max: 5, weight: 28 },
    { species: 'fluffo', min: 3, max: 5, weight: 26 },
    { species: 'tropfi', min: 3, max: 4, weight: 8 },
    { species: 'pieps', min: 3, max: 5, weight: 14 },
    { species: 'moosling', min: 3, max: 5, weight: 14 },
    { species: 'schemi', min: 4, max: 5, weight: 6 },
    { species: 'quallo', min: 3, max: 4, weight: 4 },
  ],
};
