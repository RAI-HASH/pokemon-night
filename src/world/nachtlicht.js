// Wunderwald bei Nacht: leuchtende Pilze im Gras (tagsüber ganz normale kleine Pilze), Irrlichter und bunte Glühwürmchen.
// Eigener Entwurf. Die Pilze stehen fest in der Welt (aus der Feldnummer berechnet): draw.js malt sie am Tag,
// zeichneNachtlichter() lässt sie nachts über der Dunkelheit leuchten. game.js ruft das nach der Stimmung auf.

/** Steht auf diesem Grasfeld ein Pilzgrüppchen? Gibt Platz im Feld (Kunstpixel 0..16) und Farbe zurück, sonst null. */
export function pilzAuf(tx, ty) {
  const h = (Math.imul(tx, 73856093) ^ Math.imul(ty, 19349663)) >>> 0;
  if (h % 17 !== 0) return null;
  return { x: 4 + ((h >>> 6) % 7), y: 7 + ((h >>> 10) % 5), art: (h >>> 14) % 3, zwei: ((h >>> 17) & 1) === 1 };
}

/** Farben der Pilze: [Hut am Tag, Leuchten in der Nacht, heller Kern]. */
export const PILZ_FARBEN = [['#c8a070', '#5af0ff', '#e0ffff'], ['#b88aa0', '#d080ff', '#f4e0ff'], ['#a8b070', '#9aff6a', '#eaffd0']];

const mod = (a, n) => ((a % n) + n) % n;
const zuf = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Leuchtbild (einmal gemalt, dann nur kopiert: schnell auf dem iPhone). */
const glanz = {};
function glanzBild(farbe) {
  if (glanz[farbe]) return glanz[farbe];
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(64, 64) : Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, farbe);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return (glanz[farbe] = c);
}

/** Ein leuchtender Pilz: Stiel, runder Hut mit hellem Rand und Punkten (Fuß bei sx, sy). */
function pilz(ctx, sx, sy, u, licht, kern) {
  const R = (x, y, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(Math.round(sx + x * u), Math.round(sy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  R(-0.5, -2, 1.5, 2, '#d8f4ff');                                   // Stiel
  R(-2, -3, 5, 1, licht); R(-1, -4, 3, 1, licht);                    // Hut
  R(-2, -2.4, 5, 0.5, kern);                                         // heller Hutrand
  R(-1, -3.6, 1, 0.6, kern); R(1, -3, 0.8, 0.6, '#ffffff');           // Tupfen
}

/**
 * Über die dunkle Welt malen. nacht = 0..1 (wie dunkel), time = Sekunden.
 * world braucht kamera { camX, camY, T }, w, h, charAt.
 */
export function zeichneNachtlichter(ctx, W, H, world, nacht, time) {
  const k = world.kamera;
  if (!k || nacht <= 0.05) return;
  const { camX, camY, T } = k;
  const u = T / 16;
  ctx.save();
  // Leuchtende Pilze
  const x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(world.w - 1, Math.ceil((camX + W) / T) + 1);
  const y0 = Math.max(0, Math.floor(camY / T) - 1), y1 = Math.min(world.h - 1, Math.ceil((camY + H) / T) + 1);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (world.charAt(tx, ty) !== '.') continue;
      const p = pilzAuf(tx, ty);
      if (!p) continue;
      const [, licht, kern] = PILZ_FARBEN[p.art];
      const sx = tx * T - camX + p.x * u, sy = ty * T - camY + p.y * u;
      const puls = 0.75 + 0.25 * Math.sin(time * 2 + tx * 1.7 + ty);
      ctx.globalAlpha = 0.75 * nacht * puls;
      const r = T * 1.25;
      ctx.drawImage(glanzBild(licht), sx - r, sy - u - r, r * 2, r * 2);   // weicher Lichthof
      ctx.globalAlpha = nacht;
      pilz(ctx, sx, sy, u, licht, kern);
      if (p.zwei) pilz(ctx, sx + 4 * u, sy + 2 * u, u * 0.7, licht, kern);
      const sp = (time * 0.6 + tx * 0.37) % 1;                       // Sporen steigen auf
      ctx.globalAlpha = nacht * (1 - sp);
      ctx.fillStyle = kern;
      ctx.fillRect(Math.round(sx + Math.sin(time + tx) * 2 * u), Math.round(sy - u - sp * T * 0.8), Math.max(1, Math.round(u)), Math.max(1, Math.round(u)));
    }
  }
  // Bunte Glühwürmchen (bleiben in der Welt)
  const farben = ['#d8ff80', '#80fff0', '#ffb0f0', '#fff0a0'];
  const n = Math.round(22 * nacht);
  const s = Math.max(2, Math.round(u * 1.2));
  for (let i = 0; i < n; i++) {
    const x = mod(zuf(i, 5) * W * 2 - camX * 0.9 + Math.sin(time * 0.45 + i * 2) * T * 1.4, W);
    const y = mod(zuf(i, 6) * H * 2 - camY * 0.9 + Math.cos(time * 0.55 + i) * T * 1.1, H);
    const an = 0.5 + 0.5 * Math.sin(time * (1.5 + zuf(i, 7) * 2) + i * 3);
    if (an < 0.25) continue;
    const f = farben[i % farben.length];
    ctx.globalAlpha = 0.35 * an * nacht;
    ctx.drawImage(glanzBild(f), x - s * 3, y - s * 3, s * 6, s * 6);
    ctx.globalAlpha = an * nacht;
    ctx.fillStyle = f;
    ctx.fillRect(Math.round(x), Math.round(y), s, s);
  }
  // Irrlichter: schweben langsam, ziehen einen Schweif hinter sich her
  if (nacht > 0.6) {
    for (let i = 0; i < 3; i++) {
      for (let j = 6; j >= 0; j--) {
        const t = time - j * 0.09;
        const wx = (zuf(i, 9) * world.w + Math.sin(t * 0.21 + i) * 6 + Math.sin(t * 0.7 + i * 3) * 1.2) * T - camX;
        const wy = (zuf(i, 10) * world.h + Math.cos(t * 0.17 + i * 2) * 4 + Math.sin(t * 0.9) * 0.6) * T - camY;
        if (wx < -T * 2 || wy < -T * 2 || wx > W + T * 2 || wy > H + T * 2) break;
        const a = (1 - j / 7) * (nacht - 0.6) * 2.5;
        ctx.globalAlpha = a * 0.6;
        const r = T * (0.5 - j * 0.05);
        ctx.drawImage(glanzBild(i % 2 ? '#80c8ff' : '#b0ffe0'), wx - r, wy - r, r * 2, r * 2);
        if (j === 0) { ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(wx - u), Math.round(wy - u), Math.ceil(2 * u), Math.ceil(2 * u)); }
      }
    }
  }
  ctx.restore();
}
