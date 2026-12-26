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
import voltburg from './voltburg.js';
import floszroute from './floszroute.js';
import route3 from './route3.js';
import felsheim from './felsheim.js';
import bergwerk from './bergwerk.js';
import { pflegehausVB, ladenVB, kraftwerk, arenaElektro } from './innen-voltburg.js';
import { pflegehausFH, ladenFH, arenaGestein } from './innen-felsheim.js';
import route4 from './route4.js';
import windkamm from './windkamm.js';
import { pflegehausWK, ladenWK, flugschule, arenaFlug } from './innen-windkamm.js';

export const MAPS = Object.fromEntries(
  [startdorf, fluesterwald, kristallhoehle, kristallstadt, route2, pflegehaus, laden, wohnhaus, arena, pflegehausKS, ladenKS, salzbucht, pflegehausSB, ladenSB, arenaWasser,
    voltburg, floszroute, route3, felsheim, bergwerk, pflegehausVB, ladenVB, kraftwerk, arenaElektro, pflegehausFH, ladenFH, arenaGestein,
    route4, windkamm, pflegehausWK, ladenWK, flugschule, arenaFlug]
    .map((m) => [m.id, m]),
);
export const START_MAP = startdorf;
