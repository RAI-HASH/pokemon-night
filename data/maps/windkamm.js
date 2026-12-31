// Windkamm: Klippenstadt, wo immer der Wind weht. Pflegehaus, Laden, Flugschule und die Flug-Arena.
// Arena 5 gibt den Flügelpass: Danach kann man im Pause-Menü zu jeder besuchten Stadt fliegen.
// Alle Zeilen sind 32 Zeichen lang.

export default {
  id: 'windkamm',
  name: 'Windkamm',
  spawn: { x: 16, y: 24, dir: 'up' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^..............................^',
    '^..RRRR......NNNNNN.....BBBB...^',
    '^..rMrr......nnOnnn.....bCbb...^',
    '^..HHDH......HHHDHH.....HHDH...^',
    '^....,..........,.........,....^',
    '^....,..f......S,...f.....,..^^^',
    '^^^^.,....^^^^..,.........,..^^^',
    '^^^^.,....^^^^..,..YYYYYYY,..^^^',
    '^^^^.,....^^^^..,..yyyyyyy,..^^^',
    '^^^^.,..........,..HHHHDHH,..^^^',
    '^....,..........,......,..,....^',
    '^....,...f......,.....S,..,....^',
    ',l,,,,,,,,,,,,,,,,,,,,,,,,,,,,l,',
    '^...............,..............^',
    '^^^^........f...,....f......^^^^',
    '^^^^............,......GGGGG^^^^',
    '^.GGGGG.........,......GGGGG...^',
    '^.GGGGG..GGGGG..,......GGGGG...^',
    '^........GGGGG..,..............^',
    '^^^^^^^..GGGGG..,.f......^^^^^^^',
    '^^^^^^^.........,........^^^^^^^',
    '^^^^^^^.......f.,S....f..^^^^^^^',
    '^^^^^^^.........,........^^^^^^^',
    '^^^^^^^.........,........^^^^^^^',
    '^^^^^^^^^^^^^^^^,^^^^^^^^^^^^^^^',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_wk', x: 4, y: 6, dir: 'up' },
    '16,4': { map: 'arena_flug', x: 4, y: 7, dir: 'up' },
    '26,4': { map: 'laden_wk', x: 4, y: 6, dir: 'up' },
    '23,10': { map: 'flugschule', x: 7, y: 9, dir: 'up' },      // Mondpalast der Elben
    '31,13': { map: 'frostpfad', x: 1, y: 7, dir: 'right' },     // hinter der Felswand: Weg nach Frostzinne
    '0,13': { map: 'windkamm_ruine', x: 20, y: 11, dir: 'left' },  // hinter der Felswand: die Windkamm-Ruine
    '16,25': { map: 'route4', x: 10, y: 1, dir: 'down' },
  },

  interact: {
    '15,6': ['Windkamm', 'Oben: Arena. Links: Pflegehaus.', 'Rechts: Laden und Flugschule.'],
    '17,22': ['Windkamm', 'Hier pfeift der Wind von allen Seiten.', 'Halte deine Mütze fest!'],
    '22,12': ['Flugschule Windkamm', 'Hier lernst du, wie man fliegt.', 'Reisen kannst du zu jedem Ort, den du schon kennst.'],
  },

  npcs: [
    { x: 11, y: 12, dir: 'right', look: 'trainerBlue', trainer: 'nils', sight: 4 },
    { x: 25, y: 17, dir: 'left', look: 'trainerGreen', trainer: 'wiebke', sight: 4 },
  ],

  encounters: [
    { species: 'wolkina', min: 28, max: 32, weight: 18 },
    { species: 'sturzaar', min: 28, max: 32, weight: 16 },
    { species: 'pieps', min: 28, max: 31, weight: 12 },
    { species: 'kolibrix', min: 29, max: 32, weight: 10 },
    { species: 'mondmotte', min: 30, max: 32, weight: 5 },
    { species: 'zangor', min: 28, max: 31, weight: 8 },
  ],
};
