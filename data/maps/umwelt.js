// Tageszeit, Wetter und Beeren der Außenkarten. Wird in index.js auf die Karten angewendet.

// Klima: bestimmt, wie oft es regnet, nebelt oder schneit (Tabellen: src/systems/zeit/zeit.js). Ohne Eintrag: 'mild'.
export const CLIMATE_OF = {
  salzbucht: 'nass', floszroute: 'nass', nebelmoor: 'nass', route5: 'nass',
  felsheim: 'sandig', route4: 'sandig', route3: 'sandig',
  aschendorf: 'aschig', route6: 'aschig',
  frostpfad: 'kalt', frostzinne: 'kalt', nachtgipfel: 'kalt',
};

// Monster, die nur nachts auftauchen (zusätzlich zur normalen Tabelle der Karte).
export const NIGHT_ENCOUNTERS = {
  fluesterwald: [{ species: 'nebuli', min: 4, max: 6, weight: 20 }],
  route2: [{ species: 'nachtfang', min: 9, max: 11, weight: 14 }, { species: 'nebuli', min: 8, max: 10, weight: 10 }],
  route3: [{ species: 'nachtfang', min: 18, max: 21, weight: 14 }, { species: 'schemi', min: 17, max: 20, weight: 10 }],
  route5: [{ species: 'nachtfang', min: 33, max: 36, weight: 12 }, { species: 'laternix', min: 33, max: 36, weight: 10 }],
  route6: [{ species: 'nachtfang', min: 40, max: 43, weight: 12 }, { species: 'schattenfalke', min: 40, max: 43, weight: 8 }],
  nebelmoor: [{ species: 'sternenwisch', min: 35, max: 38, weight: 10 }],
};

// Beerenbüsche: Feld "2" an diesen Stellen (x, y). Sie stehen frei auf Gras neben den Wegen.
export const BERRY_BUSHES = {
  fluesterwald: [[15, 7], [10, 3]],
  kristallstadt: [[21, 12]],
  route2: [[5, 6]],
  salzbucht: [[4, 9]],
  voltburg: [[10, 14]],
  route3: [[4, 6], [23, 6]],
  felsheim: [[24, 10]],
  route4: [[12, 13], [3, 17]],
  windkamm: [[17, 18]],
  route5: [[20, 6]],
  route6: [[15, 6], [5, 16]],
  aschendorf: [[6, 7]],
  aeternum: [[27, 3]],
};

/** Wendet Klima, Nacht-Monster und Beerenbüsche auf eine Karte an (gibt eine neue Karte zurück). */
export function withUmwelt(m) {
  const bushes = BERRY_BUSHES[m.id] ?? [];
  const rows = bushes.length
    ? m.rows.map((row, y) => bushes.reduce((r, [bx, by]) => (by === y ? r.slice(0, bx) + '2' + r.slice(bx + 1) : r), row))
    : m.rows;
  const night = NIGHT_ENCOUNTERS[m.id];
  return {
    ...m,
    rows,
    ...(CLIMATE_OF[m.id] ? { climate: CLIMATE_OF[m.id] } : {}),
    ...(night && m.encounters ? { encounters: [...m.encounters, ...night.map((e) => ({ ...e, when: 'nacht' }))] } : {}),
  };
}
