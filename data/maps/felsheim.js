// Felsheim: Bergbau-Stadt zwischen Felswänden mit Pflegehaus, Laden, der Gestein-Arena und dem Eingang zum Bergwerk.
// Das Bergwerk ist stockdunkel: Ohne Leuchtkristall (aus der Kristallhöhle) lässt der Wächter niemanden hinein.
// Alle Zeilen sind 30 Zeichen lang.

export default {
  id: 'felsheim',
  name: 'Felsheim',
  spawn: { x: 28, y: 11, dir: 'left' },
  fly: { x: 5, y: 5, dir: 'down' },
  respawn: null,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^......................^^^^^.^',
    '^..RRRR..NNNNNN..BBBB..^^^^^.^',
    '^..rMrr..nnOnnn..bCbb..^^^^^.^',
    '^..HHDH..HHHDHH..HHDH..^^A^^.^',
    '^....,......,......,.....,...^',
    '^....,......,..S...,.....,S..^',
    '^....,..f...,......,.....,...^',
    '^.f..,......,..f...,.f...,.f.^',
    '^....,......,......,.....,...^',
    '^....,......,......,.....,...^',
    '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '^.............,..............^',
    '^^^^^^....f...,GGG...........^',
    '^^^^^^........,GGG..f...^^^^^^',
    '^^^^^^...^^^^.,.........^^^^^^',
    '^........^^^^.,.........^^^^^^',
    '^........^^^^.,...GGGGG.^^^^^^',
    '^.GGGGG.......,...GGGGG......^',
    '^.GGGGG.......,...GGGGG......^',
    '^.............,..............^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_fh', x: 4, y: 6, dir: 'up' },
    '12,4': { map: 'arena_gestein', x: 4, y: 7, dir: 'up' },
    '19,4': { map: 'laden_fh', x: 4, y: 6, dir: 'up' },
    '25,4': {
      map: 'bergwerk', x: 8, y: 16, dir: 'up',
      requires: { ability: 'leuchtkristall' },
      lockedText: ['Das Bergwerk ist stockdunkel!', 'Ohne Licht kommst du da nicht weit.', 'In der Kristallhöhle bei Startdorf soll es Leuchtkristalle geben.'],
    },
    '29,11': { map: 'route3', x: 1, y: 7, dir: 'right' },
  },

  interact: {
    '15,6': ['Felsheim', 'Arena in der Mitte. Links: Pflegehaus.', 'Rechts: Laden. Ganz rechts: Bergwerk.'],
    '26,6': ['Bergwerk Felsheim', 'Eintritt nur mit Licht!', 'Vom Bergwerk kommt das Erz für ganz Voltburg.'],
  },

  npcs: [
    { x: 20, y: 9, dir: 'left', look: 'trainerRed', trainer: 'gustav', sight: 4 },
    { x: 24, y: 13, dir: 'up', look: 'trainerBlue', text: ['Mein Bruder arbeitet im Bergwerk.', 'Er hat dort ein Dynamo-Teil gesehen.', 'Es liegt ganz hinten, rechts oben.'] },
  ],

  encounters: [
    { species: 'kiesel', min: 20, max: 23, weight: 20 },
    { species: 'zangor', min: 20, max: 23, weight: 14 },
    { species: 'klippkrab', min: 20, max: 23, weight: 12 },
    { species: 'brockus', min: 21, max: 23, weight: 8 },
    { species: 'zapfstein', min: 20, max: 23, weight: 8 },
    { species: 'sturzaar', min: 20, max: 23, weight: 6 },
  ],
};
