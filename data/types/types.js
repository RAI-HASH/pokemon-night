// Monster- und Attacken-Typen und wie gut sie gegeneinander sind.

export const TYPES = {
  normal: { name: 'Normal', color: '#a8a878' },
  feuer: { name: 'Feuer', color: '#f08030' },
  wasser: { name: 'Wasser', color: '#4a90e2' },
  pflanze: { name: 'Pflanze', color: '#5cc05a' },
};

// Schadens-Faktor: EFFECT[Angriffs-Typ][Verteidiger-Typ]. Fehlt ein Eintrag, ist der Faktor 1.
// 2 = sehr effektiv, 0.5 = nicht sehr effektiv.
export const EFFECT = {
  feuer: { pflanze: 2, wasser: 0.5, feuer: 0.5 },
  wasser: { feuer: 2, pflanze: 0.5, wasser: 0.5 },
  pflanze: { wasser: 2, feuer: 0.5, pflanze: 0.5 },
};
