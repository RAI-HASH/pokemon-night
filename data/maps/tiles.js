// Welche Zeichen in einer Karte welches Feld ("Tile") bedeuten.
// solid: true = man kann nicht drüberlaufen.  encounter: true = hier tauchen wilde Monster auf.
//
// Draußen
//   .  Gras            ,  Weg             #  Baum (Rand)       ~  Wasser        -  Sand
//   f  Blumen          G  hohes Gras      S  Schild            P  Podest (Start-Monster)
// Häuser (4 Felder breit: oberste Dachreihe, untere Dachreihe, Wand mit Tür)
//   R / r / M   grünes Dach (Pflegehaus): oben / unten / unten mit Mond-Zeichen
//   B / b / C   blaues Dach (Laden):     oben / unten / unten mit Münz-Zeichen
//   Y / y       gelbes Dach (Wohnhaus):  oben / unten
//   N / n / O   violettes Dach (Arena):  oben / unten / unten mit Blatt-Zeichen
//   H  Wand mit Fenster      D  Tür (begehbar, führt in den Innenraum)
// Innenräume
//   _  Boden     w  Innenwand    K  Theke     Z  Heilgerät    Q  Computer
//   E  Regal     p  Pflanze      X  Fußmatte am Ausgang (begehbar)
// Wald und Höhle
//   "  Waldboden     t  Kiefer      ^  Felswand     :  Höhlenboden (hier sind Monster)
//   *  Kristall      A  Höhleneingang / -ausgang (begehbar)      V  Fusions-Altar
// Sperren (nur mit der passenden Fähigkeit begehbar, siehe data/world/abilities.js)
//   u  Busch (Sichel)    o  Felsbrocken (Kraftring)    l  Felswand (Kletterhaken)
//   W  Wasserweg (Floß)  L  Lava (Aschenschuhe)
// Sonstiges
//   T  Fundstück am Boden (Ball): verschwindet nach dem Aufheben

export const TILE_INFO = {
  '.': { name: 'grass', solid: false },
  ',': { name: 'path', solid: false },
  '#': { name: 'tree', solid: true },
  '~': { name: 'water', solid: true },
  '-': { name: 'sand', solid: false },
  f: { name: 'flower', solid: false },
  G: { name: 'tallgrass', solid: false, encounter: true },
  S: { name: 'sign', solid: true },
  P: { name: 'pedestal', solid: true },

  R: { name: 'roofGreen', solid: true },
  r: { name: 'eaveGreen', solid: true },
  M: { name: 'eaveGreenMoon', solid: true },
  B: { name: 'roofBlue', solid: true },
  b: { name: 'eaveBlue', solid: true },
  C: { name: 'eaveBlueCoin', solid: true },
  Y: { name: 'roofYellow', solid: true },
  y: { name: 'eaveYellow', solid: true },
  N: { name: 'roofPurple', solid: true },
  n: { name: 'eavePurple', solid: true },
  O: { name: 'eavePurpleBadge', solid: true },
  H: { name: 'wall', solid: true },
  D: { name: 'door', solid: false },

  _: { name: 'floor', solid: false },
  w: { name: 'innerWall', solid: true },
  K: { name: 'counter', solid: true },
  Z: { name: 'healer', solid: true },
  Q: { name: 'computer', solid: true },
  E: { name: 'shelf', solid: true },
  p: { name: 'plant', solid: true },
  X: { name: 'mat', solid: false },

  '"': { name: 'forestFloor', solid: false },
  t: { name: 'pine', solid: true },
  '^': { name: 'rock', solid: true },
  ':': { name: 'caveFloor', solid: false, encounter: true },
  '*': { name: 'crystal', solid: true },
  A: { name: 'caveDoor', solid: false },
  V: { name: 'altar', solid: true },

  u: { name: 'bush', solid: true, requires: 'sichel' },
  o: { name: 'boulder', solid: true, requires: 'kraftring' },
  l: { name: 'cliff', solid: true, requires: 'kletterhaken' },
  W: { name: 'rapids', solid: true, requires: 'floss' },
  L: { name: 'lava', solid: true, requires: 'aschenschuhe' },
  d: { name: 'deepwater', solid: true, requires: 'taucherglocke' },
  T: { name: 'itemBall', solid: true },

  // Gelände der späten Gebiete
  '=': { name: 'planks', solid: false },                       // Holzsteg (Nebelmoor)
  m: { name: 'moor', solid: false, encounter: true },          // Moorboden: wilde Monster
  i: { name: 'snow', solid: false },                           // festgetretener Schnee (Wege, Frostzinne)
  e: { name: 'deepSnow', solid: false, encounter: true },      // Tiefschnee: wilde Monster
  a: { name: 'ash', solid: false, encounter: true },           // Asche (Aschendorf, Nachtgipfel)
  k: { name: 'ruinFloor', solid: false },                      // Ruinenboden (Aeternum)
  q: { name: 'ruinPillar', solid: true },                      // Ruinensäule
  h: { name: 'hotspring', solid: true },                       // heiße Quelle
};
