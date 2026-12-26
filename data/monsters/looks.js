// Aussehen der Monster: jedes Monster besteht aus Teilen (Ellipsen, Vielecke, Augen ...) auf einem
// Raster von 40 x 40 Pixeln. Die Zeichen-Logik steht in src/monsters/sprite.js, hier stehen nur Daten.
//
// Weil ein Monster nur eine Liste von Teilen ist, kann die Fusion später Teile von zwei Eltern
// mischen (Kopf von A, Körper von B, Schwanz von A ...) und so ein neues, einzigartiges Aussehen bauen.
//
// Teil-Arten:
//   { t: 'e', c: [x, y, rx, ry], col, layer, ring, show }   Ellipse (Mitte x/y, Radien)
//   { t: 'p', pts: [[x, y], ...], col, layer, ring, show }  Vieleck
//   { t: 'eyes', at: [linkesX, y, rechtesX], kind: 'big' | 'sleepy' | 'sharp' }
//   { t: 'mouth', at: [x, y], kind: 'smile' | 'open' }
//   { t: 'dots', pts: [[x, y, r], ...], col, layer }          Flecken
// col: 'body' | 'belly' | 'accent' | 'accent2' (aus dem Farben-Block) oder eine Farbe wie '#ff0000'
// r (Rolle): 'head' | 'body' | 'legs' | 'tail' | 'ears' | 'crest'. Die Fusion tauscht ganze Rollen aus.
// layer: kleiner = weiter hinten (Standard 3)   ring: dunkler Umriss (Standard an)
// show: 'both' (Standard) | 'front' | 'back'  (nur von vorn / nur von hinten sichtbar)
// Das Licht kommt von oben links, die Schattierung macht der Code automatisch.
// Die Bausteine (E, P, T ...) stehen in kit.js; die 14 ersten Monster in looks-start.js.

import { LOOKS_START } from './looks-start.js';
import { LOOKS_TIERE } from './looks-tiere.js';

export const LOOKS = { ...LOOKS_START, ...LOOKS_TIERE };
