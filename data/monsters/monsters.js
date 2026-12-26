// Alle Monster-Arten. Neue Monster kommen einfach hier unten dazu.
//
// base:      Grundwerte (KP = Lebenspunkte, atk = Angriff, def = Verteidigung, spd = Tempo)
// moves:     Attacken (später: Lernliste nach Level)
// xpYield:   wie viel Erfahrung man fürs Besiegen bekommt (mal Level / 7)
// catchRate: wie leicht es sich fangen lässt (0-255, höher = leichter)
// look:      Farben für die Platzhalter-Grafik (später echte Pixel-Sprites)

export const MONSTERS = {
  glimmo: {
    name: 'Glimmo', type: 'feuer',
    base: { hp: 44, atk: 52, def: 43, spd: 65 },
    moves: ['rempler', 'funken'],
    xpYield: 62, catchRate: 150,
    look: { body: '#f0803c', belly: '#ffd9a0', accent: '#ffd23c', feature: 'flame' },
  },
  tropfi: {
    name: 'Tropfi', type: 'wasser',
    base: { hp: 50, atk: 48, def: 55, spd: 43 },
    moves: ['rempler', 'spritzer'],
    xpYield: 62, catchRate: 150,
    look: { body: '#4a90e2', belly: '#bfe3ff', accent: '#7fc8ff', feature: 'fin' },
  },
  laubi: {
    name: 'Laubi', type: 'pflanze',
    base: { hp: 52, atk: 49, def: 52, spd: 45 },
    moves: ['rempler', 'blattwurf'],
    xpYield: 62, catchRate: 150,
    look: { body: '#5cc05a', belly: '#d6f5b0', accent: '#2f9e44', feature: 'leaf' },
  },
  fluffo: {
    name: 'Fluffo', type: 'normal',
    base: { hp: 55, atk: 45, def: 40, spd: 50 },
    moves: ['rempler', 'kratzer'],
    xpYield: 50, catchRate: 220,
    look: { body: '#c9a37a', belly: '#f3e2c8', accent: '#a67c52', feature: 'ears' },
  },
};

// Diese drei darf man am Anfang wählen.
export const STARTERS = ['glimmo', 'tropfi', 'laubi'];
