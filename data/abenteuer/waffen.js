// Waffen im Abenteuer: zwei Startwaffen (je Klasse eine) und zehn zum Finden (Truhen draußen, Bosse).
// Wie sie aussehen: src/abenteuer/waffenbild.js. Wie sie wirken: src/abenteuer/abenteuer.js.
//
//   klasse     'krieger' (Schwert) oder 'magier' (Stab mit Arkankräften)
//   bonus      zusätzlicher Schaden pro Treffer (dazu kommt das Schwert aus der Schmiede im Heimatdorf)
//   element    'feuer' brennt nach (1 Schaden nach kurzer Zeit), 'eis' bremst den Gegner, 'blitz' springt zum nächsten Gegner,
//              'stern' Arkankugeln durchbohren mehrere Gegner, 'wucht' stößt viel weiter zurück
//   reich      Krieger: längere Klinge (Felder dazu). Magier: größere Kugeln
//   selten     1 = oft, 2 = selten, 3 = sehr selten (so oft liegt sie in Truhen); 4 bis 6 nur im Dungeon (siehe unten)
//   farben     Klinge/Kugel, Glanz, Griff oder Holz, Edelstein

export const WAFFEN = {
  // ---- Startwaffen ----
  uebungsschwert: { name: 'Übungsschwert', klasse: 'krieger', bonus: 0, selten: 0, farben: ['#dfe6f2', '#ffffff', '#8a5a2a', '#e8c040'] },
  holzstab: { name: 'Holzstab', klasse: 'magier', bonus: 0, selten: 0, farben: ['#9a7cff', '#e8dcff', '#8a5a2a', '#b89aff'] },

  // ---- Krieger ----
  eisenklinge: { name: 'Eisenklinge', klasse: 'krieger', bonus: 2, selten: 1, farben: ['#b8c0cc', '#eef2f8', '#4a3a2a', '#8a8a9a'] },
  flammenklinge: { name: 'Flammenklinge', klasse: 'krieger', bonus: 1, element: 'feuer', selten: 2, farben: ['#ff7a30', '#ffe0a0', '#5a2a1a', '#ff3a20'] },
  frostklinge: { name: 'Frostklinge', klasse: 'krieger', bonus: 1, element: 'eis', selten: 2, farben: ['#9ad8ff', '#ffffff', '#2a4a6a', '#5ab0ff'] },
  donnerhammer: { name: 'Donnerhammer', klasse: 'krieger', bonus: 4, element: 'wucht', reich: -0.1, selten: 5, farben: ['#8a8f9a', '#d8dce4', '#5a3a1a', '#f0d040'], form: 'hammer' },
  drachenzahn: { name: 'Drachenzahn', klasse: 'krieger', bonus: 4, element: 'feuer', reich: 0.3, selten: 5, farben: ['#e8e0c8', '#fff8e0', '#6a1a1a', '#d02040'] },

  // ---- Magier ----
  kristallstab: { name: 'Kristallstab', klasse: 'magier', bonus: 1, reich: 0.25, selten: 1, farben: ['#7ae0ff', '#e0fbff', '#c8d0e0', '#40c0f0'] },
  glutstab: { name: 'Glutstab', klasse: 'magier', bonus: 1, element: 'feuer', selten: 2, farben: ['#ff8a30', '#fff0b0', '#4a2a1a', '#ff4020'] },
  eisstab: { name: 'Eisstab', klasse: 'magier', bonus: 1, element: 'eis', selten: 2, farben: ['#a0e8ff', '#ffffff', '#5a7a9a', '#60c8ff'] },
  sturmstab: { name: 'Sturmstab', klasse: 'magier', bonus: 1, element: 'blitz', selten: 2, farben: ['#fff070', '#ffffff', '#3a3a5a', '#f0e030'] },
  sternenstab: { name: 'Sternenstab', klasse: 'magier', bonus: 3, element: 'stern', reich: 0.4, selten: 3, farben: ['#ffd8ff', '#ffffff', '#2a1a4a', '#ff80e0'] },

  // ---- Dungeon der zehn Kammern (nur dort zu finden: Truhen hinter den Dämonentoren, die beiden Bosse) ----
  // selten 4 = episch (lila), 5 = legendär (gold), 6 = exotisch (rot, mit Aura)
  // Sonderwirkungen: raub = Chance, bei einem Treffer ein halbes Herz zu heilen; krit = Chance auf doppelten Schaden;
  //                  gier = mehr und wertvollere Münzen; gift (Element) = wirkt drei Mal nach; seele (Element) = besiegte Gegner explodieren
  // -- Krieger --
  knochenbrecher: { name: 'Knochenbrecher', klasse: 'krieger', bonus: 3, element: 'wucht', reich: -0.1, selten: 4, farben: ['#d8d0bc', '#fff8e8', '#4a3020', '#b8a070'], form: 'hammer' },
  giftzahn: { name: 'Giftzahn', klasse: 'krieger', bonus: 3, element: 'gift', reich: 0.1, selten: 4, farben: ['#7ae060', '#e0ffd0', '#2a3a1a', '#40c020'] },
  blutklinge: { name: 'Blutklinge', klasse: 'krieger', bonus: 4, raub: 0.12, reich: 0.15, selten: 5, farben: ['#c81830', '#ff8a9a', '#3a0a12', '#ff2040'] },
  goldgier: { name: 'Goldgier', klasse: 'krieger', bonus: 2, gier: 0.6, selten: 4, farben: ['#f0c030', '#fff4b0', '#6a4a10', '#ffe060'] },
  sturmbrecher: { name: 'Sturmbrecher', klasse: 'krieger', bonus: 4, element: 'blitz', krit: 0.12, reich: 0.2, selten: 5, farben: ['#9ad8ff', '#ffffff', '#20304a', '#f0f060'] },
  hoellenfeuer: { name: 'Höllenfeuer', klasse: 'krieger', bonus: 4, element: 'feuer', reich: 0.25, krit: 0.1, selten: 5, farben: ['#ff4a10', '#ffd040', '#2a0a0a', '#ff2000'] },
  eiszeit: { name: 'Eiszeit', klasse: 'krieger', bonus: 4, element: 'eis', raub: 0.08, reich: 0.25, selten: 5, farben: ['#c8f4ff', '#ffffff', '#305070', '#80e0ff'] },
  seelenschnitter: { name: 'Seelenschnitter', klasse: 'krieger', bonus: 5, element: 'seele', raub: 0.15, reich: 0.35, selten: 6, farben: ['#b060ff', '#f0d8ff', '#1a0a2a', '#ff40d0'], aura: '#c060ff' },
  daemonenklinge: { name: 'Dämonenklinge', klasse: 'krieger', bonus: 6, element: 'feuer', krit: 0.2, raub: 0.1, reich: 0.4, selten: 6, farben: ['#2a0a10', '#ff3a3a', '#120408', '#ff0030'], aura: '#ff2040' },
  sternenfall: { name: 'Sternenfall', klasse: 'krieger', bonus: 6, element: 'stern', krit: 0.15, reich: 0.4, selten: 6, farben: ['#fff0a0', '#ffffff', '#2a2050', '#80c0ff'], aura: '#ffe080' },
  // -- Magier --
  knochenstab: { name: 'Knochenstab', klasse: 'magier', bonus: 3, element: 'wucht', reich: 0.2, selten: 4, farben: ['#e8e0c8', '#ffffff', '#d8d0bc', '#ff5a3a'] },
  sumpfstab: { name: 'Sumpfstab', klasse: 'magier', bonus: 3, element: 'gift', reich: 0.2, selten: 4, farben: ['#6ad050', '#d8ffc0', '#3a4a20', '#40e040'] },
  vampirstab: { name: 'Vampirstab', klasse: 'magier', bonus: 4, raub: 0.12, reich: 0.25, selten: 5, farben: ['#d02040', '#ffa0b0', '#2a0a14', '#ff3050'] },
  muenzstab: { name: 'Münzstab', klasse: 'magier', bonus: 2, gier: 0.6, reich: 0.2, selten: 4, farben: ['#ffd040', '#fff8c0', '#7a5a20', '#ffe880'] },
  gewitterstab: { name: 'Gewitterstab', klasse: 'magier', bonus: 4, element: 'blitz', krit: 0.12, reich: 0.35, selten: 5, farben: ['#e0f060', '#ffffff', '#2a2a5a', '#a0c0ff'] },
  phoenixstab: { name: 'Phönixstab', klasse: 'magier', bonus: 4, element: 'feuer', raub: 0.08, reich: 0.4, selten: 5, farben: ['#ff7a20', '#fff0a0', '#6a2a10', '#ff3a10'] },
  frostkrone: { name: 'Frostkrone', klasse: 'magier', bonus: 4, element: 'eis', krit: 0.1, reich: 0.4, selten: 5, farben: ['#b0f0ff', '#ffffff', '#8aa8c8', '#60d0ff'] },
  seelenfackel: { name: 'Seelenfackel', klasse: 'magier', bonus: 5, element: 'seele', raub: 0.12, reich: 0.5, selten: 6, farben: ['#c070ff', '#f8e0ff', '#2a1440', '#ff50e0'], aura: '#c060ff' },
  hoellenauge: { name: 'Höllenauge', klasse: 'magier', bonus: 6, element: 'feuer', krit: 0.2, reich: 0.6, selten: 6, farben: ['#ff3020', '#ffd0a0', '#1a0808', '#ff0040'], aura: '#ff3030' },
  kosmosstab: { name: 'Kosmosstab', klasse: 'magier', bonus: 6, element: 'stern', krit: 0.15, reich: 0.6, selten: 6, farben: ['#a0b0ff', '#ffffff', '#140a30', '#ffe0ff'], aura: '#a0a0ff' },
};

/** Seltenheit als Wort und Farbe (Menüs, Beutetext). */
export const SELTENHEIT = {
  1: { name: 'gewöhnlich', farbe: '#e8e8e8' },
  2: { name: 'selten', farbe: '#60d070' },
  3: { name: 'kostbar', farbe: '#50a0ff' },
  4: { name: 'episch', farbe: '#b060ff' },
  5: { name: 'legendär', farbe: '#ffc030' },
  6: { name: 'exotisch', farbe: '#ff3a5a' },
  7: { name: 'einzigartig', farbe: '#40e0d0' },   // Völkerwaffen, Wächter-Einzelstücke: gibt es genau einmal, nie zufällig
};

/** Waffen aus dem Dungeon (selten 4 bis 6). */
export const DUNGEON_WAFFEN = Object.keys(WAFFEN).filter((id) => WAFFEN[id].selten >= 4);

export const START_WAFFE = { krieger: 'uebungsschwert', magier: 'holzstab' };

export const KLASSEN = {
  krieger: { name: 'Krieger', text: 'Schwert und Schild: schnelle Kombos, Wirbelattacke, zerschlägt Zauberkugeln.' },
  magier: { name: 'Magier', text: 'Arkankräfte: Arkankugeln aus der Ferne, A halten schleudert einen Felsbrocken.' },
};

/** Waffen, die man finden kann (ohne Startwaffen), nach Seltenheit. */
/** Alle Waffen, die man sammeln kann (Fund- und Dungeon-Waffen): für den Zähler im Waffenhaus. */
export const SAMMELWAFFEN = Object.keys(WAFFEN).filter((id) => WAFFEN[id].selten > 0);
/** Doppelt gefunden: die Waffe wird stärker, bis +5. Danach wird sie zu Edelsteinen eingeschmolzen. */
export const WAFFEN_PLUS_MAX = 5;
export const FUNDWAFFEN = Object.keys(WAFFEN).filter((id) => WAFFEN[id].selten > 0 && WAFFEN[id].selten <= 3);
