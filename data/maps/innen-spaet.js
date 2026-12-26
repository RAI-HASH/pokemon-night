// Innenräume der späten Städte: Nebelmoor, Aschendorf, Perlinsel, Frostzinne, Aeternum (über den Baukasten in innen-bau.js)
// plus die Schmiede von Aschendorf.

import { stadtInnen } from './innen-bau.js';

const nm = stadtInnen({ key: 'nm', town: 'nebelmoor', pflege: [5, 4], shop: [10, 4], arenaDoor: [25, 4], arenaId: 'arena_geist', arenaName: 'Geist-Arena', leader: 'irma', helper: 'moritz' });
const ad = stadtInnen({ key: 'ad', town: 'aschendorf', pflege: [5, 4], shop: [10, 4], arenaDoor: [17, 4], arenaId: 'arena_feuer', arenaName: 'Feuer-Arena', leader: 'ascan', helper: 'rufus' });
const pi = stadtInnen({ key: 'pi', town: 'perlinsel', pflege: [5, 4], shop: [10, 4], arenaDoor: [17, 4], arenaId: 'arena_normal', arenaName: 'Perlen-Arena', leader: 'perla', helper: 'pau' });
const fz = stadtInnen({ key: 'fz', town: 'frostzinne', pflege: [5, 4], shop: [10, 4], arenaDoor: [17, 4], arenaId: 'arena_eis', arenaName: 'Frost-Arena', leader: 'frida', helper: 'hjalmar' });
const ae = stadtInnen({ key: 'ae', town: 'aeternum', pflege: [5, 4], shop: [10, 4], arenaDoor: [17, 4], arenaId: 'arena_nacht', arenaName: 'Nacht-Arena', leader: 'nox', helper: 'lysa' });

export const schmiede = {
  id: 'schmiede',
  name: 'Schmiede',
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
    '4,7': { map: 'aschendorf', x: 27, y: 5, dir: 'down' },
    '5,7': { map: 'aschendorf', x: 27, y: 5, dir: 'down' },
  },
  npcs: [
    { x: 4, y: 3, dir: 'down', look: 'clerk', text: ['Klong! Klong! Hier wird das beste Eisen der Welt geschmiedet.', 'Die Aschenschuhe? Die bekommst du von Ascan, nicht von mir.', 'Wer den Lavasee bezwingt, findet dahinter einen Schatz.'] },
    { x: 7, y: 5, dir: 'left', look: 'granny', text: ['Mein Enkel schmiedet Tag und Nacht.', 'Dabei sollte er mal an die frische Luft!'] },
  ],
  interact: {},
};

export const SPAET_INNEN = [
  nm.pflegehaus, nm.laden, nm.arena,
  ad.pflegehaus, ad.laden, ad.arena, schmiede,
  pi.pflegehaus, pi.laden, pi.arena,
  fz.pflegehaus, fz.laden, fz.arena,
  ae.pflegehaus, ae.laden, ae.arena,
];
