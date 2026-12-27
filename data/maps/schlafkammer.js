// Schlafkammer: die Höhle hinter der Tür am Nachtgipfel. Hier ruht der Schlafende (optionaler Endgegner, erst nach dem Sieg über Champion Aeon).

export default {
  id: 'schlafkammer',
  name: 'Schlafkammer',
  cave: true,
  spawn: { x: 6, y: 8, dir: 'up' },
  respawn: null,

  rows: [
    '^^^^^^^^^^^^',
    '^*kkkkkkkk*^',
    '^kkqkkkkqkk^',
    '^kkkkkkkkkk^',
    '^kkkkkkkkkk^',
    '^kkqkkkkqkk^',
    '^kkkkkkkkkk^',
    '^*kkkkkkkk*^',
    '^kkkkkkkkkk^',
    '^^^^^^A^^^^^',
  ],

  warps: {
    '6,9': { map: 'nachtgipfel', x: 5, y: 6, dir: 'right' },
  },

  boss: { x: 6, y: 3, flag: 'schlafkammer_boss' },              // der Schlafende: im Abenteuer ein Knochenritter mit Beute
  interact: {},
  npcs: [],
  encounters: [],
};
