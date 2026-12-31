// Aus den alten Pflegehäusern werden Gasthäuser (Daten: data/maps/gasthaus.js).
// Jedes bekommt einen eigenen Namen, eine Einrichtung je nach Ort, Gäste aus dem Volk der Gegend
// und ein Obergeschoss mit Gästezimmern (Treppe). Wirt, Tresen und Ausgang bleiben, wo sie waren.

import { GASTHAUS_NAMEN, GASTHAUS_INNEN, UNTEN, OBEN, BETT_TEXT, DINGE, GAESTE, GAST_PLAETZE } from '../../data/maps/gasthaus.js';
import { volkVon } from './kartenstil.js';
import { erreichbareFelder, mitAErreichbar } from './platz.js';

const WIRT = { mensch: 'haendler0', zwerge: 'zwergMA1', elben: 'elbe1', ork: 'ork1' };   // so sieht der Wirt aus
const hashN = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Ist diese Karte ein (altes) Pflegehaus? Innenraum mit Wirt hinter dem Tresen. */
export const istPflegehaus = (m) => !!m?.indoor && Object.values(m.interact ?? {}).some((e) => e?.nurse) && m.rows.length === 9 && m.rows[0].length === 10;

/** Der Ort draußen, zu dem die Ausgangstür führt. */
const ortVon = (m) => Object.values(m.warps ?? {})[0]?.map ?? null;

/**
 * Baut alle Gasthäuser um. MAPS wird geändert: die Pflegehäuser bekommen neue Grundrisse und je ein Obergeschoss (id + '_oben').
 * Gibt die Liste der Gasthäuser zurück: [{ id, oben, name, volk }].
 */
export function baueGasthaeuser(MAPS) {
  const liste = [];
  const zaehler = {};                                               // gleiche Namen erst, wenn alle einmal dran waren
  for (const m of Object.values(MAPS).filter(istPflegehaus)) {
    const ort = ortVon(m);
    const volk = volkVon(ort) ?? 'mensch';
    const h = hashN(m.id);
    const namen = GASTHAUS_NAMEN[volk] ?? GASTHAUS_NAMEN.mensch;
    const n = zaehler[volk] = (zaehler[volk] ?? h % namen.length) + 1;
    const name = namen[n % namen.length];
    const v = liste.length % UNTEN.length;                          // reihum: Nachbarstädte haben verschiedene Grundrisse
    const plan = UNTEN[v];
    const obenId = `${m.id}_oben`;
    const [sx, sy] = plan.treppe;

    const interact = {};
    for (const [k, e] of Object.entries(m.interact ?? {})) if (e?.nurse) interact[k] = e;   // Wirt bleibt, alter PC weg
    const sperre = new Set([[4, 2], [sx, sy], [4, 7], [5, 7], ...GAST_PLAETZE[v]].map(([x, y]) => `${x},${y}`));   // Leute, Treppe, Tür
    const felder = erreichbareFelder(plan.rows, [4, 6], sperre);
    plan.rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (DINGE[c] && !interact[`${x},${y}`] && mitAErreichbar(felder, x, y)) interact[`${x},${y}`] = [DINGE[c][(x + y + h) % DINGE[c].length]];
    }));
    const wirt = WIRT[volk] ?? WIRT.mensch;
    const gaeste = (GAESTE[volk] ?? GAESTE.mensch).filter(([look]) => look !== wirt);   // kein Doppelgänger des Wirts
    const g = hashN(`${m.id}:gast`);                                  // eigener Zufall für die Gäste
    const npcs = [
      ...(m.npcs ?? []).filter((p) => p.look === 'nurse' || p.x === 4 && p.y === 2).map((p) => ({ ...p, x: 4, y: 2, dir: 'down', lookMA: wirt })),
      ...GAST_PLAETZE[v].map(([x, y, dir], i) => {
        const [look, text] = gaeste[(g + i) % gaeste.length];
        return { x, y, dir, look, lookMA: look, text };
      }),
    ];
    const titel = /^Zu[mr] /.test(name) ? `Gasthaus ${name}` : name;   // „Herberge Silberblatt“ braucht kein „Gasthaus“ davor
    const aufwachen = { map: m.id, x: 4, y: 4, dir: 'up' };          // nach dem Umfallen: vor dem Tresen
    MAPS[m.id] = {
      ...m, name: titel, rows: plan.rows, interact, npcs, respawn: aufwachen,
      warps: { ...m.warps, [`${sx},${sy}`]: { map: obenId, x: 8, y: 6, dir: 'down' } },
      innen: GASTHAUS_INNEN[volk], gasthaus: { name, volk },
    };

    const obenInteract = {};
    const obenFelder = erreichbareFelder(OBEN, [8, 6], new Set(['5,5', '8,7']));
    OBEN.forEach((row, y) => [...row].forEach((c, x) => {
      if (!mitAErreichbar(obenFelder, x, y)) return;
      if (c === 'c') obenInteract[`${x},${y}`] = { gasthof: true, text: BETT_TEXT[volk] ?? BETT_TEXT.mensch };
      else if (DINGE[c]) obenInteract[`${x},${y}`] = [DINGE[c][(x + h) % DINGE[c].length]];
    }));
    const [gast, gastText] = gaeste[(g + 2) % gaeste.length];
    MAPS[obenId] = {
      id: obenId, name: `${titel}, Zimmer`, indoor: true, rows: OBEN,
      warps: { '8,7': { map: m.id, x: sx, y: sy + 1, dir: 'down' } },
      interact: obenInteract,
      npcs: [{ x: 5, y: 5, dir: 'left', look: gast, lookMA: gast, text: ['Psst! Nebenan schnarcht einer wie ein Bär.', ...gastText] }],
      innen: GASTHAUS_INNEN[volk], gasthaus: { name, volk, oben: true },
      respawn: aufwachen,
    };
    liste.push({ id: m.id, oben: obenId, name, volk });
  }
  return liste;
}
