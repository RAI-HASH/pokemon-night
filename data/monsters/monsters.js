// Alle Monster-Arten. Neue Monster kommen einfach hier unten dazu.
//
// base:      Grundwerte (KP = Lebenspunkte, atk = Angriff, def = Verteidigung, spd = Tempo)
// learnset:  Attacken, die das Monster lernt: [Level, Attacken-ID]. Bis zu 4 Attacken sind aktiv.
// xpYield:   wie viel Erfahrung man fürs Besiegen bekommt (mal Level / 7)
// catchRate: wie leicht es sich fangen lässt (0-255, höher = leichter)
// Das Aussehen steht in data/monsters/looks.js (gleiche Art-ID).

export const MONSTERS = {
  glimmo: {
    name: 'Glimmo', type: 'feuer',
    base: { hp: 44, atk: 52, def: 43, spd: 65 },
    learnset: [[1, 'rempler'], [1, 'funken'], [7, 'kratzer'], [12, 'glutball'], [18, 'biss'], [26, 'flammenwurf'], [34, 'wuchtschlag'], [44, 'infernostoss']],
    xpYield: 62, catchRate: 150,
  },
  tropfi: {
    name: 'Tropfi', type: 'wasser',
    base: { hp: 50, atk: 48, def: 55, spd: 43 },
    learnset: [[1, 'rempler'], [1, 'spritzer'], [7, 'kratzer'], [12, 'wasserstrahl'], [18, 'biss'], [26, 'flutwelle'], [34, 'wuchtschlag'], [44, 'tsunami']],
    xpYield: 62, catchRate: 150,
  },
  laubi: {
    name: 'Laubi', type: 'pflanze',
    base: { hp: 52, atk: 49, def: 52, spd: 45 },
    learnset: [[1, 'rempler'], [1, 'blattwurf'], [7, 'kratzer'], [12, 'rankenhieb'], [18, 'biss'], [26, 'blattsturm'], [34, 'wuchtschlag'], [44, 'sonnenstrahl']],
    xpYield: 62, catchRate: 150,
  },
  fluffo: {
    name: 'Fluffo', type: 'normal',
    base: { hp: 55, atk: 45, def: 40, spd: 50 },
    learnset: [[1, 'rempler'], [1, 'kratzer'], [9, 'biss'], [15, 'funken'], [20, 'wuchtschlag'], [28, 'spritzer'], [36, 'schmetterschlag']],
    xpYield: 50, catchRate: 220,
  },
  zappel: {
    name: 'Zappel', type: 'elektro',
    base: { hp: 40, atk: 50, def: 35, spd: 80 },
    learnset: [[1, 'rempler'], [1, 'stromstoss'], [8, 'kratzer'], [13, 'blitzschlag'], [19, 'biss'], [27, 'donnerkeil'], [35, 'wuchtschlag'], [45, 'gewitter']],
    xpYield: 60, catchRate: 190,
  },
  ampero: {
    name: 'Ampero', type: 'elektro',
    base: { hp: 55, atk: 55, def: 50, spd: 50 },
    learnset: [[1, 'rempler'], [1, 'stromstoss'], [8, 'kratzer'], [13, 'blitzschlag'], [19, 'biss'], [27, 'donnerkeil'], [35, 'wuchtschlag'], [45, 'gewitter']],
    xpYield: 70, catchRate: 120,
  },
  kiesel: {
    name: 'Kiesel', type: 'gestein',
    base: { hp: 50, atk: 55, def: 75, spd: 25 },
    learnset: [[1, 'rempler'], [1, 'steinwurf'], [8, 'kratzer'], [13, 'felsbrocken'], [19, 'biss'], [27, 'geroellhagel'], [35, 'wuchtschlag'], [45, 'bergsturz']],
    xpYield: 65, catchRate: 150,
  },
  brockus: {
    name: 'Brockus', type: 'gestein',
    base: { hp: 70, atk: 80, def: 90, spd: 20 },
    learnset: [[1, 'rempler'], [1, 'steinwurf'], [8, 'kratzer'], [13, 'felsbrocken'], [19, 'biss'], [27, 'geroellhagel'], [35, 'wuchtschlag'], [45, 'bergsturz']],
    xpYield: 95, catchRate: 70,
  },
  pieps: {
    name: 'Pieps', type: 'flug',
    base: { hp: 40, atk: 45, def: 35, spd: 75 },
    learnset: [[1, 'rempler'], [1, 'fluegelschlag'], [8, 'kratzer'], [13, 'windstoss'], [19, 'biss'], [27, 'sturzflug'], [35, 'wuchtschlag'], [45, 'orkan']],
    xpYield: 50, catchRate: 220,
  },
  wolkina: {
    name: 'Wolkina', type: 'flug',
    base: { hp: 60, atk: 45, def: 55, spd: 60 },
    learnset: [[1, 'rempler'], [1, 'fluegelschlag'], [8, 'kratzer'], [13, 'windstoss'], [19, 'biss'], [27, 'sturzflug'], [35, 'wuchtschlag'], [45, 'orkan']],
    xpYield: 68, catchRate: 150,
  },
  schemi: {
    name: 'Schemi', type: 'geist',
    base: { hp: 45, atk: 60, def: 45, spd: 65 },
    learnset: [[1, 'rempler'], [1, 'schreck'], [8, 'kratzer'], [13, 'spukball'], [19, 'biss'], [27, 'schattenhieb'], [35, 'wuchtschlag'], [45, 'fluchwelle']],
    xpYield: 68, catchRate: 120,
  },
  nebuli: {
    name: 'Nebuli', type: 'geist',
    base: { hp: 55, atk: 50, def: 60, spd: 55 },
    learnset: [[1, 'rempler'], [1, 'schreck'], [8, 'kratzer'], [13, 'spukball'], [19, 'biss'], [27, 'schattenhieb'], [35, 'wuchtschlag'], [45, 'fluchwelle']],
    xpYield: 75, catchRate: 100,
  },
  moosling: {
    name: 'Moosling', type: 'pflanze',
    base: { hp: 60, atk: 45, def: 60, spd: 35 },
    learnset: [[1, 'rempler'], [1, 'blattwurf'], [8, 'kratzer'], [13, 'rankenhieb'], [19, 'biss'], [27, 'blattsturm'], [35, 'wuchtschlag'], [45, 'sonnenstrahl']],
    xpYield: 60, catchRate: 190,
  },
  quallo: {
    name: 'Quallo', type: 'wasser',
    base: { hp: 55, atk: 50, def: 50, spd: 60 },
    learnset: [[1, 'rempler'], [1, 'spritzer'], [8, 'kratzer'], [13, 'wasserstrahl'], [19, 'biss'], [27, 'flutwelle'], [35, 'wuchtschlag'], [45, 'tsunami']],
    xpYield: 64, catchRate: 160,
  },
};

// Diese drei darf man am Anfang wählen.
export const STARTERS = ['glimmo', 'tropfi', 'laubi'];
