// Flüsterwald: dichter Kiefernwald mit hohem Gras, einem Teich und dem Eingang zur Kristallhöhle.
// Alle Zeilen sind 22 Zeichen lang.

export default {
  id: 'fluesterwald',
  name: 'Flüsterwald',
  spawn: { x: 1, y: 8, dir: 'right' },
  respawn: null,

  rows: [
    'tttttttttttttttttttttt',
    'tt""""""tt"""""""^^^tt',
    't""GGG""t""""""""^^^"t',
    't""GGG""t""""""""^A^"t',
    't"""""""t"""""""",,""t',
    't"""""""t"""""",,""""t',
    't"""""""""""",,""""""t',
    't"GGGG"""",,"""""""""t',
    ',,,,,,,,,,,,"""""""""t',
    't"GGGG"""""""""""""""t',
    'ttttt""""""~~~"""""""t',
    't"""u"""""~~~~"""""""t',
    't"T"t""""""~~~"""""""t',
    'tttttttttttttttttttttt',
  ],

  warps: {
    '0,8': { map: 'startdorf', x: 22, y: 9, dir: 'left' },
    '18,3': { map: 'kristallhoehle', x: 8, y: 12, dir: 'up' },
  },

  interact: {
    '8,4': { secret: { map: 'geheimbasis', x: 4, y: 6, dir: 'up' } },                       // hohler Baum: Eingang zur Geheimbasis
    '2,12': { item: 'heiltrank', n: 3, id: 'wald_trank', leave: '"' },     // hinter dem Busch: erst mit Sichel erreichbar
  },
  npcs: [
    { x: 6, y: 6, dir: 'right', look: 'granny', text: ['Hihi, in diesem Wald steht ein hohler Baum.', 'Er steht in der Reihe, die den Wald in zwei Hälften teilt. Such den zweiten von unten!'] },
  ],

  encounters: [
    { species: 'laubi', min: 3, max: 5, weight: 28 },
    { species: 'fluffo', min: 3, max: 5, weight: 26 },
    { species: 'tropfi', min: 3, max: 4, weight: 8 },
    { species: 'pieps', min: 3, max: 5, weight: 14 },
    { species: 'moosling', min: 3, max: 5, weight: 14 },
    { species: 'schemi', min: 4, max: 5, weight: 6 },
    { species: 'quallo', min: 3, max: 4, weight: 4 },
  ],
};
