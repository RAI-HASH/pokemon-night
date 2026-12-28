// Wie jede Waffe aussieht (Klingenform, Stabkopf, Arkankugel, Spur-Teilchen) und wie ihre Meisterkunst aussieht.
// Daten: data/abenteuer/waffenkunst.js. Wirkung: src/abenteuer/waffenkunst.js. Alles per Code gemalt, kein shadowBlur.

import { glow, EFFEKT_BILDER } from './stufenbild.js';
import { strahlLinien, phoenixBahn, laserRichtung, odemZiel } from './waffenkunst.js';

const DUNKEL = '#1d1a2e';
const PRISMA = ['#ff6a8a', '#ffd040', '#7aff9a', '#7ae0ff', '#b080ff'];   // Regenbogen des Kristallstabs
const jetzt = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);

function poly(ctx, punkte, farbe) {
  ctx.fillStyle = farbe;
  ctx.beginPath();
  punkte.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}
/** Umriss-Polygon: erst dunkel und etwas größer, dann die Farbe. */
function polyRand(ctx, punkte, farbe, rand = 1.5) {
  ctx.strokeStyle = DUNKEL; ctx.lineWidth = rand * 2; ctx.lineJoin = 'round';
  ctx.beginPath(); punkte.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = farbe; ctx.fill();                                      // derselbe Pfad: nicht ein zweites Mal bauen (iPhone)
}
function sternPfad(ctx, x, y, r, zacken, dreh, innen = 0.45) {
  ctx.beginPath();
  for (let i = 0; i < zacken * 2; i++) { const w = dreh + (i * Math.PI) / zacken, rr = i % 2 ? r * innen : r; if (i) ctx.lineTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr); else ctx.moveTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr); }
  ctx.closePath();
}
/** Leuchten, das die aktuelle Durchsichtigkeit (Nachbilder) beachtet und sie danach wiederherstellt. */
function glowA(ctx, x, y, r, farbe, alpha) { const al = ctx.globalAlpha; glow(ctx, x, y, r, farbe, alpha * al); ctx.globalAlpha = al; }
function kreis(ctx, x, y, r, farbe) { if (r <= 0) return; ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

// =====================================================================
// Klingen (im gedrehten Koordinatensystem: x entlang der Klinge, 0 = Hand)
// =====================================================================

/** Malt die Klinge in ihrer eigenen Form. true = fertig, false = die alte Standardklinge malen. */
export function klingeForm(ctx, T, len, d, w) {
  const form = w?.kunstForm;
  if (!form || form === 'kurz' || form === 'hammer') return false;
  const [klinge, glanz, griff, schmuck] = w.farben;
  const t = jetzt();
  const griffUndParier = (breit = 1.2, farbe = schmuck) => {
    ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.1, -d / 2 - 1, T * 0.2, d + 2);
    ctx.fillStyle = griff; ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);
    ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.26, -d * breit - 1, T * 0.09, d * breit * 2 + 2);
    ctx.fillStyle = farbe; ctx.fillRect(T * 0.27, -d * breit, T * 0.07, d * breit * 2);
  };
  switch (form) {
    case 'breit': {                                                       // Eisenklinge: breit, mit Blutrinne
      const b = d * 0.9;
      polyRand(ctx, [[T * 0.3, -b], [len - T * 0.18, -b], [len, 0], [len - T * 0.18, b], [T * 0.3, b]], klinge);
      ctx.fillStyle = glanz; ctx.fillRect(T * 0.32, -b, len - T * 0.5, Math.max(1, b * 0.35));
      ctx.fillStyle = 'rgba(30,30,50,0.45)'; ctx.fillRect(T * 0.36, -1, len - T * 0.7, 2);
      griffUndParier(1.5);
      return true;
    }
    case 'flamme': {                                                      // Flammenklinge: gewellte Schneide, Flammenzungen
      const pts = [], n = 8;
      for (let i = 0; i <= n; i++) { const x = T * 0.3 + ((len - T * 0.3) * i) / n; pts.push([x, -d * (0.7 + 0.35 * Math.sin(i * 1.9))]); }
      pts.push([len + T * 0.05, 0]);
      for (let i = n; i >= 0; i--) { const x = T * 0.3 + ((len - T * 0.3) * i) / n; pts.push([x, d * (0.7 + 0.35 * Math.cos(i * 1.9))]); }
      polyRand(ctx, pts, klinge);
      ctx.fillStyle = glanz; ctx.fillRect(T * 0.32, -d * 0.2, len - T * 0.4, Math.max(1, d * 0.3));
      for (let i = 0; i < 4; i++) {                                     // Flammenzungen auf der Schneide
        const x = T * 0.4 + ((len - T * 0.45) * i) / 3, h = d * (1.1 + 0.6 * Math.sin(t * 14 + i * 2));
        poly(ctx, [[x - d * 0.4, -d * 0.6], [x + d * 0.2, -d * 0.6 - h], [x + d * 0.5, -d * 0.6]], i % 2 ? '#ffe070' : '#ff4a10');
      }
      griffUndParier(1.3);
      return true;
    }
    case 'eis': {                                                         // Frostklinge: Kristallfacetten, Eiszapfenspitze
      polyRand(ctx, [[T * 0.3, -d * 0.6], [T * 0.55, -d * 1.1], [len * 0.7, -d * 0.8], [len * 0.82, -d * 1.2], [len + T * 0.08, 0], [len * 0.82, d * 0.9], [len * 0.62, d * 1.1], [T * 0.5, d * 0.7], [T * 0.3, d * 0.6]], klinge);
      poly(ctx, [[T * 0.35, -d * 0.3], [len * 0.8, -d * 0.5], [len, 0], [len * 0.6, 0]], glanz);
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(len * 0.5, -d * 0.6, 2, 2); ctx.fillRect(len * 0.75, d * 0.2, 2, 2);
      griffUndParier(1.4, '#5ab0ff');
      return true;
    }
    case 'zahn': {                                                        // Drachenzahn: gebogener Reißzahn aus Knochen
      ctx.save();
      polyRand(ctx, [[T * 0.3, -d * 0.9], [len * 0.55, -d * 1.3], [len * 0.85, -d * 1.0], [len + T * 0.1, -d * 0.2], [len * 0.8, d * 0.4], [len * 0.5, d * 0.7], [T * 0.3, d * 0.8]], klinge);
      poly(ctx, [[T * 0.35, -d * 0.5], [len * 0.6, -d * 0.9], [len * 0.95, -d * 0.3], [len * 0.6, -d * 0.4]], glanz);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(120,90,60,0.5)'; ctx.fillRect(T * 0.45 + i * T * 0.18, -d * 0.2, 2, d * 0.8); }
      ctx.restore();
      griffUndParier(1.2, '#d02040');
      kreis(ctx, T * 0.3, 0, d * 0.45, '#ff3050');
      return true;
    }
    case 'keule': {                                                       // Knochenbrecher: Knochenkeule mit Schädel
      ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.1, -d / 2 - 1, len - T * 0.35, d + 2);
      ctx.fillStyle = klinge; ctx.fillRect(T * 0.12, -d / 2, len - T * 0.38, d);
      const kx = len - T * 0.2, r = T * 0.26;
      kreis(ctx, kx, 0, r + 1.5, DUNKEL); kreis(ctx, kx, 0, r, klinge);
      kreis(ctx, kx + r * 0.25, -r * 0.3, r * 0.22, DUNKEL); kreis(ctx, kx + r * 0.25, r * 0.3, r * 0.22, DUNKEL);
      ctx.fillStyle = DUNKEL; ctx.fillRect(kx + r * 0.6, -r * 0.35, r * 0.3, r * 0.7);
      kreis(ctx, kx + r * 0.25, -r * 0.3, r * 0.08, '#ff5a3a'); kreis(ctx, kx + r * 0.25, r * 0.3, r * 0.08, '#ff5a3a');
      kreis(ctx, T * 0.4, 0, d * 0.7, klinge);                            // Knochenknubbel
      return true;
    }
    case 'giftdolch': {                                                   // Giftzahn: geschlängelte Klinge, tropft
      const pts = [], n = 6;
      for (let i = 0; i <= n; i++) { const x = T * 0.3 + ((len - T * 0.3) * i) / n, s = Math.sin(i * 1.6) * d * 0.5; pts.push([x, s - d * 0.6]); }
      pts.push([len + T * 0.05, Math.sin(n * 1.6) * d * 0.5]);
      for (let i = n; i >= 0; i--) { const x = T * 0.3 + ((len - T * 0.3) * i) / n, s = Math.sin(i * 1.6) * d * 0.5; pts.push([x, s + d * 0.6]); }
      polyRand(ctx, pts, klinge);
      ctx.fillStyle = glanz; ctx.fillRect(T * 0.35, -d * 0.15, len - T * 0.45, Math.max(1, d * 0.25));
      const tropf = (t * 1.5) % 1;                                        // Gifttropfen fällt von der Spitze
      kreis(ctx, len * 0.9, d * (0.8 + tropf * 3), d * 0.35 * (1 - tropf * 0.5), '#40c020');
      griffUndParier(1.1, '#40c020');
      kreis(ctx, T * 0.3, 0, d * 0.5, '#7ae060');
      return true;
    }
    case 'sichel': {                                                      // Blutklinge: Sichelklinge mit Blutrinne
      polyRand(ctx, [[T * 0.3, -d * 0.6], [len * 0.6, -d * 0.9], [len * 0.95, -d * 2.2], [len + T * 0.08, -d * 1.4], [len * 0.85, 0], [len * 0.55, d * 0.8], [T * 0.3, d * 0.6]], klinge);
      ctx.strokeStyle = glanz; ctx.lineWidth = Math.max(1, d * 0.25);
      ctx.beginPath(); ctx.moveTo(T * 0.35, -d * 0.3); ctx.quadraticCurveTo(len * 0.7, -d * 0.6, len * 0.98, -d * 1.6); ctx.stroke();
      ctx.fillStyle = '#5a0010'; ctx.fillRect(T * 0.4, -1, len * 0.45, 2);
      griffUndParier(1.2, '#ff2040');
      return true;
    }
    case 'gold': {                                                        // Goldgier: Prunkklinge, Flügel-Parierstange, Münze als Knauf
      polyRand(ctx, [[T * 0.3, -d * 0.8], [len - T * 0.2, -d * 0.7], [len + T * 0.05, 0], [len - T * 0.2, d * 0.7], [T * 0.3, d * 0.8]], klinge);
      ctx.fillStyle = glanz; ctx.fillRect(T * 0.32, -d * 0.8, len - T * 0.5, Math.max(1, d * 0.3));
      kreis(ctx, len * 0.5, 0, d * 0.35, '#e0394a');
      ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.1, -d / 2 - 1, T * 0.2, d + 2); ctx.fillStyle = griff; ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);
      poly(ctx, [[T * 0.3, 0], [T * 0.22, -d * 2.2], [T * 0.4, -d * 0.6]], schmuck);
      poly(ctx, [[T * 0.3, 0], [T * 0.22, d * 2.2], [T * 0.4, d * 0.6]], schmuck);
      kreis(ctx, T * 0.08, 0, d * 0.75, DUNKEL); kreis(ctx, T * 0.08, 0, d * 0.6, '#ffd040'); kreis(ctx, T * 0.06, -d * 0.15, d * 0.2, '#fff4b0');
      return true;
    }
    case 'blitz': {                                                       // Sturmbrecher: Klinge in Blitzform
      polyRand(ctx, [[T * 0.3, -d * 0.7], [len * 0.5, -d * 0.7], [len * 0.42, -d * 1.5], [len * 0.8, -d * 0.4], [len * 0.72, -d * 1.0], [len + T * 0.1, 0], [len * 0.62, d * 0.9], [len * 0.7, d * 0.2], [len * 0.35, d * 1.2], [len * 0.42, d * 0.7], [T * 0.3, d * 0.7]], klinge);
      poly(ctx, [[T * 0.35, -d * 0.3], [len * 0.5, -d * 0.4], [len * 0.95, -d * 0.1], [len * 0.5, 0]], glanz);
      if (Math.sin(t * 23) > 0.3) { ctx.strokeStyle = '#f0f060'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(len * 0.3, d * 1.4); ctx.lineTo(len * 0.5, d * 2.2); ctx.lineTo(len * 0.6, d * 1.5); ctx.lineTo(len * 0.8, d * 2.4); ctx.stroke(); }
      griffUndParier(1.3, '#f0f060');
      return true;
    }
    case 'hoelle': {                                                      // Höllenfeuer: gezahnte schwarze Klinge mit glühenden Rissen
      const pts = [[T * 0.3, -d * 0.9]];
      for (let i = 1; i <= 6; i++) { const x = T * 0.3 + ((len - T * 0.4) * i) / 6; pts.push([x - T * 0.06, -d * 0.9], [x, -d * 1.5]); }
      pts.push([len + T * 0.08, 0], [len - T * 0.1, d * 0.9], [T * 0.3, d * 0.9]);
      polyRand(ctx, pts, '#2a0a0a');
      const p = 0.6 + 0.4 * Math.sin(t * 6);
      ctx.strokeStyle = `rgba(255,${Math.round(80 + 100 * p)},20,1)`; ctx.lineWidth = Math.max(1, d * 0.3);
      ctx.beginPath(); ctx.moveTo(T * 0.35, 0); ctx.lineTo(len * 0.45, -d * 0.3); ctx.lineTo(len * 0.6, d * 0.2); ctx.lineTo(len * 0.95, 0); ctx.stroke();
      glowA(ctx, len * 0.6, 0, d * 3, '#ff4a10', 0.5 * p);
      griffUndParier(1.4, '#ff2000');
      return true;
    }
    case 'gletscher': {                                                   // Eiszeit: riesiges Eis-Großschwert mit Zacken
      const b = d * 1.3;
      polyRand(ctx, [[T * 0.3, -b], [len * 0.35, -b * 1.5], [len * 0.42, -b], [len * 0.62, -b * 1.5], [len * 0.7, -b], [len - T * 0.15, -b * 0.9], [len + T * 0.12, 0], [len - T * 0.15, b * 0.9], [T * 0.3, b]], klinge);
      poly(ctx, [[T * 0.35, -b * 0.5], [len - T * 0.2, -b * 0.4], [len + T * 0.05, 0], [T * 0.35, 0]], glanz);
      ctx.fillStyle = 'rgba(80,160,220,0.6)'; ctx.fillRect(T * 0.4, b * 0.2, len * 0.55, 2);
      griffUndParier(1.7, '#80e0ff');
      return true;
    }
    case 'sense': {                                                       // Seelenschnitter: Sense mit Seelenflamme
      ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.05, -d * 0.4 - 1, len + 1, d * 0.8 + 2);
      ctx.fillStyle = griff; ctx.fillRect(T * 0.06, -d * 0.4, len - 1, d * 0.8);
      ctx.fillStyle = '#ff40d0'; ctx.fillRect(len * 0.45, -d * 0.4, T * 0.06, d * 0.8);
      polyRand(ctx, [[len - T * 0.05, -d * 0.3], [len - T * 0.2, -T * 0.75], [len - T * 0.55, -T * 0.95], [len - T * 0.9, -T * 0.7], [len - T * 0.55, -T * 0.72], [len - T * 0.28, -T * 0.55], [len - T * 0.12, -d * 0.2]], klinge);
      poly(ctx, [[len - T * 0.15, -T * 0.4], [len - T * 0.5, -T * 0.82], [len - T * 0.75, -T * 0.74], [len - T * 0.45, -T * 0.7]], glanz);
      glowA(ctx, len - T * 0.45, -T * 0.7, T * 0.5, '#c060ff', 0.5 + 0.3 * Math.sin(t * 5));
      return true;
    }
    case 'daemon': {                                                      // Dämonenklinge: schwarz, rote Schneide, Auge in der Parierstange
      polyRand(ctx, [[T * 0.32, -d * 1.1], [len * 0.45, -d * 0.7], [len * 0.55, -d * 1.4], [len * 0.7, -d * 0.7], [len + T * 0.12, -d * 0.2], [len * 0.75, d * 0.9], [len * 0.4, d * 0.8], [T * 0.32, d * 1.1]], klinge);
      ctx.strokeStyle = glanz; ctx.lineWidth = Math.max(1, d * 0.3);
      ctx.beginPath(); ctx.moveTo(T * 0.35, -d * 0.9); ctx.lineTo(len * 0.45, -d * 0.5); ctx.lineTo(len * 0.55, -d * 1.1); ctx.lineTo(len * 0.7, -d * 0.5); ctx.lineTo(len + T * 0.08, -d * 0.15); ctx.stroke();
      ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.1, -d / 2 - 1, T * 0.2, d + 2); ctx.fillStyle = griff; ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);
      poly(ctx, [[T * 0.28, -d * 0.8], [T * 0.12, -d * 2.6], [T * 0.4, -d * 1.0]], '#2a0a10');   // Hörner
      poly(ctx, [[T * 0.28, d * 0.8], [T * 0.12, d * 2.6], [T * 0.4, d * 1.0]], '#2a0a10');
      kreis(ctx, T * 0.31, 0, d * 0.75, '#ffd040'); ctx.fillStyle = DUNKEL; ctx.fillRect(T * 0.3, -d * 0.6, 2, d * 1.2);   // Auge mit Schlitz
      glowA(ctx, T * 0.31, 0, d * 2.4, '#ff0030', 0.6 + 0.3 * Math.sin(t * 4));
      return true;
    }
    case 'sternklinge': {                                                 // Sternenfall: Klinge aus Nachthimmel mit Sternen
      polyRand(ctx, [[T * 0.3, -d * 0.85], [len - T * 0.22, -d * 0.85], [len + T * 0.1, 0], [len - T * 0.22, d * 0.85], [T * 0.3, d * 0.85]], '#2a2050');
      ctx.fillStyle = 'rgba(128,192,255,0.6)'; ctx.fillRect(T * 0.3, -d * 0.85, len - T * 0.5, Math.max(1, d * 0.3));
      for (let i = 0; i < 6; i++) { const x = T * 0.4 + ((len - T * 0.6) * i) / 5, y = (((i * 37) % 7) / 7 - 0.5) * d; const f = 0.5 + 0.5 * Math.sin(t * 6 + i * 2); ctx.fillStyle = i % 2 ? '#ffffff' : '#fff0a0'; ctx.globalAlpha = 0.4 + 0.6 * f; ctx.fillRect(x, y, 2, 2); }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff0a0'; sternPfad(ctx, len, 0, d * 1.3, 4, t * 2, 0.35); ctx.fill();
      griffUndParier(1.3, '#80c0ff');
      return true;
    }
    default: return false;
  }
}

// =====================================================================
// Stabköpfe (aufrecht an der Spitze des Stabs)
// =====================================================================

const GESICHT = new Set(['schaedel', 'auge', 'fackel']);                 // Köpfe mit Gesicht kippen nur leicht mit

/**
 * Malt den Kopf des Stabs an (x, y). r = Größe der Kugel, an = 0..1 wie stark er gerade leuchtet.
 * dreh = Neigung des Stabs (0 = aufrecht): der Kopf sitzt dann in Stabrichtung auf der Spitze.
 */
export function stabKopf(ctx, x, y, T, w, r, an, time, dreh = 0) {
  let d = Math.atan2(Math.sin(dreh), Math.cos(dreh));
  if (GESICHT.has(w?.kunstForm)) d = Math.max(-0.6, Math.min(0.6, d));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(d);
  kopfMalen(ctx, 0, 0, T, w, r, an, time);
  ctx.restore();
}

function kopfMalen(ctx, x, y, T, w, r, an, time) {
  const form = w?.kunstForm ?? 'ast';
  const [kugel, glanz, holz, stein] = w?.farben ?? ['#9a7cff', '#e8dcff', '#8a5a2a', '#b89aff'];
  const s = T / 16;                                                       // ein Kunstpixel
  const puls = 0.5 + 0.5 * Math.sin(time * 6);
  glow(ctx, x, y, r * (2.4 + an * 2), kugel, 0.35 + 0.25 * puls + an * 0.5);
  switch (form) {
    case 'kristall': {
      for (const [dx, h, b] of [[-3, 7, 2.5], [0, 10, 3], [3, 6, 2.5]]) polyRand(ctx, [[x + (dx - b) * s, y + 2 * s], [x + dx * s, y - h * s], [x + (dx + b) * s, y + 2 * s]], kugel, 1);
      poly(ctx, [[x - 0.5 * s, y + s], [x, y - 8 * s], [x + 1.2 * s, y + s]], glanz);
      break;
    }
    case 'glut': {
      for (let i = 0; i < 5; i++) { const dx = (i - 2) * 2 * s, h = (5 + 3 * Math.sin(time * 12 + i * 1.7)) * s; poly(ctx, [[x + dx - 1.5 * s, y], [x + dx, y - h - (i === 2 ? 3 * s : 0)], [x + dx + 1.5 * s, y]], i % 2 ? '#ffe070' : '#ff4a10'); }
      kreis(ctx, x, y + s, 2.6 * s, DUNKEL); kreis(ctx, x, y + s, 2 * s, stein); kreis(ctx, x - 0.6 * s, y + 0.4 * s, 0.7 * s, glanz);
      break;
    }
    case 'eiszapfen': {
      for (let i = 0; i < 6; i++) { const w2 = (i / 6) * Math.PI * 2 - Math.PI / 2, l = (i % 2 ? 4 : 7) * s; polyRand(ctx, [[x + Math.cos(w2 - 0.35) * 2 * s, y + Math.sin(w2 - 0.35) * 2 * s], [x + Math.cos(w2) * l, y + Math.sin(w2) * l], [x + Math.cos(w2 + 0.35) * 2 * s, y + Math.sin(w2 + 0.35) * 2 * s]], kugel, 0.8); }
      kreis(ctx, x, y, 2 * s, glanz);
      break;
    }
    case 'gabel': {
      polyRand(ctx, [[x - 4 * s, y + 3 * s], [x - 5 * s, y - 6 * s], [x - 3 * s, y - 1 * s], [x + 3 * s, y - 1 * s], [x + 5 * s, y - 6 * s], [x + 4 * s, y + 3 * s]], holz, 1);
      kreis(ctx, x, y - 3 * s, 2.2 * s, kugel); kreis(ctx, x, y - 3 * s, 1 * s, '#ffffff');
      if (Math.sin(time * 19) > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, s * 0.8); ctx.beginPath(); ctx.moveTo(x - 5 * s, y - 6 * s); ctx.lineTo(x - 2 * s, y - 4 * s); ctx.lineTo(x - 1 * s, y - 6 * s); ctx.lineTo(x + 2 * s, y - 3 * s); ctx.lineTo(x + 5 * s, y - 6 * s); ctx.stroke(); }
      break;
    }
    case 'stern': {
      ctx.fillStyle = DUNKEL; sternPfad(ctx, x, y - 2 * s, 7 * s, 5, -Math.PI / 2 + Math.sin(time * 2) * 0.2); ctx.fill();
      ctx.fillStyle = kugel; sternPfad(ctx, x, y - 2 * s, 5.8 * s, 5, -Math.PI / 2 + Math.sin(time * 2) * 0.2); ctx.fill();
      kreis(ctx, x, y - 2 * s, 1.8 * s, '#ffffff');
      break;
    }
    case 'schaedel': {
      kreis(ctx, x, y - 2 * s, 5.5 * s, DUNKEL); kreis(ctx, x, y - 2 * s, 4.6 * s, kugel);
      ctx.fillStyle = DUNKEL; ctx.fillRect(x - 3 * s, y + 1 * s, 6 * s, 3 * s); ctx.fillStyle = kugel; ctx.fillRect(x - 2.5 * s, y + 1 * s, 5 * s, 2.2 * s);
      kreis(ctx, x - 1.8 * s, y - 2 * s, 1.4 * s, DUNKEL); kreis(ctx, x + 1.8 * s, y - 2 * s, 1.4 * s, DUNKEL);
      kreis(ctx, x - 1.8 * s, y - 2 * s, 0.7 * s, stein); kreis(ctx, x + 1.8 * s, y - 2 * s, 0.7 * s, stein);
      ctx.fillStyle = DUNKEL; ctx.fillRect(x - 1 * s, y + 1.5 * s, 0.6 * s, 1.5 * s); ctx.fillRect(x + 0.6 * s, y + 1.5 * s, 0.6 * s, 1.5 * s);
      glow(ctx, x, y - 2 * s, 3 * s, stein, 0.4 + 0.3 * puls);
      break;
    }
    case 'ranke': {
      ctx.strokeStyle = holz; ctx.lineWidth = Math.max(1, 1.4 * s);
      for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.moveTo(x, y + 3 * s); ctx.bezierCurveTo(x + i * 6 * s, y, x + i * 5 * s, y - 7 * s, x + i * 1 * s, y - 8 * s); ctx.stroke(); }
      poly(ctx, [[x + 4 * s, y - 2 * s], [x + 7 * s, y - 4 * s], [x + 5 * s, y]], '#3a8a20');
      poly(ctx, [[x - 4 * s, y - 4 * s], [x - 7 * s, y - 6 * s], [x - 5 * s, y - 2 * s]], '#3a8a20');
      const b = 1 + 0.12 * Math.sin(time * 4);
      kreis(ctx, x, y - 3 * s, 3.4 * s * b, DUNKEL); kreis(ctx, x, y - 3 * s, 2.8 * s * b, kugel); kreis(ctx, x - s, y - 4 * s, 0.9 * s, glanz);
      break;
    }
    case 'fledermaus': {
      const f = Math.sin(time * 8) * 1.5 * s;
      for (const i of [-1, 1]) polyRand(ctx, [[x, y - s], [x + i * 3 * s, y - 5 * s - f], [x + i * 8 * s, y - 4 * s - f], [x + i * 6 * s, y - 1 * s], [x + i * 7 * s, y + 1 * s - f * 0.5], [x + i * 3 * s, y + 1 * s]], '#2a0a14', 0.8);
      ctx.fillStyle = DUNKEL; sternPfad(ctx, x, y - s, 3.2 * s, 4, 0, 0.6); ctx.fill();
      ctx.fillStyle = kugel; sternPfad(ctx, x, y - s, 2.5 * s, 4, 0, 0.6); ctx.fill();
      kreis(ctx, x - 0.6 * s, y - 1.6 * s, 0.7 * s, glanz);
      break;
    }
    case 'muenze': {
      const b = Math.abs(Math.cos(time * 2.5));                           // die Münze dreht sich
      ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, Math.max(1, 5.5 * s * b), 5.5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = kugel; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, Math.max(0.5, 4.6 * s * b), 4.6 * s, 0, 0, Math.PI * 2); ctx.fill();
      if (b > 0.4) { ctx.fillStyle = '#b08010'; ctx.fillRect(x - 0.6 * s * b, y - 5.5 * s, 1.2 * s * b, 5 * s); }
      ctx.fillStyle = glanz; ctx.fillRect(x - 3 * s * b, y - 6 * s, 1.2 * s, 1.2 * s);
      break;
    }
    case 'wolke': {
      for (const [dx, dy, rr] of [[-3, -3, 3], [0, -5, 3.6], [3.5, -3, 3], [0, -2, 3]]) kreis(ctx, x + dx * s, y + dy * s, (rr + 0.8) * s, DUNKEL);
      for (const [dx, dy, rr] of [[-3, -3, 3], [0, -5, 3.6], [3.5, -3, 3], [0, -2, 3]]) kreis(ctx, x + dx * s, y + dy * s, rr * s, '#5a5a7a');
      kreis(ctx, x - 1 * s, y - 6 * s, 1.5 * s, '#8a8aaa');
      if (Math.sin(time * 11) > 0.2) poly(ctx, [[x, y], [x - 2 * s, y + 4 * s], [x, y + 3.5 * s], [x - 1 * s, y + 7 * s], [x + 2 * s, y + 2.5 * s], [x, y + 3 * s], [x + 1 * s, y]], kugel);
      break;
    }
    case 'feder': {
      for (let i = 0; i < 5; i++) { const w2 = -Math.PI / 2 + (i - 2) * 0.42 + Math.sin(time * 5) * 0.05, l = (i === 2 ? 9 : 7) * s; polyRand(ctx, [[x, y], [x + Math.cos(w2 - 0.2) * l * 0.6, y + Math.sin(w2 - 0.2) * l * 0.6], [x + Math.cos(w2) * l, y + Math.sin(w2) * l], [x + Math.cos(w2 + 0.2) * l * 0.6, y + Math.sin(w2 + 0.2) * l * 0.6]], i % 2 ? '#ffe070' : kugel, 0.8); }
      kreis(ctx, x, y, 2.2 * s, stein); kreis(ctx, x - 0.5 * s, y - 0.5 * s, 0.8 * s, glanz);
      break;
    }
    case 'krone': {
      ctx.fillStyle = DUNKEL; ctx.fillRect(x - 5.5 * s, y - 1 * s, 11 * s, 3.5 * s);
      ctx.fillStyle = holz; ctx.fillRect(x - 5 * s, y - 0.5 * s, 10 * s, 2.5 * s);
      for (let i = 0; i < 5; i++) { const dx = (i - 2) * 2.3 * s, h = (i === 2 ? 9 : i % 2 ? 5 : 7) * s; polyRand(ctx, [[x + dx - 1.2 * s, y - 0.5 * s], [x + dx, y - h], [x + dx + 1.2 * s, y - 0.5 * s]], kugel, 0.8); }
      kreis(ctx, x, y + 0.7 * s, 1.1 * s, stein);
      break;
    }
    case 'fackel': {
      ctx.fillStyle = DUNKEL; ctx.fillRect(x - 3 * s, y - 1 * s, 6 * s, 4 * s); ctx.fillStyle = holz; ctx.fillRect(x - 2.4 * s, y - 0.4 * s, 4.8 * s, 2.8 * s);
      for (let i = 0; i < 3; i++) { const h = (7 + 2 * Math.sin(time * 9 + i * 2)) * s, dx = (i - 1) * 1.8 * s; poly(ctx, [[x + dx - 2 * s, y - s], [x + dx + Math.sin(time * 7 + i) * s, y - s - h], [x + dx + 2 * s, y - s]], i === 1 ? glanz : kugel); }
      kreis(ctx, x - 1 * s, y - 5 * s, 0.6 * s, DUNKEL); kreis(ctx, x + 1 * s, y - 5 * s, 0.6 * s, DUNKEL);   // ein Geistergesicht in der Flamme
      break;
    }
    case 'auge': {
      poly(ctx, [[x - 4 * s, y - 4 * s], [x - 7 * s, y - 10 * s], [x - 2 * s, y - 6 * s]], '#2a0808');
      poly(ctx, [[x + 4 * s, y - 4 * s], [x + 7 * s, y - 10 * s], [x + 2 * s, y - 6 * s]], '#2a0808');
      ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 6 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
      const offen = Math.sin(time * 1.3) > -0.9 ? 1 : 0.15;               // blinzelt manchmal
      ctx.fillStyle = '#ffd0a0'; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 5 * s, 3.2 * s * offen, 0, 0, Math.PI * 2); ctx.fill();
      kreis(ctx, x + Math.sin(time) * 1.5 * s, y - 3 * s, 2.2 * s * offen, kugel);
      ctx.fillStyle = DUNKEL; ctx.fillRect(x + Math.sin(time) * 1.5 * s - 0.5 * s, y - 5 * s * offen, s, 4 * s * offen);
      break;
    }
    case 'kosmos': {
      ctx.strokeStyle = glanz; ctx.lineWidth = Math.max(1, s);
      ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(x, y - 3 * s, 7 * s, 2.2 * s, -0.3, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
      kreis(ctx, x, y - 3 * s, 4 * s, DUNKEL); kreis(ctx, x, y - 3 * s, 3.3 * s, '#140a30');
      for (let i = 0; i < 6; i++) { const w2 = time * 2 + i * 1.05, rr = (0.6 + i * 0.45) * s; ctx.fillStyle = i % 2 ? '#ffffff' : kugel; ctx.fillRect(x + Math.cos(w2) * rr, y - 3 * s + Math.sin(w2) * rr, Math.max(1, s * 0.8), Math.max(1, s * 0.8)); }
      const m = time * 1.8; kreis(ctx, x + Math.cos(m) * 7 * s, y - 3 * s + Math.sin(m) * 2.2 * s, 1.2 * s, stein);   // Mond auf der Umlaufbahn
      break;
    }
    default: {                                                            // Holzstab: knorriger Ast mit Kugel und Blättchen
      ctx.strokeStyle = holz; ctx.lineWidth = Math.max(1, 1.5 * s);
      ctx.beginPath(); ctx.moveTo(x, y + 3 * s); ctx.quadraticCurveTo(x - 5 * s, y, x - 4 * s, y - 5 * s); ctx.moveTo(x, y + 3 * s); ctx.quadraticCurveTo(x + 5 * s, y, x + 3.5 * s, y - 5 * s); ctx.stroke();
      poly(ctx, [[x - 4 * s, y - 5 * s], [x - 7 * s, y - 6 * s], [x - 5 * s, y - 3.5 * s]], '#5aa040');
      poly(ctx, [[x + 3.5 * s, y - 5 * s], [x + 6.5 * s, y - 7 * s], [x + 5 * s, y - 4 * s]], '#5aa040');
      kreis(ctx, x, y - 2 * s, r + 1.5, DUNKEL); kreis(ctx, x, y - 2 * s, r, kugel);
      ctx.fillStyle = glanz; ctx.fillRect(Math.round(x - r * 0.5), Math.round(y - 2 * s - r * 0.5), Math.max(1, Math.round(r * 0.5)), Math.max(1, Math.round(r * 0.5)));
    }
  }
}

/**
 * Schmuck am Stabschaft (im gedrehten System: x entlang des Stabs von a bis b, d = Dicke).
 * Jeder Stab bekommt so auch unten eine eigene Silhouette (Knochen, Ranke, Dornen, Goldringe …).
 */
export function stabSchaft(ctx, T, a, b, d, w, time) {
  const form = w?.kunstForm ?? 'ast';
  const [kugel, glanz, holz, stein] = w?.farben ?? ['#9a7cff', '#e8dcff', '#8a5a2a', '#b89aff'];
  const L = b - a, at = (f) => a + L * f;
  const band = (f, farbe, breit = 0.05) => { ctx.fillStyle = DUNKEL; ctx.fillRect(at(f) - 1, -d / 2 - 1.5, T * breit + 2, d + 3); ctx.fillStyle = farbe; ctx.fillRect(at(f), -d / 2 - 0.5, T * breit, d + 1); };
  switch (form) {
    case 'ast': ctx.fillStyle = 'rgba(40,20,10,0.6)'; ctx.fillRect(at(0.35), -d / 2, 2, d); ctx.fillRect(at(0.7), -d / 2, 2, d); poly(ctx, [[at(0.55), -d / 2], [at(0.6), -d * 1.6], [at(0.66), -d / 2]], '#5aa040'); break;
    case 'kristall': for (const f of [0.3, 0.62]) polyRand(ctx, [[at(f) - d * 0.6, -d / 2], [at(f) + d * 0.2, -d * 1.9], [at(f) + d * 0.7, -d / 2]], kugel, 0.7); break;
    case 'glut': {                                                        // verkohltes Holz mit glühenden Rissen
      ctx.fillStyle = 'rgba(20,8,4,0.5)'; ctx.fillRect(a, -d / 2, L, d);
      const p = 0.5 + 0.5 * Math.sin(time * 9);
      ctx.fillStyle = p > 0.5 ? '#ffd060' : '#ff6a20';
      for (const f of [0.2, 0.45, 0.7]) { ctx.fillRect(at(f), -d / 2, 2, Math.ceil(d * 0.6)); ctx.fillRect(at(f) + 2, 0, 2, Math.ceil(d / 2)); }
      break;
    }
    case 'eiszapfen': for (const f of [0.25, 0.6]) { band(f, glanz); poly(ctx, [[at(f), d / 2], [at(f) + T * 0.025, d * 2.1], [at(f) + T * 0.05, d / 2]], kugel); } break;
    case 'gabel': band(0.2, stein); band(0.55, stein); if (Math.sin(time * 23) > 0.5) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(at(0.25), -d * 1.2); ctx.lineTo(at(0.4), d * 0.9); ctx.lineTo(at(0.5), -d); ctx.stroke(); } break;
    case 'stern': ctx.fillStyle = stein; for (let i = 0; i < 6; i++) ctx.fillRect(at(0.08 + i * 0.15), -d / 2, Math.max(2, T * 0.04), d); ctx.fillStyle = '#ffffff'; if (Math.sin(time * 7) > 0.6) ctx.fillRect(at(0.4) - 1, -d * 1.3, 2, 2); break;
    case 'schaedel': for (const f of [0.15, 0.45, 0.75]) { kreis(ctx, at(f), -d * 0.45, d * 0.55, DUNKEL); kreis(ctx, at(f), d * 0.45, d * 0.55, DUNKEL); kreis(ctx, at(f), -d * 0.45, d * 0.42, holz); kreis(ctx, at(f), d * 0.45, d * 0.42, holz); } break;
    case 'ranke': {                                                       // Ranke windet sich um den Stab
      ctx.strokeStyle = '#3a8a20'; ctx.lineWidth = Math.max(1, d * 0.45);
      ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = at(i / 12), y = Math.sin(i * 1.6 + time * 2) * d * 0.9; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
      poly(ctx, [[at(0.4), -d * 0.6], [at(0.48), -d * 2], [at(0.55), -d * 0.6]], '#5ac040');
      break;
    }
    case 'fledermaus': ctx.fillStyle = kugel; ctx.fillRect(a, -1, L, 2); poly(ctx, [[at(0.75), -d / 2], [at(0.6), -d * 2.2], [at(0.68), -d * 1.2], [at(0.55), -d * 1.6], [at(0.6), -d / 2]], '#2a0a14'); break;
    case 'muenze': band(0.15, stein); band(0.45, kugel); band(0.75, stein); break;
    case 'wolke': { ctx.fillStyle = Math.sin(time * 11) > 0.3 ? '#ffffff' : stein; for (const f of [0.2, 0.4, 0.6]) ctx.fillRect(at(f), -1, 2, 2); band(0.8, '#5a5a7a', 0.08); break; }
    case 'feder': band(0.3, stein); band(0.38, '#ffe070'); { const sw = Math.sin(time * 4) * d * 0.4; polyRand(ctx, [[at(0.34), d / 2], [at(0.3) - d * 0.3 + sw, d * 2.6], [at(0.34) + sw, d * 3.4], [at(0.38) + d * 0.3 + sw, d * 2.6]], kugel, 0.6); } break;
    case 'krone': band(0.4, glanz, 0.07); kreis(ctx, at(0.4) + T * 0.035, 0, d * 0.45, stein); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(a, -d / 2, L, 1); break;
    case 'fackel': { const p = 0.4 + 0.6 * Math.abs(Math.sin(time * 3)); ctx.globalAlpha = p; ctx.fillStyle = stein; for (const f of [0.2, 0.42, 0.64]) { ctx.fillRect(at(f), -d / 2, 2, d); ctx.fillRect(at(f) - 1, -1, 4, 2); } ctx.globalAlpha = 1; band(0.82, '#4a3a5a', 0.08); break; }
    case 'auge': for (const f of [0.2, 0.45, 0.7]) { poly(ctx, [[at(f), -d / 2], [at(f) + T * 0.04, -d * 1.8], [at(f) + T * 0.06, -d / 2]], '#2a0808'); poly(ctx, [[at(f) + T * 0.05, d / 2], [at(f) + T * 0.09, d * 1.8], [at(f) + T * 0.11, d / 2]], '#2a0808'); } ctx.fillStyle = kugel; ctx.fillRect(a, -0.5, L, 1); break;
    case 'kosmos': for (let i = 0; i < 5; i++) { const f = 0.5 + 0.5 * Math.sin(time * 5 + i * 1.7); ctx.globalAlpha = f; ctx.fillStyle = i % 2 ? '#ffffff' : stein; ctx.fillRect(at(0.1 + i * 0.18), (i % 2 ? -1 : 0) * d * 0.3, 2, 2); } ctx.globalAlpha = 1; break;
  }
}

/** Ein einzelnes Zierteilchen in der Form der Waffenspur (für Hiebe, Wirbel, Kugeln, Laden). */
const ZIER = { form: undefined, farbe: '#fff', t: 0, dauer: 1, dreh: 0, vx: 1, vy: 0 };
export function spurBild(ctx, spur, x, y, g, farbe, alter = 0, dreh = 0, vx = 1, vy = 0) {
  const form = spur?.[0];
  if (!form || form === 'funke') {                                        // schlichter Funke: kleines Lichtkreuz
    const q = Math.max(1, Math.round(g * 0.4));
    ctx.fillStyle = farbe; ctx.fillRect(Math.round(x - g), Math.round(y - q / 2), Math.round(g * 2), q); ctx.fillRect(Math.round(x - q / 2), Math.round(y - g), q, Math.round(g * 2));
    return;
  }
  ZIER.form = form; ZIER.farbe = farbe; ZIER.t = alter; ZIER.dreh = dreh; ZIER.vx = vx; ZIER.vy = vy;
  teilchenForm(ctx, ZIER, x, y, g);
}

// =====================================================================
// Arkankugeln in der Form des Stabs
// =====================================================================

/** true = Kugel fertig gemalt (sonst malt waffenbild.js die runde Arkankugel). */
export function geschossForm(ctx, x, y, r, k, time, f0, f1) {
  const form = k.form;
  if (!form || form === 'arkan') return false;
  const w = Math.atan2(k.vy ?? 0, k.vx ?? 1);
  glow(ctx, x, y, r * 2.4, f0, 0.6);
  switch (form) {
    case 'kristall': {                                                    // geschliffener Sechseck-Kristall, dreht sich, wirft Regenbogenfunken
      ctx.save(); ctx.translate(x, y); ctx.rotate(time * 5);
      const e = []; for (let i = 0; i < 6; i++) e.push([Math.cos((i * Math.PI) / 3) * r * 1.15, Math.sin((i * Math.PI) / 3) * r * 1.15]);
      polyRand(ctx, e, f0, 1);
      poly(ctx, [[0, 0], e[4], e[5], e[0]], f1);                          // helle Facette
      poly(ctx, [[0, 0], e[1], e[2]], '#40a0d0');                          // dunkle Facette
      ctx.restore();
      for (let i = 0; i < 3; i++) { const a = time * 9 + i * 2.1; ctx.fillStyle = PRISMA[(i + Math.floor(time * 6)) % PRISMA.length]; ctx.fillRect(Math.round(x + Math.cos(a) * r * 1.7 - 1), Math.round(y + Math.sin(a) * r * 1.7 - 1), 3, 3); }
      break;
    }
    case 'feuerball': {
      for (let i = 3; i >= 1; i--) glow(ctx, x - Math.cos(w) * r * i * 0.8, y - Math.sin(w) * r * i * 0.8, r * (1.4 - i * 0.2), i % 2 ? '#ff4a10' : '#ffa030', 0.6);
      kreis(ctx, x, y, r * 1.05, '#ff6a20'); kreis(ctx, x, y, r * 0.65, '#ffd060'); kreis(ctx, x - r * 0.2, y - r * 0.2, r * 0.3, '#ffffff');
      break;
    }
    case 'eissplitter': {                                                 // Eislanze: lang und spitz, Frostkristalle am Ende
      ctx.save(); ctx.translate(x, y); ctx.rotate(w);
      polyRand(ctx, [[r * 2.2, 0], [r * 0.4, -r * 0.5], [-r * 0.9, -r * 0.75], [-r * 0.5, -r * 0.2], [-r * 1.5, 0], [-r * 0.5, r * 0.2], [-r * 0.9, r * 0.75], [r * 0.4, r * 0.5]], f0, 1);
      poly(ctx, [[r * 2, 0], [r * 0.3, -r * 0.25], [-r * 1.1, 0]], '#ffffff');
      ctx.restore();
      break;
    }
    case 'blitzkugel': {                                                  // Kugelblitz: grelle Kugel, zuckende Arme
      kreis(ctx, x, y, r * 0.9, f0); kreis(ctx, x, y, r * 0.45, '#ffffff');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, r * 0.15);
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = time * 17 + i * 1.6; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2); ctx.lineTo(x + Math.cos(a + 0.5) * r * 1.8, y + Math.sin(a + 0.5) * r * 1.8); }
      ctx.stroke();
      break;
    }
    case 'gewitter': {                                                    // Gewitterwolke: fliegt mit Regen und schlägt Blitze nach unten
      ctx.fillStyle = '#a0c0ff';
      for (let i = 0; i < 4; i++) { const f = (time * 4 + i * 0.25) % 1; ctx.fillRect(Math.round(x + (i - 1.5) * r * 0.55 - f * r * 0.3), Math.round(y + r * 0.5 + f * r * 1.4), 1, Math.max(2, Math.round(r * 0.4))); }
      for (const [dx, dy, rr] of [[-0.6, 0.05, 0.55], [0, -0.25, 0.7], [0.6, 0.05, 0.55]]) kreis(ctx, x + dx * r, y + dy * r, rr * r + 1.5, DUNKEL);
      for (const [dx, dy, rr] of [[-0.6, 0.05, 0.55], [0, -0.25, 0.7], [0.6, 0.05, 0.55]]) kreis(ctx, x + dx * r, y + dy * r, rr * r, '#5a5a7a');
      kreis(ctx, x - r * 0.15, y - r * 0.45, r * 0.3, '#8a8aaa');
      if (Math.sin(time * 19) > -0.2) poly(ctx, [[x, y + r * 0.3], [x - r * 0.4, y + r * 1.1], [x - r * 0.05, y + r * 1.0], [x - r * 0.25, y + r * 1.8], [x + r * 0.4, y + r * 0.8], [x + r * 0.05, y + r * 0.9], [x + r * 0.25, y + r * 0.3]], f0);
      break;
    }
    case 'stern': { ctx.fillStyle = DUNKEL; sternPfad(ctx, x, y, r * 1.6, 5, time * 8); ctx.fill(); ctx.fillStyle = f0; sternPfad(ctx, x, y, r * 1.35, 5, time * 8); ctx.fill(); kreis(ctx, x, y, r * 0.4, '#ffffff'); break; }
    case 'schaedel': {
      kreis(ctx, x, y, r * 1.1, DUNKEL); kreis(ctx, x, y, r * 0.95, f0); ctx.fillStyle = f0; ctx.fillRect(x - r * 0.55, y + r * 0.3, r * 1.1, r * 0.6);
      kreis(ctx, x - r * 0.38, y - r * 0.1, r * 0.3, DUNKEL); kreis(ctx, x + r * 0.38, y - r * 0.1, r * 0.3, DUNKEL);
      kreis(ctx, x - r * 0.38, y - r * 0.1, r * 0.14, '#ff5a3a'); kreis(ctx, x + r * 0.38, y - r * 0.1, r * 0.14, '#ff5a3a');
      break;
    }
    case 'giftblase': { kreis(ctx, x, y, r * 1.1, DUNKEL); kreis(ctx, x, y, r, f0); kreis(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, '#ffffff'); kreis(ctx, x + r * 0.3, y + r * 0.2, r * 0.18, f1); break; }
    case 'blut': {                                                        // Blutfledermaus: roter Tropfenleib mit schlagenden Flügeln
      ctx.save(); ctx.translate(x, y); ctx.rotate(w);
      const f = Math.sin(time * 26) * r * 0.9;
      for (const i of [-1, 1]) polyRand(ctx, [[r * 0.3, 0], [-r * 0.2, i * (r * 1.7 + f)], [-r * 0.7, i * (r * 1.2 + f * 0.6)], [-r * 0.5, i * r * 0.9], [-r * 0.9, i * r * 0.7], [-r * 0.5, 0]], '#4a0a1a', 0.8);
      polyRand(ctx, [[r * 1.1, 0], [r * 0.2, -r * 0.6], [-r * 1.0, 0], [r * 0.2, r * 0.6]], f0, 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(r * 0.5), Math.round(-r * 0.3), 2, 2); ctx.fillRect(Math.round(r * 0.5), Math.round(r * 0.15), 2, 2);
      ctx.restore();
      break;
    }
    case 'muenze': { const b = Math.max(0.25, Math.abs(Math.cos(time * 9))); ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, r * 1.1 * b), r * 1.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = f0; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, r * 0.9 * b), r * 0.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = f1; ctx.fillRect(x - r * 0.4 * b, y - r * 0.5, Math.max(1, r * 0.3), Math.max(1, r * 0.3)); break; }
    case 'phoenix': {
      ctx.save(); ctx.translate(x, y); ctx.rotate(w);
      const s = Math.sin(time * 20) * r * 0.7;                            // Feuervogel: Flügel schlagen, Schwanzfedern lodern
      for (let i = -1; i <= 1; i++) { const l = r * (2.6 + Math.sin(time * 15 + i * 2) * 0.4); poly(ctx, [[-r * 0.5, i * r * 0.15 - r * 0.2], [-l, i * r * 0.7], [-r * 0.5, i * r * 0.15 + r * 0.2]], i ? '#ffd060' : '#ff3a10'); }
      polyRand(ctx, [[r * 0.6, 0], [r * 0.4, -r * 0.4], [-r * 0.4, -r * 1.1 - s * 0.5], [-r * 1.4, -r * 1.7 - s], [-r * 0.8, -r * 0.9 - s * 0.5], [-r * 0.6, -r * 0.6], [-r * 0.2, -r * 0.3],
        [-r * 0.2, r * 0.3], [-r * 0.6, r * 0.6], [-r * 0.8, r * 0.9 + s * 0.5], [-r * 1.4, r * 1.7 + s], [-r * 0.4, r * 1.1 + s * 0.5], [r * 0.4, r * 0.4]], f0, 0.8);   // nach hinten geschwungene Flügel
      polyRand(ctx, [[r * 1.6, 0], [r * 0.9, -r * 0.35], [-r * 0.7, 0], [r * 0.9, r * 0.35]], '#ffb030', 0.8);
      kreis(ctx, r * 0.9, 0, r * 0.32, '#fff0a0');
      poly(ctx, [[r * 1.15, -r * 0.12], [r * 1.6, 0], [r * 1.15, r * 0.12]], '#ffffff');
      ctx.restore();
      break;
    }
    case 'flocke': {
      ctx.strokeStyle = f0; ctx.lineWidth = Math.max(1, r * 0.3);
      for (let i = 0; i < 3; i++) { const a = time * 4 + (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 1.5, y - Math.sin(a) * r * 1.5); ctx.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); ctx.stroke(); }
      kreis(ctx, x, y, r * 0.45, '#ffffff');
      break;
    }
    case 'geist': {
      ctx.save(); ctx.translate(x, y); ctx.rotate(w - Math.PI / 2 + Math.PI);
      ctx.fillStyle = f0; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, r * 1.2); for (let i = 3; i >= 0; i--) ctx.lineTo(-r + (i * 2 * r) / 3, r * (1.2 + (i % 2 ? 0.4 : 0) * Math.sin(time * 14))); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
      kreis(ctx, x - r * 0.3, y - r * 0.1, r * 0.18, DUNKEL); kreis(ctx, x + r * 0.3, y - r * 0.1, r * 0.18, DUNKEL);
      break;
    }
    case 'auge': { ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, w, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffd0a0'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r * 0.8, w, 0, Math.PI * 2); ctx.fill(); kreis(ctx, x + Math.cos(w) * r * 0.3, y + Math.sin(w) * r * 0.3, r * 0.5, f0); kreis(ctx, x + Math.cos(w) * r * 0.35, y + Math.sin(w) * r * 0.35, r * 0.2, DUNKEL); break; }
    case 'planet': { ctx.strokeStyle = f1; ctx.lineWidth = Math.max(1, r * 0.2); ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.5, -0.4, 0, Math.PI * 2); ctx.stroke(); kreis(ctx, x, y, r * 0.95, '#2a1a60'); kreis(ctx, x, y, r * 0.8, f0); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - r * 0.45), Math.round(y - r * 0.45), Math.max(1, Math.round(r * 0.4)), Math.max(1, Math.round(r * 0.4))); break; }   // Glanz als Pixel wie bei der Arkankugel
    default: return false;
  }
  return true;
}

// =====================================================================
// Spur-Teilchen in Form
// =====================================================================

/** Ein Teilchen mit Form (t.form) an (x, y), Größe g in Bildpunkten. */
export function teilchenForm(ctx, t, x, y, g) {
  const s = Math.max(2, g * 1.6), d = (t.dreh ?? 0) + t.t * 6;
  switch (t.form) {
    case 'flocke': ctx.fillStyle = t.farbe; ctx.fillRect(Math.round(x - s), Math.round(y - 0.5), Math.round(s * 2), Math.max(1, Math.round(s * 0.4))); ctx.fillRect(Math.round(x - 0.5), Math.round(y - s), Math.max(1, Math.round(s * 0.4)), Math.round(s * 2)); break;
    case 'flamme': poly(ctx, [[x - s * 0.6, y + s * 0.4], [x, y - s * 1.4], [x + s * 0.6, y + s * 0.4]], t.farbe); break;
    case 'blatt': ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(d) * 0.8); ctx.fillStyle = t.farbe; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.2, s * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break;
    case 'feder': {                                                       // Feder: Fahne mit Kiel, pendelt beim Sinken
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(d * 0.7) * 0.9 - 0.6);
      poly(ctx, [[-s * 1.5, 0], [-s * 0.4, -s * 0.6], [s * 1.1, -s * 0.25], [s * 0.6, 0], [s * 1.1, s * 0.25], [-s * 0.4, s * 0.55]], t.farbe);
      ctx.fillStyle = '#fff6c8'; ctx.fillRect(-s * 1.7, -0.5, s * 2.6, 1);
      ctx.restore(); break;
    }
    case 'stahl': {                                                       // Stahlspan: dünner Splitter mit hellem Blitzen
      const c = Math.cos(d) * s, si = Math.sin(d) * s;
      ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.22);
      ctx.beginPath(); ctx.moveTo(x - c, y - si * 0.4); ctx.lineTo(x + c, y + si * 0.4); ctx.stroke();
      if ((d * 3) % 2 < 0.6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - 1), Math.round(y - s * 0.6), 2, Math.round(s * 1.2)); ctx.fillRect(Math.round(x - s * 0.6), Math.round(y - 1), Math.round(s * 1.2), 2); }
      break;
    }
    case 'blitz': {                                                       // Blitzfunke: Zickzack, springt jedes Bild
      const z = Math.floor(t.t * 40) % 2 ? 1 : -1, c = Math.cos(d), si = Math.sin(d);
      ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.28);
      ctx.beginPath(); ctx.moveTo(x - c * s * 1.3, y - si * s * 1.3);
      ctx.lineTo(x - c * s * 0.3 - si * s * 0.6 * z, y - si * s * 0.3 + c * s * 0.6 * z);
      ctx.lineTo(x + c * s * 0.3 + si * s * 0.6 * z, y + si * s * 0.3 - c * s * 0.6 * z);
      ctx.lineTo(x + c * s * 1.3, y + si * s * 1.3); ctx.stroke();
      break;
    }
    case 'glut': {                                                        // Glutfunke: flackerndes Glutkorn mit hellem Kern
      const f = 0.6 + 0.4 * Math.sin(t.t * 50 + (t.dreh ?? 0) * 3), q = Math.max(2, Math.round(s * 0.7 * f));
      ctx.fillStyle = t.farbe; ctx.fillRect(Math.round(x - q / 2), Math.round(y - q / 2), q, q);
      ctx.fillStyle = '#fff4c0'; ctx.fillRect(Math.round(x - 0.5), Math.round(y - 0.5), Math.max(1, Math.round(q * 0.4)), Math.max(1, Math.round(q * 0.4)));
      break;
    }
    case 'asche': {                                                       // Höllenasche: gezackte glühende Flocke, wirbelt
      const c = Math.cos(d) * s, si = Math.sin(d) * s;
      poly(ctx, [[x + c, y + si], [x - si * 0.5, y + c * 0.5], [x - c * 0.7, y - si * 0.7], [x + si * 0.3, y - c * 0.9]], t.farbe);
      ctx.fillStyle = '#ffe070'; ctx.fillRect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2);
      break;
    }
    case 'schatten': {                                                    // Dämonenschatten: dunkler Rauch mit rotem Glutkern
      const k = Math.min(1, t.t / (t.dauer || 1));
      kreis(ctx, x, y, s * (0.7 + k * 0.9), '#1a0610');
      kreis(ctx, x + s * 0.4, y - s * 0.3, s * (0.5 + k * 0.6), '#2a0a14');
      const q = Math.max(1, Math.round(s * 0.5 * (1 - k * 0.5)));          // Glutkern als Pixel (spart einen Kreis je Teilchen)
      ctx.fillStyle = '#ff1a3a'; ctx.fillRect(Math.round(x - q / 2), Math.round(y - q / 2), q, q);
      break;
    }
    case 'komet': {                                                       // Komet: Stern mit Schweif gegen die Flugrichtung
      const v = Math.hypot(t.vx, t.vy) || 1, ux = -t.vx / v, uy = -t.vy / v;
      ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.3);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ux * s * 2.6, y + uy * s * 2.6); ctx.stroke();
      ctx.fillStyle = '#ffffff'; sternPfad(ctx, x, y, s * 0.9, 4, d * 0.5, 0.35); ctx.fill();
      break;
    }
    case 'prisma': {                                                      // Prismasplitter: wechselt durch die Regenbogenfarben
      ctx.save(); ctx.translate(x, y); ctx.rotate(d);
      poly(ctx, [[0, -s * 1.1], [s * 0.55, 0], [0, s * 1.1], [-s * 0.55, 0]], PRISMA[Math.floor(t.t * 12 + (t.dreh ?? 0)) % PRISMA.length]);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-1, -s * 0.6, 2, 2);
      ctx.restore(); break;
    }
    case 'hagel': kreis(ctx, x, y, s * 0.6, t.farbe); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - s * 0.35), Math.round(y - s * 0.35), Math.max(1, Math.round(s * 0.3)), Math.max(1, Math.round(s * 0.3))); break;
    case 'eisstern': {                                                    // sechsarmiger Eisstern, dreht sich langsam
      ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.22);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const w = d * 0.4 + (i * Math.PI) / 3, c = Math.cos(w) * s * 1.2, si = Math.sin(w) * s * 1.2; ctx.moveTo(x - c, y - si); ctx.lineTo(x + c, y + si); }
      ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
      break;
    }
    case 'totenkopf': {                                                   // kleiner Schädel mit glühenden Augen
      kreis(ctx, x, y, s * 0.95, DUNKEL); kreis(ctx, x, y, s * 0.8, '#e8e0c8');
      ctx.fillStyle = '#e8e0c8'; ctx.fillRect(Math.round(x - s * 0.45), Math.round(y + s * 0.3), Math.round(s * 0.9), Math.max(1, Math.round(s * 0.55)));
      ctx.fillStyle = DUNKEL; ctx.fillRect(Math.round(x - s * 0.5), Math.round(y - s * 0.2), Math.max(1, Math.round(s * 0.38)), Math.max(1, Math.round(s * 0.38))); ctx.fillRect(Math.round(x + s * 0.12), Math.round(y - s * 0.2), Math.max(1, Math.round(s * 0.38)), Math.max(1, Math.round(s * 0.38)));
      ctx.fillStyle = '#ff5a3a'; ctx.fillRect(Math.round(x - s * 0.38), Math.round(y - s * 0.1), 1, 1); ctx.fillRect(Math.round(x + s * 0.24), Math.round(y - s * 0.1), 1, 1);
      break;
    }
    case 'fledermaus': {                                                  // flatternde Fledermaus mit roten Augen
      const f = Math.sin(t.t * 40 + (t.dreh ?? 0)) * s * 0.7;
      ctx.fillStyle = '#2a0a14';
      ctx.beginPath(); ctx.moveTo(x, y - s * 0.2); ctx.lineTo(x - s * 1.6, y - s * 0.5 - f); ctx.lineTo(x - s * 1.1, y + s * 0.3); ctx.lineTo(x - s * 0.5, y + s * 0.1); ctx.lineTo(x, y + s * 0.6);
      ctx.lineTo(x + s * 0.5, y + s * 0.1); ctx.lineTo(x + s * 1.1, y + s * 0.3); ctx.lineTo(x + s * 1.6, y - s * 0.5 - f); ctx.closePath(); ctx.fill();
      kreis(ctx, x, y, s * 0.42, '#2a0a14');
      ctx.fillStyle = '#ff3050'; ctx.fillRect(Math.round(x - s * 0.3), Math.round(y - s * 0.15), 1, 1); ctx.fillRect(Math.round(x + s * 0.15), Math.round(y - s * 0.15), 1, 1);
      break;
    }
    case 'mondsichel': {                                                  // Blutsichel: kleiner roter Halbmond
      const w = d * 0.5;
      ctx.fillStyle = t.farbe; ctx.beginPath();
      ctx.arc(x, y, s, w - 2, w + 2);
      ctx.arc(x + Math.cos(w) * s * 0.55, y + Math.sin(w) * s * 0.55, s * 0.75, w + 1.6, w - 1.6, true);
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'juwel': {                                                       // Edelstein: geschliffen, mit Glanzpunkt
      polyRand(ctx, [[x - s * 0.8, y - s * 0.2], [x - s * 0.4, y - s * 0.7], [x + s * 0.4, y - s * 0.7], [x + s * 0.8, y - s * 0.2], [x, y + s * 0.9]], t.farbe, 0.6);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - s * 0.35), Math.round(y - s * 0.5), Math.max(1, Math.round(s * 0.3)), Math.max(1, Math.round(s * 0.25)));
      break;
    }
    case 'regen': ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.22); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * 0.5, y - s * 1.6); ctx.stroke(); break;
    case 'irrlicht': {                                                    // Irrlicht: Lichtkugel mit flackerndem Flammenschweif nach unten
      const f = Math.sin(t.t * 30 + (t.dreh ?? 0)) * s * 0.3;
      poly(ctx, [[x - s * 0.55, y], [x + f, y + s * 1.8], [x + s * 0.55, y]], t.farbe);
      kreis(ctx, x, y, s * 0.6, t.farbe); kreis(ctx, x, y - s * 0.1, s * 0.28, '#ffffff');
      break;
    }
    case 'auge': {                                                        // Höllenauge: kleines Auge, das blinzelt
      const offen = Math.max(0.15, Math.abs(Math.sin(t.t * 9 + (t.dreh ?? 0))));
      ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y, s * 1.15, s * 0.7 * offen + 1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd0a0'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.95, s * 0.5 * offen, 0, 0, Math.PI * 2); ctx.fill();
      kreis(ctx, x, y, s * 0.38 * offen, '#ff2020');
      break;
    }
    case 'galaxie': {                                                     // Mini-Galaxie: Kern mit schrägem Ring
      ctx.strokeStyle = t.farbe; ctx.lineWidth = Math.max(1, s * 0.2);
      ctx.beginPath(); ctx.ellipse(x, y, s * 1.3, s * 0.45, d * 0.6, 0, Math.PI * 2); ctx.stroke();
      const q = Math.max(2, Math.round(s * 0.7));                          // heller Kern als Pixel (spart einen Kreis je Teilchen)
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - q / 2), Math.round(y - q / 2), q, q);
      break;
    }
    case 'muenze': { const b = Math.abs(Math.cos(d)); ctx.fillStyle = '#7a5a10'; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, s * b), s, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = t.farbe; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, s * 0.75 * b), s * 0.75, 0, 0, Math.PI * 2); ctx.fill(); break; }
    case 'tropfen': ctx.fillStyle = t.farbe; ctx.beginPath(); ctx.arc(x, y, s * 0.7, 0, Math.PI); ctx.lineTo(x, y - s * 1.3); ctx.closePath(); ctx.fill(); break;
    case 'stern': ctx.fillStyle = t.farbe; sternPfad(ctx, x, y, s * 1.2, 4, d, 0.35); ctx.fill(); break;
    case 'knochen': ctx.save(); ctx.translate(x, y); ctx.rotate(d); ctx.fillStyle = t.farbe; ctx.fillRect(-s, -s * 0.25, s * 2, s * 0.5); kreis(ctx, -s, 0, s * 0.4, t.farbe); kreis(ctx, s, 0, s * 0.4, t.farbe); ctx.restore(); break;
    case 'seele': ctx.fillStyle = t.farbe; ctx.beginPath(); ctx.arc(x, y, s * 0.8, Math.PI, 0); ctx.lineTo(x, y + s * 1.6); ctx.closePath(); ctx.fill(); break;
    case 'splitter': ctx.save(); ctx.translate(x, y); ctx.rotate(d); poly(ctx, [[0, -s * 1.2], [s * 0.5, 0], [0, s * 1.2], [-s * 0.5, 0]], t.farbe); ctx.restore(); break;
    case 'blase': ctx.strokeStyle = t.farbe; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, Math.PI * 2); ctx.stroke(); break;
    default: ctx.fillStyle = t.farbe; ctx.fillRect(Math.round(x - g / 2), Math.round(y - g / 2), Math.round(g), Math.round(g));
  }
}

// =====================================================================
// Meisterkünste: Bilder der Bausteine
// =====================================================================

const P = (e, T, camX, camY, x = e.x, y = e.y) => [x * T - camX, y * T - camY];

/** Riesenschwert (Klingenwall). */
function riesenschwert(ctx, x, y, T, farben, alpha) {
  ctx.globalAlpha = alpha;
  polyRand(ctx, [[x, y], [x - T * 0.28, y - T * 0.5], [x - T * 0.28, y - T * 2.6], [x + T * 0.28, y - T * 2.6], [x + T * 0.28, y - T * 0.5]], farben[0], 2);
  poly(ctx, [[x, y - T * 0.1], [x - T * 0.08, y - T * 0.5], [x - T * 0.08, y - T * 2.5], [x + T * 0.02, y - T * 2.5]], farben[1]);
  ctx.fillStyle = DUNKEL; ctx.fillRect(x - T * 0.62, y - T * 2.75, T * 1.24, T * 0.22);
  ctx.fillStyle = '#c8a040'; ctx.fillRect(x - T * 0.58, y - T * 2.72, T * 1.16, T * 0.15);
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - T * 0.1, y - T * 3.4, T * 0.2, T * 0.68);
  kreis(ctx, x, y - T * 3.45, T * 0.14, '#ffd040');
  ctx.globalAlpha = 1;
}

/** Ein fallendes Ding des Regens (Schwert, Eis, Stern, Münze, Blut, Feder). */
function fallendesDing(ctx, ding, x, y, T, farben, dreh, time) {
  switch (ding) {
    case 'schwert': riesenschwert(ctx, x, y, T, farben, 1); break;
    case 'eis': ctx.beginPath(); for (const d of [-0.2, 0.12]) { ctx.moveTo(x + d * T, y - T * 1); ctx.lineTo(x + d * T, y - T * 2.4); } ctx.globalAlpha = 0.7; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.05); ctx.stroke(); ctx.globalAlpha = 1;   // Fallstreifen
      glow(ctx, x, y, T * 0.8, farben[1], 0.5); polyRand(ctx, [[x, y + T * 0.3], [x - T * 0.35, y - T * 0.3], [x - T * 0.15, y - T * 0.9], [x + T * 0.3, y - T * 0.7], [x + T * 0.35, y - T * 0.1]], farben[0], 1.5); poly(ctx, [[x, y + T * 0.15], [x - T * 0.15, y - T * 0.6], [x + T * 0.05, y - T * 0.5]], '#ffffff'); break;
    case 'stern': {                                                         // Sternschnuppe: spitzer Lichtschweif, Stern mit dunklem Rand
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6; poly(ctx, [[x - T * 0.22, y], [x + T * 1.6, y - T * 3.2], [x + T * 0.22, y]], farben[1]);
      ctx.globalAlpha = 0.9; poly(ctx, [[x - T * 0.08, y], [x + T * 1.4, y - T * 2.9], [x + T * 0.08, y]], '#ffffff');
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
      glow(ctx, x, y, T * 0.8, farben[1], 0.9);
      sternPfad(ctx, x, y, T * 0.38, 5, time * 9, 0.45); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(1, T * 0.07); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
      break;
    }
    case 'muenze': { const b = Math.abs(Math.cos(time * 10 + dreh)); ctx.fillStyle = '#6a4a10'; ctx.beginPath(); ctx.ellipse(x, y, Math.max(1, T * 0.32 * b), T * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = farben[0]; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, T * 0.26 * b), T * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = farben[1]; ctx.fillRect(x - T * 0.1 * b, y - T * 0.15, Math.max(1, T * 0.08), T * 0.08); glow(ctx, x, y, T * 0.5, farben[1], 0.5); break; }
    case 'blut': glow(ctx, x, y, T * 0.5, farben[1], 0.6); ctx.fillStyle = farben[0]; ctx.beginPath(); ctx.arc(x, y, T * 0.18, 0, Math.PI); ctx.lineTo(x, y - T * 0.55); ctx.closePath(); ctx.fill(); break;
    case 'feder': {                                                         // brennende Phönixfeder mit dunklem Rand und Flammenspitze
      glow(ctx, x, y, T * 0.7, farben[0], 0.8);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 6 + dreh) * 0.7);
      polyRand(ctx, [[-T * 0.45, 0], [-T * 0.1, -T * 0.16], [T * 0.4, -T * 0.08], [T * 0.5, 0], [T * 0.4, T * 0.08], [-T * 0.1, T * 0.16]], farben[0], 1);
      ctx.fillStyle = farben[1]; ctx.fillRect(-T * 0.4, -1, T * 0.85, 2);
      poly(ctx, [[T * 0.35, -T * 0.1], [T * 0.75 + Math.sin(time * 25 + dreh) * T * 0.1, 0], [T * 0.35, T * 0.1]], '#ffe070');
      ctx.restore(); break;
    }
    default: kreis(ctx, x, y, T * 0.25, farben[0]);
  }
}

Object.assign(EFFEKT_BILDER, {
  k_regen(ctx, e, T, camX, camY, time) {
    if (KRIEGER_REGEN_BILD.has(e.ding)) return kriegerRegen(ctx, e, T, camX, camY, time);   // Schwerter, Knochen, Sternenklingen, Blut, Münzen (unten)
    for (const d of e.tropfen) {
      const t = e.t - d.t0;
      if (t < 0) continue;
      const [x, y] = P(e, T, camX, camY, d.x, d.y);
      if (!d.knall) {
        const f = Math.min(1, t / e.fall), h = (1 - f * f) * T * (e.ding === 'schwert' ? 9 : 7);
        ctx.globalAlpha = 0.25 + f * 0.4; ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.05);   // wo es einschlägt
        ctx.beginPath(); ctx.ellipse(x, y, T * 0.55 * f, T * 0.3 * f, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
        fallendesDing(ctx, e.ding, x + (e.ding === 'stern' ? h * 0.45 : 0), y - h, T, e.farben, d.dreh, time);
      } else if (e.ding === 'schwert') {                                  // steckt im Boden und verblasst
        const f = Math.max(0, 1 - (t - e.fall) / 0.6);
        if (f > 0) riesenschwert(ctx, x, y + T * 0.6, T, e.farben, f);
      }
    }
  },
  // k_stacheln, k_saeulen, k_schnitt, k_welle, k_kreis: im Krieger-Abschnitt unten
  k_wesen(ctx, e, T, camX, camY, time) {
    const k = e.t / e.dauer, f = Math.max(0, Math.min(1, e.t / 0.2) * Math.min(1, (e.dauer - e.t) / 0.25));   // nie negativ (sonst negativer Radius beim Auge)
    if (e.ding === 'phoenix') return phoenixBild(ctx, e, T, camX, camY, time);   // eigene Flugbahn und Silhouette (unten)
    if (KRIEGER_WESEN[e.ding]) return KRIEGER_WESEN[e.ding](ctx, e, T, camX, camY, time);   // Drache, Schlangen, Dämonenfürst (unten)
    if (e.ding === 'auge') return augeBild(ctx, e, T, camX, camY, time, f);   // riesiges Auge am Himmel über dem Ziel (unten)
    for (const w of e.viele) {                                            // Schwarm
      if (w.weg || e.t < w.t0) continue;
      const [x, y] = P(e, T, camX, camY, w.x, w.y), r = T * 0.32, a = Math.atan2(w.vy, w.vx);
      glow(ctx, x, y, T * 0.8, e.farben[1], 0.6 * f);
      ctx.globalAlpha = f;
      if (e.ding === 'fledermaus') {                                      // große Fledermaus mit Nachbild (im Sturzflug weiter hinten)
        const v = Math.hypot(w.vx, w.vy) || 1, nb = Math.min(T * 0.8, v * T * 0.04);
        fledermaus(ctx, x - (w.vx / v) * nb, y - (w.vy / v) * nb, r * 1.5, time * 30 + w.t0 * 40 - 1.2, e.farben, f * 0.3);
        fledermaus(ctx, x, y, r * 1.7, time * 30 + w.t0 * 40, e.farben, f);
      }
      else geist(ctx, x, y, r * 1.15, a, time, e.farben, f);             // Geister (Seelenflut)
      ctx.globalAlpha = 1;
    }
  },
  k_wirbel(ctx, e, T, camX, camY, time) {
    const [x, y] = P(e, T, camX, camY), k = e.t / e.dauer, f = Math.min(1, e.t / 0.25) * Math.min(1, (e.dauer - e.t) / 0.25), R = e.r * T;
    if (e.ding === 'schwarzloch') return schwarzlochBild(ctx, e, T, camX, camY, time);   // Akkretionsscheibe, Sog, Lichtkrümmung (unten)
    if (e.ding === 'tornado') return tornadoBild(ctx, e, T, camX, camY, time, Math.max(0, f));
    if (e.ding === 'schneesturm') return schneesturmBild(ctx, e, T, camX, camY, time, Math.max(0, f));
    if (e.ding === 'schlund') {
      glow(ctx, x, y, R * 1.3, e.farben[0], 0.8 * f);
      ctx.globalAlpha = f; ctx.fillStyle = '#1a0000'; ctx.beginPath(); ctx.ellipse(x, y, R * 0.8, R * 0.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = e.farben[1]; ctx.beginPath(); ctx.ellipse(x, y, R * 0.6, R * 0.28, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2 + time, fx = x + Math.cos(w) * R * 0.8, fy = y + Math.sin(w) * R * 0.4, h = T * (0.8 + 0.5 * Math.sin(time * 15 + i)); poly(ctx, [[fx - T * 0.2, fy], [fx, fy - h], [fx + T * 0.2, fy]], i % 2 ? e.farben[1] : e.farben[0]); }
      ctx.globalAlpha = 1;
      return;
    }
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';   // sonstige Wirbel: Trichter aus Bögen
    const hoch = 1.5;
    for (let i = 0; i < 9; i++) {
      const h = i / 8, rr = R * (0.35 + h * 0.75), yy = y - h * T * hoch;
      ctx.globalAlpha = 0.45 * f; ctx.strokeStyle = i % 2 ? e.farben[0] : e.farben[1]; ctx.lineWidth = Math.max(2, T * 0.14);
      ctx.beginPath(); ctx.ellipse(x + Math.sin(time * 3 + h * 3) * T * 0.3, yy, rr, rr * 0.3, 0, time * 9 + i, time * 9 + i + 3.6); ctx.stroke();
    }
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  },
  k_gewitter(ctx, e, T, camX, camY, time) {
    for (const s of e.schlaege) {
      const t = e.t - s.t0;
      if (t < -0.12 || t > 0.3) continue;
      const [x, y] = P(e, T, camX, camY, s.x, s.y);
      if (t < 0) { ctx.globalAlpha = 0.5; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(1, T * 0.05); ctx.beginPath(); ctx.ellipse(x, y, T * 0.6, T * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; continue; }
      const f = 1 - t / 0.3, b = s.gross ? 2.5 : 1;
      const pts = [[x, y - T * 10]];
      for (let i = 1; i < 8; i++) pts.push([x + Math.sin(i * 7.3 + s.x * 3) * T * 0.6 * b, y - T * 10 + (T * 10 * i) / 8]);
      pts.push([x, y]);
      const [gx, gy] = pts[4], gs = Math.sin(s.x * 5) > 0 ? 1 : -1;      // ein Seitenast zweigt ab
      const pfad = () => { ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.moveTo(gx, gy); ctx.lineTo(gx + gs * T * 0.9 * b, gy + T * 1.1); ctx.lineTo(gx + gs * T * 1.4 * b, gy + T * 2.4); };
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      pfad(); ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.55 * b); ctx.stroke();   // dunkler Rand: sichtbar auch auf hellem Gras
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      for (const [farbe, br] of [[e.farben[0], 0.4 * b], [e.farben[1], 0.16 * b], ['#ffffff', 0.06 * b]]) { ctx.globalAlpha = f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * br); pfad(); ctx.stroke(); }
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
      glow(ctx, x, y, T * 1.4 * b, e.farben[1], f);
      if (t < 0.06) glow(ctx, x, y, T * 2.2 * b, '#ffffff', 1);           // Einschlag-Blitz
    }
  },
  k_strahl(ctx, e, T, camX, camY, time) {
    const f = Math.max(0, Math.min(1, e.t / 0.12) * Math.min(1, (e.dauer - e.t) / 0.2));
    if (e.ding === 'prisma') prismaKern(ctx, e, T, camX, camY, time, f);     // Himmelsstrahl fällt ins Riesenprisma
    if (e.ding === 'laser') laserSpur(ctx, e, T, camX, camY, time, f);       // glühende Brandspur, wo der Blick war
    const op = ctx.globalCompositeOperation;
    const himmel = e.ding === 'himmel', saat = Math.floor(time * 20);      // die Blitzsäule zuckt 20-mal je Sekunde
    strahlLinien(e).forEach(([x0, y0, x1, y1], i) => {
      const a = [x0 * T - camX, y0 * T - camY], b = [x1 * T - camX, y1 * T - camY];
      const farbe = e.ding === 'prisma' ? BOGEN[i % BOGEN.length] : e.farben[0];   // feste Regenbogenfarben (keine wechselnden hsl-Farben)
      const breit = himmel ? 1.6 : e.ding === 'laser' ? 0.7 : 0.45;
      const pfad = () => { if (himmel) blitzPfad(ctx, a[0], a[1], b[0], b[1], 9, T * 0.5, saat); else { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'source-over'; pfad(); ctx.globalAlpha = 0.45 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * breit * 1.3); ctx.stroke();   // dunkler Rand
      ctx.globalCompositeOperation = 'lighter';
      for (const [fb, br, al] of [[farbe, breit, 0.5], [e.farben[1], breit * 0.45, 0.85], ['#ffffff', breit * 0.15, 1]]) { ctx.globalAlpha = al * f; ctx.strokeStyle = fb; ctx.lineWidth = Math.max(1, T * br * (0.85 + 0.15 * Math.sin(time * 40 + i))); pfad(); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      glow(ctx, b[0], b[1], T * breit * 2.2, farbe, f);
      if (himmel) glow(ctx, b[0], b[1], T * 3.5, '#ffffff', f * (0.6 + 0.4 * Math.sin(time * 50)));
    });
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  },
  k_haende(ctx, e, T, camX, camY, time) {
    for (const o of e.orte) {
      const t = e.t - o.t0;
      if (t < 0 || t > 1.05) continue;
      const [x, y] = P(e, T, camX, camY, o.x, o.y), auf = Math.min(1, t / 0.15), ab = t > 0.8 ? 1 - (t - 0.8) / 0.25 : 1, h = T * 1.1 * auf * ab, zu = t > 0.55 ? 1 : 0;
      ctx.fillStyle = 'rgba(20,10,10,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, T * 0.55, T * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      if (h <= 1) continue;
      if (e.ding === 'ranke') {
        ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(2, T * 0.12); ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * T * 0.25, y); ctx.bezierCurveTo(x + i * T * 0.6, y - h * 0.4, x - i * T * (0.2 + zu * 0.3), y - h * 0.7, x + i * T * 0.1 * (1 - zu), y - h); ctx.stroke(); }
        kreis(ctx, x, y - h, T * 0.12, e.farben[1]);
      } else {                                                            // Knochenhand: Unterarm, Handfläche, fünf Finger
        ctx.fillStyle = e.farben[0];
        ctx.fillRect(x - T * 0.08, y - h * 0.6, T * 0.16, h * 0.6);
        ctx.fillRect(x - T * 0.25, y - h * 0.8, T * 0.5, T * 0.22);
        for (let i = 0; i < 5; i++) { const fx = x - T * 0.24 + i * T * 0.12, kr = zu ? 0.5 : 1; ctx.fillRect(fx, y - h * 0.8 - T * 0.32 * kr, T * 0.07, T * 0.32 * kr); if (zu) ctx.fillRect(fx, y - h * 0.8 - T * 0.16, T * 0.12 * (i < 2 ? 1 : -1) + T * 0.07, T * 0.06); }
        ctx.fillStyle = e.farben[1]; ctx.fillRect(x - T * 0.25, y - h * 0.8, T * 0.5, T * 0.05);
      }
      if (t < 0.15) glow(ctx, x, y, T * 0.8, e.farben[1], 1 - t / 0.15);
    }
  },
});

// =====================================================================
// Meisterkünste der Krieger: Riesenhiebe, aufgerissener Boden, Lavaspalten, Drache, Schlangen, Dämonenfürst,
// Eiszacken, Grabsteine, Feuersäulen, Wellen, Blitzschwerter, Schwerter-, Knochen- und Sternklingenregen.
// Kontrast auf hellem Gras: erst ein dunkler Umriss, darüber die Farbe, dann ein heller Kern.
// =====================================================================

/** Pfad einer Linse (spitz zulaufender Schnitt) von (x0, y0) nach (x1, y1), in der Mitte b zu jeder Seite. */
function linse(ctx, x0, y0, x1, y1, b) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * b * 2, ny = (dx / l) * b * 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;   // Kontrollpunkt doppelt so weit: Bauch genau b
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx + nx, my + ny, x1, y1); ctx.quadraticCurveTo(mx - nx, my - ny, x0, y0); ctx.closePath();
}
/** Riesenhieb als Linse: dunkler Rand, Farbe, Leuchtkern, weiße Schneide; blitz = kurz alles weiß. */
function hiebLinse(ctx, x0, y0, x1, y1, b, farben, al, blitz = 0) {
  if (b < 0.5 || al <= 0) return;
  const op = ctx.globalCompositeOperation;
  ctx.globalAlpha = 0.75 * al; ctx.fillStyle = DUNKEL; linse(ctx, x0, y0, x1, y1, b * 1.3 + 2); ctx.fill();
  ctx.globalAlpha = al; ctx.fillStyle = farben[0]; linse(ctx, x0, y0, x1, y1, b); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = farben[1]; linse(ctx, x0, y0, x1, y1, b * 0.6); ctx.fill();
  ctx.globalCompositeOperation = op; ctx.fillStyle = '#ffffff'; linse(ctx, x0, y0, x1, y1, b * 0.22); ctx.fill();
  if (blitz > 0) { ctx.globalAlpha = Math.min(1, blitz); linse(ctx, x0, y0, x1, y1, b * 1.25); ctx.fill(); }
  ctx.globalAlpha = 1;
}
/** Pfad einer Sichel: Bogen um (x, y) von w0 bis w1, an beiden Enden spitz, in der Mitte dick breit. */
function sichel(ctx, x, y, w0, w1, R, dick) {
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) { const w = w0 + ((w1 - w0) * i) / 20, px = x + Math.cos(w) * R, py = y + Math.sin(w) * R * 0.8; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
  for (let i = 20; i >= 0; i--) { const q = i / 20, w = w0 + (w1 - w0) * q, rr = Math.max(0, R - dick * Math.sin(Math.PI * q)); ctx.lineTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr * 0.8); }
  ctx.closePath();
}
function hiebSichel(ctx, x, y, w0, w1, R, dick, farben, al, blitz = 0) {
  if (dick < 0.5 || al <= 0 || R <= 0) return;
  const op = ctx.globalCompositeOperation;
  ctx.globalAlpha = 0.75 * al; ctx.fillStyle = DUNKEL; sichel(ctx, x, y, w0 - 0.04, w1 + 0.04, R + 2, dick * 1.35 + 4); ctx.fill();
  ctx.globalAlpha = al; ctx.fillStyle = farben[0]; sichel(ctx, x, y, w0, w1, R, dick); ctx.fill();
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = farben[1]; sichel(ctx, x, y, w0, w1, R - dick * 0.08, dick * 0.6); ctx.fill();
  ctx.globalCompositeOperation = op; ctx.fillStyle = '#ffffff'; sichel(ctx, x, y, w0, w1, R - 1, dick * 0.2); ctx.fill();
  if (blitz > 0) { ctx.globalAlpha = Math.min(1, blitz); sichel(ctx, x, y, w0, w1, R + 1, dick * 1.1); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/** Der Blutmond (Blutklinge): steigt auf, roter Schein, Krater, Schatten-Sichel. */
function blutmond(ctx, e, T, camX, camY) {
  const auf = Math.min(1, e.t / 0.35), al = Math.max(0, auf * Math.min(1, (e.dauer - e.t) / 0.3));
  if (al <= 0) return;
  const [mx, my] = P(e, T, camX, camY, e.x - 1.6, e.y - 3.2 - auf * 1.6), r = T * 1.3;
  glow(ctx, mx, my, r * 3.4, '#ff2040', 0.9 * al);
  ctx.globalAlpha = al;
  kreis(ctx, mx, my, r + 2, DUNKEL); kreis(ctx, mx, my, r, '#c81830'); kreis(ctx, mx - r * 0.25, my - r * 0.2, r * 0.55, '#ff5a6a');
  kreis(ctx, mx + r * 0.3, my + r * 0.3, r * 0.17, '#8a0c1c'); kreis(ctx, mx - r * 0.4, my + r * 0.35, r * 0.11, '#8a0c1c');
  kreis(ctx, mx + r * 0.48, my - r * 0.28, r * 0.9, 'rgba(36,0,8,0.88)');   // Schatten: Sichelmond
  ctx.globalAlpha = 1;
}
/** Riesiger Geisterhammer (Donnerhammer). (x, y) = Unterkante des Kopfes. */
function riesenhammer(ctx, x, y, T, farben, al) {
  if (al <= 0) return;
  glow(ctx, x, y - T * 0.5, T * 1.8, farben[0], 0.55 * al);
  ctx.globalAlpha = al;
  ctx.fillStyle = DUNKEL; ctx.fillRect(x - T * 0.15, y - T * 4.3, T * 0.3, T * 3.4);
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x - T * 0.09, y - T * 4.25, T * 0.18, T * 3.3);
  polyRand(ctx, [[x - T * 1.1, y], [x - T * 1.2, y - T * 1.05], [x + T * 1.2, y - T * 1.05], [x + T * 1.1, y]], '#8c8c9c', 2);
  ctx.fillStyle = farben[0]; ctx.fillRect(x - T * 1.16, y - T * 0.64, T * 2.32, T * 0.22);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - T * 1.05, y - T * 0.98, T * 2.1, Math.max(1, T * 0.08));
  ctx.strokeStyle = farben[1]; ctx.lineWidth = Math.max(1, T * 0.08); ctx.lineJoin = 'round';   // Blitzrune
  ctx.beginPath(); ctx.moveTo(x + T * 0.1, y - T * 1); ctx.lineTo(x - T * 0.15, y - T * 0.55); ctx.lineTo(x + T * 0.12, y - T * 0.5); ctx.lineTo(x - T * 0.1, y - T * 0.05); ctx.stroke();
  ctx.globalAlpha = 1;
}
/** Riesige Eisklinge (Frostklinge), Spitze nach unten bei (x, y). */
function eisklinge(ctx, x, y, T, farben, al) {
  if (al <= 0) return;
  ctx.globalAlpha = al;
  polyRand(ctx, [[x, y], [x - T * 0.42, y - T * 0.8], [x - T * 0.36, y - T * 3.6], [x + T * 0.36, y - T * 3.6], [x + T * 0.42, y - T * 0.8]], farben[0], 2);
  poly(ctx, [[x + T * 0.05, y - T * 0.4], [x + T * 0.3, y - T * 0.85], [x + T * 0.26, y - T * 3.4], [x + T * 0.1, y - T * 3.4]], 'rgba(30,70,140,0.35)');
  poly(ctx, [[x, y - T * 0.15], [x - T * 0.16, y - T * 0.8], [x - T * 0.12, y - T * 3.5], [x + T * 0.02, y - T * 3.5]], '#ffffff');
  polyRand(ctx, [[x - T * 0.95, y - T * 3.55], [x - T * 0.5, y - T * 3.9], [x + T * 0.5, y - T * 3.9], [x + T * 0.95, y - T * 3.55], [x, y - T * 3.45]], '#e0f6ff', 1.5);
  ctx.fillStyle = DUNKEL; ctx.fillRect(x - T * 0.13, y - T * 4.65, T * 0.26, T * 0.8);
  ctx.fillStyle = '#4a6a8a'; ctx.fillRect(x - T * 0.08, y - T * 4.6, T * 0.16, T * 0.7);
  kreis(ctx, x, y - T * 4.72, T * 0.16, '#ffffff');
  ctx.globalAlpha = 1;
}
/** Die Geistersense selbst an der Spitze des Bogens: Stiel von dir aus, Klinge zeigt in Drehrichtung. */
function geistersense(ctx, x, y, w, R, T, farben, al, dir = 1) {
  if (al <= 0) return;
  const ex = x + Math.cos(w) * R * 0.95, ey = y + Math.sin(w) * R * 0.76;
  ctx.globalAlpha = al; ctx.lineCap = 'round';
  ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.24); ctx.beginPath(); ctx.moveTo(x, y - T * 0.3); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = '#6a4a7a'; ctx.lineWidth = Math.max(1, T * 0.12); ctx.stroke();
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(w + (Math.PI / 2) * dir); if (dir < 0) ctx.scale(1, -1);   // gegenläufig: Klinge gespiegelt
  const k = T * 1.7;
  polyRand(ctx, [[0, -T * 0.16], [k * 0.5, -T * 0.4], [k, -T * 0.12], [k * 1.2, T * 0.4], [k * 0.62, T * 0.04], [0, T * 0.16]], farben[0], 2);
  poly(ctx, [[0, -T * 0.05], [k * 0.55, -T * 0.25], [k * 1.08, T * 0.18], [k * 0.6, -T * 0.06]], farben[1]);
  ctx.restore();
  glow(ctx, ex, ey, T * 1.5, farben[1], al);
}

/** Flammenzunge mit dunklem Rand (Feuersäulen, Lava). */
function flammenzunge(ctx, x, y, H, b, farben, ph, al) {
  if (H < 1 || b < 0.5 || al <= 0) return;
  const w1 = Math.sin(ph * 17) * b * 0.25, w2 = Math.sin(ph * 23 + 1) * b * 0.3;
  const form = (s) => [[x - b * s, y], [x - b * 0.9 * s + w1, y - H * 0.35], [x - b * 0.35 * s + w2, y - H * 0.7], [x + w1 * 0.5, y - H * (0.7 + 0.3 * s)], [x + b * 0.4 * s - w2, y - H * 0.6], [x + b * 0.85 * s - w1, y - H * 0.3], [x + b * s, y]];
  ctx.globalAlpha = al;
  polyRand(ctx, form(1), farben[0], 1.5);
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  poly(ctx, form(0.6), farben[1]);
  ctx.globalCompositeOperation = op;
  poly(ctx, form(0.25), '#ffffff');
  ctx.globalAlpha = 1;
}
/** Eiszacke mit Facetten, Lichtkante und Glitzern an der Spitze. */
function eiszacke(ctx, x, y, h, b, farben, t) {                         // Schatten: alle auf einmal in k_stacheln
  polyRand(ctx, [[x - b, y], [x - b * 0.55, y - h * 0.6], [x - b * 0.1, y - h], [x + b * 0.5, y - h * 0.7], [x + b, y]], farben[0], 1.5);
  poly(ctx, [[x + b * 0.05, y], [x - b * 0.1, y - h], [x + b * 0.5, y - h * 0.7], [x + b, y]], 'rgba(30,70,140,0.32)');
  poly(ctx, [[x - b * 0.6, y], [x - b * 0.4, y - h * 0.6], [x - b * 0.12, y - h * 0.95], [x - b * 0.2, y - h * 0.5]], farben[1]);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - b * 0.32, y - h * 0.85, Math.max(1, b * 0.12), h * 0.5);
  if (t < 0.3) { ctx.fillStyle = '#ffffff'; sternPfad(ctx, x - b * 0.1, y - h, b * (1 - t / 0.3), 4, 0.4, 0.2); ctx.fill(); }
}
/** Grabstein: wächst aus dem Boden, kippt, zittert grün leuchtend und zerbirst. */
function grabstein(ctx, x, y, T, s, t, farben, time) {
  ctx.globalAlpha = 0.55; ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.ellipse(x, y, T * 0.6, T * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  if (t > 0.6) { const q = 1 - (t - 0.6) / 0.25; glow(ctx, x, y - T * 0.6, T * 1.2 * q, farben[1], q); return; }
  const auf = Math.max(0.05, Math.min(1, t / 0.12)), h = T * 1.3, b = T * 0.42, wack = t > 0.42 ? Math.sin(time * 45) * T * 0.04 : 0;
  ctx.save(); ctx.translate(x + wack, y); ctx.rotate(s.kipp * Math.min(1, t / 0.3)); ctx.scale(1, auf);
  for (const [farbe, d] of [[DUNKEL, 2], [farben[0], 0]]) {
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.moveTo(-b - d, d); ctx.lineTo(-b - d, -h + b); ctx.arc(0, -h + b, b + d, Math.PI, 0); ctx.lineTo(b + d, d); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(-b * 0.8, -h + b * 0.6, b * 0.28, h - b);
  ctx.fillStyle = DUNKEL; ctx.fillRect(-T * 0.04, -h + b * 0.45, T * 0.08, T * 0.5); ctx.fillRect(-T * 0.15, -h + b * 0.75, T * 0.3, T * 0.08);   // Kreuz
  ctx.fillStyle = '#5a7a3a'; ctx.fillRect(-b, -T * 0.16, b * 0.9, T * 0.16);   // Moos
  ctx.restore();
  if (t > 0.38) glow(ctx, x, y - h * 0.6, T * 0.9, farben[1], Math.min(1, (t - 0.38) * 3));   // grünes Geisterlicht, gleich zerbirst er
}

// ---------------- Wesen der Krieger ----------------

/** Flügel des Drachen (Seitenansicht): Knochenarm, drei Finger, Flughaut. */
function drachenFluegel(ctx, s, phase, farbe, knochen) {
  const hoch = -(1.4 + phase * 0.7) * s;
  const sh = [s * 0.5, -s * 0.05], el = [s * 0.15, hoch * 0.6], tip = [-s * 0.7, hoch], f1 = [-s * 1.15, hoch * 0.5], f2 = [-s * 0.95, hoch * 0.12];
  polyRand(ctx, [sh, el, tip, [-s * 0.6, hoch * 0.62], f1, [-s * 0.7, hoch * 0.28], f2, [-s * 0.25, -s * 0.05]], farbe, 2);
  ctx.strokeStyle = knochen; ctx.lineWidth = Math.max(1, s * 0.05); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(tip[0], tip[1]); ctx.moveTo(el[0], el[1]); ctx.lineTo(f1[0], f1[1]); ctx.moveTo(el[0], el[1]); ctx.lineTo(f2[0], f2[1]); ctx.stroke();
}
/** Feuerkegel von (ax, ay) nach (bx, by), am Ende b breit: dunkler Rand, Glut, heller Kern, flackert. */
function feuerKegel(ctx, ax, ay, bx, by, b, farben, al, time) {
  const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l, fl = 0.85 + 0.15 * Math.sin(time * 37);
  const kegel = (q, lang) => { const ex = ax + (bx - ax) * lang, ey = ay + (by - ay) * lang, w = b * q * fl; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex + nx * w, ey + ny * w); ctx.quadraticCurveTo(ex + (bx - ax) / l * w * 0.9, ey + (by - ay) / l * w * 0.9, ex - nx * w, ey - ny * w); ctx.closePath(); ctx.fill(); };
  ctx.globalAlpha = 0.3 * al; ctx.fillStyle = DUNKEL; kegel(1.15, 1.04);
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (const [farbe, q, lang, a] of [[farben[0], 1, 1, 0.75], ['#ff8a20', 0.7, 0.92, 0.8], [farben[1], 0.42, 0.8, 0.9], ['#ffffff', 0.16, 0.6, 1]]) { ctx.globalAlpha = a * al; ctx.fillStyle = farbe; kegel(q, lang); }
  ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  glow(ctx, bx, by, b * 1.6, farben[1], 0.8 * al);
}
function drache(ctx, e, T, camX, camY, time) {
  if (e.kx == null) return;
  const f = Math.max(0, Math.min(1, e.t / 0.2) * Math.min(1, (e.dauer - e.t) / 0.25));
  if (f <= 0) return;
  const [x, y] = P(e, T, camX, camY, e.kx, e.ky), [sx, sy] = P(e, T, camX, camY, e.bx, e.by), [cx, cy] = P(e, T, camX, camY, e.px, e.py);
  const s = T * 1.5 * (e.werte?.gross ?? 1), ang = e.ang ?? 0, fs = Math.cos(ang) < 0 ? -1 : 1, rund = e.t < e.flug;
  const flug = rund ? Math.sin(time * 13) : Math.sin(time * 7) * 0.6;    // im Rundflug schlagen die Flügel schnell, beim Feueratem hält er sich in der Luft
  if (rund && e.w0 != null) {                                            // glühende Spur am Boden: dort, wo er schon war
    const R = (e.rund ?? 2.6) * T, we = e.w0 + (e.t / e.flug) * Math.PI * 2, op = ctx.globalCompositeOperation;
    ctx.lineCap = 'round';
    for (const [farbe, b, a] of [[DUNKEL, 0.42, 0.35], [e.farben[0], 0.26, 0.7], [e.farben[1], 0.1, 0.9]]) {
      ctx.globalCompositeOperation = farbe === DUNKEL ? op : 'lighter'; ctx.globalAlpha = a * f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b);
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.62, R * 0.5, 0, Math.max(e.w0, we - 4), we); ctx.stroke();
    }
    ctx.globalCompositeOperation = op;
  }
  ctx.globalAlpha = 0.35 * f; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(sx, sy, s * 1.6, s * 0.4, 0, 0, Math.PI * 2); ctx.fill();   // Schatten am Boden
  glow(ctx, x, y, s * 2.6, e.farben[0], 0.6 * f);
  const dicke = (i) => s * 0.3 * (1 - i / 15), glied = (i) => s * 0.95 - s * 0.19 * i * (1.9 - i / 15), welle = (i) => Math.sin(time * 9 - i * 0.6) * s * 0.18 * (0.3 + i / 10);   // Glieder rücken zum Schwanz hin enger
  const kh = welle(0), mx = s * 1.85, my = kh * fs, ca = Math.cos(ang), sa = Math.sin(ang);
  const maulX = x + mx * ca - my * sa, maulY = y + mx * sa + my * ca;    // Maul in Bildpunkten (für den Feueratem)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (fs < 0) ctx.scale(1, -1);
  ctx.globalAlpha = f;
  drachenFluegel(ctx, s, -flug * 0.6, '#4a0814', '#8a2030');               // hinterer Flügel
  for (let pass = 0; pass < 2; pass++) for (let i = 13; i >= 0; i--) kreis(ctx, glied(i), welle(i), dicke(i) + (pass ? 0 : 2), pass ? e.farben[0] : DUNKEL);   // Körper bis zur Schwanzspitze
  for (let i = 1; i < 12; i += 2) { const r = dicke(i); poly(ctx, [[glied(i) - s * 0.09, welle(i) - r * 0.7], [glied(i) + s * 0.02, welle(i) - r - s * 0.16], [glied(i) + s * 0.1, welle(i) - r * 0.7]], DUNKEL); kreis(ctx, glied(i), welle(i) + r * 0.45, r * 0.45, '#ff9a60'); }   // Rückenzacken, heller Bauch
  poly(ctx, [[glied(13), welle(13) - s * 0.05], [glied(13) - s * 0.35, welle(13) - s * 0.22], [glied(13) - s * 0.25, welle(13) + s * 0.12]], DUNKEL);   // Schwanzspitze
  drachenFluegel(ctx, s, flug, e.farben[0], '#ffd060');                    // vorderer Flügel
  const maul = s * (rund ? 0.12 + 0.08 * Math.sin(time * 20) : 0.3);      // beim Feueratem weit aufgerissen
  polyRand(ctx, [[s * 0.95, kh - s * 0.22], [s * 1.5, kh - s * 0.2], [s * 1.95, kh - s * 0.04], [s * 1.6, kh + s * 0.05], [s * 1.95, kh + s * 0.12 + maul], [s * 1.45, kh + s * 0.24], [s * 0.95, kh + s * 0.22]], e.farben[0], 2);   // Kopf mit offenem Maul
  polyRand(ctx, [[s * 1.1, kh - s * 0.18], [s * 0.6, kh - s * 0.62], [s * 1.28, kh - s * 0.2]], '#e8d8b0', 1.5);   // Hörner
  polyRand(ctx, [[s * 1.25, kh - s * 0.2], [s * 0.95, kh - s * 0.48], [s * 1.38, kh - s * 0.19]], '#e8d8b0', 1.2);
  poly(ctx, [[s * 1.55, kh + s * 0.04], [s * 1.6, kh + s * 0.12], [s * 1.65, kh + s * 0.04]], '#ffffff');   // Zahn
  kreis(ctx, s * 1.45, kh - s * 0.08, s * 0.07, '#ffe040');
  ctx.restore();
  if (rund) {                                                            // Atem auf den Boden, etwas nach innen
    const [ix, iy] = P(e, T, camX, camY, e.ix ?? e.bx, e.iy ?? e.by);
    feuerKegel(ctx, maulX, maulY, ix, iy, T * 0.55, e.farben, f * 0.85, time);
  } else if (e.t > e.flug + 0.2) {                                       // der große Feuerstrom nach vorn
    const [zx, zy] = odemZiel(e), [bx, by] = P(e, T, camX, camY, zx, zy), an = Math.min(1, (e.t - e.flug - 0.2) / 0.1) * f;
    feuerKegel(ctx, maulX, maulY, bx, by, T * 2.1, e.farben, an, time);
    glow(ctx, maulX, maulY, T * 1.2, '#ffffff', an);
  }
  glow(ctx, maulX, maulY, s * 0.5, '#ffe040', 0.5 * f);
  ctx.globalAlpha = 1;
}
function schlangen(ctx, e, T, camX, camY, time) {
  const f = Math.max(0, Math.min(1, e.t / 0.2) * Math.min(1, (e.dauer - e.t) / 0.25));
  if (f <= 0) return;
  for (const w of e.viele) {
    if (e.t < w.t0) continue;
    if (w.x0 != null) { const [lx, ly] = P(e, T, camX, camY, w.x0, w.y0); ctx.globalAlpha = 0.6 * f; ctx.fillStyle = '#140c04'; ctx.beginPath(); ctx.ellipse(lx, ly, T * 0.42, T * 0.17, 0, 0, Math.PI * 2); ctx.fill(); }   // Schlangenloch
    if (w.weg) continue;
    const [x, y] = P(e, T, camX, camY, w.x, w.y), r = T * 0.5, a = Math.atan2(w.vy, w.vx), ca = Math.cos(a), sa = Math.sin(a);
    const gx = (i) => x - ca * i * r * 0.62 - sa * Math.sin(time * 16 - i * 0.9) * r * 0.5 * Math.min(1, i / 2);
    const gy = (i) => y - sa * i * r * 0.62 + ca * Math.sin(time * 16 - i * 0.9) * r * 0.5 * Math.min(1, i / 2);
    ctx.globalAlpha = f;
    for (let pass = 0; pass < 3; pass++) {                                // Körper: dunkler Rand, Grün, Muster – je Lage ein Pfad (statt 18 einzelner Kreise)
      ctx.beginPath();
      for (let i = 7; i >= 1; i--) {
        const rr = Math.max(0, r * (0.62 - i * 0.055) * (pass === 2 ? 0.45 : 1) + (pass === 0 ? 1.5 : 0));
        if (pass === 2 && !(i % 2)) continue;
        ctx.moveTo(gx(i) + rr, gy(i)); ctx.arc(gx(i), gy(i), rr, 0, Math.PI * 2);
      }
      ctx.fillStyle = pass === 0 ? DUNKEL : pass === 1 ? e.farben[0] : e.farben[1]; ctx.fill();
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const auf = 0.22 + 0.22 * Math.sin(time * 20 + w.t0 * 30);
    polyRand(ctx, [[r * 1.1, -r * auf], [r * 0.3, -r * 0.55], [-r * 0.45, -r * 0.4], [-r * 0.45, r * 0.4], [r * 0.3, r * 0.55], [r * 1.1, r * auf], [r * 0.45, 0]], e.farben[0], 1.5);
    poly(ctx, [[r * 0.95, -r * auf * 0.9], [r * 0.88, -r * auf * 0.1], [r * 0.8, -r * auf * 0.9]], '#ffffff');   // Giftzähne
    poly(ctx, [[r * 0.95, r * auf * 0.9], [r * 0.88, r * auf * 0.1], [r * 0.8, r * auf * 0.9]], '#ffffff');
    kreis(ctx, r * 0.12, -r * 0.3, r * 0.13, '#ffe040'); kreis(ctx, r * 0.12, r * 0.3, r * 0.13, '#ffe040');
    ctx.fillStyle = DUNKEL; ctx.fillRect(r * 0.1, -r * 0.38, Math.max(1, r * 0.05), r * 0.16); ctx.fillRect(r * 0.1, r * 0.22, Math.max(1, r * 0.05), r * 0.16);
    if (Math.sin(time * 13 + w.t0 * 20) > 0) { ctx.strokeStyle = '#ff3050'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.beginPath(); ctx.moveTo(r * 0.6, 0); ctx.lineTo(r * 1.5, 0); ctx.lineTo(r * 1.7, -r * 0.15); ctx.moveTo(r * 1.5, 0); ctx.lineTo(r * 1.7, r * 0.15); ctx.stroke(); }   // Zunge
    ctx.restore();
    glow(ctx, x, y, T * 0.7, e.farben[1], 0.35 * f);
  }
  ctx.globalAlpha = 1;
}
function daemonenfuerst(ctx, e, T, camX, camY, time) {
  const f = Math.max(0, Math.min(1, e.t / 0.2) * Math.min(1, (e.dauer - e.t) / 0.25)), auf = Math.min(1, e.t / 0.35);
  const [x, y0] = P(e, T, camX, camY, e.px, e.py - 0.7), s = T * 2.3 * auf * (e.werte?.gross ?? 1), y = y0 - Math.sin(time * 4) * T * 0.12;   // schwebt
  if (s < 1 || f <= 0) return;
  const flap = (ti) => {                                                 // Flügelschlag um ti: hoch ausholen, hart herunterschlagen, zurückfedern
    const d = e.t - ti;
    if (d < -0.25 || d > 0.3) return 0;
    if (d < -0.03) return 0.6 * Math.sin(((d + 0.25) / 0.22) * (Math.PI / 2));
    if (d < 0.07) return 0.6 - ((d + 0.03) / 0.1) * 1.1;
    return -0.5 * (1 - (d - 0.07) / 0.23);
  };
  const schlag = flap(0.4) + flap(0.95) + Math.sin(time * 5) * 0.08;    // zwei große Schläge (Druckwellen), dazwischen ein leichtes Wogen
  glow(ctx, x, y - s * 0.4, s * 2.1, e.farben[1], 0.6 * f);
  ctx.globalAlpha = f;
  for (const i of [-1, 1]) {                                             // Schwingen mit Knochenfingern
    const sp = [x + i * s * 0.4, y - s * 0.5], el = [x + i * s * 1.0, y - s * (1.15 + schlag)], tip = [x + i * s * 1.9, y - s * (1.0 + schlag * 1.4)];
    const f1 = [x + i * s * 1.85, y - s * (0.35 + schlag * 0.6)], f2 = [x + i * s * 1.45, y + s * (0.15 - schlag * 0.3)], f3 = [x + i * s * 0.9, y + s * 0.35];
    polyRand(ctx, [sp, el, tip, [x + i * s * 1.55, y - s * (0.7 + schlag)], f1, [x + i * s * 1.4, y - s * (0.2 + schlag * 0.4)], f2, [x + i * s * 1.05, y + s * 0.05], f3, [x + i * s * 0.5, y]], e.farben[0], 2);
    ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.07); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sp[0], sp[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(tip[0], tip[1]); for (const q of [f1, f2, f3]) { ctx.moveTo(el[0], el[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke();
  }
  polyRand(ctx, [[x - s * 0.55, y + s * 0.1], [x - s * 0.45, y - s * 0.55], [x - s * 0.2, y - s * 0.75], [x + s * 0.2, y - s * 0.75], [x + s * 0.45, y - s * 0.55], [x + s * 0.55, y + s * 0.1]], '#14040a', 2);   // Schultern
  const kx = x, ky = y - s * 0.95;
  for (const i of [-1, 1]) polyRand(ctx, [[kx + i * s * 0.15, ky - s * 0.2], [kx + i * s * 0.5, ky - s * 0.55], [kx + i * s * 0.42, ky - s * 0.88], [kx + i * s * 0.3, ky - s * 0.5], [kx + i * s * 0.05, ky - s * 0.25]], '#3a1a20', 1.5);   // Hörner
  polyRand(ctx, [[kx - s * 0.22, ky + s * 0.1], [kx - s * 0.25, ky - s * 0.15], [kx, ky - s * 0.3], [kx + s * 0.25, ky - s * 0.15], [kx + s * 0.22, ky + s * 0.1], [kx, ky + s * 0.28]], '#14040a', 2);   // Kopf
  for (const i of [-1, 1]) { glow(ctx, kx + i * s * 0.1, ky - s * 0.02, s * 0.2, e.farben[1], f); ctx.globalAlpha = f; kreis(ctx, kx + i * s * 0.1, ky - s * 0.02, Math.max(1, s * 0.04), '#ffffff'); }   // glühende Augen
  ctx.globalAlpha = 1;
}
const KRIEGER_WESEN = { drache, schlange: schlangen, schwingen: daemonenfuerst };

// ---------------- Regen der Krieger ----------------

/** Fallendes Ding der Krieger: Riesenschwert, Knochen, Sternenklinge (sonst wie beim Magier). */
function kriegerDing(ctx, ding, x, y, T, farben, dreh, time, wink = Math.atan2(1, -0.45)) {
  if (ding === 'schwert') return riesenschwert(ctx, x, y, T, farben, 1);
  if (ding === 'knochen') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 9 + dreh);
    for (const [farbe, d] of [[DUNKEL, 2], [farben[0], 0]]) { ctx.fillStyle = farbe; ctx.fillRect(-T * 0.45 - d, -T * 0.08 - d, T * 0.9 + d * 2, T * 0.16 + d * 2); for (const [kx, ky] of [[-0.45, -0.1], [-0.45, 0.1], [0.45, -0.1], [0.45, 0.1]]) kreis(ctx, kx * T, ky * T, T * 0.12 + d, farbe); }
    ctx.restore(); return;
  }
  if (ding === 'sternklinge') {                                          // fällt schräg: Spitze voran, Stern am Griff, Schweif
    ctx.save(); ctx.translate(x, y); ctx.rotate(wink);
    glow(ctx, -T * 2.4, 0, T * 0.9, farben[1], 0.7); glow(ctx, -T * 3.2, 0, T * 0.6, farben[0], 0.5);
    polyRand(ctx, [[0, 0], [-T * 0.6, -T * 0.15], [-T * 1.6, -T * 0.1], [-T * 1.6, T * 0.1], [-T * 0.6, T * 0.15]], '#2a2050', 1.5);
    poly(ctx, [[-T * 0.1, 0], [-T * 0.6, -T * 0.07], [-T * 1.5, -T * 0.04], [-T * 1.5, T * 0.04], [-T * 0.6, T * 0.07]], farben[1]);
    ctx.fillStyle = '#ffffff'; sternPfad(ctx, -T * 1.8, 0, T * 0.32, 4, time * 6, 0.35); ctx.fill();
    ctx.restore(); return;
  }
  fallendesDing(ctx, ding, x, y, T, farben, dreh, time);
}
function kriegerRegen(ctx, e, T, camX, camY, time) {
  for (const d of e.tropfen) {
    const t = e.t - d.t0;
    if (t < 0) continue;
    const [x, y] = P(e, T, camX, camY, d.x, d.y);
    if (d.qx != null) { quellFlug(ctx, e, d, t, x, y, T, camX, camY, time); continue; }   // aus den Gräbern, aus dem Riss
    if (!d.knall) {
      const f = Math.min(1, t / e.fall), h = (1 - f * f) * T * (e.ding === 'schwert' ? 9 : 7), schraeg = e.ding === 'sternklinge' ? h * 0.45 : 0;
      ctx.globalAlpha = 0.2 + f * 0.35; ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y, T * 0.5 * f + 0.5, T * 0.22 * f + 0.5, 0, 0, Math.PI * 2); ctx.fill();   // Schatten wächst
      ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.05); ctx.beginPath(); ctx.ellipse(x, y, T * 0.62 * f + 0.5, T * 0.3 * f + 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.45; ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.06);   // Fallstreifen
      ctx.beginPath(); ctx.moveTo(x + schraeg * 1.4, y - h - T * 2.8); ctx.lineTo(x + schraeg, y - h - T * 0.6); ctx.stroke(); ctx.globalAlpha = 1;
      kriegerDing(ctx, e.ding, x + schraeg, y - h, T, e.farben, d.dreh, time);
    } else if (e.ding === 'schwert' || e.ding === 'sternklinge') {      // steckt im Boden, Risse drumherum, verblasst
      const s = t - e.fall, f = Math.max(0, 1 - s / 0.7);
      if (f <= 0) continue;
      ctx.globalAlpha = 0.7 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(1, T * 0.08); ctx.beginPath();
      for (let i = 0; i < 3; i++) { const w = d.dreh + i * 2.1; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(w) * T * 0.5, y + Math.sin(w) * T * 0.22); ctx.lineTo(x + Math.cos(w + 0.3) * T * 0.85, y + Math.sin(w + 0.3) * T * 0.36); }
      ctx.stroke(); ctx.globalAlpha = 1;
      if (s < 0.12) glow(ctx, x, y, T * 1.2, '#ffffff', 1 - s / 0.12);
      if (e.ding === 'schwert') riesenschwert(ctx, x, y + T * 0.6, T, e.farben, f);
      else { ctx.globalAlpha = f; kriegerDing(ctx, 'sternklinge', x, y + T * 0.3, T, e.farben, d.dreh, time); ctx.globalAlpha = 1; }
    }
  }
}
/** Regen mit Quelle: Knochen springen in hohem Bogen aus den Gräbern, Sternenklingen schießen aus dem Himmelsriss aufs Ziel. */
function quellFlug(ctx, e, d, t, x, y, T, camX, camY, time) {
  const [qx, qy] = P(e, T, camX, camY, d.qx, d.qy), riss = e.ding === 'sternklinge', hoch = riss ? T * 1.6 : T * 3.4;
  const bahn = (f) => [qx + (x - qx) * f, qy + (y - qy) * f - (riss ? (1 - f) * hoch : Math.sin(Math.PI * f) * hoch + (1 - f) * T * 0.8)];
  const wink = (f) => { const [ax, ay] = bahn(Math.max(0, f - 0.05)), [bx, by] = bahn(Math.min(1, f + 0.05)); return Math.atan2(by - ay, bx - ax); };
  if (!d.knall) {
    const f = Math.min(1, t / e.fall), [bx, by] = bahn(f);
    ctx.globalAlpha = 0.2 + f * 0.35; ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(x, y, T * 0.5 * f + 0.5, T * 0.22 * f + 0.5, 0, 0, Math.PI * 2); ctx.fill();   // Schatten am Ziel wächst
    ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.05); ctx.beginPath(); ctx.ellipse(x, y, T * 0.62 * f + 0.5, T * 0.3 * f + 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    if (t < 0.15) glow(ctx, qx, qy, T * 0.9, riss ? '#ffffff' : e.farben[1], 1 - t / 0.15);   // Aufblitzen an der Quelle
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';   // Leuchtspur der letzten Strecke
    ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 4; i++) { const [sx, sy] = bahn(Math.max(0, f - 0.3 + i * 0.075)); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); }
    ctx.globalAlpha = 0.55; ctx.strokeStyle = riss ? e.farben[1] : '#c8ff9a'; ctx.lineWidth = Math.max(1, T * (riss ? 0.22 : 0.12)); ctx.stroke();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.06); ctx.stroke();
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    kriegerDing(ctx, e.ding, bx, by, T, e.farben, d.dreh, time, wink(f));
    return;
  }
  if (!riss) return;
  const s = t - e.fall, f = Math.max(0, 1 - s / 0.7);                    // die Sternenklinge steckt schräg im Boden und verblasst
  if (f <= 0) return;
  if (s < 0.12) glow(ctx, x, y, T * 1.2, '#ffffff', 1 - s / 0.12);
  ctx.globalAlpha = f; kriegerDing(ctx, 'sternklinge', x, y + T * 0.2, T, e.farben, d.dreh, time, wink(1)); ctx.globalAlpha = 1;
}
const KRIEGER_REGEN_BILD = new Set(['schwert', 'knochen', 'sternklinge', 'blut', 'muenze']);

// ---------------- Die Bausteine ----------------

Object.assign(EFFEKT_BILDER, {
  k_schnitt(ctx, e, T, camX, camY, time) {
    const [x, y] = P(e, T, camX, camY), [mx, my] = P(e, T, camX, camY, e.mitte[0], e.mitte[1]), R = e.r * T, vor = e.vor ?? 0.2, t = e.t - vor;
    const wucht = e.ding === 'hammer' || e.ding === 'stoss';
    if (e.werte.mond) blutmond(ctx, e, T, camX, camY);
    if (t < 0) {                                                         // Vorahnung: Licht zieht sich zusammen, die Schnittlinie flackert
      const q = Math.max(0, e.t / vor), flacker = 0.6 + 0.4 * Math.sin(time * 70);
      glow(ctx, mx, my - T * 0.3, T * (2.4 - q * 1.8), e.farben[1], 0.3 + q * 0.7);
      ctx.globalAlpha = (0.25 + q * 0.55) * flacker; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.05); ctx.lineCap = 'round';
      ctx.beginPath();
      if (e.bogen) ctx.ellipse(x, y, R, R * 0.8, 0, e.bogen[0], e.bogen[1]);
      else if (!wucht) for (const [x0, y0, x1, y1] of e.linien) { ctx.moveTo(x0 * T - camX, y0 * T - camY); ctx.lineTo(x1 * T - camX, y1 * T - camY); }
      else ctx.ellipse(mx, my, T * 1.2 * q + 0.5, T * 0.5 * q + 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (wucht) {                                                       // Schatten wächst, die Riesenwaffe stürzt immer schneller herab
        ctx.globalAlpha = 0.25 + q * 0.35; ctx.fillStyle = DUNKEL; ctx.beginPath(); ctx.ellipse(mx, my, T * 1.1 * q + 0.5, T * 0.4 * q + 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        if (e.ding === 'hammer') riesenhammer(ctx, mx, my - T * 8 * (1 - q * q), T, e.farben, 1);
        else eisklinge(ctx, mx, my - T * 7 * (1 - q * q), T, e.farben, 1);
      }
      ctx.globalAlpha = 1;
      return;
    }
    const k = Math.min(1, t / (e.dauer - vor)), f = 1 - Math.max(0, (k - 0.3) / 0.7), blitz = Math.max(0, 1 - t / 0.08);
    if (t < 0.12) glow(ctx, mx, my, R * 1.3, '#ffffff', 1 - t / 0.12);   // Treffer-Blitz
    if (wucht) {
      const ar = R * Math.min(1, t / 0.25), zitter = Math.sin(time * 60) * T * 0.05 * (1 - k);
      if (e.ding === 'stoss') {                                          // Frost breitet sich aus, die Eisklinge steckt im Boden
        ctx.globalAlpha = 0.45 * f; ctx.fillStyle = '#e8f8ff'; ctx.beginPath(); ctx.ellipse(mx, my, ar + 0.5, ar * 0.8 + 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.6 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.14); ctx.stroke();
        ctx.globalAlpha = f; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(1, T * 0.07); ctx.stroke();
        for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2, bx = mx + Math.cos(w) * ar, by = my + Math.sin(w) * ar * 0.8, h = T * (0.35 + (i % 3) * 0.15) * f; if (h > 1) polyRand(ctx, [[bx - T * 0.1, by], [bx, by - h], [bx + T * 0.1, by]], i % 2 ? '#ffffff' : e.farben[0], 1); }
        eisklinge(ctx, mx + zitter, my + T * 0.5, T, e.farben, f);
      } else {                                                           // Krater mit Glutrand, Blitze zucken, der Hammer steckt drin
        ctx.globalAlpha = 0.6 * f; ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.ellipse(mx, my, ar * 0.75 + 0.5, ar * 0.42 + 0.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = f; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(1, T * 0.1); ctx.stroke();
        ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.05); ctx.beginPath();
        for (let i = 0; i < 6; i++) { const w = i * 1.05 + Math.floor(time * 20) * 0.7, l = ar * (0.6 + 0.4 * Math.sin(time * 33 + i)); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(w + 0.3) * l * 0.5, my + Math.sin(w + 0.3) * l * 0.25); ctx.lineTo(mx + Math.cos(w) * l, my + Math.sin(w) * l * 0.5); }
        ctx.stroke();
        riesenhammer(ctx, mx + zitter, my, T, e.farben, f * Math.max(0, 1 - k * 1.4));
      }
      ctx.globalAlpha = 1;
      return;
    }
    if (e.bogen) {                                                       // Blutsichel und Geistersense
      const sense = e.ding === 'sense', zug = Math.min(1, t / (sense ? 0.28 : 0.07)), [w0, w1] = e.bogen, we = w0 + (w1 - w0) * zug;
      hiebSichel(ctx, x, y, w0, we, R * (1.08 + k * 0.12), T * 0.45, e.farben, 0.3 * f);   // Nachbild
      hiebSichel(ctx, x, y, w0, we, R, T * (sense ? 0.8 : 1.05) * (1 - k * 0.3), e.farben, f, blitz);
      if (sense) geistersense(ctx, x, y, we, R, T, e.farben, f, w1 < w0 ? -1 : 1);
      return;
    }
    if (e.ding === 'riss') {                                             // der Himmel reißt auf: im Riss leuchtet das All
      const [a0, b0, a1, b1] = e.linien[0], x0 = a0 * T - camX, y0 = b0 * T - camY, x1 = a1 * T - camX, y1 = b1 * T - camY;
      const zug = Math.min(1, t / 0.08), auf = Math.min(1, t / 0.2) * (1 - Math.max(0, (k - 0.7) / 0.3)), b = T * 0.8 * auf;
      hiebLinse(ctx, x0, y0, x0 + (x1 - x0) * zug, y0 + (y1 - y0) * zug, T * 0.35, e.farben, Math.max(0, 1 - t / 0.3), blitz);
      if (b > 1) {
        const ox = (x0 + x1) / 2, oy = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
        glow(ctx, ox, oy, R * 1.1, e.farben[0], 0.8 * auf);
        ctx.globalAlpha = 0.9; ctx.fillStyle = DUNKEL; linse(ctx, x0, y0, x1, y1, b + 3); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = '#07021a'; linse(ctx, x0, y0, x1, y1, b); ctx.fill();
        ctx.save(); linse(ctx, x0, y0, x1, y1, b); ctx.clip();
        glow(ctx, ox - nx * b * 0.2, oy - ny * b * 0.2, b * 1.6, '#b060ff', 0.7); glow(ctx, ox + (x1 - x0) * 0.2, oy + (y1 - y0) * 0.2, b * 1.3, e.farben[0], 0.6);
        for (let i = 0; i < 16; i++) {                                    // Sterne im Riss (fest verteilt, funkeln)
          const q = (i + 0.5) / 16, s = Math.sin(i * 12.99) * (1 - Math.abs(2 * q - 1)) * b * 0.45, px = x0 + (x1 - x0) * q + nx * s, py = y0 + (y1 - y0) * q + ny * s;
          const g = Math.max(1, T * (i % 4 ? 0.06 : 0.12) * (0.7 + 0.3 * Math.sin(time * 9 + i)));
          ctx.fillStyle = i % 3 ? '#ffffff' : e.farben[1];
          if (i % 4) ctx.fillRect(px - g / 2, py - g / 2, g, g); else { sternPfad(ctx, px, py, g * 1.6, 4, time * 2, 0.3); ctx.fill(); }
        }
        ctx.restore();
        const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';   // leuchtender Saum
        ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.1); linse(ctx, x0, y0, x1, y1, b); ctx.stroke();
        ctx.globalCompositeOperation = op; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.035); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return;
    }
    e.linien.forEach(([a0, b0, a1, b1], i) => {                         // Kreuz und Stern: Schnitte nacheinander, mit Nachbild
      const z = Math.min(1, Math.max(0, (t - i * 0.05) / 0.07));
      if (z <= 0) return;
      const x0 = a0 * T - camX, y0 = b0 * T - camY, x1 = x0 + (a1 * T - camX - x0) * z, y1 = y0 + (b1 * T - camY - y0) * z;
      const l = Math.hypot(x1 - x0, y1 - y0) || 1, ox = (-(y1 - y0) / l) * T * 0.3 * (1 + k), oy = ((x1 - x0) / l) * T * 0.3 * (1 + k);
      hiebLinse(ctx, x0 - ox, y0 - oy, x1 - ox, y1 - oy, T * 0.25, e.farben, 0.3 * f);
      hiebLinse(ctx, x0, y0, x1, y1, T * (e.ding === 'stern' ? 0.38 : 0.55) * (1 - k * 0.4), e.farben, f, Math.max(0, blitz - i * 0.3));
      if (e.ding === 'stern' && f > 0) for (const [sx, sy] of [[x0, y0], [x1, y1]]) { ctx.globalAlpha = f; ctx.fillStyle = '#ffffff'; sternPfad(ctx, sx, sy, T * 0.55 * f, 4, time * 3 + i, 0.22); ctx.fill(); glow(ctx, sx, sy, T * 0.9, e.farben[1], f); }   // Glanzsterne
    });
    ctx.globalAlpha = 1;
  },
  k_narbe(ctx, e, T, camX, camY) {                                      // aufgerissener Boden: dunkler Riss, glühender Kern
    const f = 1 - e.t / e.dauer;
    if (f <= 0) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [farbe, b, al] of [[DUNKEL, 0.2, 0.8 * Math.min(1, f * 2)], [e.farben[0], 0.09 * (0.6 + 0.4 * f), f], [e.kern ?? '#ffffff', 0.035, f * f]]) {
      ctx.globalAlpha = al; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b);
      ctx.beginPath();
      for (const z of e.zacken) z.forEach(([px, py], i) => (i ? ctx.lineTo(px * T - camX, py * T - camY) : ctx.moveTo(px * T - camX, py * T - camY)));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
  k_spalt(ctx, e, T, camX, camY, time) {                                // Lavaspalten mit Feuerzungen
    const zu = Math.max(0, Math.min(1, (e.dauer - e.t) / 0.4)), [hx, hy] = P(e, T, camX, camY), puls = 0.85 + 0.15 * Math.sin(time * 14);
    if (zu <= 0) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const op = ctx.globalCompositeOperation;
    for (const [farbe, b, licht] of [[DUNKEL, 0.55, false], ['#3a0800', 0.4, false], [e.farben[0], 0.24, true], [e.farben[1], 0.11, true], ['#ffffff', 0.04, false]]) {
      ctx.globalCompositeOperation = licht ? 'lighter' : op; ctx.globalAlpha = farbe === DUNKEL ? 0.85 : 1;
      ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b * zu * (licht ? puls : 1));
      ctx.beginPath();
      let arm = -1;
      for (const q of e.punkte) { if (e.t < q.t0) continue; const px = q.x * T - camX, py = q.y * T - camY; if (q.arm !== arm) { arm = q.arm; ctx.moveTo(hx, hy); } ctx.lineTo(px, py); }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = op;
    e.punkte.forEach((q, i) => {                                         // Feuerzungen schießen aus dem frischen Riss
      const alt = e.t - q.t0;
      if (alt < 0 || alt > 0.7 || i % 2) return;                         // nur jede zweite: der Riss soll sichtbar bleiben
      const [px, py] = P(e, T, camX, camY, q.x, q.y), g = 1 - alt / 0.7;
      flammenzunge(ctx, px, py, T * (0.7 + 0.4 * Math.sin(time * 18 + i)) * g * zu, T * 0.18, e.farben, time + i, 1);
      if (i % 4 === 0) glow(ctx, px, py, T * 1.1, e.farben[0], g * zu);
    });
    ctx.globalAlpha = 1;
  },
  k_saeulen(ctx, e, T, camX, camY, time) {                              // Feuersäulen (und Seelensäulen) mit dunklem Rand
    e.orte.forEach((o, i) => {
      const t = e.t - o.t0;
      if (!o.los || t < 0 || t > 0.65) return;
      const [x, y] = P(e, T, camX, camY, o.x, o.y), auf = Math.min(1, t / 0.1), ab = t > 0.4 ? Math.max(0, 1 - (t - 0.4) / 0.25) : 1;
      const H = T * (o.gross ? 3.6 : 2.4) * auf * (0.6 + 0.4 * ab), b = T * (o.gross ? 0.6 : 0.38) * (0.5 + 0.5 * ab);
      ctx.globalAlpha = 0.5 * ab; ctx.fillStyle = '#1a0a04'; ctx.beginPath(); ctx.ellipse(x, y, b * 1.6 + 0.5, b * 0.6 + 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      flammenzunge(ctx, x, y, H, b, e.farben, time + i, ab);
    });
  },
  k_stacheln(ctx, e, T, camX, camY, time) {
    const knochen = e.ding === 'knochen';
    if (e.ding === 'eis') {                                               // Schatten aller Eiszacken in einem Pfad (bis zu 60 Zacken: spart 2 Aufrufe je Zacke)
      ctx.beginPath();
      for (const s of e.spitzen) {
        const t = e.t - s.t0;
        if (t < 0 || t > 0.85 || s.h * T * Math.min(1, t / 0.08) * (t > 0.6 ? 1 - (t - 0.6) / 0.25 : 1) <= 1) continue;   // wie unten: nur sichtbare Zacken
        const b = T * 0.22 * (s.h > 1.5 ? 1.4 : 1) * 1.15, x = s.x * T - camX, y = s.y * T - camY;
        ctx.moveTo(x + b * 1.4, y); ctx.ellipse(x, y, b * 1.4, b * 0.5, 0, 0, Math.PI * 2);
      }
      ctx.globalAlpha = 0.35; ctx.fillStyle = DUNKEL; ctx.fill(); ctx.globalAlpha = 1;
    }
    for (const s of e.spitzen) {
      const t = e.t - s.t0;
      if (t < 0 || t > 0.85) continue;
      const [x, y] = P(e, T, camX, camY, s.x, s.y);
      if (e.ding === 'grab') { grabstein(ctx, x, y, T, s, t, e.farben, time); continue; }
      const auf = Math.min(1, t / 0.08), ab = t > 0.6 ? 1 - (t - 0.6) / 0.25 : 1, h = s.h * T * auf * ab, b = T * 0.22 * (s.h > 1.5 ? 1.4 : 1);
      if (h <= 1) continue;
      if (t < 0.15) glow(ctx, x, y, T * 0.7, e.farben[1], 1 - t / 0.15);
      if (e.ding === 'eis') { eiszacke(ctx, x, y, h, b * 1.15, e.farben, t); continue; }
      polyRand(ctx, [[x - b, y], [x - b * 0.3, y - h * 0.55], [x, y - h], [x + b * 0.4, y - h * 0.5], [x + b, y]], e.farben[0], 1.5);
      poly(ctx, [[x - b * 0.5, y], [x - b * 0.1, y - h * 0.9], [x, y - h * 0.4]], knochen ? '#ffffff' : e.farben[1]);
      if (knochen) { ctx.fillStyle = DUNKEL; ctx.fillRect(x - b * 0.5, y - h * 0.45, b, Math.max(1, T * 0.04)); }
    }
  },
  k_welle(ctx, e, T, camX, camY, time) {
    const [x, y] = P(e, T, camX, camY), k = Math.min(1, e.t / (e.dauer * 0.85)), r = e.r * T * k, f = 1 - Math.max(0, (e.t / e.dauer - 0.6) / 0.4);
    if (r < 1 || f <= 0) return;
    const op = ctx.globalCompositeOperation;
    ctx.globalAlpha = 0.45 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(3, T * 0.5); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke();   // dunkler Rand: sichtbar auf hellem Gras
    if (e.ding === 'erde' || e.ding === 'gruft') {                       // Erdwelle: Brocken (Gruft: Knochen und Geisterlicht) springen hoch
      ctx.globalAlpha = 0.6 * f; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(2, T * 0.32); ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const w = (i / 16) * Math.PI * 2, bx = x + Math.cos(w) * r, by = y + Math.sin(w) * r * 0.8, h = T * 0.55 * Math.abs(Math.sin(k * 12 + i)), g = T * 0.15;
        ctx.globalAlpha = f;
        if (e.ding === 'gruft' && i % 2) { ctx.save(); ctx.translate(bx, by - h); ctx.rotate(k * 9 + i); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-g * 1.4, -g * 0.3, g * 2.8, g * 0.6); ctx.restore(); }
        else polyRand(ctx, [[bx - g, by - h], [bx - g * 0.4, by - h - g], [bx + g, by - h - g * 0.6], [bx + g * 0.7, by - h + g * 0.4]], i % 2 ? e.farben[0] : '#8a7a62', 1);
      }
      if (e.ding === 'gruft') for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2 + time; glow(ctx, x + Math.cos(w) * r, y + Math.sin(w) * r * 0.8 - T * 0.4, T * 0.8, e.farben[1], 0.6 * f); }
      ctx.globalAlpha = 1;
      return;
    }
    if (e.ding === 'stahl') {                                            // Stahlwelle: Klingensplitter fliegen nach außen
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 * f; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(2, T * 0.28); ctx.stroke();
      ctx.globalAlpha = f; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.07); ctx.stroke(); ctx.globalCompositeOperation = op;
      for (let i = 0; i < 18; i++) {
        const w = (i / 18) * Math.PI * 2 + 0.17, bx = x + Math.cos(w) * r * 1.05, by = y + Math.sin(w) * r * 0.84;
        ctx.save(); ctx.translate(bx, by); ctx.rotate(w); ctx.globalAlpha = f;
        polyRand(ctx, [[T * 0.6, 0], [0, -T * 0.12], [-T * 0.18, 0], [0, T * 0.12]], e.farben[0], 1);
        poly(ctx, [[T * 0.55, 0], [0, -T * 0.05], [0, 0]], '#ffffff');
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      return;
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [farbe, b, al] of [[e.farben[0], 0.6, 0.45], [e.farben[1], 0.28, 0.7], ['#ffffff', 0.08, 0.8]]) { ctx.globalAlpha = al * f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(2, T * b); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (e.ding === 'galaxie') {                                           // neue Galaxie: Spiralarme aus Sternen
      for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 14; i++) { const q = i / 14, w = arm * 2.09 + q * 4 + time * 2, rr = r * q; ctx.globalAlpha = f * (1 - q * 0.5); ctx.fillStyle = i % 3 ? e.farben[1] : '#ffffff'; const g = Math.max(2, T * 0.1 * (1 - q * 0.5)); ctx.fillRect(x + Math.cos(w) * rr, y + Math.sin(w) * rr * 0.8, g, g); }
    }
    if (e.ding === 'gift') { for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2 + time, bx = x + Math.cos(w) * r * 0.9, by = y + Math.sin(w) * r * 0.72; glow(ctx, bx, by, T * 0.9, e.farben[0], 0.5 * f); } }
    ctx.globalCompositeOperation = op;
    if (e.ding === 'eis') { for (let i = 0; i < 14; i++) { const w = (i / 14) * Math.PI * 2, bx = x + Math.cos(w) * r, by = y + Math.sin(w) * r * 0.8; ctx.globalAlpha = f; poly(ctx, [[bx - T * 0.15, by], [bx, by - T * 0.6], [bx + T * 0.15, by]], i % 2 ? e.farben[0] : '#ffffff'); } }
    if (e.ding === 'feuer') { for (let i = 0; i < 16; i++) { const w = (i / 16) * Math.PI * 2 + time * 0.5, bx = x + Math.cos(w) * r, by = y + Math.sin(w) * r * 0.8; flammenzunge(ctx, bx, by, T * (0.7 + 0.35 * Math.sin(time * 16 + i)), T * 0.2, e.farben, time + i, f); } }
    ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  },
  k_kreis(ctx, e, T, camX, camY, time) {
    const [x, y] = P(e, T, camX, camY), n = e.n ?? 8, f = Math.max(0, Math.min(1, (e.dauer - e.t) / 0.2));
    const wurf = e.werte.wurf && e.t > e.dauer - 0.5, R = (wurf ? e.r + (e.t - (e.dauer - 0.5)) * 9 : e.r * Math.min(1, e.t / 0.25)) * T;
    const blitz = e.ding === 'blitzschwert';
    glow(ctx, x, y, R * 1.2, e.farben[1], 0.3 * f);
    if (blitz && f > 0) {                                                // Lichtbögen springen von Schwert zu Schwert
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
      for (const [farbe, b] of [[e.farben[0], 0.09], ['#ffffff', 0.03]]) {
        ctx.globalAlpha = f; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b); ctx.beginPath();
        for (let i = 0; i < n; i++) {
          if (Math.sin(time * 37 + i * 2) < -0.3) continue;
          const w0 = e.dreh + (i / n) * Math.PI * 2, w1 = e.dreh + ((i + 1) / n) * Math.PI * 2;
          const ax = x + Math.cos(w0) * R, ay = y + Math.sin(w0) * R * 0.8 - T * 0.4, bx = x + Math.cos(w1) * R, by = y + Math.sin(w1) * R * 0.8 - T * 0.4, j = Math.sin(time * 50 + i * 3) * T * 0.35;
          ctx.moveTo(ax, ay); ctx.lineTo((ax + bx) / 2 + j, (ay + by) / 2 - j); ctx.lineTo(bx, by);
          if (wurf) {                                                    // Blitzspeere: eine zuckende Blitzspur zieht hinter jedem her
            const R0 = e.r * T, c = Math.cos(w0), s = Math.sin(w0);
            ctx.moveTo(x + c * R0, y + s * R0 * 0.8 - T * 0.4);
            for (let k = 1; k <= 4; k++) { const rr = R0 + ((R - R0) * k) / 4, z = k < 4 ? Math.sin(time * 61 + i * 5 + k * 2) * T * 0.3 : 0; ctx.lineTo(x + c * rr - s * z, y + (s * rr + c * z) * 0.8 - T * 0.4); }
          }
        }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
    }
    for (let i = 0; i < n; i++) {
      const w = e.dreh + (i / n) * Math.PI * 2, sx = x + Math.cos(w) * R, sy = y + Math.sin(w) * R * 0.8 - T * 0.4;
      glow(ctx, sx, sy, T * 0.8, e.farben[1], 0.6 * f);
      ctx.globalAlpha = f;
      if (e.ding === 'muenze') fallendesDing(ctx, 'muenze', sx, sy, T, e.farben, i, time);
      else {
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(w + (wurf && blitz ? 0 : Math.PI / 2));   // Blitzspeere zeigen nach außen
        if (blitz) {                                                     // Blitzklinge: gezackt, gelb mit weißem Kern
          polyRand(ctx, [[T * 1.3, 0], [T * 0.85, -T * 0.1], [T * 0.9, -T * 0.02], [T * 0.48, -T * 0.18], [T * 0.52, -T * 0.05], [T * 0.1, -T * 0.15], [T * 0.1, T * 0.15], [T * 0.58, T * 0.06], [T * 0.54, T * 0.18], [T * 0.95, T * 0.03], [T * 0.9, T * 0.1]], e.farben[1], 1.2);
          poly(ctx, [[T * 1.2, 0], [T * 0.5, -T * 0.04], [T * 0.15, 0], [T * 0.5, T * 0.04]], '#ffffff');
          ctx.fillStyle = e.farben[0]; ctx.fillRect(-T * 0.14, -T * 0.32, T * 0.1, T * 0.64); ctx.fillStyle = '#3a4a6a'; ctx.fillRect(-T * 0.4, -T * 0.05, T * 0.28, T * 0.1);
        } else {
          polyRand(ctx, [[T * 1.1, 0], [T * 0.1, -T * 0.16], [-T * 0.1, -T * 0.12], [-T * 0.1, T * 0.12], [T * 0.1, T * 0.16]], e.ding === 'sternklinge' ? '#2a2050' : e.farben[0], 1);
          poly(ctx, [[T * 1, 0], [T * 0.1, -T * 0.05], [T * 0.1, T * 0.05]], '#ffffff');
          ctx.fillStyle = e.farben[1]; ctx.fillRect(-T * 0.12, -T * 0.3, T * 0.08, T * 0.6);
          if (e.ding === 'sternklinge') { ctx.fillStyle = '#fff0a0'; sternPfad(ctx, T * 1.1, 0, T * 0.22, 4, time * 4, 0.35); ctx.fill(); }
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  },
});

// =====================================================================
// Stab-Meisterkünste: eigene Bilder (Vorahnung, Höhepunkt, Faulnebel, Totenkopf, Phönix, Fledermaus, Geist, Auge,
// Schwarzes Loch, Tornado, Schneesturm, Strahlen). Auf hellem Gras gilt: dunkler Umriss unter hellem Kern.
// =====================================================================

const BOGEN = ['#ff4a6a', '#ff9a30', '#ffe040', '#5ae070', '#40b0ff', '#a060ff'];   // feste Regenbogenfarben (glow merkt sich nur 96 Farben)
const SCHEIBE = ['#7a40d0', '#ff7a40', '#ffd890', '#ffffff'];          // Akkretionsscheibe von außen nach innen: violett, glutorange, gold, weiß
const NEBELFARBEN = ['#a0b0ff', '#ff9ad8', '#80e0ff', '#ffe0ff'];      // Gasnebel der neuen Galaxie
const STERNBILD = [[-2.2, -3.4], [-1.2, -4.2], [-0.2, -3.6], [0.9, -4.4], [1.8, -3.5], [1.1, -2.7], [-0.6, -2.6]];   // Sternbild über dem Ziel (Felder)
const WOLKEN = [[-1.6, 0.1, 1], [-0.7, -0.35, 1.2], [0.4, -0.2, 1.3], [1.4, 0.15, 1], [-0.2, 0.35, 1.1], [0.9, 0.45, 0.9]];   // Gewitterwolken: x, y, Größe
const BAHN = [0, 0], BAHN2 = [0, 0];                                      // Zwischenspeicher der Phönix-Bahn (kein neues Feld je Bild)
const rest1 = (v) => v - Math.floor(v);                                  // Nachkommateil 0 … 1, auch bei negativer Uhrzeit (% 1 wäre dort negativ)

function ellipsePfad(ctx, x, y, rx, ry, w0 = 0, w1 = Math.PI * 2, dreh = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), dreh, w0, w1); }
/** Strich zweimal: erst dunkel und breit, dann hell und schmal (gut sichtbar auf hellem Gras und im Dunkeln). */
function doppelStrich(ctx, farbe, breite, alpha = 1) {
  ctx.globalAlpha = alpha * 0.6; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, breite * 2.2); ctx.stroke();
  ctx.globalAlpha = alpha; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, breite); ctx.stroke();
}
/** Zackiger Blitzpfad von (x0, y0) nach (x1, y1). */
function blitzPfad(ctx, x0, y0, x1, y1, n, aus, saat) {
  ctx.beginPath(); ctx.moveTo(x0, y0);
  const nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < n; i++) { const q = i / n, z = Math.sin(saat + i * 7.3) * aus; ctx.lineTo(x0 + (x1 - x0) * q + (nx / l) * z, y0 + (y1 - y0) * q + (ny / l) * z); }
  ctx.lineTo(x1, y1);
}
function flamme(ctx, x, y, b, h, farbe, innen) {                       // Flammenzunge mit dunklem Rand
  if (h <= 1) return;
  polyRand(ctx, [[x - b, y], [x - b * 0.4, y - h * 0.6], [x, y - h], [x + b * 0.5, y - h * 0.5], [x + b, y]], farbe, 1);
  poly(ctx, [[x - b * 0.4, y], [x, y - h * 0.6], [x + b * 0.4, y]], innen);
}

/** Feuervogel von oben, Kopf zeigt in Richtung a. s = Größe in Bildpunkten, schlag = Flügelschlag (-1 … 1). */
function feuervogel(ctx, x, y, s, a, schlag, time, farben, alpha) {
  if (s <= 1 || alpha <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = alpha;
  const sp = 0.75 + 0.35 * schlag, wedel = Math.sin(time * 9) * s * 0.12;
  for (let i = -1; i <= 1; i++) {                                         // Schwanz: drei lange Federn, die nachwehen
    const q = i * s, w = wedel * (1 + Math.abs(i) * 0.5);
    polyRand(ctx, [[-s * 0.4, q * 0.08], [-s * 1.3, q * 0.32 + w], [-s * 2.2, q * 0.62 + w * 1.6], [-s * 1.75, q * 0.3 + w * 1.2], [-s * 0.45, q * 0.16]], '#d8401a', 1.5);
    poly(ctx, [[-s * 0.5, q * 0.1], [-s * 1.4, q * 0.34 + w], [-s * 2, q * 0.56 + w * 1.5], [-s * 1.3, q * 0.24 + w]], farben[1]);
  }
  for (const j of [-1, 1]) {                                              // Flügel: Schwungfedern in drei Lagen (rot, orange, gelb)
    const fl = [[s * 0.3, j * s * 0.15], [s * 0.3, j * s * 0.8 * sp], [-s * 0.05, j * s * 1.65 * sp], [-s * 0.35, j * s * 1.3 * sp], [-s * 0.3, j * s * 1.08 * sp], [-s * 0.62, j * s * 0.98 * sp], [-s * 0.45, j * s * 0.72 * sp], [-s * 0.72, j * s * 0.55 * sp], [-s * 0.35, j * s * 0.15]];
    polyRand(ctx, fl, '#c8301a', 2);
    poly(ctx, fl.map(([px, py]) => [px * 0.8 + s * 0.04, py * 0.72]), farben[0]);
    poly(ctx, [[s * 0.28, j * s * 0.15], [s * 0.18, j * s * 0.62 * sp], [-s * 0.3, j * s * 0.2]], farben[1]);
  }
  polyRand(ctx, [[s * 0.95, 0], [s * 0.55, -s * 0.2], [-s * 0.5, -s * 0.17], [-s * 0.72, 0], [-s * 0.5, s * 0.17], [s * 0.55, s * 0.2]], farben[0], 1.5);   // Leib
  poly(ctx, [[s * 0.8, 0], [s * 0.4, -s * 0.08], [-s * 0.5, 0], [s * 0.4, s * 0.08]], '#ffffff');
  for (const j of [-1, 0, 1]) poly(ctx, [[s * 0.7, j * s * 0.05], [s * 0.35, j * s * 0.25 + Math.sin(time * 20 + j) * s * 0.05], [s * 0.55, j * s * 0.05]], '#ffe070');   // Federkrone
  polyRand(ctx, [[s * 1.25, 0], [s * 0.95, -s * 0.1], [s * 0.95, s * 0.1]], '#ffe070', 1);   // Schnabel
  kreis(ctx, s * 0.82, -s * 0.09, Math.max(1, s * 0.05), '#ffffff'); kreis(ctx, s * 0.82, s * 0.09, Math.max(1, s * 0.05), '#ffffff');
  ctx.restore(); ctx.globalAlpha = 1;
}
/** Phönix im Flug: Feuerschleier über die letzten Orte, dann der Vogel mit klarer Silhouette. */
function phoenixBild(ctx, e, T, camX, camY, time) {
  if (!e.spur) return;
  const u = Math.pow(Math.min(1, e.t / e.flug), 1.35), auf = Math.min(1, e.t / 0.25);
  phoenixBahn(e, u, BAHN); phoenixBahn(e, Math.min(1, u + 0.03), BAHN2);
  const a = u > 0.97 ? Math.PI / 2 : Math.atan2(BAHN2[1] - BAHN[1], BAHN2[0] - BAHN[0]);
  const [x, y] = P(e, T, camX, camY, BAHN[0], BAHN[1]), s = T * 1.9 * (0.45 + 0.55 * auf);   // groß genug neben dem Runenkreis (iPhone: ca. 11 Felder breit)
  for (let i = 1; i < e.spur.length; i++) {
    const q = e.spur[(e.si - i + e.spur.length * 2) % e.spur.length], [qx, qy] = P(e, T, camX, camY, q[0], q[1]);
    glow(ctx, qx, qy, s * (1.4 - i * 0.12), i % 2 ? '#ff4a10' : e.farben[0], 0.8 - i * 0.08);
  }
  glow(ctx, x, y, s * 2.6, e.farben[0], 0.9);
  glow(ctx, x, y, s * 1.1, '#ffffff', 0.4);
  feuervogel(ctx, x, y, s, a, Math.sin(time * 11), time, e.farben, 1);
  if (u > 0.75) glow(ctx, x, y, s * 1.5, '#fff0a0', (u - 0.75) * 3);    // Sturzflug: der Vogel wird weißglühend
}

/** Fledermaus: dunkle Silhouette mit rotem Rand (sichtbar auf Gras und im Dunkeln). */
function fledermaus(ctx, x, y, r, phase, farben, alpha) {
  const fl = Math.sin(phase);
  ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
  for (const i of [-1, 1]) {
    const p = [[x, y - r * 0.1], [x + i * r * 0.5, y - r * (0.5 + fl * 0.5)], [x + i * r * 1.5, y - r * (0.35 + fl * 0.7)], [x + i * r * 1.25, y + r * 0.05], [x + i * r * 0.95, y - r * 0.05], [x + i * r * 0.7, y + r * 0.25], [x + i * r * 0.4, y + r * 0.05], [x + i * r * 0.2, y + r * 0.3]];
    ctx.beginPath(); p.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
    ctx.strokeStyle = farben[1]; ctx.lineWidth = Math.max(1, r * 0.2); ctx.stroke();
    ctx.fillStyle = farben[0]; ctx.fill();
  }
  kreis(ctx, x, y, r * 0.38, farben[0]);
  poly(ctx, [[x - r * 0.3, y - r * 0.2], [x - r * 0.22, y - r * 0.62], [x - r * 0.05, y - r * 0.3]], farben[0]);   // Ohren
  poly(ctx, [[x + r * 0.3, y - r * 0.2], [x + r * 0.22, y - r * 0.62], [x + r * 0.05, y - r * 0.3]], farben[0]);
  kreis(ctx, x - r * 0.13, y - r * 0.05, Math.max(1, r * 0.1), farben[1]); kreis(ctx, x + r * 0.13, y - r * 0.05, Math.max(1, r * 0.1), farben[1]);
  ctx.globalAlpha = 1;
}
/** Geist: heller Leib mit dunklem Umriss, leere Augen, offener Mund, wehender Schweif. a = Flugrichtung. */
function geist(ctx, x, y, r, a, time, farben, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, r * 1.3);
  for (let i = 3; i >= 0; i--) ctx.lineTo(-r + (i * 2 * r) / 3, r * (1.3 + (i % 2 ? 0.4 * Math.sin(time * 16 + x) : 0)));
  ctx.closePath();
  ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, r * 0.3); ctx.stroke();
  ctx.fillStyle = farben[1]; ctx.fill();
  ctx.globalAlpha = alpha * 0.5; ctx.fillStyle = farben[0]; ctx.fillRect(-r, r * 0.5, r * 2, r * 0.8); ctx.globalAlpha = alpha;
  ctx.fillStyle = DUNKEL;
  ellipsePfad(ctx, -r * 0.38, -r * 0.1, r * 0.2, r * 0.28); ctx.fill();
  ellipsePfad(ctx, r * 0.38, -r * 0.1, r * 0.2, r * 0.28); ctx.fill();
  ellipsePfad(ctx, 0, r * 0.45, r * 0.14, r * 0.2); ctx.fill();
  ctx.restore(); ctx.globalAlpha = 1;
}
/** Höllenauge am Himmel: Riss im Himmel, Lid öffnet sich zitternd, Adern, glühende Iris, die Schlitzpupille lädt den Blick. */
function augeBild(ctx, e, T, camX, camY, time, f) {
  const [x, y] = P(e, T, camX, camY, e.x, e.y - 5.2), s = T * 1.9;
  const auf = Math.min(1, e.t / 0.5) * f, zit = auf < 1 ? Math.sin(time * 60) * T * 0.05 : 0, riss = Math.min(1, e.t / 0.3) * f;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {                                           // gezackte Risse im Himmel
    const w = i * 1.05 + 0.3, l = s * (1.7 + 0.5 * Math.sin(i * 2.1)) * riss;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(w + 0.25) * l * 0.55, y + Math.sin(w + 0.25) * l * 0.35); ctx.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l * 0.6);
    doppelStrich(ctx, e.farben[0], T * 0.1, riss);
  }
  glow(ctx, x, y, s * 2.6, e.farben[0], 0.85 * f);
  ctx.globalAlpha = f;
  ellipsePfad(ctx, x, y, s * 1.6, s * 0.85 * auf + 2); ctx.fillStyle = '#2a0006'; ctx.fill(); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.12); ctx.stroke();   // Lid
  for (let i = 0; i < 7; i++) { const sx = x + (i - 3) * s * 0.4; poly(ctx, [[sx - s * 0.12, y - s * 0.7 * auf], [sx + (i - 3) * s * 0.06, y - s * (0.7 * auf + 0.45)], [sx + s * 0.12, y - s * 0.7 * auf]], DUNKEL); }   // Stacheln am Lid
  if (auf > 0.05) {
    ellipsePfad(ctx, x + zit, y, s * 1.35, s * 0.62 * auf); ctx.fillStyle = '#ffe8d0'; ctx.fill();   // Augapfel
    ctx.strokeStyle = '#c01020'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.beginPath();
    for (let i = 0; i < 6; i++) { const w = i * 1.05, ax = x + zit + Math.cos(w) * s * 1.2, ay = y + Math.sin(w) * s * 0.5 * auf; ctx.moveTo(ax, ay); ctx.lineTo((ax + x) / 2 + Math.sin(i * 3) * s * 0.1, (ay + y) / 2); }
    ctx.stroke();                                                          // Adern
    const bl = e.werte.blick ?? 0.55, kk = Math.max(0, Math.min(1, (e.t - bl) / 1.2)), [lqx] = laserRichtung(e.winkel);   // die Iris folgt dem Blick über das Land
    const ix = x + zit + (e.t < bl ? Math.sin(time * 9) * Math.sin(time * 2.3) * s * 0.35 : e.t < bl + 1.2 ? lqx * (kk - 0.5) * 2 * s * 0.7 : 0), iy = y + s * (e.t < bl ? 0 : 0.14) * auf;
    ctx.save(); ellipsePfad(ctx, x + zit, y, s * 1.35, s * 0.62 * auf); ctx.clip();   // Iris bleibt im Augapfel
    kreis(ctx, ix, iy, s * 0.6 * auf, '#a01008');                        // Iris
    kreis(ctx, ix, iy, s * 0.5 * auf, e.farben[0]);
    kreis(ctx, ix, iy, s * 0.28 * auf, e.farben[1]);
    const b = s * (e.t > bl ? 0.06 : 0.14);                               // die Pupille zieht sich zusammen, wenn der Blick brennt
    ctx.fillStyle = DUNKEL; ctx.fillRect(ix - b, iy - s * 0.5 * auf, b * 2, s * auf);
    ctx.restore();
    if (e.t > 0.3 && e.t < 0.6) glow(ctx, x, y, s * 1.4 * (e.t - 0.3) / 0.3, '#ffffff', 0.9);   // der Blick lädt sich auf
  }
  ctx.globalAlpha = 1;
}

/** Schwarzes Loch: Sog-Spiralen, glühende Akkretionsscheibe (hinten über dem Loch gekrümmt), Photonenring, am Ende Kollaps. */
function schwarzlochBild(ctx, e, T, camX, camY, time) {
  const [x, y] = P(e, T, camX, camY), k = e.t / e.dauer, R = e.r * T;
  const auf = Math.min(1, e.t / 0.35), zu = k > 0.85 ? Math.max(0, 1 - (k - 0.85) / 0.15) : 1;
  const loch = R * 0.36 * (0.4 + 0.6 * auf) * zu, rx = R * 1.3 * auf * (0.3 + 0.7 * zu), ry = rx * 0.27;
  glow(ctx, x, y, R * 2.2 * auf, e.farben[1], 0.55 * zu);               // der Raum dahinter leuchtet
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (let arm = 0; arm < 3; arm++) {                                     // Sog-Spiralen drehen sich ins Loch
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const q = i / 12, rr = R * (2.3 - 1.9 * q) * auf, w = arm * 2.094 + q * 4.2 - time * 2.6; const px = x + Math.cos(w) * rr, py = y + Math.sin(w) * rr * 0.55; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.globalAlpha = 0.55 * zu; ctx.strokeStyle = arm % 2 ? SCHEIBE[1] : SCHEIBE[0]; ctx.lineWidth = Math.max(1, T * 0.12); ctx.stroke();
  }
  SCHEIBE.forEach((farbe, j) => { ellipsePfad(ctx, x, y, rx * (1 - j * 0.1), ry * (1 - j * 0.1), Math.PI, Math.PI * 2, -0.15); ctx.globalAlpha = 0.85 * zu; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * (0.34 - j * 0.07)); ctx.stroke(); });   // Scheibe hinten
  ellipsePfad(ctx, x, y, loch * 1.5, loch * 1.35, Math.PI * 1.05, Math.PI * 1.95); ctx.globalAlpha = 0.9 * zu; ctx.strokeStyle = SCHEIBE[2]; ctx.lineWidth = Math.max(1, T * 0.16); ctx.stroke();   // Lichtkrümmung oben
  ellipsePfad(ctx, x, y, loch * 1.35, loch * 1.2, Math.PI * 0.1, Math.PI * 0.9); ctx.globalAlpha = 0.5 * zu; ctx.lineWidth = Math.max(1, T * 0.08); ctx.stroke();   // und schwächer unten
  ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  kreis(ctx, x, y, loch * 1.1, '#ffffff');                               // Photonenring
  kreis(ctx, x, y, loch, '#000000');                                     // Schatten: nichts entkommt
  ctx.globalCompositeOperation = 'lighter';
  SCHEIBE.forEach((farbe, j) => { ellipsePfad(ctx, x, y, rx * (1 - j * 0.1), ry * (1 - j * 0.1), 0, Math.PI, -0.15); ctx.globalAlpha = zu; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * (0.34 - j * 0.07)); ctx.stroke(); });   // Scheibe vorne
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 10; i++) { const w = time * (5 + (i % 3)) + i * 0.63, q = 0.7 + (i % 4) * 0.1; ctx.globalAlpha = zu; ctx.fillRect(x + Math.cos(w) * rx * q - 1, y + Math.sin(w) * ry * q - 1, Math.max(2, T * 0.08), Math.max(2, T * 0.06)); }   // drehende Lichtfetzen
  ctx.globalCompositeOperation = op; ctx.globalAlpha = 1;
  if (k > 0.85) glow(ctx, x, y, T * (0.6 + (k - 0.85) * 12), '#ffffff', (k - 0.85) / 0.15);   // zieht sich zu einem weißen Punkt zusammen
}
/** Tornado: dunkler, schwankender Trichter mit Windbändern, kreisenden Trümmern und Blitzen im Inneren. */
function tornadoBild(ctx, e, T, camX, camY, time, f) {
  const [x, y] = P(e, T, camX, camY), R = e.r * T, H = T * 5.4 * Math.min(1, e.t / 0.35);
  const wx = (h) => x + Math.sin(time * 3 + h * 3) * T * 0.4 * h;
  ctx.globalAlpha = 0.45 * f; ellipsePfad(ctx, x, y, R * 0.95, R * 0.34); ctx.fillStyle = '#5a5060'; ctx.fill();   // Staubring am Boden
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) { const h = i / 6; ctx.lineTo(wx(h) - R * (0.16 + h * 0.85), y - h * H); }
  for (let i = 6; i >= 0; i--) { const h = i / 6; ctx.lineTo(wx(h) + R * (0.16 + h * 0.85), y - h * H); }
  ctx.closePath(); ctx.globalAlpha = 0.7 * f; ctx.fillStyle = '#3a3a5a'; ctx.fill(); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.08); ctx.stroke();   // Trichter
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {                                           // helle Windbänder
    const h = i / 8, rr = R * (0.2 + h * 0.85);
    ellipsePfad(ctx, wx(h), y - h * H, rr, rr * 0.28, time * 9 + i, time * 9 + i + 3.2); ctx.globalAlpha = 0.5 * f; ctx.strokeStyle = i % 2 ? e.farben[0] : '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.1); ctx.stroke();
  }
  ctx.globalCompositeOperation = op;
  ctx.fillStyle = DUNKEL;
  for (let i = 0; i < 8; i++) { const h = rest1(i * 0.13 + time * 0.4), w = time * 6 + i * 2.4, rr = R * (0.25 + h * 0.85); ctx.globalAlpha = f; ctx.fillRect(wx(h) + Math.cos(w) * rr, y - h * H + Math.sin(w) * rr * 0.25, Math.max(2, T * 0.14), Math.max(2, T * 0.1)); }   // Trümmer
  if (Math.sin(time * 23) > 0.2) { blitzPfad(ctx, wx(0.9), y - H * 0.9, wx(0.1), y - H * 0.1, 5, T * 0.4, Math.floor(time * 20)); doppelStrich(ctx, e.farben[1], T * 0.08, f); glow(ctx, wx(0.5), y - H * 0.5, T * 1.4, e.farben[1], 0.6 * f); }
  ctx.globalAlpha = 1;
}
/** Schneesturm: Reif am Boden, dunkle Sturmwand mit hellen Böen, Flocken jagen im Kreis. */
function schneesturmBild(ctx, e, T, camX, camY, time, f) {
  const [x, y] = P(e, T, camX, camY), R = e.r * T;
  ellipsePfad(ctx, x, y, R * 1.05, R * 0.84); ctx.globalAlpha = 0.35 * f; ctx.fillStyle = '#e8f8ff'; ctx.fill(); ctx.strokeStyle = '#5a9ad0'; ctx.lineWidth = Math.max(1, T * 0.06); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const rr = R * (0.45 + i * 0.28), w = -time * (4 - i) - i * 2;
    ellipsePfad(ctx, x, y - T * 0.5, rr, rr * 0.42, w, w + 2.6);
    ctx.globalAlpha = 0.4 * f; ctx.strokeStyle = '#3a6a9a'; ctx.lineWidth = Math.max(2, T * 0.32); ctx.stroke();
    ctx.globalAlpha = 0.8 * f; ctx.strokeStyle = i % 2 ? e.farben[0] : '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.1); ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i < 22; i++) { const w = i * 2.4 + time * 3, d = R * (0.2 + (i % 7) / 7), fx = x + Math.cos(w) * d, fy = y - T * 0.5 + Math.sin(w) * d * 0.45; ctx.moveTo(fx, fy); ctx.lineTo(fx - Math.sin(w) * T * 0.4, fy + Math.cos(w) * T * 0.18); }
  ctx.globalAlpha = f; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.06); ctx.stroke();
  glow(ctx, x, y - T * 0.5, R, e.farben[0], 0.3 * f);
  ctx.globalAlpha = 1;
}

/** Riesenprisma über dem Ziel: ein Himmelsstrahl fällt hinein, unten fächert der Regenbogen auf. */
function prismaKern(ctx, e, T, camX, camY, time, f) {
  const [x, y] = P(e, T, camX, camY), by = y - T * 0.35 + Math.sin(time * 3) * T * 0.08;
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (const [fb, br, al] of [[e.farben[0], 0.7, 0.4], ['#ffffff', 0.25, 0.9]]) { ctx.globalAlpha = al * f; ctx.fillStyle = fb; ctx.fillRect(x - T * br / 2, by - T * 10, T * br, T * 8.6); }
  ctx.globalCompositeOperation = op; ctx.globalAlpha = f;
  polyRand(ctx, [[x, by - T * 1.6], [x - T * 0.8, by], [x + T * 0.8, by]], e.farben[0], 2);
  poly(ctx, [[x, by - T * 1.5], [x - T * 0.65, by - T * 0.05], [x - T * 0.1, by - T * 0.05]], '#e0fbff');
  poly(ctx, [[x + T * 0.05, by - T * 1.45], [x + T * 0.15, by - T * 0.05], [x + T * 0.6, by - T * 0.05]], '#40a0d0');
  ctx.globalAlpha = 1;
  glow(ctx, x, by - T * 1.6, T * 1.2, '#ffffff', f);
  BOGEN.forEach((farbe, i) => glow(ctx, x + (i - 2.5) * T * 0.3, by + T * 0.15, T * 0.5, farbe, 0.8 * f));
}
/** Höllenblick: glühende Brandspur, wo der Blick schon war. */
function laserSpur(ctx, e, T, camX, camY, time, f) {
  const k = Math.min(1, e.t / e.dauer), [qx, qy] = laserRichtung(e.winkel), s0 = -e.r, s1 = (k - 0.5) * 2 * e.r;
  const [ax, ay] = P(e, T, camX, camY, e.x + qx * s0, e.y + qy * s0 * 0.8), [bx, by] = P(e, T, camX, camY, e.x + qx * s1, e.y + qy * s1 * 0.8);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
  ctx.globalAlpha = 0.55; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.55); ctx.stroke();
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.8 * f; ctx.strokeStyle = '#ff6a20'; ctx.lineWidth = Math.max(1, T * 0.22); ctx.stroke();
  ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.07); ctx.stroke();
  ctx.globalCompositeOperation = op; ctx.globalAlpha = f;
  for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6; if (q * 2 * e.r > s1 - s0) break; flamme(ctx, ax + (bx - ax) * q * (2 * e.r) / Math.max(0.01, s1 - s0), ay + (by - ay) * q * (2 * e.r) / Math.max(0.01, s1 - s0), T * 0.18, T * (0.5 + 0.25 * Math.sin(time * 18 + i * 2)), e.farben[0], e.farben[1]); }
  ctx.globalAlpha = 1;
}

// Vorahnung: jede Meisterkunst kündigt sich anders an (Bild über den zusammenlaufenden Lichtringen)
const SOG_BILD = {
  kristall(ctx, x, y, T, R, k, e) {                                       // Sechseck-Siegel dreht sich beim Aufladen, Kristalle steigen an den Ecken
    const d = k * 1.6;
    ctx.beginPath(); for (let i = 0; i <= 6; i++) { const w = (i / 6) * Math.PI * 2 + d; ctx.lineTo(x + Math.cos(w) * R * 0.85 * k, y + Math.sin(w) * R * 0.68 * k); }
    for (let i = 0; i < 3; i++) { const w = (i / 3) * Math.PI * 2 + d; ctx.moveTo(x + Math.cos(w) * R * 0.85 * k, y + Math.sin(w) * R * 0.68 * k); ctx.lineTo(x + Math.cos(w + Math.PI) * R * 0.85 * k, y + Math.sin(w + Math.PI) * R * 0.68 * k); }
    doppelStrich(ctx, e.farben[0], T * 0.07);
    for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2 + d, cx = x + Math.cos(w) * R * 0.85 * k, cy = y + Math.sin(w) * R * 0.68 * k - T * 0.5 * k; polyRand(ctx, [[cx, cy - T * 0.35], [cx + T * 0.15, cy], [cx, cy + T * 0.2], [cx - T * 0.15, cy]], i % 2 ? e.farben[0] : '#e0fbff', 1); }
  },
  glut(ctx, x, y, T, R, k, e) {                                           // glühende Spirale: genau dort schießen gleich die Säulen hoch
    const n = e.werte.n ?? 10, bis = n * k;
    ctx.beginPath();
    for (let j = 0; j <= bis * 3; j++) { const i = j / 3, f = 1 - i / n, w = e.winkel + i * 0.9; const px = x + Math.cos(w) * R * f, py = y + Math.sin(w) * R * f * 0.8; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; doppelStrich(ctx, '#ff6a20', T * 0.12); ctx.globalAlpha = 1; ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke();
    const f = 1 - bis / n, w = e.winkel + bis * 0.9; glow(ctx, x + Math.cos(w) * R * f, y + Math.sin(w) * R * f * 0.8, T * 0.9, e.farben[1], 1);
  },
  frost(ctx, x, y, T, R, k, e) {                                          // Eisblumen kriechen über den Boden
    ctx.beginPath();
    for (let b = 0; b < 6; b++) {
      const w = (b * Math.PI) / 3 + 0.3, L = R * 0.95 * k, c = Math.cos(w), s = Math.sin(w) * 0.8;
      ctx.moveTo(x, y); ctx.lineTo(x + c * L, y + s * L);
      for (const q of [0.45, 0.72]) for (const d of [-0.6, 0.6]) { const ax = x + c * L * q, ay = y + s * L * q; ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(w + d) * L * 0.25, ay + Math.sin(w + d) * L * 0.2); }
    }
    ctx.lineCap = 'round'; doppelStrich(ctx, '#ffffff', T * 0.06);
  },
  wind(ctx, x, y, T, R, k, e, time) {                                     // Windstreifen ziehen sich spiralig zusammen
    for (let i = 0; i < 5; i++) { const q = rest1(time * 1.5 + i * 0.2), rr = R * (1.3 - q * 1.0), w = i * 1.26 - time * 4; ellipsePfad(ctx, x, y, rr, rr * 0.55, w, w + 1.4); doppelStrich(ctx, '#ffffff', T * 0.06, 1 - q * 0.5); }
  },
  sterne(ctx, x, y, T, R, k, e, time) {                                   // ein Sternbild leuchtet Stern für Stern auf
    const n = Math.min(STERNBILD.length, Math.floor(k * (STERNBILD.length + 1)));
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const px = x + STERNBILD[i][0] * T, py = y + STERNBILD[i][1] * T; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    if (n > 1) { ctx.globalAlpha = 0.8; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(1, T * 0.05); ctx.stroke(); }
    for (let i = 0; i < n; i++) { const px = x + STERNBILD[i][0] * T, py = y + STERNBILD[i][1] * T; glow(ctx, px, py, T * 0.7, e.farben[1], 0.8 + 0.2 * Math.sin(time * 12 + i)); ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; sternPfad(ctx, px, py, T * 0.22, 4, time * 2 + i, 0.35); ctx.fill(); }
    if (k > 0.85) { ctx.beginPath(); ctx.moveTo(x + STERNBILD[3][0] * T, y + STERNBILD[3][1] * T); ctx.lineTo(x, y); doppelStrich(ctx, e.farben[1], T * 0.04, (k - 0.85) / 0.15); }   // das Sternbild zielt
  },
  gruft(ctx, x, y, T, R, k, e) {                                          // die Erde reißt auf, darunter glüht es
    ctx.beginPath();
    for (let i = 0; i < 5; i++) { const w = i * 1.256 + 0.4, L = R * 0.95 * k; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(w + 0.25) * L * 0.5, y + Math.sin(w + 0.25) * L * 0.4); ctx.lineTo(x + Math.cos(w) * L, y + Math.sin(w) * L * 0.8); }
    ctx.lineJoin = 'round'; doppelStrich(ctx, e.farben[1], T * 0.1); ctx.globalAlpha = 1; ctx.strokeStyle = '#ffd0a0'; ctx.lineWidth = Math.max(1, T * 0.03); ctx.stroke();
    glow(ctx, x, y, R * 0.6 * k, e.farben[1], 0.7);
  },
  sumpf(ctx, x, y, T, R, k, e, time) {                                    // der Boden wird zu brodelndem Sumpf
    ellipsePfad(ctx, x, y, R * 0.95 * k, R * 0.76 * k); ctx.globalAlpha = 0.55; ctx.fillStyle = '#2a3a14'; ctx.fill(); ctx.globalAlpha = 0.9; ctx.strokeStyle = e.farben[0]; ctx.lineWidth = Math.max(1, T * 0.08); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 7; i++) { const w = i * 2.3, d = R * 0.6 * k * ((i % 3) / 3 + 0.3), q = rest1(time * 2 + i * 0.37), px = x + Math.cos(w) * d, py = y + Math.sin(w) * d * 0.8; ctx.moveTo(px + T * 0.18 * q, py); ctx.arc(px, py, T * 0.18 * q, 0, Math.PI * 2); }
    ctx.globalAlpha = 1; ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke();
  },
  schwarm(ctx, x, y, T, R, k, e, time) {                                  // Fledermäuse kreisen über dem Ziel und ziehen sich zusammen
    for (let i = 0; i < 8; i++) { const w = time * 5 + i * 0.785, rr = R * (1 - k * 0.45); fledermaus(ctx, x + Math.cos(w) * rr, y - T * 2 + Math.sin(w) * rr * 0.35, T * 0.3, time * 30 + i, e.farben, Math.min(1, k * 4)); }
  },
  gold(ctx, x, y, T, R, k, e, time) {                                     // Goldkreis mit funkelnden Sternchen
    ellipsePfad(ctx, x, y, R * 0.9 * k, R * 0.72 * k); doppelStrich(ctx, e.farben[0], T * 0.1);
    for (let i = 0; i < 8; i++) { const w = (i / 8) * Math.PI * 2 + time, fun = Math.max(0, Math.sin(time * 9 + i * 1.7)); if (fun <= 0) continue; ctx.globalAlpha = fun; ctx.fillStyle = '#ffffff'; sternPfad(ctx, x + Math.cos(w) * R * 0.9 * k, y + Math.sin(w) * R * 0.72 * k - T * 0.2, T * 0.3 * fun, 4, 0, 0.25); ctx.fill(); }
  },
  flamme(ctx, x, y, T, R, k, e, time) {                                   // Feuersiegel: Ring mit Dreieck, Flammen laufen herum
    const rr = R * 0.85 * k;
    ellipsePfad(ctx, x, y, rr, rr * 0.8); ctx.moveTo(x, y - rr * 0.8);
    for (let i = 1; i <= 3; i++) { const w = -Math.PI / 2 + (i / 3) * Math.PI * 2; ctx.lineTo(x + Math.cos(w) * rr, y + Math.sin(w) * rr * 0.8); }
    doppelStrich(ctx, e.farben[0], T * 0.08);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 8; i++) { const w = (i / 8) * Math.PI * 2 + time * 2; flamme(ctx, x + Math.cos(w) * rr, y + Math.sin(w) * rr * 0.8, T * 0.14, T * (0.4 + 0.2 * Math.sin(time * 20 + i)) * k, e.farben[0], e.farben[1]); }
  },
  krone(ctx, x, y, T, R, k, e, time) {                                    // eine Eiskrone senkt sich vom Himmel
    const cy = y - T * 4.5 * (1 - k) * (1 - k), rx = R * (0.55 + 0.4 * k), ry = rx * 0.3;
    glow(ctx, x, cy - T * 0.6, rx * 1.3, e.farben[0], 0.7);
    for (let i = 0; i < 7; i++) {                                         // Zacken (die vorderen zuletzt)
      const w = Math.PI + (i / 6) * Math.PI, sx = x + Math.cos(w) * rx, sy = cy + Math.sin(w) * ry, h = T * (0.9 + (i % 2) * 0.5);
      polyRand(ctx, [[sx - T * 0.2, sy], [sx, sy - h], [sx + T * 0.2, sy]], e.farben[0], 1.5); poly(ctx, [[sx - T * 0.08, sy], [sx, sy - h * 0.85], [sx + T * 0.02, sy]], '#ffffff');
    }
    ellipsePfad(ctx, x, cy, rx, ry); doppelStrich(ctx, e.farben[0], T * 0.14);
    for (let i = 0; i < 5; i++) { const w = (i / 4) * Math.PI, sx = x + Math.cos(w) * rx, sy = cy + Math.sin(w) * ry; kreis(ctx, sx, sy - T * 0.05, T * 0.1, '#60d0ff'); }   // Edelsteine vorne
  },
  wolke(ctx, x, y, T, R, k, e, time) {                                    // schwarze Gewitterwolken ballen sich zusammen
    for (let i = 0; i < WOLKEN.length; i++) {
      const [ox, oy, g] = WOLKEN[i], cx = x + ox * T * (1.9 - k * 0.6), cy = y - T * 4.3 + oy * T, r = T * g * (0.6 + 0.4 * k);
      ctx.globalAlpha = 0.9 * Math.min(1, k * 3); ellipsePfad(ctx, cx, cy, r * 1.25, r * 0.75); ctx.fillStyle = '#22223a'; ctx.fill();
      ellipsePfad(ctx, cx - r * 0.15, cy - r * 0.25, r * 0.9, r * 0.45); ctx.fillStyle = '#4a4a6a'; ctx.fill();
      if (Math.sin(time * 31 + i * 2.7) > 0.8) glow(ctx, cx, cy, r * 1.4, e.farben[0], 0.8);   // es wetterleuchtet
    }
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const rx = x + (i - 4) * T * 0.45, ry = y - T * 3.8 + rest1(time * 6 + i * 0.37) * T * 3; ctx.moveTo(rx, ry); ctx.lineTo(rx - T * 0.1, ry + T * 0.4); }
    ctx.globalAlpha = 0.5 * k; ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke();   // Regen
  },
  tor(ctx, x, y, T, R, k, e, time) {                                      // ein Tor ins Totenreich öffnet sich
    const rr = R * 0.8 * k;
    ellipsePfad(ctx, x, y, rr, rr * 0.5); ctx.globalAlpha = 0.85; ctx.fillStyle = '#0a0414'; ctx.fill(); doppelStrich(ctx, e.farben[0], T * 0.12);
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2 + time * 1.5, c = Math.cos(w), s = Math.sin(w) * 0.5; ctx.moveTo(x + c * rr * 1.05, y + s * rr * 1.05); ctx.lineTo(x + c * rr * 1.25, y + s * rr * 1.25); }
    doppelStrich(ctx, e.farben[1], T * 0.05);                             // Runen am Rand
    for (let i = 0; i < 4; i++) glow(ctx, x + Math.cos(time * 3 + i * 1.6) * rr * 0.5, y + Math.sin(time * 3 + i * 1.6) * rr * 0.25 - T * 0.3, T * 0.6, e.farben[1], 0.8);   // Seelen drängen heraus
  },
};

/** Form der harten Stoßwelle je Höhepunkt: Sechseck (Kristall), Achtstern (Nova), Raute (Diamant), Zacken (Sturm, Frost),
 *  doppelter Münzrand (Gold), nach innen gesogen (Blut), sonst ein Kreis. rr = Radius nach außen, rein = Radius nach innen. */
function stossPfad(ctx, ding, x, y, rr, rein, q) {
  const ecken = (n, innen, dreh) => { ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const w = dreh + (i / (n * 2)) * Math.PI * 2, r = i % 2 ? rr * innen : rr; ctx.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r * 0.8); } };
  switch (ding) {
    case 'kristall': ecken(3, 1, 0); break;                               // Sechseck (alle Ecken gleich weit)
    case 'nova': ecken(8, 0.72, q); break;
    case 'diamant': ecken(4, 0.55, Math.PI / 4); break;
    case 'sturm': case 'frost': ecken(9, 0.84, q * 2); break;
    case 'gold': ellipsePfad(ctx, x, y, rr, rr * 0.8); ctx.moveTo(x + rr * 0.82, y); ctx.ellipse(x, y, rr * 0.82, rr * 0.66, 0, 0, Math.PI * 2); break;
    case 'blut': ellipsePfad(ctx, x, y, Math.max(0, rein), Math.max(0, rein) * 0.8); break;
    default: ellipsePfad(ctx, x, y, rr, rr * 0.8);
  }
}
const STOSS_FARBE = { kristall: '#ffffff', urknall: '#ffffff', blut: '#ff3050', sturm: '#fff070', frost: '#ffffff' };

// Höhepunkt: das Bild über Kern-Blitz und Stoßwellen (die kommen aus a.ringe, je Unterart eigene, siehe KNALL in waffenkunst.js)
const AUSBRUCH_BILD = {
  kristall(ctx, x, y, T, R, t, k, f, e, time) {                           // das Prisma zerspringt in Regenbogensplitter
    const q = Math.min(1, t * 2.5);
    for (let i = 0; i < 8; i++) {
      const w = e.w0 + i * 0.785, d = R * q * (0.6 + (i % 3) * 0.2), sx = x + Math.cos(w) * d, sy = y + Math.sin(w) * d * 0.8 - Math.sin(q * Math.PI) * T * 1.2;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(w + t * 8); ctx.globalAlpha = f;
      polyRand(ctx, [[0, -T * 0.4], [T * 0.18, 0], [0, T * 0.25], [-T * 0.18, 0]], BOGEN[i % 6], 1); poly(ctx, [[0, -T * 0.32], [T * 0.06, 0], [-T * 0.06, 0]], '#ffffff');
      ctx.restore();
    }
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 12; i++) { if (Math.sin(time * 20 + i * 2.1) < 0.3) continue; const w = i * 2.4, d = R * 0.2 + (i % 5) * R * 0.15; ctx.globalAlpha = f; ctx.fillRect(x + Math.cos(w) * d, y + Math.sin(w) * d * 0.8, Math.max(2, T * 0.1), Math.max(2, T * 0.1)); }
  },
  vulkan(ctx, x, y, T, R, t, k, f, e, time, camX, camY) {                 // Lavafontäne, Lavabomben fliegen in hohen Bögen zu ihrem Ziel, im Schlot lodert es
    ellipsePfad(ctx, x, y, R * 0.45, R * 0.25); ctx.globalAlpha = f; ctx.fillStyle = '#3a0a04'; ctx.fill(); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.1); ctx.stroke();
    glow(ctx, x, y, R * 0.5, '#ff8a30', f);
    if (t < 0.6) {                                                        // Lavafontäne schießt aus dem Schlot
      const q = t / 0.6, H = T * 5 * Math.sin(Math.min(1, q * 2) * Math.PI / 2) * (1 - q * 0.5), b = T * (0.45 + 0.15 * Math.sin(time * 30));
      ctx.globalAlpha = f; polyRand(ctx, [[x - b, y], [x - b * 0.5, y - H], [x, y - H * 1.1], [x + b * 0.5, y - H], [x + b, y]], '#ff4a10', 2);
      poly(ctx, [[x - b * 0.45, y], [x, y - H * 0.95], [x + b * 0.45, y]], '#ffd060');
    }
    for (let i = 0; i < 5; i++) flamme(ctx, x + (i - 2) * T * 0.3, y, T * 0.2, T * (1.6 - Math.abs(i - 2) * 0.4) * (0.8 + 0.2 * Math.sin(time * 22 + i)) * f, e.farben[0], e.farben[1]);
    for (const b of e.brocken ?? []) {                                    // Lavabomben fliegen in hohen Bögen zu ihrem Einschlag
      const q = (t - b.t0) / b.flug;
      if (q < 0 || q > 1) continue;
      const [zx, zy] = [b.x * T - camX, b.y * T - camY], h = Math.sin(q * Math.PI) * T * (3 + (b.flug - 0.45) * 12);
      ctx.globalAlpha = 0.25 + q * 0.4; ellipsePfad(ctx, zx, zy, T * 0.45 * q, T * 0.22 * q); ctx.fillStyle = '#1a0400'; ctx.fill();   // Schatten am Einschlagort
      const bx = x + (zx - x) * q, by = y + (zy - y) * q - h;
      ctx.globalAlpha = 1;
      for (let j = 1; j <= 3; j++) { const p = Math.max(0, q - j * 0.06), sx = x + (zx - x) * p, sy = y + (zy - y) * p - Math.sin(p * Math.PI) * T * (3 + (b.flug - 0.45) * 12); kreis(ctx, sx, sy, T * (0.13 - j * 0.03), j % 2 ? '#ff6a20' : '#ffd060'); }   // Glutschweif
      kreis(ctx, bx, by, T * 0.22, DUNKEL); kreis(ctx, bx, by, T * 0.16, '#ff8a30'); kreis(ctx, bx - T * 0.04, by - T * 0.04, T * 0.07, '#ffe070');
    }
  },
  frost(ctx, x, y, T, R, t, k, f, e, time, camX, camY) {                  // alles erstarrt: Eisfläche, jeder Gegner im Eisblock, der zerspringt
    ellipsePfad(ctx, x, y, R * 0.95, R * 0.76); ctx.globalAlpha = 0.5 * f; ctx.fillStyle = '#e0f8ff'; ctx.fill(); ctx.globalAlpha = f; ctx.strokeStyle = '#5a9ad0'; ctx.lineWidth = Math.max(1, T * 0.08); ctx.stroke();
    const auf = Math.min(1, t * 6), weg = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    for (let i = 0; i < 9; i++) { const w = (i / 9) * Math.PI * 2 + 0.2, sx = x + Math.cos(w) * R * 0.7, sy = y + Math.sin(w) * R * 0.56, h = T * (0.6 + (i % 3) * 0.3) * auf * weg; if (h <= 1) continue; ctx.globalAlpha = f; polyRand(ctx, [[sx - T * 0.18, sy], [sx - T * 0.05, sy - h], [sx + T * 0.18, sy]], e.farben[0], 1.5); poly(ctx, [[sx - T * 0.08, sy], [sx - T * 0.05, sy - h * 0.9], [sx, sy]], '#ffffff'); }
    const zer = k > 0.62 ? (k - 0.62) / 0.38 : 0;                         // jeder Gegner steckt in einem Eisblock, der Risse bekommt und zerspringt
    for (const [qx0, qy0] of e.quellen) {
      const qx = qx0 * T - camX, qy = qy0 * T - camY + T * 0.3, b = T * 0.55 * auf, h = T * 1.3 * auf;
      if (!zer) {
        ctx.globalAlpha = 0.75 * f; polyRand(ctx, [[qx - b, qy], [qx - b * 1.1, qy - h * 0.7], [qx - b * 0.5, qy - h], [qx + b * 0.6, qy - h * 0.95], [qx + b * 1.1, qy - h * 0.6], [qx + b, qy]], '#c8f0ff', 2);
        ctx.globalAlpha = 0.9 * f; poly(ctx, [[qx - b * 0.8, qy - h * 0.2], [qx - b * 0.85, qy - h * 0.7], [qx - b * 0.45, qy - h * 0.9], [qx - b * 0.55, qy - h * 0.3]], '#ffffff');
        if (k > 0.35) { ctx.beginPath(); ctx.moveTo(qx + b * 0.1, qy - h); ctx.lineTo(qx - b * 0.15, qy - h * 0.55); ctx.lineTo(qx + b * 0.3, qy - h * 0.3); ctx.moveTo(qx - b * 0.15, qy - h * 0.55); ctx.lineTo(qx - b * 0.6, qy - h * 0.45); ctx.globalAlpha = Math.min(1, (k - 0.35) * 6); ctx.strokeStyle = '#3a6a9a'; ctx.lineWidth = Math.max(1, T * 0.05); ctx.stroke(); }   // Risse
      } else for (let i = 0; i < 6; i++) {                                // Splitter fliegen auseinander und drehen sich
        const w = i * 1.05 + qx0, d = T * (0.4 + zer * 1.6), sx = qx + Math.cos(w) * d, sy = qy - h * 0.5 + Math.sin(w) * d * 0.6 + zer * zer * T * 1.5;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(w + zer * 9); ctx.globalAlpha = 1 - zer; polyRand(ctx, [[0, -T * 0.3], [T * 0.14, 0], [0, T * 0.18], [-T * 0.14, 0]], '#c8f0ff', 1); ctx.restore();
      }
    }
    for (let i = 0; i < 10; i++) { const fun = Math.sin(time * 14 + i * 2.3); if (fun < 0.4) continue; const w = i * 2.4, d = R * (0.15 + (i % 5) * 0.15); ctx.globalAlpha = f * fun; ctx.fillStyle = '#ffffff'; sternPfad(ctx, x + Math.cos(w) * d, y + Math.sin(w) * d * 0.8, T * 0.25, 4, 0, 0.25); ctx.fill(); }
  },
  sturm(ctx, x, y, T, R, t, k, f, e, time) {                              // der Tornado zerbirst: Staubring und Wirbelfetzen
    ellipsePfad(ctx, x, y, R * (0.4 + k), R * (0.4 + k) * 0.6); ctx.globalAlpha = 0.6 * f; ctx.strokeStyle = '#6a6a7a'; ctx.lineWidth = Math.max(2, T * 0.5 * f); ctx.stroke();
    for (let i = 0; i < 6; i++) { const w = i * 1.05 + time * 6, rr = R * (0.3 + k * 0.9); ellipsePfad(ctx, x, y - T * 0.5, rr, rr * 0.4, w, w + 0.9); doppelStrich(ctx, i % 2 ? e.farben[0] : '#ffffff', T * 0.07, f); }
  },
  nova(ctx, x, y, T, R, t, k, f, e, time) {                               // der hellste Stern explodiert: riesiger Achtstrahl, dann Sternenstaub
    const g = R * 0.95 * (0.4 + 0.6 * Math.min(1, t * 4));
    sternPfad(ctx, x, y - T * 0.3, g, 8, time * 1.5, 0.28); ctx.globalAlpha = 0.5 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.14); ctx.stroke();
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = f; ctx.fillStyle = e.farben[0]; ctx.fill();
    ctx.fillStyle = '#ffffff'; sternPfad(ctx, x, y - T * 0.3, g * 0.55, 4, -time * 2, 0.3); ctx.fill();
    ctx.globalCompositeOperation = op;
    for (let i = 0; i < 14; i++) { const w = i * 0.449 + e.w0, d = R * (0.3 + k * 0.9) * (0.6 + (i % 3) * 0.2); ctx.globalAlpha = f; ctx.fillStyle = i % 2 ? '#ffffff' : e.farben[0]; const s = Math.max(2, T * 0.1); ctx.fillRect(x + Math.cos(w) * d - s / 2, y + Math.sin(w) * d * 0.8 - s / 2 - k * T, s, s); }
  },
  faul(ctx, x, y, T, R, t, k, f, e, time) {                               // das Sumpfgas entzündet sich: grüne Stichflammen
    glow(ctx, x, y - T * 0.6, R * 0.8, e.farben[0], f);
    for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2 + 0.3, sx = x + Math.cos(w) * R * 0.65 * Math.min(1, t * 5), sy = y + Math.sin(w) * R * 0.52 * Math.min(1, t * 5); ctx.globalAlpha = f; flamme(ctx, sx, sy, T * 0.25, T * (1.2 + 0.5 * Math.sin(time * 19 + i * 2)) * f, e.farben[0], e.farben[1]); }
    ctx.globalAlpha = f; flamme(ctx, x, y, T * 0.5, T * 2.6 * f * (0.85 + 0.15 * Math.sin(time * 25)), e.farben[0], e.farben[1]);
  },
  blut(ctx, x, y, T, R, t, k, f, e, time, camX, camY) {                   // Blutfontänen schießen aus den Getroffenen, dann fließt das Blut in Strömen zu dir
    if (e.zx == null) return;
    const zx = e.zx * T - camX, zy = e.zy * T - camY;
    ellipsePfad(ctx, x, y, R * 0.8, R * 0.62); ctx.globalAlpha = 0.45 * f; ctx.fillStyle = '#4a0010'; ctx.fill();   // Blutlache
    sternPfad(ctx, x, y, R * 0.75 * Math.min(1, t * 5), 8, e.w0, 0.55); ctx.globalAlpha = 0.6 * f; ctx.fillStyle = '#c01030'; ctx.fill();   // Spritzer
    for (const [qx0, qy0] of e.quellen) {
      const qx = qx0 * T - camX, qy = qy0 * T - camY, mx = (qx + zx) / 2, my = Math.min(qy, zy) - T * 2;
      if (t < 0.45) { const q = t / 0.45, h = T * 2.2 * Math.sin(q * Math.PI); ctx.globalAlpha = 1; flamme(ctx, qx, qy, T * 0.22, h, '#c01030', '#ff8a9a'); }   // Blutfontäne
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.quadraticCurveTo(mx, my, zx, zy); ctx.lineCap = 'round';
      doppelStrich(ctx, '#c01030', T * 0.14, f); ctx.strokeStyle = e.farben[1]; ctx.lineWidth = Math.max(1, T * 0.04); ctx.stroke();
      for (let j = 0; j < 3; j++) { const q = rest1(time * 2 + j / 3), v = 1 - q; kreis(ctx, v * v * qx + 2 * v * q * mx + q * q * zx, v * v * qy + 2 * v * q * my + q * q * zy, T * 0.11, '#ff3050'); }
    }
    ctx.globalAlpha = 1; glow(ctx, zx, zy, T * 1.3, '#ff3050', f);
  },
  gold(ctx, x, y, T, R, t, k, f, e, time) {                               // die Riesenmünze steckt im Boden und glänzt
    const sx = x, sy = y - T * 0.8, b = Math.abs(Math.cos(time * 5)), rr = T * 0.95;
    ctx.globalAlpha = f;
    ellipsePfad(ctx, sx, sy, Math.max(1, rr * b), rr); ctx.fillStyle = '#7a5a10'; ctx.fill(); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.1); ctx.stroke();
    ellipsePfad(ctx, sx, sy, Math.max(0.5, rr * 0.8 * b), rr * 0.8); ctx.fillStyle = e.farben[0]; ctx.fill();
    ctx.fillStyle = e.farben[1]; ctx.fillRect(sx - T * 0.12 * b, sy - T * 0.4, Math.max(1, T * 0.24 * b), T * 0.8);
    for (let i = 0; i < 6; i++) { const fun = Math.sin(time * 11 + i * 1.9); if (fun < 0.3) continue; const w = i * 1.05 + time; ctx.globalAlpha = f * fun; ctx.fillStyle = '#ffffff'; sternPfad(ctx, sx + Math.cos(w) * T * 1.3, sy + Math.sin(w) * T * 1.1, T * 0.3, 4, 0, 0.25); ctx.fill(); }
  },
  donner(ctx, x, y, T, R, t, k, f, e, time) {                             // Brandstern im Boden, Funken kriechen darüber
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const w = e.w0 + i * 0.785, L = R * 0.8; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(w + 0.2) * L * 0.5, y + Math.sin(w + 0.2) * L * 0.4); ctx.lineTo(x + Math.cos(w) * L, y + Math.sin(w) * L * 0.8); }
    ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.2); ctx.stroke();
    const s = Math.floor(time * 15);
    for (let i = 0; i < 5; i++) { const w = e.w0 + i * 1.26 + s, d = R * (0.3 + ((i * 7 + s) % 5) * 0.12), px = x + Math.cos(w) * d, py = y + Math.sin(w) * d * 0.8; blitzPfad(ctx, px - T * 0.5, py, px + T * 0.5, py - T * 0.2, 4, T * 0.2, s + i); doppelStrich(ctx, e.farben[0], T * 0.05, f); }
  },
  phoenix(ctx, x, y, T, R, t, k, f, e, time) {                            // aus der Glut steigt der Phönix neu geboren empor, ein Fächer aus Feuerfedern schlägt auf
    const fa = Math.min(1, t * 4);
    for (let i = 0; i < 12; i++) {                                        // Federfächer: zwölf Riesenfedern klappen auf und wehen
      const w = (i / 12) * Math.PI * 2 + Math.sin(time * 5 + i) * 0.08, L = R * 0.85 * fa;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.75); ctx.rotate(w); ctx.globalAlpha = f;
      polyRand(ctx, [[T * 0.2, 0], [L * 0.45, -T * 0.28], [L, -T * 0.06], [L * 1.08, 0], [L, T * 0.06], [L * 0.45, T * 0.28]], i % 2 ? '#d8401a' : e.farben[0], 1);
      ctx.fillStyle = e.farben[1]; ctx.fillRect(T * 0.2, -1, Math.max(0, L * 0.85), 2);   // Federkiel
      ctx.restore();
    }
    ctx.globalAlpha = f; flamme(ctx, x, y, T * 0.5, T * (1.4 + 0.3 * Math.sin(time * 22)) * f, e.farben[0], e.farben[1]);   // Glutnest
    const q = Math.min(1, t / 0.9), py = y - T * (0.6 + q * 4.2), s = T * 1.3 * (0.6 + q * 0.5);
    glow(ctx, x, py, s * 2.4, e.farben[0], f);
    feuervogel(ctx, x, py, s, -Math.PI / 2, Math.sin(time * 9), time, e.farben, f * Math.min(1, t * 5));
  },
  diamant(ctx, x, y, T, R, t, k, f, e, time) {                            // die Krone zerspringt zu Diamantstaub
    const q = Math.min(1, t * 2.2);
    for (let i = 0; i < 6; i++) { const w = e.w0 + i * 1.05, d = R * 0.6 * q, sx = x + Math.cos(w) * d, sy = y + Math.sin(w) * d * 0.8 - Math.sin(q * Math.PI) * T; ctx.save(); ctx.translate(sx, sy); ctx.rotate(w + t * 9); ctx.globalAlpha = f; polyRand(ctx, [[0, -T * 0.5], [T * 0.2, 0], [0, T * 0.3], [-T * 0.2, 0]], e.farben[0], 1); poly(ctx, [[0, -T * 0.42], [T * 0.07, 0], [-T * 0.05, 0]], '#ffffff'); ctx.restore(); }
    for (let i = 0; i < 24; i++) { const fun = Math.sin(time * 16 + i * 1.7); if (fun < 0.2) continue; const w = i * 2.4, d = R * (0.2 + (i % 6) * 0.15) * (0.4 + 0.6 * q), px = x + Math.cos(w) * d, py = y + Math.sin(w) * d * 0.8 - k * T * 0.8; ctx.globalAlpha = f * fun; ctx.fillStyle = i % 3 ? '#ffffff' : e.farben[0]; if (i % 4) ctx.fillRect(px - 1, py - 1, Math.max(2, T * 0.08), Math.max(2, T * 0.08)); else { sternPfad(ctx, px, py, T * 0.22 * fun, 4, 0, 0.25); ctx.fill(); } }
  },
  seelen(ctx, x, y, T, R, t, k, f, e, time) {                             // alle Seelen fahren spiralig zum Himmel
    for (let i = 0; i < 10; i++) { const w = i * 0.628 + t * 3, rr = R * 0.6 * (1 - k * 0.5); geist(ctx, x + Math.cos(w) * rr, y + Math.sin(w) * rr * 0.5 - k * T * 5 * (0.6 + (i % 3) * 0.2), T * 0.3, -Math.PI / 2, time, e.farben, f); }
  },
  hoelle(ctx, x, y, T, R, t, k, f, e, time) {                             // ein letzter Blick des Auges: Strahl in die Mitte, ein Höllenauge brennt sich in den Boden und blinzelt
    const auf = Math.min(1, t * 4), rx = R * 0.85 * auf, ry = R * 0.32 * auf * Math.min(1, (1 - k) * 3);   // schließt sich zum Schluss
    ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.quadraticCurveTo(x, y - ry * 2, x + rx, y); ctx.quadraticCurveTo(x, y + ry * 2, x - rx, y);
    ctx.globalAlpha = 0.8 * f; ctx.fillStyle = '#2a0004'; ctx.fill(); ctx.lineJoin = 'round'; doppelStrich(ctx, e.farben[0], T * 0.16, f);   // glühender Umriss
    if (ry > 2) {
      ellipsePfad(ctx, x, y, ry * 0.95, ry * 0.95); ctx.globalAlpha = f; ctx.fillStyle = '#ff6a20'; ctx.fill();   // Iris aus Feuer
      ctx.fillStyle = DUNKEL; ctx.fillRect(x - T * 0.09, y - ry * 0.85, T * 0.18, ry * 1.7);   // Schlitzpupille
      glow(ctx, x, y, ry * 1.6, e.farben[0], 0.8 * f);
    }
    for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6, sx = x - rx + q * rx * 2, sy = y - Math.sin(q * Math.PI) * ry * 1.0; ctx.globalAlpha = f; flamme(ctx, sx, sy, T * 0.16, T * (0.6 + 0.35 * Math.sin(time * 18 + i * 1.7)) * f, e.farben[0], e.farben[1]); }   // Flammen am oberen Lid
    if (t < 0.25) { const q = 1 - t / 0.25; ctx.beginPath(); ctx.moveTo(x, y - T * 5.2); ctx.lineTo(x, y); ctx.lineCap = 'round'; doppelStrich(ctx, e.farben[0], T * 0.7 * q, 1); ctx.globalAlpha = q; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, T * 0.25 * q); ctx.stroke(); }   // der letzte Blick
  },
  urknall(ctx, x, y, T, R, t, k, f, e, time) {                            // Urknall: weißer Blitz, Lichtkugel, eine neue Galaxie dreht sich auf
    glow(ctx, x, y, R * 1.7, '#ffffff', 1 - Math.min(1, t * 5));           // Lichtblitz: kurz (0,2 s) und nicht bildfüllend, sonst bleibt nur weißer Nebel
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    for (const [farbe, b, v] of [[e.farben[0], 0.5, 1.6], [e.farben[1], 0.25, 1.3], ['#ffffff', 0.1, 1.9]]) { const rr = R * (0.2 + v * Math.pow(k, 0.6)); ellipsePfad(ctx, x, y, rr, rr * 0.75); ctx.globalAlpha = f * 0.8; ctx.strokeStyle = farbe; ctx.lineWidth = Math.max(1, T * b * f); ctx.stroke(); }
    const auf = Math.min(1, 0.15 + t * 1.6);
    for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 16; i++) {      // vier Spiralarme aus Sternen und Gasnebeln
      const q = i / 16, rr = R * 1.5 * q * auf, w = arm * (Math.PI / 2) + q * 5 + time * 1.2, px = x + Math.cos(w) * rr, py = y + Math.sin(w) * rr * 0.55;
      if (i % 4 === 2) { glow(ctx, px, py, T * 1.1 * (1 - q * 0.4), NEBELFARBEN[arm], 0.6 * f); ctx.globalCompositeOperation = 'lighter'; }
      const g = Math.max(2, T * 0.14 * (1 - q * 0.6)); ctx.globalAlpha = f; ctx.fillStyle = i % 4 === 0 ? '#ffffff' : NEBELFARBEN[arm]; ctx.fillRect(px - g / 2, py - g / 2, g, g);
    }
    ctx.globalCompositeOperation = op;
    glow(ctx, x, y, T * 1.5 * (1 - k * 0.5), '#ffffff', 0.9 * f);          // glühender Kern (klein, damit die Spiralarme sichtbar bleiben)
    glow(ctx, x, y, T * 2.6, e.farben[1], 0.35 * f);
  },
};
// Was vor dem Ausbruch vom Himmel fällt
const FALL_BILD = {
  gold(ctx, x, y, T, q, e, time) {                                        // eine riesige Goldmünze stürzt herab
    const h = (1 - q * q) * T * 8, sy = y - h - T * 0.8, b = Math.abs(Math.cos(time * 14)), rr = T * 0.95;
    glow(ctx, x, sy, T * 1.8, e.farben[0], 0.8);
    ellipsePfad(ctx, x, sy, Math.max(1, rr * b), rr); ctx.fillStyle = '#7a5a10'; ctx.fill(); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.1); ctx.stroke();
    ellipsePfad(ctx, x, sy, Math.max(0.5, rr * 0.8 * b), rr * 0.8); ctx.fillStyle = e.farben[0]; ctx.fill();
  },
  nova(ctx, x, y, T, q, e, time) {                                        // der hellste Stern stürzt mit langem Schweif
    const h = (1 - q * q) * T * 9, sx = x + h * 0.5, sy = y - h;
    const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.7; poly(ctx, [[sx - T * 0.4, sy], [sx + T * 2.6, sy - T * 5], [sx + T * 0.4, sy]], e.farben[0]);
    ctx.globalAlpha = 1; poly(ctx, [[sx - T * 0.15, sy], [sx + T * 2.4, sy - T * 4.8], [sx + T * 0.15, sy]], '#ffffff');
    ctx.globalCompositeOperation = op;
    glow(ctx, sx, sy, T * 2, e.farben[0], 1);
    sternPfad(ctx, sx, sy, T * 0.7, 5, time * 8, 0.45); ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(2, T * 0.1); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  },
};

Object.assign(EFFEKT_BILDER, {
  k_sog(ctx, e, T, camX, camY, time) {                                    // Vorahnung: Lichtringe laufen zusammen, die Mitte lädt sich auf
    const [x, y] = P(e, T, camX, camY), k = Math.min(1, e.t / e.dauer), R = e.r * T, f = Math.min(1, e.t / 0.1);
    glow(ctx, x, y, R * (0.2 + k * 0.4), e.farben[0], 0.3 + k * 0.5);     // nur die Mitte lädt sich auf: jede Unterart hat ihr eigenes Siegel (keine gleichen Ringe für alle)
    ctx.globalAlpha = f;
    SOG_BILD[e.ding]?.(ctx, x, y, T, R, k, e, time);
    ctx.globalAlpha = 1;
  },
  k_ausbruch(ctx, e, T, camX, camY, time) {                               // Höhepunkt und Nachglühen
    const [x, y] = P(e, T, camX, camY), R = e.r * T;
    if (e.t < e.fall) {
      const q = e.t / e.fall;
      ellipsePfad(ctx, x, y, R * 0.5 * q, R * 0.4 * q); doppelStrich(ctx, e.farben[0], T * 0.06, 0.5 + q * 0.5);   // wo es einschlägt
      ctx.globalAlpha = 1; FALL_BILD[e.ding]?.(ctx, x, y, T, q, e, time); ctx.globalAlpha = 1;
      return;
    }
    const t = e.t - e.fall, k = Math.min(1, t / Math.max(0.01, e.dauer - e.fall)), f = 1 - k;
    glow(ctx, x, y, R * (0.7 + k * 0.5), e.farben[0], 0.8 * f);           // Nachglühen am Boden
    if (t < 0.35) { const q = t / 0.35; stossPfad(ctx, e.ding, x, y, R * (0.3 + q * 1.1), R * (1.5 - q * 1.2), q); doppelStrich(ctx, STOSS_FARBE[e.ding] ?? e.farben[1], T * 0.14 * (1 - q) + 1, 1 - q); }   // harte Stoßwelle in eigener Form
    ctx.globalAlpha = 1;
    AUSBRUCH_BILD[e.ding]?.(ctx, x, y, T, R, t, k, f, e, time, camX, camY);
    ctx.globalAlpha = 1;
  },
  k_nebel(ctx, e, T, camX, camY, time) {                                  // Faulnebel: dunkle, giftgrüne Schwaden, die sich drehen
    const [x, y] = P(e, T, camX, camY), f = Math.min(1, e.t / 0.3) * Math.max(0, Math.min(1, (e.dauer - e.t) / 0.4)), auf = Math.min(1, 0.4 + e.t / 0.5), r = e.r * T * auf;
    glow(ctx, x, y, r * 1.1, e.farben[0], 0.35 * f);
    for (const w of e.wolken) {
      const ww = w.w + time * (w.g > 0.95 ? 0.6 : -0.45), d = w.d * r, cx = x + Math.cos(ww) * d, cy = y + Math.sin(ww) * d * 0.6 - T * 0.3, rr = T * w.g * (1.1 + 0.15 * Math.sin(time * 3 + w.w * 5)) * auf;
      ctx.globalAlpha = 0.5 * f; ellipsePfad(ctx, cx, cy + rr * 0.15, rr * 1.3, rr * 0.8); ctx.fillStyle = '#1e3a10'; ctx.fill();
      ctx.globalAlpha = 0.4 * f; ellipsePfad(ctx, cx, cy - rr * 0.12, rr * 1.05, rr * 0.6); ctx.fillStyle = e.farben[0]; ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  k_totenkopf(ctx, e, T, camX, camY, time) {                              // Riesenschädel: steigt auf, schreit, beißt zu, zerfällt
    const [x, y] = P(e, T, camX, camY), t = e.t, S = T * 1.5;
    const auf = Math.min(1, t / 0.35), hoch = 1 - (1 - auf) * (1 - auf), weg = t > 1.15 ? Math.min(1, (t - 1.15) / 0.35) : 0;
    ellipsePfad(ctx, x, y, S * 1.15, S * 0.38); ctx.globalAlpha = 0.65 * (1 - weg); ctx.fillStyle = '#1a0c08'; ctx.fill();   // Erdloch
    glow(ctx, x, y, S * 1.2, e.farben[1], 0.6 * (1 - weg));
    const mund = t < 0.45 ? 0.1 : t < 0.9 ? Math.min(1, (t - 0.45) / 0.12) : Math.max(0, 1 - (t - 0.9) / 0.06);   // Kiefer: auf beim Schrei, zu beim Biss
    const bx = x + (t > 0.45 && t < 0.95 ? Math.sin(time * 70) * T * 0.05 : 0), by = y - S * (0.25 + hoch * 1.05) + weg * S * 0.6;
    if (t > 0.45 && t < 0.95) for (let i = 0; i < 3; i++) { const q = ((t - 0.45) * 3 + i / 3) % 1; ellipsePfad(ctx, bx, by + S * 0.6, S * (0.5 + q * 2.2), S * (0.25 + q * 1.1)); doppelStrich(ctx, e.farben[1], T * 0.07, (1 - q) * 0.8); }   // Schrei-Wellen
    const a = 1 - weg, P2 = (px, py) => [bx + px * S, by + py * S];
    ctx.globalAlpha = a;
    const kiefer = [P2(-0.62, 0.28 + mund * 0.5), P2(0.62, 0.28 + mund * 0.5), P2(0.5, 0.7 + mund * 0.5), P2(-0.5, 0.7 + mund * 0.5)];
    if (mund > 0.15) { poly(ctx, [P2(-0.55, 0.3), P2(0.55, 0.3), P2(0.5, 0.32 + mund * 0.5), P2(-0.5, 0.32 + mund * 0.5)], '#2a0004'); glow(ctx, bx, by + S * (0.35 + mund * 0.25), S * 0.6, e.farben[1], mund * a); ctx.globalAlpha = a; }
    polyRand(ctx, kiefer, e.farben[0], 2);
    polyRand(ctx, [P2(-0.9, 0), P2(-1, -0.55), P2(-0.65, -1.05), P2(0, -1.2), P2(0.65, -1.05), P2(1, -0.55), P2(0.9, 0), P2(0.6, 0.35), P2(-0.6, 0.35)], e.farben[0], 2);
    poly(ctx, [P2(-0.9, 0), P2(-0.6, 0.35), P2(-0.15, 0.35), P2(-0.5, -0.1)], '#c8bca0');
    ctx.fillStyle = DUNKEL;
    for (const s of [-1, 1]) { const [ax, ay] = P2(s * 0.42, -0.35); ellipsePfad(ctx, ax, ay, S * 0.28, S * 0.24); ctx.fill(); }
    poly(ctx, [P2(0, -0.12), P2(-0.12, 0.12), P2(0.12, 0.12)], DUNKEL);
    for (let i = 0; i < 6; i++) { const [tx, ty] = P2(-0.45 + i * 0.18, 0.3); ctx.fillStyle = '#ffffff'; ctx.fillRect(tx - S * 0.06, ty - S * 0.02, S * 0.12, S * 0.12); const [ux, uy] = P2(-0.36 + i * 0.15, 0.2 + mund * 0.5); if (i < 5) ctx.fillRect(ux - S * 0.05, uy + S * 0.02, S * 0.1, S * 0.1); }   // Zähne
    ctx.beginPath(); const [r1x, r1y] = P2(0.3, -1.12), [r2x, r2y] = P2(0.15, -0.8), [r3x, r3y] = P2(0.35, -0.62); ctx.moveTo(r1x, r1y); ctx.lineTo(r2x, r2y); ctx.lineTo(r3x, r3y);
    if (weg > 0) { const [r4x, r4y] = P2(-0.2, -1.15), [r5x, r5y] = P2(-0.05, -0.5); ctx.moveTo(r4x, r4y); ctx.lineTo(r5x, r5y); }
    ctx.strokeStyle = DUNKEL; ctx.lineWidth = Math.max(1, T * 0.06); ctx.stroke();   // Risse
    for (const s of [-1, 1]) { const [ax, ay] = P2(s * 0.42, -0.33); glow(ctx, ax, ay, S * 0.45, e.farben[1], a); ctx.globalAlpha = a; kreis(ctx, ax, ay, S * 0.07, '#ffd0a0'); }   // glühende Augen
    ctx.globalAlpha = 1;
  },
});
