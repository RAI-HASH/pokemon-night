// Alle Monster-Arten. Neue Monster kommen einfach hier unten dazu.
//
// base:      Grundwerte (KP = Lebenspunkte, atk = Angriff, def = Verteidigung, spd = Tempo)
// moves:     Attacken (später: Lernliste nach Level)
// xpYield:   wie viel Erfahrung man fürs Besiegen bekommt (mal Level / 7)
// catchRate: wie leicht es sich fangen lässt (0-255, höher = leichter)
// Das Aussehen steht in data/monsters/looks.js (gleiche Art-ID).

export const MONSTERS = {
  glimmo: {
    name: 'Glimmo', type: 'feuer',
    base: { hp: 44, atk: 52, def: 43, spd: 65 },
    moves: ['rempler', 'funken'],
    xpYield: 62, catchRate: 150,
  },
  tropfi: {
    name: 'Tropfi', type: 'wasser',
    base: { hp: 50, atk: 48, def: 55, spd: 43 },
    moves: ['rempler', 'spritzer'],
    xpYield: 62, catchRate: 150,
  },
  laubi: {
    name: 'Laubi', type: 'pflanze',
    base: { hp: 52, atk: 49, def: 52, spd: 45 },
    moves: ['rempler', 'blattwurf'],
    xpYield: 62, catchRate: 150,
  },
  fluffo: {
    name: 'Fluffo', type: 'normal',
    base: { hp: 55, atk: 45, def: 40, spd: 50 },
    moves: ['rempler', 'kratzer'],
    xpYield: 50, catchRate: 220,
  },
};

// Diese drei darf man am Anfang wählen.
export const STARTERS = ['glimmo', 'tropfi', 'laubi'];
