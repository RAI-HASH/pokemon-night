// Zusätzliche Häuser pro Stadt (Bauplan: src/world/verdichten.js, Innenräume: src/world/hausbau.js).
// Rollen: 'wohn' (Wohnhaus, drei Grundrisse), 'sammler' (Haus mit Auftrag: Gegenstand bringen, Belohnung bekommen),
// 'bibliothek' (Bücherregale mit den Mythen der Region, data/story/buecher.js), 'gasthof' (Ausruhen heilt das Team).
// Es wird gebaut, solange Platz ist; der Test tests/stadthaeuser.test.js sagt, was nicht passt.

export const STADTHAEUSER = {
  startdorf: ['wohn', 'sammler'],
  kristallstadt: ['bibliothek', 'sammler', 'wohn', 'wohn'],
  salzbucht: ['gasthof', 'sammler', 'wohn', 'wohn'],
  voltburg: ['wohn', 'sammler', 'gasthof', 'wohn'],
  felsheim: ['bibliothek', 'sammler', 'wohn', 'wohn', 'gasthof'],
  windkamm: ['gasthof', 'sammler', 'wohn'],
  aschendorf: ['gasthof', 'sammler', 'wohn'],
  perlinsel: ['sammler', 'wohn', 'gasthof'],
  frostzinne: ['bibliothek', 'gasthof', 'sammler'],
  nebelmoor: ['sammler', 'wohn'],
  sonnental: ['sammler', 'gasthof', 'wohn'],
  muschelwall: ['sammler', 'gasthof', 'wohn'],
  eisenau: ['bibliothek', 'sammler', 'wohn'],
  hochwind: ['sammler', 'gasthof', 'wohn'],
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
