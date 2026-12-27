// Heimatdorf: was man bauen, pflanzen, herstellen und einstellen kann (Logik in src/dorf/dorf.js).
//
// Bauplan:  name, preis (Münzen), kosten (Gegenstände), b/h = Größe in Feldern, feld = Zeichen (1x1) oder
//           haus = { dach, emblem } (4 breit, 3 hoch: Dach, Dachkante mit Zeichen, Wand mit Tür)
//           eigenbau = eigenes großes Bild statt Dach und Wand (z. B. die Zwergenschmiede)
//           anbau = { art, feld, felder } gehört zum Gebäude und steht davor; felder = mögliche Plätze [dx, dy], der erste ist der Wunschplatz
// Saat:     wird = was man erntet, dauer = Minuten bis reif (wächst auch, wenn das Spiel zu ist)
// Ware:     wert = Verkaufspreis in der Marktkiste

export const BAUPLAENE = {
  feld: { name: 'Acker', preis: 20, b: 1, h: 1, feld: 'ä', gruppe: 'Farm', text: 'Hier pflanzt du Saat.' },
  beet_rot: { name: 'Blumenbeet rot', preis: 15, b: 1, h: 1, feld: 'ö', gruppe: 'Deko' },
  beet_gelb: { name: 'Blumenbeet gelb', preis: 15, b: 1, h: 1, feld: 'ü', gruppe: 'Deko' },
  beet_blau: { name: 'Blumenbeet blau', preis: 15, b: 1, h: 1, feld: 'ß', gruppe: 'Deko' },
  beet_rosa: { name: 'Blumenbeet rosa', preis: 15, b: 1, h: 1, feld: 'é', gruppe: 'Deko' },
  blumen: { name: 'Wiesenblumen', preis: 10, b: 1, h: 1, feld: 'f', gruppe: 'Deko' },
  weg: { name: 'Weg', preis: 2, b: 1, h: 1, feld: ',', gruppe: 'Deko' },
  zaun: { name: 'Zaun', preis: 5, b: 1, h: 1, feld: 'z', gruppe: 'Deko' },
  baum: { name: 'Baum', preis: 30, b: 1, h: 1, feld: 'è', gruppe: 'Deko' },
  laterne: { name: 'Laterne', preis: 40, b: 1, h: 1, feld: 'à', gruppe: 'Deko' },
  bank: { name: 'Bank', preis: 50, b: 1, h: 1, feld: 'ç', gruppe: 'Deko' },
  brunnen: { name: 'Brunnen', preis: 150, b: 1, h: 1, feld: 'ñ', gruppe: 'Deko' },
  teich: { name: 'Teich', preis: 25, b: 1, h: 1, feld: '~', gruppe: 'Deko' },
  huehnerstall: { name: 'Hühnerstall', preis: 300, b: 4, h: 3, haus: { dach: 'Red', emblem: 'ei' }, gruppe: 'Gebäude', text: 'Hühner legen Eier.' },
  kuhstall: { name: 'Kuhstall', preis: 600, b: 4, h: 3, haus: { dach: 'Brown', emblem: 'milch' }, gruppe: 'Gebäude', text: 'Kühe geben Milch.' },
  scheune: { name: 'Scheune', preis: 400, b: 4, h: 3, haus: { dach: 'Red', emblem: 'weizen' }, anbau: { art: 'farmtruhe', feld: 'Ŧ', felder: [[3, 3], [1, 3], [0, 3]] }, gruppe: 'Gebäude', text: 'Hier stellst du einen Bauern ein. Er legt die Ernte in die Farmtruhe vor der Tür.' },
  baeckerei: { name: 'Bäckerei', preis: 500, b: 4, h: 3, haus: { dach: 'Yellow', emblem: 'brot' }, gruppe: 'Gebäude', text: 'Backe Brot und Kuchen.' },
  schmiede: { name: 'Zwergenschmiede', preis: 500, kosten: { erz: 10 }, b: 4, h: 3, haus: { dach: 'Stone', emblem: 'amboss' }, eigenbau: 'Ȿ', anbau: { art: 'amboss', feld: 'Ȧ', felder: [[0, 3], [3, 3], [1, 3]] }, gruppe: 'Gebäude', text: 'Eine Schmiede wie im Zwergenberg. Schmilz Erz und verbessere dein Schwert.' },
};

/** Gebäude, von denen es nur eines geben kann. */
export const EINMALIG = new Set(['scheune', 'baeckerei', 'schmiede']);

export const SAATEN = {
  saat_weizen: { wird: 'weizen', dauer: 4, menge: 2 },
  saat_karotte: { wird: 'karotte', dauer: 8, menge: 2 },
  saat_erdbeere: { wird: 'erdbeere', dauer: 12, menge: 3 },
  saat_kuerbis: { wird: 'kuerbis', dauer: 20, menge: 1 },
};

/** Dorf-Gegenstände (kommen in den Beutel, siehe data/items/items.js). */
export const DORF_ITEMS = {
  saat_weizen: { name: 'Weizensaat', kind: 'dorf', price: 5, desc: 'Reif nach 4 Minuten.' },
  saat_karotte: { name: 'Karottensaat', kind: 'dorf', price: 10, desc: 'Reif nach 8 Minuten.' },
  saat_erdbeere: { name: 'Erdbeersaat', kind: 'dorf', price: 20, desc: 'Reif nach 12 Minuten.' },
  saat_kuerbis: { name: 'Kürbissaat', kind: 'dorf', price: 30, desc: 'Reif nach 20 Minuten.' },
  weizen: { name: 'Weizen', kind: 'dorf', wert: 6, desc: 'Daraus backt man Brot.' },
  karotte: { name: 'Karotte', kind: 'dorf', wert: 14, desc: 'Knackig und süß.' },
  erdbeere: { name: 'Erdbeere', kind: 'dorf', wert: 18, desc: 'Für Kuchen.' },
  kuerbis: { name: 'Kürbis', kind: 'dorf', wert: 90, desc: 'Riesig und schwer.' },
  ei: { name: 'Ei', kind: 'dorf', wert: 15, desc: 'Frisch aus dem Hühnerstall.' },
  milch: { name: 'Milch', kind: 'dorf', wert: 25, desc: 'Frisch aus dem Kuhstall.' },
  brot: { name: 'Brot', kind: 'dorf', wert: 30, desc: 'Duftet herrlich.' },
  kuchen: { name: 'Kuchen', kind: 'dorf', wert: 160, desc: 'Ein Meisterwerk.' },
  erz: { name: 'Erz', kind: 'dorf', wert: 8, desc: 'Aus dem Steinbruch. Die Schmiede macht Eisen daraus.' },
  eisen: { name: 'Eisen', kind: 'dorf', wert: 30, desc: 'Für bessere Schwerter.' },
};

/** Tiere: alle so viele Minuten ein Stück Ware, höchstens "max" liegen bereit. */
export const TIERE = {
  huehnerstall: { ware: 'ei', alle: 5, max: 4, tier: 'huhn', anzahl: 3 },
  kuhstall: { ware: 'milch', alle: 8, max: 3, tier: 'kuh', anzahl: 2 },
};

/** Rezepte in Bäckerei und Schmiede. */
export const REZEPTE = {
  brot: { ort: 'baeckerei', aus: { weizen: 3 }, macht: 'brot', name: 'Brot backen' },
  kuchen: { ort: 'baeckerei', aus: { weizen: 2, ei: 1, milch: 1, erdbeere: 2 }, macht: 'kuchen', name: 'Kuchen backen' },
  eisen: { ort: 'schmiede', aus: { erz: 3 }, macht: 'eisen', name: 'Erz schmelzen' },
};

/** Schwert-Stufen aus der Schmiede: Schaden pro Schlag. */
export const SCHWERTER = [
  { stufe: 1, name: 'Holzschwert', schaden: 1 },
  { stufe: 2, name: 'Eisenschwert', schaden: 2, kosten: { eisen: 4 }, preis: 300 },
  { stufe: 3, name: 'Meisterschwert', schaden: 3, kosten: { eisen: 10 }, preis: 1200 },
];

/** Leute, die man einstellen kann (einmal bezahlen, dann arbeiten sie von selbst, auch wenn du weg bist). */
export const ARBEITER = {
  bauer: { name: 'Bauer', ort: 'scheune', preis: 300, look: 'bauer', alle: 1, text: 'Sobald du im Dorf bist, ernte ich die reifen Felder, lege alles in die Farmtruhe und säe neu, solange Saat im Beutel ist. Bist du weg, warte ich auf dich.' },
  baecker: { name: 'Bäcker', ort: 'baeckerei', preis: 400, look: 'baecker', alle: 3, text: 'Alle 3 Minuten backe ich aus 3 Weizen ein Brot. Den Weizen hole ich mir zuerst aus der Farmtruhe.' },
  schmied: { name: 'Zwergenschmied', ort: 'schmiede', preis: 500, look: 'schmied', alle: 3, text: 'Alle 3 Minuten schmelze ich 3 Erz zu Eisen.' },
};

/** Steinbruch: jeder Erzfelsen wächst nach so vielen Minuten nach. */
export const ERZ_NACHWACHSEN = 3;

/** Startpaket für ein neues Dorf. */
export const DORF_START = { muenzen: 200, items: { saat_weizen: 6, saat_karotte: 2 } };

/** Auswahl beim Erstellen der Figur. */
export const HAARFARBEN = ['#3a2a1a', '#7a4a22', '#e0a030', '#1a1a22', '#c84a2a', '#e8e0d0', '#d070a0'];
export const KLEIDFARBEN = ['#d94a4a', '#4a7ad8', '#3fae4a', '#a45ac8', '#f0a030', '#2fb5a8', '#f4f0e8', '#e070a8'];
export const DACHFARBEN = { Green: 'Grün', Blue: 'Blau', Yellow: 'Gelb', Purple: 'Lila', Red: 'Rot' };

/** So viel trägt der Bauer im Korb, bevor er zur Farmtruhe geht. */
export const KORB_VOLL = 6;

/** Was die Leute im Dorf sagen, wenn man sie anspricht (zufällig eins davon, danach was sie tun). */
export const SPRUECHE = {
  bauer: ['Schönes Wetter für die Ernte!', 'Die Karotten sind dieses Jahr riesig.', 'Ich bring alles in die Farmtruhe, versprochen!', 'Ein Bauer ohne Saat ist wie ein Huhn ohne Ei.'],
  baecker: ['Riechst du das? Frisches Brot!', 'Mehl überall ... sogar in den Ohren.', 'Mit Eiern, Milch und Erdbeeren backe ich dir Kuchen!'],
  schmied: ['Bei meinem Bart! Gutes Erz hast du da.', 'Klong! Klong! Hörst du das? Musik für Zwergenohren.', 'In meinem Berg hatten wir Essen so heiß wie Lava.', 'Ein Zwerg ohne Amboss ist nur ein kleiner Mann mit Bart.', 'Bring mir Eisen, und ich schmiede dir ein Schwert für Helden.'],
};

/** Tiere: was sie beim Antippen sagen. Einmal am Tag streicheln: beim nächsten Abholen gibt es ein Stück extra. */
export const TIER_LAUTE = {
  huhn: ['Gack!', 'Gack gack!', 'Piep!', 'Bok bok!'],
  kuh: ['Muuuh!', 'Muh!', 'Muuuuuh!'],
};
