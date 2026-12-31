// Nachtgipfel: Aschegipfel mit einem Lavafeld (nur mit Aschenschuhen) vor der Liga. Am Ende die Tür der Pokémon-Liga: vier Liga-Trainer und der Champion.
// Alle Zeilen sind 24 Zeichen lang.

export default {
  id: 'nachtgipfel',
  name: 'Nachtgipfel',
  spawn: { x: 12, y: 28, dir: 'up' },
  respawn: null,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^aaaaaaaaaaaaaaaaaaaaaa^',
    '^aaaaaaaaNNNNNNaaaaaaaa^',
    '^aaaaaaaannOnnnaaaaaaaa^',
    '^aaaaaaaaHHHDHHaaaaaaaa^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^Aaaaaaaa,aaaaaa^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^^aa*aaaa,aaa*aa^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^aaaaaaaaaaa,aaaaaaaaaa^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^LLLLLLLLLLLLLLLLLLLLLL^',
    '^aaaaaaaaaaa,aaaaaaaaaa^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^^aaa*aaa,aaa*aa^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^^a^^^aaa,aa^^^a^^^^^',
    '^^^^^a^^^aaa,aa^^^a^^^^^',
    '^^^^^a^^^aaS,aa^^^a^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^^^^^aaaaaaa,aaaaaa^^^^^',
    '^aaaaaaaaaaa,aaaaaaaaaa^',
    '^aaaaaaaaaaa,aaaaaaaaaa^',
    '^^^^^^^^^^^^,^^^^^^^^^^^',
  ],

  warps: {
    '12,29': { map: 'aeternum', x: 26, y: 1, dir: 'down' },
    '12,4': { map: 'liga_1', x: 4, y: 7, dir: 'up', requires: { flag: 'liga_tore_offen' }, lockedText: ['Die alten Hallentore sind eingestürzt.', 'Hier kommt keiner mehr hinein.'] },   // die alte Liga gibt es nicht mehr
    '4,6': { map: 'schlafkammer', x: 6, y: 8, dir: 'up', requires: { defeated: 'aeon' }, lockedText: ['Eine Tür im Fels. Sie ist kalt und still.', 'Sie gibt nicht nach. Noch nicht: Erst muss die Liga gewonnen sein.'] },
  },

  interact: {
    '11,24': ['Nachtgipfel', 'Vor dir liegt ein Lavafeld.', 'Nur mit Aschenschuhen kommst du hinüber.'],
  },

  npcs: [
    { x: 8, y: 21, dir: 'right', look: 'trainerRed', trainer: 'dag', sight: 4 },
    { x: 12, y: 8, dir: 'down', look: 'trainerBlue', trainer: 'sunna', sight: 4 },
  ],

  encounters: [
    { species: 'glutalpha', min: 60, max: 64, weight: 8 },
    { species: 'brandjaeger', min: 60, max: 64, weight: 12 },
    { species: 'nachtfang', min: 60, max: 64, weight: 12 },
    { species: 'schattenfalke', min: 60, max: 64, weight: 12 },
    { species: 'donnerwyrm', min: 60, max: 64, weight: 8 },
    { species: 'zackosaur', min: 60, max: 64, weight: 10 },
    { species: 'granitkoloss', min: 60, max: 64, weight: 8 },
    { species: 'seelenhirte', min: 60, max: 64, weight: 6 },
  ],
};
