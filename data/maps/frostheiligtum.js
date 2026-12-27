// Frostheiligtum: Hang östlich von Frostzinne mit einem alten Tempel aus Eis und Stein.
// Drei Terrassen (Holztreppen dazwischen), Tiefschnee mit wilden Monstern, drei Runensteine.
// Wer alle drei Runen liest, öffnet das Tor zum Altarraum (gates). Bücher dazu: „Runen im Eis“, „Die Wächterin des Winters“.
// PLATZHALTER: Am Altar zeigt sich die Wächterin des Winters noch nicht. Ihr Monster entwirft der Spieleautor selbst;
// dann kommt hier statt des Textes der Kampf hin (Merker 'frostheiligtum_altar').
// Alle Zeilen sind 24 Zeichen lang.

const RUNEN = { all: [{ flag: 'rune_frost_1' }, { flag: 'rune_frost_2' }, { flag: 'rune_frost_3' }] };
const ALTAR = {
  lesen: {
    requires: RUNEN, sets: 'frostheiligtum_altar',
    text: [
      'Auf dem Altar liegt eine Schicht aus klarem Eis.',
      'Du stehst still. Lange. Dann hörst du ein tiefes, kaltes Atmen.',
      'Eine Stimme, ganz nah: „Noch ist es nicht Zeit.“',
      '„Komm wieder, wenn der Schlafende sich regt.“',
    ],
    sonst: ['Ein Altar aus Eis. Nichts geschieht.'],
  },
};

export default {
  id: 'frostheiligtum',
  name: 'Frostheiligtum',
  respawn: null,

  rows: [
    '^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^qqqqqqqq^^^^^^^^',
    '^^^^^^^qkkkkkkkkq^^^^^^^',
    '^^^^^^^qkkkVVkkkq^^^^^^^',
    '^^^^^^^qkkkkkkkkq^^^^^^^',
    '^^^^^^^qqqqqqqqqq^^^^^^^',
    '^tiiiiiiiiikkiiiiiiiiit^',
    '^isiieeeeiikkiieeeeiisi^',
    '^iiieeeeeeiiiieeeeeeiii^',
    '^tiiiieeiiiiiiiieeiiiit^',
    '^^^^^^^^^^iUUi^^^^^^^^^^',
    '^iiiieeeiiiiiiiiieeeiii^',
    '^ieeeeeeeiiiiiiieeeeeei^',
    '^ieeeeeiiiiisiiiiieeeei^',
    '^iiiiiiiiiiiiiiiiiiiiii^',
    '^^^^^^^^^^^^iUU^^^^^^^^^',
    '^teeeeiiiiiiiiiiiiieeet^',
    'iiiiieeiiiiiiiiiiieeeei^',
    '^iiiiiiiiiiiiiiiiiiiiii^',
    '^tieeeeiiiiiiiiitiiieet^',
    '^^^^^^^^^^^^^^^^^^^^^^^^',
  ],

  warps: {
    '0,17': { map: 'frostzinne', x: 28, y: 17, dir: 'left' },
  },

  // Tor zum Altarraum: Säulen, bis alle drei Runen gelesen sind
  gates: {
    '11,5': { requires: RUNEN, open: 'k' },
    '12,5': { requires: RUNEN, open: 'k' },
  },

  interact: {
    '2,7': { lesen: { sets: 'rune_frost_1', text: ['Ein Runenstein. Die Zeichen sind tief ins Eis geritzt.', 'Du erkennst die Rune aus dem Buch: „Wer hier still steht, wird gehört.“'] } },
    '21,7': { lesen: { sets: 'rune_frost_2', text: ['Ein Runenstein. Eine Rune leuchtet schwach blau.', 'Übersetzt etwa: „Der Winter hält das Wasser für den Sommer.“'] } },
    '12,13': { lesen: { sets: 'rune_frost_3', text: ['Ein Runenstein mitten am Hang.', 'Übersetzt etwa: „Drei Stimmen öffnen die Tür zur Wächterin.“'] } },
    '11,3': ALTAR,
    '12,3': ALTAR,
  },

  npcs: [
    { x: 4, y: 18, dir: 'right', look: 'gelehrte', text: ['Ich erforsche die Runensteine hier oben.', 'Drei Steine, drei Zeichen. Wer alle liest, dem öffnet sich der Tempel.', 'Die Treppen sind alt. Pass auf im Tiefschnee, da leben wilde Monster.'] },
  ],

  events: [
    { id: 'frostheiligtum_ankunft', area: { x: 1, y: 16, w: 2, h: 3 }, lines: ['Eisiger Wind pfeift über den Hang.', 'Ganz oben steht ein Tempel aus Eis und Stein, älter als jede Stadt.'] },
  ],

  encounters: [
    { species: 'frostel', min: 52, max: 56, weight: 16 },
    { species: 'raureif', min: 52, max: 56, weight: 16 },
    { species: 'gletscherrind', min: 52, max: 56, weight: 10 },
    { species: 'eishai', min: 52, max: 56, weight: 6 },
    { species: 'wolkina', min: 52, max: 56, weight: 6 },
  ],
};
