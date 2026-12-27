// Land zum Dazukaufen im Heimatdorf: drei Gegenden rechts und unten an der Grundkarte (src/dorf/dorf.js setzt sie zusammen).
// Nicht gekauft: dichter Wald. Ein Schild an der Grenze sagt, was das Land kostet.
// Zeichen wie in data/maps/tiles.js; neu: ȫ Holzstamm, Ⱥ Muschel, ȼ Kristallfels, ɋ Palme.

/** Waldstück: rechts neben dem Dorf (Spalten 30–43, Zeilen 0–23). */
export const WALD = [
  '##############',
  'tttt#t..tt#tt#',
  't.ȫ..t.ȫ...tt#',
  '..........ȫ.t#',
  't.ȫ....f.....#',
  '.....ȫ.....ȫ.#',
  't............#',
  '..f.........t#',
  '.............#',
  '.............#',
  '.............#',
  '.............#',
  '.............#',
  '.....f.......#',
  't............#',
  '.............#',
  '..ȫ......ȫ...#',
  't.....t......#',
  '.ȫ..t....ȫ..t#',
  '.......ȫ.....#',
  't.ȫ.t..t..ȫ.t#',
  'tt...t...tttt#',
  'tt...t...tttt#',
  '##############',
];

/** Strand: unter dem Dorf (Spalten 0–29, Zeilen 24–33). */
export const STRAND = [
  '#............................#',
  '#..f.......ɋ.........f....ɋ..#',
  '#-ɋ--------------------------#',
  '#--Ⱥ-----Ⱥ------ɋ---Ⱥ-----Ⱥ--#',
  '#------Ⱥ------Ⱥ-------Ⱥ------#',
  '#-Ⱥ-------------Ⱥ--------Ⱥ---#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '##############################',
];

/** Bergwiese: unten rechts (Spalten 30–43, Zeilen 24–33). */
export const BERG = [
  '^^....f.....^#',
  '^..ȼ.....ȼ..^#',
  '....f..^^....#',
  '.ȼ....^^ȼ..f.#',
  '.......^.....#',
  '..f.ȼ......ȼ.#',
  '^.....f..^...#',
  '^^.ȼ...ȼ..^^^#',
  '^^^^...^^^^^^#',
  '##############',
];

/**
 * Was man kaufen kann. stufe: ab welcher Dorfstufe; braucht: eines dieser Länder muss man schon haben (der Weg führt hindurch).
 * schild: wo das Schild steht, solange es nicht gekauft ist (ueber: nur wenn dieses Nachbarland schon gekauft ist).
 * tor: Felder der Grenze, die nach dem Kauf frei werden (drittes Feld: nur wenn dieses Nachbarland gekauft ist).
 */
export const LAND = {
  wald: { name: 'Waldstück', preis: 800, stufe: 2, text: 'Bäume geben Holz, auf der großen Lichtung ist viel Platz zum Bauen.', schild: [{ x: 29, y: 11 }], tor: [[29, 10], [29, 11], [29, 12]] },
  strand: { name: 'Strand', preis: 1500, stufe: 3, text: 'Sand, Palmen, das Meer und Muscheln zum Sammeln.', schild: [{ x: 13, y: 23 }], tor: [[12, 23], [13, 23], [14, 23]] },
  berg: {
    name: 'Bergwiese', preis: 2500, stufe: 4, braucht: ['wald', 'strand'], text: 'Eine Wiese zwischen Felsen. Im Stein stecken Kristalle.',
    schild: [{ x: 37, y: 23, ueber: 'wald' }, { x: 29, y: 28, ueber: 'strand' }],
    tor: [[36, 23, 'wald'], [37, 23, 'wald'], [38, 23, 'wald'], [29, 27, 'strand'], [29, 28, 'strand'], [29, 29, 'strand']],
  },
};

/** Rohstoffe zum Abbauen: abgebaut wird das Feld zu "leer" und wächst nach "nach" Minuten nach. viel: Chance auf 2 Stück. */
export const ROHSTOFFE = {
  'ê': { item: 'erz', leer: 'ë', nach: 3, viel: 0.35, ton: 'treffer' },
  'ȫ': { item: 'holz', leer: 'ȭ', nach: 4, viel: 0.4, ton: 'schlag' },
  'Ⱥ': { item: 'muschel', leer: 'Ȼ', nach: 6, viel: 0.2, ton: 'fund' },
  'ȼ': { item: 'kristall', leer: 'Ƚ', nach: 10, viel: 0.15, ton: 'treffer' },
};
