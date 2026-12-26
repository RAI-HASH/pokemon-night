// Zeichnet Monster als feine Pixel-Grafik im Stil von Smaragd (selbst gemalt, nichts aus dem Original).
//
// Ablauf: Aus der Teile-Liste in data/monsters/looks.js und aus dem Generator entsteht EINMAL ein Bild. Die Teile sind in einem
// Raster von 40 x 40 Einheiten beschrieben; gemalt wird in vierfacher Auflösung (160 x 160 Pixel). Dadurch
// werden Umrisse dünn und scharf und die Schattierung läuft in vielen kleinen Stufen statt in drei groben.
// Jedes Teil wird schattiert (Licht von oben links), bekommt einen feinen dunklen Umriss und optional eine
// Oberflächen-Struktur (tex: 'grain' | 'stone'). Das fertige Bild wird gespeichert (Cache) und für kleine
// Darstellungen auf halbe und viertel Größe vorgerechnet, damit es nie flimmert.

import { LOOKS } from './registry.js';
import { BILDER } from '../../data/monsters/bilder.js';
import { mix, toRgb } from './color.js';

const BASE = 40;              // Raster, in dem die Looks beschrieben sind
const K = 8;                  // Feinheit: so viele Bildpunkte pro Raster-Einheit
const N = BASE * K;           // Bildgröße in Pixeln
const RING = Math.max(1, Math.round(K * 0.42));   // Dicke des Umrisses in Bildpunkten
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
const STEPS = 9;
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
function ellipse(cx, cy, rx, ry, rot = 0) {
  if (!rot) return { cx, cy, rx, ry, inside: (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 };
  const a = (rot * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const local = (x, y) => [(x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c];
  return {
    cx, cy, rx, ry,
    bx: Math.hypot(rx * c, ry * s), by: Math.hypot(rx * s, ry * c),      // Rahmen um die gedrehte Form
    inside: (x, y) => { const [u, v] = local(x, y); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; },
    normal: (x, y) => {                                                   // Richtung zur Oberfläche, in Bildrichtung
      const [u, v] = local(x, y);
      const [nu, nv] = [u / rx, v / ry];
      return [nu * c - nv * s, nu * s + nv * c, Math.hypot(nu, nv)];
    },
  };
}

/**
 * Röhre: eine geschwungene Linie mit Dicke, die sich verjüngt (Schweife, Hörner, Krallen, Arme, Fangarme).
 * pts = Punkte der Mittellinie (werden zu einer glatten Kurve), w0/w1 = Dicke am Anfang/Ende (in Bildpunkten).
 */
function tube(pts, w0, w1) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const samples = [];
  const steps = 14;                                                        // Kurvenstücke je Abschnitt (glatte Kurve)
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      const f = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t ** 3);
      samples.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  samples.push(pts[pts.length - 1]);
  const rad = samples.map((_, i) => ((w0 + (w1 - w0) * (i / (samples.length - 1))) / 2));
  const rmax = Math.max(w0, w1) / 2;
  const xs = samples.map((q) => q[0]);
  const ys = samples.map((q) => q[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs) - rmax, Math.max(...xs) + rmax, Math.min(...ys) - rmax, Math.max(...ys) + rmax];
  const nearest = (x, y) => {
    let best = Infinity;
    let at = 0;
    for (let i = 0; i < samples.length; i++) {
      const d = Math.hypot(x - samples[i][0], y - samples[i][1]) / rad[i];
      if (d < best) { best = d; at = i; }
    }
    return [best, at];
  };
  return {
    cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, rx: (maxX - minX) / 2, ry: (maxY - minY) / 2,
    inside: (x, y) => {
      if (x < minX || x > maxX || y < minY || y > maxY) return false;
      for (let i = 0; i < samples.length; i++) if ((x - samples[i][0]) ** 2 + (y - samples[i][1]) ** 2 <= rad[i] ** 2) return true;
      return false;
    },
    normal: (x, y) => {
      const [d, i] = nearest(x, y);
      return [(x - samples[i][0]) / rad[i], (y - samples[i][1]) / rad[i], d];
    },
  };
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
  paint(shape, color, { ring = true, shade = true, tex = null, rim = null, punch = 1, soft = false } = {}) {
    const pal = palette(color);
    const flat = rgbOf(color);
    const ringRgb = rgbOf(soft ? mix(mix(color, '#1d2650', 0.78), '#000000', 0.12) : mix(color, '#0c0c18', 0.82));   // Umriss: dunkel; weicher Stil: tiefes Blau-Grau
    const amp = tex === 'stone' ? 0.13 : tex === 'grain' ? 0.1 : tex === 'speckle' ? 0.035 : 0;
    const cell = tex === 'stone' ? 3 : tex === 'speckle' ? 2 : 1;
    const rimRgb = rim ? rgbOf(rim) : null;
    const ex = shape.bx ?? shape.rx;
    const ey = shape.by ?? shape.ry;
    const minX = Math.max(0, Math.floor(shape.cx - ex - RING));
    const maxX = Math.min(N - 1, Math.ceil(shape.cx + ex + RING));
    const minY = Math.max(0, Math.floor(shape.cy - ey - RING));
    const maxY = Math.min(N - 1, Math.ceil(shape.cy + ey + RING));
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
        const [nx, ny, r] = shape.normal ? shape.normal(px, py) : [(px - shape.cx) / shape.rx, (py - shape.cy) / shape.ry, 0];
        const rr = shape.normal ? r : Math.hypot(nx, ny);
        let light = (-nx * 0.45 - ny * 0.65) * punch;          // Licht von oben links (punch = härterer Kontrast)
        if (rr > 0.78) light -= (rr - 0.78) * 1.1 * punch;     // Rand dunkler: wirkt rund
        if (amp) light += (hash(Math.floor(x / cell), Math.floor(y / cell)) - 0.5) * amp * 2;
        let i = Math.round(Math.max(-1, Math.min(1, light)) * STEPS);
        if (light > 0.82 && shape.rx > 3 * K) i = STEPS;       // kleiner Glanzpunkt
        let rgb = pal[i + STEPS];
        if (rimRgb && rr > 0.62) {                             // Randlicht von rechts unten: Leuchtfarbe des Monsters
          const k = Math.max(0, nx * 0.62 + ny * 0.5) * Math.min(1, (rr - 0.62) * 3.2);
          if (k > 0.12) rgb = rgb.map((v, c) => v + (rimRgb[c] - v) * Math.min(0.85, k * 1.1));
        }
        this.put(x, y, rgb);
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
  const [lx, y, rx] = part.at;               // zwei Augen [links, y, rechts]; mit nur [x, y] ein einzelnes Auge (Seitenansicht)
  const eye = colors.eye;
  const deep = mix(eye, '#4a5a9a', 0.35);
  for (const x of rx === undefined ? [lx] : [lx, rx]) {
    const left = part.facing != null ? part.facing > 0 : x < BASE / 2;     // facing: -1 = Tier schaut nach links, 1 = nach rechts
    if (part.kind === 'glossy') {                                    // große, glänzende Augen (Konzeptbilder): fast schwarz, blauer Schimmer, zwei Lichtpunkte
      const s = part.s ?? 1;
      const rx = 2.5 * s;
      const ry = 3.1 * s;
      const sign = left ? 1 : -1;                                    // Lid: nach innen geneigt (wütend); 0 = offen
      const lid = part.lid ?? 0;
      const lidAt = (px) => y - ry * (0.95 - 0.45 * lid) + sign * lid * ry * 0.6 * ((px - x) / rx);
      const shape = ellipse(x * K, y * K, rx * K, ry * K);
      const base = shape.inside;
      if (part.lid > 0.05) shape.inside = (px, py) => base(px, py) && py / K > lidAt(px / K);
      g.paint(shape, part.base ?? '#0a0f24', { ring: true, shade: false });
      g.paint({ ...ellipse(x * K, (y + ry * 0.38) * K, rx * 0.72 * K, ry * 0.5 * K), inside: (px, py) => shape.inside(px, py) && ((px / K - x) / (rx * 0.72)) ** 2 + ((py / K - y - ry * 0.38) / (ry * 0.5)) ** 2 <= 1 }, part.iris ?? '#27408a', { ring: false, shade: false });
      g.disc(x - rx * 0.28, y - ry * 0.12, rx * 0.3, rx * 0.3, '#ffffff');
      g.disc(x + rx * 0.34, y + ry * 0.38, rx * 0.13, rx * 0.13, '#cfe0ff');
    } else if (part.kind === 'void') {                                      // leere Augenhöhle mit leuchtendem Schlitz
      const glow = colors.glow ?? '#8cffe0';
      g.disc(x, y, 2.4, 1.1, mix(glow, '#05070c', 0.55));
      g.disc(x, y, 1.9, 0.7, glow);
      g.disc(x, y, 1.0, 0.35, '#ffffff');
    } else if (part.kind === 'fierce') {                                   // Raubtier-Auge: schmale Pupille, leuchtende Iris, schwere Braue
      const glow = colors.glow ?? '#ffc933';
      g.disc(x, y, 2.5, 1.55, OUT);
      g.disc(x, y, 2.2, 1.25, glow);
      g.disc(x + (left ? 0.4 : -0.4), y + 0.2, 1.3, 0.8, mix(glow, '#ffffff', 0.35));
      g.disc(x, y, 0.45, 1.2, '#0a0a14');                           // schmale Pupille
      g.disc(x - 0.9, y - 0.5, 0.35, 0.35, '#ffffff');
      const dy = left ? [-3.4, -1.1] : [-1.1, -3.4];                // schwere Braue, stark nach innen geneigt
      g.line(x - 3.1, y + dy[0], x + 3.1, y + dy[1], 1.15, OUT);
      g.line(x - 2.5, y + dy[0] * 0.85 + 1.2, x + 2.5, y + dy[1] * 0.85 + 1.2, 0.5, OUT);   // Lid darunter
    } else if (part.kind === 'sleepy') {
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
  } else if (part.kind === 'dot') {                                 // winziger Strich (Konzeptbilder)
    g.line(x - 0.6, y, x + 0.6, y, 0.5, OUT);
  } else if (part.kind === 'fangs') {                               // grimmiger Strich mit zwei Reißzähnen
    g.line(x - 3.2, y - 0.4, x - 1, y + 0.5, 0.65, OUT);
    g.line(x - 1, y + 0.5, x + 1, y + 0.5, 0.65, OUT);
    g.line(x + 1, y + 0.5, x + 3.2, y - 0.4, 0.65, OUT);
    for (const dx of [-1.6, 1.6]) {
      g.line(x + dx, y + 0.4, x + dx * 0.9, y + 2.1, 0.7, '#f4f0e4');
      g.disc(x + dx * 0.9, y + 2.3, 0.3, 0.3, '#f4f0e4');
    }
  } else if (part.kind === 'snarl') {                               // offenes Maul mit Zahnreihe
    g.disc(x, y, 3.4, 1.9, OUT);
    g.disc(x, y + 0.2, 3.1, 1.6, '#5a1020');
    g.disc(x, y + 1.0, 1.7, 0.7, '#c0485a');
    for (let i = -2.4; i <= 2.4; i += 1.2) g.disc(x + i, y - 1.0, 0.45, 0.55, '#f4f0e4');
    for (const dx of [-2.1, 2.1]) g.disc(x + dx, y + 1.0, 0.4, 0.55, '#f4f0e4');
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
    const opts = { ring: p.ring !== false, tex: p.tex ?? look.tex ?? null, rim: p.norim ? null : (look.colors.rim ?? null), punch: look.punch ?? 1, soft: !!look.soft };
    if (p.t === 'e') {
      const [cx, cy, rx, ry] = p.c;
      g.paint(ellipse(cx * K, cy * K, rx * K, ry * K, p.rot ?? 0), resolve(look, p.col), opts);
    } else if (p.t === 'tube') {
      g.paint(tube(scale(p.pts), p.w[0] * K, p.w[1] * K), resolve(look, p.col), opts);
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

// ---------- Fertige Bilder (data/monsters/bilder.js) ----------
const bilder = new Map();      // id -> Image (geladen) oder null (lädt noch / fehlt)
function bildFor(id) {
  if (!BILDER.includes(id)) return null;
  if (!bilder.has(id)) {
    bilder.set(id, null);
    const img = new Image();
    img.onload = () => bilder.set(id, img);
    img.src = new URL(`../../assets/sprites/monsters/${id}.png`, import.meta.url).href;
  }
  return bilder.get(id);
}

/** Zeichnet das fertige Bild (gleiche Fußlinie und Größe wie die Code-Zeichnung). Gibt false zurück, wenn es keins gibt oder es noch lädt. */
function drawBild(ctx, id, x, y, size, back, t) {
  const img = bildFor(id);
  if (!img) return false;
  const bob = Math.round(Math.sin(t * 3) * 0.03 * size);
  const k = Math.min(size / img.width, size / img.height);
  const w = img.width * k;
  const h = img.height * k;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.save();
  if (back) { ctx.translate(Math.round(x + size), 0); ctx.scale(-1, 1); x = 0; }      // eigenes Monster im Kampf: schaut nach rechts
  ctx.drawImage(img, Math.round(x + (size - w) / 2), Math.round(y + bob + size - h), Math.round(w), Math.round(h));
  ctx.restore();
  return true;
}

/**
 * Zeichnet ein Monster.
 * @param spec  Art-ID (z. B. 'glimmo') oder direkt ein Aussehen (für Fusionen)
 * @param x,y   linke obere Ecke  @param size  Kantenlänge in Pixeln
 * @param opts  back: von hinten zeigen, t: Zeit für das sanfte Wippen
 */
export function drawMonster(ctx, spec, x, y, size, { back = false, t = 0 } = {}) {
  if (typeof spec === 'string' && drawBild(ctx, spec, x, y, size, back, t)) return;     // fertiges Bild hat Vorrang
  const look = typeof spec === 'string' ? LOOKS[spec] : spec;
  const key = `${typeof spec === 'string' ? spec : JSON.stringify(spec)}|${back}`;
  // Seitenansicht-Tiere (Einzel-Auge mit "facing") haben keine Rückseite: Beim eigenen Monster wird das Tier gespiegelt gezeigt, es schaut dann nach rechts zum Gegner.
  const sideView = look.parts.some((p) => p.t === 'eyes' && p.facing != null);
  const mirror = back && sideView;
  let images = cache.get(key);
  if (!images) {
    images = buildImages(look, back && !sideView);
    cache.set(key, images);
  }
  // kleinste Fassung nehmen, die noch mindestens so groß wie die Anzeige ist
  let img = images[0];
  for (const candidate of images) if (candidate.width >= size) img = candidate;
  const bob = Math.round(Math.sin(t * 3) * 0.03 * size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (mirror) {
    ctx.save();
    ctx.translate(Math.round(x) + Math.round(size), 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, Math.round(y + bob), Math.round(size), Math.round(size));
    ctx.restore();
    return;
  }
  ctx.drawImage(img, Math.round(x), Math.round(y + bob), Math.round(size), Math.round(size));
}
