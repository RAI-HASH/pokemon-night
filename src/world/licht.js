// Licht und Dunkelheit (Weltbuch, Phase 3): Nachts und in Höhlen wird die Wildnis dunkel. Licht gibt es nur um dich
// (größer mit der Laterne der Hüter) und an Rastfeuern. Nach Glockenschlägen werden die Nächte dunkler.
// Rastfeuer: setzeRastfeuer() legt auf Kampfkarten ein Feuer auf einen freien Platz (data/maps/index.js).

import { istKampf, weltVon } from '../abenteuer/welt.js';

/** Wie dunkel ist es? 0 = hell. nacht 0..1 (Tageszeit), glocke = Zahl der Glockenschläge. */
export function dunkelheit(map, nacht = 0, glocke = 0, laterne = false) {
  if (!map || map.indoor && !map.cave && !map.dungeon) return 0;
  const tiefer = Math.min(0.12, glocke * 0.02);                         // jeder Glockenschlag macht die Nächte etwas dunkler
  if (map.cave || map.dungeon) return (laterne ? 0.3 : 0.48) + tiefer;    // Höhlen sind schon dunkel gemalt (world.js), hier nur noch etwas dazu
  if (!istKampf(map.id)) return 0.3 * nacht;                            // Zuflucht: Laternen und Fenster leuchten
  return Math.min(0.72, (0.58 + tiefer) * nacht);                      // kommt zur Nachtfärbung (atmosphere.js) dazu: Wege bleiben erkennbar
}

/** Radius deines Lichtkreises in Feldern. */
export const lichtRadius = (laterne = false) => (laterne ? 4.6 : 3);

let leinwand = null, lctx = null;
const TEIL = 4;   // Dunkelheit in 1/4 Kantenlänge malen (1/16 der Pixel), die Ränder sind ohnehin weich

/**
 * Malt die Dunkelheit über die Welt und schneidet Lichtkreise hinein.
 * lichter: [{ x, y, r, warm? }] in Bildschirmpixeln (r = Radius in Pixeln). warm = Feuer (orange Schimmer).
 */
export function zeichneLicht(ctx, W, H, staerke, lichter, time = 0) {
  if (staerke <= 0.02 || !W || !H) {
    if (leinwand?.width) { leinwand.width = leinwand.height = 0; }      // Speicher freigeben, solange es hell ist
    return;
  }
  const w = Math.ceil(W / TEIL), h = Math.ceil(H / TEIL);
  if (!leinwand || leinwand.width !== w || leinwand.height !== h) {
    leinwand ??= document.createElement('canvas');                      // normale Zeichenfläche: läuft auch auf älteren iPhones
    leinwand.width = w; leinwand.height = h;
    lctx = leinwand.getContext('2d');
  }
  const x = lctx;
  if (!x) return;
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, W, H);
  x.fillStyle = `rgba(6,8,22,${Math.min(0.92, staerke)})`;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-out';                     // Lichtkreise ausschneiden
  for (const l of lichter) {
    const r = l.r * (l.warm ? 1 + 0.04 * Math.sin(time * 9 + l.x) : 1) / TEIL; // Feuer flackert
    const lx = l.x / TEIL, ly = l.y / TEIL;
    const g = x.createRadialGradient(lx, ly, r * 0.3, lx, ly, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(lx, ly, r, 0, Math.PI * 2); x.fill();
  }
  const glatt = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(leinwand, 0, 0, W, H);
  ctx.imageSmoothingEnabled = glatt;
  for (const l of lichter) {                                            // warmer Schein um Feuer
    if (!l.warm) continue;
    const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.8);
    g.addColorStop(0, `rgba(255,150,60,${0.16 * Math.min(1, staerke * 1.5)})`);
    g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
}

const FREI = new Set(['.', ',', ':']);

/**
 * Rastfeuer (Weltbuch 6b): auf jeder Kampfkarte mit Gefahr ab 2 ein Feuer, möglichst nah an der Mitte,
 * auf einem freien Platz (alle 8 Nachbarn frei, weit weg von Türen), damit es keinen Weg versperrt.
 * Gibt { karte: [x, y] } zurück und ändert die Karten (Feld 'ǻ' plus interact { rastfeuer: true }).
 * meiden: { karte: [{ x, y }] } Plätze, die frei bleiben sollen (Figuren der Monster-Geschichte).
 */
export function setzeRastfeuer(maps, meiden = {}) {
  const orte = {};
  for (const [id, m] of Object.entries(maps)) {
    if (!istKampf(id) || m.indoor || m.dg || m.dungeon || (weltVon(id)?.gefahr ?? 0) < 2) continue;
    const tueren = Object.keys(m.warps ?? {}).map((k) => k.split(',').map(Number));
    const h = m.rows.length, w = m.rows[0].length;
    let best = null, wert = Infinity;
    for (let y = 2; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        let ok = true;
        for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1 && ok; dx++) ok = FREI.has(m.rows[y + dy][x + dx]);
        if (!ok || m.rows[y][x] === ',' || m.interact?.[`${x},${y}`] || [...(m.npcs ?? []), ...(meiden[id] ?? [])].some((n) => Math.abs(n.x - x) + Math.abs(n.y - y) < 4)) continue;   // Leute brauchen Platz um sich
        if (tueren.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 4)) continue;
        if (m.boss && Math.abs(m.boss.x - x) + Math.abs(m.boss.y - y) < 4) continue;
        const d = Math.hypot(x - w / 2, y - h / 2);
        if (d < wert) { wert = d; best = [x, y]; }
      }
    }
    if (!best) continue;
    const [x, y] = best;
    const rows = m.rows.map((r, i) => (i === y ? r.slice(0, x) + 'ǻ' + r.slice(x + 1) : r));
    maps[id] = { ...m, rows, interact: { ...(m.interact ?? {}), [`${x},${y}`]: { rastfeuer: true } } };
    orte[id] = best;
  }
  return orte;
}
