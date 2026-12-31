// Stadtmauern der großen Städte: Welche Stadt eine Mauer bekommt und in welchem Stil. Nur Daten.
// Bau: src/world/stadtmauer.js (setzt die Mauer auf den Kartenrand), Bilder: src/world/stadtmauerbild.js.
//
// Stile: mensch (Stein mit Schieferdächern), elben (weißer Marmor), zwerge (Granit mit Gold), ork (Pfähle mit Spitzen),
//        holz (Holzpalisade im Sumpf), ruine (verfallene Mauer, Moos und Risse).
// Ausgänge am Rand werden Tore mit Torhaus. Wasser am Rand (Hafen) bleibt offen.

export const STADTMAUERN = {
  kristallstadt: 'mensch',
  salzbucht: 'mensch',
  voltburg: 'mensch',
  windkamm: 'elben',
  hochwind: 'elben',
  felsheim: 'zwerge',
  frostzinne: 'zwerge',
  eisenau: 'zwerge',
  schneeglanz: 'zwerge',
  aschendorf: 'ork',
  sonnental: 'ork',
  nebelmoor: 'holz',
  aeternum: 'ruine',
};

/** Zeichen der Mauerteile (data/maps/tiles.js). */
export const MAUER = { nord: 'Ѕ', sued: 'І', west: 'Ї', ost: 'Ј', turm: 'Ќ', torNord: 'Љ', torSued: 'Њ', torSeite: 'Ћ' };

/** Diese Randfelder werden zur Mauer (Wald und Fels). Alles andere Feste (Wasser, Häuser) bleibt. */
export const MAUER_AUF = new Set(['#', '^']);

/** Alle so viele Felder steht ein Turm in der Mauer. */
export const TURM_ABSTAND = 7;

/** Torwachen: Neben jedem Stadttor steht eine Wache ihres Volks (Ruinen bleiben unbewacht). */
export const TORWACHEN = {
  mensch: { look: 'wache0', text: ['Halt! Ach, ein Reisender.', 'Nachts schließen wir das Tor nicht. Die Mauer hält die Schatten trotzdem fern.'] },
  elben: { look: 'elbe0', text: ['Sei willkommen, Wanderer.', 'Unsere Mauern sind alt wie die Bäume dahinter. Sie haben nie einen Feind hereingelassen.'] },
  zwerge: { look: 'zwergMA0', text: ['Granit aus dem tiefsten Stollen!', 'Diese Mauer steht, bis der Berg selbst umfällt.'] },
  ork: { look: 'ork0', text: ['Was glotzt du?', 'Wer hier rein will, muss an mir vorbei. Du darfst. Diesmal.'] },
  holz: { look: 'wache1', text: ['Pass auf den Nebel auf.', 'Die Palisade ist aus Moorholz. Das fault nicht und brennt schlecht.'] },
};
