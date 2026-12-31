// Aschendorf: Dorf am Vulkan mit heißen Quellen, Schmiede, Pflegehaus, Laden und Feuer-Arena.
// Im Lavasee liegt ein Fundstück (Aschenschuhe nötig, die gibt Ascan nach dem Kampf).
// Alle Zeilen sind 32 Zeichen lang.

export default {
  id: 'aschendorf',
  name: 'Aschendorf',
  spawn: { x: 16, y: 22, dir: 'up' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^..............................^',
    '^..RRRR.BBBB..NNNNNN...YYYYYYY.^',
    '^..rMrr.bCbb..nnOnnn...yyyyyyy.^',
    '^..HHDH.HHDH..HHHDHH...HHHHDHH.^',
    '^....,....,......,.........,...^',
    '^....,....,......,.........,...^',
    '^....,....,......,.........,...^',
    '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^',
    '^.............S.,..S.........f.^',
    '^........f......,..aaaaaaaaaaa.^',
    '^.hhhhh.........,..aLLLLLLLLLa.^',
    '^.hhhhh.........,..aLLLLLLLLLa.^',
    '^.hhhhh......f..,..aLLLLTLLLLa.^',
    '^...............,..aLLLLLLLLLa.^',
    '^...............,..aLLLLLLLLLa.^',
    '^...............,..aLLLLLLLLLa.^',
    '^.aaaaaaa.......,..aaaaaaaaaaa.^',
    '^.ŚŚŚŚŚŚŚ.......,..............^',
    '^.śśśśśśś.......,f..aaaaaaaa...^',
    '^.HHHDHHH..aaa..,...aaaaaaaa...^',
    '^.aaaaaaa..aaa..,...aaaaaaaa...^',
    '^..........aaa..,...aaaaaaaa...^',
    '^...............,...aaaaaaaa...^',
    '^.......f.......,..............^',
    '^^^^^^^^^^^^^^^^,^^^^^^^^^^^^^^^',
  ],

  warps: {
    '5,20': { map: 'orkfestung', x: 7, y: 9, dir: 'up' },        // Kriegsfestung der Orks (data/maps/palast.js)
    '5,4': { map: 'pflegehaus_ad', x: 4, y: 6, dir: 'up' },
    '10,4': { map: 'laden_ad', x: 4, y: 6, dir: 'up' },
    '17,4': { map: 'arena_feuer', x: 4, y: 7, dir: 'up' },
    '27,4': { map: 'schmiede', x: 4, y: 6, dir: 'up' },
    '16,25': { map: 'route6', x: 10, y: 1, dir: 'down' },
  },

  interact: {
    '14,9': ['Aschendorf', 'Oben: Pflegehaus, Laden, Arena, Schmiede.', 'Die Quellen im Westen sind heiß!'],
    '19,9': ['Warnung', 'Der Lavasee im Osten ist brandgefährlich!', 'Nur mit Aschenschuhen betreten.'],
    '24,13': { item: 'edel_saphir', n: 3, id: 'ad_lava', leave: 'L' },
  },

  npcs: [
    { x: 10, y: 8, dir: 'right', look: 'trainerRed', trainer: 'brenda', sight: 4 },
    { x: 12, y: 20, dir: 'up', look: 'trainerBlue', trainer: 'jens', sight: 4 },
  ],

  encounters: [
    { species: 'zunderfux', min: 43, max: 47, weight: 14 },
    { species: 'glimmo', min: 43, max: 47, weight: 12 },
    { species: 'brandjaeger', min: 43, max: 47, weight: 10 },
    { species: 'glutalpha', min: 43, max: 47, weight: 4 },
    { species: 'felsenscherer', min: 43, max: 47, weight: 10 },
    { species: 'zapfstein', min: 43, max: 47, weight: 8 },
    { species: 'funkwurm', min: 43, max: 47, weight: 8 },
    { species: 'granitkoloss', min: 43, max: 47, weight: 4 },
  ],
};
