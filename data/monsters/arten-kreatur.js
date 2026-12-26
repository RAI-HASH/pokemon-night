// Entwicklungsstufen im Erwachsenen-Stil (Aussehen: looks-kreatur.js, Pokédex: dex.js).
// evolvesFrom: { id, level }  = aus welchem Monster und ab welchem Level es sich entwickelt.
// Der Entwicklungs-Vorgang selbst ist noch nicht im Spiel eingebaut (kommt in einer eigenen Runde).
// "unplaced" = noch in keiner Karte als wildes Monster eingetragen.

export const ARTEN_KREATUR = {
  // ----- Feuer: Zunderfux -> Brandjäger -> Glutalpha -----
  brandjaeger: {
    name: 'Brandjäger', type: 'feuer', unplaced: true, evolvesFrom: { id: 'zunderfux', level: 24 },
    base: { hp: 62, atk: 84, def: 55, spd: 90 },
    learnset: [[1, 'biss'], [1, 'glutball'], [12, 'schattenhieb'], [24, 'flammenwurf'], [30, 'wuchtschlag'], [38, 'infernostoss']],
    xpYield: 110, catchRate: 90,
  },
  glutalpha: {
    name: 'Glutalpha', type: 'feuer', unplaced: true, evolvesFrom: { id: 'brandjaeger', level: 40 },
    base: { hp: 84, atk: 118, def: 76, spd: 100 },
    learnset: [[1, 'biss'], [1, 'flammenwurf'], [24, 'schattenhieb'], [32, 'wuchtschlag'], [40, 'infernostoss'], [52, 'schmetterschlag']],
    xpYield: 170, catchRate: 45,
  },

  // ----- Gestein: Klippkrab -> Felsenscherer -> Granitkoloss -----
  felsenscherer: {
    name: 'Felsenscherer', type: 'gestein', unplaced: true, evolvesFrom: { id: 'klippkrab', level: 26 },
    base: { hp: 72, atk: 96, def: 100, spd: 38 },
    learnset: [[1, 'felsbrocken'], [1, 'wuchtschlag'], [18, 'geroellhagel'], [30, 'biss'], [40, 'bergsturz']],
    xpYield: 115, catchRate: 80,
  },
  granitkoloss: {
    name: 'Granitkoloss', type: 'gestein', unplaced: true, evolvesFrom: { id: 'felsenscherer', level: 42 },
    base: { hp: 96, atk: 126, def: 135, spd: 42 },
    learnset: [[1, 'geroellhagel'], [1, 'wuchtschlag'], [30, 'bergsturz'], [40, 'schmetterschlag'], [48, 'flutwelle']],
    xpYield: 175, catchRate: 40,
  },

  // ----- Geist: Laternix -> Irrlichtwächter -> Seelenhirte -----
  irrlichtwaechter: {
    name: 'Irrlichtwächter', type: 'geist', unplaced: true, evolvesFrom: { id: 'laternix', level: 25 },
    base: { hp: 60, atk: 88, def: 70, spd: 80 },
    learnset: [[1, 'spukball'], [1, 'glutball'], [20, 'schattenhieb'], [28, 'funken'], [36, 'fluchwelle']],
    xpYield: 112, catchRate: 85,
  },
  seelenhirte: {
    name: 'Seelenhirte', type: 'geist', unplaced: true, evolvesFrom: { id: 'irrlichtwaechter', level: 41 },
    base: { hp: 78, atk: 112, def: 92, spd: 98 },
    learnset: [[1, 'schattenhieb'], [1, 'fluchwelle'], [30, 'flammenwurf'], [38, 'spukball'], [50, 'schmetterschlag']],
    xpYield: 172, catchRate: 40,
  },
};
