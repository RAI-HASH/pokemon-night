// Kristallstadt: Pflegehaus, Laden und die Kapelle der Wacht (violettes Dach, früher Arena). Im Westen geht es nach Route 2,
// aber ein Wächter lässt nur Trainer mit dem Blatt-Siegel durch (Plan: docs/welt-layout.md).
// Alle Zeilen sind 28 Zeichen lang.

export default {
  id: 'kristallstadt',
  name: 'Kristallstadt',
  spawn: { x: 10, y: 1, dir: 'down' },
  fly: { x: 4, y: 5, dir: 'down' },
  respawn: null,

  rows: [
    '##########,#################',
    '#.........,................#',
    '#.RRRR....,NNNNNNYYYY.BBBB.#',
    '#.rMrr....,nnOnnnyyyy.bCbb.#',
    '#.HHDH....,HHHDHHHHDH.HHDH.#',
    '#...,.....,...,.........,..#',
    '#...,...f.,.S.,....f....,..#',
    '#.f.,.....,...,.........,f.#',
    '#..f,..##.,...,....##...,.f#',
    '#...,..##.,...,....##...,..#',
    '##..,.....,...,.........,..#',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '##.S..........,............#',
    '#.............,............#',
    '#..GGGGG......,.....GGGGG..#',
    '#..GGGGG......,.....GGGGG..#',
    '#..GGGGG......,.....GGGGG..#',
    '#.............,............#',
    '#........f........f........#',
    '############################',
  ],

  warps: {
    '4,4': { map: 'pflegehaus_ks', x: 4, y: 6, dir: 'up' },
    '14,4': { map: 'arena', x: 4, y: 7, dir: 'up' },
    '19,4': { map: 'steinhaendler', x: 4, y: 6, dir: 'up' },
    '24,4': { map: 'laden_ks', x: 4, y: 6, dir: 'up' },
    '10,0': { map: 'startdorf', x: 12, y: 18, dir: 'up' },      // Startdorf liegt im Norden: oben raus, dort unten rein
    '0,11': { map: 'route2', x: 26, y: 7, dir: 'left' },
  },

  interact: {
    '12,6': ['Kristallstadt', 'Norden: Kapelle. Links: Gasthaus.', 'Rechts: Laden. Westen: Route 2.'],
    '3,12': ['Route 2 und weiter nach Salzbucht.', 'Der Weg ist lang. Nimm Heiltränke mit!'],
  },

  // Trainer: sight = so viele Felder weit sehen sie in Blickrichtung
  // "until" = Wächter: steht im Weg, bis die Bedingung erfüllt ist (siehe src/world/gates.js)
  npcs: [
    { x: 10, y: 14, dir: 'right', look: 'trainerBlue', trainer: 'timo', sight: 3 },
    { x: 18, y: 7, dir: 'left', look: 'trainerGreen', trainer: 'mia', sight: 3 },
    {
      x: 2, y: 11, dir: 'right', look: 'trainerRed', until: { defeated: 'kira' },
      text: ['Halt! Der Weg nach Westen ist nur für Trainer mit Orden.', 'Erst wenn du den Leuten hier geholfen hast.'],
    },
  ],

  encounters: [
    { species: 'fluffo', min: 5, max: 8, weight: 18 },
    { species: 'laubi', min: 5, max: 8, weight: 12 },
    { species: 'glimmo', min: 5, max: 7, weight: 10 },
    { species: 'tropfi', min: 5, max: 7, weight: 8 },
    { species: 'zappel', min: 5, max: 8, weight: 14 },
    { species: 'ampero', min: 6, max: 8, weight: 10 },
    { species: 'wolkina', min: 5, max: 8, weight: 14 },
    { species: 'pieps', min: 5, max: 7, weight: 8 },
    { species: 'kiesel', min: 6, max: 8, weight: 6 },
    { species: 'ruedan', min: 6, max: 8, weight: 8 },
  ],
};
