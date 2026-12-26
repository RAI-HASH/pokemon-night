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

export const LINES = [];
// Die ersten Linien (Klotzel, Flitzling ...) sind entfernt: Sie waren nur Variationen desselben Körpers.
// Neue Monster werden jetzt einzeln entworfen (data/monsters/arten-natur.js + looks-natur.js + dex.js).
// Der Generator bleibt für Entwürfe, Varianten und Fusions-Experimente erhalten.
