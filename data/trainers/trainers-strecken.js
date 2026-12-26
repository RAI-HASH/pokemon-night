// Trainer der neuen Abschnitte an den verlängerten Hauptrouten (Daten: data/maps/strecken.js, Plätze: src/world/strecken.js).
// ID: s_<route>_<seite>_<n>; seite = Rand der alten Route, an dem der neue Abschnitt hängt (n/s/w/e), n = 0 oder 1.
import { STRECKEN, STRECKEN_VORLAGEN as VORLAGEN, STRECKEN_VORNAMEN as VORNAMEN } from '../maps/strecken.js';

export const SEITEN = ['n', 's', 'w', 'e'];
export const streckenTrainerId = (route, seite, i) => `s_${route}_${seite}_${i}`;

/** Vorlage und Vorname eines Trainers: fest aus Route, Seite und Nummer bestimmt. */
export function streckenTrainerInfo(route, seite, i) {
  const r = STRECKEN.findIndex((s) => s.route === route);
  const k = r * 8 + SEITEN.indexOf(seite) * 2 + i;
  return { vorlage: VORLAGEN[(k * 5 + r) % VORLAGEN.length], vorname: VORNAMEN[k % VORNAMEN.length], k };
}

export const TRAINERS_STRECKEN = {};
for (const spec of STRECKEN) {
  for (const seite of SEITEN) {
    for (const i of [0, 1]) {
      const { vorlage: [titel, , intro, win], vorname, k } = streckenTrainerInfo(spec.route, seite, i);
      const n = 2 + i;
      TRAINERS_STRECKEN[streckenTrainerId(spec.route, seite, i)] = {
        name: `${titel} ${vorname}`,
        team: Array.from({ length: n }, (_, j) => ({ species: spec.arten[(k + j) % spec.arten.length], level: spec.lv + i })),
        reward: spec.lv * 35 + i * 50,
        intro: [intro.replace('%', vorname)],
        win: [win.replace('%', vorname)],
        after: [win.replace('%', vorname)],
      };
    }
  }
}
