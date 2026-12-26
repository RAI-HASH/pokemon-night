// Kristallhöhle: dunkler Fels, leuchtende Kristalle, überall können wilde Monster auftauchen.
// Alle Zeilen sind 16 Zeichen lang.

export default {
  id: 'kristallhoehle',
  name: 'Kristallhöhle',
  spawn: { x: 8, y: 12, dir: 'up' },
  respawn: null,
  cave: true,

  rows: [
    '^^^^^^^^^^^^^^^^',
    '^:::^^::::::^:T^',
    '^::*::::^^^^^::^',
    '^:::::::::^^:u^^',
    '^^^:::::::::::^^',
    '^::::^^::::::::^',
    '^::::^^:::^^:::^',
    '^:::::::::^^:*:^',
    '^::::::::::::::^',
    '^^^^:::::^^^:::^',
    '^:::::::V::::^^^',
    '^:*::::::::::::^',
    '^::::::::::::::^',
    '^^^^^^^^A^^^^^^^',
  ],

  warps: {
    '8,13': { map: 'fluesterwald', x: 18, y: 4, dir: 'down' },
  },

  interact: {
    '8,10': { fusion: true },
    '14,1': { item: 'kristallkern', ability: 'leuchtkristall', id: 'kristallkern', leave: ':' },     // hinter dem Busch: braucht die Sichel
  },
  npcs: [],

  encounters: [
    { species: 'fluffo', min: 4, max: 6, weight: 18 },
    { species: 'glimmo', min: 4, max: 6, weight: 14 },
    { species: 'tropfi', min: 4, max: 6, weight: 10 },
    { species: 'kiesel', min: 4, max: 7, weight: 24 },
    { species: 'zappel', min: 4, max: 6, weight: 14 },
    { species: 'nebuli', min: 5, max: 7, weight: 10 },
    { species: 'brockus', min: 7, max: 8, weight: 4 },
    { species: 'schemi', min: 5, max: 6, weight: 6 },
  ],
};
