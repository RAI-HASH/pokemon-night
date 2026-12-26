// Trainer der Wildnis-Routen und ihrer Höhlen (Daten: data/maps/wildnis.js, Plätze: src/world/wildnis.js).
// IDs: w_<route>_<n> auf der Route, w_<höhle>_0 in der Höhle. Teams kommen aus den Wildmonstern des Gebiets.
import { WILDNISSE } from '../maps/wildnis.js';

const team = (arten, n, lv, versatz) => Array.from({ length: n }, (_, k) => ({ species: arten[(versatz + k) % arten.length][0], level: lv }));

function eintraege(spec) {
  const out = {};
  (spec.trainer ?? []).forEach((t, i) => {
    out[`w_${spec.id}_${i}`] = {
      name: t.name, team: team(spec.arten, 2 + (i % 2), spec.lv + 1 + i, i * 2), reward: spec.lv * 40 + i * 60,
      intro: [t.intro], win: [t.win], after: [t.win],
    };
  });
  const h = spec.hoehle;
  if (h?.trainer) {
    out[`w_${h.id}_0`] = {
      name: h.trainer.name, team: team(h.arten, 3, spec.lv + 5, 1), reward: spec.lv * 60,
      intro: [h.trainer.intro], win: [h.trainer.win], after: [h.trainer.win],
    };
  }
  return out;
}

export const TRAINERS_WILDNIS = Object.assign({}, ...WILDNISSE.map(eintraege));
