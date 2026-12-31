// Alle Gegenstände. Eigene Namen, keine Original-Bezeichnungen.
//
// kind 'heal':  Heiltrank; im Beutel benutzen füllt Herzen auf (heal: 20 = 1 Herz, 60 = 2 Herzen, 200 = alle)
// kind 'key':   Auftrags- oder Story-Gegenstand, nicht benutzbar, nicht käuflich
// price:        Preis im Laden (in Münzen)

import { DORF_ITEMS } from '../dorf/bauplaene.js';
import { MATERIALIEN } from '../abenteuer/material.js';
import { WAECHTER, trophaeId } from '../abenteuer/gegner.js';

export const ITEMS = {
  heiltrank: { name: 'Heiltrank', kind: 'heal', heal: 20, price: 40, desc: 'Ein roter Kräutertrank. Füllt ein Herz auf.' },
  kraftelixier: { name: 'Kraftelixier', kind: 'heal', heal: 60, price: 300, desc: 'Schmeckt nach Wacholder und Eisen. Füllt zwei Herzen auf.' },
  lebenssaft: { name: 'Lebenssaft', kind: 'heal', heal: 200, price: 700, desc: 'Ein goldener Trank aus der Mutterlinde. Füllt alle Herzen auf.' },
  laterne: { name: 'Laterne der Hüter', kind: 'key', desc: 'Aus Heddas Grab. Ihr Runenlicht erlischt nie, Höhlen werden damit heller, schwache Geister fliehen davor.' },
  runenmal: { name: 'Runenmal', kind: 'key', desc: 'Odas Amulett. Gib es niemandem. Egal, was er dir verspricht.' },
  enterhaken: { name: 'Enterhaken', kind: 'key', desc: 'Aus Kapitän Krahz\' Kiste. Ein Seil mit einem Eisenhaken, stark genug für einen Abgrund.' },
  zwergenhacke: { name: 'Zwergenhacke', kind: 'key', desc: 'Lag hundert Jahre unter einem Troll. Sie ist noch scharf.' },
  stilleband: { name: 'Stilleband', kind: 'key', desc: 'Ein silbernes Band aus der Rinde der Mutterlinde. Deine Schritte machen keinen Laut.' },
  seelenlaterne: { name: 'Seelenlaterne', kind: 'key', desc: 'Aus Sabrels Turm. In ihrem Licht hörst du die Namen der Toten.' },
  kriegstrommel: { name: 'Ozras Kriegstrommel', kind: 'key', desc: 'Ein Geschenk der Orks. Ihr Takt sagt: Wir stehen zu dir.' },
  kristallkern: { name: 'Kristallkern', kind: 'key', desc: 'Leuchtet warm. Der Hafenmeister sucht ihn.' },
  dynamoteil: { name: 'Dynamo-Teil', kind: 'key', desc: 'Ein schweres Ersatzteil für ein Kraftwerk.' },
};

Object.assign(ITEMS, DORF_ITEMS);   // Saat, Ernte, Erz ... aus dem Heimatdorf (data/dorf/bauplaene.js)
for (const [id, m] of Object.entries(MATERIALIEN)) ITEMS[id] ??= { name: m.name, kind: 'material', wert: m.wert, desc: `${m.desc} Für: ${m.zweck}.` };   // Abenteuer-Material (Weltbuch 10b)
for (const w of WAECHTER) ITEMS[trophaeId(w)] ??= { name: w.trophae, kind: 'material', wert: 200, desc: `Trophäe von ${w.name}. Für die Runenschmiede.` };   // Wächter-Trophäen (Weltbuch 6c)

export const MONEY_NAME = 'Münzen';

/**
 * Gegenstände aus der Monster-Zeit (Fangsteine, Entwicklungssteine, Beeren, Zustands-Heiler).
 * Sie gibt es nicht mehr: ältere Spielstände verlieren sie beim Laden (alteSachenRaus).
 */
export const ALTE_SACHEN = ['stone', 'fangstein', 'silberstein', 'goldstein', 'safaristein', 'gegengift', 'brandsalbe', 'lockerpuder', 'weckglocke', 'hyperheiler',
  'heilbeere', 'saftbeere', 'klarbeere', 'blitzstein', 'flutstein', 'blattstein', 'erdstein', 'mondstein', 'windstein'];

/** Beutel ohne die Monster-Sachen. Waffen, Rüstung, Münzen, Schlüssel und Story-Gegenstände bleiben. */
export function alteSachenRaus(items) {
  for (const id of ALTE_SACHEN) delete items[id];
  return items;
}
