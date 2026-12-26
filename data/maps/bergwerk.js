// Bergwerk Felsheim: dunkle Stollen, Kristalle und ganz hinten (oben rechts) das Dynamo-Teil für das Kraftwerk in Voltburg.
// Alle Zeilen sind 24 Zeichen lang.

export default {
  id: 'bergwerk',
  name: 'Bergwerk',
  spawn: { x: 8, y: 16, dir: 'up' },
  respawn: null,
  cave: true,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^:T:^^',
    '^^::::::::::::::::::::^^',
    '^^::::::::::*:::::::::^^',
    '^^::::::::::::::::::::^^',
    '^^:::^^^:::^^^^:::^:::^^',
    '^^:::*^^:::^^^^:::^:::^^',
    '^^:::^^^:::^^^^:::::::^^',
    '^^::::::::^^^^^:*:::::^^',
    '^^::::::::^^^^^:::::::^^',
    '^^^^^^^:::::::::::^^^^^^',
    '^^^^^^^::::::::::^^^^^^^',
    '^^^^^^^:::^^^^^^^^^^^^^^',
    '^^^^^^^:::^^^^^^^^^^^^^^',
    '^^^^^^^:::^^^^^^^^^^^^^^',
    '^^^^^^^^A^^^^^^^^^^^^^^^',
  ],

  warps: {
    '8,17': { map: 'felsheim', x: 25, y: 5, dir: 'down' },
  },

  interact: {
    '20,3': { item: 'dynamoteil', id: 'dynamoteil', leave: ':' },
  },

  npcs: [
    { x: 8, y: 12, dir: 'up', look: 'trainerRed', trainer: 'otto', sight: 3 },
    { x: 14, y: 5, dir: 'left', look: 'trainerBlue', trainer: 'ida', sight: 3 },
  ],

  encounters: [
    { species: 'kiesel', min: 22, max: 25, weight: 20 },
    { species: 'zangor', min: 22, max: 25, weight: 16 },
    { species: 'brockus', min: 22, max: 25, weight: 12 },
    { species: 'nebuli', min: 22, max: 25, weight: 10 },
    { species: 'zackosaur', min: 24, max: 26, weight: 4 },
    { species: 'schemi', min: 22, max: 24, weight: 8 },
  ],
};
