// Windkamm-Ruine: uralte Ruine im Fels hinter Windkamm (Eingang hinter der Felswand, Kletterhaken).
// Der Hüter gibt Ruinenschlüssel III. Dunkel, mit Säulen.
// Alle Zeilen sind 22 Zeichen lang.

export default {
  id: 'windkamm_ruine',
  name: 'Windkamm-Ruine',
  spawn: { x: 20, y: 11, dir: 'left' },
  respawn: null,
  cave: true,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^:::::::::::::::T:^^^',
    '^^:::::::::::::::::^^^',
    '^^:::q:::::::::::::^^^',
    '^^:::::::::::::::::^^^',
    '^^::::^^^::::^:::::^^^',
    '^^::::^^^::::^::q::^^^',
    '^^::::^^^::q:^:::::^^^',
    '^^::::^^^::::^:::::^^^',
    '^^::::::::::::::::::::',
    '^^^:q::::::::::::::^^^',
    '^^^::::::::::::::::^^^',
    '^^^^^^^^:::::::::::^^^',
    '^^^^^^^^::::::^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '21,11': { map: 'windkamm', x: 2, y: 13, dir: 'right' },     // rechts raus, am Windkamm links wieder rein
  },

  interact: {
    '17,3': { item: 'lebenssaft', n: 2, id: 'ruine_wk', leave: ':' },
  },

  npcs: [
    { x: 11, y: 13, dir: 'up', look: 'trainerRed', trainer: 'orla', sight: 3 },
    { x: 4, y: 8, dir: 'right', look: 'trainerGreen', trainer: 'brann', sight: 3 },
    { x: 8, y: 4, dir: 'right', look: 'leader', trainer: 'ruinenhueter', sight: 4 },
  ],

  encounters: [
    { species: 'granitkoloss', min: 46, max: 52, weight: 6 },
    { species: 'felsenscherer', min: 46, max: 52, weight: 12 },
    { species: 'zackosaur', min: 46, max: 52, weight: 10 },
    { species: 'sturzaar', min: 46, max: 52, weight: 12 },
    { species: 'kolibrix', min: 46, max: 52, weight: 10 },
    { species: 'mondmotte', min: 46, max: 52, weight: 10 },
    { species: 'seelenhirte', min: 46, max: 52, weight: 4 },
  ],
};
