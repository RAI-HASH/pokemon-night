// Verlängerte Hauptrouten: Der alte Teil der Route bleibt als Mitte erhalten (mit Trainern, Story-Szenen, Aufträgen,
// Funden). Davor und dahinter kommt je ein neuer, langer Abschnitt im Stil der Wildnis-Routen (Bauplan: src/world/strecken.js).
// Dadurch werden die Routen etwa 70 bis 80 Felder lang und 24 breit, wie die Vorbilder aus Smaragd.
//
// route    = ID der alten Route;  thema = Gelände (siehe WILD_GELAENDE in src/world/wildnis.js)
// lv       = Stufe der neuen Trainer;  laenge = Länge jedes neuen Abschnitts;  breite = Breite der ganzen Route
// arten    = Monster der neuen Trainer
// abschnitte = Themen der neuen Abschnitte (je Abschnitt zwei)

// wild     = eigene Wildmonster der neuen Abschnitte, je Seite (n/s/w/e = Rand der alten Route, an dem der Abschnitt hängt).
//            Der alte Teil behält seine Wildmonster. Entwickelte Formen erst ab ihrer Entwicklungsstufe.
const w = (species, min, max, weight, when) => ({ species, min, max, weight, ...(when ? { when } : {}) });

export const STRECKEN = [
  { route: 'route2', thema: 'wald', lv: 9, laenge: 24, breite: 24, arten: ['ruedan', 'kuhloss', 'rankviper', 'fluffo', 'pieps', 'zappel'], abschnitte: ['gras', 'wald', 'see', 'lichtung'],
    wild: {
    e: [w('fluffo', 6, 9, 14), w('laubi', 6, 9, 10), w('pieps', 6, 9, 12), w('moosling', 7, 9, 10), w('rankviper', 7, 10, 10), w('nebuli', 7, 10, 10, 'nacht'), w('schemi', 7, 10, 8, 'nacht')],
    w: [w('kuhloss', 8, 11, 12), w('ruedan', 8, 11, 12), w('tropfi', 8, 11, 12), w('quallo', 8, 11, 8), w('sturzaar', 9, 11, 6), w('zangor', 9, 11, 6), w('nachtfang', 9, 11, 12, 'nacht')],
  } },
  { route: 'floszroute', thema: 'kueste', lv: 13, laenge: 20, breite: 24, arten: ['quallo', 'tropfi', 'ampero', 'pieps', 'saegehai'], abschnitte: ['see', 'gras', 'lichtung', 'felsen'],
    wild: {
    s: [w('tropfi', 11, 14, 16), w('quallo', 11, 14, 14), w('klippkrab', 12, 14, 10), w('saegehai', 13, 15, 6), w('pieps', 11, 13, 8)],
    n: [w('ampero', 13, 16, 14), w('zappel', 13, 16, 12), w('funkwurm', 14, 16, 8), w('wolkina', 13, 16, 10), w('quallo', 13, 15, 8)],
  } },
  { route: 'route3', thema: 'fels', lv: 19, laenge: 24, breite: 24, arten: ['ruedan', 'kuhloss', 'kiesel', 'zangor', 'rankviper', 'sturzaar'], abschnitte: ['felsen', 'gras', 'wald', 'gras'],
    wild: {
    w: [w('kiesel', 18, 21, 14), w('klippkrab', 18, 21, 10), w('zapfstein', 19, 21, 8), w('brockus', 19, 21, 6), w('zangor', 18, 21, 10), w('schemi', 18, 21, 12, 'nacht')],
    e: [w('ruedan', 16, 19, 12), w('kuhloss', 16, 19, 12), w('funkwurm', 17, 19, 8), w('rankviper', 16, 19, 10), w('sturzaar', 17, 20, 6), w('nachtfang', 17, 20, 12, 'nacht')],
  } },
  { route: 'route4', thema: 'fels', lv: 27, laenge: 24, breite: 24, arten: ['sturzaar', 'wolkina', 'zangor', 'kiesel', 'kuhloss', 'donnerwyrm'], abschnitte: ['gras', 'felsen', 'lichtung', 'gras'],
    wild: {
    s: [w('kiesel', 25, 28, 12), w('felsenscherer', 26, 28, 6), w('ruedan', 25, 28, 12), w('wolkina', 25, 28, 12), w('zappel', 25, 27, 10), w('donnerwyrm', 27, 29, 3)],
    n: [w('wolkina', 27, 30, 14), w('kolibrix', 27, 30, 12), w('mondmotte', 28, 30, 10), w('sturzaar', 27, 30, 10), w('wollmantel', 28, 30, 6), w('wolkenhort', 30, 31, 3)],
  } },
  { route: 'route5', thema: 'moor', lv: 35, laenge: 24, breite: 24, arten: ['tuempelo', 'quallo', 'moosling', 'rankviper', 'ampero', 'laternix'], abschnitte: ['see', 'gras', 'wald', 'gras'],
    wild: {
    w: [w('ampero', 32, 35, 12), w('tuempelo', 32, 35, 14), w('quallo', 32, 35, 12), w('moosling', 32, 35, 12), w('wolkina', 32, 35, 8), w('gigavolt', 34, 36, 3)],
    e: [w('laternix', 34, 37, 12), w('distax', 34, 37, 12), w('nebuli', 34, 37, 10), w('tuempelo', 34, 37, 10), w('teichregent', 35, 37, 3), w('irrlichtwaechter', 35, 37, 6, 'nacht'), w('sternenwisch', 35, 37, 4, 'nacht')],
  } },
  { route: 'route6', thema: 'asche', lv: 42, laenge: 24, breite: 24, arten: ['zunderfux', 'zangor', 'zackosaur', 'kolibrix', 'mondmotte', 'felsenscherer'], abschnitte: ['felsen', 'gras', 'felsen', 'lichtung'],
    wild: {
    s: [w('distax', 39, 42, 12), w('mondmotte', 39, 42, 12), w('kolibrix', 39, 42, 10), w('rankviper', 39, 42, 10), w('nebelgeist', 40, 42, 4), w('funkelflug', 41, 42, 3), w('schattenfalke', 40, 42, 8, 'nacht')],
    n: [w('zunderfux', 41, 44, 14), w('glimmo', 41, 44, 8), w('zapfstein', 41, 44, 10), w('zackosaur', 41, 44, 8), w('felsenscherer', 41, 44, 8), w('brandjaeger', 42, 44, 4)],
  } },
  { route: 'frostpfad', thema: 'frost', lv: 52, laenge: 24, breite: 24, arten: ['frostel', 'raureif', 'gletscherrind', 'eishai', 'sturzaar', 'wolkina'], abschnitte: ['gras', 'wald', 'felsen', 'gras'],
    wild: {
    w: [w('frostel', 49, 52, 14), w('raureif', 49, 52, 14), w('wolkina', 49, 52, 10), w('wolkenhort', 50, 52, 6), w('sturzaar', 49, 52, 8), w('gletscherrind', 50, 52, 6)],
    e: [w('gletscherrind', 52, 55, 12), w('eishai', 52, 55, 8), w('raureif', 52, 55, 12), w('frostel', 52, 55, 10), w('granitkoloss', 53, 55, 4), w('seelenhirte', 53, 55, 5, 'nacht')],
  } },
];

// Trainer der neuen Abschnitte: Vorlagen [Titel, Aussehen, Satz vor dem Kampf, Satz nach dem Sieg].
// "%" wird durch den Vornamen ersetzt (für das Namensschild). Vorname und Vorlage werden fest aus Route und Platz bestimmt.
export const STRECKEN_VORLAGEN = [
  ['Wanderer', 'wanderer', '%|Ich laufe diese Strecke jedes Jahr. Dieses Jahr mit Kampf!', '%|Nächstes Jahr laufe ich schneller.'],
  ['Pilzsammlerin', 'dame', '%|Hier wachsen Pilze, die man nicht essen sollte. Wie dein Team.', '%|Gut, die sind doch genießbar.'],
  ['Jungtrainer', 'trainerBlue', '%|Ich habe gestern meinen ersten Orden gesehen. Nur gesehen. Kampf!', '%|Morgen sehe ich vielleicht zwei.'],
  ['Trainerin', 'trainerGreen', '%|Du siehst aus, als hättest du Zeit für einen Kampf.', '%|Und ich sehe aus wie eine Verliererin. Danke.'],
  ['Bauer', 'bauer', '%|Die Ernte ist durch, jetzt wird gekämpft!', '%|Dann hacke ich eben weiter Holz.'],
  ['Forscherin', 'gelehrte', '%|Ich zähle Monster auf dieser Route. Deine zähle ich auch.', '%|Notiert: sehr stark.'],
  ['Spaziergängerin', 'dame', '%|Ein Spaziergang ohne Kampf ist nur halb so schön.', '%|Jetzt ist er ganz schön. Für dich.'],
  ['Vogelkundler', 'gelehrte', '%|Psst! Du verscheuchst die Vögel. Dafür kämpfen wir.', '%|Jetzt sind sie wirklich weg.'],
  ['Läuferin', 'trainerGreen', '%|Ich trainiere für den großen Lauf. Du bist mein Hindernis!', '%|Ich stolpere. Auch im Kampf.'],
  ['Holzfäller', 'bauer', '%|Ich fälle nur kranke Bäume. Und gesunde Gegner.', '%|Gefällt. Ich.'],
  ['Weltenbummler', 'wanderer', '%|Ich war in jeder Stadt. Aber noch nie hat mich jemand besiegt.', '%|Doch. Jetzt.'],
  ['Schülerin', 'trainerBlue', '%|Die Prüfung ist morgen. Heute übe ich an dir!', '%|Vielleicht hätte ich lernen sollen.'],
];

export const STRECKEN_VORNAMEN = ['Lio', 'Maren', 'Theo', 'Ronja', 'Jasper', 'Edda', 'Malte', 'Frida', 'Bent', 'Smilla', 'Ole', 'Wiebke', 'Hauke', 'Tilda', 'Jonte', 'Merle', 'Kalle', 'Inken', 'Piet', 'Lotta', 'Fiete', 'Greta', 'Hinnerk', 'Svea', 'Knut', 'Imke', 'Arne', 'Fenna'];
