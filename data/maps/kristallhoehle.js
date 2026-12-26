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
    '^:::^^:::::::::^',
    '^::*::::^^^^:::^',
    '^:::::::::^^:::^',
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
  },
  npcs: [],

  encounters: [
    { species: 'fluffo', min: 4, max: 6, weight: 40 },
    { species: 'glimmo', min: 4, max: 6, weight: 30 },
    { species: 'tropfi', min: 4, max: 6, weight: 30 },
  ],
};
