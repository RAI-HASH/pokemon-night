// Heimatdorf: was man bauen, pflanzen, herstellen und einstellen kann (Logik in src/dorf/dorf.js).
//
// Bauplan:  name, preis (Münzen), kosten (Gegenstände), b/h = Größe in Feldern, feld = Zeichen (1x1) oder
//           haus = { dach, emblem } (4 breit, 3 hoch: Dach, Dachkante mit Zeichen, Wand mit Tür)
//           eigenbau = eigenes großes Bild statt Dach und Wand (z. B. die Zwergenschmiede)
//           faerbbar = das eigene Bild nimmt trotzdem die Dach- und Wandfarbe aus dem Umfärben
//           anbau = { art, feld, felder } gehört zum Gebäude und steht davor; felder = mögliche Plätze [dx, dy], der erste ist der Wunschplatz
// Saat:     wird = was man erntet, dauer = Minuten bis reif (wächst auch, wenn das Spiel zu ist)
// Ware:     wert = Verkaufspreis in der Marktkiste
import { FISCHE } from './natur.js';
import { HERD_ITEMS, HERD_REZEPTE } from './moebel.js';
import { SCHATZ_ITEMS } from './schaetze.js';

export const BAUPLAENE = {
  feld: { name: 'Acker', preis: 20, b: 1, h: 1, feld: 'ä', gruppe: 'Farm', text: 'Hier pflanzt du Saat.' },

  // Blumen & Bäume
  beet_rot: { name: 'Blumenbeet rot', preis: 15, b: 1, h: 1, feld: 'ö', gruppe: 'Blumen & Bäume' },
  beet_gelb: { name: 'Blumenbeet gelb', preis: 15, b: 1, h: 1, feld: 'ü', gruppe: 'Blumen & Bäume' },
  beet_blau: { name: 'Blumenbeet blau', preis: 15, b: 1, h: 1, feld: 'ß', gruppe: 'Blumen & Bäume' },
  beet_rosa: { name: 'Blumenbeet rosa', preis: 15, b: 1, h: 1, feld: 'é', gruppe: 'Blumen & Bäume' },
  blumen: { name: 'Wiesenblumen', preis: 10, b: 1, h: 1, feld: 'f', gruppe: 'Blumen & Bäume', text: 'Man kann darüber laufen.' },
  blumentopf: { name: 'Blumentopf', preis: 20, b: 1, h: 1, feld: 'ǯ', gruppe: 'Blumen & Bäume', stile: { rot: 'Rot', gelb: 'Gelb', blau: 'Blau', rosa: 'Rosa' } },
  sonnenblumen: { name: 'Sonnenblumen', preis: 20, b: 1, h: 1, feld: 'ǫ', gruppe: 'Blumen & Bäume' },
  busch: { name: 'Busch', preis: 15, b: 1, h: 1, feld: 'ǩ', gruppe: 'Blumen & Bäume' },
  baum: { name: 'Baum', preis: 30, b: 1, h: 1, feld: 'è', gruppe: 'Blumen & Bäume' },
  tanne: { name: 'Tanne', preis: 30, b: 1, h: 1, feld: 't', gruppe: 'Blumen & Bäume' },
  apfelbaum: { name: 'Apfelbaum', preis: 60, b: 1, h: 1, feld: 'ǥ', gruppe: 'Blumen & Bäume' },
  kirschbaum: { name: 'Kirschblütenbaum', preis: 80, stufe: 2, b: 1, h: 1, feld: 'ǧ', gruppe: 'Blumen & Bäume', text: 'Rosa Blüten, die im Wind wehen.' },
  kuerbisdeko: { name: 'Kürbis-Deko', preis: 25, kosten: { kuerbis: 1 }, b: 1, h: 1, feld: 'ǭ', gruppe: 'Blumen & Bäume', text: 'Ein geschnitzter Kürbis, leuchtet nachts.' },
  rosenbogen: { name: 'Rosenbogen', preis: 90, stufe: 2, b: 1, h: 1, feld: 'ǰ', gruppe: 'Blumen & Bäume', text: 'Ein Bogen voller Rosen. Man kann hindurchgehen.' },

  // Wege & Böden (alle begehbar)
  weg: { name: 'Sandweg', preis: 2, b: 1, h: 1, feld: ',', gruppe: 'Wege & Böden' },
  kiesweg: { name: 'Kiesweg', preis: 3, b: 1, h: 1, feld: 'ǔ', gruppe: 'Wege & Böden' },
  steinweg: { name: 'Steinpflaster', preis: 4, b: 1, h: 1, feld: 'ǎ', gruppe: 'Wege & Böden' },
  ziegelweg: { name: 'Ziegelpflaster', preis: 5, b: 1, h: 1, feld: 'ǐ', gruppe: 'Wege & Böden' },
  holzsteg: { name: 'Holzdielen', preis: 6, b: 1, h: 1, feld: 'ǒ', gruppe: 'Wege & Böden' },
  trittsteine: { name: 'Trittsteine', preis: 4, b: 1, h: 1, feld: 'ǡ', gruppe: 'Wege & Böden' },
  sandboden: { name: 'Sandboden', preis: 3, b: 1, h: 1, feld: 'ǟ', gruppe: 'Wege & Böden' },

  // Möbel & Spaß
  reiseportal: { name: 'Reiseportal', preis: 0, fest: true, b: 1, h: 1, feld: 'Ω', text: 'Das Portal verbindet die Welten: Spielwelt, dein Dorf und das Dorf deines Freundes.' },
  dungeonportal: { name: 'Dungeonportal', preis: 0, fest: true, b: 1, h: 1, feld: 'Ⱬ', text: 'Ein dunkles Tor. Dahinter liegt der Vorraum zum Dungeon der zehn Kammern.' },
  runenstein: { name: 'Runenstein', preis: 0, fest: true, b: 1, h: 1, feld: 'Ḭ', text: 'Uralter Stein mit leuchtenden Runen. Hier wählst du deine Klasse (Krieger oder Magier) und deine Waffe.' },
  tierkorb: { name: 'Tierkorb', preis: 150, b: 1, h: 1, feld: 'ȳ', gruppe: 'Möbel & Spaß', text: 'Hier wohnt dein Haustier. Danach suchst du dir einen Hund oder eine Katze aus.' },
  bank: { name: 'Bank', preis: 50, b: 1, h: 1, feld: 'ç', gruppe: 'Möbel & Spaß' },
  picknickdecke: { name: 'Picknickdecke', preis: 30, b: 1, h: 1, feld: 'ǳ', gruppe: 'Möbel & Spaß', stile: { rot: 'Rot kariert', blau: 'Blau kariert', gruen: 'Grün kariert' }, text: 'Man kann sich draufsetzen.' },
  gartentisch: { name: 'Gartentisch', preis: 45, b: 1, h: 1, feld: 'ǵ', gruppe: 'Möbel & Spaß', text: 'Mit Kuchen und Tee.' },
  schaukel: { name: 'Schaukel', preis: 120, stufe: 2, b: 1, h: 1, feld: 'ǹ', gruppe: 'Möbel & Spaß', text: 'Schaukelt im Wind.' },
  lagerfeuer: { name: 'Lagerfeuer', preis: 60, b: 1, h: 1, feld: 'ǻ', gruppe: 'Möbel & Spaß', text: 'Knistert und leuchtet am Abend.' },
  briefkasten: { name: 'Briefkasten', preis: 40, b: 1, h: 1, feld: 'ǽ', gruppe: 'Möbel & Spaß' },
  strohballen: { name: 'Strohballen', preis: 15, kosten: { weizen: 2 }, b: 1, h: 1, feld: 'ǿ', gruppe: 'Möbel & Spaß' },
  fass: { name: 'Fass', preis: 30, b: 1, h: 1, feld: 'ȁ', gruppe: 'Möbel & Spaß' },
  vogelhaus: { name: 'Vogelhaus', preis: 40, b: 1, h: 1, feld: 'ȃ', gruppe: 'Möbel & Spaß', text: 'Manchmal schaut ein Vogel heraus.' },

  // Licht & Schmuck
  laterne: { name: 'Laterne', preis: 40, b: 1, h: 1, feld: 'à', gruppe: 'Licht & Schmuck', text: 'Leuchtet am Abend.' },
  steinlaterne: { name: 'Steinlaterne', preis: 60, kosten: { erz: 2 }, stufe: 2, b: 1, h: 1, feld: 'ȇ', gruppe: 'Licht & Schmuck', text: 'Leuchtet am Abend.' },
  fackel: { name: 'Fackel', preis: 25, b: 1, h: 1, feld: 'ȉ', gruppe: 'Licht & Schmuck', text: 'Flackert und leuchtet am Abend.' },
  lichterkette: { name: 'Lichterkette', preis: 50, b: 1, h: 1, feld: 'ȅ', gruppe: 'Licht & Schmuck', stile: { warm: 'Warmweiß', bunt: 'Bunt' }, text: 'Mehrere nebeneinander verbinden sich. Leuchtet am Abend.' },
  fahne: { name: 'Fahne', preis: 70, b: 1, h: 1, feld: 'ȏ', gruppe: 'Licht & Schmuck', stile: { rot: 'Rot', blau: 'Blau', gruen: 'Grün', gelb: 'Gelb', lila: 'Lila', rosa: 'Rosa' }, text: 'Weht im Wind. Farbe beim Umfärben wählen.' },
  herzhecke: { name: 'Herz-Hecke', preis: 150, stufe: 2, b: 1, h: 1, feld: 'ȍ', gruppe: 'Licht & Schmuck', text: 'Eine Hecke in Herzform.' },
  sonnenuhr: { name: 'Sonnenuhr', preis: 120, kosten: { erz: 3 }, stufe: 2, b: 1, h: 1, feld: 'ȑ', gruppe: 'Licht & Schmuck' },
  statue: { name: 'Heldenstatue', preis: 250, kosten: { erz: 6 }, stufe: 3, b: 1, h: 1, feld: 'ȋ', gruppe: 'Licht & Schmuck', text: 'Ein Held mit Schwert, aus Stein gehauen.' },
  schneemann: { name: 'Schneemann', preis: 30, b: 1, h: 1, feld: 'ȓ', gruppe: 'Licht & Schmuck', text: 'Für den Winter.' },

  // Wasser & Stein
  teich: { name: 'Teich', preis: 25, b: 1, h: 1, feld: '~', gruppe: 'Wasser & Stein' },
  seerose: { name: 'Seerose', preis: 15, b: 1, h: 1, feld: 'ȝ', gruppe: 'Wasser & Stein', aufWasser: true, text: 'Nur auf Wasser (Teich).' },
  bruecke: { name: 'Holzbrücke', preis: 25, b: 1, h: 1, feld: 'ȟ', gruppe: 'Wasser & Stein', aufWasser: true, text: 'Nur auf Wasser. Man kann darüber laufen.' },
  brunnen: { name: 'Brunnen', preis: 150, b: 1, h: 1, feld: 'ñ', gruppe: 'Wasser & Stein' },
  springbrunnen: { name: 'Springbrunnen', preis: 300, kosten: { erz: 4 }, stufe: 3, b: 1, h: 1, feld: 'ȕ', gruppe: 'Wasser & Stein', text: 'Das Wasser sprudelt und glitzert.' },
  vogelbad: { name: 'Vogelbad', preis: 60, kosten: { erz: 1 }, b: 1, h: 1, feld: 'ȗ', gruppe: 'Wasser & Stein' },
  felsen: { name: 'Felsen', preis: 20, b: 1, h: 1, feld: 'ș', gruppe: 'Wasser & Stein' },

  palme: { name: 'Palme', preis: 50, stufe: 3, b: 1, h: 1, feld: 'ɋ', gruppe: 'Wasser & Stein', text: 'Für das Strandgefühl.' },

  // Besonderes: nur als Belohnung von der Auftragstafel (plan: true)
  // Aus der Abenteuer-Welt (abenteuer: den Plan findet man unterwegs, gebaut wird mit Edelsteinen)
  ritterstatue: { name: 'Ritterstatue', preis: 300, kosten: { erz: 6, edel_topas: 2 }, plan: true, abenteuer: true, b: 1, h: 1, feld: 'Ḟ', gruppe: 'Besonderes', text: 'Der Knochenritter aus dem Wurzeltempel, in Stein gehauen. Zeigt allen, was du geschafft hast.' },
  edelbrunnen: { name: 'Edelsteinbrunnen', preis: 500, kosten: { edel_saphir: 2, edel_smaragd: 2 }, plan: true, abenteuer: true, b: 1, h: 1, feld: 'ḟ', gruppe: 'Besonderes', text: 'Ein Brunnen, in dem Edelsteine funkeln.' },
  rubinlaterne: { name: 'Rubinlaterne', preis: 200, kosten: { edel_rubin: 1, eisen: 1 }, plan: true, abenteuer: true, b: 1, h: 1, feld: 'Ḡ', gruppe: 'Besonderes', text: 'Leuchtet abends rot und warm.' },
  zauberturm: { name: 'Zauberturm', preis: 800, kosten: { edel_amethyst: 3, holz: 6 }, plan: true, abenteuer: true, b: 1, h: 1, feld: 'ḡ', gruppe: 'Besonderes', text: 'Ein kleiner Turm mit einer schwebenden Zauberkugel.' },
  herzbank: { name: 'Herzbank', preis: 0, plan: true, projekt: true, b: 1, h: 1, feld: 'ɏ', gruppe: 'Besonderes', text: 'Euer gemeinsames Projekt. Setzt euch zu zweit drauf!' },
  maibaum: { name: 'Festbaum', preis: 0, plan: true, projekt: true, b: 1, h: 1, feld: 'Ɍ', gruppe: 'Besonderes', text: 'Euer gemeinsames Projekt. Die Bänder flattern im Wind.' },
  freundschaftsbaum: { name: 'Freundschaftsbaum', preis: 0, plan: true, projekt: true, b: 1, h: 1, feld: 'ɍ', gruppe: 'Besonderes', text: 'Euer gemeinsames Projekt. Trägt Herzen statt Blätter.' },
  goldstatue: { name: 'Goldene Statue', preis: 0, plan: true, b: 1, h: 1, feld: 'Ɇ', gruppe: 'Besonderes', text: 'Glänzt in der Sonne.' },
  herzbrunnen: { name: 'Herzbrunnen', preis: 0, plan: true, b: 1, h: 1, feld: 'ɇ', gruppe: 'Besonderes', text: 'Ein Brunnen in Herzform, aus dem rosa Wasser sprudelt.' },
  sternlaterne: { name: 'Sternenlaterne', preis: 0, plan: true, b: 1, h: 1, feld: 'Ɉ', gruppe: 'Besonderes', text: 'Leuchtet nachts in allen Farben.' },
  regenbogen: { name: 'Regenbogenbogen', preis: 0, plan: true, b: 1, h: 1, feld: 'ɉ', gruppe: 'Besonderes', text: 'Ein Bogen in Regenbogenfarben zum Durchgehen.' },
  kristallbaum: { name: 'Kristallbaum', preis: 0, plan: true, b: 1, h: 1, feld: 'Ɋ', gruppe: 'Besonderes', text: 'Ein Baum aus funkelnden Kristallen.' },

  // Zäune & Hecken
  zaun: { name: 'Zaun', preis: 5, b: 1, h: 1, feld: 'z', gruppe: 'Zäune & Hecken', stile: { holz: 'Holz', weiss: 'Weiß', stein: 'Stein' }, text: 'Farbe beim Umfärben wählen.' },
  gartentor: { name: 'Gartentor', preis: 20, b: 1, h: 1, feld: 'ȡ', gruppe: 'Zäune & Hecken', text: 'Verbindet sich mit dem Zaun. Man kann hindurchgehen.' },
  hecke: { name: 'Hecke', preis: 12, b: 1, h: 1, feld: 'ǣ', gruppe: 'Zäune & Hecken', text: 'Mehrere nebeneinander wachsen zusammen.' },
  steinmauer: { name: 'Steinmauer', preis: 10, b: 1, h: 1, feld: 'ț', gruppe: 'Zäune & Hecken', text: 'Mehrere nebeneinander verbinden sich.' },

  huehnerstall: { name: 'Hühnerstall', preis: 300, b: 4, h: 3, haus: { dach: 'Red', emblem: 'ei' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', gruppe: 'Gebäude', text: 'Hühner legen Eier.' },
  kuhstall: { name: 'Kuhstall', preis: 600, b: 4, h: 3, haus: { dach: 'Brown', emblem: 'milch' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', gruppe: 'Gebäude', text: 'Kühe geben Milch.' },
  scheune: { name: 'Scheune', preis: 400, b: 4, h: 3, haus: { dach: 'Red', emblem: 'weizen' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', anbau: { art: 'farmtruhe', feld: 'Ŧ', felder: [[3, 3], [1, 3], [0, 3]] }, gruppe: 'Gebäude', text: 'Hier stellst du einen Bauern ein. Er legt die Ernte in die Farmtruhe vor der Tür.' },
  baeckerei: { name: 'Bäckerei', preis: 500, b: 4, h: 3, haus: { dach: 'Yellow', emblem: 'brot' }, eigenbau: 'ḫ', faerbbar: true, gruppe: 'Gebäude', text: 'Backe Brot und Kuchen.' },
  muehle: { name: 'Windmühle', preis: 700, kosten: { erz: 6 }, stufe: 2, b: 4, h: 3, haus: { dach: 'Red', emblem: 'brot' }, eigenbau: 'ȣ', gruppe: 'Gebäude', text: 'Mahlt Weizen zu Mehl. Die Flügel drehen sich im Wind.' },
  imkerei: { name: 'Imkerei', preis: 450, kosten: { holz: 6 }, stufe: 2, b: 4, h: 3, haus: { dach: 'Yellow', emblem: 'honig' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', gruppe: 'Gebäude', text: 'Bienen machen Honig. Blumen in der Nähe (bis 4 Felder) machen sie fleißiger.' },
  schafweide: { name: 'Schafstall', preis: 700, stufe: 2, b: 4, h: 3, haus: { dach: 'Blue', emblem: 'wolle' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', gruppe: 'Gebäude', text: 'Schafe geben weiche Wolle.' },
  schweinestall: { name: 'Schweinestall', preis: 950, kosten: { holz: 8 }, stufe: 3, b: 4, h: 3, haus: { dach: 'Brown', emblem: 'trueffel' }, eigenbau: 'ḫ', faerbbar: true, wandStandard: 'holz', gruppe: 'Gebäude', text: 'Schweine wühlen im Boden und finden Trüffel.' },
  lagerhaus: { name: 'Lagerhaus', preis: 350, kosten: { holz: 14 }, stufe: 2, b: 4, h: 3, haus: { dach: 'Brown', emblem: 'weizen' }, eigenbau: 'ḫ', wandStandard: 'holz', gruppe: 'Gebäude', text: 'Ein großes Lager. Ein Lagerist holt mit dem Karren alles aus dem Dorf hierher.' },
  waffenhaus: { name: 'Waffenhaus', preis: 300, kosten: { holz: 8, eisen: 4 }, stufe: 2, b: 4, h: 3, haus: { dach: 'Stone', emblem: 'amboss' }, eigenbau: 'ḫ', wandStandard: 'stein', gruppe: 'Gebäude', text: 'Hier legst du Waffen an und ab, siehst deine Fähigkeiten und wählst dein Outfit.' },
  magierturm: { name: 'Magierturm', preis: 450, kosten: { holz: 8, edel_amethyst: 1 }, stufe: 2, b: 4, h: 3, haus: { dach: 'Purple', emblem: 'amboss' }, eigenbau: 'ḫ', gruppe: 'Gebäude', text: 'Hier wohnt der Zauberer. Er verstärkt die Fähigkeiten des Magiers (je 3 Stufen).' },
  weberei: { name: 'Weberei', preis: 800, kosten: { holz: 12 }, stufe: 3, b: 4, h: 3, haus: { dach: 'Purple', emblem: 'leinen' }, eigenbau: 'ḫ', faerbbar: true, gruppe: 'Gebäude', text: 'Webt aus Flachs feines Leinen.' },
  gewaechshaus: { name: 'Gewächshaus', preis: 900, kosten: { holz: 10, muschel: 6 }, stufe: 3, b: 4, h: 3, haus: { dach: 'Green', emblem: 'weizen' }, eigenbau: 'ȥ', gruppe: 'Gebäude', text: 'Äcker in der Nähe (bis 4 Felder) wachsen doppelt so schnell.' },
  schmiede: { name: 'Zwergenschmiede', preis: 500, kosten: { erz: 10 }, b: 4, h: 3, haus: { dach: 'Stone', emblem: 'amboss' }, eigenbau: 'Ȿ', anbau: { art: 'amboss', feld: 'Ȧ', felder: [[0, 3], [3, 3], [1, 3]] }, kiste: { art: 'schmiedekiste', feld: 'ƛ', felder: [[3, 3], [1, 3], [0, 3], [4, 2], [-1, 2]] }, gruppe: 'Gebäude', text: 'Eine Schmiede wie im Zwergenberg. Schmilz Erz und verbessere dein Schwert.' },
};

/** Gebäude, von denen es nur eines geben kann. */
/** Reihenfolge der Gruppen auf der Bautafel. */
export const BAU_GRUPPEN = ['Farm', 'Gebäude', 'Blumen & Bäume', 'Wege & Böden', 'Möbel & Spaß', 'Licht & Schmuck', 'Wasser & Stein', 'Zäune & Hecken', 'Besonderes'];

/**
 * Dorfstufen: Ansehen bekommt man durch Bauen (je 20 Münzen Preis 1 Punkt, Zutaten 1 Punkt je Stück),
 * eingestellte Leute (je 10) und erledigte Aufträge. Jede Stufe schaltet neue Baupläne und Land frei.
 */
export const DORFSTUFEN = [
  { stufe: 1, name: 'Weiler', ab: 0 },
  { stufe: 2, name: 'Dorf', ab: 120, neu: 'Windmühle, Imkerei, Kirschbaum, Rosenbogen, Schaukel, Waldstück kaufen' },
  { stufe: 3, name: 'Marktflecken', ab: 350, neu: 'Weberei, Gewächshaus, Flachs, Springbrunnen, Statue, Palme, Strand kaufen' },
  { stufe: 4, name: 'Stadt', ab: 800, neu: 'Bergwiese mit Kristallen kaufen, ein Auftrag mehr am Tag' },
  { stufe: 5, name: 'Königsstadt', ab: 1600, neu: 'Euer Dorf ist eine Königsstadt! Ein Auftrag mehr und bessere Belohnungen' },
];

/** Umfärben: Dach- und Wandfarben für Gebäude, Beete tauschen ihre Farbe untereinander. */
export const DACH_ALLE = { Red: 'Rot', Blue: 'Blau', Green: 'Grün', Yellow: 'Gelb', Purple: 'Lila', Brown: 'Braun', Stone: 'Schiefer' };
export const WANDFARBEN = { creme: 'Creme', rosa: 'Rosa', mint: 'Mint', himmel: 'Himmelblau', holz: 'Holz', stein: 'Stein' };
export const BEETE = ['beet_rot', 'beet_gelb', 'beet_blau', 'beet_rosa'];

export const EINMALIG = new Set(['scheune', 'baeckerei', 'schmiede', 'muehle', 'weberei', 'tierkorb', 'runenstein', 'reiseportal', 'dungeonportal', 'waffenhaus', 'magierturm', 'lagerhaus']);

export const SAATEN = {
  saat_weizen: { wird: 'weizen', dauer: 4, menge: 2 },
  saat_karotte: { wird: 'karotte', dauer: 8, menge: 2 },
  saat_erdbeere: { wird: 'erdbeere', dauer: 12, menge: 3 },
  saat_kuerbis: { wird: 'kuerbis', dauer: 20, menge: 1 },
  saat_flachs: { wird: 'flachs', dauer: 10, menge: 2, stufe: 3 },
  // Jahreszeiten: nur in ihrer Jahreszeit zu kaufen (data/dorf/natur.js). bild: so sieht die Pflanze auf dem Acker aus.
  saat_radieschen: { wird: 'radieschen', dauer: 6, menge: 3, saison: 'fruehling', bild: { form: 'knolle', frucht: '#e0394a', blatt: '#5ab848' } },
  saat_tomate: { wird: 'tomate', dauer: 14, menge: 4, saison: 'sommer', bild: { form: 'strauch', frucht: '#e8402a', blatt: '#3f9e3a' } },
  saat_mais: { wird: 'mais', dauer: 16, menge: 3, saison: 'herbst', bild: { form: 'halm', frucht: '#f0c830', blatt: '#6ab040' } },
  saat_kohl: { wird: 'kohl', dauer: 12, menge: 2, saison: 'winter', bild: { form: 'kopf', frucht: '#8ac0a0', blatt: '#4a8a6a' } },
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
  brot: { name: 'Brot', kind: 'dorf', wert: 30, herzen: 1, desc: 'Duftet herrlich. Proviant: +1 Herz im Abenteuer.' },
  kuchen: { name: 'Kuchen', kind: 'dorf', wert: 160, herzen: 4, desc: 'Ein Meisterwerk. Proviant: +4 Herzen im Abenteuer.' },
  saat_flachs: { name: 'Flachssaat', kind: 'dorf', price: 15, desc: 'Reif nach 10 Minuten. Blüht blau, für die Weberei.' },
  flachs: { name: 'Flachs', kind: 'dorf', wert: 12, desc: 'Daraus webt man Leinen.' },
  mehl: { name: 'Mehl', kind: 'dorf', wert: 20, desc: 'Fein gemahlen in der Windmühle.' },
  saat_radieschen: { name: 'Radieschensaat', kind: 'dorf', price: 8, desc: 'Nur im Frühling. Reif nach 6 Minuten.' },
  saat_tomate: { name: 'Tomatensaat', kind: 'dorf', price: 15, desc: 'Nur im Sommer. Reif nach 14 Minuten.' },
  saat_mais: { name: 'Maissaat', kind: 'dorf', price: 18, desc: 'Nur im Herbst. Reif nach 16 Minuten.' },
  saat_kohl: { name: 'Kohlsaat', kind: 'dorf', price: 16, desc: 'Nur im Winter. Reif nach 12 Minuten.' },
  radieschen: { name: 'Radieschen', kind: 'dorf', wert: 14, desc: 'Knackig und scharf, aus dem Frühling.' },
  tomate: { name: 'Tomate', kind: 'dorf', wert: 30, desc: 'Sonnenreif, aus dem Sommer.' },
  mais: { name: 'Mais', kind: 'dorf', wert: 45, desc: 'Goldene Kolben, aus dem Herbst.' },
  kohl: { name: 'Kohl', kind: 'dorf', wert: 50, desc: 'Wächst sogar im Schnee.' },
  wolle: { name: 'Wolle', kind: 'dorf', wert: 45, desc: 'Weich und warm, von deinen Schafen.' },
  trueffel: { name: 'Trüffel', kind: 'dorf', wert: 130, desc: 'Ein seltener Pilz. Die Schweine haben ihn erschnüffelt.' },
  pullover: { name: 'Wollpullover', kind: 'dorf', wert: 190, desc: 'Gestrickt in der Weberei.' },
  trueffelbrot: { name: 'Trüffelbrot', kind: 'dorf', wert: 280, herzen: 99, desc: 'Das feinste Brot im Land. Proviant: alle Herzen voll.' },
  angel: { name: 'Angel', kind: 'dorf', desc: 'Damit angelst du am Teich, am See und am Meer.' },
  ...HERD_ITEMS,
  ...SCHATZ_ITEMS,
  ...Object.fromEntries(Object.entries(FISCHE).map(([id, f]) => [id, { name: f.name, kind: 'dorf', wert: f.wert, desc: f.muell ? 'Hat beim Angeln angebissen ...' : 'Frisch geangelt.' }])),
  honig: { name: 'Honig', kind: 'dorf', wert: 40, desc: 'Süß und golden, von deinen Bienen.' },
  leinen: { name: 'Leinen', kind: 'dorf', wert: 55, desc: 'Feiner Stoff aus der Weberei.' },
  pfannkuchen: { name: 'Pfannkuchen', kind: 'dorf', wert: 95, herzen: 3, desc: 'Mit Mehl, Ei und Milch. Proviant: +3 Herzen.' },
  honigkuchen: { name: 'Honigkuchen', kind: 'dorf', wert: 210, herzen: 6, desc: 'Der beste Kuchen im ganzen Land. Proviant: +6 Herzen.' },
  holz: { name: 'Holz', kind: 'dorf', wert: 10, desc: 'Aus dem Waldstück. Zum Bauen.' },
  muschel: { name: 'Muschel', kind: 'dorf', wert: 25, desc: 'Vom Strand. Schimmert rosa.' },
  kristall: { name: 'Kristall', kind: 'dorf', wert: 70, desc: 'Funkelt. Aus den Felsen der Bergwiese.' },
  erz: { name: 'Erz', kind: 'dorf', wert: 8, desc: 'Aus dem Steinbruch. Die Schmiede macht Eisen daraus.' },
  eisen: { name: 'Eisen', kind: 'dorf', wert: 30, desc: 'Für bessere Schwerter.' },
};

/** Tiere: alle so viele Minuten ein Stück Ware, höchstens "max" liegen bereit. */
export const TIERE = {
  huehnerstall: { ware: 'ei', alle: 5, max: 24, tier: 'huhn', anzahl: 3 },
  kuhstall: { ware: 'milch', alle: 8, max: 15, tier: 'kuh', anzahl: 2 },
  imkerei: { ware: 'honig', alle: 7, max: 18, tier: 'biene', anzahl: 0 },
  schafweide: { ware: 'wolle', alle: 10, max: 12, tier: 'schaf', anzahl: 3 },
  schweinestall: { ware: 'trueffel', alle: 15, max: 8, tier: 'schwein', anzahl: 2 },
};

/** Rezepte in Bäckerei und Schmiede. */
export const REZEPTE = {
  brot: { ort: 'baeckerei', aus: { weizen: 3 }, macht: 'brot', name: 'Brot backen' },
  kuchen: { ort: 'baeckerei', aus: { weizen: 2, ei: 1, milch: 1, erdbeere: 2 }, macht: 'kuchen', name: 'Kuchen backen' },
  eisen: { ort: 'schmiede', aus: { erz: 3 }, macht: 'eisen', name: 'Erz schmelzen' },
  mehl: { ort: 'muehle', aus: { weizen: 2 }, macht: 'mehl', name: 'Weizen mahlen' },
  pfannkuchen: { ort: 'baeckerei', aus: { mehl: 1, ei: 1, milch: 1 }, macht: 'pfannkuchen', name: 'Pfannkuchen backen' },
  honigkuchen: { ort: 'baeckerei', aus: { mehl: 2, honig: 1, ei: 1 }, macht: 'honigkuchen', name: 'Honigkuchen backen' },
  leinen: { ort: 'weberei', aus: { flachs: 3 }, macht: 'leinen', name: 'Leinen weben' },
  pullover: { ort: 'weberei', aus: { wolle: 3 }, macht: 'pullover', name: 'Pullover stricken' },
  trueffelbrot: { ort: 'baeckerei', aus: { brot: 1, trueffel: 1 }, macht: 'trueffelbrot', name: 'Trüffelbrot backen' },
  ...HERD_REZEPTE,
};

/** Schwert-Stufen aus der Schmiede: Schaden pro Schlag. */
export const SCHWERTER = [
  { stufe: 1, name: 'Holzschwert', schaden: 1 },
  { stufe: 2, name: 'Eisenschwert', schaden: 2, kosten: { eisen: 4 }, preis: 150 },
  { stufe: 3, name: 'Meisterschwert', schaden: 3, kosten: { eisen: 10 }, preis: 400 },
  { stufe: 4, name: 'Kristallschwert', schaden: 4, kosten: { eisen: 6, edel_saphir: 2, edel_amethyst: 2 }, preis: 700 },   // Edelsteine aus der Abenteuer-Welt
  { stufe: 5, name: 'Sternenschwert', schaden: 5, kosten: { eisen: 10, edel_rubin: 3, edel_sternsplitter: 1 }, preis: 1000 },
];

/** Leute, die man einstellen kann (einmal bezahlen, dann arbeiten sie von selbst, auch wenn du weg bist). */
export const ARBEITER = {
  bauer: { name: 'Bauer', ort: 'scheune', preis: 300, look: 'bauer', alle: 1, text: 'Sobald du im Dorf bist, ernte ich die reifen Felder, lege alles in die Farmtruhe und säe neu, solange Saat im Beutel ist. Bist du weg, warte ich auf dich.' },
  baecker: { name: 'Bäcker', ort: 'baeckerei', preis: 400, look: 'baecker', alle: 3, rezept: 'brot', text: 'Alle 3 Minuten backe ich aus 3 Weizen ein Brot. Den Weizen hole ich mir zuerst aus der Farmtruhe.' },
  mueller: { name: 'Müller', ort: 'muehle', preis: 450, look: 'mueller', alle: 3, rezept: 'mehl', text: 'Alle 3 Minuten mahle ich 2 Weizen zu Mehl. Den Weizen hole ich mir zuerst aus der Farmtruhe.' },
  weber: { name: 'Weberin', ort: 'weberei', preis: 600, look: 'weberin', alle: 4, rezept: 'leinen', text: 'Alle 4 Minuten webe ich aus 3 Flachs ein Leinen.' },
  knecht: { name: 'Schmiedknecht', ort: 'schmiede', preis: 300, look: 'knecht', laeuft: true, text: 'Ich hole Erz von den Felsen und lege es in die Schmiedekiste. Gibt es keins, bringe ich Stück für Stück Erz aus dem Lager, bis die Kiste voll ist.' },
  lagerist: { name: 'Lagerist', ort: 'lagerhaus', preis: 400, look: 'lagerist', laeuft: true, text: 'Ich ziehe meinen Karren zu allen Truhen und Gebäuden und bringe Eier, Brot, Ernte und das Eisen aus der Schmiedekiste ins Lagerhaus.' },
  schmied: { name: 'Zwergenschmied', ort: 'schmiede', preis: 500, look: 'schmied', alle: 3, rezept: 'eisen', text: 'Alle 3 Minuten nehme ich 3 Erz aus der Schmiedekiste, schmelze es zu Eisen und lege das Eisen zurück in die Kiste.' },
};

/** Schmiedekiste: so viel Erz soll höchstens darin liegen (der Schmiedknecht füllt aus dem Lager bis hierhin auf, mehr holt der Lagerist ab). */
export const SCHMIEDEKISTE_ERZ_MAX = 5;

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
  mueller: ['Hörst du die Flügel? Der Wind ist heute gut.', 'Aus Weizen mache ich Mehl, aus Mehl macht der Bäcker Wunder.', 'Mehl, Ei und Milch: daraus werden Pfannkuchen!'],
  weber: ['Klack, klack macht der Webstuhl.', 'Blauer Flachs wird weißes Leinen. Schön, oder?', 'Die Prinzessin will ein Kleid aus meinem Leinen!'],
  schmied: ['Bei meinem Bart! Gutes Erz hast du da.', 'Klong! Klong! Hörst du das? Musik für Zwergenohren.', 'In meinem Berg hatten wir Essen so heiß wie Lava.', 'Ein Zwerg ohne Amboss ist nur ein kleiner Mann mit Bart.', 'Bring mir Eisen, und ich schmiede dir ein Schwert für Helden.'],
};

/** Tiere: was sie beim Antippen sagen. Einmal am Tag streicheln: beim nächsten Abholen gibt es ein Stück extra. */
export const TIER_LAUTE = {
  huhn: ['Gack!', 'Gack gack!', 'Piep!', 'Bok bok!'],
  kuh: ['Muuuh!', 'Muh!', 'Muuuuuh!'],
  schaf: ['Mäh!', 'Määäh!', 'Mäh mäh!'],
  schwein: ['Oink!', 'Grunz!', 'Oink oink!', 'Schnüffel ...'],
};
