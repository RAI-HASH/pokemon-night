// Zeichnet Monster als Pixel-Grafik im GBA-Stil (selbst gemalt, nichts aus dem Original).
//
// Ablauf: Aus der Teile-Liste in data/monsters/looks.js entsteht EINMAL ein kleines Bild
// (40 x 40 Pixel). Jedes Teil wird schattiert (Licht von oben links: hell, mittel, dunkel)
// und bekommt einen dunklen Umriss. Das fertige Bild wird gespeichert (Cache) und danach nur noch
// vergrößert auf den Bildschirm gestempelt.

import { LOOKS } from '../../data/monsters/looks.js';
import { mix } from './color.js';

const N = 40;                 // Raster
const OUT = '#1b1b2e';        // Umrissfarbe
const cache = new Map();

// ---------- Farben ----------
const tones = (c) => ({ light: mix(c, '#ffffff', 0.34), base: c, dark: mix(c, '#1b1b2e', 0.32) });

// ---------- Formen ----------
function ellipse(cx, cy, rx, ry) {
  return { cx, cy, rx, ry, inside: (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 };
}

function polygon(pts) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    rx: Math.max(1, (maxX - minX) / 2),
    ry: Math.max(1, (maxY - minY) / 2),
    inside: (x, y) => {                       // "Strahl-Test": liegt der Punkt im Vieleck?
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    },
  };
}

// ---------- Zeichnen ins Raster ----------
class Grid {
  constructor() {
    this.px = new Array(N * N).fill(null);
  }

  set(x, y, color) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < N && y < N) this.px[y * N + x] = color;
  }

  /** Füllt eine Form mit Schattierung; ring = dunkler Umriss an den Rändern. */
  paint(shape, color, { ring = true, shade = true } = {}) {
    const t = tones(color);
    const ringColor = mix(color, '#0c0c18', 0.82);               // Umriss: fast schwarz, leicht in der Teil-Farbe getönt
    const minX = Math.max(0, Math.floor(shape.cx - shape.rx - 1));
    const maxX = Math.min(N - 1, Math.ceil(shape.cx + shape.rx + 1));
    const minY = Math.max(0, Math.floor(shape.cy - shape.ry - 1));
    const maxY = Math.min(N - 1, Math.ceil(shape.cy + shape.ry + 1));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        if (!shape.inside(x + 0.5, y + 0.5)) continue;
        const edge = ring && !(shape.inside(x - 0.5, y + 0.5) && shape.inside(x + 1.5, y + 0.5)
          && shape.inside(x + 0.5, y - 0.5) && shape.inside(x + 0.5, y + 1.5));
        if (edge) {
          this.set(x, y, ringColor);
          continue;
        }
        if (!shade) {
          this.set(x, y, color);
          continue;
        }
        const nx = (x + 0.5 - shape.cx) / shape.rx;
        const ny = (y + 0.5 - shape.cy) / shape.ry;
        const light = -nx * 0.45 - ny * 0.65;                 // Licht von oben links
        let c = t.base;
        const dither = (x + y) % 2 === 0;                      // Schachbrett-Raster an den Übergängen (GBA-Look)
        if (light > 0.3 || (light > 0.2 && dither)) c = t.light;
        else if (light < -0.28 || (light < -0.18 && dither)) c = t.dark;
        if (light > 0.78 && shape.rx > 3) c = '#ffffff';       // kleiner Glanzpunkt
        this.set(x, y, c);
      }
    }
  }

  ellipse(cx, cy, rx, ry, color) {
    this.paint(ellipse(cx, cy, rx, ry), color, { ring: false, shade: false });
  }
}

// ---------- Gesicht ----------
function drawEyes(g, part, colors) {
  const [lx, y, rx] = part.at;
  for (const x of [lx, rx]) {
    if (part.kind === 'sleepy') {
      g.ellipse(x, y, 2.6, 1.5, colors.eye);
      g.set(x - 1, y - 1, '#ffffff');
      for (let i = -3; i <= 2; i++) g.set(x + i, y - 2, OUT);   // Lid
    } else if (part.kind === 'sharp') {
      g.ellipse(x, y, 2.6, 2.2, colors.eye);
      g.set(x - 1, y - 1, '#ffffff');
      for (let i = -3; i <= 2; i++) g.set(x + i, y - 3 + (x < 20 ? Math.floor((i + 3) / 3) : 1 - Math.floor((i + 3) / 3)), OUT);
    } else {                                                    // big
      g.ellipse(x, y, 2.4, 3.2, colors.eye);
      g.set(x - 1, y - 2, '#ffffff');
      g.set(x - 1, y - 1, '#ffffff');
      g.set(x + 1, y + 1, '#dfe8ff');
    }
  }
}

function drawMouth(g, part) {
  const [x, y] = part.at;
  if (part.kind === 'open') {
    g.ellipse(x, y, 2.2, 1.6, '#7a2030');
    g.set(x, y + 1, '#ff8a9a');
  } else {
    g.set(x - 2, y, OUT); g.set(x - 1, y + 1, OUT); g.set(x, y + 1, OUT);
    g.set(x + 1, y + 1, OUT); g.set(x + 2, y, OUT);
  }
}

// ---------- Ein Monster zu einem Bild zusammenbauen ----------
function resolve(look, col) {
  return look.colors[col] ?? col;       // 'body' -> Farbe aus dem Block, sonst direkt eine Farbe
}

export function buildGrid(look, back) {
  const g = new Grid();
  const parts = look.parts
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => (p.show ?? 'both') === 'both' || p.show === (back ? 'back' : 'front'))
    .sort((a, b) => (a.p.layer ?? 3) - (b.p.layer ?? 3) || a.i - b.i);

  for (const { p } of parts) {
    if (p.t === 'e') g.paint(ellipse(...p.c), resolve(look, p.col), { ring: p.ring !== false });
    else if (p.t === 'p') g.paint(polygon(p.pts), resolve(look, p.col), { ring: p.ring !== false });
    else if (p.t === 'dots') for (const [x, y, r] of p.pts) g.ellipse(x, y, r, r, resolve(look, p.col));
    else if (!back && p.t === 'eyes') drawEyes(g, p, look.colors);
    else if (!back && p.t === 'mouth') drawMouth(g, p);
  }
  return g;
}

function buildCanvas(look, back) {
  const grid = buildGrid(look, back);
  const canvas = document.createElement('canvas');
  canvas.width = N;
  canvas.height = N;
  const c = canvas.getContext('2d');
  grid.px.forEach((color, i) => {
    if (!color) return;
    c.fillStyle = color;
    c.fillRect(i % N, Math.floor(i / N), 1, 1);
  });
  return canvas;
}

/**
 * Zeichnet ein Monster.
 * @param spec  Art-ID (z. B. 'glimmo') oder direkt ein Aussehen (für Fusionen)
 * @param x,y   linke obere Ecke  @param size  Kantenlänge in Pixeln
 * @param opts  back: von hinten zeigen, t: Zeit für das sanfte Wippen
 */
export function drawMonster(ctx, spec, x, y, size, { back = false, t = 0 } = {}) {
  const look = typeof spec === 'string' ? LOOKS[spec] : spec;
  const key = `${typeof spec === 'string' ? spec : JSON.stringify(spec)}|${back}`;
  let img = cache.get(key);
  if (!img) {
    img = buildCanvas(look, back);
    cache.set(key, img);
  }
  const bob = Math.round(Math.sin(t * 3) * 0.03 * size);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x), Math.round(y + bob), Math.round(size), Math.round(size));
}
