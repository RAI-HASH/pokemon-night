// Acht weitere Level-Entwicklungen für bisherige Einzel-Monster. Aussehen: looks-reife.js, Pokédex: dex-reife.js
// "unplaced": nur durch Entwicklung zu bekommen (siehe arten-starter.js).

export const ARTEN_REIFE = {
  wollmantel: {
    name: 'Wollmantel', type: 'normal', unplaced: true, evolvesFrom: { id: 'fluffo', level: 28 },
    base: { hp: 84, atk: 66, def: 62, spd: 68 },
    learnset: [[1, 'wuchtschlag'], [1, 'biss'], [28, 'spritzer'], [36, 'schmetterschlag'], [44, 'bergsturz']],
    xpYield: 120, catchRate: 90,
  },
  gigavolt: {
    name: 'Gigavolt', type: 'elektro', unplaced: true, evolvesFrom: { id: 'ampero', level: 32 },
    base: { hp: 82, atk: 90, def: 74, spd: 78 },
    learnset: [[1, 'blitzschlag'], [1, 'donnerwelle'], [32, 'donnerkeil'], [38, 'wuchtschlag'], [46, 'gewitter']],
    xpYield: 150, catchRate: 70,
  },
  monolith: {
    name: 'Monolith', type: 'gestein', unplaced: true, evolvesFrom: { id: 'brockus', level: 34 },
    base: { hp: 96, atk: 110, def: 122, spd: 28 },
    learnset: [[1, 'felsbrocken'], [1, 'geroellhagel'], [34, 'wuchtschlag'], [40, 'bergsturz'], [48, 'schmetterschlag']],
    xpYield: 165, catchRate: 50,
  },
  wolkenhort: {
    name: 'Himmelhort', type: 'flug', unplaced: true, evolvesFrom: { id: 'wolkina', level: 30 },
    base: { hp: 88, atk: 66, def: 78, spd: 84 },
    learnset: [[1, 'windstoss'], [1, 'fluegelschlag'], [30, 'sturzflug'], [38, 'wuchtschlag'], [46, 'orkan']],
    xpYield: 135, catchRate: 80,
  },
  nebelgeist: {
    name: 'Nebelgeist', type: 'geist', unplaced: true, evolvesFrom: { id: 'nebuli', level: 32 },
    base: { hp: 80, atk: 72, def: 86, spd: 76 },
    learnset: [[1, 'spukball'], [1, 'schlummerlied'], [32, 'schattenhieb'], [38, 'wuchtschlag'], [46, 'fluchwelle']],
    xpYield: 150, catchRate: 60,
  },
  funkelflug: {
    name: 'Glitzerflug', type: 'flug', unplaced: true, evolvesFrom: { id: 'kolibrix', level: 30 },
    base: { hp: 58, atk: 72, def: 52, spd: 120 },
    learnset: [[1, 'windstoss'], [1, 'blattwurf'], [30, 'sturzflug'], [38, 'biss'], [46, 'orkan']],
    xpYield: 135, catchRate: 70,
  },
  nusswaechter: {
    name: 'Waldhüter', type: 'pflanze', unplaced: true, evolvesFrom: { id: 'haselmon', level: 30 },
    base: { hp: 84, atk: 66, def: 92, spd: 48 },
    learnset: [[1, 'rankenhieb'], [1, 'felsbrocken'], [30, 'blattsturm'], [38, 'wuchtschlag'], [46, 'sonnenstrahl']],
    xpYield: 135, catchRate: 70,
  },
  teichregent: {
    name: 'Teichregent', type: 'wasser', unplaced: true, evolvesFrom: { id: 'tuempelo', level: 30 },
    base: { hp: 92, atk: 62, def: 88, spd: 42 },
    learnset: [[1, 'wasserstrahl'], [1, 'giftwolke'], [30, 'flutwelle'], [38, 'rankenhieb'], [46, 'tsunami']],
    xpYield: 135, catchRate: 70,
  },
};
