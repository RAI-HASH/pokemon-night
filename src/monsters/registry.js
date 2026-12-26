// Zentrale Liste aller Monster-Arten und Aussehen: von Hand gemachte (data/monsters/monsters.js, looks.js)
// plus die aus den Linien erzeugten (data/monsters/lines.js). Alles im Spiel liest nur von hier.

import { MONSTERS as HAND } from '../../data/monsters/monsters.js';
import { LOOKS as HAND_LOOKS } from '../../data/monsters/looks.js';
import { LINES } from '../../data/monsters/lines.js';
import { buildLines } from './generator/species.js';

const generated = buildLines(LINES);

export const MONSTERS = { ...HAND, ...generated.monsters };
export const LOOKS = { ...HAND_LOOKS, ...generated.looks };
export const SPECS = generated.specs;       // Beschreibungen der erzeugten Monster (für Tests und Galerien)
