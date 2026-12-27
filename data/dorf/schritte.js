// Erste Schritte im Heimatdorf: kleine Ziele mit kleiner Belohnung, damit man weiß, was sinnvoll ist.
// pruefe(dorf) sagt, ob das Ziel geschafft ist (Logik: src/dorf/schritte.js).

const hat = (dorf, art) => dorf.objekte.some((o) => o.art === art);

export const ERSTE_SCHRITTE = [
  { id: 'saeen', text: 'Bepflanze 4 Äcker', pruefe: (d) => d.objekte.filter((o) => o.art === 'feld' && o.saat).length >= 4, muenzen: 50 },
  { id: 'verkaufen', text: 'Verkaufe deine Ernte am Marktstand', pruefe: (d) => (d.verkauft ?? 0) > 0, muenzen: 60 },
  { id: 'erz', text: 'Bau Erz an den Felsen ab', pruefe: (d) => Object.keys(d.erz ?? {}).length > 0, muenzen: 60 },
  { id: 'huehner', text: 'Bau einen Hühnerstall', pruefe: (d) => hat(d, 'huehnerstall'), muenzen: 80 },
  { id: 'bauer', text: 'Bau eine Scheune und stell einen Bauern ein', pruefe: (d) => hat(d, 'scheune') && !!d.arbeiter?.bauer, muenzen: 100 },
  { id: 'auftrag', text: 'Liefere einen Auftrag an der Tafel', pruefe: (d) => (d.auftraege?.erledigt ?? 0) > 0, muenzen: 100 },
  { id: 'baeckerei', text: 'Bau eine Bäckerei', pruefe: (d) => hat(d, 'baeckerei'), muenzen: 120 },
  { id: 'stufe2', text: 'Mach aus dem Weiler ein Dorf (Stufe 2)', pruefe: (d) => (d.stufe ?? 1) >= 2, muenzen: 150 },
];

/** Geschenk, wenn das Dorf eine neue Stufe erreicht (Stufe 2 bis 5). */
export const STUFEN_GESCHENK = {
  2: { muenzen: 150, items: { saat_karotte: 6 } },
  3: { muenzen: 250, items: { edel_topas: 2 } },
  4: { muenzen: 400, items: { edel_saphir: 2 } },
  5: { muenzen: 600, items: { edel_sternsplitter: 1 } },
};
