// Düsterwald-Stimmung: Farbton über der Welt, dunkle Ränder (Vignette), Nebel und Glühwürmchen.
// Gemalt in src/world/stimmung.js, direkt nach der Welt und vor Menüs und Anzeigen.
//
// ton      = Farbe, mit der die Welt multipliziert wird (heller = schwächer). null = kein Farbton.
// rand     = wie dunkel die Ränder werden (0 bis 1)
// nebel    = Stärke der ziehenden Nebelschwaden (0 = keine)
// lichter  = Glühwürmchen am Abend und in der Nacht (Anzahl)

export const STIMMUNGEN = {
  draussen: { ton: '#d3dccb', rand: 0.38, nebel: 0, lichter: 0 },
  wald: { ton: '#8c9a88', rand: 0.74, nebel: 0.2, lichter: 18, duester: true },   // düster: Lichtkreis, Augen, Krähen, Motten (src/world/stimmung.js)
  dorf: { ton: '#e8ece0', rand: 0.22, nebel: 0, lichter: 8 },     // Heimatdorf: etwas heller und gemütlich
  kalt: { ton: '#d4dce6', rand: 0.35, nebel: 0.06, lichter: 0 },  // Schnee und Eis: kühl statt grün
  hoehle: { ton: '#c4c0d0', rand: 0.6, nebel: 0.05, lichter: 0 },
  haus: { ton: null, rand: 0.18, nebel: 0, lichter: 0 },
};

/** Karten im dichten Wald: am dunkelsten, mit Nebel und Glühwürmchen. */
export const WALD_KARTEN = new Set(['fluesterwald', 'route2', 'moosweg', 'nebelmoor']);

/** Schnee- und Eiskarten ohne eigenes Klima-Merkmal (die mit climate 'kalt' zählen sowieso). */
export const KALT_KARTEN = new Set(['schneeglanz', 'eisbach', 'raureifhof', 'eiswindweg', 'sternenpfad', 'sternenruh']);
