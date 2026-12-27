// Waffen im Abenteuer: zwei Startwaffen (je Klasse eine) und zehn zum Finden (Truhen draußen, Bosse).
// Wie sie aussehen: src/abenteuer/waffenbild.js. Wie sie wirken: src/abenteuer/abenteuer.js.
//
//   klasse     'krieger' (Schwert) oder 'magier' (Stab mit Arkankräften)
//   bonus      zusätzlicher Schaden pro Treffer (dazu kommt das Schwert aus der Schmiede im Heimatdorf)
//   element    'feuer' brennt nach (1 Schaden nach kurzer Zeit), 'eis' bremst den Gegner, 'blitz' springt zum nächsten Gegner,
//              'stern' Arkankugeln durchbohren mehrere Gegner, 'wucht' stößt viel weiter zurück
//   reich      Krieger: längere Klinge (Felder dazu). Magier: größere Kugeln
//   selten     1 = oft, 2 = selten, 3 = sehr selten (so oft liegt sie in Truhen)
//   farben     Klinge/Kugel, Glanz, Griff oder Holz, Edelstein

export const WAFFEN = {
  // ---- Startwaffen ----
  uebungsschwert: { name: 'Übungsschwert', klasse: 'krieger', bonus: 0, selten: 0, farben: ['#dfe6f2', '#ffffff', '#8a5a2a', '#e8c040'] },
  holzstab: { name: 'Holzstab', klasse: 'magier', bonus: 0, selten: 0, farben: ['#9a7cff', '#e8dcff', '#8a5a2a', '#b89aff'] },

  // ---- Krieger ----
  eisenklinge: { name: 'Eisenklinge', klasse: 'krieger', bonus: 1, selten: 1, farben: ['#b8c0cc', '#eef2f8', '#4a3a2a', '#8a8a9a'] },
  flammenklinge: { name: 'Flammenklinge', klasse: 'krieger', bonus: 1, element: 'feuer', selten: 2, farben: ['#ff7a30', '#ffe0a0', '#5a2a1a', '#ff3a20'] },
  frostklinge: { name: 'Frostklinge', klasse: 'krieger', bonus: 1, element: 'eis', selten: 2, farben: ['#9ad8ff', '#ffffff', '#2a4a6a', '#5ab0ff'] },
  donnerhammer: { name: 'Donnerhammer', klasse: 'krieger', bonus: 2, element: 'wucht', reich: -0.1, selten: 2, farben: ['#8a8f9a', '#d8dce4', '#5a3a1a', '#f0d040'], form: 'hammer' },
  drachenzahn: { name: 'Drachenzahn', klasse: 'krieger', bonus: 3, element: 'feuer', reich: 0.3, selten: 3, farben: ['#e8e0c8', '#fff8e0', '#6a1a1a', '#d02040'] },

  // ---- Magier ----
  kristallstab: { name: 'Kristallstab', klasse: 'magier', bonus: 1, reich: 0.25, selten: 1, farben: ['#7ae0ff', '#e0fbff', '#c8d0e0', '#40c0f0'] },
  glutstab: { name: 'Glutstab', klasse: 'magier', bonus: 1, element: 'feuer', selten: 2, farben: ['#ff8a30', '#fff0b0', '#4a2a1a', '#ff4020'] },
  eisstab: { name: 'Eisstab', klasse: 'magier', bonus: 1, element: 'eis', selten: 2, farben: ['#a0e8ff', '#ffffff', '#5a7a9a', '#60c8ff'] },
  sturmstab: { name: 'Sturmstab', klasse: 'magier', bonus: 2, element: 'blitz', selten: 2, farben: ['#fff070', '#ffffff', '#3a3a5a', '#f0e030'] },
  sternenstab: { name: 'Sternenstab', klasse: 'magier', bonus: 3, element: 'stern', reich: 0.4, selten: 3, farben: ['#ffd8ff', '#ffffff', '#2a1a4a', '#ff80e0'] },
};

export const START_WAFFE = { krieger: 'uebungsschwert', magier: 'holzstab' };

export const KLASSEN = {
  krieger: { name: 'Krieger', text: 'Schwert und Schild: schnelle Kombos, Wirbelattacke, zerschlägt Zauberkugeln.' },
  magier: { name: 'Magier', text: 'Arkankräfte: Arkankugeln aus der Ferne, A halten schleudert einen Felsbrocken.' },
};

/** Waffen, die man finden kann (ohne Startwaffen), nach Seltenheit. */
export const FUNDWAFFEN = Object.keys(WAFFEN).filter((id) => WAFFEN[id].selten > 0);
