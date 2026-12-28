// Bilder der Stufen-Effekte (Meilensteine 10, 15 und Meisterstufe 20) und Bildschirm-Blitz/Abdunkeln.
// Logik: src/abenteuer/stufen.js. Alles per Code gemalt; Leuchten als einmal vorgemaltes Verlaufsbild ('lighter'),
// kein shadowBlur (in Safari teuer).

const DUNKEL = '#1d1a2e';
const GLOW = new Map();
let glowNeu = 0, glowNeuT = -1e9;                                          // wie viele Leuchtbilder zuletzt neu gemalt wurden

/** Weiches Leuchtbild einer Farbe (64 px), einmal gemalt und wiederverwendet. */
function glowBild(farbe) {
  if (typeof document === 'undefined') return null;
  let c = GLOW.get(farbe);
  if (c) { if (GLOW.size > 80) { GLOW.delete(farbe); GLOW.set(farbe, c); } return c; }   // wird es eng: zuletzt benutzte Farbe nach hinten
  if (GLOW.size >= 96) {                                                   // voll (viele Waffen gewechselt): die am längsten unbenutzte Farbe fliegt raus
    const t = typeof performance !== 'undefined' ? performance.now() : 0;
    if (t - glowNeuT > 500) { glowNeuT = t; glowNeu = 0; }
    if (++glowNeu > 12) return null;                                       // höchstens 12 neue Leuchtbilder je halbe Sekunde: nie ein Dauer-Neumalen
    GLOW.delete(GLOW.keys().next().value);
  }
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const v = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  v.addColorStop(0, farbe);
  v.addColorStop(0.4, farbe);
  v.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = 0.55;
  g.fillStyle = v;
  g.fillRect(0, 0, 64, 64);
  GLOW.set(farbe, c);
  return c;
}

/** Leuchtfleck (Radius r in Bildpunkten), additiv. */
export function glow(ctx, x, y, r, farbe, alpha = 1) {
  if (!(r > 0) || !(alpha > 0)) return;                                    // auch NaN: nichts malen
  const op = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, alpha);
  const b = glowBild(farbe);
  if (b) ctx.drawImage(b, x - r, y - r, r * 2, r * 2);
  else { ctx.globalAlpha = Math.min(1, alpha) * 0.3; ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalCompositeOperation = op;
  ctx.globalAlpha = 1;
}

function linie(ctx, x1, y1, x2, y2, farbe, breite, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = farbe;
  ctx.lineWidth = Math.max(1, breite);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.globalAlpha = 1;
}

function sternForm(ctx, x, y, r, zacken, dreh, innen = 0.42) {
  ctx.beginPath();
  for (let i = 0; i < zacken * 2; i++) {
    const w = dreh + (i * Math.PI) / zacken, rr = i % 2 ? r * innen : r;
    if (i) ctx.lineTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr); else ctx.moveTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr);
  }
  ctx.closePath();
}

/** Großes Lichtschwert (Himmelsklinge, Geisterschwerter). a = Richtung der Spitze. */
function lichtschwert(ctx, x, y, len, breite, a, farbe, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.globalAlpha = alpha;
  const op = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = farbe;
  ctx.beginPath(); ctx.moveTo(len, 0); ctx.lineTo(len * 0.12, -breite * 0.75); ctx.lineTo(-len * 0.05, -breite * 0.6); ctx.lineTo(-len * 0.05, breite * 0.6); ctx.lineTo(len * 0.12, breite * 0.75); ctx.closePath(); ctx.fill();
  ctx.globalCompositeOperation = op;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(len * 0.96, 0); ctx.lineTo(len * 0.14, -breite * 0.3); ctx.lineTo(0, -breite * 0.22); ctx.lineTo(0, breite * 0.22); ctx.lineTo(len * 0.14, breite * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd040';                                               // Parierstange und Griff
  ctx.fillRect(-len * 0.06, -breite * 1.4, len * 0.05, breite * 2.8);
  ctx.fillStyle = '#8a5a20';
  ctx.fillRect(-len * 0.26, -breite * 0.25, len * 0.2, breite * 0.5);
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath(); ctx.arc(-len * 0.28, 0, breite * 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Zackige Bodenrisse um einen Einschlag. */
function bodenrisse(ctx, x, y, T, risse, k, farbe) {
  ctx.lineCap = 'round';
  for (const r of risse) {
    const l = r.l * T * Math.min(1, k * 3);
    const mx = x + Math.cos(r.w + r.k) * l * 0.5, my = y + Math.sin(r.w + r.k) * l * 0.5 * 0.6;
    const ex = x + Math.cos(r.w) * l, ey = y + Math.sin(r.w) * l * 0.6;
    for (const [f, b, al] of [[DUNKEL, 0.16, 0.8], [farbe, 0.09, 1 - k], ['#ffffff', 0.035, (1 - k) * 0.9]]) {
      ctx.globalAlpha = Math.max(0, al);
      ctx.strokeStyle = f; ctx.lineWidth = Math.max(1, T * b);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(mx, my); ctx.lineTo(ex, ey); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** Was in den Boden gehört (Glut, Krater, Riss am Absprung): unter den Figuren. */
export function zeichneBodenEffekt(ctx, e, T, camX, camY, time) {
  const x = e.x * T - camX, y = e.y * T - camY, k = Math.max(0, e.t) / e.dauer;
  if (e.art === 'brand') {                                                 // Brandfleck nach dem Einschlag
    ctx.globalAlpha = 0.35 * (1 - k);
    ctx.fillStyle = '#1a0c08';
    ctx.beginPath(); ctx.ellipse(x, y, e.r * T, e.r * T * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    if (k < 0.5) glow(ctx, x, y, e.r * T * 0.8, '#ff6a20', 0.5 - k);
    return;
  }
  if (e.art === 'glut') {
    const f = 1 - k;
    glow(ctx, x, y, T * 0.7, e.gold ? '#ffd040' : '#ff6a20', f);
    for (let i = 0; i < 3; i++) {
      const fx = x + (i - 1) * T * 0.22, h = T * (0.3 + 0.18 * Math.sin(time * 18 + i * 2 + e.x * 3)) * f;
      ctx.fillStyle = i === 1 ? (e.gold ? '#fff2b0' : '#ffd060') : (e.gold ? '#ffd040' : '#ff6a20');
      ctx.beginPath(); ctx.moveTo(fx - T * 0.1, y); ctx.lineTo(fx, y - h); ctx.lineTo(fx + T * 0.1, y); ctx.closePath(); ctx.fill();
    }
  } else if (e.art === 'krater') {
    const f = 1 - k, r = e.r * T;
    ctx.globalAlpha = 0.55 * Math.min(1, f * 2);
    ctx.fillStyle = '#1a0c08';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    glow(ctx, x, y, r * 1.3, '#ff5a10', f * (0.8 + 0.2 * Math.sin(time * 9)));
    ctx.strokeStyle = '#ffb040';
    ctx.lineWidth = Math.max(1, T * 0.06);
    ctx.globalAlpha = f;
    for (let i = 0; i < 6; i++) {
      const w = i * 1.05 + e.x;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(w) * r * 0.2, y + Math.sin(w) * r * 0.1); ctx.lineTo(x + Math.cos(w + 0.3) * r * 0.6, y + Math.sin(w + 0.3) * r * 0.33); ctx.lineTo(x + Math.cos(w) * r * 0.95, y + Math.sin(w) * r * 0.52); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (e.art === 'riss') {
    const z = Math.min(1, e.t / e.zuend);
    glow(ctx, x, y, T * (0.6 + z * 0.8), '#b040ff', 0.6 + 0.4 * Math.sin(time * 40));
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.05);
    ctx.beginPath(); ctx.moveTo(x - T * 0.5 * z, y - T * 0.1); ctx.lineTo(x - T * 0.15, y + T * 0.08); ctx.lineTo(x + T * 0.1, y - T * 0.1); ctx.lineTo(x + T * 0.5 * z, y + T * 0.06); ctx.stroke();
  } else if (e.art === 'himmel' && e.knall) {
    bodenrisse(ctx, x, y, T, e.risse, (e.t - e.fall) / (e.dauer - e.fall), '#ffe27a');
  } else if (e.art === 'weltenbrecher' && e.knall) {
    bodenrisse(ctx, x, y, T, e.risse, (e.t - e.fall) / (e.dauer - e.fall), '#ff8a30');
  }
}

export const BODEN_EFFEKTE = new Set(['brand', 'glut', 'krater', 'riss']);

/** Leuchtende Effekte über allem (nach dem Abdunkeln, damit sie strahlen). */
export function zeichneEffekt(ctx, e, T, camX, camY, time) {
  if (e.t < 0) return;
  const x = e.x * T - camX, y = e.y * T - camY, k = e.t / e.dauer;
  switch (e.art) {
    case 'kern': {                                                         // Kern-Blitz: 0,08 s weiß, dann farbig
      if (e.t < 0.08) glow(ctx, x, y, e.r * T * 1.1, '#ffffff', 1);
      glow(ctx, x, y, e.r * T * (0.9 + k * 0.5), e.farbe, (1 - k) * 0.9);
      break;
    }
    case 'nachbild': {                                                     // leuchtende Silhouette (Absprung und Landung)
      const f = 1 - k, op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55 * f; ctx.fillStyle = e.farbe;
      const s = T * (1 + k * 0.25);
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.08, s * 0.28, s * 0.36, 0, 0, Math.PI * 2); ctx.fill();   // Körper mit Robe
      ctx.beginPath(); ctx.arc(x, y - s * 0.38, s * 0.2, 0, Math.PI * 2); ctx.fill();                       // Kopf
      ctx.beginPath(); ctx.moveTo(x - s * 0.26, y - s * 0.5); ctx.lineTo(x, y - s * 0.95); ctx.lineTo(x + s * 0.26, y - s * 0.5); ctx.fill();   // Hut
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
      glow(ctx, x, y, T * 0.9, e.farbe, f * 0.6);
      break;
    }
    case 'saeule': {
      const f = 1 - k, b = e.breite * T * (0.4 + 0.6 * f) * (e.t < 0.08 ? e.t / 0.08 : 1);
      const op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45 * f; ctx.fillStyle = e.farbe; ctx.fillRect(x - b, y - T * 14, b * 2, T * 14);
      ctx.globalAlpha = 0.9 * f; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - b * 0.35, y - T * 14, b * 0.7, T * 14);
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = 1;
      glow(ctx, x, y, b * 3, e.farbe, f);
      break;
    }
    case 'strahl': {
      const f = 1 - k, l = e.l * T * Math.min(1, e.t / 0.08);
      const ex = x + Math.cos(e.w) * l, ey = y + Math.sin(e.w) * l;
      linie(ctx, x, y, ex, ey, e.farbe, T * 0.22 * f, 0.6 * f);
      linie(ctx, x, y, ex, ey, '#ffffff', T * 0.07 * f, f);
      glow(ctx, ex, ey, T * 0.6, e.farbe, f);
      break;
    }
    case 'himmel': {
      if (!e.knall) {                                                      // das Schwert stürzt vom Himmel
        const f = Math.min(1, e.t / e.fall), fall = f * f;
        const sy = y - (1 - fall) * T * 8;
        glow(ctx, x, sy - T * 1.4, T * 2.4, '#ffe27a', 0.5 + f * 0.5);
        lichtschwert(ctx, x, sy - T * 3.1, T * 3.2, T * 0.42, Math.PI / 2, '#ffe27a', 0.95);
        for (let i = 0; i < 4; i++) linie(ctx, x + (i - 1.5) * T * 0.35, sy - T * (4 + i), x + (i - 1.5) * T * 0.35, sy - T * (7.5 + i), '#fff6c0', T * 0.05, 0.5);
        ctx.strokeStyle = '#ffe27a'; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 30); ctx.lineWidth = Math.max(2, T * 0.08);
        ctx.beginPath(); ctx.ellipse(x, y, T * e.r * f, T * e.r * 0.55 * f, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      } else {                                                             // steckt im Boden und verglüht
        const f = 1 - (e.t - e.fall) / (e.dauer - e.fall);
        lichtschwert(ctx, x, y - T * 2.2, T * 3.2 * 0.75, T * 0.42, Math.PI / 2, '#ffe27a', f);
        glow(ctx, x, y, T * 3 * f, '#fff2b0', f);
      }
      break;
    }
    case 'feuerwelle': {
      const r = (e.r0 + (e.r1 - e.r0) * k) * T, f = 1 - k;
      const op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      for (const [farbe, b, al] of [['#ff4a10', 0.5, 0.45], ['#ffa030', 0.28, 0.7], ['#fff0b0', 0.1, 0.9]]) {
        ctx.globalAlpha = al * f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(2, T * b);
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = 1;
      for (let i = 0; i < 14; i++) {                                       // Flammenzungen auf dem Ring
        const w = (i / 14) * Math.PI * 2 + time * 2, fx = x + Math.cos(w) * r, fy = y + Math.sin(w) * r * 0.8, h = T * (0.35 + 0.2 * Math.sin(time * 20 + i)) * f;
        ctx.fillStyle = i % 2 ? '#ffd060' : '#ff6a20';
        ctx.beginPath(); ctx.moveTo(fx - T * 0.12, fy); ctx.lineTo(fx, fy - h); ctx.lineTo(fx + T * 0.12, fy); ctx.closePath(); ctx.fill();
      }
      break;
    }
    case 'klingensturm': {
      const R = Math.min(1, e.t / 0.25) * e.r * T, f = e.t > e.dauer - 0.2 ? (e.dauer - e.t) / 0.2 : 1;
      ctx.globalAlpha = 0.35 * f; ctx.strokeStyle = '#c8f0ff'; ctx.lineWidth = Math.max(2, T * 0.1);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y, R * (0.7 + i * 0.18), R * (0.56 + i * 0.14), 0, e.dreh * (1 + i * 0.2), e.dreh * (1 + i * 0.2) + 2.2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      glow(ctx, x, y, R * 1.2, '#80d0ff', 0.35 * f);
      for (let i = 0; i < e.n; i++) {
        const w = e.dreh + (i / e.n) * Math.PI * 2;
        const sx = x + Math.cos(w) * R, sy = y + Math.sin(w) * R * 0.8 - T * 0.4;
        glow(ctx, sx, sy, T * 0.9, '#a8e0ff', 0.7 * f);
        lichtschwert(ctx, sx, sy, T * 1.3, T * 0.22, w + Math.PI / 2, i % 2 ? '#c8f0ff' : '#ffe27a', 0.9 * f);
      }
      break;
    }
    case 'echo': {
      const f = 1 - k;
      for (let i = 0; i < e.spur.length; i += 2) {                         // Spiegelbilder entlang der Sprintbahn
        const q = e.spur[i], qx = q.x * T - camX, qy = q.y * T - camY;
        glow(ctx, qx, qy, T * 0.7, '#a8d8ff', 0.6 * f);
        ctx.globalAlpha = 0.5 * f; ctx.fillStyle = '#e0f4ff';
        ctx.fillRect(qx - T * 0.18, qy - T * 0.55, T * 0.36, T * 0.75);
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'sternherz': {
      const r = e.r * T, puls = 1 + 0.1 * Math.sin(time * 30);
      const h = Math.floor(time * 200) % 360;
      glow(ctx, x, y, r * 4 * puls, '#ffe27a', 0.9);
      glow(ctx, x, y, r * 2.6, '#80c8ff', 0.7);
      ctx.fillStyle = `hsl(${h},100%,75%)`;
      sternForm(ctx, x, y, r * 1.9 * puls, 8, time * 3, 0.3); ctx.fill();
      ctx.fillStyle = '#fff6d0';
      sternForm(ctx, x, y, r * 1.3, 5, -time * 5, 0.45); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = Math.max(1, T * 0.05);
      for (let i = 0; i < 4; i++) { const rr = T * (2.8 - ((time * 3 + i * 0.7) % 2.8)); ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke(); }   // Sog-Ringe
      ctx.globalAlpha = 1;
      break;
    }
    case 'splitter': {
      const f = Math.min(1, k / 0.7);
      for (let i = 0; i < 7; i++) {
        const w = e.w0 + (i / 7) * Math.PI * 2;
        const sx = x + Math.cos(w) * e.r * T * f, sy = y + Math.sin(w) * e.r * T * 0.8 * f - Math.sin(f * Math.PI) * T * 0.8;
        glow(ctx, sx, sy, T * 0.5, '#ff8a30', 1 - k * 0.5);
        ctx.fillStyle = '#ffe070'; ctx.fillRect(sx - T * 0.08, sy - T * 0.08, T * 0.16, T * 0.16);
      }
      break;
    }
    case 'weltenbrecher': {
      if (e.knall) { glow(ctx, x, y, T * 4 * (1 - k), '#ff8a30', 1 - k); break; }
      const f = Math.min(1, e.t / e.fall), fall = f * f;
      const mx = x + (1 - fall) * T * 5, my = y - (1 - fall) * T * 10, r = T * 1.8;
      for (let i = 8; i >= 1; i--) {                                       // Feuerschweif
        const tx = mx + i * T * 0.55, ty = my - i * T * 1.1;
        glow(ctx, tx, ty, r * (1.6 - i * 0.14), i % 2 ? '#ff4a10' : '#ffa030', 0.8 - i * 0.07);
      }
      glow(ctx, mx, my, r * 2.6, '#ff6a20', 1);
      ctx.fillStyle = '#2a1a14';
      sternForm(ctx, mx, my, r, 7, f * 4, 0.82); ctx.fill();
      ctx.fillStyle = '#ff8a30';
      sternForm(ctx, mx - r * 0.15, my + r * 0.1, r * 0.7, 6, f * 4 + 0.4, 0.75); ctx.fill();
      ctx.fillStyle = '#ffe070';
      ctx.beginPath(); ctx.arc(mx - r * 0.2, my + r * 0.25, r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff3a1a'; ctx.globalAlpha = 0.4 + 0.5 * f; ctx.lineWidth = Math.max(2, T * 0.1);   // wo er einschlägt
      ctx.beginPath(); ctx.ellipse(x, y, e.r * T, e.r * T * 0.55, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }
    case 'weltriss': {
      const x0 = e.x0 * T - camX, y0 = e.y0 * T - camY, x1 = e.x1 * T - camX, y1 = e.y1 * T - camY;
      const auf = Math.min(1, e.t / 0.3), f = 1 - k;
      const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
      const punkte = e.zack.map((z, i) => { const s = i / (e.zack.length - 1); return [x0 + (x1 - x0) * s + (nx / nl) * z.k * T * 0.9 * auf, y0 + (y1 - y0) * s + (ny / nl) * z.k * T * 0.9 * auf]; });
      ctx.lineJoin = 'round';                                              // im Riss: schwarzes All mit Sternen
      ctx.globalAlpha = 0.92 * f; ctx.strokeStyle = '#05010f'; ctx.lineWidth = Math.max(2, T * 1.2 * auf);
      ctx.beginPath(); punkte.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const s = ((i * 7) % 12) / 12, j = Math.floor(s * (punkte.length - 1)), [ax, ay] = punkte[j], [bx, by] = punkte[Math.min(punkte.length - 1, j + 1)];
        const u = s * (punkte.length - 1) - j, sx = ax + (bx - ax) * u + Math.sin(i * 3.1) * T * 0.3 * auf, sy = ay + (by - ay) * u + Math.cos(i * 2.3) * T * 0.3 * auf;
        const fun = 0.5 + 0.5 * Math.sin(time * 9 + i * 1.7);
        ctx.globalAlpha = f * fun; ctx.fillStyle = i % 3 ? '#ffffff' : '#ffe27a';
        const g = Math.max(1, Math.round(T * (0.05 + 0.04 * fun)));
        ctx.fillRect(Math.round(sx - g / 2), Math.round(sy - g / 2), g, g);
      }
      ctx.globalAlpha = 1;
      const op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'round';
      for (const [farbe, b, al] of [['#6a20c0', 0.9, 0.55], ['#b040ff', 0.45, 0.8], ['#ffffff', 0.13, 1]]) {
        ctx.globalAlpha = al * f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b * auf);
        ctx.beginPath(); punkte.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke();
      }
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = 1;
      break;
    }
    default: {                                                             // Meisterkünste der Waffen (waffenkunstbild.js)
      const bild = EFFEKT_BILDER[e.art];
      if (!bild) break;
      ctx.save();
      try { bild(ctx, e, T, camX, camY, time); }
      catch (err) {                                                        // ein kaputtes Bild darf nie das ganze Spiel anhalten
        e.weg = true;                                                      // Effekt verschwindet, der Rest läuft weiter
        if (typeof document === 'undefined') throw err;                    // in den Tests (Node) soll der Fehler auffallen
        if (!BILD_FEHLER.has(e.art)) { BILD_FEHLER.add(e.art); console.error(`Effektbild ${e.art}:`, err); }
      } finally { ctx.restore(); }
    }
  }
}
const BILD_FEHLER = new Set();

/** Weitere Effekt-Bilder, die andere Dateien eintragen (art → Zeichenfunktion). */
export const EFFEKT_BILDER = {};

/** Abdunkeln (Meister-Angriff baut sich auf) über der Welt, unter den Effekten. */
let vignette = null;
/** Vorgemalter Lichtkegel: innen durchsichtig, außen tiefes Violett-Schwarz. */
function vignettenBild() {
  if (vignette || typeof document === 'undefined') return vignette;
  vignette = document.createElement('canvas');
  vignette.width = vignette.height = 256;
  const g = vignette.getContext('2d');
  const v = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  v.addColorStop(0, 'rgba(10,4,24,0)');
  v.addColorStop(0.35, 'rgba(10,4,24,0)');
  v.addColorStop(1, 'rgba(10,4,24,1)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 256);
  return vignette;
}

/** Meister-Moment: Welt wird kurz grau, dunkel mit Lichtkegel auf dem Zauber, Sterne erscheinen, der Himmel reißt auf. */
export function zeichneAbdunkeln(ctx, a) {
  const m = ctx.getTransform();
  const kam = a._kam;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const W = ctx.canvas.width, H = ctx.canvas.height;
  if (a.grau > 0.01) {                                                     // Zeitstillstand: alles grau, Zauber werden danach farbig gemalt
    ctx.globalCompositeOperation = 'saturation';
    ctx.globalAlpha = Math.min(1, a.grau);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (a.dunkel > 0.01) {
    const n = Math.min(0.78, a.dunkel);
    const vb = vignettenBild();
    if (vb && a.dunkelOrt && kam) {                                        // Lichtkegel um den Zauber
      const sx = (a.dunkelOrt[0] * kam.T - kam.camX) * m.a + m.e, sy = (a.dunkelOrt[1] * kam.T - kam.camY) * m.d + m.f;
      const r = Math.max(W, H) * 0.42;
      ctx.globalAlpha = n;
      ctx.drawImage(vb, sx - r, sy - r, r * 2, r * 2);
      ctx.fillStyle = '#0a0418';                                           // außerhalb des Bildes: ganz dunkel
      ctx.fillRect(0, 0, W, Math.max(0, sy - r)); ctx.fillRect(0, sy + r, W, H);
      ctx.fillRect(0, Math.max(0, sy - r), Math.max(0, sx - r), r * 2); ctx.fillRect(sx + r, Math.max(0, sy - r), W, r * 2);
      ctx.globalAlpha = n * 0.35;                                          // etwas Dunkel auch innen
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.globalAlpha = n;
      ctx.fillStyle = '#0a0418';
      ctx.fillRect(0, 0, W, H);
    }
  }
  if (a.sterneT > 0) {                                                     // Sternenhimmel
    const f = Math.min(1, a.sterneT * 2), g = Math.max(1, Math.round(W / 300));
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 0.618034) % 1) * W, sy = ((i * 2.71828 + 0.13) % 1) * H * 0.75;   // gleichmäßig verteilt, immer an derselben Stelle
      const fun = 0.4 + 0.6 * Math.abs(Math.sin((a.time ?? 0) * 3 + i * 1.3));
      ctx.globalAlpha = f * fun;
      ctx.fillStyle = i % 5 ? '#ffffff' : '#ffe27a';
      const gg = i % 7 ? g : g * 2;
      ctx.fillRect(Math.round(sx), Math.round(sy), gg, gg);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (a.himmelRiss > 0 && kam && a.himmelOrt) {                            // Weltenbrecher: oben reißt der Himmel rot auf
    const f = 1 - a.himmelRiss / 1.05, sx = ((a.himmelOrt[0] + 5) * kam.T - kam.camX) * m.a + m.e;
    const b = kam.T * 6 * m.a, h = kam.T * 0.4 * m.a * (0.3 + f * 1.7);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.7; ctx.fillStyle = '#ff3a1a';
    ctx.beginPath(); ctx.ellipse(sx, h * 1.2, b * (0.4 + f * 0.6), h * 1.6, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(sx, h * 1.2, b * (0.25 + f * 0.45), h * 0.45, 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  const kh = a.kunstHimmel;
  if (kh) {                                                                // Meisterkunst: der Himmel glüht in der Farbe der Waffe
    const f = Math.min(1, kh.t / 0.25) * Math.min(1, (kh.dauer - kh.t) / 0.4);
    const v = ctx.createLinearGradient(0, 0, 0, H * 0.42);                 // nur oben am Himmel: ein Schleier bis zur Mitte machte den Zauber milchig
    v.addColorStop(0, kh.farbe || '#ffe27a'); v.addColorStop(1, 'rgba(0,0,0,0)');   // ohne Farbe würde addColorStop einen Fehler werfen
    ctx.globalAlpha = 0.42 * Math.max(0, f);
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H * 0.42);
  }
  if (a.blitzlicht > 0.01 && a.ueberDemLicht?.()) {                        // Meister-Moment: der Blitz liegt hinter dem Zauber (Einschlagsbild), oben nur ein Hauch
    ctx.globalAlpha = blitzStaerke(a);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/** Wie hell der Bildblitz gerade ist (klingt steil ab: kein langer Schleier). */
function blitzStaerke(a) { return Math.min(0.8, a.blitzlicht * (0.5 + 0.5 * Math.min(1, a.blitzlicht))); }

/** Schriftzug mit dem Namen des Meister-Angriffs (Pixelschrift, gold mit dunklem Rand). */
export function zeichneBanner(ctx, a, W, H, T) {
  const b = a.banner;
  if (!b || !b.text) return;
  const rein = Math.min(1, b.t / 0.12), raus = b.t > 0.9 ? Math.max(0, 1 - (b.t - 0.9) / 0.2) : 1;
  const gr = T * 0.9 * (1.8 - 0.8 * rein);
  ctx.save();
  ctx.globalAlpha = raus;
  ctx.font = `bold ${Math.round(gr)}px monospace`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const y = H * 0.3;
  ctx.lineWidth = Math.max(3, gr * 0.18); ctx.strokeStyle = '#a8300a'; ctx.lineJoin = 'round';
  ctx.strokeText(b.text, W / 2, y);
  ctx.fillStyle = '#ffe27a';
  ctx.fillText(b.text, W / 2, y);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(W / 2 - ctx.measureText(b.text).width / 2, y - gr * 0.08, ctx.measureText(b.text).width * rein, Math.max(1, gr * 0.06));   // Glanzstreifen
  ctx.restore();
}

/** Weißer Bildblitz beim Einschlag (ganz oben). */
export function zeichneBlitzlicht(ctx, a) {
  if (!(a.blitzlicht > 0.01)) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = blitzStaerke(a) * (a.ueberDemLicht?.() ? 0.3 : 1);   // Meister-Moment: der volle Blitz liegt schon hinter dem Zauber (zeichneAbdunkeln)
  ctx.fillStyle = '#ffffff';                                                // reines Weiß (warmes Weiß wirkte beige)
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
