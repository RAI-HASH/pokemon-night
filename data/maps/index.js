// Alle Karten an einem Ort (das Spiel und die Tests lesen von hier). Neue Karte: oben importieren, unten eintragen.

import startdorf from './startdorf.js';
import fluesterwald from './fluesterwald.js';
import kristallhoehle from './kristallhoehle.js';
import kristallstadt from './kristallstadt.js';
import route2 from './route2.js';
import { pflegehaus, laden, wohnhaus, arena } from './innen.js';
import { pflegehausKS, ladenKS } from './innen-kristallstadt.js';
import salzbucht from './salzbucht.js';
import { pflegehausSB, ladenSB, arenaWasser } from './innen-salzbucht.js';

export const MAPS = Object.fromEntries(
  [startdorf, fluesterwald, kristallhoehle, kristallstadt, route2, pflegehaus, laden, wohnhaus, arena, pflegehausKS, ladenKS, salzbucht, pflegehausSB, ladenSB, arenaWasser]
    .map((m) => [m.id, m]),
);
export const START_MAP = startdorf;
