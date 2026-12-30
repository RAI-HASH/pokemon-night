// Materialien aus dem Abenteuer (Weltbuch, Kapitel 10b): jede Beute hat einen Grund und einen Zweck.
// Nur Daten. Wer was fallen lässt: src/abenteuer/material.js. Im Beutel stehen sie wie andere Gegenstände (data/items/items.js).
//
//   stufe  1..5 wie die Seltenheit (1 Grundmaterial, 2 Familie/Herde, 3 Gebiet, 4 Trophäe, 5 Drache)
//   wert   Verkaufspreis in der Marktkiste
//   zweck  wofür man es braucht (steht im Beutel)

export const MATERIALIEN = {
  knochenstaub: { name: 'Knochenstaub', stufe: 1, wert: 4, farbe: '#d8d0bc', hell: '#fff8e8', zweck: 'Gegengift, Seelentrank', desc: 'Grauer Staub von zerfallenen Skeletten.' },
  rohleder: { name: 'Rohleder', stufe: 1, wert: 6, farbe: '#9a6a3a', hell: '#d8a870', zweck: 'Leder-Rüstung in der Gerberei', desc: 'Ungegerbtes Leder von Wölfen und Hirschen.' },
  orkeisen: { name: 'Orkeisen', stufe: 1, wert: 8, farbe: '#6a6a72', hell: '#b8b8c4', zweck: 'Waffe +1, Palisade', desc: 'Grob geschmiedetes Eisen aus Ork-Waffen.' },
  spinnenseide: { name: 'Spinnenseide', stufe: 1, wert: 6, farbe: '#e8e8f0', hell: '#ffffff', zweck: 'Verbände, Seidenhemd', desc: 'Zäh wie Draht und leicht wie Luft.' },
  raunholz: { name: 'Raunholz', stufe: 1, wert: 8, farbe: '#5a4a2a', hell: '#9a8a5a', zweck: 'Bögen für den Wachturm, Baumhäuser', desc: 'Dunkles Holz aus der Grenzmark. Es flüstert, wenn es brennt.' },
  glockenbronze: { name: 'Glockenbronze', stufe: 2, wert: 14, farbe: '#b8862a', hell: '#f0c870', zweck: 'Glocken der Lebenden, Glockenturm', desc: 'Läuter tragen Splitter davon wie Schmuck.' },
  runenstaub: { name: 'Runenstaub', stufe: 2, wert: 16, farbe: '#7a5ac8', hell: '#c8b0ff', zweck: 'Runenkammer-Reisen, Runentruhen', desc: 'Glimmt schwach violett. Fällt von Läutern und Golems.' },
  salzperle: { name: 'Salzperle', stufe: 2, wert: 18, farbe: '#d8e8f0', hell: '#ffffff', zweck: 'Amulette, Spenden an die Völker', desc: 'Eine graue Perle von der Salzküste.' },
  grabeisen: { name: 'Grabeisen', stufe: 2, wert: 20, farbe: '#5a6a6a', hell: '#a0b8b8', zweck: 'Waffe +2, Grabeisenhelm', desc: 'Rostiges Eisen aus den Gräbern des Glockenkriegs.' },
  grubenerz: { name: 'Grubenerz', stufe: 3, wert: 24, farbe: '#8a5a3a', hell: '#e0a070', zweck: 'Waffe +3, Granithelm', desc: 'Schweres Erz aus den Zwergenminen.' },
  silberlaub: { name: 'Silberlaub', stufe: 3, wert: 26, farbe: '#b8c8d0', hell: '#ffffff', zweck: 'Mondtautrank, Verborgene Bäume', desc: 'Ein Blatt aus dem Elbenreich, es welkt nie.' },
  moorbernstein: { name: 'Moorbernstein', stufe: 3, wert: 28, farbe: '#d08a20', hell: '#ffd060', zweck: 'Fiebertrank, Amulette', desc: 'In ihm schläft eine kleine Mücke aus alter Zeit.' },
  seelenfunke: { name: 'Seelenfunke', stufe: 3, wert: 30, farbe: '#80c8ff', hell: '#e0f8ff', zweck: 'Seelentrank, Seelenlaterne', desc: 'Ein warmes Licht, das in der Hand pocht.' },
  essenkohle: { name: 'Essenkohle', stufe: 3, wert: 30, farbe: '#3a2a2a', hell: '#ff6a30', zweck: 'Glutöl, Erbwaffen der Roten Esse', desc: 'Kohle, die nie ganz ausgeht.' },
  ewigeis: { name: 'Ewigeis', stufe: 4, wert: 40, farbe: '#a0e0ff', hell: '#ffffff', zweck: 'Fiebertrank, Frost-Rüstung', desc: 'Schmilzt nicht, nicht einmal im Feuer.' },
  drachenschuppe: { name: 'Drachenschuppe', stufe: 5, wert: 120, farbe: '#3a2a4a', hell: '#c8a0ff', zweck: 'Drachenrüstung, legendäre Waffen', desc: 'Schwarz und warm. Von Skaldrith, dem letzten Drachen.' },
  waffenessenz: { name: 'Waffenessenz', stufe: 3, wert: 60, farbe: '#ff80e0', hell: '#ffe0ff', zweck: 'Waffen aufwerten (statt Material)', desc: 'Aus einer doppelt gefundenen Waffe gewonnen.' },
};

/** Familienmaterial: was ein besiegter Gegner fallen lassen kann (35 %, Elite sicher zwei). */
export const FAMILIEN_MATERIAL = {
  schatten: ['knochenstaub'],
  hopser: ['knochenstaub'],
  spucker: ['glockenbronze', 'runenstaub'],
  geist: ['seelenfunke'],
  spinne: ['spinnenseide'],
  wolf: ['rohleder'],
  ork: ['orkeisen'],
  goblin: ['orkeisen', 'rohleder'],
};

/** Gebietsmaterial je Region (data/world/weltbuch.js): in Truhen 1–3, Elite 25 %. */
export const GEBIET_MATERIAL = {
  grenzmark: 'raunholz',
  kueste: 'salzperle',
  totenfelder: 'grabeisen',
  zwerge: 'grubenerz',
  elben: 'silberlaub',
  moor: 'moorbernstein',
  orkland: 'essenkohle',
  eis: 'ewigeis',
  gipfel: 'glockenbronze',
};

/** Gebietstöpfe: welche Waffen die Truhen einer Region geben. Fehlt eine Region, gilt der allgemeine Fundtopf. */
export const GEBIET_WAFFEN = {
  grenzmark: ['eisenklinge', 'kristallstab'],
  kueste: ['flammenklinge', 'glutstab'],
  totenfelder: ['frostklinge', 'sturmstab'],
  zwerge: ['eisenklinge', 'sternenstab'],   // Drachenzahn ist jetzt legendär (Dungeon)
  elben: ['frostklinge', 'eisstab'],
  moor: ['giftzahn', 'sumpfstab', 'knochenbrecher', 'knochenstab'],
  orkland: ['goldgier', 'muenzstab'],
  eis: [],
  gipfel: [],
};

/** Chancen (Weltbuch 10b). */
export const BEUTE_CHANCEN = {
  familie: 0.35,          // normaler Gegner: Familienmaterial
  eliteGebiet: 0.25,      // Elite: zusätzlich Gebietsmaterial
  eigeneKlasse: 0.8,      // Truhen: so oft eine Waffe der eigenen Klasse
  waffenSchutz: 6,        // nach so vielen Silber- oder Goldtruhen ohne Waffe kommt sicher eine
  splitterGrenze: 120,    // Sternsplitter-Schutz: so viele Punkte ohne Splitter (normal 1, Elite 5)
  splitterElite: 5,
};
