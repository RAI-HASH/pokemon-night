// Mehr Leben im Dorf: Jahreszeiten, Fische zum Angeln (mit Sammelbuch) und Haustiere.
// Die Logik steht in src/dorf/natur.js.

/** Jahreszeiten nach dem echten Kalender. Jede hat eine eigene Saat und eigene Teilchen in der Luft. */
export const SAISONS = {
  fruehling: { name: 'Frühling', monate: [3, 4, 5], saat: 'saat_radieschen', teilchen: 'bluete', ton: 'rgba(255,200,230,0.06)' },
  sommer: { name: 'Sommer', monate: [6, 7, 8], saat: 'saat_tomate', teilchen: null, ton: 'rgba(255,240,170,0.05)' },
  herbst: { name: 'Herbst', monate: [9, 10, 11], saat: 'saat_mais', teilchen: 'blatt', ton: 'rgba(255,150,60,0.08)' },
  winter: { name: 'Winter', monate: [12, 1, 2], saat: 'saat_kohl', teilchen: 'schnee', ton: 'rgba(215,232,255,0.12)' },
};

/** Wie oft ein Fisch anbeißt (Gewicht). */
const HAEUFIG = 10, MITTEL = 5, SELTEN = 1.5, SEHR_SELTEN = 0.4;

/**
 * Fische. ort: teich (Teich und See im Dorf) oder meer (am Strand). saison/zeit: nur dann (fehlt = immer).
 * zeit benutzt die Tageszeiten des Spiels: morgen, tag, abend, nacht.
 */
export const FISCHE = {
  fisch_karpfen: { name: 'Karpfen', ort: 'teich', chance: HAEUFIG, wert: 20, cm: [25, 60], farbe: '#b8903a' },
  fisch_barsch: { name: 'Barsch', ort: 'teich', chance: HAEUFIG, wert: 18, cm: [15, 35], farbe: '#6a9a4a' },
  fisch_stiefel: { name: 'Alter Stiefel', ort: 'teich', chance: MITTEL, wert: 1, cm: [28, 32], farbe: '#6a4a2a', muell: true },
  fisch_forelle: { name: 'Forelle', ort: 'teich', saison: ['fruehling', 'herbst'], chance: MITTEL, wert: 40, cm: [20, 45], farbe: '#a8a8c0' },
  fisch_regenbogen: { name: 'Regenbogenforelle', ort: 'teich', saison: ['sommer'], chance: MITTEL, wert: 45, cm: [25, 50], farbe: '#e080a0' },
  fisch_eisfisch: { name: 'Eisfisch', ort: 'teich', saison: ['winter'], chance: MITTEL, wert: 70, cm: [10, 25], farbe: '#c8e8ff' },
  fisch_hecht: { name: 'Hecht', ort: 'teich', zeit: ['abend', 'nacht'], chance: MITTEL, wert: 60, cm: [50, 110], farbe: '#5a7a3a' },
  fisch_goldfisch: { name: 'Goldfisch', ort: 'teich', chance: SELTEN, wert: 80, cm: [8, 20], farbe: '#f0a020' },
  fisch_wels: { name: 'Wels', ort: 'teich', zeit: ['nacht'], chance: SELTEN, wert: 120, cm: [80, 180], farbe: '#4a4a5a' },
  fisch_koi: { name: 'Kirschblüten-Koi', ort: 'teich', saison: ['fruehling'], chance: SEHR_SELTEN, wert: 250, cm: [40, 70], farbe: '#ff90b8' },
  fisch_hering: { name: 'Hering', ort: 'meer', chance: HAEUFIG, wert: 15, cm: [15, 30], farbe: '#9ab0c8' },
  fisch_seestern: { name: 'Seestern', ort: 'meer', chance: HAEUFIG, wert: 25, cm: [10, 25], farbe: '#f08a5a' },
  fisch_makrele: { name: 'Makrele', ort: 'meer', saison: ['sommer', 'herbst'], chance: MITTEL, wert: 30, cm: [25, 45], farbe: '#4a8ab0' },
  fisch_dorade: { name: 'Dorade', ort: 'meer', saison: ['fruehling', 'sommer'], chance: MITTEL, wert: 40, cm: [25, 50], farbe: '#c8c0a0' },
  fisch_tintenfisch: { name: 'Tintenfisch', ort: 'meer', zeit: ['abend', 'nacht'], chance: MITTEL, wert: 70, cm: [20, 60], farbe: '#c05a8a' },
  fisch_leuchtqualle: { name: 'Leuchtqualle', ort: 'meer', zeit: ['nacht'], saison: ['herbst', 'winter'], chance: SELTEN, wert: 150, cm: [15, 40], farbe: '#a0f0ff' },
  fisch_thunfisch: { name: 'Thunfisch', ort: 'meer', chance: SELTEN, wert: 200, cm: [80, 200], farbe: '#3a5a8a' },
  fisch_flaschenpost: { name: 'Flaschenpost', ort: 'meer', chance: SEHR_SELTEN, wert: 300, cm: [25, 30], farbe: '#7ac8a0', muell: true },
};

/** Angeln: so lange wartet man auf einen Biss (Sekunden), so lange hat man nach dem Zucken Zeit für A. */
export const ANGEL_WARTEN = [2.5, 7];
export const ANGEL_BISS = 0.9;
/** Preis der Angel in der Marktkiste; Ansehen für jede neue Art im Sammelbuch. */
export const ANGEL_PREIS = 150;
export const NEUER_FISCH_ANSEHEN = 5;

/** Haustiere: Hund oder Katze mit Fellfarbe, wohnt im Tierkorb und läuft hinter dir her. */
export const HAUSTIERE = {
  hund: { name: 'Hund', laute: ['Wuff!', 'Wuff wuff!', 'Hechel ...', 'Kläff!'], farben: { braun: '#a0683a', gold: '#e0a850', schwarz: '#3a3440', weiss: '#f0ece4' } },
  katze: { name: 'Katze', laute: ['Miau!', 'Mrrr ...', 'Schnurr ...', 'Miau?'], farben: { grau: '#8a8a98', orange: '#e88a3a', schwarz: '#2e2a36', weiss: '#f4f0ea' } },
};
export const FELL_NAMEN = { braun: 'Braun', gold: 'Gold', schwarz: 'Schwarz', weiss: 'Weiß', grau: 'Grau', orange: 'Orange' };
