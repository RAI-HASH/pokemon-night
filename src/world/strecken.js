// Verlängert die alten Hauptrouten (Daten: data/maps/strecken.js).
//
// Der alte Teil bleibt unverändert als Mitte stehen. An jedem der beiden Ausgänge wird ein neuer, langer Abschnitt
// angebaut (mit dem Bauplan der Wildnis-Routen, src/world/wildnis.js, als "Durchgang"). Quer zur Laufrichtung wird die
// Route auf "breite" Felder verbreitert; der Platz neben dem alten Teil wird Wald bzw. Fels.
//
// Alles, was auf der alten Route an Koordinaten hängt, wird mitverschoben: Türen, Schilder, Fundstücke, versteckte
// Funde, Figuren (Trainer, Story, Aufträge), Story-Szenen, Schalter. Türen anderer Karten, die auf die alte Route
// führen, kommen jetzt am neuen Ende an. Alte Spielstände rechnet die Karte über "versatz" um (siehe src/core/game.js).

import { baueRoute, WILD_GELAENDE } from './wildnis.js';
import { streckenTrainerId, streckenTrainerInfo } from '../../data/trainers/trainers-strecken.js';

export const LAYOUT_VERSION = 2;          // Kennung im Spielstand: ab dieser Version gilt die verlängerte Route

const seiteVon = (x, y, w, h) => (x === 0 ? 'w' : x === w - 1 ? 'e' : y === 0 ? 'n' : y === h - 1 ? 's' : null);
const schiebeKeys = (obj, dx, dy) => Object.fromEntries(Object.entries(obj ?? {}).map(([k, v]) => {
  const [x, y] = k.split(',').map(Number);
  return [`${x + dx},${y + dy}`, v];
}));

/**
 * Verlängert eine Route. Gibt { karte, ausgaenge } zurück oder null, wenn die Route nicht genau zwei Randausgänge
 * auf verschiedenen Seiten hat. ausgaenge = [{ seite, alt: [x, y] (alte Lage), ankunft: [x, y, dir] (neu) }].
 */
export function verlaengere(map, spec) {
  const W0 = map.rows[0].length, H0 = map.rows.length;
  const exits = Object.entries(map.warps ?? {}).map(([k, w]) => {
    const [x, y] = k.split(',').map(Number);
    return { k, w, x, y, seite: seiteVon(x, y, W0, H0) };
  }).filter((e) => e.seite);
  if (exits.length !== 2 || new Set(exits.map((e) => e.seite)).size !== 2) return null;
  const quer = exits.some((e) => e.seite === 'w' || e.seite === 'e');
  if (quer && !exits.every((e) => e.seite === 'w' || e.seite === 'e')) return null;
  const gel = WILD_GELAENDE[spec.thema];
  const L = spec.laenge;
  const C = Math.max(spec.breite, quer ? H0 : W0);
  const dx = quer ? L : Math.floor((C - W0) / 2);
  const dy = quer ? Math.floor((C - H0) / 2) : L;
  const W = quer ? W0 + 2 * L : C;
  const H = quer ? C : H0 + 2 * L;
  // Neben dem alten Teil wächst derselbe Randbewuchs wie in seinem Rand (meist Bäume), dann geht er nahtlos über
  const randZaehler = {};
  for (let x = 0; x < W0; x++) for (const y of [0, H0 - 1]) { const c = map.rows[y][x]; if ('#^t~'.includes(c)) randZaehler[c] = (randZaehler[c] ?? 0) + 1; }
  for (let y = 0; y < H0; y++) for (const x of [0, W0 - 1]) { const c = map.rows[y][x]; if ('#^t~'.includes(c)) randZaehler[c] = (randZaehler[c] ?? 0) + 1; }
  const randAlt = Object.entries(randZaehler).sort((a, b) => b[1] - a[1])[0]?.[0] ?? gel.rand;
  const g = Array.from({ length: H }, () => Array(W).fill(randAlt));
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) g[y + dy][x + dx] = map.rows[y][x];

  const exitKeys = new Set(exits.map((e) => e.k));
  const warps = schiebeKeys(Object.fromEntries(Object.entries(map.warps).filter(([k]) => !exitKeys.has(k))), dx, dy);
  const interact = schiebeKeys(map.interact, dx, dy);
  const npcs = (map.npcs ?? []).map((n) => ({ ...n, x: n.x + dx, y: n.y + dy }));
  const ausgaenge = [];
  const zonen = [];

  exits.forEach((e, nr) => {
    const off = { w: [0, 0], e: [dx + W0, 0], n: [0, 0], s: [0, dy + H0] }[e.seite];
    const ende = quer ? e.y + dy : e.x + dx;
    const segId = `${map.id}_${e.seite}`;
    const infos = [0, 1].map((i) => streckenTrainerInfo(map.id, e.seite, i));
    const r = baueRoute({
      id: segId, thema: spec.thema, lv: spec.lv, laenge: L, breite: C, ende, rand: randAlt === '~' ? undefined : randAlt,
      trainer: infos.map((t) => ({ look: t.vorlage[1] })), kanten: 2, funde: 2,
      abschnitte: spec.abschnitte.slice(nr * 2, nr * 2 + 2),
    }, e.seite);
    r.rows.forEach((row, y) => [...row].forEach((c, x) => { g[y + off[1]][x + off[0]] = c; }));
    if (spec.wild?.[e.seite]) zonen.push({ seite: e.seite, x: off[0], y: off[1], w: r.rows[0].length, h: r.rows.length, encounters: spec.wild[e.seite].map((w) => ({ ...w })) });
    for (const [k, v] of Object.entries(r.interact)) {
      const [x, y] = k.split(',').map(Number);
      interact[`${x + off[0]},${y + off[1]}`] = v;
    }
    r.trainer.forEach((t, i) => npcs.push({ x: t.x + off[0], y: t.y + off[1], dir: t.dir, look: infos[i].vorlage[1], trainer: streckenTrainerId(map.id, e.seite, i), sight: 3 }));
    const [ax, ay] = [r.ausgang[0] + off[0], r.ausgang[1] + off[1]];
    g[ay][ax] = WILD_GELAENDE[spec.thema].weg;
    warps[`${ax},${ay}`] = e.w;
    ausgaenge.push({ seite: e.seite, alt: [e.x, e.y], ankunft: [r.ankunft[0] + off[0], r.ankunft[1] + off[1], r.ankunft[2]] });
  });

  const karte = {
    ...map,
    rows: g.map((row) => row.join('')),
    warps, interact, npcs,
    ...(map.hidden ? { hidden: schiebeKeys(map.hidden, dx, dy) } : {}),
    ...(map.gates ? { gates: schiebeKeys(map.gates, dx, dy) } : {}),
    ...(map.plates ? { plates: schiebeKeys(map.plates, dx, dy) } : {}),
    events: (map.events ?? []).map((ev) => (ev.area ? { ...ev, area: { ...ev.area, x: ev.area.x + dx, y: ev.area.y + dy } } : ev)),
    ...(map.spawn ? { spawn: { ...map.spawn, x: map.spawn.x + dx, y: map.spawn.y + dy } } : {}),
    ...(zonen.length ? { zonen } : {}),
    layout: LAYOUT_VERSION,
    versatz: { dx, dy },
    kern: { x: dx, y: dy, w: W0, h: H0 },          // wo der alte Teil jetzt liegt
  };
  return { karte, ausgaenge, dx, dy };
}

/**
 * Verlängert alle Routen aus der Liste und biegt die Türen anderer Karten um, die auf eine davon führen.
 * Gibt die IDs zurück, die nicht verlängert werden konnten.
 */
export function verlaengereRouten(liste, maps) {
  const fehlend = [];
  const fertig = {};
  for (const spec of liste) {
    const m = maps[spec.route];
    const res = m && verlaengere(m, spec);
    if (!res) { fehlend.push(spec.route); continue; }
    maps[spec.route] = res.karte;
    fertig[spec.route] = res;
  }
  for (const m of Object.values(maps)) {
    if (fertig[m.id]) continue;
    let neu = null;
    for (const [k, w] of Object.entries(m.warps ?? {})) {
      const f = fertig[w.map];
      if (!f) continue;
      const a = f.ausgaenge.find((e) => Math.abs(e.alt[0] - w.x) + Math.abs(e.alt[1] - w.y) <= 1);
      neu ??= { ...m.warps };
      neu[k] = a ? { ...w, x: a.ankunft[0], y: a.ankunft[1], dir: a.ankunft[2] } : { ...w, x: w.x + f.dx, y: w.y + f.dy };
    }
    if (neu) maps[m.id] = { ...m, warps: neu };
  }
  return fehlend;
}
