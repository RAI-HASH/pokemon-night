// Voltburg: der Knotenpunkt in der Mitte der Karte. Im Süden kommt man per Floß an (Floßroute), im Westen geht es nach Felsheim (Route 3),
// im Osten führt eine kaputte Brücke weiter (bis das Kraftwerk läuft), im Norden versperrt ein Felsbrocken den Weg nach Windkamm (Kraftring).
// Das Kraftwerk steht still: Der Techniker braucht ein Dynamo-Teil aus dem Bergwerk in Felsheim. Solange ist die Arena ohne Strom.
// Alle Zeilen sind 34 Zeichen lang.

export default {
  id: 'voltburg',
  name: 'Voltburg',
  spawn: { x: 17, y: 24, dir: 'up' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '#################,################',
    '#...............#,#..............#',
    '#..RRRR.NNNNNN..#,#..YYYYYYBBBB..#',
    '#..rMrr.nnOnnn..#o#..yyyyyybCbb..#',
    '#..HHDH.HHHDHH..#,#..HHHDHHHHDH..#',
    '#....,.....,.....,......,....,...#',
    '#....,.....,..S..,...S..,....,...#',
    '#....,...f.,.....,......,....,...#',
    '#....,.....,.....,..f...,....,...#',
    '#....,.....,..f..,......,.f..,...#',
    '#....,.....,.....,......,....,...#',
    '#....,.....,.....,......,....,~~~#',
    '#....,.....,.....,......,....,~~~#',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#................,............~~~#',
    '#.-------........,............~~~#',
    '#.-~~~~~-...f....,...GGGG........#',
    '#.-~~~~~-........,...GGGG........#',
    '#.-~~~~~-........,............f..#',
    '#.-------........,...............#',
    '#................,....f..........#',
    '#..GGGGGG........,.......GGGGGG..#',
    '#..GGGGGG.....f..,.......GGGGGG..#',
    '#..GGGGGG........,.......GGGGGG..#',
    '#................,...............#',
    '#################,################',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_vb', x: 4, y: 6, dir: 'up' },
    '11,4': { map: 'arena_elektro', x: 4, y: 7, dir: 'up' },
    '24,4': { map: 'kraftwerk', x: 4, y: 6, dir: 'up' },
    '29,4': { map: 'laden_vb', x: 4, y: 6, dir: 'up' },
    '17,25': { map: 'floszroute', x: 11, y: 1, dir: 'down' },
    '0,13': { map: 'route3', x: 28, y: 7, dir: 'left' },
    '33,13': { map: 'route5', x: 1, y: 7, dir: 'right' },     // Brücke nach Osten (Wächter weg, wenn das Kraftwerk läuft)
    '17,0': { map: 'route4', x: 10, y: 24, dir: 'up' },     // hinter dem Felsbrocken (Kraftring): Weg nach Windkamm
  },

  interact: {
    '14,6': ['Voltburg', 'Norden: Arena. Mitte: Kraftwerk.', 'Westen: Felsheim. Osten: Brücke.'],
    '21,6': ['Kraftwerk Voltburg', 'Seit einer Woche außer Betrieb!', 'Ein Dynamo-Teil fehlt.'],
  },

  npcs: [
    {
      x: 11, y: 5, dir: 'down', look: 'trainerRed', until: { flag: 'kraftwerk_laeuft' },
      text: ['Die Arena hat keinen Strom!', 'Das Kraftwerk steht still.', 'Gestern sah man dort einen Mann in schwarzer Kutte.', 'Frag den Techniker im Kraftwerk.'],
    },
    {
      x: 31, y: 13, dir: 'left', look: 'trainerRed', until: { flag: 'kraftwerk_laeuft' },
      text: ['Die Brücke ist gesperrt!', 'Ihre Hebel brauchen Strom.', 'Erst muss das Kraftwerk laufen.'],
    },
    { x: 21, y: 14, dir: 'right', look: 'trainerBlue', trainer: 'ralf', sight: 3 },
    { x: 13, y: 21, dir: 'up', look: 'trainerGreen', trainer: 'svenja', sight: 4 },
  ],

  encounters: [
    { species: 'zappel', min: 16, max: 19, weight: 18 },
    { species: 'ampero', min: 16, max: 19, weight: 16 },
    { species: 'funkwurm', min: 16, max: 19, weight: 12 },
    { species: 'ruedan', min: 15, max: 18, weight: 12 },
    { species: 'kuhloss', min: 15, max: 18, weight: 10 },
    { species: 'pieps', min: 15, max: 18, weight: 8 },
    { species: 'donnerwyrm', min: 19, max: 21, weight: 2 },
  ],
};
