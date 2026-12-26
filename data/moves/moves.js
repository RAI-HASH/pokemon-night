// Alle Attacken. power = Stärke, pp = wie oft man sie einsetzen kann (bis zur nächsten Heilung).

export const MOVES = {
  rempler: { name: 'Rempler', type: 'normal', power: 40, pp: 35 },
  kratzer: { name: 'Kratzer', type: 'normal', power: 45, pp: 30 },
  funken: { name: 'Funkenflug', type: 'feuer', power: 45, pp: 25 },
  spritzer: { name: 'Spritzer', type: 'wasser', power: 45, pp: 25 },
  blattwurf: { name: 'Blattwurf', type: 'pflanze', power: 45, pp: 25 },
};

// Wenn alle Attacken leer sind, kämpft das Monster mit dieser Notwehr-Attacke.
export const STRUGGLE = { name: 'Notwehr', type: 'normal', power: 35, pp: 1 };
