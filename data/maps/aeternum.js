// Aeternum: uralte Ruinenstadt, nur mit den drei Ruinenschlüsseln (Tor in Frostzinne). Pflegehaus, Laden, Nacht-Arena und ein erloschener Kristall-Altar.
// Rechts neben der Arena: der Kampfturm (Endgame, Tür 22,4).
// Im Norden (26,0) führt der Weg zum Nachtgipfel: Der Wächter lässt nur durch, wer das Nacht-Siegel trägt.
// Alle Zeilen sind 32 Zeichen lang.

export default {
  id: 'aeternum',
  name: 'Aeternum',
  spawn: { x: 16, y: 24, dir: 'up' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^,^^^^^',
    '^.........................,....^',
    '^..RRRR.BBBB..NNNNNNYYYY..,....^',
    '^..rMrr.bCbb..nnOnnnyyyy..,....^',
    '^..HHDH.HHDH..HHHDHHHHDH..,....^',
    '^kkkk,kkkk,kkkkkk,kkkkkkkk,kkkk^',
    '^kkkk,kkkk,kkkkkk,kkkkkkkk,kkkk^',
    '^kkkk,kkkk,kkkkkk,kkkkkkkk,kkkk^',
    '^kkkk,kkkk,kkkkkk,kkkkkkkk,kkkk^',
    '^kkkk,kkkk,kkkkkk,kkkkkkkk,kkkk^',
    '^,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkqkkkqkkkkSk,kSkkkkqkkkqkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkkkkkkkkqkkkVkkkqkkkkkkkkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkqkkkqkkkkkk,kkkkkkqkkkqkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^kkkkkkkkkkkqkkk,kkkqkkkkkkkkkk^',
    '^kkkkkkkkkkkkkkk,kkkkkkkkkkkkkk^',
    '^...............,..............^',
    '^...............,..............^',
    '^...............,..............^',
    '^^^^^^^^^^^^^^^^,^^^^^^^^^^^^^^^',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_ae', x: 4, y: 6, dir: 'up' },
    '10,4': { map: 'laden_ae', x: 4, y: 6, dir: 'up' },
    '17,4': { map: 'arena_nacht', x: 4, y: 7, dir: 'up' },
    '16,25': { map: 'frostzinne', x: 25, y: 1, dir: 'down' },
    '22,4': { map: 'kampfturm', x: 4, y: 6, dir: 'up' },
    '26,0': { map: 'nachtgipfel', x: 12, y: 28, dir: 'up' },
  },

  interact: {
    '14,13': ['Aeternum', 'Die Stadt der alten Könige.', 'Im Zentrum steht ein erloschener Kristall-Altar.'],
    '18,13': ['Aeternum', 'Im Norden: der Weg zum Nachtgipfel.', 'Nur Mutige gehen diesen Weg.'],
    '16,15': { fusion: true },
  },

  npcs: [
    { x: 26, y: 6, dir: 'down', look: 'trainerRed', until: { badge: 'Nacht-Siegel' }, text: ['Der Weg zum Nachtgipfel ist gesperrt!', 'Nur wer alle Arenen gemeistert hat, darf hinauf.', 'Beginne mit dem Nacht-Siegel.'] },
    { x: 10, y: 14, dir: 'right', look: 'trainerBlue', trainer: 'selene', sight: 4 },
    { x: 22, y: 20, dir: 'left', look: 'trainerGreen', trainer: 'orest', sight: 4 },
  ],
};
