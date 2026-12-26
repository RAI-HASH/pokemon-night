// Zeichnet Monster als feine Pixel-Grafik im Stil von Smaragd (selbst gemalt, nichts aus dem Original).
//
// Ablauf: Aus der Teile-Liste in data/monsters/looks.js und aus dem Generator entsteht EINMAL ein Bild. Die Teile sind in einem
// Raster von 40 x 40 Einheiten beschrieben; gemalt wird in vierfacher Auflösung (160 x 160 Pixel). Dadurch
// werden Umrisse dünn und scharf und die Schattierung läuft in vielen kleinen Stufen statt in drei groben.
// Jedes Teil wird schattiert (Licht von oben links), bekommt einen feinen dunklen Umriss und optional eine
// Oberflächen-Struktur (tex: 'grain' | 'stone'). Das fertige Bild wird gespeichert (Cache) und für kleine
// Darstellungen auf halbe und viertel Größe vorgerechnet, damit es nie flimmert.

import { LOOKS } from './registry.js';
import { mix, toRgb } from './color.js';

const BASE = 40;              // Raster, in dem die Looks beschrieben sind
const K = 4;                  // Feinheit: so viele Bildpunkte pro Raster-Einheit
const N = BASE * K;           // Bildgröße in Pixeln
const RING = Math.max(1, Math.round(K * 0.5));   // Dicke des Umrisses in Bildpunkten
const OUT = '#1b1b2e';        // Umrissfarbe
const cache = new Map();

// ---------- Farben ----------
const rgbCache = new Map();
function rgbOf(hex) {
  let v = rgbCache.get(hex);
  if (!v) { v = toRgb(hex); rgbCache.set(hex, v); }
  return v;
}

/** Farbpalette eines Teils: Stufen von dunkel (-STEPS) bis hell (+STEPS). */
const STEPS = 6;
function palette(color) {
  const p = [];
  for (let i = -STEPS; i <= STEPS; i++) {
    const t = Math.abs(i) / STEPS;
    p.push(rgbOf(i >= 0 ? mix(color, '#ffffff', t * 0.42) : mix(color, '#1b1b2e', t * 0.5)));
  }
  return p;
}

/** Zufall ohne Zufall: gleiche Stelle gibt immer denselben Wert (0 bis 1). Für Oberflächen-Struktur. */
function hash(x, y) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ---------- Formen (in Bildpunkten) ----------
function ellipse(cx, cy, rx, ry) {
  return { cx, cy, rx, ry, inside: (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 };
}

/**
 * Rundet die Ecken eines Vielecks ab ("Ecken abschneiden", mehrfach wiederholt): aus Zacken werden
 * weiche Kurven, die Spitzen bleiben als abgerundete Spitzen erkennbar. cut = wie tief jede Ecke fällt.
 */
function roundCorners(pts, rounds = 3, cut = 0.25) {
  let out = pts;
  for (let r = 0; r < rounds; r++) {
    const next = [];
    for (let i = 0; i < out.length; i++) {
      const [x1, y1] = out[i];
      const [x2, y2] = out[(i + 1) % out.length];
      next.push([x1 + (x2 - x1) * cut, y1 + (y2 - y1) * cut], [x1 + (x2 - x1) * (1 - cut), y1 + (y2 - y1) * (1 - cut)]);
    }
    out = next;
  }
  return out;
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
    this.data = new Uint8ClampedArray(N * N * 4);
  }

  put(x, y, rgb) {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = (y * N + x) * 4;
    this.data[i] = rgb[0];
    this.data[i + 1] = rgb[1];
    this.data[i + 2] = rgb[2];
    this.data[i + 3] = 255;
  }

  /**
   * Füllt eine Form (in Bildpunkten) mit Schattierung.
   * ring = feiner dunkler Umriss, tex = Oberflächen-Struktur ('grain' fein, 'stone' grob).
   */
  paint(shape, color, { ring = true, shade = true, tex = null } = {}) {
    const pal = palette(color);
    const flat = rgbOf(color);
    const ringRgb = rgbOf(mix(color, '#0c0c18', 0.82));        // Umriss: fast schwarz, leicht in der Teil-Farbe getönt
    const amp = tex === 'stone' ? 0.2 : tex === 'grain' ? 0.1 : 0;
    const cell = tex === 'stone' ? 3 : 1;
    const minX = Math.max(0, Math.floor(shape.cx - shape.rx - RING));
    const maxX = Math.min(N - 1, Math.ceil(shape.cx + shape.rx + RING));
    const minY = Math.max(0, Math.floor(shape.cy - shape.ry - RING));
    const maxY = Math.min(N - 1, Math.ceil(shape.cy + shape.ry + RING));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        if (!shape.inside(px, py)) continue;
        if (ring && !(shape.inside(px - RING, py) && shape.inside(px + RING, py)
          && shape.inside(px, py - RING) && shape.inside(px, py + RING))) {
          this.put(x, y, ringRgb);
          continue;
        }
        if (!shade) { this.put(x, y, flat); continue; }
        const nx = (px - shape.cx) / shape.rx;
        const ny = (py - shape.cy) / shape.ry;
        let light = -nx * 0.45 - ny * 0.65;                    // Licht von oben links
        const r = Math.hypot(nx, ny);
        if (r > 0.78) light -= (r - 0.78) * 1.1;               // Rand dunkler: wirkt rund
        if (amp) light += (hash(Math.floor(x / cell), Math.floor(y / cell)) - 0.5) * amp * 2;
        let i = Math.round(Math.max(-1, Math.min(1, light)) * STEPS);
        if (light > 0.82 && shape.rx > 3 * K) i = STEPS;       // kleiner Glanzpunkt
        this.put(x, y, pal[i + STEPS]);
      }
    }
  }

  // --- Helfer in Raster-Einheiten (40 x 40), damit Gesichter einfach zu beschreiben sind ---

  disc(cx, cy, rx, ry, color) {
    this.paint(ellipse(cx * K, cy * K, rx * K, (ry ?? rx) * K), color, { ring: false, shade: false });
  }

  line(x1, y1, x2, y2, w, color) {
    const len = Math.max(1, Math.hypot(x2 - x1, y2 - y1) * K);
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      this.disc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, w / 2, w / 2, color);
    }
  }
}

// ---------- Gesicht ----------
function drawEyes(g, part, colors) {
  const [lx, y, rx] = part.at;
  const eye = colors.eye;
  const deep = mix(eye, '#4a5a9a', 0.35);
  for (const x of [lx, rx]) {
    const left = x < BASE / 2;
    if (part.kind === 'sleepy') {
      g.disc(x, y, 2.7, 2.1, OUT);
      g.disc(x, y, 2.5, 1.9, eye);
      g.disc(x - 0.9, y - 0.3, 0.8, 0.8, '#ffffff');
      g.disc(x + 1, y + 0.9, 0.4, 0.4, '#dfe8ff');
      g.line(x - 2.7, y - 1.5, x + 2.6, y - 1.5, 0.5, OUT);     // halb geschlossenes Lid
    } else if (part.kind === 'sharp') {
      g.disc(x, y, 2.3, 1.7, OUT);
      g.disc(x, y, 2.1, 1.5, eye);
      g.disc(x, y + 0.4, 1.8, 0.9, deep);
      g.disc(x - 0.8, y - 0.5, 0.55, 0.55, '#ffffff');
      const dy = left ? [-2.7, -1.5] : [-1.5, -2.7];               // Augenbraue schräg nach innen
      g.line(x - 2.7, y + dy[0], x + 2.7, y + dy[1], 0.8, OUT);
    } else {                                                        // big: ruhige, schmale Augen mit einem Glanzpunkt
      g.disc(x, y, 1.9, 2.5, OUT);
      g.disc(x, y, 1.7, 2.3, eye);
      g.disc(x, y + 0.9, 1.4, 1.2, deep);
      g.disc(x - 0.55, y - 0.9, 0.62, 0.72, '#ffffff');
    }
  }
}

function drawMouth(g, part) {
  const [x, y] = part.at;
  if (part.kind === 'open') {
    g.disc(x, y, 2.3, 1.7, OUT);
    g.disc(x, y, 2.0, 1.4, '#7a2030');
    g.disc(x, y + 0.7, 1.1, 0.6, '#ff8a9a');
  } else {                                                          // smile: kleiner Bogen
    let px = x - 2;
    let py = y;
    for (let i = -1.5; i <= 2; i += 0.5) {
      const nx = x + i * 1.3;
      const ny = y + 1.1 * (1 - (i / 2) ** 2);
      g.line(px, py, nx, ny, 0.6, OUT);
      px = nx; py = ny;
    }
  }
}

// ---------- Ein Monster zu einem Bild zusammenbauen ----------
function resolve(look, col) {
  return look.colors[col] ?? col;       // 'body' -> Farbe aus dem Block, sonst direkt eine Farbe
}

const scale = (pts) => pts.map(([x, y]) => [x * K, y * K]);

export function buildGrid(look, back) {
  const g = new Grid();
  const parts = look.parts
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => (p.show ?? 'both') === 'both' || p.show === (back ? 'back' : 'front'))
    .sort((a, b) => (a.p.layer ?? 3) - (b.p.layer ?? 3) || a.i - b.i);

  for (const { p } of parts) {
    const opts = { ring: p.ring !== false, tex: p.tex ?? look.tex ?? null };
    if (p.t === 'e') {
      const [cx, cy, rx, ry] = p.c;
      g.paint(ellipse(cx * K, cy * K, rx * K, ry * K), resolve(look, p.col), opts);
    } else if (p.t === 'p') {
      const pts = scale(p.pts);
      const shape = polygon(pts);                                    // Größe und Licht aus den Eckpunkten ...
      const soft = p.sharp ? polygon(pts) : polygon(roundCorners(pts));
      g.paint({ ...soft, cx: shape.cx, cy: shape.cy, rx: shape.rx, ry: shape.ry }, resolve(look, p.col), opts);   // ... Umriss aus der Rundung
    }
    else if (p.t === 'dots') for (const [x, y, r] of p.pts) g.disc(x, y, r, r, resolve(look, p.col));
    else if (!back && p.t === 'eyes') drawEyes(g, p, look.colors);
    else if (!back && p.t === 'mouth') drawMouth(g, p);
  }
  return g;
}

/** Bild in voller Größe plus halbe und viertel Größe (für kleine Anzeigen ohne Flimmern). */
function buildImages(look, back) {
  const grid = buildGrid(look, back);
  const full = document.createElement('canvas');
  full.width = N;
  full.height = N;
  full.getContext('2d').putImageData(new ImageData(grid.data, N, N), 0, 0);
  const images = [full];
  for (let s = N / 2; s >= BASE; s /= 2) {
    const c = document.createElement('canvas');
    c.width = s;
    c.height = s;
    const cc = c.getContext('2d');
    cc.imageSmoothingEnabled = true;
    cc.imageSmoothingQuality = 'high';
    cc.drawImage(images[images.length - 1], 0, 0, s, s);
    images.push(c);
  }
  return images;                       // groß -> klein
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
  let images = cache.get(key);
  if (!images) {
    images = buildImages(look, back);
    cache.set(key, images);
  }
  // kleinste Fassung nehmen, die noch mindestens so groß wie die Anzeige ist
  let img = images[0];
  for (const candidate of images) if (candidate.width >= size) img = candidate;
  const bob = Math.round(Math.sin(t * 3) * 0.03 * size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round(x), Math.round(y + bob), Math.round(size), Math.round(size));
}
