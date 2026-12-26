// Verlängerte Hauptrouten: Der alte Teil der Route bleibt als Mitte erhalten (mit Trainern, Story-Szenen, Aufträgen,
// Funden). Davor und dahinter kommt je ein neuer, langer Abschnitt im Stil der Wildnis-Routen (Bauplan: src/world/strecken.js).
// Dadurch werden die Routen etwa 70 bis 80 Felder lang und 24 breit, wie die Vorbilder aus Smaragd.
//
// route    = ID der alten Route;  thema = Gelände (siehe WILD_GELAENDE in src/world/wildnis.js)
// lv       = Stufe der neuen Trainer;  laenge = Länge jedes neuen Abschnitts;  breite = Breite der ganzen Route
// arten    = Monster der neuen Trainer (die Wildmonster bleiben die der alten Route)
// abschnitte = Themen der neuen Abschnitte (je Abschnitt zwei)

export const STRECKEN = [
  { route: 'route2', thema: 'wald', lv: 9, laenge: 24, breite: 24, arten: ['ruedan', 'kuhloss', 'rankviper', 'fluffo', 'pieps', 'zappel'], abschnitte: ['gras', 'wald', 'see', 'lichtung'] },
  { route: 'floszroute', thema: 'kueste', lv: 13, laenge: 20, breite: 24, arten: ['quallo', 'tropfi', 'ampero', 'pieps', 'saegehai'], abschnitte: ['see', 'gras', 'lichtung', 'felsen'] },
  { route: 'route3', thema: 'fels', lv: 19, laenge: 24, breite: 24, arten: ['ruedan', 'kuhloss', 'kiesel', 'zangor', 'rankviper', 'sturzaar'], abschnitte: ['felsen', 'gras', 'wald', 'gras'] },
  { route: 'route4', thema: 'fels', lv: 27, laenge: 24, breite: 24, arten: ['sturzaar', 'wolkina', 'zangor', 'kiesel', 'kuhloss', 'donnerwyrm'], abschnitte: ['gras', 'felsen', 'lichtung', 'gras'] },
  { route: 'route5', thema: 'moor', lv: 35, laenge: 24, breite: 24, arten: ['tuempelo', 'quallo', 'moosling', 'rankviper', 'ampero', 'laternix'], abschnitte: ['see', 'gras', 'wald', 'gras'] },
  { route: 'route6', thema: 'asche', lv: 42, laenge: 24, breite: 24, arten: ['zunderfux', 'zangor', 'zackosaur', 'kolibrix', 'mondmotte', 'felsenscherer'], abschnitte: ['felsen', 'gras', 'felsen', 'lichtung'] },
  { route: 'frostpfad', thema: 'frost', lv: 52, laenge: 24, breite: 24, arten: ['frostel', 'raureif', 'gletscherrind', 'eishai', 'sturzaar', 'wolkina'], abschnitte: ['gras', 'wald', 'felsen', 'gras'] },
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
