// Fähigkeiten der beiden Klassen, je 3 Stufen. Krieger wertet beim Schmied auf, Magier beim Zauberer.
// Logik: src/abenteuer/abenteuer.js (kraft(id)), Menüs: src/dorf/dorf-spiel.js.
//
//   stein   Edelstein, den das Aufwerten kostet (dazu Münzen, Stufe 3 auch ein Sternsplitter)

export const FAEHIGKEITEN = {
  // ---- Krieger ----
  schlag: {
    klasse: 'krieger', name: 'Schwerthieb', taste: 'A tippen (3er-Kombo)', stein: 'edel_topas',
    stufen: ['Drei schnelle Hiebe hintereinander.', 'Der dritte Hieb trifft breiter und härter (+1).', 'Der dritte Hieb schickt eine leuchtende Schwertwelle los.'],
  },
  wirbel: {
    klasse: 'krieger', name: 'Rundumschlag', taste: 'A halten, loslassen', stein: 'edel_rubin',
    stufen: ['Ein Wirbel rund um dich herum.', 'Lädt schneller und trifft weiter.', 'Doppelwirbel mit Flammenring (+1).'],
  },
  sprint: {
    klasse: 'krieger', name: 'Sprintschlag', taste: 'Laufen und 2× schnell A', stein: 'edel_smaragd',
    stufen: ['Du schießt 3 Felder nach vorn und schlägst alles weg.', '4 Felder weit und +1 Schaden.', '5 Felder, am Ende eine Schockwelle.'],
  },
  // ---- Magier ----
  kugel: {
    klasse: 'magier', name: 'Arkankugel', taste: 'A tippen', stein: 'edel_saphir',
    stufen: ['Eine schnelle Kugel zum nächsten Gegner.', 'Zwei Kugeln im Fächer.', 'Drei Kugeln, die Gegner verfolgen.'],
  },
  fels: {
    klasse: 'magier', name: 'Felswurf', taste: 'A halten, loslassen', stein: 'edel_topas',
    stufen: ['Ein Felsbrocken mit Einschlag.', 'Größerer Einschlag (+1).', 'Meteorhagel: drei Brocken auf einmal.'],
  },
  sprung: {
    klasse: 'magier', name: 'Arkansprung', taste: 'Laufen und 2× schnell A', stein: 'edel_amethyst',
    stufen: ['Du springst blitzschnell 3 Felder weit.', 'Bei der Landung eine Druckwelle.', 'Arkannova: riesige Druckwelle mit Blitzen.'],
  },
};

/** Was die nächste Stufe kostet (Stufe 2 oder 3). */
export function aufwertKosten(id, stufe) {
  const f = FAEHIGKEITEN[id];
  if (!f || stufe < 2 || stufe > 3) return null;
  return stufe === 2
    ? { muenzen: 250, items: { [f.stein]: 2 } }
    : { muenzen: 600, items: { [f.stein]: 3, edel_sternsplitter: 1 } };
}

/** Das Schild des Kriegers (B 2× tippen, beim zweiten Mal halten). */
export const SCHILD_DAUER = 5;
export const SCHILD_PAUSE = 1;
