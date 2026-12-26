// Monster- und Attacken-Typen und wie gut sie gegeneinander sind.

export const TYPES = {
  normal: { name: 'Normal', color: '#a8a878' },
  feuer: { name: 'Feuer', color: '#f08030' },
  wasser: { name: 'Wasser', color: '#4a90e2' },
  pflanze: { name: 'Pflanze', color: '#5cc05a' },
  elektro: { name: 'Elektro', color: '#e8b800' },
  gestein: { name: 'Gestein', color: '#a08c3c' },
  flug: { name: 'Flug', color: '#8a78e0' },
  geist: { name: 'Geist', color: '#705898' },
  eis: { name: 'Eis', color: '#7fd4f0' },
  nacht: { name: 'Nacht', color: '#3a3358' },
};

// Schadens-Faktor: EFFECT[Angriffs-Typ][Verteidiger-Typ]. Fehlt ein Eintrag, ist der Faktor 1.
// 2 = sehr effektiv, 0.5 = nicht sehr effektiv.
export const EFFECT = {
  normal: { gestein: 0.5, geist: 0.5 },
  feuer: { pflanze: 2, eis: 2, wasser: 0.5, feuer: 0.5, gestein: 0.5 },
  wasser: { feuer: 2, gestein: 2, pflanze: 0.5, wasser: 0.5 },
  pflanze: { wasser: 2, gestein: 2, feuer: 0.5, pflanze: 0.5, flug: 0.5 },
  elektro: { wasser: 2, flug: 2, pflanze: 0.5, elektro: 0.5, gestein: 0.5 },
  gestein: { feuer: 2, flug: 2, eis: 2, wasser: 0.5, pflanze: 0.5 },
  flug: { pflanze: 2, elektro: 0.5, gestein: 0.5 },
  geist: { geist: 2, flug: 1, normal: 0.5, nacht: 0.5 },
  eis: { pflanze: 2, flug: 2, feuer: 0.5, wasser: 0.5, eis: 0.5 },
  nacht: { geist: 2, normal: 2, nacht: 0.5, gestein: 0.5 },
};
