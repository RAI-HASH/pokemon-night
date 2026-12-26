// Kampf-Zustände (Gift, Verbrennung, Lähmung, Schlaf) und welche Attacken sie auslösen können.
//
// Jede Attacke eines Typs kann nach einem Treffer den passenden Zustand auslösen.
// Die Chance steigt mit der Stärke: ab 80 = 20 %, ab 100 = 30 %, sonst 10 %.

export const STATUS = {
  gift: { name: 'Gift', short: 'GIFT', color: '#9a4ac8', hit: 'wurde vergiftet!', tick: 'leidet unter dem Gift!', cure: 'ist nicht mehr vergiftet.' },
  brand: { name: 'Verbrennung', short: 'BRAND', color: '#e8581c', hit: 'hat sich verbrannt!', tick: 'leidet unter der Verbrennung!', cure: 'ist nicht mehr verbrannt.' },
  laehmung: { name: 'Lähmung', short: 'LÄHM', color: '#c8a010', hit: 'ist gelähmt und wird langsamer!', tick: null, cure: 'ist nicht mehr gelähmt.' },
  schlaf: { name: 'Schlaf', short: 'SCHLAF', color: '#5a6ab8', hit: 'ist eingeschlafen!', tick: null, cure: 'ist aufgewacht.' },
};

// Welcher Attacken-Typ löst welchen Zustand aus?
export const TYPE_STATUS = {
  feuer: 'brand',
  pflanze: 'gift',
  nacht: 'gift',
  elektro: 'laehmung',
  eis: 'laehmung',
  geist: 'schlaf',
};

// Diese Monster-Typen sind gegen einen Zustand geschützt.
export const IMMUNE = {
  brand: ['feuer'],
  laehmung: ['elektro'],
  gift: ['pflanze', 'nacht'],
  schlaf: [],
};
