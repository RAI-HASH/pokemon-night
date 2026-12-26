// Aussehen der Eis- und Nacht-Monster: Abwandlungen bekannter Körperformen in neuen Farben, dazu Eiskristalle (Eis) oder Sterne und Leuchtadern (Nacht).
// base = fertige Looks aus der Registry. Der Grund für jedes Design steht in dex-eisnacht.js.

import { fan, dots, V } from './kit.js';

const ICE = { body: '#a4dcf2', belly: '#f4fdff', accent: '#4fa3dc', accent2: '#e2f8ff', eye: '#0e2440', rim: '#d6f4ff' };
const DARK = { body: '#2a2440', belly: '#4b3f70', accent: '#8f5cf0', accent2: '#cdb0ff', eye: '#ffe14a', rim: '#a98cff' };

function find(look, role, type = 'e') {
  return look.parts.find((p) => p.r === role && p.t === type);
}

/** Eis: neue Farben und ein Kranz aus Eiskristallen oben auf dem Kopf. */
function frosted(base, colors, shift = {}) {
  const h = find(base, 'head');
  const [cx, cy, , ry] = h.c;
  const crystals = fan('crest', 7, 'accent2', [cx + (shift.x ?? 0), cy - ry * 0.55], [-38, -14, 12, 36], 1.5, 6.4, 1.5);
  return { ...base, colors: { ...base.colors, ...colors }, parts: [...base.parts, ...crystals] };
}

/** Nacht: dunkle Farben, Sterne im Fell und Leuchtadern über den Körper. */
function nocturne(base, colors) {
  const b = find(base, 'body');
  const [cx, cy, rx, ry] = b.c;
  const stars = dots('body', 7, 'accent2', [[cx - rx * 0.4, cy - ry * 0.3, 0.55], [cx + rx * 0.35, cy - ry * 0.1, 0.45], [cx - rx * 0.1, cy + ry * 0.35, 0.5], [cx + rx * 0.5, cy + ry * 0.4, 0.4]]);
  const veins = [V('body', 6, [[cx - rx * 0.6, cy], [cx - rx * 0.1, cy - ry * 0.4], [cx + rx * 0.4, cy - ry * 0.2]], 0.9, 0.4)];
  return { ...base, colors: { ...base.colors, ...colors }, parts: [...base.parts, stars, ...veins] };
}

export function looksEisNacht(L) {
  return {
    frostel: frosted(L.pieps, ICE),
    raureif: frosted(L.fluffo, { ...ICE, body: '#cfe9f5', accent: '#7ab8e4' }),
    gletscherrind: frosted(L.kuhloss, { ...ICE, body: '#8fc4e0', belly: '#e9f7ff', accent: '#3f86c8' }),
    eishai: frosted(L.saegehai, { ...ICE, body: '#6fb2dc', belly: '#eaf8ff', accent: '#2f6fb8' }),
    finsterhirsch: nocturne(L.laubi, DARK),
    schattenfalke: nocturne(L.sturzaar, { ...DARK, body: '#1f1a33', accent: '#c05cf0' }),
    sternenwisch: nocturne(L.nebuli, { ...DARK, body: '#352c58', accent: '#6c7cf0' }),
  };
}
