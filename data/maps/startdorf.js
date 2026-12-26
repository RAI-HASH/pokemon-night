// Erste Test-Karte: Startdorf.
// Jede Zeile ist eine Reihe Felder, Zeichen siehe tiles.js.
// Alle Zeilen müssen gleich lang sein (20 Zeichen).

export default {
  id: 'startdorf',
  name: 'Startdorf',
  spawn: { x: 11, y: 10, dir: 'up' },

  rows: [
    '####################',
    '#..................#',
    '#..ff.....RRRR.....#',
    '#.........HHHH..f..#',
    '#.........HDHH.....#',
    '#..........,..GGGG.#',
    '#..........,..GGGG.#',
    '#..........,S.PPP..#',
    '#..S.......,.......#',
    '#,,,,,,,,,,,,,,,,,,#',
    '#..........,.......#',
    '#.ff.......,....~~~#',
    '#.GGGGGG...,...~~~~#',
    '#.GGGGGG...,..~~~~~#',
    '#.GGGGGG...,..~~~~~#',
    '#.GGGGGG...,.......#',
    '#..........,.......#',
    '####################',
  ],

  // Texte und Aktionen, wenn man mit A davor steht. Schlüssel: "x,y" des Feldes.
  // Ein Eintrag ist entweder Text (oder Liste von Texten), { give: 'monster-id' } (Start-Monster)
  // oder { heal: true, text } (Team heilen).
  interact: {
    '3,8': ['Willkommen in Startdorf!', 'Mit B kannst du rennen. Mit A sprichst du mit Dingen und Leuten.'],
    '11,4': { heal: true, text: ['Willkommen im Pflegehaus!', 'Wir päppeln deine Monster wieder auf ...', 'Fertig! Deine Monster sind topfit.'] },
    '12,7': ['Wähle dein erstes Monster: links Feuer, in der Mitte Wasser, rechts Pflanze.', 'Überlege gut: Die Wahl ist endgültig!'],
    '14,7': { give: 'glimmo' },
    '15,7': { give: 'tropfi' },
    '16,7': { give: 'laubi' },
  },

  // Wilde Monster im hohen Gras: Art, Level-Bereich und Häufigkeit (weight).
  encounters: [
    { species: 'fluffo', min: 2, max: 4, weight: 60 },
    { species: 'glimmo', min: 2, max: 3, weight: 14 },
    { species: 'tropfi', min: 2, max: 3, weight: 13 },
    { species: 'laubi', min: 2, max: 3, weight: 13 },
  ],
};
