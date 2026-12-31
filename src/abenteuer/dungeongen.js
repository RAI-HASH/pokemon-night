// Gewürfelte Kammern: Jeder neue Lauf im Dungeon bekommt neue Räume (Kammer 1–4 und 6–9, die Bosskammern bleiben).
// Eine Zahl (seed) bestimmt alles: Zu zweit nutzen beide dieselbe Zahl und sehen dieselben Räume (src/online/online.js).
//
//   Grundriss   Säulen, Lavaseen, Abgründe mit Brücken, Runenkreis, Labyrinth, Gruft, Kreuzgang, Inseln (zufällig gemischt)
//   Bewohner    ein Monstervolk je Kammer (data/maps/dungeon.js THEMEN), mit Eliten; tiefer = mehr und stärker
//   Geheimnis   manche Kammern haben zwei Druckplatten: beide zugleich gedrückt (zu zweit, allein: kurz hintereinander)
//               öffnet eine Geheimtruhe
// Jede Kammer ist geprüft: vom Eingang erreicht man das Tor, jeden Gegner und jede Druckplatte.

import { KAMMERN, THEMEN, GRUNDRISSE, GEGNER } from '../../data/maps/dungeon.js';

const B = 17, H = 15, TOR = 8;                                          // so groß wie die festen Kammern
const FEST = new Set(['W', 'F', 'S', 'L', 'X', 'C', 'B', 'P']);           // hier kann man nicht laufen

/** Kleiner Zufallsgenerator mit Startzahl (immer dieselbe Folge für dieselbe Zahl). */
export function zufallVon(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const leer = () => Array.from({ length: H }, (_, y) => Array.from({ length: B }, (_, x) => (x === 0 || y === 0 || x === B - 1 || y === H - 1 ? 'W' : '.')));
const ganz = (z, n) => Math.floor(z() * n);
const wahl = (z, liste) => liste[ganz(z, liste.length)];

/** Grundrisse: malen in das Gitter g (Zeichen wie in data/maps/dungeon.js). Gespiegelt, damit es gebaut aussieht. */
const BAU = {
  saeulen(g, z) {
    const n = 2 + ganz(z, 3);
    for (let i = 0; i < n; i++) {
      const x = 2 + ganz(z, 5), y = 3 + ganz(z, 8), gr = z() < 0.5 ? 1 : 2;
      for (let dy = 0; dy < gr; dy++) for (let dx = 0; dx < gr; dx++) { g[y + dy][x + dx] = 'W'; g[y + dy][B - 1 - x - dx] = 'W'; }
    }
  },
  lava(g, z) {
    if (z() < 0.5) {                                                      // Seen an den Seiten
      for (const y0 of [3 + ganz(z, 2), 8 + ganz(z, 2)]) for (let y = y0; y < y0 + 3; y++) for (let x = 1; x < 4 + ganz(z, 2); x++) { g[y][x] = 'L'; g[y][B - 1 - x] = 'L'; }
    } else {                                                              // See in der Mitte
      const w = 2 + ganz(z, 2), y0 = 5 + ganz(z, 2);
      for (let y = y0; y < y0 + 3; y++) for (let x = TOR - w; x <= TOR + w; x++) g[y][x] = 'L';
    }
  },
  abgrund(g, z) {
    const baender = 1 + ganz(z, 2);
    for (let b = 0; b < baender; b++) {
      const y0 = baender === 1 ? 6 : 4 + b * 5, hoch = 2 + ganz(z, 2);
      const bruecke = 2 + ganz(z, B - 4);
      for (let y = y0; y < y0 + hoch; y++) for (let x = 1; x < B - 1; x++) if (Math.abs(x - bruecke) > 1 && Math.abs(x - (B - 1 - bruecke)) > 1) g[y][x] = 'X';
    }
  },
  runen(g, z) {
    const r = 2 + ganz(z, 2), cy = 6 + ganz(z, 2);
    for (let y = cy - r; y <= cy + r; y++) for (let x = TOR - r; x <= TOR + r; x++) if (Math.abs(Math.hypot(x - TOR, y - cy) - r) < 0.6) g[y][x] = 'R';
    if (z() < 0.5) { g[cy][TOR - r - 2] = 'S'; g[cy][TOR + r + 2] = 'S'; }
  },
  labyrinth(g, z) {
    for (let y = 3; y < H - 3; y += 2) {
      for (let x = 1; x < B - 1; x++) g[y][x] = 'W';
      const luecken = 2 + ganz(z, 2);
      for (let i = 0; i < luecken; i++) { const x = 1 + ganz(z, B - 2); g[y][x] = '.'; }
      g[y][1 + ganz(z, 3)] = '.'; g[y][B - 2 - ganz(z, 3)] = '.';      // an beiden Seiten ein Durchgang
    }
  },
  gruft(g, z) {
    for (let y = 3; y < H - 3; y += 3) for (let x = 3; x < B - 3; x += 4) {
      if (z() < 0.6) { g[y][x] = 'S'; g[y][B - 1 - x] = 'S'; } else { g[y][x] = 'K'; g[y + 1][x] = 'K'; }
    }
  },
  kreuz(g, z) {
    const a = 3 + ganz(z, 2);
    for (const [x0, y0] of [[2, 3], [B - 2 - a, 3], [2, H - 3 - a], [B - 2 - a, H - 3 - a]]) for (let y = y0; y < y0 + a - 1; y++) for (let x = x0; x < x0 + a; x++) g[y][x] = 'W';
  },
  inseln(g, z) {
    for (let y = 3; y < H - 3; y++) for (let x = 1; x < B - 1; x++) g[y][x] = 'X';
    const n = 3 + ganz(z, 3);
    const mitten = [];
    for (let i = 0; i < n; i++) mitten.push([2 + ganz(z, B - 4), 3 + ganz(z, H - 6)]);
    for (const [cx, cy] of mitten) for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 2; x <= cx + 2; x++) if (g[y]?.[x] === 'X') g[y][x] = '.';
    let [px, py] = [TOR, H - 3];                                          // Stege von unten über alle Inseln bis oben
    for (const [cx, cy] of [...mitten.sort((a, b) => b[1] - a[1]), [TOR, 2]]) {
      while (px !== cx) { g[py][px] = '.'; px += Math.sign(cx - px); }
      while (py !== cy) { g[py][px] = '.'; py += Math.sign(cy - py); }
      g[py][px] = '.';
    }
  },
};

/** Begehbare Felder ab dem Eingang (Breitensuche). */
function erreichbar(g, sx = TOR, sy = H - 2) {
  const seen = new Set([`${sx},${sy}`]), q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, c = g[ny]?.[nx];
      if (!c || FEST.has(c) || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`); q.push([nx, ny]);
    }
  }
  return seen;
}

/** Eine Kammer würfeln: { name, farbe, stufe, thema, plan, geheim? }. n = Nummer (1–10), stufe = Stärke der Gegner. */
export function wuerfleKammer(z, n, stufe) {
  for (let versuch = 0; versuch < 30; versuch++) {
    const g = leer();
    const thema = wahl(z, Object.keys(THEMEN)), T = THEMEN[thema];
    const arten = [wahl(z, GRUNDRISSE)];
    if (z() < 0.45) arten.push(wahl(z, GRUNDRISSE.filter((a) => a !== 'labyrinth' && a !== 'inseln' && a !== arten[0])));
    for (const a of arten) BAU[a](g, z);
    for (let i = 0; i < 4 + ganz(z, 4); i++) { const x = 1 + ganz(z, B - 2), y = 2 + ganz(z, H - 5); if (g[y][x] === '.') g[y][x] = thema === 'spinnen' || thema === 'untote' ? 'K' : z() < 0.5 ? 'R' : 'K'; }
    for (let y = H - 4; y < H - 1; y++) for (let x = TOR - 1; x <= TOR + 1; x++) g[y][x] = '.';   // Eingang und Tor frei halten
    for (let y = 1; y < 3; y++) for (let x = TOR - 2; x <= TOR + 2; x++) g[y][x] = '.';
    g[1][1] = g[1][B - 2] = g[H - 2][1] = g[H - 2][B - 2] = 'F';          // Feuerschalen in den Ecken
    g[H - 2][TOR] = 'T';
    g[0][TOR] = 'G'; g[H - 1][TOR] = 'E';
    const weg = erreichbar(g);
    if (!weg.has(`${TOR},1`)) continue;
    // Gegner: tiefer = mehr, ab Stufe 3 mehr Eliten. Nicht direkt am Eingang, nicht auf einem Haufen.
    const frei = [...weg].map((k) => k.split(',').map(Number)).filter(([x, y]) => g[y][x] === '.' && y <= H - 5 && y >= 2);
    const zahl = Math.min(frei.length, 4 + stufe + ganz(z, 3));
    const eliten = Math.min(zahl, Math.max(0, stufe - 2) + (z() < 0.35 ? 1 : 0));
    const plaetze = [];
    for (let i = 0; i < 200 && plaetze.length < zahl; i++) {
      const [x, y] = wahl(z, frei);
      if (plaetze.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)) continue;
      plaetze.push([x, y]);
    }
    if (plaetze.length < Math.min(4, zahl)) continue;
    plaetze.forEach(([x, y], i) => { g[y][x] = i < eliten ? wahl(z, [...T.elite]) : wahl(z, [...T.gegner]); });
    // Druckplatten: ab Kammer 2, jede dritte Kammer etwa, links und rechts weit auseinander
    let geheim = null;
    if (n >= 2 && z() < 0.4) {
      const links = frei.filter(([x, y]) => x <= 4 && g[y][x] === '.'), rechts = frei.filter(([x, y]) => x >= B - 5 && g[y][x] === '.');
      const ecke = frei.filter(([x, y]) => g[y][x] === '.' && y >= 4 && y <= 9 && (x <= 2 || x >= B - 3));
      if (links.length && rechts.length && ecke.length > 2) {
        const [lx, ly] = wahl(z, links), [rx, ry] = wahl(z, rechts);
        g[ly][lx] = 'D'; g[ry][rx] = 'D';
        const truhe = ecke.find(([x, y]) => g[y][x] === '.');
        if (truhe) geheim = { x: truhe[0], y: truhe[1] };
        else { g[ly][lx] = '.'; g[ry][rx] = '.'; }
      }
    }
    const plan = g.map((zeile) => zeile.join(''));
    return { name: wahl(z, T.namen), farbe: T.farbe, stufe, thema, plan, ...(geheim ? { geheim } : {}) };
  }
  return null;
}

/** Alle zehn Kammern eines Laufs. Ohne seed (0): die festen Kammern aus data/maps/dungeon.js. */
export function wuerfleKammern(seed) {
  if (!seed) return KAMMERN;
  const z = zufallVon(seed);
  return KAMMERN.map((k, i) => (k.boss ? k : wuerfleKammer(z, i + 1, k.stufe + (i >= 5 ? 1 : 0)) ?? k));   // tiefer: eine Stufe härter
}

export { GEGNER };
