// Nebenwaffen auf dem Y-Knopf (Y antippen): der Krieger wirft einen Bumerang, der Magier legt eine Bannrune.
// Beide sind bewusst schwach: Der Bumerang ist der kleine Fernangriff des Kriegers, die Bannrune die kleine Nahabwehr des Magiers.
// Man findet sie wie Waffen (Truhen, Dungeon), doppelt gefunden werden sie stärker (bis +5).
// Logik: src/abenteuer/nebenwaffen.js, Bilder: src/abenteuer/nebenbild.js. Aufwerten: Fähigkeit 'bumerang' / 'bann' (data/abenteuer/faehigkeiten.js).
//
//   klasse   'krieger' (Bumerang) oder 'magier' (Bannrune)
//   selten   0 = Start, 1 bis 3 in Truhen draußen, 4 bis 6 nur im Dungeon (wie bei den Waffen)
//   bonus    Schaden extra (klein!)
//   element  feuer, eis, blitz, gift, stern, wucht, seele (wirkt wie bei den Waffen)
//   farben   Holz/Klinge, Glanz, Griff/Rand, Edelstein
//   form     Bild des Bumerangs: 'bogen' (klassisch), 'kreuz' (vier Flügel), 'sichel', 'stern', 'knochen'
//   zeichen  Rune: wie viele Runenzeichen im Kreis
//   meister  Name der Meisterkunst dieser Nebenwaffe (Stufe 20)
//   Besonderes, das die Fähigkeit verändert:
//     Bumerang: weite (+Felder), tempo (+Felder/s), kreisen (dreht am Wendepunkt), doppel (zwei auf einmal),
//               splitter (Splitter beim Umkehren), teilen (teilt sich beim ersten Treffer), suchen (lenkt zum Gegner),
//               zieh (zieht Getroffene mit zurück), spur (Glut auf dem Boden), raub (Chance auf Heilung)
//     Rune:     wurzel (hält Gegner fest), heil (heilt dich), blitze (zuckt auf Gegner), sterne (kreisende Sterne),
//               zieh (zieht Gegner zur Mitte), brand (brennender Boden), raub

export const NEBENWAFFEN = {
  // ---- Bumerangs (Krieger) ----
  holzbumerang: { name: 'Holzbumerang', klasse: 'krieger', selten: 0, bonus: 0, form: 'bogen', farben: ['#a8743a', '#e8c890', '#5a3a1a', '#e8c040'], meister: 'Wirbelsturm' },
  eisenbumerang: { name: 'Eisenbumerang', klasse: 'krieger', selten: 1, bonus: 1, element: 'wucht', form: 'bogen', farben: ['#9aa2ae', '#eef2f8', '#4a3a2a', '#8a8a9a'], meister: 'Eisensturm' },
  federbumerang: { name: 'Federbumerang', klasse: 'krieger', selten: 1, bonus: 0, weite: 1.5, tempo: 3, form: 'sichel', farben: ['#f0f0e8', '#ffffff', '#6a8ab0', '#60c0ff'], meister: 'Himmelsfeder' },
  flammenbumerang: { name: 'Flammenbumerang', klasse: 'krieger', selten: 2, bonus: 0, element: 'feuer', spur: true, form: 'bogen', farben: ['#ff7a30', '#ffe0a0', '#5a2a1a', '#ff3a20'], meister: 'Feuerrad' },
  frostbumerang: { name: 'Frostbumerang', klasse: 'krieger', selten: 2, bonus: 0, element: 'eis', form: 'kreuz', farben: ['#9ad8ff', '#ffffff', '#2a4a6a', '#5ab0ff'], meister: 'Eiswirbel' },
  blitzbumerang: { name: 'Blitzbumerang', klasse: 'krieger', selten: 2, bonus: 0, element: 'blitz', form: 'sichel', farben: ['#fff070', '#ffffff', '#3a3a5a', '#f0e030'], meister: 'Donnerrad' },
  sichelbumerang: { name: 'Sichelbumerang', klasse: 'krieger', selten: 3, bonus: 1, kreisen: true, form: 'sichel', farben: ['#c8d0dc', '#ffffff', '#3a2a4a', '#c060ff'], meister: 'Sichelmond' },
  zwillingsbumerang: { name: 'Zwillingsbumerang', klasse: 'krieger', selten: 3, bonus: 0, doppel: true, form: 'bogen', farben: ['#60b8a0', '#d0fff0', '#2a4a3a', '#40e0b0'], meister: 'Zwillingssturm' },
  giftbumerang: { name: 'Giftbumerang', klasse: 'krieger', selten: 4, bonus: 1, element: 'gift', form: 'kreuz', farben: ['#7ae060', '#e0ffd0', '#2a3a1a', '#40c020'], meister: 'Pestwirbel' },
  knochenbumerang: { name: 'Knochenbumerang', klasse: 'krieger', selten: 4, bonus: 1, element: 'wucht', splitter: true, form: 'knochen', farben: ['#e8e0c8', '#fff8e8', '#8a7a5a', '#ff5a3a'], meister: 'Knochensturm' },
  blutbumerang: { name: 'Blutbumerang', klasse: 'krieger', selten: 5, bonus: 2, raub: 0.3, zieh: true, form: 'sichel', farben: ['#c81830', '#ff8a9a', '#3a0a12', '#ff2040'], meister: 'Blutmond' },
  sternbumerang: { name: 'Sternbumerang', klasse: 'krieger', selten: 5, bonus: 2, element: 'stern', teilen: true, form: 'stern', farben: ['#fff0a0', '#ffffff', '#2a2050', '#80c0ff'], meister: 'Sternenrad' },
  seelenbumerang: { name: 'Seelenbumerang', klasse: 'krieger', selten: 6, bonus: 2, element: 'seele', suchen: true, zieh: true, kreisen: true, form: 'kreuz', farben: ['#b060ff', '#f0d8ff', '#1a0a2a', '#ff40d0'], aura: '#c060ff', meister: 'Seelenmahlstrom' },

  // ---- Bannrunen (Magier) ----
  schutzrune: { name: 'Schutzrune', klasse: 'magier', selten: 0, bonus: 0, zeichen: 6, farben: ['#9a7cff', '#e8dcff', '#5a4a9a', '#b89aff'], meister: 'Siegel der Ewigkeit' },
  dornrune: { name: 'Dornrune', klasse: 'magier', selten: 1, bonus: 0, wurzel: true, zeichen: 5, farben: ['#5aa040', '#c8f0a0', '#3a2a1a', '#80d040'], meister: 'Dornenwall' },
  frostrune: { name: 'Frostrune', klasse: 'magier', selten: 2, bonus: 0, element: 'eis', zeichen: 6, farben: ['#a0e8ff', '#ffffff', '#5a7a9a', '#60c8ff'], meister: 'Ewiger Winter' },
  glutrune: { name: 'Glutrune', klasse: 'magier', selten: 2, bonus: 0, element: 'feuer', brand: true, zeichen: 7, farben: ['#ff8a30', '#fff0b0', '#6a2a1a', '#ff4020'], meister: 'Feuerkreis' },
  sturmrune: { name: 'Sturmrune', klasse: 'magier', selten: 2, bonus: 0, element: 'blitz', blitze: true, zeichen: 8, farben: ['#fff070', '#ffffff', '#3a3a5a', '#f0e030'], meister: 'Gewitterbann' },
  heilrune: { name: 'Heilrune', klasse: 'magier', selten: 3, bonus: 0, heil: true, zeichen: 6, farben: ['#80f0a0', '#ffffff', '#2a6a4a', '#ffe080'], meister: 'Lebensquell' },
  giftrune: { name: 'Giftrune', klasse: 'magier', selten: 4, bonus: 1, element: 'gift', brand: true, zeichen: 5, farben: ['#6ad050', '#d8ffc0', '#3a4a20', '#40e040'], meister: 'Pestkreis' },
  sternrune: { name: 'Sternrune', klasse: 'magier', selten: 5, bonus: 1, element: 'stern', sterne: true, zeichen: 8, farben: ['#ffd8ff', '#ffffff', '#2a1a4a', '#ff80e0'], meister: 'Sternensiegel' },
  blutrune: { name: 'Blutrune', klasse: 'magier', selten: 5, bonus: 1, raub: 0.35, wurzel: true, zeichen: 6, farben: ['#d02040', '#ffa0b0', '#2a0a14', '#ff3050'], meister: 'Blutsiegel' },
  seelenrune: { name: 'Seelenrune', klasse: 'magier', selten: 6, bonus: 2, element: 'seele', zieh: true, sterne: true, zeichen: 9, farben: ['#c070ff', '#f8e0ff', '#2a1440', '#ff50e0'], aura: '#c060ff', meister: 'Seelentor' },
};

export const START_NEBEN = { krieger: 'holzbumerang', magier: 'schutzrune' };
export const NEBEN_PLUS_MAX = 5;
/** Alle sammelbaren Nebenwaffen (ohne Start). */
export const SAMMEL_NEBEN = Object.keys(NEBENWAFFEN).filter((id) => NEBENWAFFEN[id].selten > 0);

/** Zahlen zum Nachstellen (Ausgleich: schwach, aber nützlich). */
export const NEBEN_WERTE = {
  bumerang: { pause: 1.3, weite: 4, tempo: 10, schaden: 1, groesse: 0.45 },   // fliegt 4 Felder, trifft jeden Gegner hin und zurück je einmal
  rune: { pause: 2.2, heilPause: 3.6, r: 1.6, schaden: 1, liegen: 2.5 },        // stößt Gegner um dich weg; ab Stufe 5 bleibt sie liegen und bremst
  meisterPause: { bumerang: 7, bann: 8 },
  boss: 0.04,                                                                    // Bosse verlieren durch eine Nebenwaffe höchstens 4 % je Wurf
  // So oft liegt eine Nebenwaffe in einer Truhe (draußen) und in einer Kammer des Dungeons
  truhe: { holz: 0.04, silber: 0.12, gold: 0.25 },
  dungeon: 0.08,
};
