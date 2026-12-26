// Entwicklungs-Stufen der drei Starter (Aussehen: looks-starter.js, Pokédex: dex-starter.js).
// evolvesFrom: { id, level } = aus welchem Monster und ab welchem Level es sich entwickelt (src/monsters/evolution.js).
// "unplaced" = noch in keiner Karte als wildes Monster eingetragen: Man bekommt diese Stufen nur durch Entwicklung.

export const ARTEN_STARTER = {
  // ----- Feuer: Glimmo -> Flammolch -> Magmador -----
  flammolch: {
    name: 'Flammolch', type: 'feuer', unplaced: true, evolvesFrom: { id: 'glimmo', level: 16 },
    base: { hp: 62, atk: 74, def: 58, spd: 80 },
    learnset: [[1, 'glutball'], [1, 'biss'], [16, 'flammenwurf'], [24, 'wuchtschlag'], [32, 'infernostoss']],
    xpYield: 105, catchRate: 70,
  },
  magmador: {
    name: 'Magmador', type: 'feuer', unplaced: true, evolvesFrom: { id: 'flammolch', level: 36 },
    base: { hp: 84, atk: 106, def: 78, spd: 90 },
    learnset: [[1, 'flammenwurf'], [1, 'wuchtschlag'], [36, 'infernostoss'], [40, 'bergsturz'], [46, 'schmetterschlag']],
    xpYield: 170, catchRate: 35,
  },

  // ----- Wasser: Tropfi -> Flutlachs -> Tidenwal -----
  flutlachs: {
    name: 'Flutlachs', type: 'wasser', unplaced: true, evolvesFrom: { id: 'tropfi', level: 16 },
    base: { hp: 70, atk: 66, def: 74, spd: 58 },
    learnset: [[1, 'wasserstrahl'], [1, 'biss'], [16, 'flutwelle'], [24, 'wuchtschlag'], [32, 'tsunami']],
    xpYield: 105, catchRate: 70,
  },
  tidenwal: {
    name: 'Tidenwal', type: 'wasser', unplaced: true, evolvesFrom: { id: 'flutlachs', level: 36 },
    base: { hp: 96, atk: 88, def: 104, spd: 70 },
    learnset: [[1, 'flutwelle'], [1, 'wuchtschlag'], [36, 'tsunami'], [40, 'blizzard'], [46, 'schmetterschlag']],
    xpYield: 170, catchRate: 35,
  },

  // ----- Pflanze: Laubi -> Sprossbock -> Eichenkönig -----
  sprossbock: {
    name: 'Sprossbock', type: 'pflanze', unplaced: true, evolvesFrom: { id: 'laubi', level: 16 },
    base: { hp: 72, atk: 68, def: 72, spd: 60 },
    learnset: [[1, 'rankenhieb'], [1, 'biss'], [16, 'blattsturm'], [24, 'wuchtschlag'], [32, 'sonnenstrahl']],
    xpYield: 105, catchRate: 70,
  },
  eichenkoenig: {
    name: 'Eichenkönig', type: 'pflanze', unplaced: true, evolvesFrom: { id: 'sprossbock', level: 36 },
    base: { hp: 98, atk: 92, def: 102, spd: 66 },
    learnset: [[1, 'blattsturm'], [1, 'wuchtschlag'], [36, 'sonnenstrahl'], [40, 'geroellhagel'], [46, 'schmetterschlag']],
    xpYield: 170, catchRate: 35,
  },
};
