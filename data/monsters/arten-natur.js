// Zwölf einzeln entworfene Monster. Pokédex-Texte und der Grund für das Design: data/monsters/dex.js
// Format: siehe monsters.js. "unplaced" = noch in keiner Karte als wildes Monster eingetragen.

export const ARTEN_NATUR = {
  haselmon: {
    name: 'Haselmon', type: 'pflanze', unplaced: true,
    base: { hp: 56, atk: 44, def: 62, spd: 33 },
    learnset: [[1, 'rempler'], [1, 'blattwurf'], [6, 'steinwurf'], [12, 'rankenhieb'], [18, 'biss'], [26, 'felsbrocken'], [34, 'blattsturm'], [44, 'sonnenstrahl']],
    xpYield: 58, catchRate: 190,
  },
  funkwurm: {
    name: 'Funkwurm', type: 'elektro', unplaced: true,
    base: { hp: 50, atk: 42, def: 40, spd: 58 },
    learnset: [[1, 'rempler'], [1, 'stromstoss'], [7, 'schreck'], [12, 'blitzschlag'], [19, 'kratzer'], [27, 'spukball'], [35, 'donnerkeil'], [45, 'gewitter']],
    xpYield: 58, catchRate: 200,
  },
  tuempelo: {
    name: 'Tümpelo', type: 'wasser', unplaced: true,
    base: { hp: 62, atk: 40, def: 58, spd: 28 },
    learnset: [[1, 'rempler'], [1, 'spritzer'], [7, 'blattwurf'], [12, 'wasserstrahl'], [18, 'biss'], [26, 'flutwelle'], [34, 'rankenhieb'], [44, 'tsunami']],
    xpYield: 58, catchRate: 190,
  },
  klippkrab: {
    name: 'Klippkrab', type: 'gestein', unplaced: true,
    base: { hp: 48, atk: 62, def: 64, spd: 30 },
    learnset: [[1, 'rempler'], [1, 'steinwurf'], [7, 'kratzer'], [12, 'spritzer'], [19, 'felsbrocken'], [27, 'wuchtschlag'], [35, 'geroellhagel'], [45, 'bergsturz']],
    xpYield: 62, catchRate: 160,
  },
  kolibrix: {
    name: 'Kolibrix', type: 'flug', unplaced: true,
    base: { hp: 38, atk: 48, def: 34, spd: 82 },
    learnset: [[1, 'rempler'], [1, 'fluegelschlag'], [7, 'blattwurf'], [13, 'windstoss'], [19, 'kratzer'], [27, 'sturzflug'], [35, 'biss'], [45, 'orkan']],
    xpYield: 60, catchRate: 170,
  },
  laternix: {
    name: 'Laternix', type: 'geist', unplaced: true,
    base: { hp: 46, atk: 54, def: 44, spd: 46 },
    learnset: [[1, 'rempler'], [1, 'schreck'], [7, 'funken'], [13, 'spukball'], [19, 'glutball'], [27, 'schattenhieb'], [35, 'flammenwurf'], [45, 'fluchwelle']],
    xpYield: 62, catchRate: 160,
  },
  zunderfux: {
    name: 'Zunderfux', type: 'feuer', unplaced: true,
    base: { hp: 42, atk: 56, def: 38, spd: 68 },
    learnset: [[1, 'kratzer'], [1, 'funken'], [7, 'biss'], [13, 'glutball'], [19, 'schreck'], [27, 'flammenwurf'], [35, 'wuchtschlag'], [45, 'infernostoss']],
    xpYield: 62, catchRate: 150,
  },
  distax: {
    name: 'Distax', type: 'pflanze', unplaced: true,
    base: { hp: 48, atk: 58, def: 50, spd: 44 },
    learnset: [[1, 'rempler'], [1, 'blattwurf'], [7, 'kratzer'], [12, 'rankenhieb'], [19, 'schreck'], [27, 'blattsturm'], [35, 'biss'], [45, 'sonnenstrahl']],
    xpYield: 60, catchRate: 170,
  },
  mondmotte: {
    name: 'Mondmotte', type: 'flug', unplaced: true,
    base: { hp: 44, atk: 40, def: 42, spd: 62 },
    learnset: [[1, 'rempler'], [1, 'fluegelschlag'], [7, 'schreck'], [13, 'windstoss'], [19, 'spukball'], [27, 'sturzflug'], [35, 'schattenhieb'], [45, 'orkan']],
    xpYield: 60, catchRate: 180,
  },
  spuligel: {
    name: 'Spuligel', type: 'elektro', unplaced: true,
    base: { hp: 50, atk: 52, def: 56, spd: 40 },
    learnset: [[1, 'rempler'], [1, 'stromstoss'], [7, 'kratzer'], [12, 'blitzschlag'], [19, 'steinwurf'], [27, 'donnerkeil'], [35, 'wuchtschlag'], [45, 'gewitter']],
    xpYield: 60, catchRate: 170,
  },
  hortino: {
    name: 'Hortino', type: 'normal', unplaced: true,
    base: { hp: 64, atk: 46, def: 50, spd: 34 },
    learnset: [[1, 'rempler'], [1, 'kratzer'], [6, 'steinwurf'], [12, 'biss'], [18, 'blattwurf'], [26, 'wuchtschlag'], [34, 'felsbrocken'], [44, 'schmetterschlag']],
    xpYield: 54, catchRate: 220,
  },
  zapfstein: {
    name: 'Zapfstein', type: 'gestein', unplaced: true,
    base: { hp: 58, atk: 46, def: 68, spd: 22 },
    learnset: [[1, 'rempler'], [1, 'steinwurf'], [7, 'spritzer'], [13, 'felsbrocken'], [19, 'schreck'], [27, 'wasserstrahl'], [35, 'geroellhagel'], [45, 'bergsturz']],
    xpYield: 62, catchRate: 160,
  },
};
