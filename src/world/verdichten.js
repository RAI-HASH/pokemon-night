// Städte verdichten: zusätzliche betretbare Häuser auf freie Flächen, mit Weg zur Tür (Vorbild: volle Städte wie in Smaragd).
// Ein Haus ist 4 Felder breit und 3 hoch (Dach, Dach, Wand mit Tür). Ringsum bleibt ein Feld Boden frei,
// damit kein Weg zugebaut wird. Die Rollen der Häuser stehen in data/maps/stadthaeuser.js.

import { TILE_INFO } from '../../data/maps/tiles.js';
import { THEMEN, KARTEN } from '../../data/story/dorfleben.js';
import { baueHaus } from './hausbau.js';

const HAUS = ['YYYY', 'yyyy', 'HHDH'];
const SCHILD = {
  bibliothek: (ort) => [`Bibliothek von ${ort}`, 'Alte Bücher über die Mythen der Region.'],
  gasthof: () => ['Gasthof „Zur Rast“', 'Hier ruhen sich Reisende und ihre Monster aus.'],
  rast: () => ['Rasthaus', 'Müde? Hier dürfen Reisende sich kostenlos ausruhen.'],
};
const BODEN = new Set(['grass', 'snow', 'sand', 'ash', 'ruinFloor', 'forestFloor', 'flower']);

/** Felder, die belegt sind (Figuren, Schilder, Türen, Funde, Szenen ...) und frei bleiben müssen. */
function belegteFelder(map) {
  const b = new Set();
  const add = (x, y) => b.add(`${x},${y}`);
  for (const k of [...Object.keys(map.warps ?? {}), ...Object.keys(map.interact ?? {}), ...Object.keys(map.hidden ?? {}),
    ...Object.keys(map.gates ?? {}), ...Object.keys(map.plates ?? {})]) { const [x, y] = k.split(',').map(Number); add(x, y); }
  for (const n of map.npcs ?? []) { add(n.x, n.y); for (let i = 1; i <= (n.sight ?? 0); i++) { const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[n.dir] ?? [0, 0]; add(n.x + d[0] * i, n.y + d[1] * i); } }
  for (const p of [map.spawn, map.fly, map.ankunft && { x: map.ankunft[0], y: map.ankunft[1] }].filter(Boolean)) add(p.x, p.y);
  for (const e of map.events ?? []) {
    const a = e.area ?? e.at;
    if (Array.isArray(a)) a.forEach(([x, y]) => add(x, y));
    // Szenen über die ganze Karte (Prolog) zählen nicht
    else if (a && typeof a === 'object' && 'x' in a && (a.w ?? 1) * (a.h ?? 1) <= 60) for (let dx = 0; dx < (a.w ?? 1); dx++) for (let dy = 0; dy < (a.h ?? 1); dy++) add(a.x + dx, a.y + dy);
  }
  return b;
}

/**
 * Baut zusätzliche Häuser in eine Karte.
 * @param {object} map  fertige Stadtkarte
 * @param {string[]} rollen  z. B. ['bibliothek', 'wohn', 'sammler']
 * @param {string[]} ankuenfte  Felder "x,y", auf denen man aus anderen Karten ankommt (bleiben frei)
 * @returns {{ map: object, innen: object[], gebaut: string[] }}
 */
export function verdichte(map, rollen, ankuenfte = []) {
  const g = map.rows.map((r) => [...r]);
  const H = g.length, W = g[0].length;
  const name = (x, y) => TILE_INFO[g[y]?.[x]]?.name;
  const belegt = belegteFelder(map);
  for (const k of ankuenfte) belegt.add(k);                         // hier kommt man aus anderen Karten an
  const frei = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && BODEN.has(name(x, y)) && !belegt.has(`${x},${y}`);
  const innen_ = (x, y) => x > 1 && y > 1 && x < W - 2 && y < H - 2;
  // Deko-Baum mitten im Ort (nicht am Rand, nicht Teil eines Waldstücks am Rand): darf für ein Haus weichen
  const einzeln = (x, y) => {                                       // Fels ohne Nachbar-Fels: Deko, keine Felswand
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && name(x + dx, y + dy) === 'rock') n++;
    return n === 0;
  };
  const dekoBaum = (x, y) => innen_(x, y) && !belegt.has(`${x},${y}`)
    && (['tree', 'pine'].includes(name(x, y)) || (name(x, y) === 'rock' && einzeln(x, y)));
  const begehbar = (x, y) => { const t = TILE_INFO[g[y]?.[x]]; return !!t && !t.solid && !t.requires; };
  const ringOk = (x, y) => (begehbar(x, y) || dekoBaum(x, y)) && !belegt.has(`${x},${y}`) && x > 0 && y > 0 && x < W - 1 && y < H - 1
    && name(x, y) !== 'tallgrass';
  const platzFrei = (x0, y0) => {
    for (let y = y0; y <= y0 + 2; y++) for (let x = x0; x <= x0 + 3; x++) if (!(frei(x, y) || dekoBaum(x, y))) return false;   // das Haus selbst
    for (let y = y0 - 1; y <= y0 + 3; y++) for (let x = x0 - 1; x <= x0 + 4; x++) {             // ein Feld ringsum bleibt begehbar
      if (y >= y0 && y <= y0 + 2 && x >= x0 && x <= x0 + 3) continue;
      if (!ringOk(x, y)) return false;
    }
    return frei(x0 + 2, y0 + 3) || name(x0 + 2, y0 + 3) === 'path';                                // vor der Tür
  };
  // Ziel eines neuen Weges: ein Weg-Feld oder der Vorplatz einer Haustür (Schneestädte haben kaum Wege)
  const ziel = (x, y) => name(x, y) === 'path' || (g[y - 1]?.[x] === 'D' && begehbar(x, y));
  /** Kürzester Weg über Boden vom Feld vor der Tür bis zu einem Weg-Feld oder Türvorplatz (oder null). */
  const wegZurStrasse = (sx, sy, x0, y0) => {
    const imHaus = (x, y) => x >= x0 && x <= x0 + 3 && y >= y0 && y <= y0 + 2;
    const vor = new Map([[`${sx},${sy}`, null]]);
    const q = [[sx, sy]];
    while (q.length) {
      const [x, y] = q.shift();
      if (ziel(x, y)) {
        const weg = [];
        for (let k = `${x},${y}`; k; k = vor.get(k)) weg.push(k.split(',').map(Number));
        return name(x, y) === 'path' ? weg.slice(1) : weg;        // ohne das Weg-Feld selbst (Türvorplatz wird gepflastert)
      }
      for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
        const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
        if (vor.has(k) || imHaus(nx, ny) || !(ziel(nx, ny) || frei(nx, ny))) continue;
        if (vor.size > 400) return null;
        vor.set(k, `${x},${y}`);
        q.push([nx, ny]);
      }
    }
    return null;
  };

  // Kandidaten: alle freien Plätze, die nahe an einem Weg liegen (kurzer Weg zur Tür = schöner Ortsplan)
  // (nach jedem Haus neu gesucht: neue Häuser dürfen an die Wege der vorigen anschließen)
  // Karten ganz ohne Wege (Schnee- und Klippenrouten): Abstand vom Eingang über begehbare Felder (Sprungkanten zählen als Wand)
  const ohneWege = !g.some((r) => r.some((c) => TILE_INFO[c]?.name === 'path'));
  const abstand = new Map();
  if (ohneWege) {
    const q = ankuenfte.map((k) => k.split(',').map(Number));
    for (const [x, y] of q) abstand.set(`${x},${y}`, 0);
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) {
        const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
        if (abstand.has(k) || !begehbar(nx, ny) || TILE_INFO[g[ny][nx]].name === 'ledge') continue;
        abstand.set(k, abstand.get(`${x},${y}`) + 1);
        q.push([nx, ny]);
      }
    }
  }
  const sucheKandidaten = () => {
    const liste = [];
    for (let y0 = 1; y0 + 4 < H - 1; y0++) for (let x0 = 1; x0 + 4 < W - 1; x0++) {
      if (!platzFrei(x0, y0)) continue;
      if (ohneWege) {                                                 // Haus auf freiem Boden, sicher erreichbar, nicht direkt am Eingang
        const d = abstand.get(`${x0 + 2},${y0 + 3}`);
        if (d >= 6) liste.push({ x0, y0, weg: [], d });
        continue;
      }
      const weg = name(x0 + 2, y0 + 3) === 'path' ? [] : wegZurStrasse(x0 + 2, y0 + 3, x0, y0);
      if (weg && weg.length <= 8) liste.push({ x0, y0, weg });
    }
    if (ohneWege) return liste.sort((a, b) => a.d - b.d || a.y0 - b.y0 || a.x0 - b.x0);
    return liste.sort((a, b) => a.weg.length - b.weg.length || a.y0 - b.y0 || a.x0 - b.x0);
  };

  const thema = KARTEN[map.id]?.thema ?? map.leben?.thema ?? 'stadt';
  const texte = THEMEN[thema]?.texte ?? THEMEN.stadt.texte;
  const ortName = map.name ?? map.id;
  const warps = { ...(map.warps ?? {}) };
  const interact = { ...(map.interact ?? {}) };
  const innen = [];
  const gebaut = [];
  for (const rolle of rollen) {
    const k = sucheKandidaten()[0];
    if (!k) break;
    const { x0, y0 } = k;
    const zahl = {};
    g.forEach((r) => r.forEach((c) => { if (BODEN.has(TILE_INFO[c]?.name) && TILE_INFO[c].name !== 'flower') zahl[c] = (zahl[c] ?? 0) + 1; }));
    const boden = Object.entries(zahl).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '.';   // häufigster Boden der Karte
    for (let y = y0 - 1; y <= y0 + 3; y++) for (let x = x0 - 1; x <= x0 + 4; x++) if (dekoBaum(x, y)) g[y][x] = boden;   // Deko-Bäume weichen
    HAUS.forEach((row, dy) => [...row].forEach((c, dx) => { g[y0 + dy][x0 + dx] = c; }));
    const tx = x0 + 2, ty = y0 + 2;
    if (!ohneWege) for (const [x, y] of [[tx, ty + 1], ...k.weg]) if (name(x, y) !== 'path') g[y][x] = ',';
    const nr = innen.length;
    const id = `${map.id}_${rolle}${nr}`;
    const raum = baueHaus(rolle, { id, ort: ortName, back: { map: map.id, x: tx, y: ty + 1, dir: 'down' }, texte, nr: nr + rollen.length });
    warps[`${tx},${ty}`] = { map: id, ...raum.eingang };
    if (rolle === 'bibliothek' || rolle === 'gasthof' || rolle === 'rast') {           // Schild neben der Tür
      const sx = x0 - 1 >= 1 && frei(x0 - 1, ty + 1) ? x0 - 1 : x0 + 4;
      if (frei(sx, ty + 1)) { g[ty + 1][sx] = 'S'; interact[`${sx},${ty + 1}`] = SCHILD[rolle](ortName); }
    }
    for (let y = y0 - 1; y <= y0 + 4; y++) for (let x = x0 - 1; x <= x0 + 4; x++) belegt.add(`${x},${y}`);
    innen.push(raum, ...(raum.extra ?? []));                         // Hinterhaus: der Garten gehört dazu
    delete raum.extra;
    gebaut.push(rolle);
  }
  return { map: { ...map, rows: g.map((r) => r.join('')), warps, interact }, innen, gebaut };
}

/** Alle Städte aus der Liste verdichten. Gibt zurück, was nicht gebaut werden konnte: { id: [rollen] }. */
export function verdichteStaedte(liste, maps) {
  const fehlend = {};
  for (const [id, rollen] of Object.entries(liste)) {
    if (!maps[id]) { fehlend[id] = rollen; continue; }
    const ankuenfte = Object.values(maps).flatMap((m) => Object.values(m.warps ?? {})).filter((w) => w.map === id).map((w) => `${w.x},${w.y}`);
    const { map, innen, gebaut } = verdichte(maps[id], rollen, ankuenfte);
    maps[id] = map;
    for (const r of innen) maps[r.id] = r;
    if (gebaut.length < rollen.length) fehlend[id] = rollen.slice(gebaut.length);
  }
  return fehlend;
}
