// Beleben: setzt Einwohner aus data/story/dorfleben.js auf freie Plätze der Karten.
// Sie laufen langsam um ihren Platz herum (wander) und haben etwas zu erzählen.
// Reine Funktion: dieselbe Karte ergibt immer dieselben Einwohner (damit Tests und Spielstände stabil bleiben).

import { THEMEN, KARTEN, TAETIGKEITEN, TAETIG_ANZAHL, STADT_TRUBEL } from '../../data/story/dorfleben.js';
import { TILE_INFO } from '../../data/maps/tiles.js';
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
  const tueren = map.rows.reduce((n, r) => n + [...r].filter((c) => ['door', 'dorfTuer'].includes(TILE_INFO[c]?.name)).length, 0);
  const stadt = tueren >= 8;
  const sperre = sperrfelder(map);
  const plaetze = verteile(freiePlaetze(map, sperre), k.anzahl + (stadt ? STADT_TRUBEL : 0), 4);   // große Orte: mehr Trubel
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
  const arbeit = tueren >= 3 && !map.dorf ? taetige(map, sperre, plaetze, stadt) : [];   // Leute bei der Arbeit
  return leute.length || arbeit.length ? { ...map, npcs: [...(map.npcs ?? []), ...leute, ...arbeit] } : map;
}

const D4 = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

/** Plätze am Ufer für den Angler: Wasser vor ihm, hinter ihm drei freie Felder (man kommt immer außen herum). */
function uferPlaetze(map, sperre) {
  const t = (x, y) => TILE_INFO[map.rows[y]?.[x]];
  const geht = (x, y) => { const i = t(x, y); return !!i && !i.solid && !i.requires && !i.encounter && !i.hazard && !map.warps?.[`${x},${y}`] && !map.interact?.[`${x},${y}`]; };
  const nass = (x, y) => ['water', 'deepwater'].includes(t(x, y)?.name);
  const out = [];
  for (let y = 2; y < map.rows.length - 2; y++) for (let x = 2; x < map.rows[0].length - 2; x++) {
    if (!geht(x, y) || map.rows[y][x] === ',' || sperre.has(`${x},${y}`)) continue;
    for (const [dir, [dx, dy]] of Object.entries(D4)) {
      if (!nass(x + dx, y + dy)) continue;
      const hinten = [[-dx, -dy], [-dx - dy, -dy - dx], [-dx + dy, -dy + dx]];   // gegenüber und die beiden Ecken dahinter
      if (hinten.every(([a, b]) => geht(x + a, y + b))) { out.push([x, y, dir]); break; }
    }
  }
  return out.map((p) => ({ p, r: hash01(`${map.id}ufer`, p[0] * 131 + p[1]) })).sort((a, b) => a.r - b.r).map(({ p }) => p);
}

/** Wählt Tätigkeiten (reihum, fest nach Kartenname) und sucht ihnen Plätze. */
function taetige(map, sperre, belegt, stadt) {
  const arten = Object.keys(TAETIGKEITEN).filter((a) => stadt || !TAETIGKEITEN[a].nurStadt);
  const start = Math.floor(hash01(`${map.id}arbeit`, 0) * arten.length);
  const n = stadt ? TAETIG_ANZAHL.stadt : TAETIG_ANZAHL.dorf;
  const weit = (x, y, liste) => liste.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) >= 4);
  const schon = [...belegt];
  const w = map.rows[0].length, h = map.rows.length;
  const frei = freiePlaetze(map, sperre, { rand: 5 }).filter(([x, y]) => x >= 4 && y >= 4 && x < w - 4 && y < h - 4);   // nicht am Stadtrand (dort stehen später die Torwachen)
  const ufer = uferPlaetze(map, sperre);
  const out = [];
  for (let i = 0; i < arten.length && out.length < n; i++) {
    const art = arten[(start + i) % arten.length], d = TAETIGKEITEN[art];
    let platz = null;
    if (d.wasser) { const u = ufer.find(([x, y]) => weit(x, y, schon)); if (u) platz = u; }
    else { const f = frei.find(([x, y]) => weit(x, y, schon)); if (f) platz = [...f, art === 'holz' ? (hash01(map.id, i) < 0.5 ? 'left' : 'right') : 'down']; }
    if (!platz) continue;
    const [x, y, dir] = platz;
    schon.push([x, y]);
    out.push({ x, y, dir, look: d.looks[Math.floor(hash01(`${map.id}al`, i) * d.looks.length)], text: d.texte[Math.floor(hash01(`${map.id}at`, i) * d.texte.length)], taetigkeit: art, wander: 0 });
  }
  return out;
}
