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
  // Elektro
  stromstoss: { name: 'Stromstoß', type: 'elektro', power: 45, pp: 25 },
  blitzschlag: { name: 'Blitzschlag', type: 'elektro', power: 65, pp: 20 },
  donnerkeil: { name: 'Donnerkeil', type: 'elektro', power: 90, pp: 15, acc: 95 },
  gewitter: { name: 'Gewitter', type: 'elektro', power: 110, pp: 5, acc: 80 },

  // Gestein
  steinwurf: { name: 'Steinwurf', type: 'gestein', power: 45, pp: 25 },
  felsbrocken: { name: 'Felsbrocken', type: 'gestein', power: 65, pp: 20, acc: 95 },
  geroellhagel: { name: 'Geröllhagel', type: 'gestein', power: 90, pp: 10, acc: 90 },
  bergsturz: { name: 'Bergsturz', type: 'gestein', power: 110, pp: 5, acc: 80 },

  // Flug
  fluegelschlag: { name: 'Flügelschlag', type: 'flug', power: 45, pp: 25 },
  windstoss: { name: 'Windstoß', type: 'flug', power: 60, pp: 20 },
  sturzflug: { name: 'Sturzflug', type: 'flug', power: 90, pp: 15, acc: 95 },
  orkan: { name: 'Orkan', type: 'flug', power: 110, pp: 5, acc: 80 },

  // Geist
  schreck: { name: 'Schreck', type: 'geist', power: 45, pp: 25 },
  spukball: { name: 'Spukball', type: 'geist', power: 65, pp: 20 },
  schattenhieb: { name: 'Schattenhieb', type: 'geist', power: 90, pp: 15, acc: 95 },
  fluchwelle: { name: 'Fluchwelle', type: 'geist', power: 110, pp: 5, acc: 80 },

  // Eis
  frostatem: { name: 'Frostatem', type: 'eis', power: 50, pp: 25 },
  eisspeer: { name: 'Eisspeer', type: 'eis', power: 70, pp: 20 },
  blizzard: { name: 'Blizzard', type: 'eis', power: 95, pp: 10, acc: 90 },
  gletschersturz: { name: 'Gletschersturz', type: 'eis', power: 110, pp: 5, acc: 80 },

  // Nacht
  dunkelhieb: { name: 'Dunkelhieb', type: 'nacht', power: 50, pp: 25 },
  nachtschlag: { name: 'Nachtschlag', type: 'nacht', power: 70, pp: 20 },
  duesterwelle: { name: 'Düsterwelle', type: 'nacht', power: 95, pp: 10, acc: 90 },
  schwarzesloch: { name: 'Schwarzes Loch', type: 'nacht', power: 110, pp: 5, acc: 80 },
};

// Status-Attacken: richten keinen Schaden an (power 0), sondern lösen einen Zustand aus oder heilen.
//   effect.status = Zustand beim Gegner (gift | brand | laehmung | schlaf)   effect.heal = Anteil der Max-KP, den man selbst zurückbekommt
export const STATUS_MOVES = {
  schlummerlied: { name: 'Schlafsang', type: 'geist', power: 0, pp: 15, acc: 75, effect: { status: 'schlaf' } },
  giftwolke: { name: 'Giftwolke', type: 'pflanze', power: 0, pp: 15, acc: 85, effect: { status: 'gift' } },
  donnerwelle: { name: 'Donnerwelle', type: 'elektro', power: 0, pp: 15, acc: 90, effect: { status: 'laehmung' } },
  glutschleier: { name: 'Glutschleier', type: 'feuer', power: 0, pp: 15, acc: 85, effect: { status: 'brand' } },
  erholung: { name: 'Erholung', type: 'normal', power: 0, pp: 10, effect: { heal: 0.5 } },
};
Object.assign(MOVES, STATUS_MOVES);

// Wenn alle Attacken leer sind, kämpft das Monster mit dieser Notwehr-Attacke.
export const STRUGGLE = { name: 'Notwehr', type: 'normal', power: 35, pp: 1 };
