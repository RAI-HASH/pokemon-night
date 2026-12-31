// Juwelier in Kristallstadt: verkauft Edelsteine fürs Heimatdorf (data/items/shops.js, Laden 'steine').

export default {
  id: 'steinhaendler',
  name: 'Juwelier',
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
    { x: 5, y: 3, dir: 'down', look: 'clerk', text: ['Willkommen beim Juwelier!', 'Alles echt, alles aus den Minen der Zwerge. Sprich mich an der Theke an.'] },
    { x: 7, y: 5, dir: 'left', look: 'granny', text: ['Edelsteine brauchst du in deinem Heimatdorf.', 'Für bessere Schwerter in der Schmiede, für seltene Baupläne und schöne Möbel.'] },
  ],
  interact: {
    '3,4': { shop: 'steine' },
    '4,4': { shop: 'steine' },
    '5,4': { shop: 'steine' },
    '6,4': { shop: 'steine' },
  },
};
