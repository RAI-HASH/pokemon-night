// Kleine Lebewesen in der Außenwelt: Schmetterlinge am Tag, Glühwürmchen in der Nacht, Vögel am Himmel.
// Rein zur Zierde (keine Kollision). Die Plätze sind pro Karte fest berechnet, die Bewegung folgt der Uhr.

import { hash01 } from '../systems/zeit/zeit.js';

const FLOWER_TILES = new Set(['grass', 'flower', 'forestFloor']);

/** Plätze für Schmetterlinge und Glühwürmchen: Gras- und Blumenfelder, verteilt über die Karte. */
export function makeCritters(map, tileName) {
  const spots = [];
  for (let y = 1; y < map.rows.length - 1; y++) {
    for (let x = 1; x < map.rows[0].length - 1; x++) {
      if (FLOWER_TILES.has(tileName(map.rows[y][x]))) spots.push([x, y]);
    }
  }
  const n = Math.min(36, Math.floor(spots.length / 22));
  const list = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = spots[Math.floor(hash01(`${map.id}c`, i) * spots.length)];
    list.push({ x, y, seed: i, kind: hash01(`${map.id}k`, i) });
  }
  return list;
}

/** Zeichnet die Wesen. cam = Verschiebung in Pixeln, view = sichtbarer Bereich. */
export function drawCritters(ctx, critters, { time, T, camX, camY, W, H, phase, weather }) {
  if (weather === 'regen' || weather === 'schnee' || weather === 'sand' || weather === 'asche') return;
  const night = phase === 'nacht';
  for (const c of critters) {
    const wx = c.x + 0.5 + Math.sin(time * 0.7 + c.seed * 3.1) * 1.6 + Math.sin(time * 1.9 + c.seed) * 0.35;
    const wy = c.y + 0.5 + Math.cos(time * 0.6 + c.seed * 1.7) * 1.2 + Math.sin(time * 2.3 + c.seed * 2) * 0.3 - 0.4;
    const px = Math.round(wx * T - camX);
    const py = Math.round(wy * T - camY);
    if (px < -T || py < -T || px > W + T || py > H + T) continue;
    const u = Math.max(1, T / 16);
    if (night) {                                                  // Glühwürmchen: pulsierender gelber Punkt
      const a = 0.35 + 0.65 * Math.max(0, Math.sin(time * 2.2 + c.seed * 4));
      ctx.fillStyle = `rgba(255,240,120,${0.25 * a})`;
      ctx.fillRect(px - u * 2, py - u * 2, u * 5, u * 5);
      ctx.fillStyle = `rgba(255,250,170,${a})`;
      ctx.fillRect(px, py, Math.ceil(u * 1.5), Math.ceil(u * 1.5));
    } else {                                                      // Schmetterling: zwei Flügel, die schlagen
      const flap = Math.sin(time * 14 + c.seed * 5) > 0 ? 3 : 2;
      const col = c.kind < 0.33 ? '#ffd23a' : c.kind < 0.66 ? '#ff8ec8' : '#8ec8ff';
      ctx.fillStyle = col;
      ctx.fillRect(px - u * flap, py - u, u * flap, u * 2);
      ctx.fillRect(px + u, py - u, u * flap, u * 2);
      ctx.fillStyle = '#2b2f4a';
      ctx.fillRect(px, py - u, Math.ceil(u), u * 2);
    }
  }
}

/** Vögel: ab und zu zieht ein kleiner Schwarm über das Bild (nur am Tag bei klarem Himmel). */
export function drawBirds(ctx, { time, T, W, H, phase, weather }) {
  if (phase === 'nacht' || weather === 'regen' || weather === 'nebel' || weather === 'schnee') return;
  const period = 38;
  const t = (time % period) / period;                             // 0..1 pro Durchgang
  if (t > 0.3) return;                                            // nur im ersten Drittel sichtbar, dann Pause
  const k = t / 0.3;
  const baseY = H * (0.15 + 0.2 * hash01('vogel', Math.floor(time / period)));
  const u = Math.max(1, T / 16);
  for (let i = 0; i < 4; i++) {
    const x = -T + k * (W + T * 2) - i * T * 0.9;
    const y = baseY + Math.sin(k * 9 + i) * T * 0.25 + i * T * 0.35;
    const wing = Math.sin(time * 9 + i * 1.7) > 0 ? -1 : 1;
    ctx.fillStyle = 'rgba(30,30,50,0.75)';
    ctx.fillRect(Math.round(x), Math.round(y), u * 2, u);
    ctx.fillRect(Math.round(x - u * 2), Math.round(y + wing * u), u * 2, u);
    ctx.fillRect(Math.round(x + u * 2), Math.round(y + wing * u), u * 2, u);
  }
}
