// Welche Zeichen in einer Karte welches Feld ("Tile") bedeuten.
// solid: true = man kann nicht drüberlaufen.

export const TILE_INFO = {
  '.': { name: 'grass', solid: false },
  ',': { name: 'path', solid: false },
  '#': { name: 'tree', solid: true },
  '~': { name: 'water', solid: true },
  f: { name: 'flower', solid: false },
  R: { name: 'roof', solid: true },
  H: { name: 'wall', solid: true },
  D: { name: 'door', solid: true },
  S: { name: 'sign', solid: true },
  G: { name: 'tallgrass', solid: false, encounter: true },   // hohes Gras: hier tauchen wilde Monster auf
  P: { name: 'pedestal', solid: true },                      // Podest mit Start-Monster
};
