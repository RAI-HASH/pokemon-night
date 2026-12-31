import { FAEHIGKEIT_MUENZEN } from './balance.js';
// Fähigkeiten der beiden Klassen, je 20 Stufen (Stufe 20 = Meisterstufe). Krieger wertet beim Schmied auf, Magier beim Zauberer.
// Logik: src/abenteuer/abenteuer.js (kraft(id)), Bilder: src/abenteuer/waffenbild.js, Menüs: src/dorf/dorf-spiel.js.
//
// Jede Stufe macht den Angriff etwas stärker und prächtiger; bei den Meilensteinen kommt etwas Neues dazu:
//   3 und 5: die alten Stufen 2 und 3 (alte Spielstände werden umgestellt, siehe kraftUmstellen)
//   10, 15:  neue Effekte;  20: Meisterstufe, ein gottgleicher Angriff (mit kurzer Abklingzeit, damit er besonders bleibt)
//   stein    Edelstein, den das Aufwerten kostet (dazu Münzen, ab Stufe 10 auch Sternsplitter)

export const MAX_STUFE = 20;
export const MEISTER_STUFE = 20;
export const MEILENSTEINE = [3, 5, 10, 15, 20];

/** Ränge, die man im Menü sieht. */
export function rang(stufe) {
  return stufe >= 20 ? 'Meister' : stufe >= 15 ? 'Großmeister' : stufe >= 10 ? 'Experte' : stufe >= 5 ? 'Geselle' : 'Lehrling';
}

export const FAEHIGKEITEN = {
  // ---- Krieger ----
  schlag: {
    klasse: 'krieger', name: 'Schwerthieb', taste: 'A tippen (3er-Kombo)', stein: 'edel_topas', meister: 'Himmelsklinge',
    jede: 'Alle Hiebe werden härter und leuchten heller.',
    stufen: { 1: 'Drei schnelle Hiebe hintereinander.', 3: 'Der dritte Hieb trifft breiter und härter (+1).', 5: 'Der dritte Hieb schickt eine leuchtende Schwertwelle los.',
      10: 'Die Schwertwelle wird riesig, durchbohrt alles und hinterlässt eine Lichtspur.', 15: 'Drei Schwertwellen im Fächer, mit Blitzen am Rand.',
      20: 'MEISTERSTUFE – Himmelsklinge: Ein gewaltiges Schwert aus Licht stürzt vom Himmel auf den Gegner und zerreißt den Boden.' },
  },
  wirbel: {
    klasse: 'krieger', name: 'Rundumschlag', taste: 'A halten, loslassen', stein: 'edel_rubin', meister: 'Klingensturm',
    jede: 'Lädt schneller und trifft weiter.',
    stufen: { 1: 'Ein Wirbel rund um dich herum.', 3: 'Lädt schneller und trifft weiter.', 5: 'Doppelwirbel mit Flammenring (+1).',
      10: 'Der Flammenring rollt als Feuerwelle nach außen.', 15: 'Dreifachwirbel, die Feuerwelle wird zur Feuersbrunst.',
      20: 'MEISTERSTUFE – Meisterkunst: Lange halten entfesselt die eigene Meisterkunst deiner Waffe. Jede Waffe hat eine andere (Übungsschwert: Klingensturm).' },
  },
  sprint: {
    klasse: 'krieger', name: 'Sprintschlag', taste: 'Laufen und 2× schnell A', stein: 'edel_smaragd', meister: 'Kometensturz',
    jede: 'Weiter, schneller und härter.',
    stufen: { 1: 'Du schießt 3 Felder nach vorn und schlägst alles weg.', 3: 'Weiter und +1 Schaden.', 5: 'Am Ende eine Schockwelle.',
      10: 'Du ziehst eine brennende Spur hinter dir her.', 15: 'Deine Spiegelbilder schlagen ein zweites Mal zu.',
      20: 'MEISTERSTUFE – Kometensturz: Du wirst zum goldenen Kometen, am Ende bricht ein Sternenfeuer los.' },
  },
  schild: {
    klasse: 'krieger', name: 'Schild', taste: 'Stehen und B halten', stein: 'edel_saphir', meister: 'Ägis der Götter',
    jede: 'Hält länger und ist schneller wieder bereit.',
    stufen: { 1: 'Ein Schild, das alles abprallen lässt (bis 5 Sekunden).', 5: 'Parade: Blockst du gleich am Anfang, ist der Angreifer betäubt.',
      10: 'Dornen: Wer gegen den Schild stößt, wird verletzt.', 15: 'Beim Loslassen stößt der Schild eine Druckwelle aus, stärker je mehr du geblockt hast.',
      20: 'MEISTERSTUFE – Ägis der Götter: Jeder Block lädt göttlichen Zorn, beim Loslassen schießen Lichtstrahlen in alle Gegner.' },
  },
  // ---- Magier ----
  kugel: {
    klasse: 'magier', name: 'Arkankugel', taste: 'A tippen', stein: 'edel_saphir', meister: 'Sternenherz',
    jede: 'Die Kugeln werden größer, heller und härter.',
    stufen: { 1: 'Eine schnelle Kugel zum nächsten Gegner.', 3: 'Zwei Kugeln im Fächer.', 5: 'Drei Kugeln, die Gegner verfolgen.',
      10: 'Vier Kugeln, die beim Treffer zerplatzen.', 15: 'Fünf Kugeln, Kettenblitze springen zu weiteren Gegnern.',
      20: 'MEISTERSTUFE – Sternenherz: Jeder vierte Zauber ist eine riesige Sternenkugel, die Gegner anzieht und als Nova zerbirst.' },
  },
  fels: {
    klasse: 'magier', name: 'Felswurf', taste: 'A halten, loslassen', stein: 'edel_topas', meister: 'Weltenbrecher',
    jede: 'Größere Einschläge und mehr Schaden.',
    stufen: { 1: 'Ein Felsbrocken mit Einschlag.', 3: 'Größerer Einschlag (+1).', 5: 'Meteorhagel: drei Brocken auf einmal.',
      10: 'Fünf Meteore, sie hinterlassen glühende Krater.', 15: 'Die Meteore zersplittern in Flammensplitter.',
      20: 'MEISTERSTUFE – Meisterkunst: Lange halten entfesselt die eigene Meisterkunst deines Stabs. Jeder Stab hat eine andere (Holzstab: Weltenbrecher).' },
  },
  sprung: {
    klasse: 'magier', name: 'Arkansprung', taste: 'Laufen und 2× schnell A', stein: 'edel_amethyst', meister: 'Riss der Welten',
    jede: 'Weiter und mit stärkerer Druckwelle.',
    stufen: { 1: 'Du springst blitzschnell 3 Felder weit.', 3: 'Bei der Landung eine Druckwelle.', 5: 'Arkannova: riesige Druckwelle mit Blitzen.',
      10: 'Am Absprung bleibt ein Arkanriss, der nachexplodiert.', 15: 'Kettenblitze treffen jeden Gegner in der Nähe.',
      20: 'MEISTERSTUFE – Riss der Welten: Die Zeit bleibt stehen, die Welt reißt auf und Blitze schlagen in alle Gegner.' },
  },
  bann: {
    klasse: 'magier', name: 'Bannrune', taste: 'Y antippen', stein: 'edel_smaragd', meister: 'Siegel',
    jede: 'Größerer Kreis und etwas mehr Schaden.',
    stufen: { 1: 'Eine Rune unter dir stößt Gegner in der Nähe weg (wenig Schaden).', 3: 'Größerer Kreis (+1).', 5: 'Die Rune bleibt liegen und bremst Gegner darin.',
      10: 'Die liegende Rune pulsiert noch zweimal.', 15: 'Eine zweite Rune erscheint unter dem nächsten Gegner.',
      20: 'MEISTERSTUFE – Meisterkunst der Rune: ein riesiges Siegel bannt alle Gegner darin und zerbirst. Jede Rune hat eine eigene (Schutzrune: Siegel der Ewigkeit).' },
  },
  // ---- Krieger: Bumerang (beim Schmied, steht hier hinten, damit die alten Menüs gleich bleiben) ----
  bumerang: {
    klasse: 'krieger', name: 'Bumerang', taste: 'Y antippen', stein: 'edel_amethyst', meister: 'Wirbelsturm',
    jede: 'Fliegt weiter und trifft etwas härter.',
    stufen: { 1: 'Ein Bumerang fliegt 4 Felder weit und kommt zurück, trifft hin und zurück (wenig Schaden).', 3: 'Fliegt weiter (+1).', 5: 'Zwei Bumerangs im Fächer.',
      10: 'Am Wendepunkt wirbelt der Bumerang kurz und trifft alles darum.', 15: 'Drei Bumerangs, auf dem Rückweg ziehen sie Gegner mit.',
      20: 'MEISTERSTUFE – Meisterkunst des Bumerangs: ein riesiger Bumerang kreist um dich und fliegt dann los. Jeder Bumerang hat eine eigene (Holzbumerang: Wirbelsturm).' },
  },
};

/** Text für eine Stufe: Meilenstein oder „wird stärker“. */
export function stufenText(id, stufe) {
  const f = FAEHIGKEITEN[id];
  return f?.stufen[stufe] ?? f?.jede ?? '';
}

/** Was die nächste Stufe kostet (2 bis 20): Münzen nach Weltbuch 10c (150 bis 4000), Edelsteine, ab Stufe 10 Sternsplitter. */
export function aufwertKosten(id, stufe) {
  const f = FAEHIGKEITEN[id];
  if (!f || stufe < 2 || stufe > MAX_STUFE) return null;
  const items = { [f.stein]: 1 + Math.floor((stufe - 1) / 4) };
  const splitter = { 10: 1, 15: 1, 20: 3 }[stufe];
  if (splitter) items.edel_sternsplitter = splitter;
  return { muenzen: FAEHIGKEIT_MUENZEN[stufe], items };
}

/** Alte Spielstände hatten Stufen 1–3: Stufe 2 und 3 entsprechen jetzt Stufe 3 und 5 (dieselben Effekte). */
export function kraftUmstellen(flags) {
  if (!flags || flags.kraftV >= 2) return false;
  for (const [id, n] of Object.entries(flags.kraft ?? {})) flags.kraft[id] = n >= 3 ? 5 : n >= 2 ? 3 : 1;
  flags.kraftV = 2;
  return true;
}

/** Das Schild des Kriegers (B 2× tippen, beim zweiten Mal halten). */
export const SCHILD_DAUER = 5;
export const SCHILD_PAUSE = 1;
