// Innenräume: Pflegehaus, Laden, Wohnhaus.
// Der Ausgang ist die Fußmatte (X): Draufsteigen führt zurück nach draußen.

export const pflegehaus = {
  id: 'pflegehaus',
  name: 'Pflegehaus',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wQ____Z_pw',
    'w_KKKKKK_w',
    'w________w',
    'w________w',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'startdorf', x: 8, y: 5, dir: 'down' },
    '5,7': { map: 'startdorf', x: 8, y: 5, dir: 'down' },
  },
  // Die Schwester steht hinter der Theke; das Heilgerät steht neben ihr.
  npcs: [{ x: 4, y: 2, dir: 'down', look: 'nurse' }],
  interact: {
    '4,3': { nurse: true },
    '1,2': { box: true },
  },
  healer: { x: 6, y: 2 },
  respawn: { map: 'startdorf', x: 8, y: 5, dir: 'down' },     // hier wachst du nach einer Niederlage auf
};

export const laden = {
  id: 'laden',
  name: 'Laden',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wEEE__EEEw',
    'w________w',
    'w__KKKK__w',
    'w________w',
    'w_p____p_w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'startdorf', x: 16, y: 5, dir: 'down' },
    '5,7': { map: 'startdorf', x: 16, y: 5, dir: 'down' },
  },
  npcs: [{ x: 4, y: 3, dir: 'down', look: 'clerk' }],
  interact: {
    '4,4': { shop: 'laden' },
    '3,4': { shop: 'laden' },
    '5,4': { shop: 'laden' },
    '6,4': { shop: 'laden' },
  },
};

export const arena = {
  id: 'arena',
  name: 'Arena',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wp______pw',
    'w________w',
    'w________w',
    'w________w',
    'w________w',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,8': { map: 'kristallstadt', x: 14, y: 5, dir: 'down' },
    '5,8': { map: 'kristallstadt', x: 14, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'kira', sight: 0 },
    { x: 3, y: 5, dir: 'right', look: 'trainerRed', trainer: 'ben', sight: 3 },
  ],
  interact: {},
};

export const wohnhaus = {
  id: 'wohnhaus',
  name: 'Wohnhaus',
  indoor: true,
  rows: [
    'wwwwwwww',
    'wwwwwwww',
    'wp____pw',
    'w______w',
    'w______w',
    'w______w',
    'w__XX__w',
    'wwwwwwww',
  ],
  warps: {
    '3,6': { map: 'startdorf', x: 4, y: 8, dir: 'down' },
    '4,6': { map: 'startdorf', x: 4, y: 8, dir: 'down' },
  },
  npcs: [
    {
      x: 3, y: 3, dir: 'down', look: 'granny',
      text: [
        'Oh, ein junger Monsterfreund!',
        'Man erzählt sich, dass man zwei Monster zu einem neuen verschmelzen kann.',
        'Und das neue kann man sogar nochmal verschmelzen. Aber nur dreimal, dann ist Schluss!',
        'Wo man das macht? Tief in der Kristallhöhle im Wald soll ein alter Altar stehen ...',
      ],
    },
  ],
  interact: {},
};
