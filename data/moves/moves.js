// Alle Attacken.
//   power = Stärke   pp = wie oft man sie einsetzen kann (bis zur nächsten Heilung)
//   acc   = Trefferchance in Prozent (fehlt = trifft immer)

export const MOVES = {
  // Normal
  rempler: { name: 'Rempler', type: 'normal', power: 40, pp: 35 },
  kratzer: { name: 'Kratzer', type: 'normal', power: 45, pp: 30 },
  biss: { name: 'Biss', type: 'normal', power: 60, pp: 25 },
  wuchtschlag: { name: 'Wuchtschlag', type: 'normal', power: 80, pp: 15, acc: 90 },
  schmetterschlag: { name: 'Schmetterschlag', type: 'normal', power: 110, pp: 5, acc: 80 },

  // Feuer
  funken: { name: 'Funkenflug', type: 'feuer', power: 45, pp: 25 },
  glutball: { name: 'Glutball', type: 'feuer', power: 60, pp: 20 },
  flammenwurf: { name: 'Flammenwurf', type: 'feuer', power: 85, pp: 15, acc: 95 },
  infernostoss: { name: 'Infernostoß', type: 'feuer', power: 110, pp: 5, acc: 85 },

  // Wasser
  spritzer: { name: 'Spritzer', type: 'wasser', power: 45, pp: 25 },
  wasserstrahl: { name: 'Wasserstrahl', type: 'wasser', power: 65, pp: 20 },
  flutwelle: { name: 'Flutwelle', type: 'wasser', power: 90, pp: 15, acc: 95 },
  tsunami: { name: 'Tsunami', type: 'wasser', power: 110, pp: 5, acc: 85 },

  // Pflanze
  blattwurf: { name: 'Blattwurf', type: 'pflanze', power: 45, pp: 25 },
  rankenhieb: { name: 'Rankenhieb', type: 'pflanze', power: 60, pp: 20 },
  blattsturm: { name: 'Blattsturm', type: 'pflanze', power: 90, pp: 10, acc: 90 },
  sonnenstrahl: { name: 'Sonnenstrahl', type: 'pflanze', power: 110, pp: 5, acc: 85 },
};

// Wenn alle Attacken leer sind, kämpft das Monster mit dieser Notwehr-Attacke.
export const STRUGGLE = { name: 'Notwehr', type: 'normal', power: 35, pp: 1 };
