// Gemeinsames Design für alle Oberflächen: Farben, Schrift und Bausteine (Rahmen, Plaketten, Balken).
// Alles Menü-Zeichnen soll von hier kommen, damit das ganze Spiel zusammenpasst.

export const FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';

// Düsterwald: gealtertes Pergament in dunklem Holzrahmen, Moosgrün und Bronze als Akzente.
export const C = {
  ink: '#1e1d16', inkSoft: '#4a4433', paper: '#f2e8cc', paperDark: '#d6c497', line: '#2a2418',
  gold: '#e0a83c', goldDark: '#9a6c18', red: '#c23a38', green: '#4a9a52', yellow: '#d8b030', blue: '#3f6e72',
  night: '#0c140e', night2: '#1e2e22', white: '#ffffff',
};

/** Pfad eines Rechtecks mit runden Ecken (r = Radius). */
export function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** Heller Pergament-Rahmen mit Schatten, doppelter Kante und feinem Verlauf (für Texte und Listen). */
export function panel(ctx, x, y, w, h, { r = 10, line = Math.max(2, Math.round(r * 0.28)), accent = null } = {}) {
  ctx.save();                                                // Schatten ohne shadowBlur (in Safari teuer): zwei versetzte, durchsichtige Flächen
  ctx.fillStyle = 'rgba(4,10,6,0.22)';
  rr(ctx, x - r * 0.15, y + r * 0.3, w + r * 0.3, h + r * 0.45, r * 1.1); ctx.fill();
  ctx.fillStyle = 'rgba(4,10,6,0.3)';
  rr(ctx, x, y + r * 0.45, w, h, r); ctx.fill();
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = C.line;
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f8f0d8');
  g.addColorStop(1, C.paperDark);
  rr(ctx, x + line, y + line, w - line * 2, h - line * 2, Math.max(2, r - line));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = accent ?? 'rgba(120,90,30,0.55)';      // feine Innenkante (Bronze)
  ctx.lineWidth = Math.max(1, line * 0.45);
  rr(ctx, x + line * 1.9, y + line * 1.9, w - line * 3.8, h - line * 3.8, Math.max(2, r - line * 2));
  ctx.stroke();
  ctx.textBaseline = 'top';
}

/** Dunkle Glas-Plakette (für Anzeigen im Kampf): Verlauf, heller Rand oben, Farbstreifen links. */
export function plate(ctx, x, y, w, h, { r = 10, stripe = C.blue } = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';                        // Schatten ohne shadowBlur
  rr(ctx, x, y + r * 0.35, w, h, r); ctx.fill();
  rr(ctx, x, y, w, h, r);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2a3c2e');
  g.addColorStop(1, C.night);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(x, y, Math.max(4, r * 0.55), h);
  const shine = ctx.createLinearGradient(0, y, 0, y + h * 0.5);
  shine.addColorStop(0, 'rgba(255,255,255,0.16)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(x, y, w, h * 0.5);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r);
  ctx.stroke();
  ctx.textBaseline = 'top';
}

/** Kleine runde Beschriftung ("Feuer", "Lv 12"). Gibt die Breite zurück. */
export function pill(ctx, x, y, text, { size = 12, bg = C.blue, fg = '#fff', pad = 0.55, align = 'left', maxW = 0 } = {}) {
  ctx.font = `bold ${size}px ${FONT}`;
  if (maxW) {                                                          // zu breit: Schrift kleiner, damit nichts abgeschnitten wird
    const voll = ctx.measureText(text).width + size * pad * 2;
    if (voll > maxW) { size = Math.max(8, Math.floor(size * maxW / voll)); ctx.font = `bold ${size}px ${FONT}`; }
  }
  const w = ctx.measureText(text).width + size * pad * 2;
  const h = size * 1.5;
  const px = align === 'right' ? x - w : x;
  rr(ctx, px, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, px + w / 2, y + h / 2 + size * 0.04);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  return w;
}

/** Text mit Schlagschatten für bessere Lesbarkeit auf Bildern. */
export function text(ctx, str, x, y, { size = 14, color = C.ink, weight = 'bold', align = 'left', shadow = null } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(str, x + size * 0.07, y + size * 0.09);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.textAlign = 'left';
}

/** Lebensbalken mit Rundung, Glanz und weichem Farbwechsel. frac 0..1. */
export function hpBar(ctx, x, y, w, h, frac, { track = 'rgba(0,0,0,0.55)' } = {}) {
  const f = Math.max(0, Math.min(1, frac));
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track;
  ctx.fill();
  if (f <= 0) return;
  const color = f > 0.5 ? ['#7be08a', '#2fa653'] : f > 0.2 ? ['#ffe27a', '#d9a617'] : ['#ff8a80', '#c62f2a'];
  ctx.save();
  rr(ctx, x + 1, y + 1, w - 2, h - 2, h / 2);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, color[0]);
  g.addColorStop(1, color[1]);
  ctx.fillStyle = g;
  ctx.fillRect(x + 1, y + 1, Math.max(h - 2, (w - 2) * f), h - 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 1, y + 2, (w - 2) * f, Math.max(1, (h - 2) * 0.28));
  ctx.restore();
}

/** Schmaler Balken (Erfahrung, PP) in einer Farbe. */
export function thinBar(ctx, x, y, w, h, frac, color, track = 'rgba(0,0,0,0.5)') {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track;
  ctx.fill();
  const f = Math.max(0, Math.min(1, frac));
  if (f <= 0) return;
  ctx.save();
  rr(ctx, x, y, w, h, h / 2);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(h, w * f), h);
  ctx.restore();
}

/** Kleiner Zeiger ▶ (zeigt auf die gewählte Zeile). (x, y) = linke Kante, Mitte der Zeile. */
export function cursor(ctx, x, midY, s, color = C.red) {
  ctx.save();
  const zeiger = (dy) => { ctx.beginPath(); ctx.moveTo(x, midY - s * 0.5 + dy); ctx.lineTo(x + s * 0.85, midY + dy); ctx.lineTo(x, midY + s * 0.5 + dy); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; zeiger(s * 0.08);      // Schatten ohne shadowBlur
  ctx.fillStyle = color; zeiger(0);
  ctx.restore();
}

/** Goldener Auswahlbalken hinter der gewählten Zeile. */
export function selectBar(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#ffeeb4');
  g.addColorStop(1, '#f6cf62');
  rr(ctx, x, y, w, h, h * 0.32);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = C.goldDark;
  ctx.lineWidth = 1.5;
  rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, h * 0.32);
  ctx.stroke();
}

/** Überschrift mit dünner Goldlinie darunter. Gibt die Höhe zurück, die sie braucht. */
export function heading(ctx, str, x, y, w, size) {
  ctx.font = `bold ${size}px ${FONT}`;                                 // zu lang: kleiner, damit sie ins Fenster passt
  const tw = ctx.measureText(str).width;
  if (tw > w) size = Math.floor(size * w / tw);
  text(ctx, str, x, y, { size, color: C.ink });
  const ly = y + size * 1.3;
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, C.goldDark);
  g.addColorStop(1, 'rgba(185,132,24,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, ly, w, Math.max(2, size * 0.08));
  return size * 1.6;
}
