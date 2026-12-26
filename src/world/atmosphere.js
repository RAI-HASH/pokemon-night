// Stimmung der Außenwelt: Tageszeit-Färbung und Wetter (Regen, Nebel, Schnee) als Überzug über dem Bild.
// Wird nach den Feldern und Figuren gezeichnet; die Werte kommen vom Spiel (world.env = { phase, weather }).

import { TINT, hash01 } from '../systems/zeit/zeit.js';

export function drawAtmosphere(ctx, W, H, T, time, env) {
  if (!env) return;
  const tint = TINT[env.phase];
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, W, H);
  }
  if (env.phase === 'nacht') {                       // sanfter Rand: die Nacht wirkt dichter
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,20,0)');
    g.addColorStop(1, 'rgba(0,0,20,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  if (env.weather === 'regen') drawRain(ctx, W, H, T, time);
  else if (env.weather === 'schnee') drawSnow(ctx, W, H, T, time);
  else if (env.weather === 'nebel') drawFog(ctx, W, H, T, time);
}

function drawRain(ctx, W, H, T, time) {
  ctx.fillStyle = 'rgba(40,60,110,0.16)';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(200,225,255,0.65)';
  ctx.lineWidth = Math.max(1, Math.round(T * 0.05));
  const n = 70;
  const len = T * 0.55;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const speed = 1.6 + hash01('r', i) * 0.8;
    const x = ((hash01('x', i) * (W + T * 4) + time * T * 3 * speed * 0.35) % (W + T * 4)) - T * 2;
    const y = ((hash01('y', i) * H + time * T * 9 * speed) % (H + len)) - len;
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.35, y + len);
  }
  ctx.stroke();
}

function drawSnow(ctx, W, H, T, time) {
  ctx.fillStyle = 'rgba(220,235,255,0.08)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const n = 60;
  for (let i = 0; i < n; i++) {
    const speed = 0.8 + hash01('s', i) * 0.6;
    const sway = Math.sin(time * 1.3 + i) * T * 0.3;
    const x = ((hash01('sx', i) * W + sway) % W + W) % W;
    const y = (hash01('sy', i) * H + time * T * 1.8 * speed) % H;
    const r = Math.max(1.5, T * (0.05 + hash01('sr', i) * 0.05));
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(r), Math.ceil(r));
  }
}

function drawFog(ctx, W, H, T, time) {
  ctx.fillStyle = 'rgba(225,232,240,0.30)';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {                      // ziehende Schwaden
    const x = ((hash01('fx', i) * (W + T * 8) + time * T * (0.3 + i * 0.07)) % (W + T * 8)) - T * 4;
    const y = hash01('fy', i) * H;
    const g = ctx.createRadialGradient(x, y, 0, x, y, T * 4.5);
    g.addColorStop(0, 'rgba(235,240,248,0.45)');
    g.addColorStop(1, 'rgba(235,240,248,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - T * 4.5, y - T * 4.5, T * 9, T * 9);
  }
}
