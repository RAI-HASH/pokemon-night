// Eis- und Nacht-Monster für die späten Gebiete (Frostzinne, Aeternum, Nachtgipfel). Aussehen: looks-eisnacht.js (Abwandlungen), Pokédex: dex-eisnacht.js.

export const ARTEN_EISNACHT = {
  frostel: {
    name: 'Frostel', type: 'eis', unplaced: true,
    base: { hp: 52, atk: 60, def: 50, spd: 92 },
    learnset: [[1, 'rempler'], [1, 'frostatem'], [8, 'kratzer'], [13, 'eisspeer'], [19, 'biss'], [27, 'blizzard'], [35, 'wuchtschlag'], [45, 'gletschersturz']],
    xpYield: 110, catchRate: 120,
  },
  raureif: {
    name: 'Raureif', type: 'eis', unplaced: true,
    base: { hp: 70, atk: 58, def: 64, spd: 60 },
    learnset: [[1, 'rempler'], [1, 'frostatem'], [8, 'kratzer'], [13, 'eisspeer'], [19, 'biss'], [27, 'blizzard'], [35, 'wuchtschlag'], [45, 'gletschersturz']],
    xpYield: 112, catchRate: 120,
  },
  gletscherrind: {
    name: 'Gletscherrind', type: 'eis', unplaced: true,
    base: { hp: 98, atk: 84, def: 90, spd: 34 },
    learnset: [[1, 'rempler'], [1, 'frostatem'], [8, 'kratzer'], [13, 'eisspeer'], [19, 'biss'], [27, 'blizzard'], [35, 'wuchtschlag'], [45, 'gletschersturz']],
    xpYield: 125, catchRate: 90,
  },
  eishai: {
    name: 'Eishai', type: 'eis', unplaced: true,
    base: { hp: 72, atk: 100, def: 64, spd: 82 },
    learnset: [[1, 'rempler'], [1, 'frostatem'], [8, 'kratzer'], [13, 'eisspeer'], [19, 'biss'], [27, 'blizzard'], [35, 'wuchtschlag'], [45, 'gletschersturz']],
    xpYield: 130, catchRate: 80,
  },
  finsterhirsch: {
    name: 'Finsterhirsch', type: 'nacht', unplaced: true,
    base: { hp: 80, atk: 86, def: 66, spd: 78 },
    learnset: [[1, 'rempler'], [1, 'dunkelhieb'], [8, 'kratzer'], [13, 'nachtschlag'], [19, 'biss'], [27, 'duesterwelle'], [35, 'wuchtschlag'], [45, 'schwarzesloch']],
    xpYield: 128, catchRate: 90,
  },
  schattenfalke: {
    name: 'Schattenfalke', type: 'nacht', unplaced: true,
    base: { hp: 62, atk: 92, def: 52, spd: 98 },
    learnset: [[1, 'rempler'], [1, 'dunkelhieb'], [8, 'kratzer'], [13, 'nachtschlag'], [19, 'biss'], [27, 'duesterwelle'], [35, 'wuchtschlag'], [45, 'schwarzesloch']],
    xpYield: 128, catchRate: 85,
  },
  sternenwisch: {
    name: 'Sternenwisch', type: 'nacht', unplaced: true,
    base: { hp: 66, atk: 70, def: 62, spd: 72 },
    learnset: [[1, 'rempler'], [1, 'dunkelhieb'], [8, 'kratzer'], [13, 'nachtschlag'], [19, 'biss'], [27, 'duesterwelle'], [35, 'wuchtschlag'], [45, 'schwarzesloch']],
    xpYield: 110, catchRate: 100,
  },
};
