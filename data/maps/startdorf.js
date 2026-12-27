// Startdorf: Pflegehaus (rotes Dach), Laden (blaues Dach), ein Wohnhaus, Teich und der Weg zum Wald.
// Jede Zeile ist eine Reihe Felder, Zeichen siehe tiles.js. Alle Zeilen sind 24 Zeichen lang.

export default {
  id: 'startdorf',
  name: 'Startdorf',
  spawn: { x: 11, y: 10, dir: 'up' },
  fly: { x: 8, y: 5, dir: 'down' },
  respawn: { x: 8, y: 5, dir: 'down' },     // nach einer Niederlage: vor dem Pflegehaus

  rows: [
    '########################',
    '#......................#',
    '#.ff..RRRR....BBBB..ff.#',
    '#.....rMrr....bCbb.....#',
    '#.....HHDH....HHDH.....#',
    '#.YYYY..,.......,......#',
    '#.yyyy..,.......,......#',
    '#.HHDH..,..S....,.SPPP.#',
    '#...,...,..............#',
    '#,,,,,,,,,,,,,,,,,,,,,,,',
    '#...........,..........#',
    '#.ff........,...-----..#',
    '#.GGGGGG....,..-~~~~~-.#',
    '#.GGGGGG....,..-~~~~~-.#',
    '#.GGGGGG....,..-~~~~~-.#',
    '#.GGGGGG....,...-----..#',
    '#...........,..........#',
    '#...........,.......Ω..#',
    '#...........,..........#',
    '############,###########',
  ],

  // Türen und Ausgänge: Betritt man das Feld, geht es auf eine andere Karte.
  warps: {
    '8,4': { map: 'pflegehaus', x: 4, y: 6, dir: 'up' },
    '16,4': { map: 'laden', x: 4, y: 6, dir: 'up' },
    '4,7': { map: 'wohnhaus', x: 3, y: 5, dir: 'up' },
    '23,9': { map: 'fluesterwald', x: 1, y: 8, dir: 'right' },
    '12,19': { map: 'kristallstadt', x: 14, y: 18, dir: 'up' },
  },

  // Texte und Aktionen, wenn man mit A davor steht. Schlüssel: "x,y" des Feldes.
  interact: {
    '11,7': ['Willkommen in Startdorf!', 'Mit B kannst du rennen. Mit A sprichst du mit Dingen und Leuten.',
      'Rotes Dach: Pflegehaus. Blaues Dach: Laden.', 'Im Osten beginnt der Flüsterwald, im Süden liegt Kristallstadt mit der ersten Arena.'],
    '18,7': ['Wähle dein erstes Monster: links Feuer, in der Mitte Wasser, rechts Pflanze.', 'Überlege gut: Die Wahl ist endgültig!'],
    '19,7': { give: 'glimmo' },
    '20,7': { give: 'tropfi' },
    '21,7': { give: 'laubi' },
    '20,17': { portal: true },                // Portal ins Heimatdorf
  },

  npcs: [],

  // Wilde Monster im hohen Gras: Art, Level-Bereich und Häufigkeit (weight).
  encounters: [
    { species: 'fluffo', min: 2, max: 4, weight: 60 },
    { species: 'glimmo', min: 2, max: 3, weight: 14 },
    { species: 'tropfi', min: 2, max: 3, weight: 13 },
    { species: 'laubi', min: 2, max: 3, weight: 13 },
  ],
};
