// Frostpfad (Route 8): von Windkamm hinter der Felswand (Kletterhaken) durch den Schnee nach Frostzinne.
// Tiefschnee = wilde Monster, festgetretene Wege sind sicher.
// Alle Zeilen sind 30 Zeichen lang.

export default {
  id: 'frostpfad',
  name: 'Frostpfad',
  spawn: { x: 1, y: 7, dir: 'right' },
  respawn: null,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^eeeeeeeeeeeeee^^^^^^eee^',
    '^^^^^^eeeeeeteeeeeee^^^^^^eee^',
    '^^^^^^eeiiiiiiiiiiie^^^^^^eee^',
    '^eeeeteeieeeeoeeeeieeeeeeeeee^',
    '^eiiieeeieeeiiTieeieeteeeetee^',
    '^eiiieSeieeeiiiiteieeeeeeeeee^',
    'iiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
    '^eeteeeeeeeeeeeeeeieeeeeieeee^',
    '^eeeeeeeeeteeeeeeeieeeteieete^',
    '^^^^^eeeeeeeeeeeeeiiiiiiieeee^',
    '^^^^^eetee^^^^^^eeeeeeeeeeeee^',
    '^^^^^eeeee^^^^^^eeeeteeeeeeee^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '0,7': { map: 'windkamm', x: 29, y: 13, dir: 'left' },
    '29,7': { map: 'frostzinne', x: 1, y: 14, dir: 'right' },
  },

  interact: {
    '6,6': ['Frostpfad', 'Westen: Windkamm. Osten: Frostzinne.', 'Bleib auf den festgetretenen Wegen!'],
    '14,5': { item: 'lebenssaft', n: 2, id: 'frostpfad_nische', leave: 'i' },
  },

  npcs: [
    { x: 8, y: 5, dir: 'right', look: 'trainerBlue', trainer: 'sigurd', sight: 3 },
    { x: 18, y: 8, dir: 'down', look: 'trainerGreen', trainer: 'edda', sight: 3 },
    { x: 24, y: 9, dir: 'left', look: 'trainerRed', trainer: 'bjarne', sight: 3 },
  ],

  encounters: [
    { species: 'frostel', min: 50, max: 54, weight: 16 },
    { species: 'raureif', min: 50, max: 54, weight: 16 },
    { species: 'gletscherrind', min: 50, max: 54, weight: 10 },
    { species: 'eishai', min: 50, max: 54, weight: 6 },
    { species: 'wolkina', min: 50, max: 54, weight: 10 },
    { species: 'sturzaar', min: 50, max: 54, weight: 8 },
    { species: 'zangor', min: 50, max: 54, weight: 8 },
  ],
};
