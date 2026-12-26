// Neun neue Arten mit eigener Tier-Körperform (Schlange, Käfer, Wolf, Hund, Kuh, Dino, Drache, Hai, Adler).
// Format wie arten-kreatur.js. "unplaced" = noch in keiner Karte als wildes Monster eingetragen.
// Aussehen: looks-tiere.js, Pokédex: dex-tiere.js

export const ARTEN_TIERE = {
  rankviper: {
    name: 'Rankviper', type: 'pflanze', unplaced: true,
    base: { hp: 58, atk: 74, def: 52, spd: 80 },
    learnset: [[1, 'rempler'], [1, 'blattwurf'], [8, 'biss'], [14, 'rankenhieb'], [22, 'schreck'], [30, 'blattsturm'], [40, 'sonnenstrahl']],
    xpYield: 84, catchRate: 120,
  },
  zangor: {
    name: 'Zangor', type: 'gestein', unplaced: true,
    base: { hp: 66, atk: 92, def: 88, spd: 40 },
    learnset: [[1, 'kratzer'], [1, 'steinwurf'], [10, 'biss'], [18, 'felsbrocken'], [26, 'wuchtschlag'], [36, 'geroellhagel'], [46, 'bergsturz']],
    xpYield: 96, catchRate: 100,
  },
  nachtfang: {
    name: 'Nachtfang', type: 'nacht', unplaced: true,
    base: { hp: 64, atk: 88, def: 58, spd: 92 },
    learnset: [[1, 'biss'], [1, 'dunkelhieb'], [12, 'nachtschlag'], [20, 'schreck'], [28, 'duesterwelle'], [38, 'schwarzesloch']],
    xpYield: 100, catchRate: 90,
  },
  ruedan: {
    name: 'Rüdan', type: 'normal', unplaced: true,
    base: { hp: 62, atk: 66, def: 60, spd: 64 },
    learnset: [[1, 'rempler'], [1, 'kratzer'], [7, 'biss'], [15, 'wuchtschlag'], [24, 'windstoss'], [34, 'schmetterschlag']],
    xpYield: 62, catchRate: 190,
  },
  kuhloss: {
    name: 'Kuhloss', type: 'normal', unplaced: true,
    base: { hp: 96, atk: 70, def: 78, spd: 32 },
    learnset: [[1, 'rempler'], [1, 'wuchtschlag'], [9, 'spritzer'], [18, 'biss'], [28, 'schmetterschlag'], [38, 'flutwelle']],
    xpYield: 90, catchRate: 140,
  },
  zackosaur: {
    name: 'Zackosaur', type: 'gestein', unplaced: true,
    base: { hp: 84, atk: 86, def: 100, spd: 34 },
    learnset: [[1, 'rempler'], [1, 'steinwurf'], [12, 'wuchtschlag'], [20, 'felsbrocken'], [30, 'glutball'], [42, 'bergsturz']],
    xpYield: 108, catchRate: 80,
  },
  donnerwyrm: {
    name: 'Donnerwyrm', type: 'elektro', unplaced: true,
    base: { hp: 78, atk: 90, def: 68, spd: 86 },
    learnset: [[1, 'biss'], [1, 'stromstoss'], [14, 'windstoss'], [22, 'blitzschlag'], [32, 'donnerkeil'], [46, 'gewitter']],
    xpYield: 140, catchRate: 60,
  },
  saegehai: {
    name: 'Sägehai', type: 'wasser', unplaced: true,
    base: { hp: 70, atk: 96, def: 66, spd: 76 },
    learnset: [[1, 'biss'], [1, 'spritzer'], [10, 'wasserstrahl'], [20, 'wuchtschlag'], [30, 'flutwelle'], [44, 'tsunami']],
    xpYield: 110, catchRate: 85,
  },
  sturzaar: {
    name: 'Sturzaar', type: 'flug', unplaced: true,
    base: { hp: 68, atk: 90, def: 56, spd: 98 },
    learnset: [[1, 'kratzer'], [1, 'fluegelschlag'], [11, 'windstoss'], [20, 'biss'], [30, 'sturzflug'], [44, 'orkan']],
    xpYield: 118, catchRate: 75,
  },
};
