// Kampf-Hintergründe: je Ort eine eigene Bühne (Wiese, Wald, Höhle, Arena). Das Bild wird einmal gemalt und
// zwischengespeichert; nur ein paar bewegte Kleinigkeiten (Pollen, Glühwürmchen, Staub) kommen pro Bild dazu.

const cache = new Map();

/** Welche Bühne zu welcher Karte gehört. */
export function sceneFor(mapId, phase = 'tag') {
  if (mapId === 'fluesterwald') return 'wald';
  if (mapId === 'kristallhoehle') return 'hoehle';
  if (mapId.startsWith('arena')) return 'arena';
  if (mapId === 'bergwerk') return 'hoehle';
  if (mapId === 'kristallstadt' || mapId === 'voltburg' || mapId === 'felsheim' || mapId === 'windkamm' || mapId === 'route4') return 'abend';
  return phase === 'abend' || phase === 'nacht' ? 'abend' : 'wiese';      // Wiesen sehen abends und nachts wie der Abend aus
}

/** Plätze der beiden Monster: Mitte der Standflächen und Größe der Bilder. */
export function stageLayout(W, areaH, T) {
  if (W / areaH > 1.8) {                       // Querformat: flache Bühne, Monster nebeneinander, Anzeigen außen
    return {
      ex: W * 0.6, ey: areaH * 0.55, es: Math.min(areaH * 0.62, W * 0.3),
      px: W * 0.28, py: areaH * 0.86, ps: Math.min(areaH * 0.7, W * 0.34),
    };
  }
  return {
    ex: W * 0.69, ey: areaH * 0.47, es: Math.min(T * 5.1, areaH * 0.42, W * 0.5),
    px: W * 0.29, py: areaH * 0.86, ps: Math.min(T * 6.4, areaH * 0.54, W * 0.64),
  };
}

const lin = (ctx, y0, y1, stops) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
};

function blob(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.62, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.9, y + r * 0.1, r, r * 0.5, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.95, y + r * 0.12, r * 1.05, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Zufall ohne Zufall (immer dieselbe Folge), damit der Hintergrund jedes Mal gleich aussieht. */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hills(ctx, W, y, amp, color, seed, step = 40) {
  const r = seeded(seed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y + amp * 3);
  for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, y - r() * amp);
  ctx.lineTo(W, y + amp * 3);
  ctx.fill();
}

function groundTexture(ctx, W, top, H, light, dark, seed, count) {
  const r = seeded(seed);
  for (let i = 0; i < count; i++) {
    const y = top + (H - top) * Math.pow(r(), 0.8);
    const k = (y - top) / (H - top);
    ctx.fillStyle = r() < 0.5 ? light : dark;
    const w = 3 + k * 10;
    ctx.fillRect(r() * W, y, w, 1 + k * 2);
  }
}

// ---------- die Bühnen ----------

function paintWiese(ctx, W, H, T, warm = false) {
  ctx.fillStyle = lin(ctx, 0, H * 0.5, warm ? [[0, '#ff9a6a'], [0.55, '#ffd29a'], [1, '#fff0c8']] : [[0, '#5aa8e8'], [0.6, '#a6d8f4'], [1, '#e6f6ff']]);
  ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(W * 0.2, H * 0.12, 0, W * 0.2, H * 0.12, W * 0.5);
  sun.addColorStop(0, warm ? 'rgba(255,230,160,0.9)' : 'rgba(255,255,230,0.85)');
  sun.addColorStop(1, 'rgba(255,255,230,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, H * 0.6);
  [[0.15, 0.1, 1.3], [0.6, 0.16, 1], [0.85, 0.07, 0.8]].forEach(([x, y, s]) => blob(ctx, W * x, H * y, T * 1.3 * s, 'rgba(255,255,255,0.85)'));
  hills(ctx, W, H * 0.34, T * 0.5, warm ? '#9a7a8c' : '#8fc0a8', 3, T * 1.6);
  hills(ctx, W, H * 0.39, T * 0.6, warm ? '#6a8a60' : '#6fb070', 7, T * 1.2);
  ctx.fillStyle = lin(ctx, H * 0.4, H, [[0, '#7fd05a'], [0.5, '#5cb046'], [1, '#3f8a3a']]);
  ctx.fillRect(0, H * 0.42, W, H);
  groundTexture(ctx, W, H * 0.42, H, '#9be072', '#3f8a3a', 11, 260);
  const r = seeded(5);                                              // Blumen
  for (let i = 0; i < 34; i++) {
    const y = H * (0.5 + r() * 0.5);
    ctx.fillStyle = ['#fff', '#ffd23c', '#ff8aa8', '#c58be8'][i % 4];
    ctx.beginPath();
    ctx.arc(r() * W, y, 1.2 + (y / H) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWald(ctx, W, H, T) {
  ctx.fillStyle = lin(ctx, 0, H, [[0, '#10241f'], [0.5, '#1d4a36'], [1, '#0e2a1c']]);
  ctx.fillRect(0, 0, W, H);
  const r = seeded(21);
  for (let layer = 0; layer < 3; layer++) {                         // Baumreihen, hinten dunkel, vorne etwas heller
    const col = ['#0c2018', '#123024', '#1a4430'][layer];
    for (let i = 0; i < 9 + layer * 2; i++) {
      const x = (i / (8 + layer * 2)) * W + (r() - 0.5) * T * 1.2;
      const tw = T * (0.5 + layer * 0.25 + r() * 0.2);
      ctx.fillStyle = col;
      ctx.fillRect(x - tw / 2, H * (0.05 + layer * 0.06), tw, H * 0.5);
      ctx.beginPath();
      ctx.ellipse(x, H * (0.1 + layer * 0.06), tw * 2.1, T * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 4; i++) {                                     // Lichtstrahlen
    const x = W * (0.15 + i * 0.22);
    const g = ctx.createLinearGradient(x, 0, x + T * 2, H * 0.6);
    g.addColorStop(0, 'rgba(200,255,200,0.22)');
    g.addColorStop(1, 'rgba(200,255,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + T * 0.9, 0); ctx.lineTo(x + T * 3, H * 0.6); ctx.lineTo(x + T * 1.4, H * 0.6);
    ctx.fill();
  }
  ctx.fillStyle = lin(ctx, H * 0.44, H, [[0, '#2f6a3c'], [0.6, '#235330'], [1, '#143a22']]);
  ctx.fillRect(0, H * 0.46, W, H);
  groundTexture(ctx, W, H * 0.46, H, '#5aa05a', '#0e2a1c', 31, 280);
  const mist = ctx.createLinearGradient(0, H * 0.38, 0, H * 0.55);
  mist.addColorStop(0, 'rgba(190,230,210,0)');
  mist.addColorStop(0.5, 'rgba(190,230,210,0.22)');
  mist.addColorStop(1, 'rgba(190,230,210,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, H * 0.38, W, H * 0.17);
}

function paintHoehle(ctx, W, H, T) {
  ctx.fillStyle = lin(ctx, 0, H, [[0, '#0d0a1e'], [0.5, '#1c1740'], [1, '#12102a']]);
  ctx.fillRect(0, 0, W, H);
  const r = seeded(41);
  ctx.fillStyle = '#07050f';                                         // Stalaktiten
  for (let i = 0; i < 12; i++) {
    const x = (i / 11) * W + (r() - 0.5) * T;
    const h = T * (1.2 + r() * 2.2);
    ctx.beginPath();
    ctx.moveTo(x - T * 0.6, 0); ctx.lineTo(x + T * 0.6, 0); ctx.lineTo(x + (r() - 0.5) * T * 0.3, h);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {                                      // leuchtende Kristalle
    const x = r() * W;
    const y = H * (0.2 + r() * 0.3);
    const s = T * (0.5 + r() * 0.8);
    const col = ['#7ae0ff', '#b89cff', '#7affd0'][i % 3];
    const glow = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
    glow.addColorStop(0, col + '88');
    glow.addColorStop(1, col + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.4, y); ctx.lineTo(x, y + s * 0.5); ctx.lineTo(x - s * 0.4, y);
    ctx.fill();
  }
  ctx.fillStyle = lin(ctx, H * 0.46, H, [[0, '#3a3560'], [0.5, '#2a2650'], [1, '#17142e']]);
  ctx.fillRect(0, H * 0.48, W, H);
  groundTexture(ctx, W, H * 0.48, H, '#5a5490', '#0e0c20', 51, 240);
  const pool = ctx.createRadialGradient(W * 0.5, H * 0.7, 0, W * 0.5, H * 0.7, W * 0.7);
  pool.addColorStop(0, 'rgba(120,220,255,0.18)');
  pool.addColorStop(1, 'rgba(120,220,255,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(0, H * 0.45, W, H * 0.55);
}

function paintArena(ctx, W, H, T) {
  ctx.fillStyle = lin(ctx, 0, H * 0.5, [[0, '#1a1c34'], [1, '#3a3558']]);
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) {                                      // Banner
    const x = W * (0.12 + i * 0.25);
    ctx.fillStyle = ['#b83a3a', '#2f5fb8'][i % 2];
    ctx.beginPath();
    ctx.moveTo(x - T * 0.7, 0); ctx.lineTo(x + T * 0.7, 0); ctx.lineTo(x + T * 0.7, T * 2.6); ctx.lineTo(x, T * 2.1); ctx.lineTo(x - T * 0.7, T * 2.6);
    ctx.fill();
    ctx.fillStyle = '#f0c850';
    ctx.beginPath();
    ctx.arc(x, T * 0.9, T * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lin(ctx, H * 0.4, H, [[0, '#8e8aa8'], [1, '#4c4868']]);
  ctx.fillRect(0, H * 0.42, W, H);
  ctx.strokeStyle = 'rgba(20,18,40,0.35)';                          // Steinplatten in Perspektive
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + (i - 4) * T * 0.3, H * 0.42);
    ctx.lineTo(W / 2 + (i - 4) * T * 2.2, H);
    ctx.stroke();
  }
  for (let k = 1; k < 7; k++) {
    const y = H * 0.42 + (H * 0.58) * Math.pow(k / 7, 1.6);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(240,200,80,0.7)';                          // goldener Ring
  ctx.lineWidth = Math.max(3, T * 0.12);
  ctx.beginPath();
  ctx.ellipse(W / 2, H * 0.68, W * 0.46, H * 0.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (const x of [0.25, 0.75]) {                                    // Scheinwerfer
    const g = ctx.createRadialGradient(W * x, H * 0.62, 0, W * x, H * 0.62, W * 0.5);
    g.addColorStop(0, 'rgba(255,240,200,0.28)');
    g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

const PAINT = { wiese: (c, W, H, T) => paintWiese(c, W, H, T), abend: (c, W, H, T) => paintWiese(c, W, H, T, true), wald: paintWald, hoehle: paintHoehle, arena: paintArena };

/** Standfläche eines Monsters: Schatten, Rand und Oberfläche in der Farbe der Bühne. */
function platform(ctx, x, y, rx, ry, scene) {
  const tint = { wiese: ['#8fdc66', '#4f9a3c'], abend: ['#9ac070', '#58803c'], wald: ['#4c8c52', '#245030'], hoehle: ['#6a64a8', '#2a2650'], arena: ['#b8b4d0', '#625c84'] }[scene] ?? ['#8fdc66', '#4f9a3c'];
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y + ry * 0.35, rx * 1.04, ry * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = tint[1];
  ctx.beginPath();
  ctx.ellipse(x, y + ry * 0.22, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 0, x, y, rx);
  g.addColorStop(0, tint[0]);
  g.addColorStop(1, tint[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, rx * 0.97, ry * 0.94, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
}

/** Malt Bühne und Standflächen (aus dem Zwischenspeicher). */
export function drawScene(ctx, W, areaH, T, scene, time, layout) {
  const key = `${scene}|${W}|${areaH}|${Math.round(T)}`;
  let img = cache.get(key);
  if (!img) {
    img = document.createElement('canvas');
    img.width = Math.max(1, Math.round(W));
    img.height = Math.max(1, Math.round(areaH));
    const c = img.getContext('2d');
    (PAINT[scene] ?? PAINT.wiese)(c, img.width, img.height, T);
    platform(c, layout.ex, layout.ey, T * 2.9, T * 0.72, scene);
    platform(c, layout.px, layout.py, T * 3.5, T * 0.86, scene);
    cache.clear();                       // nur die aktuelle Größe behalten
    cache.set(key, img);
  }
  ctx.drawImage(img, 0, 0);

  // schwebende Kleinigkeiten
  const r = seeded(99);
  const color = { wiese: 'rgba(255,255,220,0.8)', abend: 'rgba(255,220,160,0.8)', wald: 'rgba(190,255,150,0.9)', hoehle: 'rgba(160,230,255,0.85)', arena: 'rgba(255,240,200,0.5)' }[scene] ?? 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 14; i++) {
    const x = (r() * W + Math.sin(time * 0.5 + i) * T * 0.8 + time * T * 0.15 * (i % 3)) % W;
    const y = areaH * (0.15 + r() * 0.7) + Math.cos(time * 0.7 + i * 2) * T * 0.4;
    const a = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.2 + i));
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
