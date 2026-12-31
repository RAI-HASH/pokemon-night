// Verlassener Wachturm in Aeternum (früher der Kampfturm aus der Monster-Zeit): nur noch ein alter Wächter und Geschichten.

export default {
  id: 'kampfturm',
  name: 'Verlassener Wachturm',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wEEp__pEEw',
    'w________w',
    'w__KKKK__w',
    'w________w',
    'w_p____p_w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'aeternum', x: 22, y: 5, dir: 'down' },
    '5,7': { map: 'aeternum', x: 22, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 5, y: 3, dir: 'down', look: 'clerk', lookMA: 'wache2', text: ['Hier hat seit Jahren niemand mehr Wache gehalten.', 'Früher sah man von oben die Feuer bis zum Nachtgipfel.'] },
    { x: 2, y: 5, dir: 'right', look: 'granny', text: ['Mein Sohn stand hier jede Nacht Wache.', 'Seit die Glocke schlägt, ist er nicht mehr heimgekommen.'] },
  ],
  interact: {
    '3,4': ['Ein staubiger Tisch mit einer Karte der alten Wachposten.'],
    '4,4': ['Ein Wachbuch. Der letzte Eintrag: „Die Glocke. Schon wieder.“'],
    '5,4': ['Ein rostiges Horn. Es hat lange niemand mehr hineingeblasen.'],
    '6,4': ['Leere Krüge und eine erloschene Kerze.'],
  },
};
