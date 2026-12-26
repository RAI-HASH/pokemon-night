// Die sechs Stein-Entwicklungen: Sie entwickeln sich nicht durch Level, sondern mit einem Stein (Gegenstand 'stone').
// evolvesFrom: { id, stone } = aus welchem Monster und mit welchem Stein (src/monsters/evolution.js: stoneTarget).
// "unplaced" = nirgends in der Wildbahn: Man bekommt sie nur durch den Stein. Aussehen: looks-stein.js, Pokédex: dex-stein.js

export const ARTEN_STEIN = {
  zapparo: {
    name: 'Zapparo', type: 'elektro', unplaced: true, evolvesFrom: { id: 'zappel', stone: 'blitzstein' },
    base: { hp: 62, atk: 86, def: 56, spd: 112 },
    learnset: [[1, 'stromstoss'], [1, 'blitzschlag'], [1, 'donnerwelle'], [27, 'donnerkeil'], [35, 'wuchtschlag'], [45, 'gewitter']],
    xpYield: 150, catchRate: 60,
  },
  quallkron: {
    name: 'Kronqual', type: 'wasser', unplaced: true, evolvesFrom: { id: 'quallo', stone: 'flutstein' },
    base: { hp: 88, atk: 76, def: 84, spd: 78 },
    learnset: [[1, 'spritzer'], [1, 'wasserstrahl'], [1, 'flutwelle'], [35, 'wuchtschlag'], [45, 'tsunami']],
    xpYield: 150, catchRate: 60,
  },
  moosbaron: {
    name: 'Moosbaron', type: 'pflanze', unplaced: true, evolvesFrom: { id: 'moosling', stone: 'blattstein' },
    base: { hp: 92, atk: 70, def: 94, spd: 50 },
    learnset: [[1, 'blattwurf'], [1, 'rankenhieb'], [1, 'giftwolke'], [27, 'blattsturm'], [35, 'wuchtschlag'], [45, 'sonnenstrahl']],
    xpYield: 150, catchRate: 60,
  },
  kieselkoloss: {
    name: 'Felsgigant', type: 'gestein', unplaced: true, evolvesFrom: { id: 'kiesel', stone: 'erdstein' },
    base: { hp: 80, atk: 90, def: 116, spd: 34 },
    learnset: [[1, 'steinwurf'], [1, 'felsbrocken'], [1, 'erholung'], [27, 'geroellhagel'], [35, 'wuchtschlag'], [45, 'bergsturz']],
    xpYield: 155, catchRate: 55,
  },
  schemenfuerst: {
    name: 'Spukfürst', type: 'geist', unplaced: true, evolvesFrom: { id: 'schemi', stone: 'mondstein' },
    base: { hp: 70, atk: 92, def: 70, spd: 98 },
    learnset: [[1, 'schreck'], [1, 'spukball'], [1, 'schlummerlied'], [27, 'schattenhieb'], [35, 'wuchtschlag'], [45, 'fluchwelle']],
    xpYield: 150, catchRate: 55,
  },
  windpieper: {
    name: 'Windpieper', type: 'flug', unplaced: true, evolvesFrom: { id: 'pieps', stone: 'windstein' },
    base: { hp: 66, atk: 82, def: 56, spd: 108 },
    learnset: [[1, 'fluegelschlag'], [1, 'windstoss'], [27, 'sturzflug'], [35, 'wuchtschlag'], [45, 'orkan']],
    xpYield: 150, catchRate: 60,
  },
};
