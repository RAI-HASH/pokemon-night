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
};

// Diese drei darf man am Anfang wählen.
export const STARTERS = ['glimmo', 'tropfi', 'laubi'];
