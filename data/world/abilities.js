// Fähigkeiten ("Schlüssel") der Welt. Jede räumt eine Sperre aus dem Weg (Plan: docs/welt-layout.md, Abschnitt 3).
// Im Spielstand: flags.abilities = { sichel: true, ... }. Vergeben werden sie von Trainern (Feld "ability" in trainers.js).
// "blocks" = Name des Sperr-Feldes in tiles.js, das sie öffnet.

export const ABILITIES = {
  sichel: { name: 'Sichel', blocks: 'bush', desc: 'Schneidet dichte Büsche ab.', hint: ['Ein dichter Busch versperrt den Weg.', 'Mit einer Sichel käme man durch.'] },
  leuchtkristall: { name: 'Leuchtkristall', blocks: null, desc: 'Erhellt dunkle Höhlen.', hint: '' },
  floss: { name: 'Floß', blocks: 'rapids', desc: 'Trägt dich über Wasserwege.', hint: ['Das Wasser ist zu tief zum Laufen.', 'Ein Floß würde helfen.'] },
  kraftring: { name: 'Kraftring', blocks: 'boulder', desc: 'Schiebt schwere Felsbrocken beiseite.', hint: ['Ein schwerer Felsbrocken.', 'Mit genug Kraft ließe er sich schieben.'] },
  kletterhaken: { name: 'Kletterhaken', blocks: 'cliff', desc: 'Damit kommst du Felswände hoch.', hint: ['Eine steile Felswand.', 'Mit einem Kletterhaken ginge es hinauf.'] },
  fluegelpass: { name: 'Flügelpass', blocks: null, desc: 'Schnellreise zu besuchten Städten.', hint: '' },
  taucherglocke: { name: 'Taucherglocke', blocks: 'deepwater', desc: 'Erlaubt Tauchgänge in tiefem Wasser.', hint: ['Das Wasser ist hier viel zu tief.', 'Mit einer Taucherglocke könnte man hinab.'] },
  ruinenschluessel1: { name: 'Ruinenschlüssel I', blocks: null, desc: 'Öffnet das erste Siegel von Aeternum.', hint: '' },
  ruinenschluessel2: { name: 'Ruinenschlüssel II', blocks: null, desc: 'Öffnet das zweite Siegel von Aeternum.', hint: '' },
  ruinenschluessel3: { name: 'Ruinenschlüssel III', blocks: null, desc: 'Öffnet das dritte Siegel von Aeternum.', hint: '' },
  aschenschuhe: { name: 'Aschenschuhe', blocks: 'lava', desc: 'Schützen deine Füße vor heißer Lava.', hint: ['Heiße Lava!', 'Ohne Spezialschuhe verbrennst du dir die Füße.'] },
};

/** Das Sperr-Feld (Name aus tiles.js) -> welche Fähigkeit es öffnet. */
export const OPENED_BY = Object.fromEntries(Object.entries(ABILITIES).filter(([, a]) => a.blocks).map(([id, a]) => [a.blocks, id]));
