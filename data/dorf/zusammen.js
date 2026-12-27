// Zusammen spielen im Dorf: gemeinsame Projekte, Sitzplätze, Hilfe im Dorf des anderen, Geschenke.
// Die Logik steht in src/dorf/zusammen.js, die Verbindung in src/online/online.js.

/** Gemeinsame Projekte, eins nach dem anderen. Beide legen Waren dazu; ist alles da, bekommen beide den Bauplan. */
export const PROJEKTE = [
  { id: 'herzbank', name: 'Herzbank', braucht: { weizen: 12, ei: 8, erz: 8 }, text: 'Eine Bank für zwei, mit Herz in der Lehne.', lohn: { muenzen: 120 } },
  { id: 'maibaum', name: 'Festbaum', braucht: { holz: 20, milch: 8, leinen: 4 }, text: 'Ein Festbaum mit bunten Bändern für euer Dorffest.', lohn: { muenzen: 200 } },
  { id: 'freundschaftsbaum', name: 'Freundschaftsbaum', braucht: { muschel: 10, honig: 6, kristall: 6 }, text: 'Ein Baum, der Herzen statt Blätter trägt.', lohn: { muenzen: 300, items: { edel_rubin: 1 } } },
  // ab hier ohne Bauplan: nur Lohn für beide
  { id: 'erntefest', name: 'Erntefest', plan: false, braucht: { karotte: 15, kuerbis: 6, brot: 6 }, text: 'Ein großes Fest für beide Dörfer. Jeder bekommt einen Festlohn.', lohn: { muenzen: 400, items: { edel_topas: 2 } } },
  { id: 'schmiedefeuer', name: 'Großes Schmiedefeuer', plan: false, braucht: { eisen: 12, holz: 20, erz: 15 }, text: 'Zusammen heizt ihr das große Feuer an. Lohn: Edelsteine für bessere Waffen.', lohn: { muenzen: 500, items: { edel_saphir: 2, edel_smaragd: 1 } } },
  { id: 'sternennacht', name: 'Sternennacht', plan: false, braucht: { honig: 10, wolle: 10, kristall: 10 }, text: 'Eine Nacht unter Sternen, mit Laternen und Decken.', lohn: { muenzen: 800, items: { edel_sternsplitter: 1 } } },
];

/** Worauf man sich setzen kann. "daneben": man setzt sich, wo man steht (ans Lagerfeuer), sonst auf das Feld selbst. */
export const SITZE = {
  bank: {}, herzbank: {}, strohballen: {}, picknickdecke: {}, schaukel: {}, lagerfeuer: { daneben: true },
};

/** Gießen im Dorf des anderen: so viel der Wachszeit fällt weg (einmal pro Aussaat). */
export const GIESSEN_ANTEIL = 0.5;
/** Wer beim anderen gießt, bekommt Ansehen fürs eigene Dorf (pro Acker, höchstens so viel am Tag). */
export const GIESSEN_ANSEHEN = 2;
export const GIESSEN_ANSEHEN_TAG = 10;

/** Zusammen sitzen: so nah, so lange; einmal am Tag gibt es Ansehen dafür. */
export const ZUSAMMEN_ABSTAND = 2.5;
export const ZUSAMMEN_SEKUNDEN = 5;
export const ZUSAMMEN_ANSEHEN = 15;

/** Geschenke: diese Mengen kann man auswählen (dazu "alle"); Münzen in diesen Schritten. */
export const GESCHENK_MENGEN = [1, 5, 10];
export const GESCHENK_MUENZEN = [50, 100, 500];
