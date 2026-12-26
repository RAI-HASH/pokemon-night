// Kampfturm von Aeternum (Endgame): Eine Serie aus 5 Kämpfen. Die Theke (4,4) startet sie. Gegner und Belohnung: src/systems/kampfturm/.

export default {
  id: 'kampfturm',
  name: 'Kampfturm',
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
    { x: 5, y: 3, dir: 'down', look: 'clerk', text: ['Willkommen im Kampfturm! Hier messen sich nur die Besten.', 'Fünf Kämpfe am Stück, und zwischen den Kämpfen wird nicht geheilt!', 'Sprich mit mir an der Theke, wenn du bereit bist.'] },
    { x: 2, y: 5, dir: 'right', look: 'granny', text: ['Ich schaue seit Jahren zu. Die Gegner passen sich an dein bestes Monster an.', 'Wer alle fünf besiegt, bekommt einen schönen Preis.'] },
  ],
  interact: {
    '3,4': { tower: true },
    '4,4': { tower: true },
    '5,4': { tower: true },
    '6,4': { tower: true },
  },
};
