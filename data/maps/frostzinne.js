// Frostzinne: Bergdorf im Schnee mit Pflegehaus, Laden und der Halle der Frostahnen (früher Eis-Arena).
// Im Norden (25,0) führt der Pfad nach Aeternum: nur mit allen drei Ruinenschlüsseln.
// Alle Zeilen sind 30 Zeichen lang.

export default {
  id: 'frostzinne',
  name: 'Frostzinne',
  spawn: { x: 1, y: 14, dir: 'right' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '^^^^^^^^^^^^^^^i^^^^^^^^^i^^^^',
    '^iiiiiiiiiiiiiiiiiiiii^^^i^^^^',
    '^iiRRRRiBBBBiiNNNNNNii^^^i^^^^',
    '^iirMrribCbbiinnOnnnii^^^i^^^^',
    '^iiHHDHiHHDHiiHHHDHHii^^^i^^^^',
    '^iiiiiiiiiiiiiiiiitiii^^^i^^^^',
    '^itiiiiiiiitiiiiiiiiiiiiiiiii^',
    '^iiiiitiiiiiiЁЂЂЂЂЂЁtiiiiiiii^',
    '^itiiiiiiiiitЁЂЂЂЂЂЁiiiiiiiii^',
    '^iiiiiiiiiiiiЁЂЂЃЂЂЁitiiiiiii^',
    '^iiiiiiiiiiiiiiiiiiiiiiiiiiii^',
    '^iiiiiiiiiiiiiiiiSiiiiiiiiiii^',
    '^ieeeeiiitiiiSiiiiiieiiitiiii^',
    '^ieeeeeiiiiiiiiiiieeeeeeiiiei^',
    'iieeeeiiiiiiiiiiiieeeeeeiiiii^',
    '^iiiiiiiiiiiiiiiiieeeeeeiiiti^',
    '^iiiiiiiiiitiiiiiieeeeeeiiiii^',
    '^iiiieeeeeeiiiiiiiiiiiiieiiiii',
    '^iiieeeeeeeiiiiiiiiiiiiiiiiii^',
    '^iiiieeeeeeiitiiiiiiieeeeeeei^',
    '^iitieeeeeeiiiiiiiiiieeeeeeei^',
    '^iiiiiiiiiiiiiiiitiiieeeeeeei^',
    '^iiiiiiitiiiiiiiiiiiiiiiiiiii^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '16,9': { map: 'bergkoenigshalle', x: 7, y: 9, dir: 'up' },  // Halle des Bergkönigs (data/maps/palast.js)
    '5,4': { map: 'pflegehaus_fz', x: 4, y: 6, dir: 'up' },
    '10,4': { map: 'laden_fz', x: 4, y: 6, dir: 'up' },
    '17,4': { map: 'arena_eis', x: 4, y: 7, dir: 'up' },
    '0,14': { map: 'frostpfad', x: 28, y: 7, dir: 'left' },
    '29,17': { map: 'frostheiligtum', x: 1, y: 17, dir: 'right' },     // Hang zum Frostheiligtum
    '25,0': { map: 'aeternum', x: 16, y: 24, dir: 'up', requires: { all: [{ ability: 'ruinenschluessel1' }, { ability: 'ruinenschluessel2' }, { ability: 'ruinenschluessel3' }] }, lockedText: ['Ein uraltes Tor mit drei Schlössern.', 'Dir fehlen noch Ruinenschlüssel.', 'Einer liegt auf Perlinsel, einer in Frostzinne, einer in Windkamm.'] },
  },

  interact: {
    '13,12': ['Frostzinne', 'Oben: Gasthaus, Laden, Halle der Frostahnen.', 'Nordöstlich: Das Tor nach Aeternum.'],
    '17,11': ['Hinweis', 'Das Tor nach Aeternum öffnet sich nur mit drei Schlüsseln.', 'Perlinsel, Windkamm-Ruine, Frostzinne.'],
  },

  npcs: [
    { x: 25, y: 8, dir: 'down', look: 'trainerRed', until: { all: [{ ability: 'ruinenschluessel1' }, { ability: 'ruinenschluessel2' }, { ability: 'ruinenschluessel3' }] }, text: ['Das Tor nach Aeternum ist versiegelt!', 'Es braucht drei Ruinenschlüssel.', 'Perlinsel, Windkamm-Ruine und Frida.'] },
    { x: 15, y: 14, dir: 'left', look: 'trainerBlue', trainer: 'ragna', sight: 4 },
  ],

  encounters: [
    { species: 'frostel', min: 54, max: 58, weight: 16 },
    { species: 'raureif', min: 54, max: 58, weight: 16 },
    { species: 'gletscherrind', min: 54, max: 58, weight: 12 },
    { species: 'eishai', min: 54, max: 58, weight: 6 },
    { species: 'wolkina', min: 54, max: 58, weight: 10 },
    { species: 'sturzaar', min: 54, max: 58, weight: 8 },
  ],
};
