// Monster-Linien: jede Linie ist eine Entwicklungsreihe. Aus dieser Liste erzeugt der Generator
// (src/monsters/generator/) Werte, Attacken und Aussehen. Neue Linie = ein neuer Eintrag hier.
//
// Eine Linie:
//   id            Name der Linie                  temperament  'A' stabil | 'B' schnell | 'C' unstet
//   type          Grundtyp (Entwicklungen dürfen einen anderen haben)
//   plan          Körperbau: 'blob' | 'biped' | 'quad' | 'ghost' | 'bird'
//   seed          Zahl für Zufalls-Unterschiede (jede Linie eine andere)
//   forms         die Arten der Linie. Eine Form hat:
//                   id, name, stage (2 = Basis, 3 = Entwicklung), title (z. B. 'Der Anker'),
//                   from + level (entwickelt sich aus ...), plan/type (überschreibt die Linie),
//                   ears: none|point|round|horn|fin   tail: none|spike|fluff|zig|whip|fin
//                   crest: none|spikes|gem|leaf|antenna|flame   wild: true, wenn in Karten auftaucht
// Namens-Regel: Keine zwei Arten dürfen mit denselben fünf Buchstaben beginnen, sonst heißen Fusionen gleich
// (ein Test prüft das). Die ersten drei Linien folgen deinen Konzept-Bildern (stabil / schnell / unstet).

export const LINES = [
  {
    id: 'klotz', temperament: 'A', type: 'gestein', plan: 'blob', seed: 11,
    forms: [
      { id: 'klotzel', name: 'Klotzel', stage: 2 },
      { id: 'felsanker', name: 'Felsanker', title: 'Der Anker', stage: 3, from: 'klotzel', level: 32, plan: 'biped' },
      { id: 'steinwart', name: 'Steinwart', title: 'Der Stratege', stage: 3, from: 'klotzel', level: 32, plan: 'biped', ears: 'point' },
    ],
  },
  {
    id: 'flitz', temperament: 'B', type: 'elektro', plan: 'blob', seed: 12,
    forms: [
      { id: 'flitzling', name: 'Flitzling', stage: 2, ears: 'point', tail: 'spike', crest: 'spikes' },
      { id: 'sturmpelz', name: 'Sturmpelz', title: 'Der Blitz', stage: 3, from: 'flitzling', level: 32, plan: 'quad', ears: 'point', tail: 'zig', crest: 'spikes' },
      { id: 'windrenner', name: 'Windrenner', title: 'Der Läufer', stage: 3, from: 'flitzling', level: 32, type: 'flug', plan: 'quad', ears: 'fin', tail: 'whip' },
    ],
  },
  {
    id: 'flimmer', temperament: 'C', type: 'geist', plan: 'ghost', seed: 13,
    forms: [
      { id: 'flimmi', name: 'Flimmi', stage: 2 },
      { id: 'zerrlicht', name: 'Zerrlicht', title: 'Der Verzerrte', stage: 3, from: 'flimmi', level: 32, plan: 'biped', ears: 'point' },
      { id: 'wispera', name: 'Wispera', title: 'Der Flüsternde', stage: 3, from: 'flimmi', level: 32, crest: 'gem' },
    ],
  },
  {
    id: 'kohle', temperament: 'B', type: 'feuer', plan: 'quad', seed: 14,
    forms: [
      { id: 'kohli', name: 'Kohli', stage: 2, ears: 'point', tail: 'fluff' },
      { id: 'kohlenmaehne', name: 'Kohlenmähne', stage: 3, from: 'kohli', level: 34, ears: 'point', tail: 'fluff', crest: 'flame' },
    ],
  },
  {
    id: 'nixe', temperament: 'C', type: 'wasser', plan: 'ghost', seed: 15,
    forms: [
      { id: 'nixlein', name: 'Nixlein', stage: 2, ears: 'fin' },
      { id: 'tiefennixe', name: 'Tiefennixe', stage: 3, from: 'nixlein', level: 34, ears: 'fin', crest: 'antenna' },
    ],
  },
  {
    id: 'moos', temperament: 'A', type: 'pflanze', plan: 'blob', seed: 16,
    forms: [
      { id: 'moosbeule', name: 'Moosbeule', stage: 2, ears: 'round', crest: 'leaf' },
      { id: 'waldkoloss', name: 'Waldkoloss', stage: 3, from: 'moosbeule', level: 34, plan: 'biped', ears: 'round', crest: 'leaf' },
    ],
  },
  {
    id: 'zwitscher', temperament: 'B', type: 'flug', plan: 'bird', seed: 17,
    forms: [
      { id: 'zwitschi', name: 'Zwitschi', stage: 2, crest: 'spikes' },
      { id: 'boeenschwinge', name: 'Böenschwinge', stage: 3, from: 'zwitschi', level: 34, crest: 'flame', tail: 'whip' },
    ],
  },
  {
    id: 'knister', temperament: 'C', type: 'elektro', plan: 'ghost', seed: 18,
    forms: [
      { id: 'knisterli', name: 'Knisterli', stage: 2, crest: 'antenna' },
      { id: 'gewitterflor', name: 'Gewitterflor', stage: 3, from: 'knisterli', level: 34, ears: 'horn', crest: 'antenna' },
    ],
  },
  {
    id: 'geroell', temperament: 'B', type: 'gestein', plan: 'quad', seed: 19,
    forms: [
      { id: 'geroellchen', name: 'Geröllchen', stage: 2, ears: 'round', tail: 'spike' },
      { id: 'splitterbock', name: 'Splitterbock', stage: 3, from: 'geroellchen', level: 34, ears: 'horn', tail: 'spike', crest: 'spikes' },
    ],
  },
  {
    id: 'pummel', temperament: 'A', type: 'normal', plan: 'blob', seed: 20,
    forms: [
      { id: 'pummelz', name: 'Pummelz', stage: 2, ears: 'round', tail: 'fluff' },
      { id: 'brummbaer', name: 'Brummbär', stage: 3, from: 'pummelz', level: 34, plan: 'biped', ears: 'round', tail: 'fluff' },
    ],
  },
  {
    id: 'gruft', temperament: 'A', type: 'geist', plan: 'biped', seed: 21,
    forms: [
      { id: 'grabwicht', name: 'Grabwicht', stage: 2, ears: 'horn' },
      { id: 'gruftwaechter', name: 'Gruftwächter', stage: 3, from: 'grabwicht', level: 36, ears: 'horn', crest: 'gem' },
    ],
  },
  {
    id: 'ranke', temperament: 'B', type: 'pflanze', plan: 'quad', seed: 22,
    forms: [
      { id: 'ranki', name: 'Ranki', stage: 2, ears: 'point', tail: 'whip', crest: 'leaf' },
      { id: 'dornenlaeufer', name: 'Dornenläufer', stage: 3, from: 'ranki', level: 34, ears: 'point', tail: 'whip', crest: 'spikes' },
    ],
  },
];
