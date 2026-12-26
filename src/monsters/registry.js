// Zentrale Liste aller Monster-Arten und Aussehen: von Hand gemachte (data/monsters/monsters.js, looks.js)
// plus die aus den Linien erzeugten (Proportionen: data/monsters/proportions.js) (data/monsters/lines.js). Alles im Spiel liest nur von hier.

import { MONSTERS as HAND } from '../../data/monsters/monsters.js';
import { LOOKS as HAND_LOOKS } from '../../data/monsters/looks.js';
import { ARTEN_NATUR } from '../../data/monsters/arten-natur.js';
import { LOOKS_NATUR } from '../../data/monsters/looks-natur.js';
import { LINES } from '../../data/monsters/lines.js';
import { PROPORTIONS } from '../../data/monsters/proportions.js';
import { applyProportions } from './proportions.js';
import { buildLines } from './generator/species.js';

const generated = buildLines(LINES);

export const MONSTERS = { ...HAND, ...ARTEN_NATUR, ...generated.monsters };
const slim = (looks) => Object.fromEntries(Object.entries(looks).map(([id, look]) =>
  [id, PROPORTIONS[id] === false ? look : applyProportions(look, PROPORTIONS[id])]));

export const LOOKS = { ...slim({ ...HAND_LOOKS, ...LOOKS_NATUR }), ...generated.looks };
export const SPECS = generated.specs;       // Beschreibungen der erzeugten Monster (für Tests und Galerien)
