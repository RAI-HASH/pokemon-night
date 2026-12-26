// Alle Gegenstände. Eigene Namen, keine Original-Bezeichnungen.
//
// kind 'heal':  stellt KP wieder her (heal = Menge)
// kind 'cure':  heilt Zustände (cures = Liste von Zuständen, 'all' = alle)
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
  gegengift: { name: 'Gegengift', kind: 'cure', cures: ['gift'], price: 150, desc: 'Heilt Gift.' },
  brandsalbe: { name: 'Brandsalbe', kind: 'cure', cures: ['brand'], price: 150, desc: 'Heilt Verbrennungen.' },
  lockerpuder: { name: 'Lockerpuder', kind: 'cure', cures: ['laehmung'], price: 150, desc: 'Löst eine Lähmung.' },
  weckglocke: { name: 'Weckglocke', kind: 'cure', cures: ['schlaf'], price: 150, desc: 'Weckt ein schlafendes Monster.' },
  hyperheiler: { name: 'Hyperheiler', kind: 'cure', cures: 'all', price: 350, desc: 'Heilt jeden Zustand.' },
  heilbeere: { name: 'Heilbeere', kind: 'heal', heal: 25, desc: 'Süß und saftig. Gibt 25 KP zurück.' },
  saftbeere: { name: 'Saftbeere', kind: 'heal', heal: 70, desc: 'Selten und kräftig. Gibt 70 KP zurück.' },
  klarbeere: { name: 'Klarbeere', kind: 'cure', cures: 'all', desc: 'Bitter. Heilt jeden Zustand.' },
  safaristein: { name: 'Safari-Stein', kind: 'ball', catchBonus: 1.8, desc: 'Nur für die Safari-Zone. Fängt gut.' },
  goldstein: { name: 'Goldstein', kind: 'ball', catchBonus: 2.2, price: 1200, desc: 'Fängt sehr gut.' },
};

export const MONEY_NAME = 'Münzen';
