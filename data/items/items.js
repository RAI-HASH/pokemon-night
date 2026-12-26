// Alle Gegenstände. Eigene Namen, keine Original-Bezeichnungen.
//
// kind 'heal':  stellt KP wieder her (heal = Menge)
// kind 'ball':  Fangstein; catchBonus verbessert die Fangchance (1 = normal)
// kind 'key':   Auftrags-Gegenstand, nicht benutzbar, nicht käuflich
// price:        Preis im Laden (in Münzen)

export const ITEMS = {
  heiltrank: { name: 'Heiltrank', kind: 'heal', heal: 20, price: 100, desc: 'Gibt 20 KP zurück.' },
  kraftelixier: { name: 'Kraftelixier', kind: 'heal', heal: 60, price: 300, desc: 'Gibt 60 KP zurück.' },
  lebenssaft: { name: 'Lebenssaft', kind: 'heal', heal: 200, price: 700, desc: 'Gibt 200 KP zurück.' },
  fangstein: { name: 'Fangstein', kind: 'ball', catchBonus: 1, price: 200, desc: 'Fängt wilde Monster.' },
  silberstein: { name: 'Silberstein', kind: 'ball', catchBonus: 1.5, price: 600, desc: 'Fängt besser als der Fangstein.' },
  kristallkern: { name: 'Kristallkern', kind: 'key', desc: 'Leuchtet warm. Der Hafenmeister sucht ihn.' },
  dynamoteil: { name: 'Dynamo-Teil', kind: 'key', desc: 'Ein schweres Ersatzteil für ein Kraftwerk.' },
  goldstein: { name: 'Goldstein', kind: 'ball', catchBonus: 2.2, price: 1200, desc: 'Fängt sehr gut.' },
};

export const MONEY_NAME = 'Münzen';
