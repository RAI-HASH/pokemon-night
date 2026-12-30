// Balance in Zahlen (Weltbuch, Kapitel 10c). Nur Daten, die Rechnung steht in src/abenteuer/balance.js.
//
// Jede Karte hat eine Weltstufe (WS 1..12, data/world/weltbuch.js). Gegnerleben und -schaden wachsen damit genauso
// schnell wie der Spieler: Ein normaler Gegner braucht über das ganze Spiel etwa 3 Hiebe. Es wird nie leichter, nur größer.

/** Leben eines Skelettkriegers je Weltstufe (Index = WS, in Schadenspunkten). */
export const WS_LEBEN = [0, 3, 8, 12, 18, 21, 27, 30, 36, 42, 48, 55, 66];

/** Schaden eines Skelettkriegers je Weltstufe (Index = WS, in halben Herzen). */
export const WS_SCHADEN = [0, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 6];

/** Gegnerfamilien: Faktor auf Leben und Schaden (Weltbuch 10c). */
export const FAMILIEN = {
  schatten: { name: 'Skelettkrieger', leben: 1, schaden: 1 },
  hopser: { name: 'Skelettspringer', leben: 0.7, schaden: 1 },
  spucker: { name: 'Läuter', leben: 0.7, schaden: 1 },
  geist: { name: 'Nachtgeist', leben: 0.5, schaden: 1 },
  spinne: { name: 'Riesenspinne', leben: 0.6, schaden: 1 },
  wolf: { name: 'Schattenwolf', leben: 0.8, schaden: 1 },
  ork: { name: 'Ork', leben: 1.4, schaden: 1.2 },
  goblin: { name: 'Goblin', leben: 0.6, schaden: 0.8 },
};

/** Elite: dreifaches Leben, ein halbes Herz mehr Schaden. */
export const ELITE = { leben: 3, schaden: 1 };

/** Bosse haben etwa so viele Treffer Leben (mit der Ausrüstung, die zur Weltstufe passt). Wächter: 110 (Kapitel 6c). */
export const BOSS_TREFFER = 50;

/** Dungeon der zehn Kammern: Kammer n hat die Weltstufe n + 1 (Kammer 10: WS 11). */
export const KAMMER_WS = (kammer) => Math.min(12, (kammer ?? 1) + 1);

/** Herzen fallen von Gegnern nur bis zu dieser Weltstufe (danach heilt man an Feuern, mit Tränken und Proviant). */
export const HERZ_BIS_WS = 2;

/** Lebensraub höchstens einmal je so viele Sekunden (Kapitel 10a). */
export const RAUB_PAUSE = 1;

/** Mehr-Münzen (gier) zählt zusammen höchstens bis +100 %. */
export const GIER_MAX = 1;

/**
 * Akt und Fähigkeitsdeckel: Schmied und Zauberer lehren nur bis zur Stufe des aktuellen Akts.
 * Index = Akt (0 = Prolog, 10 = Endspiel). Die Meisterstufe 20 kostet zusätzlich eine Trophäe (sobald es Trophäen gibt).
 */
export const FAEHIGKEIT_DECKEL = [3, 4, 6, 8, 10, 12, 13, 15, 17, 19, 20];

/** Fähigkeitskosten in Münzen je Stufe 2..20 (Kapitel 10c). Zusammen 23 900 je Fähigkeit. */
export const FAEHIGKEIT_MUENZEN = {
  2: 150, 3: 200, 4: 250, 5: 300,
  6: 400, 7: 500, 8: 600, 9: 700, 10: 800,
  11: 1000, 12: 1150, 13: 1300, 14: 1450, 15: 1600,
  16: 2000, 17: 2250, 18: 2500, 19: 2750,
  20: 4000,
};
