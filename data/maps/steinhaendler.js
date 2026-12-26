// Steinhändler in Kristallstadt: verkauft die sechs Entwicklungs-Steine (data/items/shops.js, Laden 'steine').

export default {
  id: 'steinhaendler',
  name: 'Steinhändler',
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
    { x: 5, y: 3, dir: 'down', look: 'clerk', text: ['Willkommen beim Steinhändler!', 'Mit meinen Steinen entwickeln sich manche Monster. Sprich mich an der Theke an.'] },
    { x: 7, y: 5, dir: 'left', look: 'granny', text: ['Blitz, Flut, Blatt, Erde, Mond und Wind: Jeder Stein passt zu genau einem Monster.', 'Im Beutel auf das Monster benutzen, dann geschieht es von allein.'] },
  ],
  interact: {
    '3,4': { shop: 'steine' },
    '4,4': { shop: 'steine' },
    '5,4': { shop: 'steine' },
    '6,4': { shop: 'steine' },
  },
};
