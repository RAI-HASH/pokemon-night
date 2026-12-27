// Weltkarte (Pausemenü → Karte): Wo liegt welcher Ort? Das ist eine Schemakarte, kein Landkarten-Abbild:
// Die Linien zwischen den Orten kommen automatisch aus den Türen und Ausgängen der Karten (src/systems/weltkarte/).
// x = nach rechts, y = nach unten, 1 Einheit = ein Kästchen. Abstand zwischen zwei Orten mindestens 1,3.
// typ: 'stadt' (großes Quadrat), 'dorf' (Kreis), 'route' (kleiner Punkt), 'ort' (Dreieck: Höhle, Turm, Ruine)
// Neuer Ort: hier eintragen (die ID ist die Karten-ID). Der Test tests/weltkarte.test.js sagt, wenn etwas fehlt oder zu eng steht.

const s = (x, y) => ({ x, y, typ: 'stadt' });
const d = (x, y) => ({ x, y, typ: 'dorf' });
const r = (x, y) => ({ x, y, typ: 'route' });
const o = (x, y) => ({ x, y, typ: 'ort' });

export const WELTKARTE = {
  // ---- Norden: Start ----
  birkenau: d(8, 1),
  kristallhoehle: o(11, 1),
  wiesenrain: d(5.5, 3),
  startdorf: d(8, 3),
  fluesterwald: r(11, 3),
  kleefeld: d(5.5, 5),
  kristallstadt: s(8, 6),
  quarzdorf: d(10.5, 6),
  route2: r(5, 7),
  glimmerrast: d(8, 8.5),
  muehlbach: d(5, 9),
  // ---- Westen: Küste ----
  muschelwall: s(1.5, 5),
  salzbucht: s(2, 7.5),
  muschelweiler: d(0, 8.5),
  gischtwinkel: d(2.5, 9.5),
  perlinsel: s(0, 11.5),
  floszroute: r(4.5, 11),
  floesserhafen: d(6, 11),
  schilfbucht: d(3, 13),
  // ---- Mitte: Voltburg ----
  voltburg: s(8, 14),
  funkenau: d(6, 15.5),
  kabelstein: d(8, 16.5),
  route3: r(5, 14.5),
  heidehof: d(5, 12.8),
  eichenfurt: d(3.5, 16),
  sonnental: s(2, 14.5),
  felsheim: s(2, 17.5),
  bergwerk: o(0.3, 16.8),
  erzgrund: d(0.3, 19),
  schieferdorf: d(3.8, 19),
  eisenau: s(5.5, 18.5),
  // ---- Osten: Moor und Asche ----
  route5: r(11, 14),
  schilfwerder: d(12, 12.3),
  torfhausen: d(11, 16),
  nebelmoor: s(14, 14),
  geisterturm: o(14, 16.5),
  route6: r(17, 14),
  kohlenau: d(17, 16),
  russbach: d(19, 14),
  aschendorf: s(17, 11.5),
  schlackenhain: d(15, 10.5),
  zunderheim: d(19, 10.5),
  // ---- Nordosten: Windkamm bis Nachtgipfel ----
  route4: r(11.2, 10.8),
  lerchenfeld: d(8.5, 11),
  pfeifstein: d(12.5, 9.5),
  windkamm: s(14, 7),
  hochwind: s(11.5, 7),
  windkamm_ruine: o(14, 9),
  boenhof: d(14, 5),
  segelruh: d(16, 8.5),
  frostpfad: r(17, 7),
  frostzinne: s(20, 7),
  schneeglanz: s(22.5, 7),
  raureifhof: d(20, 9.5),
  frostheiligtum: o(24, 8.5),
  eisbach: d(22.5, 9.5),
  aeternum: s(20, 4.5),
  ruinenrast: d(17.5, 4.5),
  nachtgipfel: o(20, 2),
  sternenruh: d(22.5, 2),
  // ---- Wildnis: lange Routen mit eigener Höhle (data/maps/wildnis.js) ----
  moosweg: r(13.2, 3),
  moosgrotte: o(14.8, 1.4),
  klippenpfad: r(-0.5, 6.5),
  brandungshoehle: o(-2.2, 5.4),
  geroellsteig: r(2, 19.8),
  erzspalte: o(2, 21.6),
  schilfpfad: r(11, 18.3),
  nebelgrotte: o(11, 20.1),
  glutsteig: r(17, 18.3),
  schlackenhoehle: o(17, 20.1),
  eiswindweg: r(22.5, 11.8),
  gletscherspalte: o(22.5, 13.6),
  sternenpfad: r(24.8, 7),
  uralte_tiefe: o(24.8, 5),
};
