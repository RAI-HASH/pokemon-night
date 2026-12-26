// Geisterturm, Spitze: Ganz oben liegt der Kletterhaken. Davor wacht der Turmhüter.
// Alle Zeilen sind 20 Zeichen lang.

export default {
  id: 'geisterturm_2',
  name: 'Geisterturm, oben',
  spawn: { x: 3, y: 13, dir: 'up' },
  respawn: null,
  cave: true,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^:::T^^^',
    '^^^:::::::::::::::^^',
    '^^^:::::::::::::::^^',
    '^^^:::*::::::^::::^^',
    '^^^::::::::::^::::^^',
    '^^^:::^^^^:::^::::^^',
    '^^^:::^^^^::*^::::^^',
    '^^^:::^^^^:::^::::^^',
    '^^^:::^^^:::::::::^^',
    '^^::::^^^::::::*::^^',
    '^^::::^^^::::::::^^^',
    '^^::::^^^^^^^^^^^^^^',
    '^^:A::^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '3,14': { map: 'geisterturm', x: 3, y: 3, dir: 'down' },
  },

  interact: {
    '16,2': { ability: 'kletterhaken', id: 'turm_haken', leave: ':' },
  },

  npcs: [
    { x: 8, y: 5, dir: 'right', look: 'trainerGreen', trainer: 'ilse', sight: 3 },
    { x: 14, y: 8, dir: 'up', look: 'leader', trainer: 'turmhueter', sight: 4 },
  ],

  encounters: [
    { species: 'nebuli', min: 39, max: 42, weight: 14 },
    { species: 'schemi', min: 39, max: 42, weight: 14 },
    { species: 'sternenwisch', min: 39, max: 42, weight: 10 },
    { species: 'nachtfang', min: 39, max: 42, weight: 10 },
    { species: 'irrlichtwaechter', min: 39, max: 42, weight: 8 },
    { species: 'seelenhirte', min: 39, max: 42, weight: 4 },
  ],
};
