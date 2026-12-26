// Fähigkeiten: ein passiver Vorteil, den jedes Monster im Kampf hat.
// Die Art bekommt eine Fähigkeit passend zu ihrem Typ (Auswahl je Art fest, aus dem Namen berechnet).
// Eine Art kann sie in ihren Daten mit  ability: 'id'  selbst festlegen.
// Die Wirkung steckt in src/battle/battle-logic.js und battle.js.

export const ABILITIES = {
  flammenhaut: { name: 'Flammenhaut', text: 'Wer es berührt, verbrennt sich manchmal (30 %).' },
  giftdorn: { name: 'Giftdorn', text: 'Wer es berührt, wird manchmal vergiftet (30 %).' },
  statik: { name: 'Statik', text: 'Wer es berührt, wird manchmal gelähmt (30 %).' },
  dickfell: { name: 'Dickfell', text: 'Nimmt 15 % weniger Schaden.' },
  notkraft: { name: 'Notkraft', text: 'Bei wenig KP (unter einem Drittel) 30 % mehr Schaden.' },
  regenfreund: { name: 'Regenfreund', text: 'Erholt sich im Regen jede Runde ein bisschen.' },
  windlauf: { name: 'Windlauf', text: 'Ist 15 % schneller.' },
  frostpanzer: { name: 'Frostpanzer', text: 'Wird nicht verbrannt und nimmt von Feuer weniger Schaden.' },
  spukschleier: { name: 'Spukschleier', text: 'Schläft nie ein.' },
  schattenhaut: { name: 'Schattenhaut', text: 'Angriffe gehen manchmal daneben (10 %).' },
};

// Auswahl je Typ. Hat ein Typ zwei Einträge, entscheidet der Artname.
export const ABILITY_BY_TYPE = {
  normal: ['dickfell', 'notkraft'],
  feuer: ['flammenhaut', 'notkraft'],
  wasser: ['regenfreund', 'dickfell'],
  pflanze: ['giftdorn', 'regenfreund'],
  elektro: ['statik', 'windlauf'],
  gestein: ['dickfell'],
  flug: ['windlauf', 'notkraft'],
  geist: ['spukschleier', 'schattenhaut'],
  eis: ['frostpanzer', 'dickfell'],
  nacht: ['schattenhaut', 'giftdorn'],
};

// Berührungs-Fähigkeiten: welchen Zustand sie beim Angreifer auslösen.
export const CONTACT = { flammenhaut: 'brand', giftdorn: 'gift', statik: 'laehmung' };
