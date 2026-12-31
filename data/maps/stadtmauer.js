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
