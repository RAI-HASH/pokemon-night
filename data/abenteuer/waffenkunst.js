// Jede Waffe hat ihr eigenes Aussehen, ihre eigene Spur beim Angriff und ihre eigene Meisterkunst
// (der voll aufgeladene Angriff auf Stufe 20: Felswurf beim Magier, Rundumschlag beim Krieger).
// Zeichnen: src/abenteuer/waffenkunstbild.js. Wirkung: src/abenteuer/waffenkunst.js.
//
//   form      Aussehen der Klinge oder des Stabkopfs
//   geschoss  Magier: wie die Arkankugel aussieht
//   spur      Teilchen beim Schlag oder hinter der Kugel: [Form, Farbe 1, Farbe 2]
//             Formen: funke, flocke, flamme, blatt, muenze, tropfen, feder, stern, knochen, seele, splitter, blase
//   kunst     Meisterkunst: name, text (fürs Waffenhaus), himmel (Farbe beim Abdunkeln), schritte
//             Schritt: [Zeitpunkt in Sekunden, Baustein, Werte]. Bausteine siehe src/abenteuer/waffenkunst.js:
//             regen, stacheln, saeulen, wesen, wirbel, schnitt, welle, gewitter, strahl, kreis, haende,
//             sog (Auftakt: die Kraft sammelt sich, jede Unterart mit eigenem Siegel), ausbruch (Höhepunkt mit eigenem
//             Knall je Unterart und Nachglühen; fall = es stürzt erst etwas vom Himmel), nebel (Giftnebel, bremst),
//             totenkopf (Riesenschädel: steigt auf, schreit, beißt zu)
//             Werte: ding (Unterart), farben, r (Felder), n (Anzahl), anteil (Anteil am Meister-Schaden)
//             Krieger: spalt (Lavaspalten), schnitt-Arten kreuz/stern/riss/sichel/sense/hammer/stoss; ton (Klang im
//             Treffermoment), element (statt aus der Unterart), brand (Glut im Schnitt), vor (Ausholen in Sekunden)
//   alt       true = die Startwaffen behalten ihre bisherigen Meisterangriffe (Weltenbrecher, Klingensturm)

export const WAFFEN_KUNST = {
  // ================= Krieger =================
  uebungsschwert: {
    form: 'kurz', spur: ['funke', '#ffffff', '#bfe8ff'],
    kunst: { name: 'Klingensturm', text: 'Acht Geisterschwerter kreisen um dich und zerschneiden alles.', alt: true },
  },
  eisenklinge: {
    form: 'breit', spur: ['stahl', '#ffffff', '#c8d0dc'],
    kunst: { name: 'Klingenwall', text: 'Zwölf Riesenschwerter stürzen im Kreis um dich in den Boden, dann zerbersten sie in einer Welle aus Stahl.', himmel: '#8a9ab0',
      schritte: [[0, 'regen', { ding: 'schwert', n: 12, r: 2.6, ring: true, farben: ['#dfe6f2', '#ffffff'], anteil: 1, ton: 'kStahl' }], [0.95, 'welle', { ding: 'stahl', r: 3.8, farben: ['#c8d0dc', '#ffffff'], anteil: 0.7, ton: 'kStahl' }]] },
  },
  flammenklinge: {
    form: 'flamme', spur: ['flamme', '#ff7a30', '#ffe0a0'],
    kunst: { name: 'Flammenkreuz', text: 'Zwei brennende Riesenschnitte kreuzen sich, der Boden brennt, und entlang des Kreuzes schießen Feuersäulen empor.', himmel: '#ff5a20',
      schritte: [[0, 'schnitt', { ding: 'kreuz', r: 3.2, farben: ['#ff5a10', '#ffe0a0'], anteil: 1.2, element: 'feuer', brand: true, ton: 'kFeuer' }], [0.5, 'saeulen', { ding: 'feuer', n: 8, r: 3, kreuz: true, farben: ['#ff4a10', '#ffd060'], anteil: 0.9 }]] },
  },
  frostklinge: {
    form: 'eis', spur: ['flocke', '#9ad8ff', '#ffffff'],
    kunst: { name: 'Frostkreuz', text: 'Du rammst die Klinge in den Boden: Frost breitet sich aus, und Eisstacheln brechen in vier Richtungen hervor.', himmel: '#5ab0ff',
      schritte: [[0, 'schnitt', { ding: 'stoss', r: 2.9, farben: ['#5aa8f0', '#ffffff'], anteil: 0.8, element: 'eis', ton: 'kEis' }], [0.32, 'stacheln', { ding: 'eis', n: 4, kreuz: true, r: 4.2, farben: ['#9ad8ff', '#ffffff'], anteil: 0.8, ton: 'kEis' }]] },
  },
  donnerhammer: {
    form: 'hammer', spur: ['blitz', '#f0d040', '#ffffff'],
    kunst: { name: 'Donnerschlag', text: 'Ein riesiger Geisterhammer fällt vom Himmel, die Erde bebt, und sechs Blitze schlagen ein.', himmel: '#f0d040',
      schritte: [[0, 'schnitt', { ding: 'hammer', r: 2.9, farben: ['#e0b020', '#ffffff'], anteil: 0.45, element: 'blitz', ton: 'kHieb' }], [0.34, 'welle', { ding: 'erde', r: 4.6, farben: ['#8a7a62', '#f0d040'], anteil: 0.6 }], [0.5, 'gewitter', { n: 6, r: 3.2, farben: ['#fff070', '#ffffff'], anteil: 0.25 }]] },
  },
  drachenzahn: {
    form: 'zahn', spur: ['glut', '#ff5a30', '#ffd060'],
    kunst: { name: 'Drachenodem', text: 'Ein Feuerdrache bricht aus deiner Klinge, umkreist dich brüllend und setzt den Boden in Brand – dann steigt er hinter dir auf und speit einen Feuerstrom nach vorn.', himmel: '#d02040',
      schritte: [[0, 'wesen', { ding: 'drache', r: 3, farben: ['#d02040', '#ffd060'], anteil: 0.75, odem: 0.6, lang: 2.3, ton: 'kDrache' }]] },
  },
  knochenbrecher: {
    form: 'keule', spur: ['knochen', '#e8e0c8', '#b8a070'],
    kunst: { name: 'Gräberbeben', text: 'Deine Keule spaltet die Erde, Grabsteine brechen im Kreis hervor und zerbersten – ihre Knochen fliegen in hohem Bogen auf die Gegner.', himmel: '#4a5a30',
      schritte: [[0, 'welle', { ding: 'gruft', r: 3.4, farben: ['#4a4030', '#b0e070'], anteil: 0.7, ton: 'kGruft' }], [0.3, 'stacheln', { ding: 'grab', n: 8, r: 2.4, farben: ['#9a98a4', '#a0ff80'], anteil: 0.8 }], [0.85, 'regen', { ding: 'knochen', n: 12, r: 3, quelle: 'graeber', quelleR: 2.4, farben: ['#e8e0c8', '#b8a070'], anteil: 0.7, ton: 'rumms' }]] },
  },
  giftzahn: {
    form: 'giftdolch', spur: ['tropfen', '#7ae060', '#40c020'],
    kunst: { name: 'Schlangengrube', text: 'Sechs Riesenschlangen schießen zischend aus dem Boden und beißen zu, eine Giftwelle folgt.', himmel: '#40c020',
      schritte: [[0, 'wesen', { ding: 'schlange', n: 6, r: 3.5, farben: ['#2a8a18', '#c8ff80'], anteil: 0.6, ton: 'kZisch' }], [0.7, 'welle', { ding: 'gift', r: 3.5, farben: ['#40c020', '#a0ff60'], anteil: 0.4, gift: true }]] },
  },
  blutklinge: {
    form: 'sichel', spur: ['mondsichel', '#e02040', '#ff8a9a'],
    kunst: { name: 'Blutmond', text: 'Ein roter Mond geht auf, eine riesige Blutsichel schneidet durch alles, dann regnet Blut und heilt dich.', himmel: '#c81830',
      schritte: [[0, 'schnitt', { ding: 'sichel', r: 3.6, farben: ['#a01020', '#ff8a9a'], anteil: 1, mond: true, vor: 0.3, ton: 'kBlut' }], [0.75, 'regen', { ding: 'blut', n: 10, r: 2.8, farben: ['#c81830', '#ff3050'], anteil: 0.5, heilt: 2 }]] },
  },
  goldgier: {
    form: 'gold', spur: ['juwel', '#ffd040', '#ff4a5a'],
    kunst: { name: 'Goldrausch', text: 'Ein goldener Sternenschnitt blendet alles, dann prasseln schwere Goldmünzen herab – und ein paar bleiben liegen.', himmel: '#f0c030',
      schritte: [[0, 'schnitt', { ding: 'stern', r: 2.8, farben: ['#d89a10', '#fff4b0'], anteil: 0.75, ton: 'kGold' }], [0.4, 'regen', { ding: 'muenze', n: 16, r: 3, farben: ['#f0c030', '#fff4b0'], anteil: 0.7, gold: true, ton: 'kGold' }]] },
  },
  sturmbrecher: {
    form: 'blitz', spur: ['blitz', '#9ad8ff', '#f0f060'],
    kunst: { name: 'Sturmklinge', text: 'Sechs Blitzschwerter kreisen immer schneller um dich und schleudern Kettenblitze, dann fährt in jedes ein Himmelsblitz und sie schießen als Blitzspeere nach außen.', himmel: '#3a5a9a',
      schritte: [[0, 'kreis', { ding: 'blitzschwert', n: 6, r: 2.2, farben: ['#9ad8ff', '#f0f060'], anteil: 0.4, dauer: 1.3, wurf: true, lang: 1.7, ton: 'kSturm' }]] },
  },
  hoellenfeuer: {
    form: 'hoelle', spur: ['asche', '#ff4a10', '#ffd040'],
    kunst: { name: 'Höllenschlund', text: 'Deine Klinge reißt drei Lavaspalten in die Erde, an ihren Enden bricht Höllenfeuer aus, dann rast ein Feuerring nach außen.', himmel: '#ff2000',
      schritte: [[0, 'spalt', { ding: 'lava', n: 3, r: 4, farben: ['#ff3a00', '#ffd040'], anteil: 0.5, ton: 'kLava' }], [0.85, 'welle', { ding: 'feuer', r: 4.2, farben: ['#ff4a10', '#ffd040'], anteil: 0.5 }]] },
  },
  eiszeit: {
    form: 'gletscher', spur: ['splitter', '#c8f4ff', '#80e0ff'],
    kunst: { name: 'Gletscherbruch', text: 'Drei Ringe aus riesigen Eiszacken brechen nacheinander hervor und zerspringen, dann hagelt es Eis.', himmel: '#80e0ff',
      schritte: [[0, 'stacheln', { ding: 'eis', n: 3, r: 3.6, farben: ['#a8e4ff', '#ffffff'], anteil: 0.8, gross: true, ton: 'kEis' }], [0.9, 'regen', { ding: 'eis', n: 8, r: 2.6, farben: ['#c8f4ff', '#80e0ff'], anteil: 0.3 }]] },
  },
  seelenschnitter: {
    form: 'sense', spur: ['seele', '#b060ff', '#f0d8ff'],
    kunst: { name: 'Seelenernte', text: 'Eine riesige Geistersense mäht um dich herum und reißt den Getroffenen die Seelen heraus, dann holt sie gegenläufig noch weiter aus.', himmel: '#7a30c0',
      schritte: [[0, 'schnitt', { ding: 'sense', r: 3.4, farben: ['#8a40e0', '#f0d8ff'], anteil: 0.6, ton: 'kSeele' }], [0.7, 'schnitt', { ding: 'sense', rueck: true, r: 4.2, farben: ['#5a20b0', '#ff9af0'], anteil: 0.5, vor: 0.12, ton: 'kSeele' }]] },
  },
  daemonenklinge: {
    form: 'daemon', spur: ['schatten', '#ff0030', '#2a0a10'],
    kunst: { name: 'Dämonenfürst', text: 'Ein Dämonenfürst erhebt sich hinter dir, seine Schwingen schlagen eine Druckwelle, rote Strahlen zerreißen das Land.', himmel: '#5a0010',
      schritte: [[0, 'wesen', { ding: 'schwingen', r: 3, farben: ['#2a0a10', '#ff0030'], anteil: 0.55, ton: 'kDaemon' }], [0.5, 'strahl', { ding: 'stern', n: 6, r: 4.2, farben: ['#ff0030', '#ffb0b0'], anteil: 0.55 }]] },
  },
  sternenfall: {
    form: 'sternklinge', spur: ['komet', '#fff0a0', '#80c0ff'],
    kunst: { name: 'Galaxienschnitt', text: 'Dein Hieb reißt den Himmel auf: Im Riss leuchtet das All, und aus ihm schießen Sternenklingen auf die Gegner.', himmel: '#2a2050',
      schritte: [[0, 'schnitt', { ding: 'riss', r: 3, farben: ['#80c0ff', '#fff0a0'], anteil: 0.5, element: 'stern', ton: 'kKosmos' }], [0.5, 'regen', { ding: 'sternklinge', n: 12, r: 3.2, quelle: 'riss', quelleR: 3.4, farben: ['#fff0a0', '#80c0ff'], anteil: 0.6 }]] },
  },

  // ================= Magier =================
  holzstab: {
    form: 'ast', geschoss: 'arkan', spur: ['funke', '#9a7cff', '#e8dcff'],
    kunst: { name: 'Weltenbrecher', text: 'Der Himmel verdunkelt sich, ein gigantischer Meteor schlägt ein.', alt: true },
  },
  kristallstab: {
    form: 'kristall', geschoss: 'kristall', spur: ['prisma', '#7ae0ff', '#e0fbff'],
    zauber: { art: 'boden', ding: 'erde', name: 'Erdstacheln', text: 'Felsstacheln mit Kristallspitzen reißen die Erde auf und laufen zum Gegner.' },
    kunst: { name: 'Prismasturz', text: 'Ein Kristallsiegel trinkt das Licht, Kristalle brechen hervor, ein Himmelsstrahl fällt in ein Riesenprisma und zerfällt in sechs kreisende Regenbogenstrahlen – dann zerspringt das Prisma.', himmel: '#40c0f0',
      schritte: [[0, 'sog', { ding: 'kristall', r: 2.8, dauer: 0.4, farben: ['#7ae0ff', '#ffffff'] }], [0.35, 'stacheln', { ding: 'kristall', n: 2, r: 2.8, farben: ['#7ae0ff', '#e0fbff'], anteil: 0.45 }], [0.6, 'strahl', { ding: 'prisma', n: 6, r: 4, farben: ['#7ae0ff', '#ffffff'], anteil: 0.5 }], [1.45, 'ausbruch', { ding: 'kristall', r: 2.8, farben: ['#7ae0ff', '#ffffff'], anteil: 0.45, dauer: 0.9 }]] },
  },
  glutstab: {
    form: 'glut', geschoss: 'feuerball', spur: ['flamme', '#ff8a30', '#fff0b0'],
    kunst: { name: 'Glutspirale', text: 'Eine glühende Spirale brennt sich in den Boden, zehn Feuersäulen schießen ihr nach – und in der Mitte bricht ein Vulkan aus.', himmel: '#ff4020',
      schritte: [[0, 'sog', { ding: 'glut', n: 10, r: 3, dauer: 0.5, farben: ['#ff4a10', '#ffd060'] }], [0.45, 'saeulen', { ding: 'feuer', n: 10, r: 3, spirale: true, farben: ['#ff4a10', '#fff0b0'], anteil: 0.9 }], [1.35, 'ausbruch', { ding: 'vulkan', r: 2.8, farben: ['#ff4a10', '#ffd060'], anteil: 0.6, dauer: 1.3 }]] },
  },
  eisstab: {
    form: 'eiszapfen', geschoss: 'eissplitter', spur: ['hagel', '#a0e8ff', '#ffffff'],
    zauber: { art: 'boden', ding: 'eis', name: 'Eisstacheln', text: 'Eisstacheln schießen nacheinander aus dem Boden und lassen eine Frostspur zurück.' },
    kunst: { name: 'Ewiger Winter', text: 'Die Luft gefriert, ein Schneesturm tobt, Eisbrocken stürzen herab – und zum Schluss erstarrt alles zu glitzerndem Eis.', himmel: '#60c8ff',
      schritte: [[0, 'sog', { ding: 'frost', r: 3, dauer: 0.4, farben: ['#a0e8ff', '#ffffff'] }], [0.3, 'wirbel', { ding: 'schneesturm', r: 2.8, farben: ['#a0e8ff', '#ffffff'], anteil: 0.3, dauer: 1.4, ohneKnall: true }], [0.5, 'regen', { ding: 'eis', n: 12, r: 2.8, farben: ['#a0e8ff', '#ffffff'], anteil: 0.7 }], [1.75, 'ausbruch', { ding: 'frost', r: 3, farben: ['#a0e8ff', '#ffffff'], anteil: 0.35, dauer: 0.9 }]] },
  },
  sturmstab: {
    form: 'gabel', geschoss: 'blitzkugel', spur: ['blitz', '#fff070', '#ffffff'],
    zauber: { art: 'blitz', name: 'Kettenblitz', text: 'Ein Blitz zuckt sofort zum Gegner und springt auf die nächsten über.' },
    kunst: { name: 'Orkanauge', text: 'Der Wind heult auf und zieht alles zusammen, ein Tornado voller Blitze reißt die Gegner hoch – dann zerbirst er in einer Blitz-Nova.', himmel: '#3a3a5a',
      schritte: [[0, 'sog', { ding: 'wind', r: 3, dauer: 0.4, farben: ['#c8d0e0', '#fff070'] }], [0.3, 'wirbel', { ding: 'tornado', r: 2.4, farben: ['#c8d0e0', '#fff070'], anteil: 0.3, dauer: 1.4, ohneKnall: true }], [0.6, 'gewitter', { n: 5, r: 2.4, farben: ['#fff070', '#ffffff'], anteil: 0.3 }], [1.6, 'ausbruch', { ding: 'sturm', r: 3, farben: ['#fff070', '#ffffff'], anteil: 0.3, dauer: 0.9 }]] },
  },
  sternenstab: {
    form: 'stern', geschoss: 'stern', spur: ['stern', '#ffd8ff', '#ff80e0'],
    kunst: { name: 'Sternschnuppenregen', text: 'Ein Sternbild leuchtet über dem Ziel auf, Dutzende Sternschnuppen regnen herab – zuletzt stürzt der hellste Stern als Nova ein.', himmel: '#2a1a4a',
      schritte: [[0, 'sog', { ding: 'sterne', r: 3, dauer: 0.5, farben: ['#ffd8ff', '#ff80e0'] }], [0.4, 'regen', { ding: 'stern', n: 20, r: 3.4, farben: ['#ffd8ff', '#ff80e0'], anteil: 1.4 }], [1.35, 'ausbruch', { ding: 'nova', fall: 0.35, r: 3.2, farben: ['#ff80e0', '#ffffff'], anteil: 0.5, dauer: 0.9 }]] },
  },
  knochenstab: {
    form: 'schaedel', geschoss: 'schaedel', spur: ['totenkopf', '#e8e0c8', '#ff5a3a'],
    zauber: { art: 'boden', ding: 'knochen', name: 'Knochenspieße', text: 'Knochenspieße mit glühenden Spitzen brechen aus dem Boden.' },
    kunst: { name: 'Totentanz', text: 'Die Gruft bricht auf, Skeletthände packen die Gegner – dann steigt ein riesiger Totenschädel aus der Erde, schreit und beißt zu.', himmel: '#4a2a1a',
      schritte: [[0, 'sog', { ding: 'gruft', r: 3, dauer: 0.45, farben: ['#e8e0c8', '#ff5a3a'] }], [0.35, 'haende', { ding: 'knochen', n: 9, r: 3, farben: ['#e8e0c8', '#ff5a3a'], anteil: 0.55 }], [1.1, 'totenkopf', { ding: 'schaedel', r: 3.4, farben: ['#e8e0c8', '#ff5a3a'], anteil: 0.7 }]] },
  },
  sumpfstab: {
    form: 'ranke', geschoss: 'giftblase', spur: ['blase', '#6ad050', '#d8ffc0'],
    zauber: { art: 'lache', name: 'Giftlache', text: 'Ein Giftklumpen platzt beim Gegner und hinterlässt eine brodelnde Lache.' },
    kunst: { name: 'Faulnebel', text: 'Der Boden wird zum Sumpf, giftige Ranken fesseln die Gegner, Faulnebel frisst sich durch sie – und entzündet sich zum Schluss in einer grünen Stichflamme.', himmel: '#3a4a20',
      schritte: [[0, 'sog', { ding: 'sumpf', r: 3, dauer: 0.4, farben: ['#3a8a20', '#9aff70'] }], [0.3, 'haende', { ding: 'ranke', n: 8, r: 3, farben: ['#3a8a20', '#6ad050'], anteil: 0.35 }], [0.5, 'nebel', { ding: 'faul', r: 3.2, dauer: 1.3, farben: ['#40e040', '#d8ffc0'], anteil: 0.45 }], [1.75, 'ausbruch', { ding: 'faul', r: 3, farben: ['#40e040', '#d8ffc0'], anteil: 0.35, dauer: 0.8 }]] },
  },
  vampirstab: {
    form: 'fledermaus', geschoss: 'blut', spur: ['fledermaus', '#d02040', '#ffa0b0'],
    kunst: { name: 'Nacht der Vampire', text: 'Ein Schwarm Fledermäuse kreist über dem Ziel und stürzt sich auf die Gegner – dann fließt ihr Blut in Strömen zu dir und heilt dich.', himmel: '#2a0a14',
      schritte: [[0, 'sog', { ding: 'schwarm', r: 3, dauer: 0.45, farben: ['#2a0a14', '#ff3050'] }], [0.4, 'wesen', { ding: 'fledermaus', n: 14, r: 3.6, farben: ['#2a0a14', '#ff3050'], anteil: 1.05, heilt: 1 }], [1.7, 'ausbruch', { ding: 'blut', r: 3.4, farben: ['#c01030', '#ff8a9a'], anteil: 0.6, heilt: 2, dauer: 0.9 }]] },
  },
  muenzstab: {
    form: 'muenze', geschoss: 'muenze', spur: ['muenze', '#ffd040', '#fff8c0'],
    kunst: { name: 'Schatzkammer', text: 'Goldglanz sammelt sich um dich, ein Münzwirbel kreist und fliegt nach außen – dann kracht eine riesige Goldmünze herab und lässt Gold liegen.', himmel: '#7a5a20',
      schritte: [[0, 'sog', { ding: 'gold', r: 2.6, dauer: 0.4, amSpieler: true, farben: ['#ffd040', '#fff8c0'] }], [0.3, 'kreis', { ding: 'muenze', n: 12, r: 2, farben: ['#ffd040', '#fff8c0'], anteil: 0.7, dauer: 1.1, wurf: true }], [1.3, 'ausbruch', { ding: 'gold', fall: 0.35, r: 3, farben: ['#ffd040', '#fff8c0'], anteil: 0.7, gold: true, dauer: 0.9 }]] },
  },
  gewitterstab: {
    form: 'wolke', geschoss: 'gewitter', spur: ['regen', '#a0c0ff', '#e0f060'],
    zauber: { art: 'blitz', himmel: true, name: 'Himmelsblitz', text: 'Der Blitz fällt aus dem Himmel auf das Ziel und springt weiter.' },
    kunst: { name: 'Zorn des Himmels', text: 'Schwarze Wolken ballen sich über dem Ziel, ein Blitz nach dem anderen schlägt ein – zum Schluss spaltet eine Blitzsäule den Himmel.', himmel: '#1a1a3a',
      schritte: [[0, 'sog', { ding: 'wolke', r: 3.2, dauer: 0.45, farben: ['#e0f060', '#a0c0ff'] }], [0.35, 'gewitter', { n: 12, r: 3.6, farben: ['#e0f060', '#ffffff'], anteil: 0.5, lang: true }], [1.35, 'strahl', { ding: 'himmel', n: 1, r: 1.6, farben: ['#e0f060', '#ffffff'], anteil: 0.35 }], [1.5, 'ausbruch', { ding: 'donner', r: 2.8, farben: ['#e0f060', '#ffffff'], anteil: 0.3, dauer: 0.9 }]] },
  },
  phoenixstab: {
    form: 'feder', geschoss: 'phoenix', spur: ['feder', '#ff7a20', '#fff0a0'],
    kunst: { name: 'Phönixflug', text: 'Ein Flammensiegel lodert auf, ein riesiger Feuervogel steigt hinter dir empor, lässt brennende Federn regnen und stürzt sich ins Ziel – aus der Glut wird er neu geboren und heilt dich.', himmel: '#ff3a10',
      schritte: [[0, 'sog', { ding: 'flamme', r: 2.8, dauer: 0.4, farben: ['#ff7a20', '#fff0a0'] }], [0.3, 'wesen', { ding: 'phoenix', r: 3, farben: ['#ff7a20', '#fff0a0'], anteil: 0.5 }], [0.7, 'regen', { ding: 'feder', n: 12, r: 2.8, farben: ['#ff7a20', '#ffe070'], anteil: 0.5 }], [1.5, 'ausbruch', { ding: 'phoenix', r: 3.3, farben: ['#ff7a20', '#fff0a0'], anteil: 0.65, heilt: 2, dauer: 1.1 }]] },
  },
  frostkrone: {
    form: 'krone', geschoss: 'flocke', spur: ['eisstern', '#b0f0ff', '#ffffff'],
    zauber: { art: 'boden', ding: 'eis', breit: 3, name: 'Eisfächer', text: 'Drei Reihen Eisstacheln brechen fächerförmig hervor.' },
    kunst: { name: 'Eiskrone', text: 'Eine Krone aus Eis senkt sich vom Himmel, riesige Eiszacken wachsen als Krone um das Ziel – dann zerspringt sie zu glitzerndem Diamantstaub.', himmel: '#60d0ff',
      schritte: [[0, 'sog', { ding: 'krone', r: 2.2, dauer: 0.55, farben: ['#b0f0ff', '#ffffff'] }], [0.5, 'stacheln', { ding: 'eis', n: 1, r: 2.2, krone: true, farben: ['#b0f0ff', '#ffffff'], anteil: 0.7, gross: true }], [1.3, 'ausbruch', { ding: 'diamant', r: 3.6, farben: ['#b0f0ff', '#ffffff'], anteil: 0.8, dauer: 1 }]] },
  },
  seelenfackel: {
    form: 'fackel', geschoss: 'geist', spur: ['irrlicht', '#c070ff', '#f8e0ff'],
    kunst: { name: 'Seelenflut', text: 'Ein Tor ins Totenreich öffnet sich, zwölf Geister brechen heraus und jagen jeden Gegner, Seelensäulen lodern – zuletzt fahren alle Seelen in einem Sturm zum Himmel.', himmel: '#2a1440',
      schritte: [[0, 'sog', { ding: 'tor', r: 2.4, dauer: 0.5, farben: ['#c070ff', '#f8e0ff'] }], [0.4, 'wesen', { ding: 'geist', n: 12, r: 4, farben: ['#c070ff', '#f8e0ff'], anteil: 0.95 }], [1, 'saeulen', { ding: 'seele', n: 6, r: 2, farben: ['#c070ff', '#ffffff'], anteil: 0.3 }], [1.65, 'ausbruch', { ding: 'seelen', r: 3.4, farben: ['#c070ff', '#f8e0ff'], anteil: 0.4, dauer: 0.9 }]] },
  },
  hoellenauge: {
    form: 'auge', geschoss: 'auge', spur: ['auge', '#ff3020', '#ffd0a0'],
    zauber: { art: 'strahl', name: 'Höllenstrahl', text: 'Ein glühender Strahl brennt sofort durch alle Gegner in einer Linie.' },
    kunst: { name: 'Höllenblick', text: 'Der Himmel reißt auf, ein riesiges Auge öffnet sich und brennt mit seinem Blick eine glühende Spur ins Land – zuletzt starrt es auf die Mitte und alles geht in Flammen auf.', himmel: '#3a0008',
      schritte: [[0, 'wesen', { ding: 'auge', r: 2, dauer: 2.1, blick: 0.55, farben: ['#ff3020', '#ffd0a0'], anteil: 0.1 }], [0.55, 'strahl', { ding: 'laser', n: 1, r: 4.2, farben: ['#ff3020', '#ffd0a0'], anteil: 0.9 }], [1.65, 'ausbruch', { ding: 'hoelle', r: 3.4, farben: ['#ff3020', '#ffd0a0'], anteil: 0.6, dauer: 0.9 }]] },
  },
  kosmosstab: {
    form: 'kosmos', geschoss: 'planet', spur: ['galaxie', '#a0b0ff', '#ffe0ff'],
    kunst: { name: 'Urknall', text: 'Ein schwarzes Loch mit glühender Scheibe verschluckt das Licht und saugt alles an, schrumpft zu einem Punkt – und explodiert im Urknall zu einer neuen Galaxie.', himmel: '#05010f',
      schritte: [[0, 'wirbel', { ding: 'schwarzloch', r: 3, farben: ['#140a30', '#a0b0ff'], anteil: 0.4, dauer: 1.6 }], [1.5, 'ausbruch', { ding: 'urknall', r: 4.4, farben: ['#a0b0ff', '#ffe0ff'], anteil: 0.5, dauer: 1.2 }]] },
  },
};

/** Stil einer Waffe (mit Ersatz für unbekannte Waffen). */
export function kunstVon(id) {
  return WAFFEN_KUNST[id] ?? WAFFEN_KUNST.holzstab;
}
