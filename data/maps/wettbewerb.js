// Wettbewerbshalle von Kristallstadt: An der Theke tritt man einmal am Tag in der Tageskategorie an
// (Stärke, Tempo, Zähigkeit, Vielfalt, Anmut). Logik: src/systems/wettbewerb/wettbewerb.js

export default {
  id: 'wettbewerbshalle',
  name: 'Wettbewerbshalle',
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
    '4,7': { map: 'kristallstadt', x: 19, y: 5, dir: 'down' },
    '5,7': { map: 'kristallstadt', x: 19, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 5, y: 3, dir: 'down', look: 'clerk', text: ['Willkommen zum Tageswettbewerb! Jeden Tag gibt es eine neue Kategorie.', 'Sprich mich an der Theke an, um dein Monster anzumelden.', 'Die Regale links gehören dem Steinhändler: Mit seinen Steinen entwickeln sich manche Monster.'] },
    { x: 7, y: 5, dir: 'left', look: 'granny', text: ['Ich schaue mir jeden Wettbewerb an.', 'Ein Monster mit vielen verschiedenen Attacken glänzt bei der Vielfalt!'] },
  ],
  interact: {
    '1,2': { shop: 'steine' },
    '2,2': { shop: 'steine' },
    '3,4': { contest: true },
    '4,4': { contest: true },
    '5,4': { contest: true },
    '6,4': { contest: true },
  },
};
