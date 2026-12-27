// Zusammen spielen im Dorf: gemeinsame Projekte, Sitzplätze, Hilfe im Dorf des anderen, Geschenke.
// Die Logik steht in src/dorf/zusammen.js, die Verbindung in src/online/online.js.

/** Gemeinsame Projekte, eins nach dem anderen. Beide legen Waren dazu; ist alles da, bekommen beide den Bauplan. */
export const PROJEKTE = [
  { id: 'herzbank', name: 'Herzbank', braucht: { weizen: 12, ei: 8, erz: 8 }, text: 'Eine Bank für zwei, mit Herz in der Lehne.' },
  { id: 'maibaum', name: 'Festbaum', braucht: { holz: 20, milch: 8, leinen: 4 }, text: 'Ein Festbaum mit bunten Bändern für euer Dorffest.' },
  { id: 'freundschaftsbaum', name: 'Freundschaftsbaum', braucht: { muschel: 10, honig: 6, kristall: 6 }, text: 'Ein Baum, der Herzen statt Blätter trägt.' },
];

/** Worauf man sich setzen kann. "daneben": man setzt sich, wo man steht (ans Lagerfeuer), sonst auf das Feld selbst. */
export const SITZE = {
  bank: {}, herzbank: {}, strohballen: {}, picknickdecke: {}, schaukel: {}, lagerfeuer: { daneben: true },
};

/** Gießen im Dorf des anderen: so viel der Wachszeit fällt weg (einmal pro Aussaat). */
export const GIESSEN_ANTEIL = 0.3;

/** Zusammen sitzen: so nah, so lange; einmal am Tag gibt es Ansehen dafür. */
export const ZUSAMMEN_ABSTAND = 2.5;
export const ZUSAMMEN_SEKUNDEN = 5;
export const ZUSAMMEN_ANSEHEN = 15;

/** Geschenke: diese Mengen kann man auswählen (dazu "alle"); Münzen in diesen Schritten. */
export const GESCHENK_MENGEN = [1, 5, 10];
export const GESCHENK_MUENZEN = [50, 100, 500];
