// Welche Zeichen in einer Karte welches Feld ("Tile") bedeuten.
// solid: true = man kann nicht drüberlaufen.  encounter: true = hier tauchen wilde Monster auf.
//
// Draußen
//   .  Gras            ,  Weg             #  Baum (Rand)       ~  Wasser        -  Sand
//   f  Blumen          G  hohes Gras      S  Schild            P  Podest (Start-Monster)
// Häuser (4 Felder breit: oberste Dachreihe, untere Dachreihe, Wand mit Tür)
//   R / r / M   grünes Dach (Pflegehaus): oben / unten / unten mit Mond-Zeichen
//   B / b / C   blaues Dach (Laden):     oben / unten / unten mit Münz-Zeichen
//   Y / y       gelbes Dach (Wohnhaus):  oben / unten
//   N / n / O   violettes Dach (Arena):  oben / unten / unten mit Blatt-Zeichen
//   H  Wand mit Fenster      D  Tür (begehbar, führt in den Innenraum)
// Innenräume
//   _  Boden     w  Innenwand    K  Theke     Z  Heilgerät    Q  Computer
//   E  Regal     p  Pflanze      X  Fußmatte am Ausgang (begehbar)
// Wald und Höhle
//   "  Waldboden     t  Kiefer      ^  Felswand     :  Höhlenboden (hier sind Monster)
//   *  Kristall      A  Höhleneingang / -ausgang (begehbar)      V  Fusions-Altar
// Sperren (nur mit der passenden Fähigkeit begehbar, siehe data/world/abilities.js)
//   u  Busch (Sichel)    o  Felsbrocken (Kraftring)    l  Felswand (Kletterhaken)
//   W  Wasserweg (Floß)  L  Lava (Aschenschuhe)
// Sonstiges
//   T  Fundstück am Boden (Ball): verschwindet nach dem Aufheben
//   2  Beerenbusch (A pflückt Beeren; src/systems/beeren/beeren.js)
// Wildnis (Routen und Höhlen aus src/world/wildnis.js)
//   j  Felsvorsprung: von oben kommend springt man hinunter (Einbahn)     z  Holzzaun     v  Leiter (Höhle, Stockwerk wechseln)
// Arena: 1 Hecke, 3 Sperre, 4 Eis, 5 6 7 8 Wind (hoch, runter, links, rechts), 9 Flammen/Steinschlag, 0 Spiegel, $ Vorhang

export const TILE_INFO = {
  '.': { name: 'grass', solid: false },
  ',': { name: 'path', solid: false },
  '#': { name: 'tree', solid: true },
  '~': { name: 'water', solid: true },
  '-': { name: 'sand', solid: false },
  f: { name: 'flower', solid: false },
  G: { name: 'tallgrass', solid: false, encounter: true },
  S: { name: 'sign', solid: true },
  P: { name: 'pedestal', solid: true },

  R: { name: 'roofGreen', solid: true },
  r: { name: 'eaveGreen', solid: true },
  M: { name: 'eaveGreenMoon', solid: true },
  B: { name: 'roofBlue', solid: true },
  b: { name: 'eaveBlue', solid: true },
  C: { name: 'eaveBlueCoin', solid: true },
  Y: { name: 'roofYellow', solid: true },
  y: { name: 'eaveYellow', solid: true },
  N: { name: 'roofPurple', solid: true },
  n: { name: 'eavePurple', solid: true },
  O: { name: 'eavePurpleBadge', solid: true },
  H: { name: 'wall', solid: true },
  D: { name: 'door', solid: false },

  _: { name: 'floor', solid: false },
  w: { name: 'innerWall', solid: true },
  K: { name: 'counter', solid: true },
  Z: { name: 'healer', solid: true },
  Q: { name: 'computer', solid: true },
  E: { name: 'shelf', solid: true },
  p: { name: 'plant', solid: true },
  X: { name: 'mat', solid: false },

  '"': { name: 'forestFloor', solid: false },
  t: { name: 'pine', solid: true },
  '^': { name: 'rock', solid: true },
  ':': { name: 'caveFloor', solid: false, encounter: true },
  '*': { name: 'crystal', solid: true },
  A: { name: 'caveDoor', solid: false },
  V: { name: 'altar', solid: true },

  u: { name: 'bush', solid: true, requires: 'sichel' },
  o: { name: 'boulder', solid: true, requires: 'kraftring' },
  l: { name: 'cliff', solid: true, requires: 'kletterhaken' },
  W: { name: 'rapids', solid: true, requires: 'floss' },
  L: { name: 'lava', solid: true, requires: 'aschenschuhe' },
  d: { name: 'deepwater', solid: true, requires: 'taucherglocke' },
  T: { name: 'itemBall', solid: true },

  // Gelände der späten Gebiete
  '=': { name: 'planks', solid: false },                       // Holzsteg (Nebelmoor)
  m: { name: 'moor', solid: false, encounter: true },          // Moorboden: wilde Monster
  i: { name: 'snow', solid: false },                           // festgetretener Schnee (Wege, Frostzinne)
  e: { name: 'deepSnow', solid: false, encounter: true, slow: true },   // Tiefschnee: wilde Monster, man kommt nur langsam voran
  a: { name: 'ash', solid: false, encounter: true },           // Asche (Aschendorf, Nachtgipfel)
  k: { name: 'ruinFloor', solid: false },                      // Ruinenboden (Aeternum)
  q: { name: 'ruinPillar', solid: true },                      // Ruinensäule
  h: { name: 'hotspring', solid: true },                       // heiße Quelle

  // Rätsel-Felder (Bodenschalter, Sperren, Eis; früher in den Arenen)
  1: { name: 'hedge', solid: true },                           // Hecke
  3: { name: 'barrier', solid: true },                         // Sperre (Strom oder Schatten, je nach Karte)
  4: { name: 'ice', solid: false, slide: true },               // Glatteis: man rutscht, bis etwas im Weg ist
  5: { name: 'windUp', solid: false, push: 'up' },             // Windband: schiebt in Pfeilrichtung
  6: { name: 'windDown', solid: false, push: 'down' },
  7: { name: 'windLeft', solid: false, push: 'left' },
  8: { name: 'windRight', solid: false, push: 'right' },
  9: { name: 'jet', solid: false, hazard: true },              // Flammenstoß / Steinschlag im Takt: wer drauftritt, wird zurückgeworfen
  0: { name: 'mirror', solid: false },                         // Spukspiegel (Tür innerhalb der Karte)
  $: { name: 'curtain', solid: true },
  2: { name: 'berrybush', solid: true, berry: true },
  j: { name: 'ledge', solid: true, ledge: 'down' },             // Felsvorsprung: nur nach unten überspringbar
  z: { name: 'fence', solid: true },                           // Holzzaun
  // Möbel in Häusern (src/world/hausbau.js)
  c: { name: 'bed', solid: true },                             // Bett
  g: { name: 'table', solid: true },                           // Tisch
  F: { name: 'tv', solid: true },                              // Fernseher
  I: { name: 'stove', solid: true },                           // Herd
  J: { name: 'sofa', solid: true },                            // Sofa
  x: { name: 'rug', solid: false },                            // Teppich
  U: { name: 'stairs', solid: false },                         // Treppe ins andere Stockwerk
  s: { name: 'runenstein', solid: true },                        // Runenstein (Frostheiligtum), mit A lesen
  v: { name: 'ladder', solid: false },
  // Dungeons (Abenteuer-Modus, z. B. data/maps/wurzeltempel.js)
  '!': { name: 'chest', solid: true },                         // Truhe (A öffnet sie)
  '&': { name: 'chestOpen', solid: true },                     // offene Truhe (zeigt die Welt statt '!', wenn sie geleert ist)
  '+': { name: 'lockedDoor', solid: true },
  // Heimatdorf (src/dorf/dorf.js, data/dorf/bauplaene.js)
  'Ω': { name: 'portal', solid: true },                        // Portal zwischen Dörfern und Spielwelt (A)
  'κ': { name: 'marktkiste', solid: true },                    // Marktkiste: Ernte verkaufen, Saat kaufen
  'Ð': { name: 'dorfTuer', solid: true },                      // Tür eines Dorfgebäudes (A öffnet das Menü)
  'Ŧ': { name: 'farmtruhe', solid: true },                      // Farmtruhe vor der Scheune: hier legt der Bauer die Ernte hinein
  'Ȧ': { name: 'amboss', solid: true },                         // Amboss vor der Zwergenschmiede
  'ƛ': { name: 'schmiedekiste', solid: true },                  // Schmiedekiste: Erz und Eisen für den Zwergenschmied
  'Ȿ': { name: 'schmiedeBau', solid: true },                    // Zwergenschmiede (wird als ein großes Bild darübergemalt)
  'ä': { name: 'acker', solid: true },                         // Acker (A: säen, ernten)
  'ö': { name: 'beetRot', solid: true },
  'ü': { name: 'beetGelb', solid: true },
  'ß': { name: 'beetBlau', solid: true },
  'é': { name: 'beetRosa', solid: true },
  'è': { name: 'tree', solid: true },                          // gepflanzter Baum
  'à': { name: 'laterne', solid: true },
  'ç': { name: 'bank', solid: true },
  'ñ': { name: 'brunnen', solid: true },
  // Dorf-Deko (Paket Gestalten, Bilder in src/dorf/dekobild.js)
  'ǎ': { name: 'steinweg', solid: false },
  'ǐ': { name: 'ziegelweg', solid: false },
  'ǒ': { name: 'holzsteg', solid: false },
  'ǔ': { name: 'kiesweg', solid: false },
  'ǟ': { name: 'sandboden', solid: false },
  'ǡ': { name: 'trittsteine', solid: false },
  'ǣ': { name: 'hecke', solid: true },
  'ǥ': { name: 'obstApfel', solid: true },
  'ǧ': { name: 'obstKirsche', solid: true },
  'ǩ': { name: 'dekoBusch', solid: true },
  'ǫ': { name: 'sonnenblumen', solid: true },
  'ǭ': { name: 'kuerbisDeko', solid: true },
  'ǯ': { name: 'blumentopf', solid: true },
  'ǰ': { name: 'rosenbogen', solid: false },
  'ǳ': { name: 'picknickdecke', solid: false },
  'ǵ': { name: 'gartentisch', solid: true },
  'ǹ': { name: 'schaukel', solid: true },
  'ǻ': { name: 'lagerfeuer', solid: true },
  'ǽ': { name: 'briefkasten', solid: true },
  'ǿ': { name: 'strohballen', solid: true },
  'ȁ': { name: 'fass', solid: true },
  'ȃ': { name: 'vogelhaus', solid: true },
  'ȅ': { name: 'lichterkette', solid: true },
  'ȇ': { name: 'steinlaterne', solid: true },
  'ȉ': { name: 'fackel', solid: true },
  'ȋ': { name: 'statue', solid: true },
  'ȍ': { name: 'herzhecke', solid: true },
  'ȏ': { name: 'fahne', solid: true },
  'ȑ': { name: 'sonnenuhr', solid: true },
  'ȓ': { name: 'schneemann', solid: true },
  'ȕ': { name: 'springbrunnen', solid: true },
  'ȗ': { name: 'vogelbad', solid: true },
  'ș': { name: 'felsen', solid: true },
  'ț': { name: 'steinmauer', solid: true },
  'ȝ': { name: 'seerose', solid: true },
  'ȟ': { name: 'bruecke', solid: false },
  'ȡ': { name: 'gartentor', solid: false },
  // Paket Dorf wächst: Windmühle, Gewächshaus, Auftragstafel, Rohstoffe aus dem gekauften Land, Belohnungs-Deko
  'ȣ': { name: 'muehleBau', solid: true },
  'ȥ': { name: 'glashausBau', solid: true },
  'ȩ': { name: 'auftragstafel', solid: true },
  'ȫ': { name: 'holzstamm', solid: true },
  'ȭ': { name: 'baumstumpf', solid: false },
  'Ⱥ': { name: 'muschel', solid: false },
  'Ȼ': { name: 'muschelLeer', solid: false },
  'ȼ': { name: 'kristall', solid: true },
  'Ƚ': { name: 'kristallLeer', solid: false },
  'Ʉ': { name: 'eaveYellowHonig', solid: true },
  'Ʌ': { name: 'eavePurpleLeinen', solid: true },
  'ɀ': { name: 'landSchild', solid: true },
  'Ɇ': { name: 'goldstatue', solid: true },
  'Ɏ': { name: 'projektplatz', solid: true },
  'ȯ': { name: 'eaveBlueWolle', solid: true },
  'ȱ': { name: 'eaveBrownTrueffel', solid: true },
  'ȳ': { name: 'tierkorb', solid: true },
  'Ḭ': { name: 'runenstein', solid: true },                     // Klasse wählen: Krieger oder Magier
  'Ⱬ': { name: 'dungeonportal', solid: true },                  // Dämonenportal im Heimatdorf: in den Vorraum des Dungeons (A)
  // ---- Dungeon der zehn Kammern (data/maps/dungeon.js) ----
  'Ɖ': { name: 'dgBoden', solid: false },                       // dunkler Steinboden (Farbe je Kammer: map.dgFarbe)
  'Ɗ': { name: 'dgWand', solid: true },                         // Ziegelwand
  'Ǝ': { name: 'dgFeuer', solid: true },                        // Feuerschale (Licht)
  'Ə': { name: 'dgLava', solid: true },                         // Lava (nur zum Ansehen, nicht betretbar)
  'Ɛ': { name: 'dgRune', solid: false },                        // leuchtender Runenkreis im Boden
  'Ƒ': { name: 'dgKnochen', solid: false },                     // Knochen am Boden
  'Ɠ': { name: 'dgTor', solid: true },                          // Dämonentor, verschlossen (öffnet sich, wenn die Kammer leer ist)
  'Ɣ': { name: 'dgTorOffen', solid: false },                    // Dämonentor, offen
  'Ɩ': { name: 'dgTeppich', solid: false },                     // roter Teppich (Bossweg)
  'Ɨ': { name: 'dgStatue', solid: true },                       // Dämonenstatue
  'Ƙ': { name: 'dgAbgrund', solid: true },                      // Abgrund
  'ƙ': { name: 'dgLager', solid: true },                        // Lagertruhe im Vorraum (A)
  'ƚ': { name: 'dgBrunnen', solid: true },                      // Heilbrunnen im Vorraum (A)
  'Ɯ': { name: 'dgPlatte', solid: false },                      // Druckplatte: beide zugleich gedrückt = Geheimtruhe (src/abenteuer/dungeon.js)
  // Haus von innen (Heimatdorf): Möbel aus data/dorf/moebel.js, Bilder in src/dorf/moebelbild.js
  'Ḁ': { name: 'doppelbett', solid: true },
  'ḁ': { name: 'sessel', solid: true },
  'Ḃ': { name: 'stuhl', solid: true },
  'ḃ': { name: 'couchtisch', solid: true },
  'Ḅ': { name: 'kleiderschrank', solid: true },
  'ḅ': { name: 'kommode', solid: true },
  'Ḇ': { name: 'klavier', solid: true },
  'ḇ': { name: 'kuehlschrank', solid: true },
  'Ḉ': { name: 'spuele', solid: true },
  'ḉ': { name: 'stehlampe', solid: true },
  'Ḋ': { name: 'kerzen', solid: true },
  'ḋ': { name: 'kamin', solid: true },
  'Ḍ': { name: 'aquarium', solid: true },
  'ḍ': { name: 'teddy', solid: true },
  'Ḏ': { name: 'vase', solid: true },
  'ḏ': { name: 'globus', solid: true },
  'Ḑ': { name: 'lichterbaum', solid: true },
  'ḑ': { name: 'wandbild', solid: true },
  'Ḓ': { name: 'herzbild', solid: true },
  'ḓ': { name: 'fotorahmen', solid: true },
  'Ḕ': { name: 'wanduhr', solid: true },
  'ḕ': { name: 'fenster', solid: true },
  'Ḗ': { name: 'wandregal', solid: true },
  'ḗ': { name: 'girlande', solid: true },
  'Ḙ': { name: 'teppichBlau', solid: false },
  'ḙ': { name: 'rundteppich', solid: false },
  'Ḛ': { name: 'herzteppich', solid: false },
  'ḛ': { name: 'sammelregal', solid: true },
  'Ḝ': { name: 'vitrine', solid: true },
  'ḝ': { name: 'moebelkiste', solid: true },
  // Schätze aus der Abenteuer-Welt (data/dorf/schaetze.js): Dorf-Deko und Möbel
  'Ḟ': { name: 'ritterstatue', solid: true },
  'ḟ': { name: 'edelbrunnen', solid: true },
  'Ḡ': { name: 'rubinlaterne', solid: true },
  'ḡ': { name: 'zauberturm', solid: true },
  'Ḣ': { name: 'ritterruestung', solid: true },
  'ḣ': { name: 'knochenhelm', solid: true },
  'Ḥ': { name: 'schatztruhe', solid: true },
  'ḥ': { name: 'schatzkarte', solid: true },
  'Ḧ': { name: 'drachenei', solid: true },
  'ḧ': { name: 'eiskristall', solid: true },
  'Ḩ': { name: 'kristallkugel', solid: true },
  'ḩ': { name: 'edellampe', solid: true },
  'Ḫ': { name: 'sternenkrone', solid: true },
  'ḫ': { name: 'gebaeudeBau', solid: true },                    // Bäckerei, Scheune, Hühner- und Kuhstall (großes Bild aus src/dorf/gebaeudebild.js)
  'ɏ': { name: 'herzbank', solid: true },
  'Ɍ': { name: 'maibaum', solid: true },
  'ɍ': { name: 'freundschaftsbaum', solid: true },
  'ɇ': { name: 'herzbrunnen', solid: true },
  'Ɉ': { name: 'sternlaterne', solid: true },
  'ɉ': { name: 'regenbogen', solid: false },
  'Ɋ': { name: 'kristallbaum', solid: true },
  'ɋ': { name: 'palme', solid: true },
  'ê': { name: 'erz', solid: true },                           // Erzfelsen (A: abbauen)
  'ë': { name: 'geroell', solid: false },                      // abgebauter Erzfelsen, wächst nach
  'Ŕ': { name: 'roofRed', solid: true },
  'ŕ': { name: 'eaveRed', solid: true },
  'Ƀ': { name: 'roofBrown', solid: true },
  'ƀ': { name: 'eaveBrown', solid: true },
  'Ś': { name: 'roofStone', solid: true },
  'ś': { name: 'eaveStone', solid: true },
  'ǝ': { name: 'eaveRedEi', solid: true },
  'ǜ': { name: 'eaveBrownMilch', solid: true },
  'ǚ': { name: 'eaveRedWeizen', solid: true },
  'ǘ': { name: 'eaveYellowBrot', solid: true },
  'ǖ': { name: 'eaveStoneAmboss', solid: true },                    // verschlossene Tür: A mit einem kleinen Schlüssel öffnet sie                         // Leiter in der Höhle (Tür zum anderen Stockwerk)           // Beerenbusch: A pflückt, nach einer Weile wachsen neue                         // Perlenvorhang
  // Zierde der Welt (data/maps/zierde.js, Bilder: src/world/zierdebild.js)
  'Φ': { name: 'prunkbrunnen', solid: true },                   // Prunkbrunnen, 3x3 Felder, Mitte der Zufluchten
  'λ': { name: 'elbenlampe', solid: true },                     // silberne Laterne der Elben mit Mondsteinkugel
  'ν': { name: 'mondblumen', solid: false },                    // leuchtende Mondblumen (begehbar)
  'ψ': { name: 'elbenstatue', solid: true },
  'β': { name: 'kohlebecken', solid: true },                    // Feuerschale der Zwerge
  'ζ': { name: 'zwergenstatue', solid: true },
  'ε': { name: 'erzlore', solid: true },                        // Grubenwagen voller Erz
  'θ': { name: 'blumenkuebel', solid: true },
  'η': { name: 'parkbank', solid: true },
  'ω': { name: 'knochenpfahl', solid: true },                   // Kriegspfahl der Orks
  // Tempel der Völker (data/maps/tempel.js, Bilder: src/world/tempelbild.js)
  'Ж': { name: 'tempelboden', solid: false },
  'З': { name: 'tempelwand', solid: true },
  'И': { name: 'tempelfenster', solid: true },
  'Й': { name: 'kirchenbank', solid: true },
  'К': { name: 'tempelsaeule', solid: true },
  'Л': { name: 'tempelaltar', solid: true },
  'М': { name: 'opferschale', solid: true },
  'Н': { name: 'tempelteppich', solid: false },
  'Щ': { name: 'thron', solid: true },                           // Paläste der Völker (data/maps/palast.js)
  'Ы': { name: 'wandbanner', solid: true },
  'Ь': { name: 'thronstufe', solid: true },
  'Ъ': { name: 'thronsitz', solid: false },                      // dort sitzt der Herrscher (eine Figur, also trotzdem nicht begehbar)
  'Ѕ': { name: 'mauerNord', solid: true },                       // Stadtmauern (data/maps/stadtmauer.js, src/world/stadtmauerbild.js)
  'І': { name: 'mauerSued', solid: true },
  'Ї': { name: 'mauerWest', solid: true },
  'Ј': { name: 'mauerOst', solid: true },
  'Ќ': { name: 'mauerTurm', solid: true },
  'Љ': { name: 'torNord', solid: false },
  'Њ': { name: 'torSued', solid: false },
  'Ћ': { name: 'torSeite', solid: false },
  'Ё': { name: 'palastturm', solid: true },                      // Palast von außen (src/world/palastbild.js)
  'Ђ': { name: 'palastmauer', solid: true },
  'Ѓ': { name: 'palasttor', solid: false },
  // Burg um das Heimatdorf (src/dorf/burgbild.js)
  'П': { name: 'burgmauer', solid: true },
  'Ф': { name: 'burgturm', solid: true },
  'Ц': { name: 'burgtor', solid: false },
  'Ч': { name: 'pflaster', solid: false },
  'Ш': { name: 'marktstand', solid: true },
};
