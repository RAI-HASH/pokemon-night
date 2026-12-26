// Alle Karten an einem Ort (das Spiel und die Tests lesen von hier). Neue Karte: oben importieren, unten eintragen.

import startdorf from './startdorf.js';
import fluesterwald from './fluesterwald.js';
import kristallhoehle from './kristallhoehle.js';
import kristallstadt from './kristallstadt.js';
import route2 from './route2.js';
import { pflegehaus, laden, wohnhaus, arena } from './innen.js';
import { pflegehausKS, ladenKS } from './innen-kristallstadt.js';

export const MAPS = Object.fromEntries(
  [startdorf, fluesterwald, kristallhoehle, kristallstadt, route2, pflegehaus, laden, wohnhaus, arena, pflegehausKS, ladenKS]
    .map((m) => [m.id, m]),
);
export const START_MAP = startdorf;
