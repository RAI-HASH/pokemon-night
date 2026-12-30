// Alle Gegenstände. Eigene Namen, keine Original-Bezeichnungen.
//
// kind 'heal':  stellt KP wieder her (heal = Menge)
// kind 'cure':  heilt Zustände (cures = Liste von Zuständen, 'all' = alle)
// kind 'ball':  Fangstein; catchBonus verbessert die Fangchance (1 = normal)
// kind 'stone': Entwicklungs-Stein: im Beutel auf ein Team-Monster benutzen; entwickelt es, wenn seine Art zu diesem Stein passt
// kind 'key':   Auftrags-Gegenstand, nicht benutzbar, nicht käuflich
// price:        Preis im Laden (in Münzen)

import { DORF_ITEMS } from '../dorf/bauplaene.js';
import { MATERIALIEN } from '../abenteuer/material.js';
import { WAECHTER, trophaeId } from '../abenteuer/gegner.js';

export const ITEMS = {
  heiltrank: { name: 'Heiltrank', kind: 'heal', heal: 20, price: 40, desc: 'Gibt 20 KP zurück.' },
  kraftelixier: { name: 'Kraftelixier', kind: 'heal', heal: 60, price: 300, desc: 'Gibt 60 KP zurück.' },
  lebenssaft: { name: 'Lebenssaft', kind: 'heal', heal: 200, price: 700, desc: 'Gibt 200 KP zurück.' },
  fangstein: { name: 'Fangstein', kind: 'ball', catchBonus: 1, price: 200, desc: 'Fängt wilde Monster.' },
  silberstein: { name: 'Silberstein', kind: 'ball', catchBonus: 1.5, price: 600, desc: 'Fängt besser als der Fangstein.' },
  laterne: { name: 'Laterne der Hüter', kind: 'key', desc: 'Aus Heddas Grab. Ihr Runenlicht erlischt nie, Höhlen werden damit heller, schwache Geister fliehen davor.' },
  runenmal: { name: 'Runenmal', kind: 'key', desc: 'Odas Amulett. Gib es niemandem. Egal, was er dir verspricht.' },
  enterhaken: { name: 'Enterhaken', kind: 'key', desc: 'Aus Kapitän Krahz\' Kiste. Ein Seil mit einem Eisenhaken, stark genug für einen Abgrund.' },
  zwergenhacke: { name: 'Zwergenhacke', kind: 'key', desc: 'Lag hundert Jahre unter einem Troll. Sie ist noch scharf.' },
  stilleband: { name: 'Stilleband', kind: 'key', desc: 'Ein silbernes Band aus der Rinde der Mutterlinde. Deine Schritte machen keinen Laut.' },
  seelenlaterne: { name: 'Seelenlaterne', kind: 'key', desc: 'Aus Sabrels Turm. In ihrem Licht hörst du die Namen der Toten.' },
  kriegstrommel: { name: 'Ozras Kriegstrommel', kind: 'key', desc: 'Ein Geschenk der Orks. Ihr Takt sagt: Wir stehen zu dir.' },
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
  blitzstein: { name: 'Blitzstein', kind: 'stone', price: 900, desc: 'Ein Stein voller Strom. Lässt Zappel sich entwickeln.' },
  flutstein: { name: 'Flutstein', kind: 'stone', price: 900, desc: 'Ein Stein, der nach Meer riecht. Lässt Quallo sich entwickeln.' },
  blattstein: { name: 'Blattstein', kind: 'stone', price: 900, desc: 'Ein Stein mit Blattmuster. Lässt Moosling sich entwickeln.' },
  erdstein: { name: 'Erdstein', kind: 'stone', price: 900, desc: 'Ein schwerer Stein. Lässt Kiesel sich entwickeln.' },
  mondstein: { name: 'Mondstein', kind: 'stone', price: 900, desc: 'Ein Stein, der im Dunkeln glimmt. Lässt Schemi sich entwickeln.' },
  windstein: { name: 'Windstein', kind: 'stone', price: 900, desc: 'Ein Stein, der leise pfeift. Lässt Pieps sich entwickeln.' },
  goldstein: { name: 'Goldstein', kind: 'ball', catchBonus: 2.2, price: 800, desc: 'Fängt sehr gut.' },
};

Object.assign(ITEMS, DORF_ITEMS);   // Saat, Ernte, Erz ... aus dem Heimatdorf (data/dorf/bauplaene.js)
for (const [id, m] of Object.entries(MATERIALIEN)) ITEMS[id] ??= { name: m.name, kind: 'material', wert: m.wert, desc: `${m.desc} Für: ${m.zweck}.` };   // Abenteuer-Material (Weltbuch 10b)
for (const w of WAECHTER) ITEMS[trophaeId(w)] ??= { name: w.trophae, kind: 'material', wert: 200, desc: `Trophäe von ${w.name}. Für die Runenschmiede.` };   // Wächter-Trophäen (Weltbuch 6c)

export const MONEY_NAME = 'Münzen';
