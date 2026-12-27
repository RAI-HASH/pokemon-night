// Floßroute: von Salzbucht nach Voltburg. Das ganze Wasser ist ein Wasserweg (nur mit Floß befahrbar).
// Inseln mit Fundstück und einem Angler. Auf dem Wasser tauchen Wasser-Monster auf.
// Alle Zeilen sind 22 Zeichen lang.

export default {
  id: 'floszroute',
  name: 'Floßroute',
  spawn: { x: 11, y: 20, dir: 'up' },
  respawn: null,

  rows: [
    '###########,##########',
    '#..........,.........#',
    '#..........,.........#',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#WWWW^WWWWWWWWW^^WWWW#',
    '#WWWW^WWW..WWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWW^^WWWWWW#',
    '#WWWGGGGWWWWWWWWWWWWW#',
    '#WWW....WWWWWWWWWWWWW#',
    '#WWW..T.WWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWW.GGGWWW#',
    '#WWWWWWWWWWWWW....WWW#',
    '#WWWWWWWW^^WWW....WWW#',
    '#WWWWWWWWW^WWWWWWWWWW#',
    '#WWWWWW^^WWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWW^^WW#',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#..........,.........#',
    '#..........,.........#',
    '###########,##########',
  ],

  warps: {
    '11,21': { map: 'salzbucht', x: 20, y: 1, dir: 'down' },     // unten raus, in Salzbucht oben rein
    '11,0': { map: 'voltburg', x: 17, y: 24, dir: 'up' },
  },

  interact: {
    '6,11': { item: 'kraftelixier', n: 1, id: 'floss_insel', leave: '.' },
  },

  npcs: [
    { x: 15, y: 14, dir: 'up', look: 'trainerBlue', trainer: 'ole', sight: 3 },
  ],

  encounters: [
    { species: 'tropfi', min: 12, max: 15, weight: 22 },
    { species: 'quallo', min: 12, max: 15, weight: 18 },
    { species: 'ampero', min: 12, max: 15, weight: 12 },
    { species: 'saegehai', min: 14, max: 16, weight: 8 },
    { species: 'pieps', min: 12, max: 14, weight: 8 },
  ],
};
