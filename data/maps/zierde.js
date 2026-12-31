// Zierde je Volk und Ort: was der Schmücker (src/world/zierde.js) auf freie Plätze stellt.
// Jeder Ort würfelt (fest, nach seinem Namen) ein Thema, darum sieht kein Ort aus wie der andere.
// Zeichen (data/maps/tiles.js):
//   ȕ Springbrunnen  ḟ Edelbrunnen  ñ Ziehbrunnen  ȗ Vogelbad  à Laterne  ȇ Steinlaterne  Ɉ Sternlaterne  ȉ Fackel
//   ǩ Zierbusch  ǯ Blumentopf  ȁ Fass  ȏ Fahne  ȋ Statue  Ḟ Ritterstatue  ș Felsen  ȼ Kristall  Ɋ Kristallbaum
//   ȫ Holzstamm  ȭ Baumstumpf  ǻ Lagerfeuer  ȑ Sonnenuhr  Ȧ Amboss  t Tanne  # Laubbaum
//   Neu (src/world/zierdebild.js): Φ Prunkbrunnen (3x3)  λ Elbenlampe  ν Mondblumen  ψ Elbenstatue  β Kohlebecken
//   ζ Zwergenstatue  ε Erzlore  θ Blumenkübel  η Parkbank  ω Knochenpfahl

// Mitte des Ortes: Menschen und Elben bauen einen Prunkbrunnen (3x3 Felder, 'Φ'), sonst ein Stück, das zum Volk passt.
// Ist kein Platz für den großen Brunnen, kommt das zweite Zeichen hin.
export const MITTE = { mensch: ['Φ', 'ȕ'], elben: ['Φ', 'ḟ'], zwerge: ['ζ', 'ñ'], ork: ['ǻ', 'ǻ'] };

// Themen für Zufluchten und Außenposten: [Zeichen, Anteil]. Pro Ort wird eines gewählt (reihum, damit Nachbarorte verschieden sind).
export const ORT_THEMEN = {
  mensch: [
    { name: 'Rosengarten', zierde: [['θ', 4], ['ǩ', 3], ['η', 2], ['ȗ', 1], ['à', 2]] },
    { name: 'Marktflecken', zierde: [['ȁ', 3], ['ȏ', 2], ['à', 2], ['θ', 2], ['η', 1]] },
    { name: 'Laternenstadt', zierde: [['à', 4], ['ȇ', 2], ['η', 2], ['θ', 2], ['ȑ', 1]] },
    { name: 'Heldenplatz', zierde: [['Ḟ', 2], ['à', 3], ['θ', 2], ['ȏ', 1], ['η', 2]] },
    { name: 'Obstgärten', zierde: [['#', 3], ['θ', 2], ['ȁ', 1], ['à', 2], ['η', 2]] },
  ],
  elben: [
    { name: 'Sternenhain', zierde: [['λ', 4], ['ν', 4], ['ψ', 1], ['Ɋ', 1]] },
    { name: 'Kristallgrund', zierde: [['Ɋ', 2], ['ȼ', 2], ['λ', 3], ['ν', 3]] },
    { name: 'Silberlaub', zierde: [['λ', 3], ['ν', 4], ['ψ', 2], ['ǩ', 1]] },
  ],
  zwerge: [
    { name: 'Schmiedeviertel', zierde: [['β', 3], ['Ȧ', 1], ['ε', 2], ['ȁ', 1], ['t', 2]] },
    { name: 'Steinhallen', zierde: [['ζ', 1], ['β', 3], ['ș', 2], ['t', 2]] },
    { name: 'Kristallmine', zierde: [['ε', 3], ['ȼ', 2], ['β', 2], ['ș', 1], ['t', 2]] },
  ],
  ork: [
    { name: 'Kriegslager', zierde: [['ω', 3], ['ȉ', 2], ['ȏ', 2], ['ș', 1]] },
    { name: 'Knochenhof', zierde: [['ω', 3], ['ș', 2], ['ȭ', 2], ['β', 1]] },
  ],
};

// Kampfkarten (Wildnis, Routen): weniger, wilder
export const WILD = {
  mensch: [['ǩ', 3], ['ȭ', 2], ['ș', 2], ['ȫ', 1], ['#', 2]],
  elben: [['ν', 5], ['ǩ', 2], ['ȭ', 1], ['ȼ', 1], ['λ', 1]],
  zwerge: [['ș', 4], ['t', 3], ['ȼ', 1], ['ε', 1]],
  ork: [['ș', 3], ['ȭ', 2], ['ȫ', 2], ['ω', 2]],
  verlassen: [['ș', 3], ['ȭ', 3], ['ȫ', 2]],
};

// Höhlen: Kristalle, Felsen und was das Volk dort zurückgelassen hat
export const HOEHLE = {
  mensch: [['ȼ', 3], ['ș', 3], ['ν', 1]],
  elben: [['ν', 4], ['ȼ', 2], ['ș', 1]],
  zwerge: [['ε', 2], ['β', 2], ['ȼ', 2], ['ș', 2]],
  ork: [['ω', 2], ['ș', 3], ['ǻ', 1]],
  verlassen: [['ș', 3], ['ȼ', 1]],
};

// Wie dicht: ein Stück Zierde auf so viele Felder
export const DICHTE = { ort: 38, wild: 85, hoehle: 60 };

// Auf diese Böden darf etwas gestellt werden (Wege bleiben frei); in Höhlen auf den Höhlenboden
export const BOEDEN = ['.', 'f', '"', 'i', '-', 'k', 'm'];   // Gras, Blumen, Schnee, Heide, Sand, Ruinenboden, Moor
export const HOEHLEN_BODEN = [':'];

// Lückenfüller: große leere Flächen (ab min x min Feldern ohne alles) bekommen in die Mitte ein Stück, das zum Boden passt.
// Gras und Blumen nehmen die Liste des Volks bzw. das Thema des Ortes, die anderen Böden ihre eigene.
export const LUECKE = {
  min: { ort: 5, wild: 6 },
  max: 40,                                                       // höchstens so viele Stücke je Karte
  boden: {
    'i': [['t', 4], ['ḧ', 2], ['ș', 2]],                         // Schnee: Tannen, Eiskristalle, Felsen
    'e': [['t', 3], ['ḧ', 2], ['ș', 1]],                         // Tiefschnee
    '"': [['#', 2], ['t', 2], ['ȭ', 3], ['ȫ', 2], ['ǩ', 1]],     // Waldboden: Bäume, Stümpfe, Stämme
    'm': [['ȭ', 4], ['ȫ', 3], ['ș', 1], ['ω', 1]],               // Moor: tote Stümpfe, morsche Stämme
    '-': [['ș', 3], ['ɋ', 2], ['ȁ', 1]],                         // Sand: Felsen, Palmen, ein Fass
    'a': [['ș', 3], ['ω', 2], ['ȭ', 1]],                         // Asche: Felsen und Knochenpfähle
    'k': [['ș', 2], ['ȭ', 2], ['ȫ', 1]],                         // Ruinenboden
  },
  ortSchnee: [['ȓ', 1], ['t', 3], ['ḧ', 1]],                     // Schnee in Orten: auch mal ein Schneemann
};

/** Alle Zeichen, die der Schmücker setzen kann (für Tests: das ist Zierde, kein Umbau). */
export const ZIERDE_ZEICHEN = new Set([
  ...Object.values(MITTE).flat(),
  ...Object.values(ORT_THEMEN).flatMap((l) => l.flatMap((t) => t.zierde.map(([c]) => c))),
  ...Object.values(WILD).flatMap((l) => l.map(([c]) => c)),
  ...Object.values(HOEHLE).flatMap((l) => l.map(([c]) => c)),
  ...Object.values(LUECKE.boden).flatMap((l) => l.map(([c]) => c)),
  ...LUECKE.ortSchnee.map(([c]) => c),
]);
