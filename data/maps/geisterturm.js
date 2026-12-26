// Geisterturm, 1. Stock: dunkel, Gespenster und ein Treppenaufgang oben links (Tür nach oben).
// Alle Zeilen sind 20 Zeichen lang.

export default {
  id: 'geisterturm',
  name: 'Geisterturm',
  spawn: { x: 10, y: 14, dir: 'up' },
  respawn: null,
  cave: true,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^',
    '^^:A::::^^^^^^^^^^^^',
    '^^::::::^^^^^^^^^^^^',
    '^^::::::^^::::::T:^^',
    '^^:::^^^^^:*::::::^^',
    '^^:::^^^^^^^^^^:::^^',
    '^^:::^^^^^^^^^^:::^^',
    '^^::::::::::::::::^^',
    '^^::*::::::::*::::^^',
    '^^^^^::^^:::::::::^^',
    '^^^^^::^^:::^^^^^^^^',
    '^^^^^:::::::^^^^^^^^',
    '^^^^^:::::::^^^^^^^^',
    '^^^^^^^^^:::^^^^^^^^',
    '^^^^^^^^^^A^^^^^^^^^',
  ],

  warps: {
    '10,15': { map: 'nebelmoor', x: 31, y: 5, dir: 'down' },
    '3,2': { map: 'geisterturm_2', x: 3, y: 13, dir: 'up' },
  },

  interact: {
    '16,4': { item: 'kraftelixier', n: 2, id: 'turm1_elixier', leave: ':' },
  },

  npcs: [
    { x: 10, y: 10, dir: 'up', look: 'trainerRed', trainer: 'helga', sight: 3 },
    { x: 3, y: 6, dir: 'right', look: 'trainerBlue', trainer: 'gero', sight: 3 },
  ],

  encounters: [
    { species: 'nebuli', min: 38, max: 41, weight: 16 },
    { species: 'schemi', min: 38, max: 41, weight: 14 },
    { species: 'laternix', min: 38, max: 41, weight: 14 },
    { species: 'sternenwisch', min: 38, max: 41, weight: 8 },
    { species: 'nachtfang', min: 38, max: 41, weight: 6 },
    { species: 'irrlichtwaechter', min: 38, max: 41, weight: 6 },
  ],
};
