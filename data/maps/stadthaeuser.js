// Zusätzliche Häuser pro Stadt (Bauplan: src/world/verdichten.js, Innenräume: src/world/hausbau.js).
// Rollen: 'wohn' (Wohnhaus, drei Grundrisse), 'sammler' (Haus mit Auftrag: Gegenstand bringen, Belohnung bekommen),
// 'hinterhaus' (Hintertür in einen versteckten Garten mit Fundstück),
// 'bibliothek' (Bücherregale mit den Mythen der Region, data/story/buecher.js), 'gasthof' (Ausruhen heilt das Team).
// Es wird gebaut, solange Platz ist; der Test tests/stadthaeuser.test.js sagt, was nicht passt.

import { ORTE } from './orte.js';

export const STADTHAEUSER = {
  // Startdorf bleibt klein (Heimatdorf mit wenigen Häusern), dort ist kein Platz.
  kristallstadt: ['bibliothek', 'sammler', 'wohn', 'wohn'],
  salzbucht: ['gasthof', 'sammler', 'wohn', 'wohn'],
  voltburg: ['wohn', 'sammler', 'gasthof', 'wohn'],
  felsheim: ['bibliothek', 'sammler', 'wohn', 'wohn', 'gasthof'],
  windkamm: ['gasthof', 'sammler', 'wohn'],
  aschendorf: ['gasthof', 'sammler', 'wohn'],
  perlinsel: ['sammler', 'wohn', 'gasthof'],
  frostzinne: ['bibliothek', 'gasthof', 'sammler'],
  nebelmoor: ['sammler', 'wohn'],
  sonnental: ['sammler', 'gasthof', 'wohn', 'hinterhaus'],
  muschelwall: ['sammler', 'gasthof', 'wohn', 'hinterhaus'],
  eisenau: ['bibliothek', 'sammler', 'wohn'],
  hochwind: ['sammler', 'gasthof', 'wohn', 'hinterhaus'],
  schneeglanz: ['bibliothek', 'sammler', 'gasthof'],
};

// Rasthäuser an Routen und Wildnis-Wegen (Rolle 'rast': Bett zum Ausruhen, eine Bewohnerin erzählt von der Gegend)
export const ROUTENHAEUSER = {
  route2: ['rast'],
  route3: ['rast'],
  route4: ['rast', 'sammler'],
  route5: ['rast'],
  route6: ['rast', 'sammler'],
  frostpfad: ['rast'],
  moosweg: ['rast'],
  klippenpfad: ['rast'],
  geroellsteig: ['sammler'],
  schilfpfad: ['rast'],
  glutsteig: ['rast'],
  eiswindweg: ['rast'],
};

// Dörfer: je ein Wohnhaus und ein Haus mit Auftrag dazu (abwechselnd, was zuerst gebaut wird)
export const DORFHAEUSER = Object.fromEntries(
  ORTE.filter((o) => o.typ === 'dorf').map((o, i) => [o.id, i % 2 ? ['sammler', 'wohn'] : ['wohn', 'sammler']]),
);
