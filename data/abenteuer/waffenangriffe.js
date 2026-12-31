// Y-Angriffe der Waffen: jede Waffe hat zwei eigene Angriffe auf dem Y-Knopf. Nur Daten.
// Wie sie wirken und aussehen: src/abenteuer/waffenangriffe.js (Farben, Element und Spur kommen von der Waffe selbst).
//
//   Y antippen  = std   Krieger: Standardangriff     Magier: gezielter Zauber auf den nächsten Gegner
//   Y halten    = spez  Krieger: Spezialangriff       Magier: Flächenzauber
//
// Formen Krieger, Standard:  sichel (Klingenwelle fliegt nach vorn), stoss (Ausfallstoß durch eine Reihe), beben (drei Erdstöße nach vorn)
// Formen Krieger, Spezial:   sturm (Klingen kreisen um dich, dann Knall), sturz (Riesenklinge stürzt vom Himmel), saeulen (Säulen auf bis zu 5 Gegner)
// Formen Magier, gezielt:    lanze (durchbohrt alles), strahl (sofort bis zum Ziel), bombe (fliegt im Bogen und explodiert)
// Formen Magier, Fläche:     nova (Ring um dich), regen (Einschläge rund ums Ziel), sog (Wirbel zieht zusammen, dann Knall)
// heilen: true = Treffer geben Leben zurück (Blutwaffen)

export const WAFFEN_ANGRIFFE = {
  // ---- Krieger ----
  uebungsschwert: { std: { name: 'Klingenwelle', form: 'sichel' }, spez: { name: 'Klingensturm', form: 'sturm' } },
  eisenklinge: { std: { name: 'Stahlstoß', form: 'stoss' }, spez: { name: 'Eiserner Sturm', form: 'sturm' } },
  flammenklinge: { std: { name: 'Feuersichel', form: 'sichel' }, spez: { name: 'Flammensäulen', form: 'saeulen' } },
  frostklinge: { std: { name: 'Frostsichel', form: 'sichel' }, spez: { name: 'Eissturz', form: 'sturz' } },
  donnerhammer: { std: { name: 'Donnerbeben', form: 'beben' }, spez: { name: 'Hammersturz', form: 'sturz' } },
  drachenzahn: { std: { name: 'Drachenbiss', form: 'stoss' }, spez: { name: 'Drachenfeuer', form: 'saeulen' } },
  knochenbrecher: { std: { name: 'Knochenbeben', form: 'beben' }, spez: { name: 'Gruftsturz', form: 'sturz' } },
  giftzahn: { std: { name: 'Giftbiss', form: 'stoss' }, spez: { name: 'Giftwirbel', form: 'sturm' } },
  blutklinge: { std: { name: 'Blutsichel', form: 'sichel', heilen: true }, spez: { name: 'Blutsturm', form: 'sturm', heilen: true } },
  goldgier: { std: { name: 'Münzhieb', form: 'stoss' }, spez: { name: 'Goldregen', form: 'saeulen' } },
  sturmbrecher: { std: { name: 'Blitzsichel', form: 'sichel' }, spez: { name: 'Gewittersäulen', form: 'saeulen' } },
  hoellenfeuer: { std: { name: 'Höllenbeben', form: 'beben' }, spez: { name: 'Höllensturz', form: 'sturz' } },
  eiszeit: { std: { name: 'Gletscherstoß', form: 'stoss' }, spez: { name: 'Eiszeitsturm', form: 'sturm' } },
  seelenschnitter: { std: { name: 'Seelensichel', form: 'sichel' }, spez: { name: 'Seelenernte', form: 'sturm' } },
  daemonenklinge: { std: { name: 'Dämonenstoß', form: 'stoss' }, spez: { name: 'Dämonensturz', form: 'sturz' } },
  sternenfall: { std: { name: 'Sternsichel', form: 'sichel' }, spez: { name: 'Kosmossturz', form: 'sturz' } },

  // ---- Magier ----
  holzstab: { std: { name: 'Arkanlanze', form: 'lanze' }, spez: { name: 'Arkannova', form: 'nova' } },
  kristallstab: { std: { name: 'Kristallspeer', form: 'lanze' }, spez: { name: 'Splitterregen', form: 'regen' } },
  glutstab: { std: { name: 'Glutbombe', form: 'bombe' }, spez: { name: 'Feuerregen', form: 'regen' } },
  eisstab: { std: { name: 'Eislanze', form: 'lanze' }, spez: { name: 'Frostnova', form: 'nova' } },
  sturmstab: { std: { name: 'Blitzstrahl', form: 'strahl' }, spez: { name: 'Gewitter', form: 'regen' } },
  sternenstab: { std: { name: 'Sternstrahl', form: 'strahl' }, spez: { name: 'Sternensog', form: 'sog' } },
  knochenstab: { std: { name: 'Knochenspeer', form: 'lanze' }, spez: { name: 'Gebeinregen', form: 'regen' } },
  sumpfstab: { std: { name: 'Sumpfblase', form: 'bombe' }, spez: { name: 'Morastsog', form: 'sog' } },
  vampirstab: { std: { name: 'Blutstrahl', form: 'strahl', heilen: true }, spez: { name: 'Blutnova', form: 'nova', heilen: true } },
  muenzstab: { std: { name: 'Goldbombe', form: 'bombe' }, spez: { name: 'Münzregen', form: 'regen' } },
  gewitterstab: { std: { name: 'Kettenstrahl', form: 'strahl' }, spez: { name: 'Donnernova', form: 'nova' } },
  phoenixstab: { std: { name: 'Phönixlanze', form: 'lanze' }, spez: { name: 'Phönixnova', form: 'nova' } },
  frostkrone: { std: { name: 'Frostspeer', form: 'lanze' }, spez: { name: 'Schneesturm', form: 'sog' } },
  seelenfackel: { std: { name: 'Seelenstrahl', form: 'strahl' }, spez: { name: 'Seelensog', form: 'sog' } },
  hoellenauge: { std: { name: 'Höllenblick', form: 'strahl' }, spez: { name: 'Höllenregen', form: 'regen' } },
  kosmosstab: { std: { name: 'Kosmosstrahl', form: 'strahl' }, spez: { name: 'Schwarzes Loch', form: 'sog' } },
};

/** Abklingzeiten (Sekunden) und Ladezeit für Y halten. */
export const Y_WERTE = {
  laden: 0.55,          // so lange Y halten, bis der Spezialangriff bereit ist
  stdPause: 1.1,        // Standardangriff / gezielter Zauber
  spezPause: 7,         // Spezialangriff / Flächenzauber
  bossAnteil: 0.12,     // ein Spezialangriff nimmt einem großen Boss höchstens so viel seines Lebens
};

/** Angriffe einer Waffe (unbekannte Waffe: die der Startwaffe ihrer Klasse). */
export function angriffeVon(id, klasse) {
  return WAFFEN_ANGRIFFE[id] ?? WAFFEN_ANGRIFFE[klasse === 'magier' ? 'holzstab' : 'uebungsschwert'];
}
