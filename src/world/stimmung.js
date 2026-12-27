// Düsterwald-Stimmung über der Welt: Farbton, dunkle Ränder, Nebelschwaden, Glühwürmchen.
// Daten: data/maps/stimmung.js. game.js ruft zeichneStimmung() direkt nach world.render() auf.

import { STIMMUNGEN, WALD_KARTEN, KALT_KARTEN } from '../../data/maps/stimmung.js';

/** Welche Stimmung passt zu dieser Karte? */
export function stimmungFuer(map) {
  if (!map) return STIMMUNGEN.draussen;
  if (map.cave || map.dungeon) return STIMMUNGEN.hoehle;              // vor indoor: der Wurzeltempel ist beides
  if (map.hausInnen || map.indoor) return STIMMUNGEN.haus;
  if (map.dorf) return STIMMUNGEN.dorf;
  if (WALD_KARTEN.has(map.id)) return STIMMUNGEN.wald;
  if (map.climate === 'kalt' || KALT_KARTEN.has(map.id)) return STIMMUNGEN.kalt;   // Schnee nicht grünlich färben
  return STIMMUNGEN.draussen;
}

const mod = (a, n) => ((a % n) + n) % n;
let randCache = null;                                                  // Vignette nur neu bauen, wenn sich Größe oder Stärke ändert

const zufall = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Eine Nebelschwade als fertiges Bild (einmal gemalt, dann nur noch kopiert: schneller auf dem iPhone). */
let _nebel = null;
function nebelBild() {
  if (_nebel) return _nebel;
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(128, 128) : Object.assign(document.createElement('canvas'), { width: 128, height: 128 });
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(205,220,210,1)');
  g.addColorStop(1, 'rgba(205,220,210,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return (_nebel = c);
}

/**
 * Malt die Stimmung über die ganze Fläche (W x H). time in Sekunden, phase = Tageszeit ('tag', 'abend', 'nacht' ...).
 * kamera = { camX, camY } der Welt: Nebel und Glühwürmchen bleiben so in der Welt, statt am Bildschirm zu kleben.
 */
export function zeichneStimmung(ctx, W, H, map, time = 0, phase = 'tag', kamera = null) {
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
      ctx.drawImage(nebelBild(), x, y - breite / 2, breite, breite);   // fertiges Bild statt jedes Mal einen Verlauf zu rechnen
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
      ctx.fillStyle = `rgba(220,255,140,${0.18 * an})`;
      ctx.fillRect(Math.round(x - k * 1.5), Math.round(y - k * 1.5), k * 4, k * 4);
      ctx.fillStyle = `rgba(240,255,170,${0.85 * an})`;
      ctx.fillRect(Math.round(x), Math.round(y), k, k);
    }
  }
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
