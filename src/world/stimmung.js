// Düsterwald-Stimmung über der Welt: Farbton, dunkle Ränder, Nebelschwaden, Glühwürmchen.
// Daten: data/maps/stimmung.js. game.js ruft zeichneStimmung() direkt nach world.render() auf.

import { STIMMUNGEN, WALD_KARTEN, KALT_KARTEN } from '../../data/maps/stimmung.js';
import { TILE_INFO } from '../../data/maps/tiles.js';
import { weltVon } from '../abenteuer/welt.js';
import { istVerlassen } from './kartenstil.js';

const BAUM = new Set(Object.entries(TILE_INFO).filter(([, i]) => i.name === 'tree' || i.name === 'pine').map(([c]) => c));   // Baumfelder (für die Augen)

/** Welche Stimmung passt zu dieser Karte? */
export function stimmungFuer(map) {
  if (!map) return STIMMUNGEN.draussen;
  if (map.cave || map.dungeon) return STIMMUNGEN.hoehle;              // vor indoor: der Wurzeltempel ist beides
  if (map.hausInnen || map.indoor) return STIMMUNGEN.haus;
  if (map.dorf) return STIMMUNGEN.dorf;
  if (istVerlassen(map.id)) return STIMMUNGEN.verlassen;
  if (WALD_KARTEN.has(map.id)) return STIMMUNGEN.wald;
  const region = weltVon(map.id)?.region;                            // jede Gegend fühlt sich anders an
  if (region && STIMMUNGEN[region]) return STIMMUNGEN[region];
  if (map.climate === 'kalt' || KALT_KARTEN.has(map.id)) return STIMMUNGEN.kalt;   // Schnee nicht grünlich färben
  return STIMMUNGEN.draussen;
}

const mod = (a, n) => ((a % n) + n) % n;
let randCache = null;                                                  // Vignette nur neu bauen, wenn sich Größe oder Stärke ändert

const zufall = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

const leinwand = (n) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(n, n) : Object.assign(document.createElement('canvas'), { width: n, height: n }));

/** Eine Nebelschwade als fertiges Bild (einmal gemalt, dann nur noch kopiert: schneller auf dem iPhone). dunkel = Waldnebel. */
const _nebel = {};
function nebelBild(dunkel = false) {
  if (_nebel[dunkel]) return _nebel[dunkel];
  const c = leinwand(128);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  const f = dunkel ? '110,130,120' : '205,220,210';
  g.addColorStop(0, `rgba(${f},1)`);
  g.addColorStop(1, `rgba(${f},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return (_nebel[dunkel] = c);
}

/** Lichtkreis um die Figur: innen klar, außen dunkel (Radien 2,2 und 6,5 Felder). Einmal gemalt. */
let _licht = null;
function lichtBild() {
  if (_licht) return _licht;
  const c = leinwand(256);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 128 * (2.2 / 6.5), 128, 128, 128);
  g.addColorStop(0, 'rgba(4,10,8,0)');
  g.addColorStop(1, 'rgba(4,10,8,1)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return (_licht = c);
}

/** Düsterer Wald: Lichtkreis, Lichtstrahlen, Augen im Dunkeln, Krähen, Motten, Laub und Sporen. */
function duesterWald(ctx, W, H, time, phase, kamera, welt) {
  const T = kamera?.T ?? 32, cx = kamera?.camX ?? 0, cy = kamera?.camY ?? 0;
  const dunkelZeit = phase === 'nacht' || phase === 'abend';
  const k = Math.max(2, Math.round(T / 16));
  // Lichtstrahlen fallen schräg durchs Blätterdach (nur am Tag)
  if (!dunkelZeit) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const x = mod(zufall(i, 8) * W * 1.6 - cx * 0.5 + Math.sin(time * 0.15 + i) * T, W * 1.6) - W * 0.3;
      const a = 0.05 + 0.03 * Math.sin(time * 0.6 + i * 2);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + T * 1.4, 0); ctx.lineTo(x + T * 1.4 - H * 0.45, H); ctx.lineTo(x - H * 0.45, H); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  // fallende Blätter (Tag) und schwebende Sporen (Nacht)
  for (let i = 0; i < 14; i++) {
    const fall = (time * (dunkelZeit ? 6 : 22) + zufall(i, 9) * H * 2) % (H * 1.2);
    const x = mod(zufall(i, 10) * W * 2 - cx * 0.6 + Math.sin(time * 1.3 + i) * T * 0.6, W);
    const y = dunkelZeit ? mod(H - fall - cy * 0.6, H) : mod(fall - H * 0.1 - cy * 0.6, H);
    if (dunkelZeit) {
      const an = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.7 + i));
      ctx.fillStyle = `rgba(170,255,210,${0.55 * an})`;
      ctx.fillRect(Math.round(x), Math.round(y), k, k);
    } else {
      ctx.fillStyle = i % 3 ? '#7a5a30' : '#5a4a24';
      const kipp = Math.sin(time * 3 + i) > 0;
      ctx.fillRect(Math.round(x), Math.round(y), kipp ? k * 2 : k, kipp ? k : k * 2);
    }
  }
  // Motten am Tag (blass, flatternd), Krähen kreisen hoch oben
  if (!dunkelZeit) {
    for (let i = 0; i < 4; i++) {
      const x = mod(zufall(i, 11) * W * 2 - cx * 0.9 + Math.sin(time * 2.1 + i * 3) * T * 1.2, W);
      const y = mod(zufall(i, 12) * H * 2 - cy * 0.9 + Math.cos(time * 1.7 + i) * T * 0.8, H);
      const flap = Math.sin(time * 18 + i) > 0 ? k * 2 : k;
      ctx.fillStyle = '#c8c0b0';
      ctx.fillRect(Math.round(x - flap), Math.round(y), flap, k);
      ctx.fillRect(Math.round(x + k), Math.round(y), flap, k);
      ctx.fillStyle = '#6a6258'; ctx.fillRect(Math.round(x), Math.round(y), k, k);
    }
  }
  for (let i = 0; i < 3; i++) {                                         // Krähen: schwarze Schwingen, ziehen langsam Kreise
    const w = time * (0.25 + i * 0.07) + i * 2.1, rx = W * 0.35, ry = H * 0.12;
    const x = W * (0.3 + i * 0.2) + Math.cos(w) * rx * 0.5, y = H * (0.12 + i * 0.05) + Math.sin(w) * ry;
    const s = Math.sin(time * 7 + i * 2) * k * 1.5;
    ctx.strokeStyle = '#0a0a0e'; ctx.lineWidth = k;
    ctx.beginPath(); ctx.moveTo(x - k * 4, y - s); ctx.lineTo(x, y); ctx.lineTo(x + k * 4, y - s); ctx.stroke();
  }
  // Augen im Dunkeln: in den Baumkronen blinzeln Augenpaare (Tag selten und schwach, nachts viele)
  if (welt?.charAt) {
    const x0 = Math.floor(cx / T), x1 = Math.floor((cx + W) / T), y0 = Math.floor(cy / T), y1 = Math.floor((cy + H) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const c = welt.charAt(tx, ty);
      if (!BAUM.has(c)) continue;
      const hh = Math.abs(Math.imul(tx * 73856093 ^ ty * 19349663, 2654435761)) % 997;
      if (hh % (dunkelZeit ? 23 : 61) !== 0) continue;
      const blink = Math.sin(time * 0.7 + hh) > 0.15 && Math.sin(time * 9 + hh) < 0.95;
      if (!blink) continue;
      const ex = tx * T - cx + T * 0.35, ey = ty * T - cy + T * 0.45, farbe = hh % 3 ? '#ffd040' : '#ff3a2a';
      ctx.globalAlpha = dunkelZeit ? 0.9 : 0.5;
      ctx.fillStyle = farbe;
      ctx.fillRect(Math.round(ex), Math.round(ey), k, k); ctx.fillRect(Math.round(ex + T * 0.25), Math.round(ey), k, k);
      ctx.globalAlpha = 1;
    }
  }
  // Lichtkreis um die Figur: der Wald drückt von allen Seiten
  const p = welt?.p;
  if (p) {
    const px = ((welt.abenteuer ? p.fx : p.x) + 0.5) * T - cx, py = ((welt.abenteuer ? p.fy : p.y) + 0.5) * T - cy, r = T * 6.5;
    ctx.globalAlpha = dunkelZeit ? 0.8 : 0.45;
    ctx.drawImage(lichtBild(), px - r, py - r, r * 2, r * 2);
    ctx.fillStyle = 'rgb(4,10,8)';
    ctx.fillRect(0, 0, W, Math.max(0, py - r)); ctx.fillRect(0, py + r, W, H);
    ctx.fillRect(0, py - r, Math.max(0, px - r), r * 2); ctx.fillRect(px + r, py - r, W, r * 2);
    ctx.globalAlpha = 1;
  }
}

/**
 * Malt die Stimmung über die ganze Fläche (W x H). time in Sekunden, phase = Tageszeit ('tag', 'abend', 'nacht' ...).
 * kamera = { camX, camY } der Welt: Nebel und Glühwürmchen bleiben so in der Welt, statt am Bildschirm zu kleben.
 */
export function zeichneStimmung(ctx, W, H, map, time = 0, phase = 'tag', kamera = null, welt = null) {
  const s = stimmungFuer(map);
  const cx = kamera?.camX ?? 0, cy = kamera?.camY ?? 0;
  ctx.save();
  if (s.ton) {                                                        // Farbton: Welt etwas dunkler und grüner
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = s.ton;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }
  if (s.nebel > 0) {                                                  // Nebelschwaden ziehen langsam vorbei
    for (let i = 0; i < 5; i++) {
      const breite = W * (0.5 + zufall(i, 1) * 0.5);
      const x = mod(zufall(i, 2) * (W + breite) + time * (6 + zufall(i, 3) * 8) - cx * 0.3, W + breite) - breite;
      const y = mod(H * (0.1 + zufall(i, 4) * 0.8) - cy * 0.3, H) + Math.sin(time * 0.3 + i) * H * 0.02;
      ctx.globalAlpha = s.nebel;
      ctx.drawImage(nebelBild(!!s.duester), x, y - breite / 2, breite, breite);   // fertiges Bild statt jedes Mal einen Verlauf zu rechnen
      ctx.globalAlpha = 1;
    }
  }
  if (s.lichter && (phase === 'abend' || phase === 'nacht')) {        // Glühwürmchen
    const k = Math.max(2, Math.round(Math.min(W, H) / 160));
    for (let i = 0; i < s.lichter; i++) {
      const x = mod(zufall(i, 5) * W * 2 - cx * 0.8 + Math.sin(time * 0.4 + i * 2) * W * 0.04, W);
      const y = mod(zufall(i, 6) * H * 2 - cy * 0.8 + Math.cos(time * 0.5 + i) * H * 0.03, H);
      const an = 0.5 + 0.5 * Math.sin(time * (1.5 + zufall(i, 7) * 2) + i * 3);
      if (an < 0.2) continue;
      ctx.fillStyle = s.duester ? `rgba(150,210,255,${0.18 * an})` : `rgba(220,255,140,${0.18 * an})`;   // im düsteren Wald kalt und bläulich
      ctx.fillRect(Math.round(x - k * 1.5), Math.round(y - k * 1.5), k * 4, k * 4);
      ctx.fillStyle = s.duester ? `rgba(210,240,255,${0.85 * an})` : `rgba(240,255,170,${0.85 * an})`;
      ctx.fillRect(Math.round(x), Math.round(y), k, k);
    }
  }
  if (s.teilchen) teilchen(ctx, W, H, s.teilchen, time, cx, cy);
  if (s.duester) duesterWald(ctx, W, H, time, phase, kamera, welt);
  const rand = s.rand * (phase === 'nacht' ? 0.6 : 1);               // nachts liegt schon eine Vignette (atmosphere.js)
  if (rand > 0) {                                                     // dunkle Ränder (Vignette)
    if (!randCache || randCache.W !== W || randCache.H !== H || randCache.rand !== rand || randCache.ctx !== ctx) {
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
      g.addColorStop(0, 'rgba(4,10,6,0)');
      g.addColorStop(1, `rgba(4,10,6,${rand})`);
      randCache = { W, H, rand, ctx, g };
    }
    ctx.fillStyle = randCache.g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/** Was durch die Luft treibt: Blätter, Asche, Schneeflocken, Sporen, Gischt. Leicht, damit das iPhone flüssig bleibt. */
const TEILCHEN = {
  blaetter: { n: 14, fall: 22, wind: 14, farben: ['#6a8a3a', '#a08a3a', '#8a5a2a'], gr: 2 },
  asche: { n: 26, fall: 10, wind: 8, farben: ['#8a8480', '#5a5452', '#ff9a4a'], gr: 1 },
  schnee: { n: 40, fall: 26, wind: 10, farben: ['#ffffff', '#e8f2ff'], gr: 1 },
  sporen: { n: 18, fall: -4, wind: 5, farben: ['#c8f0b0', '#e0ffd0'], gr: 1 },
  gischt: { n: 16, fall: 6, wind: 26, farben: ['#e8f4f8', '#ffffff'], gr: 1 },
};
function teilchen(ctx, W, H, art, time, cx, cy) {
  const t = TEILCHEN[art];
  if (!t) return;
  const k = Math.max(2, Math.round(Math.min(W, H) / 180));
  for (let i = 0; i < t.n; i++) {
    const x = mod(zufall(i, 11) * W + time * t.wind * (0.6 + zufall(i, 12)) + Math.sin(time * 1.3 + i) * 12 - cx * 0.6, W);
    const y = mod(zufall(i, 13) * H + time * t.fall * (0.6 + zufall(i, 14)) - cy * 0.6, H);
    ctx.globalAlpha = art === 'sporen' ? 0.4 + 0.4 * Math.sin(time * 2 + i) : 0.75;
    ctx.fillStyle = t.farben[i % t.farben.length];
    const w = k * t.gr * (art === 'blaetter' ? 1 + (Math.sin(time * 3 + i) > 0 ? 1 : 0) : 1);
    ctx.fillRect(Math.round(x), Math.round(y), w, k * t.gr);
  }
  ctx.globalAlpha = 1;
}
