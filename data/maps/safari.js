// Safari-Zone (Perlinsel): seltene Monster, die es sonst nirgends in freier Wildbahn gibt.
// Man kommt nur durch das Safari-Tor (Innenraum "safaritor") hinein, bezahlt eine Gebühr und hat eine begrenzte Zahl Schritte.
// Ablauf: src/systems/safari/safari.js, Anbindung in core/game.js (_safari…). Alle Zeilen sind 24 Zeichen lang.

export const safari = {
  id: 'safari',
  name: 'Safari-Zone',
  safari: true,
  spawn: { x: 10, y: 14, dir: 'up' },
  respawn: null,

  rows: [
    '########################',
    '#GGGGGGGG..ff..GGGGGGGG#',
    '#GGGGGGGG......GGGGGGGG#',
    '#GGG..~~~~..~~~~..GGGGG#',
    '#GGG..~~~~..~~~~..GGGGG#',
    '#..f..~~~~..~~~~..f....#',
    '#.......GGGG...........#',
    '#GGGG...GGGG....GGGGGG.#',
    '#GGGG.......2...GGGGGG.#',
    '#GGGG...,,,,,...GGGGGG.#',
    '#.2.....,,,,,.......2..#',
    '#..GGGGG.,,,.GGGGG.....#',
    '#..GGGGG.,,,.GGGGG..f..#',
    '#........,,,.S.........#',
    '#...GGG..,,,...GGG.....#',
    '#########,,,############',
  ],

  warps: {
    '9,15': { map: 'safaritor', x: 4, y: 6, dir: 'up' },
    '10,15': { map: 'safaritor', x: 5, y: 6, dir: 'up' },
    '11,15': { map: 'safaritor', x: 5, y: 6, dir: 'up' },
  },

  interact: {
    '13,13': ['Safari-Zone', 'Seltene Monster! Du hast nur begrenzt Schritte.', 'Wirf Safari-Steine, die Zeit läuft!'],
  },

  npcs: [],

  encounters: [
    { species: 'haselmon', min: 44, max: 48, weight: 28 },
    { species: 'spuligel', min: 44, max: 48, weight: 28 },
    { species: 'finsterhirsch', min: 44, max: 48, weight: 18 },
    { species: 'kolibrix', min: 44, max: 48, weight: 10 },
    { species: 'sternenwisch', min: 44, max: 48, weight: 8 },
    { species: 'schattenfalke', min: 46, max: 50, weight: 4 },
  ],
};

// Das Safari-Tor: Die Theke nimmt die Gebühr (setzt den Merker safari_pass), das Tor im Norden (3,0)/(4,0) führt in die Zone, die Tür im Süden nach Perlinsel zurück.
export const safaritor = {
  id: 'safaritor',
  name: 'Tor zur Grube',
  indoor: true,
  rows: [
    'www__wwwww',
    'www__wwwww',
    'wEEp__pEEw',
    'w________w',
    'w__KKKK__w',
    'w________w',
    'w_p____p_w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'perlinsel', x: 24, y: 5, dir: 'down' },
    '5,7': { map: 'perlinsel', x: 24, y: 5, dir: 'down' },
    '3,0': { map: 'safari', x: 10, y: 14, dir: 'up' },   // Tor zur Grube
    '4,0': { map: 'safari', x: 10, y: 14, dir: 'up' },
  },
  npcs: [
    { x: 5, y: 3, dir: 'down', look: 'clerk', lookMA: 'wache2', text: ['Hinter diesem Tor liegt die Grube.', 'Die Orks lassen dort Gefangene gegeneinander kämpfen.', 'Wenn du hineingehst, bleib wachsam.'] },
    { x: 2, y: 5, dir: 'right', look: 'granny', text: ['Nachts hört man das Gebrüll bis hierher.', 'Mein Enkel wollte nur einmal hineinschauen ...'] },
  ],
  interact: {
  },
};
