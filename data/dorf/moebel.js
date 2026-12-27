// Haus von innen: Möbel, Tapeten, Böden und das Sammelregal (Logik in src/dorf/haus.js, Bilder in src/dorf/moebelbild.js).
//
// Möbel:   name, preis (Münzen), b/h = Größe in Feldern, bild = Name des Bildes (data/maps/tiles.js),
//          wand = hängt an der Wand (nur in der Wandreihe), begehbar = Teppich (man läuft drüber),
//          sitz = man kann sich draufsetzen, regal = so viele Schätze passen hinein, gruppe = Reihe im Katalog,
//          kosten = braucht auch Edelsteine, fund = gibt es nicht zu kaufen, nur unterwegs zu finden (data/dorf/schaetze.js).
// Gekaufte Möbel kommen erst ins Lager; aufstellen, verschieben und wegräumen kostet nichts.

export const MOEBEL_GRUPPEN = ['Wohnen', 'Küche', 'Deko', 'An der Wand', 'Teppiche', 'Sammeln', 'Schätze'];

export const MOEBEL = {
  // ---------- Wohnen ----------
  bett: { name: 'Bett', preis: 120, b: 1, h: 1, bild: 'bed', gruppe: 'Wohnen', text: 'Hier ruhst du dich aus.' },
  doppelbett: { name: 'Doppelbett', preis: 350, b: 2, h: 2, bild: 'doppelbett', gruppe: 'Wohnen', text: 'Groß genug für zwei.' },
  sofa: { name: 'Sofa', preis: 180, b: 2, h: 1, bild: 'sofa', sitz: true, gruppe: 'Wohnen', text: 'Zu zweit draufsetzen ist am schönsten.' },
  sessel: { name: 'Sessel', preis: 90, b: 1, h: 1, bild: 'sessel', sitz: true, gruppe: 'Wohnen' },
  stuhl: { name: 'Stuhl', preis: 40, b: 1, h: 1, bild: 'stuhl', sitz: true, gruppe: 'Wohnen' },
  tisch: { name: 'Esstisch', preis: 100, b: 2, h: 1, bild: 'table', gruppe: 'Wohnen' },
  couchtisch: { name: 'Couchtisch', preis: 60, b: 1, h: 1, bild: 'couchtisch', gruppe: 'Wohnen' },
  kleiderschrank: { name: 'Kleiderschrank', preis: 150, b: 1, h: 1, bild: 'kleiderschrank', gruppe: 'Wohnen', text: 'Darin ziehst du dich um (Figur ändern).' },
  kommode: { name: 'Kommode', preis: 90, b: 1, h: 1, bild: 'kommode', gruppe: 'Wohnen' },
  fernseher: { name: 'Fernseher', preis: 250, b: 1, h: 1, bild: 'tv', gruppe: 'Wohnen' },
  buecherregal: { name: 'Bücherregal', preis: 120, b: 1, h: 1, bild: 'shelf', gruppe: 'Wohnen' },
  klavier: { name: 'Klavier', preis: 600, b: 2, h: 1, bild: 'klavier', gruppe: 'Wohnen', text: 'Antippen spielt eine kleine Melodie.' },
  // ---------- Küche ----------
  herd: { name: 'Herd', preis: 200, b: 1, h: 1, bild: 'stove', gruppe: 'Küche', text: 'Hier kochst du Suppen und Snacks.' },
  kuehlschrank: { name: 'Kühlschrank', preis: 180, b: 1, h: 1, bild: 'kuehlschrank', gruppe: 'Küche' },
  spuele: { name: 'Spüle', preis: 120, b: 1, h: 1, bild: 'spuele', gruppe: 'Küche' },
  // ---------- Deko ----------
  zimmerpflanze: { name: 'Zimmerpflanze', preis: 50, b: 1, h: 1, bild: 'plant', gruppe: 'Deko' },
  stehlampe: { name: 'Stehlampe', preis: 80, b: 1, h: 1, bild: 'stehlampe', gruppe: 'Deko', text: 'Leuchtet am Abend.' },
  kerzen: { name: 'Kerzen', preis: 35, b: 1, h: 1, bild: 'kerzen', gruppe: 'Deko', text: 'Flackern gemütlich.' },
  kamin: { name: 'Kamin', preis: 700, b: 1, h: 1, bild: 'kamin', gruppe: 'Deko', text: 'Ein knisterndes Feuer.' },
  aquarium: { name: 'Aquarium', preis: 450, b: 1, h: 1, bild: 'aquarium', gruppe: 'Deko', text: 'Darin schwimmen Fische aus deinem Sammelbuch.' },
  teddy: { name: 'Teddybär', preis: 60, b: 1, h: 1, bild: 'teddy', gruppe: 'Deko' },
  vase: { name: 'Blumenvase', preis: 45, b: 1, h: 1, bild: 'vase', gruppe: 'Deko' },
  globus: { name: 'Globus', preis: 150, b: 1, h: 1, bild: 'globus', gruppe: 'Deko' },
  festbaum: { name: 'Lichterbaum', preis: 400, b: 1, h: 1, bild: 'lichterbaum', gruppe: 'Deko', text: 'Ein kleiner Tannenbaum mit bunten Lichtern.' },
  // ---------- An der Wand ----------
  wandbild: { name: 'Landschaftsbild', preis: 80, b: 1, h: 1, bild: 'wandbild', wand: true, gruppe: 'An der Wand' },
  herzbild: { name: 'Herzbild', preis: 80, b: 1, h: 1, bild: 'herzbild', wand: true, gruppe: 'An der Wand' },
  fotorahmen: { name: 'Foto von euch', preis: 60, b: 1, h: 1, bild: 'fotorahmen', wand: true, gruppe: 'An der Wand' },
  wanduhr: { name: 'Wanduhr', preis: 120, b: 1, h: 1, bild: 'wanduhr', wand: true, gruppe: 'An der Wand', text: 'Zeigt die echte Uhrzeit.' },
  fenster: { name: 'Fenster', preis: 100, b: 1, h: 1, bild: 'fenster', wand: true, gruppe: 'An der Wand', text: 'Draußen siehst du, ob Tag oder Nacht ist.' },
  wandregal: { name: 'Wandregal', preis: 70, b: 1, h: 1, bild: 'wandregal', wand: true, gruppe: 'An der Wand' },
  girlande: { name: 'Girlande', preis: 50, b: 1, h: 1, bild: 'girlande', wand: true, gruppe: 'An der Wand' },
  // ---------- Teppiche ----------
  teppich_rot: { name: 'Roter Teppich', preis: 150, b: 3, h: 2, bild: 'rug', begehbar: true, gruppe: 'Teppiche' },
  teppich_blau: { name: 'Blauer Teppich', preis: 150, b: 3, h: 2, bild: 'teppichBlau', begehbar: true, gruppe: 'Teppiche' },
  rundteppich: { name: 'Runder Teppich', preis: 120, b: 2, h: 2, bild: 'rundteppich', begehbar: true, gruppe: 'Teppiche' },
  herzteppich: { name: 'Herzteppich', preis: 200, b: 2, h: 2, bild: 'herzteppich', begehbar: true, gruppe: 'Teppiche' },
  // ---------- Sammeln ----------
  sammelregal: { name: 'Sammelregal', preis: 250, b: 1, h: 1, bild: 'sammelregal', regal: 3, gruppe: 'Sammeln', text: 'Stell drei Schätze hinein: Fische, Kristalle, Trüffel ...' },
  // ---------- Schätze (Abenteuer-Welt) ----------
  ritterruestung: { name: 'Ritterrüstung', preis: 0, fund: true, b: 1, h: 1, bild: 'ritterruestung', gruppe: 'Schätze', text: 'Die Rüstung des Knochenritters. Beute aus dem Wurzeltempel.' },
  knochenhelm: { name: 'Hörnerhelm', preis: 0, fund: true, b: 1, h: 1, bild: 'knochenhelm', wand: true, gruppe: 'Schätze', text: 'Der Helm des Knochenritters, als Trophäe an der Wand.' },
  schatztruhe: { name: 'Piratentruhe', preis: 0, fund: true, b: 1, h: 1, bild: 'schatztruhe', gruppe: 'Schätze', text: 'Eine alte Truhe voller Goldmünzen. Gefunden in Salzbucht.' },
  schatzkarte: { name: 'Alte Schatzkarte', preis: 0, fund: true, b: 1, h: 1, bild: 'schatzkarte', wand: true, gruppe: 'Schätze', text: 'Ein rotes X markiert die Stelle ...' },
  drachenei: { name: 'Drachenei', preis: 0, fund: true, b: 1, h: 1, bild: 'drachenei', gruppe: 'Schätze', text: 'Noch warm vom Vulkan in Aschendorf.' },
  eiskristall: { name: 'Ewiges Eis', preis: 0, fund: true, b: 1, h: 1, bild: 'eiskristall', gruppe: 'Schätze', text: 'Ein Eiskristall aus Frostzinne, der nie schmilzt.' },
  kristallkugel: { name: 'Kristallkugel', preis: 200, kosten: { edel_amethyst: 2 }, b: 1, h: 1, bild: 'kristallkugel', gruppe: 'Schätze', text: 'Darin wirbeln violette Nebel.' },
  edellampe: { name: 'Edelsteinlampe', preis: 150, kosten: { edel_rubin: 1, edel_saphir: 1 }, b: 1, h: 1, bild: 'edellampe', gruppe: 'Schätze', text: 'Leuchtet abends in Rot und Blau.' },
  sternenkrone: { name: 'Sternenkrone', preis: 500, kosten: { edel_sternsplitter: 1, edel_topas: 2 }, b: 1, h: 1, bild: 'sternenkrone', gruppe: 'Schätze', text: 'Eine Krone auf einem Samtkissen.' },
  vitrine: { name: 'Glasvitrine', preis: 400, b: 1, h: 1, bild: 'vitrine', regal: 1, gruppe: 'Sammeln', text: 'Für deinen schönsten Schatz. Er funkelt.' },
};

/** So sieht ein neues Haus innen aus (x, y = linke obere Ecke). */
export const HAUS_START = [
  { art: 'bett', x: 1, y: 2 },
  { art: 'kleiderschrank', x: 2, y: 2 },
  { art: 'tisch', x: 7, y: 4 },
  { art: 'stuhl', x: 7, y: 5 },
  { art: 'zimmerpflanze', x: 10, y: 2 },
  { art: 'fenster', x: 4, y: 1 },
];

// Tapeten: [Wand oben, Wand unten, Fußleiste, Kante], muster
export const TAPETEN = {
  creme: { name: 'Creme', preis: 0, farben: ['#dcc29a', '#e8d4b0', '#9a6a3e', '#c08a58'] },
  rosa: { name: 'Rosa', preis: 120, farben: ['#e8b4c4', '#f4c8d4', '#a8607a', '#d088a0'] },
  himmel: { name: 'Himmelblau', preis: 120, farben: ['#a8c8e8', '#bcd8f4', '#4a6a98', '#7898c8'] },
  mint: { name: 'Mint', preis: 120, farben: ['#a8dcc0', '#bce8d0', '#3a8a68', '#68b898'] },
  streifen: { name: 'Streifen', preis: 200, muster: 'streifen', farben: ['#e8d8b8', '#f4e8cc', '#8a5a3a', '#b88a5a', '#d8a8a8'] },
  herzen: { name: 'Herzchen', preis: 250, muster: 'herzen', farben: ['#f4d0dc', '#fce0e8', '#a8506a', '#d0809a', '#e05a7a'] },
  sterne: { name: 'Sternenhimmel', preis: 300, muster: 'sterne', farben: ['#2a3468', '#343e78', '#1a2048', '#4a5698', '#ffe88a'] },
  holz: { name: 'Holzwand', preis: 200, muster: 'holz', farben: ['#b8844e', '#c8945c', '#6a4424', '#9a6a3a', '#a07040'] },
  ziegel: { name: 'Backstein', preis: 220, muster: 'ziegel', farben: ['#b8604a', '#c8705a', '#6a3428', '#e0c8b0', '#e0c8b0'] },
};

// Böden: [hell, dunkel], muster
export const BOEDEN = {
  holz: { name: 'Helles Holz', preis: 0, farben: ['#ece2cc', '#ddd0b6'] },
  dielen: { name: 'Holzdielen', preis: 150, muster: 'dielen', farben: ['#c8945c', '#a8784a', '#8a5e36'] },
  parkett: { name: 'Parkett', preis: 200, muster: 'parkett', farben: ['#d8a868', '#b88848', '#9a6c34'] },
  fliesen: { name: 'Fliesen', preis: 180, muster: 'fliesen', farben: ['#f4f4f8', '#4a5a78', '#c8ccd8'] },
  stein: { name: 'Steinboden', preis: 180, muster: 'stein', farben: ['#a8a8b0', '#8e8e98', '#6a6a74'] },
  teppichboden: { name: 'Teppichboden', preis: 220, muster: 'flausch', farben: ['#a8b8e0', '#98a8d4', '#c0ccf0'] },
  marmor: { name: 'Marmor', preis: 350, muster: 'marmor', farben: ['#f0ece4', '#d8d0c4', '#b8b0a4'] },
};

/** Farben für Schätze im Sammelregal (Fische nehmen ihre eigene Farbe aus data/dorf/natur.js). */
export const SCHATZ_FARBE = {
  kristall: '#a8e8ff', muschel: '#f8d8c8', trueffel: '#5a3a22', honig: '#f0b030', ei: '#f8f4e8', milch: '#ffffff',
  erz: '#8a8a98', eisen: '#b8c0d0', holz: '#a8703c', leinen: '#e8e0f4', wolle: '#f4f0e8', pullover: '#d85a6a',
  brot: '#c8884c', kuchen: '#f4c8d8', honigkuchen: '#e0a040', pfannkuchen: '#e8c070', trueffelbrot: '#8a6040',
  weizen: '#e8c860', karotte: '#f08a30', erdbeere: '#e8384a', kuerbis: '#e8862a', flachs: '#6a8ae8',
  radieschen: '#e0394a', tomate: '#e8402a', mais: '#f0c830', kohl: '#8ac0a0', mehl: '#f4f0e8',
  gemuesesuppe: '#e89a40', tomatensuppe: '#d8402a', popcorn: '#fff4c0', fischbroetchen: '#d8a868', fruehlingssalat: '#7ad05a',
};

/** Neue Kochrezepte am Herd (gleiches Format wie REZEPTE in bauplaene.js). */
export const HERD_REZEPTE = {
  gemuesesuppe: { ort: 'herd', aus: { karotte: 2, kohl: 1 }, macht: 'gemuesesuppe', name: 'Gemüsesuppe kochen' },
  tomatensuppe: { ort: 'herd', aus: { tomate: 3 }, macht: 'tomatensuppe', name: 'Tomatensuppe kochen' },
  popcorn: { ort: 'herd', aus: { mais: 2 }, macht: 'popcorn', name: 'Popcorn machen' },
  fischbroetchen: { ort: 'herd', aus: { brot: 1, fisch_hering: 1 }, macht: 'fischbroetchen', name: 'Fischbrötchen machen' },
  fruehlingssalat: { ort: 'herd', aus: { radieschen: 3, kohl: 1 }, macht: 'fruehlingssalat', name: 'Frühlingssalat machen' },
};

export const HERD_ITEMS = {
  gemuesesuppe: { name: 'Gemüsesuppe', kind: 'dorf', wert: 160, herzen: 4, desc: 'Warm und kräftig, aus deiner Küche. Proviant: +4 Herzen im Abenteuer.' },
  tomatensuppe: { name: 'Tomatensuppe', kind: 'dorf', wert: 150, herzen: 4, desc: 'Sommer im Teller. Proviant: +4 Herzen im Abenteuer.' },
  popcorn: { name: 'Popcorn', kind: 'dorf', wert: 120, herzen: 2, desc: 'Für einen Fernsehabend zu zweit. Proviant: +2 Herzen.' },
  fischbroetchen: { name: 'Fischbrötchen', kind: 'dorf', wert: 140, herzen: 3, desc: 'Wie am Hafen. Proviant: +3 Herzen im Abenteuer.' },
  fruehlingssalat: { name: 'Frühlingssalat', kind: 'dorf', wert: 70, herzen: 2, desc: 'Knackige Radieschen mit Kohl. Proviant: +2 Herzen.' },
};

/** Was im Fernseher läuft. */
export const SENDUNGEN = [
  'Es läuft eine Kochshow. Heute: Kürbissuppe!',
  'Wetterbericht: Morgen wird es schön. Gut für die Felder!',
  'Eine Sendung über Fische. Der Kirschblüten-Koi soll sehr selten sein ...',
  'Zeichentrick: Ein kleiner Hund sucht seinen Knochen.',
  'Nachrichten: In einem Dorf wurde ein riesiger Hecht geangelt!',
  'Eine Liebesgeschichte. Am Ende sitzen beide am Lagerfeuer.',
];

/** Das Klavier: Töne einer kleinen Melodie (Frequenz in Hz, Länge in Sekunden). */
export const MELODIEN = [
  [[523, 0.2], [659, 0.2], [784, 0.2], [1047, 0.4], [784, 0.2], [1047, 0.5]],
  [[392, 0.25], [440, 0.25], [494, 0.25], [523, 0.5], [494, 0.25], [440, 0.25], [392, 0.5]],
  [[659, 0.2], [587, 0.2], [523, 0.2], [587, 0.2], [659, 0.2], [659, 0.2], [659, 0.4]],
];
