// Beleben: setzt Einwohner aus data/story/dorfleben.js auf freie Plätze der Karten.
// Sie laufen langsam um ihren Platz herum (wander) und haben etwas zu erzählen.
// Reine Funktion: dieselbe Karte ergibt immer dieselben Einwohner (damit Tests und Spielstände stabil bleiben).

import { THEMEN, KARTEN } from '../../data/story/dorfleben.js';
import { freiePlaetze, verteile } from './platz.js';
import { hash01 } from '../systems/zeit/zeit.js';

/** Felder, die nicht zugestellt werden sollen: um bestehende Figuren herum und in der Blicklinie von Trainern. */
function sperrfelder(map) {
  const set = new Set();
  const V = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  for (const n of map.npcs ?? []) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) set.add(`${n.x + dx},${n.y + dy}`);
    if (n.trainer || n.sight) {
      for (const [vx, vy] of Object.values(V)) for (let i = 1; i <= (n.sight ?? 4) + 1; i++) set.add(`${n.x + vx * i},${n.y + vy * i}`);
    }
  }
  return set;
}

/** Setzt die Auftraggeber eines Ortes (src/systems/quests/quests-orte.js) auf freie Plätze nahe der Dorfmitte. Sie bleiben stehen. */
export function platziereGeber(map, geber) {
  if (!geber.length) return map;
  const [mx, my] = [map.rows[0].length / 2, 9];
  const plaetze = freiePlaetze(map, sperrfelder(map), { wegOk: false })
    .sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my));
  const gewaehlt = verteile(plaetze, geber.length, 3);
  const neu = geber.slice(0, gewaehlt.length).map((g, i) => ({
    x: gewaehlt[i][0], y: gewaehlt[i][1], dir: 'down', look: g.look,
    ...(g.npc ? g.npc : g.chronik ? { chronik: g.chronik } : { questIds: g.quests }),
  }));
  return { ...map, npcs: [...(map.npcs ?? []), ...neu] };
}

/** Gibt die Karte mit zusätzlichen Einwohnern zurück (oder unverändert, wenn sie keine bekommt). */
export function belebe(map) {
  const k = map.leben ?? KARTEN[map.id];
  if (!k) return map;
  const thema = THEMEN[k.thema];
  const plaetze = verteile(freiePlaetze(map, sperrfelder(map)), k.anzahl, 4);
  const texte = [...(k.extra ?? []), ...thema.texte]
    .map((t, i) => ({ t, r: hash01(`${map.id}t`, i) }))
    .sort((a, b) => a.r - b.r)
    .map(({ t }) => t);
  const leute = plaetze.map(([x, y], i) => ({
    x, y,
    dir: ['down', 'left', 'up', 'right'][Math.floor(hash01(`${map.id}d`, i) * 4)],
    look: thema.looks[Math.floor(hash01(`${map.id}l`, i) * thema.looks.length)],
    text: texte[i % texte.length],
    textNacht: thema.nacht[Math.floor(hash01(`${map.id}n`, i) * thema.nacht.length)],     // so spricht er nachts
    wander: 2 + Math.floor(hash01(`${map.id}w`, i) * 3),     // 2 bis 4 Felder Spielraum
  }));
  return leute.length ? { ...map, npcs: [...(map.npcs ?? []), ...leute] } : map;
}
