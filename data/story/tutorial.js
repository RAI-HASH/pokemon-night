// Tutorial im Heimatdorf (erstes Spiel) und Spielführer im Pause-Menü. Nur Texte und Ablauf als Daten.
// Logik: src/dorf/tutorial.js. Die Fähigkeiten-Texte kommen aus data/abenteuer/faehigkeiten.js.
//
// Ablauf: 1. Die Mentorin begrüßt dich und zeigt das Dorf (Kamerafahrt zu Runenstein, Bautafel, Markt, Portal).
//         2. Du wählst am Runenstein deine Klasse.
//         3. Sie erklärt die Fähigkeiten deiner Klasse und wie jede Stufe sie verändert.
//         4. Das Portal öffnet sich. Die erste Reise zeigt den Anfangsfilm (data/story/filme.js: vorgeschichte).

export const MENTORIN = { name: 'Meisterin Aldis', look: 'ritter1' };

/** Teil 1: Begrüßung und Rundgang. ort: { runenstein, tafel, kiste, portal, dungeon } in Feldern. */
export const RUNDGANG = (p) => [
  `Aldis|Da bist du ja, ${p.name}. Ich bin Aldis und war einst Hüterin der Grenzwacht.`,
  `Aldis|${p.dorfname} ist jetzt dein Zuhause. Noch ist es klein, aber das ändert sich.`,
];

export const STATIONEN = [
  { ort: 'runenstein', text: ['Aldis|Das ist der Runenstein. Hier entscheidest du, wer du bist: Krieger oder Magier.', 'Aldis|Hier wählst du später auch Waffe und Rüstung.'] },
  { ort: 'tafel', text: ['Aldis|An der Bautafel baust du Äcker, Ställe, eine Schmiede, einen Magierturm und viel Schmuck.', 'Aldis|Die Schmiede lehrt Krieger, der Magierturm lehrt Magier.'] },
  { ort: 'kiste', text: ['Aldis|In der Marktkiste verkaufst du Ernte und Fundstücke und kaufst Saat.'] },
  { ort: 'dungeon', text: ['Aldis|Das dunkle Tor führt in den Dungeon der zehn Kammern. Jeder Lauf würfelt die Räume neu.', 'Aldis|Geh erst hinein, wenn du stärker bist.'] },
  { ort: 'portal', text: ['Aldis|Und das ist das Reiseportal. Es bringt dich hinaus in die Welt.', 'Aldis|Es öffnet sich erst, wenn du deinen Weg gewählt hast.'] },
];

export const ZUM_STEIN = ['Aldis|Geh jetzt zum Runenstein neben deinem Haus und wähle deine Klasse. Ich komme gleich nach.'];
export const NOCH_NICHT = ['Das Portal schimmert, aber es lässt dich nicht durch.', 'Aldis|Erst die Klasse! Der Runenstein steht neben deinem Haus.'];

/** Teil 2: nach der Klassenwahl. */
export const KLASSE_GEWAEHLT = {
  krieger: ['Aldis|Ein Krieger also. Schwert und Schild, mitten hinein ins Getümmel.', 'Aldis|Hör gut zu, das rettet dir das Leben.'],
  magier: ['Aldis|Ein Magier also. Arkane Kraft, aus der Ferne und mit Bedacht.', 'Aldis|Hör gut zu, das rettet dir das Leben.'],
};

export const STUFEN_ERKLAERT = [
  'Aldis|Jede Fähigkeit hat 20 Stufen. Mit jeder Stufe wird sie stärker und prächtiger.',
  'Aldis|Auf Stufe 3, 5, 10 und 15 verändert sie sich ganz: neue Wellen, mehr Kugeln, Feuer und Blitze.',
  'Aldis|Stufe 20 ist die Meisterstufe. Dann beherrschst du einen Angriff, von dem man in Liedern singt.',
  'Aldis|Aufwerten kostet Münzen und Edelsteine, ab Stufe 10 auch Sternsplitter. Wie weit man dich lehrt, hängt davon ab, wie weit du in der Geschichte bist.',
];

export const ABSCHLUSS = [
  'Aldis|Noch drei Dinge. Deine Herzen oben links sind dein Leben. Heiltränke füllen sie wieder auf.',
  'Aldis|Fällst du um, wachst du im letzten Gasthaus auf. Dort schläfst du auch, um zu heilen.',
  'Aldis|Und die Nacht: Draußen wird es finster. Bleib im Licht von Laternen und Rastfeuern.',
  'Aldis|Alle 25 Minuten schlägt fern im Norden die Glocke. Dann stehen die Toten auf.',
  'Aldis|Alles noch einmal zum Nachlesen steht im Menü unter „Spielführer“.',
  'Aldis|Das Portal ist jetzt offen. Geh nach Hollerbrunn, dort ist heute Erntefest.',
  'Aldis|Und hör gut zu, wenn die alte Oda am Feuer von der Glocke erzählt.',
];

/** Spielführer im Pause-Menü: Themen mit Seiten. */
export const SPIELFUEHRER = [
  { titel: 'Steuerung', seiten: ['Steuerkreuz unten links: laufen. B halten: rennen.', 'A: sprechen, öffnen, angreifen. START: Menü.', 'Text antippen blättert weiter.'] },
  { titel: 'Krieger', seiten: ['Schwerthieb: A tippen, drei Hiebe hintereinander.', 'Rundumschlag: A halten und loslassen.', 'Sprintschlag: beim Laufen B antippen, du stürmst zum nächsten Gegner.', 'Schild: stehen und B halten, Zauberkugeln prallen ab.', 'Bumerang: Y antippen. Y halten: Spezialangriff deiner Waffe.', 'Laufen und zweimal schnell A: Standardangriff deiner Waffe.'] },
  { titel: 'Magier', seiten: ['Arkankugel: A tippen, die Kugel sucht den nächsten Gegner.', 'Felswurf: A halten und loslassen, ein Brocken schlägt ein.', 'Arkansprung: beim Laufen B antippen.', 'Bannrune: Y antippen, sie stößt Gegner weg. Y halten: Flächenzauber deines Stabs.', 'Laufen und zweimal schnell A: gezielter Zauber deines Stabs.'] },
  { titel: 'Fähigkeiten und Stufen', seiten: ['Jede Fähigkeit hat 20 Stufen. Jede Stufe macht sie stärker.', 'Auf Stufe 3, 5, 10 und 15 kommt etwas Neues dazu, Stufe 20 ist die Meisterstufe.', 'Krieger lernen beim Schmied, Magier im Magierturm.', 'Kosten: Münzen und Edelsteine, ab Stufe 10 Sternsplitter.'] },
  { titel: 'Waffen und Rüstung', seiten: ['Waffen findest du in Truhen, bei Eliten und bei Bossen.', 'Am Runenstein rüstest du Waffe und Outfit aus.', 'Seltene Waffen haben eine eigene Meisterkunst.'] },
  { titel: 'Herzen und Tränke', seiten: ['Die Herzen oben links sind dein Leben.', 'Heiltrank: 1 Herz. Kraftelixier: 2 Herzen. Lebenssaft: alle.', 'Tränke nimmst du im Menü unter „Beutel“.'] },
  { titel: 'Gasthäuser', seiten: ['Sprich mit dem Wirt oder leg dich oben ins Bett: Herzen voll.', 'Nach dem Umfallen wachst du im letzten Gasthaus auf.'] },
  { titel: 'Nacht, Licht und Glocke', seiten: ['Nachts und in Höhlen ist es finster. Laternen, Feuerschalen und Rastfeuer geben Licht.', 'Rastfeuer: rasten heilt und speichert, die Gegner kommen aber zurück.', 'Alle 25 Minuten schlägt die Glocke. Tote brechen aus dem Boden, die Nächte werden dunkler.'] },
  { titel: 'Beute und Material', seiten: ['Gegner lassen Material fallen: Knochenstaub, Glockenbronze, Runenstaub ...', 'Eliten und Truhen geben Gebietsmaterial und Edelsteine.', 'Material brauchst du für Waffen, Rüstung, Tränke und Aufträge.'] },
  { titel: 'Geschichte', seiten: ['„Das Letzte Geläut“ hat neun Akte. Jeder endet mit einem großen Gegner.', 'Für jeden besiegten Diener der Glocke erwacht eine Strophe des alten Liedes.', 'Mit allen Strophen kannst du dem Glockenherrn entgegentreten.'] },
  { titel: 'Aufträge und Chroniken', seiten: ['Leute in den Orten bitten um Hilfe. Das Menü zeigt deine Aufträge.', 'Jeder Ort hat einen Chronisten. Hilfst du allen, erzählt er die ganze Geschichte und schenkt dir etwas.'] },
  { titel: 'Heimatdorf', seiten: ['Bautafel: bauen. Marktkiste: kaufen und verkaufen. Steinbruch: Erz abbauen.', 'Tiere, Felder und Arbeiter bringen Ertrag, auch wenn du unterwegs bist.', 'Im Menü bringt dich „Nach Hause“ jederzeit zurück.'] },
  { titel: 'Dungeon', seiten: ['Das dunkle Tor im Dorf führt in zehn Kammern.', 'Jeder Lauf würfelt die Räume neu, tiefer wird es schwerer.', 'Druckplatten: beide gleichzeitig drücken, dann öffnet sich eine Geheimtruhe.'] },
  { titel: 'Zu zweit', seiten: ['Im Menü unter „Zusammen spielen“ verbindest du dich mit einem Freund.', 'Ihr seht dieselben Szenen und kommt gemeinsam in der Geschichte weiter.', 'Fällt einer um, kann der andere ihm aufhelfen.'] },
  { titel: 'Weltkarte und Reisen', seiten: ['Im Menü zeigt „Karte“ die ganze Welt.', 'Orte, die du schon kennst, kannst du direkt anreisen.'] },
];
