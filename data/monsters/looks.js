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

import { LOOKS_NEU } from './looks-neu.js';

const LOOKS_START = {
  // ---------- Glimmo: Feuer-Kobold mit Flammenschwanz ----------
  glimmo: {
    colors: { body: '#f08038', belly: '#ffe0a8', accent: '#ffd23c', accent2: '#e84a28', eye: '#2a1a1a' },
    parts: [
      // Flammenschwanz (hinten)
      { r: 'tail', t: 'p', layer: 0, col: 'accent2', pts: [[27, 30], [25, 24], [27, 18], [31, 13], [34, 5], [36, 13], [37, 21], [34, 28], [31, 31]] },
      { r: 'tail', t: 'p', layer: 1, col: 'accent', ring: false, pts: [[30, 29], [29, 24], [31, 19], [34, 14], [35, 20], [34, 26], [32, 29]] },
      // Ohren
      { r: 'ears', t: 'p', layer: 1, col: 'body', pts: [[10, 15], [8, 3], [18, 9]] },
      { r: 'ears', t: 'p', layer: 1, col: 'body', pts: [[30, 15], [32, 3], [22, 9]] },
      { r: 'ears', t: 'p', layer: 2, col: 'accent2', ring: false, pts: [[11, 13], [10, 7], [15, 10]] },
      { r: 'ears', t: 'p', layer: 2, col: 'accent2', ring: false, pts: [[29, 13], [30, 7], [25, 10]] },
      // Füße, Körper, Bauch, Arme
      { r: 'legs', t: 'e', layer: 2, col: 'body', c: [14, 36, 4, 2.4] },
      { r: 'legs', t: 'e', layer: 2, col: 'body', c: [26, 36, 4, 2.4] },
      { r: 'body', t: 'e', layer: 3, col: 'body', c: [20, 28, 10, 9] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', ring: false, show: 'front', c: [20, 30, 6, 6] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [10, 28, 2.6, 4] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [30, 28, 2.6, 4] },
      // Kopf, Gesicht
      { r: 'head', t: 'e', layer: 5, col: 'body', c: [20, 17, 11, 9] },
      { r: 'head', t: 'eyes', layer: 7, kind: 'big', at: [15, 17, 25] },
      { r: 'head', t: 'mouth', layer: 7, kind: 'smile', at: [20, 22] },
      { r: 'head', t: 'e', layer: 6, col: '#ff7a68', ring: false, show: 'front', c: [12, 21, 2, 1.6] },
      { r: 'head', t: 'e', layer: 6, col: '#ff7a68', ring: false, show: 'front', c: [28, 21, 2, 1.6] },
      // Flamme auf dem Kopf
      { r: 'crest', t: 'p', layer: 6, col: 'accent2', pts: [[15, 10], [16, 6], [18, 4], [20, 0], [22, 4], [24, 6], [25, 10]] },
      { r: 'crest', t: 'p', layer: 7, col: 'accent', ring: false, pts: [[17, 10], [18, 7], [20, 4], [22, 7], [23, 10]] },
      // Rückenzeichnung (nur von hinten)
      { r: 'body', t: 'dots', layer: 5, col: 'accent2', show: 'back', pts: [[16, 26, 1.4], [24, 27, 1.4], [20, 31, 1.4]] },
    ],
  },

  // ---------- Tropfi: Wasser-Molch mit Kiemen-Wedeln ----------
  tropfi: {
    colors: { body: '#4a90e2', belly: '#c4e6ff', accent: '#7fd0ff', accent2: '#2a5fb8', eye: '#12203a' },
    parts: [
      // Schwanzflosse (hinten)
      { r: 'tail', t: 'p', layer: 0, col: 'accent', pts: [[27, 31], [33, 28], [38, 21], [38, 31], [39, 37], [33, 36], [27, 35]] },
      { r: 'tail', t: 'p', layer: 1, col: 'accent2', ring: false, pts: [[32, 31], [36, 27], [36, 33], [35, 35], [32, 34]] },
      // Kiemenwedel links und rechts vom Kopf
      { r: 'ears', t: 'p', layer: 1, col: 'accent', pts: [[11, 14], [6, 8], [7, 14], [2, 15], [7, 18], [3, 22], [11, 21]] },
      { r: 'ears', t: 'p', layer: 1, col: 'accent', pts: [[29, 14], [34, 8], [33, 14], [38, 15], [33, 18], [37, 22], [29, 21]] },
      // Füße, Körper, Bauch, Arme
      { r: 'legs', t: 'e', layer: 2, col: 'accent2', c: [14, 37, 4, 2.3] },
      { r: 'legs', t: 'e', layer: 2, col: 'accent2', c: [26, 37, 4, 2.3] },
      { r: 'body', t: 'e', layer: 3, col: 'body', c: [20, 29, 11, 8.5] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', ring: false, show: 'front', c: [20, 31, 7, 5.5] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [9, 30, 2.6, 3.6] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [31, 30, 2.6, 3.6] },
      // Kopf, Gesicht
      { r: 'head', t: 'e', layer: 5, col: 'body', c: [20, 18, 10.5, 8.5] },
      { r: 'head', t: 'eyes', layer: 7, kind: 'big', at: [15, 18, 25] },
      { r: 'head', t: 'mouth', layer: 7, kind: 'smile', at: [20, 23] },
      { r: 'head', t: 'e', layer: 6, col: '#9ae0ff', ring: false, show: 'front', c: [11.5, 22, 2, 1.5] },
      { r: 'head', t: 'e', layer: 6, col: '#9ae0ff', ring: false, show: 'front', c: [28.5, 22, 2, 1.5] },
      // Tropfen auf dem Kopf
      { r: 'crest', t: 'p', layer: 6, col: 'accent', pts: [[15, 9], [17, 5], [20, 0], [23, 5], [25, 9], [20, 11]] },
      { r: 'crest', t: 'dots', layer: 7, col: '#ffffff', pts: [[18.5, 6.5, 1]] },
      // Rückenstreifen (nur von hinten)
      { r: 'body', t: 'p', layer: 5, col: 'accent2', ring: false, show: 'back', pts: [[18, 24], [22, 24], [23, 35], [17, 35]] },
    ],
  },

  // ---------- Laubi: Pflanzen-Knospe mit Blättern ----------
  laubi: {
    colors: { body: '#5cc05a', belly: '#d6f5b0', accent: '#2f9e44', accent2: '#8be35a', eye: '#1a2a14' },
    parts: [
      // Ranken-Schwanz (hinten)
      { r: 'tail', t: 'p', layer: 0, col: 'accent', pts: [[26, 33], [32, 31], [36, 27], [35, 22], [32, 24], [33, 28], [26, 30]] },
      { r: 'tail', t: 'e', layer: 1, col: 'accent2', c: [34.5, 22, 2.2, 2.4] },
      // Blätter oben
      { r: 'crest', t: 'p', layer: 1, col: 'accent2', pts: [[20, 10], [12, 7], [7, 1], [16, 2], [20, 6]] },
      { r: 'crest', t: 'p', layer: 1, col: 'accent2', pts: [[20, 10], [28, 7], [33, 1], [24, 2], [20, 6]] },
      { r: 'crest', t: 'p', layer: 2, col: 'accent', ring: false, pts: [[19, 9], [13, 6], [10, 3], [15, 4], [19, 7]] },
      // Ohren
      { r: 'ears', t: 'e', layer: 2, col: 'accent', c: [10, 14, 3.2, 3.8] },
      { r: 'ears', t: 'e', layer: 2, col: 'accent', c: [30, 14, 3.2, 3.8] },
      // Füße, Körper, Bauch, Arme
      { r: 'legs', t: 'e', layer: 2, col: 'accent', c: [14, 37, 4, 2.3] },
      { r: 'legs', t: 'e', layer: 2, col: 'accent', c: [26, 37, 4, 2.3] },
      { r: 'body', t: 'e', layer: 3, col: 'body', c: [20, 30, 9.5, 7.5] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', ring: false, show: 'front', c: [20, 32, 5.5, 4.5] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [10, 31, 2.4, 3.4] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [30, 31, 2.4, 3.4] },
      { r: 'body', t: 'dots', layer: 4, col: 'accent', pts: [[14, 28, 1.3], [26, 29, 1.3], [24, 35, 1.1]] },
      // Kopf, Gesicht
      { r: 'head', t: 'e', layer: 5, col: 'body', c: [20, 19, 10, 9] },
      { r: 'head', t: 'eyes', layer: 7, kind: 'sleepy', at: [15, 20, 25] },
      { r: 'head', t: 'mouth', layer: 7, kind: 'smile', at: [20, 24] },
      { r: 'head', t: 'e', layer: 6, col: '#ff9a9a', ring: false, show: 'front', c: [11.5, 23, 2, 1.5] },
      { r: 'head', t: 'e', layer: 6, col: '#ff9a9a', ring: false, show: 'front', c: [28.5, 23, 2, 1.5] },
      // Knospe oben
      { r: 'crest', t: 'e', layer: 6, col: 'accent', c: [20, 7, 2.2, 3.4] },
      { r: 'crest', t: 'e', layer: 7, col: 'accent2', ring: false, c: [19.4, 6, 1, 1.6] },
    ],
  },

  // ---------- Fluffo: Plüsch-Hase mit schiefem Ohr ----------
  fluffo: {
    colors: { body: '#c9a37a', belly: '#f6e8d0', accent: '#a67c52', accent2: '#f0a0a8', eye: '#2a1a14' },
    parts: [
      // Puschel-Schwanz (hinten)
      { r: 'tail', t: 'e', layer: 0, col: 'belly', c: [32, 33, 4.5, 4.5] },
      // Ohren: links aufrecht, rechts geknickt
      { r: 'ears', t: 'e', layer: 1, col: 'body', c: [14, 6, 3.4, 8] },
      { r: 'ears', t: 'e', layer: 2, col: 'accent2', ring: false, c: [14, 7, 1.7, 5.5] },
      { r: 'ears', t: 'p', layer: 1, col: 'body', pts: [[23, 13], [27, 5], [33, 3], [36, 8], [31, 10], [29, 17]] },
      { r: 'ears', t: 'p', layer: 2, col: 'accent2', ring: false, pts: [[26, 11], [29, 6], [33, 5], [34, 7], [29, 10]] },
      // Füße, Körper, Fell-Büschel, Bauch, Arme
      { r: 'legs', t: 'e', layer: 2, col: 'accent', c: [14, 37, 4, 2.3] },
      { r: 'legs', t: 'e', layer: 2, col: 'accent', c: [26, 37, 4, 2.3] },
      { r: 'body', t: 'e', layer: 3, col: 'body', c: [20, 30, 11, 8.5] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', c: [11, 35, 3.2, 2.6] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', c: [29, 35, 3.2, 2.6] },
      { r: 'body', t: 'e', layer: 4, col: 'belly', ring: false, show: 'front', c: [20, 31, 6.5, 6] },
      { r: 'body', t: 'p', layer: 4, col: 'belly', show: 'front', pts: [[15, 25], [17, 29], [19, 25], [21, 29], [23, 25], [25, 29], [26, 24]] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [9.5, 31, 2.6, 3.6] },
      { r: 'body', t: 'e', layer: 4, col: 'body', c: [30.5, 31, 2.6, 3.6] },
      // Kopf, Wangenfell, Augenfleck, Gesicht
      { r: 'head', t: 'e', layer: 5, col: 'body', c: [20, 19, 10, 8.5] },
      { r: 'head', t: 'e', layer: 5, col: 'belly', c: [10, 23, 2.8, 2.6] },
      { r: 'head', t: 'e', layer: 5, col: 'belly', c: [30, 23, 2.8, 2.6] },
      { r: 'head', t: 'e', layer: 6, col: 'accent', ring: false, show: 'front', c: [15.5, 19, 4.2, 4.2] },
      { r: 'head', t: 'eyes', layer: 7, kind: 'big', at: [15.5, 19, 24.5] },
      { r: 'head', t: 'dots', layer: 7, col: 'accent2', show: 'front', pts: [[20, 22.2, 1.3]] },
      { r: 'head', t: 'mouth', layer: 7, kind: 'smile', at: [20, 24.5] },
    ],
  },
};

// Alle Looks zusammen: Start-Monster + neue Monster.
export const LOOKS = { ...LOOKS_START, ...LOOKS_NEU };
