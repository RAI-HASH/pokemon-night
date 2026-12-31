// Setzt eine Stadtmauer auf den Kartenrand einer Stadt (Daten: data/maps/stadtmauer.js).
// Wald und Fels am Rand werden Mauer, Ausgänge werden Tore, an den Ecken, neben den Toren und alle paar Felder steht ein Turm.
// Was vorher am Rand war, merkt sich die Karte (randAlt, randFest): Hinter der Mauer zeichnet world.js die alte Landschaft weiter.

import { STADTMAUERN, MAUER, MAUER_AUF, TURM_ABSTAND, TORWACHEN } from '../../data/maps/stadtmauer.js';
import { TILE_INFO } from '../../data/maps/tiles.js';

/** Baut die Mauer in eine Karte (verändert map.rows). ankunft: Felder, auf denen man ankommt ("x,y"), dort steht keine Wache. */
export function stadtmauerBauen(map, ankunft = new Set()) {
  if (!STADTMAUERN[map?.id] || map.mauer) return map;
  const rows = map.rows.map((r) => [...r]);
  const h = rows.length, w = rows[0].length;
  const randAlt = {};
  const zahl = {};
  const ring = [];
  for (let x = 0; x < w; x++) ring.push([x, 0, 'nord'], [x, h - 1, 'sued']);
  for (let y = 1; y < h - 1; y++) ring.push([0, y, 'west'], [w - 1, y, 'ost']);
  for (const [x, y] of ring) { const c = rows[y][x]; if (TILE_INFO[c]?.solid) zahl[c] = (zahl[c] ?? 0) + 1; }
  const randFest = Object.entries(zahl).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#';

  const tor = (x, y) => !!map.warps?.[`${x},${y}`] && TILE_INFO[rows[y][x]]?.solid === false;
  const torZeichen = (seite) => (seite === 'nord' ? MAUER.torNord : seite === 'sued' ? MAUER.torSued : MAUER.torSeite);
  const istTor = new Set();
  for (const [x, y, seite] of ring) {
    const c = rows[y][x];
    if (tor(x, y)) { randAlt[`${x},${y}`] = c; rows[y][x] = torZeichen(seite); istTor.add(`${x},${y}`); continue; }
    if (MAUER_AUF.has(c) || TILE_INFO[c]?.solid === false) { randAlt[`${x},${y}`] = TILE_INFO[c]?.solid ? c : randFest; rows[y][x] = MAUER[seite]; }
  }
  const mauer = new Set(Object.values(MAUER));
  const istMauer = (x, y) => mauer.has(rows[y]?.[x]) && !istTor.has(`${x},${y}`);
  for (const [x, y, seite] of ring) {                                // Türme: Ecken, neben Toren, alle paar Felder
    if (!istMauer(x, y)) continue;
    const ecke = (x === 0 || x === w - 1) && (y === 0 || y === h - 1);
    const nebenTor = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => istTor.has(`${x + dx},${y + dy}`));
    const lauf = seite === 'nord' || seite === 'sued' ? x : y;
    if (ecke || nebenTor || lauf % TURM_ABSTAND === 0) rows[y][x] = MAUER.turm;
  }
  map.rows = rows.map((r) => r.join(''));
  const wache = TORWACHEN[STADTMAUERN[map.id]];
  if (wache) {                                                       // Torwachen: ein Feld innen, neben dem Weg
    const belegt = new Set((map.npcs ?? []).map((n) => `${n.x},${n.y}`));
    const npcs = [...(map.npcs ?? [])];
    const frei = (x, y) => {
      const c = map.rows[y]?.[x], k = `${x},${y}`;
      return x > 0 && y > 0 && x < w - 1 && y < h - 1 && (c === '.' || c === 'i') && !belegt.has(k) && !ankunft.has(k)
        && !map.warps?.[k] && !map.interact?.[k] && !map.gates?.[k];
    };
    const erreichbar = (sx, sy) => {                                 // wie viele Felder man von hier aus erreicht (Figuren stehen im Weg)
      const gesehen = new Set([`${sx},${sy}`]), offen = [[sx, sy]];
      while (offen.length) {
        const [x, y] = offen.pop();
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
          if (gesehen.has(k) || belegt.has(k) || TILE_INFO[map.rows[ny]?.[nx]]?.solid !== false) continue;
          gesehen.add(k); offen.push([nx, ny]);
        }
      }
      return gesehen.size;
    };
    const versperrt = (px, py, ix, iy) => {                          // schneidet eine Wache hier einen Weg ab?
      const vorher = erreichbar(ix, iy);
      belegt.add(`${px},${py}`);
      const nachher = erreichbar(ix, iy);
      belegt.delete(`${px},${py}`);
      return nachher !== vorher - 1;
    };
    for (const [x, y, seite] of ring) {
      if (!istTor.has(`${x},${y}`)) continue;
      const [ix, iy] = { nord: [x, 1], sued: [x, h - 2], west: [1, y], ost: [w - 2, y] }[seite];
      const quer = seite === 'nord' || seite === 'sued' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]];
      const platz = quer.map(([dx, dy]) => [ix + dx, iy + dy]).find(([px, py]) => frei(px, py) && !versperrt(px, py, ix, iy));
      if (!platz) continue;
      const dir = { nord: 'down', sued: 'up', west: 'right', ost: 'left' }[seite];
      npcs.push({ x: platz[0], y: platz[1], dir, look: wache.look, text: wache.text, torwache: true });
      belegt.add(`${platz[0]},${platz[1]}`);
    }
    map.npcs = npcs;
  }
  map.mauer = STADTMAUERN[map.id];
  map.randAlt = randAlt;
  map.randFest = randFest;
  return map;
}
