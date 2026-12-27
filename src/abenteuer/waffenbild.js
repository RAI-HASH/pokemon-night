// Wie Waffen, Schläge, Zauber und Treffer aussehen (Abenteuer-Modus). Nur Zeichnen, keine Spiellogik.
// Werte der Waffen: data/abenteuer/waffen.js. Logik: src/abenteuer/abenteuer.js.

import { glow } from './stufenbild.js';
import { rangVon, rangFarben } from './stufen.js';

const DUNKEL = '#1d1a2e';
const GLUT = { feuer: 'rgba(255,120,40,0.45)', eis: 'rgba(150,220,255,0.45)', blitz: 'rgba(255,240,110,0.5)', stern: 'rgba(255,150,240,0.45)', wucht: 'rgba(240,210,80,0.35)' };
const ease = (k) => 1 - (1 - k) * (1 - k) * (1 - k);

/** Eine Klinge (oder der Donnerhammer) im Winkel a um (cx, cy). w = Waffe aus data/abenteuer/waffen.js. */
export function zeichneKlinge(ctx, cx, cy, T, a, w, len = T * 0.95) {
  const [klinge, glanz, griff, schmuck] = w?.farben ?? ['#dfe6f2', '#ffffff', '#8a5a2a', '#e8c040'];
  len += (w?.reich ?? 0) * T * 0.6;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  const d = Math.max(2, Math.round(T * 0.13));
  if (w?.form === 'hammer') {
    ctx.fillStyle = DUNKEL;
    ctx.fillRect(T * 0.1, -d / 2 - 1, len - T * 0.2, d + 2);
    ctx.fillStyle = griff;
    ctx.fillRect(T * 0.12, -d / 2, len - T * 0.24, d);
    const kx = len - T * 0.34, kb = T * 0.34, kh = T * 0.5;
    if (GLUT[w.element]) { ctx.fillStyle = GLUT[w.element]; ctx.fillRect(kx - 3, -kh / 2 - 3, kb + 6, kh + 6); }
    ctx.fillStyle = DUNKEL; ctx.fillRect(kx - 1, -kh / 2 - 1, kb + 2, kh + 2);
    ctx.fillStyle = klinge; ctx.fillRect(kx, -kh / 2, kb, kh);
    ctx.fillStyle = glanz; ctx.fillRect(kx, -kh / 2, kb, Math.max(1, kh * 0.18));
    ctx.fillStyle = schmuck; ctx.fillRect(kx + kb * 0.35, -kh * 0.18, kb * 0.3, kh * 0.36);
    ctx.restore();
    return;
  }
  if (GLUT[w?.element]) { ctx.fillStyle = GLUT[w.element]; ctx.fillRect(T * 0.25, -d * 1.3, len - T * 0.2, d * 2.6); }
  ctx.fillStyle = DUNKEL;
  ctx.fillRect(T * 0.15, -d / 2 - 1, len - T * 0.15 + 1, d + 2);              // Umriss
  ctx.fillStyle = klinge;
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, d);                         // Klinge
  ctx.fillStyle = glanz;
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, Math.max(1, d / 3));
  ctx.fillStyle = DUNKEL;
  ctx.fillRect(len - 1, -d / 2 + 1, 2, d - 2);                                // Spitze
  ctx.fillStyle = griff;
  ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);                               // Griff
  ctx.fillStyle = schmuck;
  ctx.fillRect(T * 0.27, -d * 1.2, T * 0.07, d * 2.4);                        // Parierstange
  ctx.restore();
}

/** Ein Kombo-Schlag: schwingt im Bogen um den Zielwinkel a. Schlag 2 schwingt zurück, Schlag 3 ist weiter und heller. */
export function zeichneHieb(ctx, cx, cy, T, a, k, w, s, bogen = 1.25) {
  const seite = s?.seite ?? 1;
  const dritter = s?.n === 3;
  const b = bogen * (dritter ? 1.2 : 1);
  const von = a - b * seite, bis = a + b * seite;
  const e = ease(Math.min(1, k * 1.3));
  const jetzt = von + (bis - von) * e;
  const stufe = s?.stufe ?? 1, rang = rangVon(stufe);
  const r = T * (1.15 + (dritter ? 0.2 : 0) + (w?.reich ?? 0) * 0.6 + (stufe - 1) * 0.018);
  const [f0, f1] = rangFarben(rang, [GLUT[w?.element] ? w.farben[0] : '#bfe8ff', w?.farben?.[1] ?? '#ffffff'], (s?.t ?? 0) + stufe);
  const sichel = (rAus, rIn, a0, a1, farbe, alpha) => {                     // Sichel: außen rund, innen hohl, läuft spitz aus
    if (Math.abs(a1 - a0) < 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = farbe;
    ctx.beginPath();
    const n = 10;
    for (let i = 0; i <= n; i++) { const w2 = a0 + ((a1 - a0) * i) / n; const x = cx + Math.cos(w2) * rAus, y = cy + Math.sin(w2) * rAus; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    for (let i = n; i >= 0; i--) { const f = i / n, w2 = a0 + (a1 - a0) * f, rr = rIn + (rAus - rIn) * (1 - f) * 0.85; ctx.lineTo(cx + Math.cos(w2) * rr, cy + Math.sin(w2) * rr); }
    ctx.closePath();
    ctx.fill();
  };
  const ab = von + (jetzt - von) * 0.15;
  if (rang >= 1) glow(ctx, cx + Math.cos(jetzt) * r * 0.8, cy + Math.sin(jetzt) * r * 0.8, T * (0.6 + rang * 0.25), f1, 0.6 * (1 - k));
  sichel(r * 1.06, r * 0.55, ab, jetzt, DUNKEL, 0.22 * (1 - k));
  sichel(r, r * 0.62, ab, jetzt, f0, (dritter ? 0.7 : 0.5) * (1 - k));       // Elementfarbe
  sichel(r * 0.96, r * 0.8, von + (jetzt - von) * 0.35, jetzt, rang >= 1 ? '#ffffff' : f1, 0.85 * (1 - k));   // heller Kern
  if (rang >= 3) sichel(r * 1.14, r * 1.02, von + (jetzt - von) * 0.5, jetzt, f1, 0.8 * (1 - k));   // goldener Rand
  ctx.globalAlpha = 1;
  for (const nach of [0.3, 0.15]) {                                         // Nachbilder der Klinge
    const wn = jetzt - (jetzt - von) * nach * 1.4;
    ctx.globalAlpha = nach * (1 - k);
    zeichneKlinge(ctx, cx, cy, T, wn, w, T * (dritter ? 1.08 : 0.95));
  }
  ctx.globalAlpha = 1;
  zeichneKlinge(ctx, cx, cy, T, jetzt, w, T * (dritter ? 1.08 : 0.95));
}

/** Wirbelattacke: eine ganze Drehung mit Leuchtring. */
export function zeichneWirbel(ctx, cx, cy, T, a0, k, w, reichweite = 1.55, s = null) {
  const runden = s?.dreifach ? 3 : s?.doppelt ? 2 : 1;
  const a = a0 + ease(k) * Math.PI * 2.1 * runden;
  const rang = rangVon(s?.stufe ?? 1);
  if (rang >= 1) {
    const [, f1] = rangFarben(rang, w?.farben ?? ['#bfe8ff', '#ffffff'], k * 3 + (s?.stufe ?? 0));
    glow(ctx, cx, cy, T * reichweite * 1.3, f1, 0.35 * (1 - k));
    ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = f1; ctx.lineWidth = Math.max(2, T * 0.07);
    ctx.beginPath(); ctx.arc(cx, cy, T * reichweite, a - 2.4, a); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.5 * (1 - k * 0.6);
  ctx.strokeStyle = w?.farben?.[1] ?? '#bfe8ff';
  ctx.lineWidth = Math.max(3, T * 0.22);
  ctx.beginPath();
  ctx.arc(cx, cy, T * reichweite * 0.8, Math.max(a0, a - Math.PI * 2), a);
  ctx.stroke();
  ctx.strokeStyle = w?.farben?.[0] ?? '#ffffff';
  ctx.lineWidth = Math.max(2, T * 0.08);
  ctx.beginPath();
  ctx.arc(cx, cy, T * reichweite * 0.92, Math.max(a0, a - Math.PI * 2), a);
  ctx.stroke();
  ctx.globalAlpha = 1;
  zeichneKlinge(ctx, cx, cy, T, a, w, T * 1.05);
}

/** Krieger hält A: Klinge zeigt nach vorn, glitzert, wenn die Wirbelattacke bereit ist. */
export function zeichneLaden(ctx, cx, cy, T, a, bereit, time, w, meister = false) {
  zeichneKlinge(ctx, cx, cy, T, a, w, T * 0.85);
  if (!bereit) return;
  const sx = cx + Math.cos(a) * T * 0.85, sy = cy + Math.sin(a) * T * 0.85;
  if (meister) {                                                            // Meister-Ladung: goldene Aura, Lichtstrahlen
    glow(ctx, cx, cy, T * (1.6 + 0.2 * Math.sin(time * 12)), '#ffe27a', 0.8);
    for (let i = 0; i < 6; i++) { const w2 = time * 2 + (i * Math.PI) / 3; ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff2b0'; ctx.lineWidth = Math.max(1, T * 0.05); ctx.beginPath(); ctx.moveTo(cx + Math.cos(w2) * T * 0.5, cy + Math.sin(w2) * T * 0.5); ctx.lineTo(cx + Math.cos(w2) * T * 1.3, cy + Math.sin(w2) * T * 1.3); ctx.stroke(); }
    ctx.globalAlpha = 1;
    stern(ctx, sx, sy, T * (0.3 + 0.1 * Math.sin(time * 30)), '#ffe27a', '#ffffff');
    return;
  }
  stern(ctx, sx, sy, T * (0.2 + 0.08 * Math.sin(time * 30)), '#ffffff', w?.farben?.[1] ?? '#bfe8ff');
}

function stern(ctx, x, y, r, aussen, innen) {
  ctx.fillStyle = aussen;
  ctx.fillRect(Math.round(x - r), Math.round(y - 1), Math.round(r * 2), 2);
  ctx.fillRect(Math.round(x - 1), Math.round(y - r), 2, Math.round(r * 2));
  ctx.fillStyle = innen;
  ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 4, 4);
}

/**
 * Magier: Stab in der Hand. a = Blick- oder Zielwinkel. o.wurf = 0..1 während des Zauberns (sonst < 0),
 * o.laden = { t, bereit } beim Aufladen des Felsbrockens, o.time = Zeit für Leuchten.
 */
export function zeichneStab(ctx, cx, cy, T, a, w, o = {}) {
  const [kugel, glanz, holz, stein] = w?.farben ?? ['#9a7cff', '#e8dcff', '#8a5a2a', '#b89aff'];
  const zaubert = o.wurf >= 0;
  const seite = Math.cos(a) >= 0 ? 1 : -1;
  const hx = cx + (zaubert ? Math.cos(a) * T * 0.42 : seite * T * 0.36);    // Hand: beim Zaubern weit nach vorn gestreckt
  const hy = cy + (zaubert ? Math.sin(a) * T * 0.3 : T * 0.08);
  const sa = zaubert ? a : -Math.PI / 2 + seite * 0.3;                       // Stab: sonst schräg nach oben
  const len = T * 0.95;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(sa);
  const d = Math.max(2, Math.round(T * 0.1));
  ctx.fillStyle = DUNKEL;
  ctx.fillRect(-T * 0.35, -d / 2 - 1, len + 1, d + 2);
  ctx.fillStyle = holz;
  ctx.fillRect(-T * 0.34, -d / 2, len - 1, d);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(-T * 0.34, -d / 2, len - 1, 1);
  ctx.fillStyle = stein;                                                    // Fassung
  ctx.fillRect(len - T * 0.42, -d, T * 0.08, d * 2);
  ctx.restore();
  const kx = hx + Math.cos(sa) * (len - T * 0.3), ky = hy + Math.sin(sa) * (len - T * 0.3);
  const puls = 0.5 + 0.5 * Math.sin((o.time ?? 0) * 6);
  const r = T * (0.13 + (w?.reich ?? 0) * 0.08);
  ctx.fillStyle = kugel;
  ctx.globalAlpha = 0.25 + 0.2 * puls + (zaubert ? 0.4 * (1 - o.wurf) : 0);
  ctx.beginPath(); ctx.arc(kx, ky, r * (2 + (zaubert ? 1.5 * (1 - o.wurf) : 0)), 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = DUNKEL;
  ctx.beginPath(); ctx.arc(kx, ky, r + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kugel;
  ctx.beginPath(); ctx.arc(kx, ky, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = glanz;
  ctx.fillRect(Math.round(kx - r * 0.5), Math.round(ky - r * 0.5), Math.max(1, Math.round(r * 0.5)), Math.max(1, Math.round(r * 0.5)));
  if (zaubert && !o.gross) {                                                // Kugel: Stabspitze blitzt auf, ab Rang 2 mit Sternkreuz
    const rg = o.rang ?? 0, f = 1 - o.wurf;
    glow(ctx, kx, ky, T * (0.5 + rg * 0.15), glanz, f);
    if (rg >= 2) {
      ctx.globalAlpha = f; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.05);
      const l = T * 0.35 * (0.6 + f * 0.4);
      ctx.beginPath(); ctx.moveTo(kx - l, ky); ctx.lineTo(kx + l, ky); ctx.moveTo(kx, ky - l); ctx.lineTo(kx, ky + l); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  if (zaubert && o.wurf < 0.6) runenKreis(ctx, hx + Math.cos(a) * T * 0.35, hy + Math.sin(a) * T * 0.35, T * (0.25 + o.wurf * 0.5), 1 - o.wurf / 0.6, glanz, (o.time ?? 0) * 8, o.gross);
  if (o.laden) {                                                            // Felsbrocken sammelt sich über der Hand
    const f = Math.min(1, o.laden.t / (o.ladeZeit ?? 0.65));
    glow(ctx, kx, ky, T * (0.4 + f * 0.6), o.laden.meister ? '#ffe27a' : kugel, 0.4 + f * 0.6);   // Licht am Stab wird stärker
    const fx = cx, fy = cy - T * (0.95 + 0.06 * Math.sin((o.time ?? 0) * 10));
    for (let i = 0; i < 4; i++) {                                           // Steinchen kreisen und ziehen sich zusammen
      const w2 = (o.time ?? 0) * 7 + (i * Math.PI) / 2;
      const rr = T * 0.6 * (1 - f) + T * 0.15;
      ctx.fillStyle = i % 2 ? '#8a7a62' : '#b8a888';
      ctx.fillRect(Math.round(fx + Math.cos(w2) * rr - 2), Math.round(fy + Math.sin(w2) * rr * 0.6 - 2), 4, 4);
    }
    felsBild(ctx, fx, fy, T * (0.12 + 0.2 * f), (o.time ?? 0) * 2, o.laden.bereit ? kugel : null);
    if (o.laden.bereit) stern(ctx, fx + T * 0.25, fy - T * 0.2, T * (0.16 + 0.06 * Math.sin((o.time ?? 0) * 30)), '#ffffff', glanz);
    if (o.laden.meister) {                                                  // Meister-Ladung: der Himmel glüht, ein Glutkern wächst
      glow(ctx, fx, fy, T * (1.5 + 0.3 * Math.sin((o.time ?? 0) * 10)), '#ff6a20', 0.9);
      glow(ctx, fx, fy, T * 0.8, '#ffe070', 0.9);
      stern(ctx, fx - T * 0.3, fy - T * 0.35, T * 0.28, '#ffe27a', '#ffffff');
    }
  }
}

/** Leuchtender Runenkreis beim Zaubern. */
function runenKreis(ctx, x, y, r, alpha, farbe, dreh, gross) {
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.strokeStyle = farbe;
  ctx.lineWidth = Math.max(2, r * 0.18);
  ctx.beginPath(); ctx.arc(x, y, r * (gross ? 1.4 : 1), 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = farbe;
  for (let i = 0; i < 6; i++) {
    const w = dreh + (i * Math.PI) / 3;
    ctx.fillRect(Math.round(x + Math.cos(w) * r * 1.25 - 2), Math.round(y + Math.sin(w) * r * 1.25 - 2), 4, 4);
  }
  ctx.globalAlpha = 1;
}

/** Felsbrocken (kantig, mit Licht oben). leuchten = Farbe, wenn er aufgeladen ist. */
function felsBild(ctx, x, y, r, dreh, leuchten) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dreh);
  if (leuchten) { ctx.fillStyle = leuchten; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  const ecken = [[-1, -0.6], [-0.3, -1], [0.6, -0.8], [1, -0.1], [0.7, 0.8], [-0.2, 1], [-0.9, 0.5]];
  const pfad = (s) => { ctx.beginPath(); ecken.forEach(([a, b], i) => (i ? ctx.lineTo(a * r * s, b * r * s) : ctx.moveTo(a * r * s, b * r * s))); ctx.closePath(); };
  ctx.fillStyle = DUNKEL; pfad(1.15); ctx.fill();
  ctx.fillStyle = '#8a7a62'; pfad(1); ctx.fill();
  ctx.fillStyle = '#b8a888'; ctx.fillRect(-r * 0.6, -r * 0.7, r * 0.9, r * 0.45);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-r * 0.2, r * 0.2, r * 0.8, r * 0.45);
  ctx.restore();
}

/** Arkankugel oder Felsbrocken (x, y in Feldern, Mitte). */
export function zeichneGeschoss(ctx, k, T, camX, camY, time) {
  const x = k.x * T - camX, y = k.y * T - camY;
  if (k.art === 'fels') {
    const zx = k.nachX * T - camX, zy = k.nachY * T - camY;                 // wo er landet
    ctx.strokeStyle = 'rgba(255,90,60,0.55)';
    ctx.lineWidth = 2;
    const rad = k.radius ?? 1.6;
    ctx.beginPath(); ctx.ellipse(zx, zy, T * rad * 0.8, T * rad * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(10,10,20,0.3)';
    const sch = T * (0.25 + 0.15 * (1 - k.hoch / 1.7));
    ctx.beginPath(); ctx.ellipse(x, y + T * 0.2, sch, sch * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    if (k.meteor) {                                                         // brennender Meteor mit Feuerschweif
      const mx = x, my = y - k.hoch * T;
      for (let i = 5; i >= 1; i--) glow(ctx, mx + i * T * 0.32, my - i * T * 0.75, T * (0.9 - i * 0.1), i % 2 ? '#ff4a10' : '#ffa030', 0.7 - i * 0.09);
      glow(ctx, mx, my, T * 1.1, (k.rang ?? 0) >= 3 ? '#ffe27a' : '#ff6a20', 0.95);
    }
    felsBild(ctx, x, y - k.hoch * T, T * (0.34 + (k.rang ?? 0) * 0.05), k.dreh ?? 0, k.meteor ? '#ff8a30' : k.farbe?.[0]);
    return;
  }
  const rang = k.rang ?? 0;
  const [f0, f1] = rangFarben(rang, k.farbe, time);
  const r = k.r * T * (1 + 0.12 * Math.sin(time * 40));
  if (k.spur && k.spur.length >= 4) {                                       // Kometenschweif
    const n = k.spur.length / 2;
    for (let i = 0; i < n - 1; i++) {
      const f = (i + 1) / n;
      glow(ctx, k.spur[i * 2] * T - camX, k.spur[i * 2 + 1] * T - camY, r * (1 + f * 1.4), i % 2 ? f0 : f1, 0.25 + f * 0.45);
    }
  }
  if (rang >= 1) glow(ctx, x, y, r * (3 + rang * 0.6), f1, 0.7);
  ctx.fillStyle = f0;
  ctx.globalAlpha = 0.3;
  ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = DUNKEL;
  ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f0;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f1;
  ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.45, 0, Math.PI * 2); ctx.fill();
  if (k.element === 'stern') stern(ctx, x, y, r * 1.4, '#ffffff', f1);
  if (rang >= 2) stern(ctx, x, y, r * (1.2 + 0.3 * Math.sin(time * 25)), '#ffffff', f1);   // funkelnder Kern
  const um = Math.floor((k.stufe ?? 1) / 4);                                // umkreisende Funken: mehr je Stufe (0 bis 5)
  for (let i = 0; i < um; i++) {
    const w = time * 9 + (i / um) * Math.PI * 2, d = r * 1.6;
    const g = Math.max(2, Math.round(T * 0.08));
    ctx.fillStyle = i % 2 ? '#ffffff' : f1;
    ctx.fillRect(Math.round(x + Math.cos(w) * d - g / 2), Math.round(y + Math.sin(w) * d * 0.8 - g / 2), g, g);
  }
}

/** Stoßwellen, Blitze und Schadenszahlen (über allem). */
export function zeichneTreffer(ctx, T, camX, camY, { ringe, blitze, zahlen }) {
  for (const r of ringe) {
    if (r.t < 0) continue;                                               // verzögerter Ring (Flammenring, Druckwelle)
    const k = r.t / r.dauer;
    ctx.globalAlpha = 1 - k;
    ctx.strokeStyle = r.farbe;
    ctx.lineWidth = Math.max(2, T * 0.14 * (1 - k));
    ctx.beginPath(); ctx.arc(r.x * T - camX, r.y * T - camY, Math.max(1, r.gross * T * Math.pow(k, 0.55)), 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const b of blitze) {
    const n = 5;
    for (const [farbe, breite] of [['#fff070', Math.max(3, T * 0.12)], ['#ffffff', Math.max(1, T * 0.05)]]) {
      ctx.strokeStyle = farbe;
      ctx.lineWidth = breite;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const f = i / n, zick = i && i < n ? (i % 2 ? 1 : -1) * T * 0.18 : 0;
        const x = (b.x1 + (b.x2 - b.x1) * f) * T - camX + zick, y = (b.y1 + (b.y2 - b.y1) * f) * T - camY - zick * 0.5;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const z of zahlen) {
    const pop = z.t < 0.12 ? 1 + (0.12 - z.t) * 7 : 1;
    const zahl = typeof z.n === 'number';
    const wucht = zahl ? 1 + Math.min(0.9, (z.n - 1) * 0.07) : 1;           // großer Schaden = große Zahl
    const size = Math.round(T * (z.stark ? 0.55 : 0.42) * pop * wucht * (z.meister ? 1.6 : z.krit ? 1.4 : 1));
    ctx.font = `bold ${size}px "Trebuchet MS", Arial, sans-serif`;
    const zitter = z.krit && z.t < 0.3 ? Math.sin(z.t * 120) * T * 0.04 : 0;
    const x = z.x * T - camX + (z.vx ?? 0) * z.t * T + zitter;             // fliegt im Bogen zur Seite
    const y = z.y * T - camY - (z.t * 1.6 - z.t * z.t * 1.1) * T;
    ctx.globalAlpha = z.t > 0.65 ? Math.max(0, (0.9 - z.t) / 0.25) : 1;
    const text = zahl && z.krit ? `${z.n}!` : String(z.n);
    const u = Math.max(2, Math.round(T * 0.06));
    ctx.fillStyle = z.krit || z.meister ? '#a8300a' : DUNKEL;
    for (const [ox, oy] of [[-u, 0], [u, 0], [0, -u], [0, u], [u, u]]) ctx.fillText(text, x + ox, y + oy);
    ctx.fillStyle = z.meister ? `hsl(${45 + Math.sin(z.t * 20) * 10},100%,${62 + z.t * 20}%)` : z.farbe;
    ctx.fillText(text, x, y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** Schild des Kriegers: Kuppel rundum, vorne der Schild selbst. treffer > 0: blitzt kurz auf. */
export function zeichneSchild(ctx, cx, cy, T, a, time, treffer = 0) {
  const r = T * 0.66;
  const puls = 0.5 + 0.5 * Math.sin(time * 6);
  ctx.save();
  ctx.globalAlpha = 0.22 + puls * 0.08 + treffer * 2;
  ctx.fillStyle = '#8ad0ff';
  ctx.beginPath(); ctx.ellipse(cx, cy - T * 0.12, r, r * 0.95, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = treffer > 0 ? '#ffffff' : '#bfe8ff';
  ctx.lineWidth = Math.max(2, T * 0.07);
  ctx.beginPath(); ctx.ellipse(cx, cy - T * 0.12, r, r * 0.95, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff';                                           // Schimmer, der um die Kuppel wandert
  ctx.lineWidth = Math.max(1, T * 0.05);
  for (let i = 0; i < 3; i++) {
    const w = time * 2.2 + (i * Math.PI * 2) / 3;
    ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.ellipse(cx, cy - T * 0.12, r * 0.92, r * 0.87, 0, w, w + 0.5); ctx.stroke();
  }
  ctx.restore();
  // der Schild vorn (Holz mit Eisenrand und Wappen)
  const sx = cx + Math.cos(a) * T * 0.34, sy = cy - T * 0.08 + Math.sin(a) * T * 0.22;
  const u = T / 16;
  const q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(sx + x * u), Math.round(sy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  q(-4, -5, 8, 9, '#1d1a2e'); q(-3, 4, 6, 1, '#1d1a2e'); q(-2, 5, 4, 1, '#1d1a2e');
  q(-3, -4, 6, 8, '#9aa4b4'); q(-2, -3, 4, 7, '#3a5aa8'); q(-2, 4, 4, 1, '#9aa4b4');
  q(-1, -2, 2, 4, '#f0c040'); q(-2, -1, 4, 1, '#f0c040'); q(-3, -4, 6, 1, '#d8e0ea');
}

/** Kleine Uhr über dem Kopf: füllt sich im Uhrzeigersinn (k = 0..1). */
export function zeichneUhr(ctx, x, y, T, k) {
  const r = Math.max(4, T * 0.17);
  ctx.fillStyle = 'rgba(20,18,34,0.75)';
  ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = k < 0.6 ? '#8ad0ff' : k < 0.85 ? '#ffd040' : '#ff5a40';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.04);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
}

/** Sprintschlag/Arkansprung: Nachbilder und Speed-Linien. */
export function zeichneSpur(ctx, s, T, camX, camY, farben) {
  const n = s.spur.length;
  ctx.save();
  if (s.art === 'blink') ctx.globalCompositeOperation = 'lighter';         // Arkansprung: Spur leuchtet
  const dick = s.art === 'blink' ? (s.st ?? 1) * 0.015 : 0;
  for (let i = 0; i < n - 1; i++) {
    const a = s.spur[i], b = s.spur[i + 1];
    ctx.globalAlpha = ((i + 1) / n) * 0.75;
    ctx.strokeStyle = i % 2 ? farben[1] : farben[0];
    ctx.lineWidth = Math.max(2, T * (0.12 + dick + 0.35 * (i / n)));
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x * T - camX, a.y * T - camY); ctx.lineTo(b.x * T - camX, b.y * T - camY); ctx.stroke();
  }
  const kopf = s.spur[n - 1];
  if (kopf) {
    const nx = -Math.sin(s.winkel), ny = Math.cos(s.winkel);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.05);
    for (const d of [-0.45, 0, 0.45]) {
      ctx.globalAlpha = 0.7;
      const x = kopf.x + nx * d, y = kopf.y + ny * d;
      ctx.beginPath(); ctx.moveTo(x * T - camX, y * T - camY); ctx.lineTo((x - Math.cos(s.winkel) * 1.4) * T - camX, (y - Math.sin(s.winkel) * 1.4) * T - camY); ctx.stroke();
    }
  }
  ctx.restore();
}

/** Ausgeknockt: drei Sternchen kreisen über dem Kopf. */
export function zeichneSterne(ctx, x, y, T, time) {
  for (let i = 0; i < 3; i++) {
    const a = time * 7 + (i * Math.PI * 2) / 3;
    const sx = x + Math.cos(a) * T * 0.32, sy = y + Math.sin(a) * T * 0.1;
    const u = Math.max(1, Math.round(T / 16));
    ctx.fillStyle = '#1d1a2e'; ctx.fillRect(sx - 2 * u, sy - u, 4 * u, 2 * u); ctx.fillRect(sx - u, sy - 2 * u, 2 * u, 4 * u);
    ctx.fillStyle = i === 1 ? '#ffffff' : '#ffe040'; ctx.fillRect(sx - 1.5 * u, sy - 0.5 * u, 3 * u, u); ctx.fillRect(sx - 0.5 * u, sy - 1.5 * u, u, 3 * u);
  }
}

/** Schwertwelle (Schwerthieb Stufe 3): leuchtende Sichel. */
export function zeichneWelle(ctx, k, T, camX, camY) {
  const x = k.x * T - camX, y = k.y * T - camY;
  const f = 1 - k.t / (k.dauer ?? 0.42);
  const g = k.gross ?? 1;
  const [f0, f1] = rangFarben(k.rang ?? 0, k.farbe, k.t * 4);
  if ((k.rang ?? 0) >= 1) glow(ctx, x, y, T * 0.9 * g, f1, 0.7 * f + 0.2);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [farbe, breite, rr] of [[f0, 0.3, 0.62], [f1, 0.16, 0.6], ['#ffffff', 0.06, 0.58]]) {
    ctx.globalAlpha = 0.9 * f + 0.1;
    ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(2, T * breite * g);
    ctx.beginPath(); ctx.arc(x - Math.cos(k.winkel) * T * 0.3 * g, y - Math.sin(k.winkel) * T * 0.3 * g, T * rr * g, k.winkel - 1.1, k.winkel + 1.1); ctx.stroke();
  }
  ctx.restore();
}
