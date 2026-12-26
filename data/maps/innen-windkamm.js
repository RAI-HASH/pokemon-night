// Pflegehaus, Laden, Flugschule und Flug-Arena von Windkamm.

import { pflegehaus, laden, arena } from './innen.js';

export const pflegehausWK = {
  ...pflegehaus,
  id: 'pflegehaus_wk',
  warps: {
    '4,7': { map: 'windkamm', x: 5, y: 5, dir: 'down' },
    '5,7': { map: 'windkamm', x: 5, y: 5, dir: 'down' },
  },
  respawn: { map: 'windkamm', x: 5, y: 5, dir: 'down' },
};

export const ladenWK = {
  ...laden,
  id: 'laden_wk',
  warps: {
    '4,7': { map: 'windkamm', x: 26, y: 5, dir: 'down' },
    '5,7': { map: 'windkamm', x: 26, y: 5, dir: 'down' },
  },
};

// Flugschule: erklärt die Schnellreise. Der Flügelpass kommt von Arenaleiterin Böe.
export const flugschule = {
  id: 'flugschule',
  name: 'Flugschule',
  indoor: true,
  rows: [
    'wwwwwwwwww',
    'wwwwwwwwww',
    'wEEp__pEEw',
    'w________w',
    'w________w',
    'w_p____p_w',
    'w________w',
    'w___XX___w',
    'wwwwwwwwww',
  ],
  warps: {
    '4,7': { map: 'windkamm', x: 23, y: 11, dir: 'down' },
    '5,7': { map: 'windkamm', x: 23, y: 11, dir: 'down' },
  },
  npcs: [
    {
      x: 4, y: 3, dir: 'down', look: 'clerk', until: { badge: 'Wind-Siegel' },
      text: ['Willkommen an der Flugschule!', 'Mit dem Flügelpass fliegst du zu jeder Stadt, die du schon besucht hast.', 'Den Pass bekommt, wer Arenaleiterin Böe besiegt.', 'Sie wartet in der Arena am oberen Ende der Stadt.'],
    },
    {
      x: 4, y: 3, dir: 'down', look: 'clerk', from: { badge: 'Wind-Siegel' },
      text: ['Du hast den Flügelpass! Herzlichen Glückwunsch!', 'Öffne das Pause-Menü und wähle "Reisen".', 'Dann fliegst du in jede Stadt, in der du schon warst.', 'Neue Städte kommen dazu, sobald du sie betrittst.'],
    },
    { x: 6, y: 5, dir: 'left', look: 'granny', text: ['Früher bin ich zu Fuß nach Felsheim gelaufen.', 'Heute fliege ich. Ach, die Jugend!'] },
  ],
  interact: {},
};

export const arenaFlug = {
  ...arena,
  id: 'arena_flug',
  name: 'Flug-Arena',
  warps: {
    '4,8': { map: 'windkamm', x: 16, y: 5, dir: 'down' },
    '5,8': { map: 'windkamm', x: 16, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 2, dir: 'down', look: 'leader', trainer: 'boee', sight: 0 },
    { x: 5, y: 5, dir: 'left', look: 'trainerBlue', trainer: 'falko', sight: 3 },
  ],
};
