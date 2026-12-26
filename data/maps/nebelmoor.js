// Nebelmoor: Sumpfstadt mit Holzstegen statt Straßen. Pflegehaus, Laden, Geist-Arena und der Geisterturm (Kletterhaken).
// Der Wächter vor dem Turm lässt nur durch, wer das Irrlicht-Siegel trägt. Im Norden (16,0) geht es nach Aschendorf.
// Alle Zeilen sind 34 Zeichen lang.

export default {
  id: 'nebelmoor',
  name: 'Nebelmoor',
  spawn: { x: 1, y: 14, dir: 'right' },
  respawn: null,
  fly: { x: 5, y: 5, dir: 'down' },

  rows: [
    '################=#################',
    '#~~~~~~~~~~~~~~~=~~~~~~~~~~~~^^^^^',
    '#~~RRRR~BBBB~~~~=~~~~~NNNNNN~^^^^^',
    '#~~rMrr~bCbb~~~~=~~~~~nnOnnn~^^^^^',
    '#~~HHDH~HHDH~~~~=~~~~~HHHDHH~~^A^#',
    '#~~~~=~~~~=~~~~~=~~~~~~~~=~~~~~=~#',
    '#================================#',
    '#~~~~=~~~~~~~~~~=~~~~~~~~~~~=~~~~#',
    '#~~~~=~~~~~~~~~S=S~~~~~~~~~~=~~~~#',
    '#~mmm=mmm~~~~~~~=~~~mmmmmmm~=mmm~#',
    '#~mmm=mmm~~~~~~~=~~~mmmmmmm~=mmm~#',
    '#~mmm=mmm~~~~~~~=~~~mmmmmmm~=mmm~#',
    '#~mmm=mmm~~~~~~~=~~~mmmmmmm~=mmm~#',
    '#~~~~=~~~~~~~~~~=~~~~~~~~~~~=mmm~#',
    '=============================mmm=#',
    '#~~~~~~~~~=~~~~~=~~~~~~~~~~~=mmm~#',
    '#~mmmmmm~~=mmmm~=~mmmmmmmm~~=mmm~#',
    '#~mmmmmm~~=mmmm~=~mmmmmmmm~~=mmm~#',
    '#~mmmmmm~~=mmmm~=~mmmmmmmm~~=~~m~#',
    '#~mmmmmm~~=~~~~~=~~~~~~~~~~~=~~~~#',
    '#~mmmmmm~~=================~=~~~~#',
    '#~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~=S~~~~~~~~~~~~~~~#',
    '##################################',
  ],

  warps: {
    '5,4': { map: 'pflegehaus_nm', x: 4, y: 6, dir: 'up' },
    '10,4': { map: 'laden_nm', x: 4, y: 6, dir: 'up' },
    '25,4': { map: 'arena_geist', x: 4, y: 7, dir: 'up' },
    '31,4': { map: 'geisterturm', x: 10, y: 14, dir: 'up' },
    '0,14': { map: 'route5', x: 32, y: 7, dir: 'left' },
    '16,0': { map: 'route6', x: 10, y: 24, dir: 'up' },
  },

  interact: {
    '15,8': ['Nebelmoor', 'Stege führen zu Haus und Arena.', 'Wer vom Steg tritt, weckt das Moor!'],
    '17,8': ['Nebelmoor', 'Nördlich: Aschendorf.', 'Der Weg führt über eine Felswand.'],
    '17,22': ['Hinweis', 'Der Geisterturm liegt im Nordosten.', 'Nur mit Siegel!'],
  },

  npcs: [
    { x: 31, y: 6, dir: 'up', look: 'trainerRed', until: { badge: 'Irrlicht-Siegel' }, text: ['Der Geisterturm ist versiegelt!', 'Nur wer das Irrlicht-Siegel trägt, darf hinein.', 'Besiege erst die Arenaleiterin.'] },
    { x: 11, y: 14, dir: 'right', look: 'trainerBlue', trainer: 'mina', sight: 4 },
    { x: 24, y: 20, dir: 'left', look: 'trainerGreen', trainer: 'tjark', sight: 4 },
  ],

  encounters: [
    { species: 'nebuli', min: 35, max: 38, weight: 16 },
    { species: 'schemi', min: 35, max: 38, weight: 14 },
    { species: 'laternix', min: 35, max: 38, weight: 12 },
    { species: 'moosling', min: 35, max: 38, weight: 14 },
    { species: 'tuempelo', min: 35, max: 38, weight: 12 },
    { species: 'rankviper', min: 35, max: 38, weight: 10 },
    { species: 'distax', min: 35, max: 38, weight: 8 },
    { species: 'irrlichtwaechter', min: 35, max: 38, weight: 4 },
  ],
};
