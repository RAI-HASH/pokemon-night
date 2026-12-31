// Tierleben: Tauben, Katzen, Hasen, Enten, Fische, Blätter, Eulen, Schneehasen, Frösche, Irrlichter, Krabben, Glut und Fledermäuse
// (Daten: data/world/tierleben.js).
// Rein zur Zierde. Die Plätze sind je Karte fest (gleich bei jedem Besuch), die Bewegung folgt der Uhr.
// Tauben, Katzen und Hasen erschrecken, wenn man zu nahe kommt, und sind nach einer Weile wieder da.
// tierBilder() gibt Einträge { y, draw } zurück: world.js sortiert sie mit den Figuren (Tiere hinter Bäumen bleiben dahinter).

import { TIERLEBEN, SCHRECK_ABSTAND, WIEDER_DA } from '../../data/world/tierleben.js';
import { hash01 } from '../systems/zeit/zeit.js';

/** Ist die Karte eine Siedlung (Häuser mit Türen)? */
function istSiedlung(map, name) {
  if (map.dorf) return true;
  let tueren = 0;
  for (const row of map.rows) for (const c of row) { const n = name(c); if (n === 'door' || n === 'dorfTuer') tueren++; }
  return tueren >= 3;
}

/** Tiere für eine Karte (draußen). name(c) = Name der Kachel. */
export function makeTierleben(map, name) {
  const rows = map.rows, h = rows.length, w = rows[0].length;
  const stadt = istSiedlung(map, name);
  const hoehle = !!map.cave;
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? name(rows[y][x]) : null);
  const liste = [];
  for (const [art, d] of Object.entries(TIERLEBEN)) {
    if (d.nurStadt && !stadt) continue;
    if (d.nurWildnis && stadt) continue;
    if (!!d.nurHoehle !== hoehle) continue;                            // Höhlen: nur Höhlentiere, draußen keine
    if (d.minWasser && rows.reduce((n, r) => n + [...r].filter((c) => d.nahe.includes(name(c))).length, 0) < d.minWasser) continue;
    const felder = new Set(d.felder);
    const plaetze = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      if (!felder.has(at(x, y))) continue;
      if (d.ufer && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !felder.has(at(x + dx, y + dy)))) continue;   // Enten: am Ufer
      if (art === 'blaetter' && at(x, y + 1) === 'tree') continue;                                                     // nur die unterste Baumreihe
      if (d.nahe && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => d.nahe.includes(at(x + dx, y + dy)))) continue;   // Krabben: am Wasser
      plaetze.push([x, y]);
    }
    const n = Math.min(d.max, Math.floor(plaetze.length / d.jeFelder));
    for (let i = 0; i < n; i++) {
      const [x, y] = plaetze[Math.floor(hash01(`${map.id}:${art}`, i) * plaetze.length)];
      const t = { art, x: x + 0.5, y: y + 0.5, seed: hash01(`${map.id}:${art}s`, i) * 100, weg: -99 };
      if (art === 'tauben') t.zahl = d.schwarm[0] + Math.floor(hash01(`${map.id}:tz`, i) * (d.schwarm[1] - d.schwarm[0] + 1));
      liste.push(t);
    }
  }
  return liste;
}

const SCHRECKHAFT = new Set(['tauben', 'katzen', 'hasen', 'schneehasen', 'froesche', 'krabben']);
const NACHTAKTIV = new Set(['katzen', 'froesche']);   // bleiben auch nachts

/**
 * Bilder der Tiere. o: { time, T, camX, camY, W, H, phase, weather, spieler: [x, y] (Felder, Mitte der Figur), schnee }.
 * Gibt [{ y, draw }] zurück.
 */
export function tierBilder(ctx, liste, o) {
  const { time, T, camX, camY, W, H, phase, weather, spieler, schnee } = o;
  const nacht = phase === 'nacht';
  const nass = weather === 'regen' || weather === 'schnee' || weather === 'sand' || weather === 'asche';
  const u = T / 16;
  const out = [];
  for (const t of liste) {
    const sx = t.x * T - camX, sy = t.y * T - camY;
    if (sx < -T * 3 || sy < -T * 3 || sx > W + T * 3 || sy > H + T * 3) continue;
    if (SCHRECKHAFT.has(t.art)) {
      if ((nacht && !NACHTAKTIV.has(t.art)) || (nass && t.art !== 'froesche')) continue;   // nachts und bei Regen sind sie weg (Frösche mögen Regen)
      const seit = time - t.weg;
      if (seit < 0) t.weg = -99;                                        // Uhr zurückgesprungen (neue Karte)
      if (seit >= WIEDER_DA && spieler && Math.hypot(spieler[0] - t.x, spieler[1] - t.y) < SCHRECK_ABSTAND) {
        t.weg = time;                                                   // erschreckt: weg von der Figur
        const l = Math.hypot(t.x - spieler[0], t.y - spieler[1]) || 1;
        t.fluchtX = (t.x - spieler[0]) / l; t.fluchtY = (t.y - spieler[1]) / l;
      }
    }
    if ((t.art === 'eulen' || t.art === 'irrlichter') && !nacht) continue;
    if (t.art === 'krabben' && nass) continue;
    if ((t.art === 'blaetter') && (schnee || nacht)) continue;
    const zeichne = ZEICHNE[t.art];
    if (zeichne) out.push({ y: t.y + (t.art === 'blaetter' ? 0.6 : t.art === 'eulen' ? -0.2 : 0), draw: () => zeichne(ctx, t, sx, sy, u, time, time - t.weg) });
  }
  return out;
}

/** Ein Pixel-Rechteck relativ zu (x, y) in 1/16-Feld-Einheiten. */
const px = (ctx, x, y, u) => (dx, dy, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(Math.round(x + dx * u), Math.round(y + dy * u), Math.ceil(w * u), Math.ceil(h * u)); };

const ZEICHNE = {
  // Tauben: picken (Kopf nickt), trippeln; erschreckt fliegen sie auf und davon
  tauben(ctx, t, sx, sy, u, time, seit) {
    for (let i = 0; i < t.zahl; i++) {
      const ox = Math.sin(t.seed + i * 2.4) * 9, oy = Math.cos(t.seed * 1.3 + i * 1.7) * 5;
      let x = sx + ox * u + Math.sin(time * 0.6 + i + t.seed) * 2 * u, y = sy + oy * u;
      const fliegt = seit < WIEDER_DA;
      if (fliegt && seit > 4) continue;                                 // weg, kommt später wieder
      let hoch = 0;
      if (fliegt) { hoch = seit * seit * 40 * u + seit * 20 * u; x += (t.fluchtX ?? 1) * seit * 60 * u + i * seit * 6 * u; y += (t.fluchtY ?? 0) * seit * 30 * u; }
      const r = px(ctx, x, y - hoch, u);
      if (!fliegt) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(Math.round(x - 2 * u), Math.round(y + 1 * u), Math.ceil(5 * u), Math.ceil(1.2 * u)); }
      const pick = !fliegt && Math.sin(time * 5 + i * 1.9 + t.seed) > 0.6;
      const links = Math.sin(t.seed + i) > 0;
      r(-2, -2, 4, 3, '#8a8a98');                                       // Körper
      r(-2, -2, 4, 1, '#a8a8b8');
      r(links ? -3 : 1, pick ? -1 : -3, 2, 2, '#6a6a78');               // Kopf (pickt nach unten)
      r(links ? -3 : 2, pick ? -0.5 : -2.5, 0.8, 0.8, '#c8e0c0');       // Halsschimmer
      if (fliegt) { const f = Math.sin(time * 30 + i) > 0 ? -2 : 0; r(-4, -2 + f, 2, 1, '#9a9aa8'); r(2, -2 + f, 2, 1, '#9a9aa8'); }
      else r(links ? 1 : -2, 0.5, 1, 0.8, '#d08a6a');                   // Füßchen
    }
  },
  // Katze: sitzt, Schwanz peitscht, blinzelt; erschreckt springt sie weg
  katzen(ctx, t, sx, sy, u, time, seit) {
    let x = sx, y = sy;
    if (seit < WIEDER_DA) { if (seit > 0.8) return; x += (t.fluchtX ?? 1) * seit * 48 * u; y += (t.fluchtY ?? 0) * seit * 48 * u - Math.sin(seit * Math.PI / 0.8) * 6 * u; }
    const fell = t.seed % 3 < 1 ? ['#e8944a', '#b86a2a'] : t.seed % 3 < 2 ? ['#3a3438', '#1e1a1e'] : ['#e8e0d8', '#b8aca0'];
    const r = px(ctx, x, y, u);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(Math.round(x - 4 * u), Math.round(y + 2 * u), Math.ceil(8 * u), Math.ceil(1.5 * u));
    const schwanz = Math.sin(time * 3 + t.seed) * 2;
    r(3, -2 + schwanz * 0.5, 1.2, 4 - schwanz * 0.5, fell[1]);          // Schwanz
    r(-3, -3, 6, 5, fell[0]);                                          // Körper
    r(-3, -1, 6, 1, fell[1]);
    r(-3, -7, 5, 4, fell[0]);                                          // Kopf
    r(-3, -8, 1.5, 1.5, fell[0]); r(0.5, -8, 1.5, 1.5, fell[0]);       // Ohren
    const zu = Math.sin(time * 0.9 + t.seed) > 0.92;
    r(-2, -6, 1, zu ? 0.4 : 1, zu ? fell[1] : '#7ad86a'); r(0.5, -6, 1, zu ? 0.4 : 1, zu ? fell[1] : '#7ad86a');   // Augen
    r(-1, -4.6, 1, 0.6, '#e89aa0');                                    // Nase
  },
  // Hase: sitzt, mümmelt, hoppelt ab und zu; erschreckt hoppelt er schnell weg ins Gras
  hasen(ctx, t, sx, sy, u, time, seit, fell = ['#b09070', '#8a6a50']) {
    let x = sx, y = sy, hop = 0;
    const takt = (time * 0.25 + t.seed) % 4;
    if (takt < 0.6) { const k = takt / 0.6; x += Math.sin(t.seed) * 10 * k * u; hop = Math.sin(k * Math.PI * 2) ** 2 * 4 * u; }
    else x += Math.sin(t.seed) * 10 * u * (takt < 2 ? 1 : Math.max(0, 1 - (takt - 2) / 0.6));
    if (seit < WIEDER_DA) { if (seit > 1.2) return; x += (t.fluchtX ?? 1) * seit * 70 * u; y += (t.fluchtY ?? 0) * seit * 70 * u; hop = Math.abs(Math.sin(seit * 14)) * 5 * u; }
    const r = px(ctx, x, y - hop, u);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(Math.round(x - 3 * u), Math.round(y + 2 * u), Math.ceil(6 * u), Math.ceil(1.3 * u));
    const links = Math.sin(t.seed * 3) > 0;
    r(-3, -3, 6, 5, fell[0]); r(-3, 1, 6, 1, fell[1]);                 // Körper
    r(links ? 2 : -4, -1, 2, 2, '#f0ece4');                            // Schwänzchen
    r(links ? -5 : 2, -5, 4, 4, fell[0]);                              // Kopf
    const ohr = Math.sin(time * 2 + t.seed) > 0.7 ? 1 : 0;
    r(links ? -4 : 3, -9 + ohr, 1.2, 4, fell[0]); r(links ? -2.5 : 4.5, -9, 1.2, 4, fell[0]);   // Ohren
    r(links ? -4 : 4, -4, 0.9, 0.9, '#1e1a1e');                        // Auge
  },
  // Schneehase: wie der Hase, aber weiß (Winterfell)
  schneehasen(ctx, t, sx, sy, u, time, seit) { ZEICHNE.hasen(ctx, t, sx, sy, u, time, seit, ['#f4f6fa', '#c8d0dc']); },
  // Frosch: sitzt, die Kehle bläht sich beim Quaken; erschreckt springt er weg
  froesche(ctx, t, sx, sy, u, time, seit) {
    let x = sx, y = sy, hop = 0;
    if (seit < WIEDER_DA) { if (seit > 0.7) return; x += (t.fluchtX ?? 1) * seit * 50 * u; y += (t.fluchtY ?? 0) * seit * 50 * u; hop = Math.sin(seit / 0.7 * Math.PI) * 6 * u; }
    const r = px(ctx, x, y - hop, u);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(Math.round(x - 3 * u), Math.round(y + 1 * u), Math.ceil(6 * u), Math.ceil(1.2 * u));
    r(-3, -2, 6, 3, '#4a8a3a'); r(-3, 0, 6, 1, '#2e5e26');               // Körper
    r(-4, 0, 1.5, 1, '#3a7030'); r(2.5, 0, 1.5, 1, '#3a7030');            // Beine
    r(-2.5, -3.5, 1.5, 1.5, '#5aa04a'); r(1, -3.5, 1.5, 1.5, '#5aa04a');  // Augenhügel
    r(-2, -3, 0.8, 0.8, '#1a1a10'); r(1.5, -3, 0.8, 0.8, '#1a1a10');
    const quak = Math.sin(time * 1.3 + t.seed) > 0.75 && Math.sin(time * 12) > 0;
    if (quak) r(-1.5, -0.5, 3, 2, '#d8e8a0');                            // Kehlblase
  },
  // Irrlicht: blaugrüne Kugel, die über dem Moor schwebt und pulsiert, mit Schweif
  irrlichter(ctx, t, sx, sy, u, time) {
    for (let i = 3; i >= 0; i--) {
      const tt = time - i * 0.12;
      const x = sx + Math.sin(tt * 0.5 + t.seed) * 14 * u + Math.sin(tt * 1.7 + t.seed * 2) * 3 * u;
      const y = sy - 6 * u + Math.cos(tt * 0.4 + t.seed) * 8 * u + Math.sin(tt * 2.3) * 2 * u;
      const puls = 0.6 + 0.4 * Math.sin(time * 3 + t.seed);
      const g = i ? 0.25 / i : 1;
      ctx.fillStyle = `rgba(120,255,220,${0.18 * puls * g})`; ctx.fillRect(Math.round(x - 4 * u), Math.round(y - 4 * u), Math.ceil(8 * u), Math.ceil(8 * u));
      ctx.fillStyle = `rgba(200,255,240,${puls * g})`; ctx.fillRect(Math.round(x - 1 * u), Math.round(y - 1 * u), Math.ceil(2 * u), Math.ceil(2 * u));
    }
  },
  // Krabbe: läuft seitwärts hin und her, Scheren klappen; erschreckt flitzt sie davon
  krabben(ctx, t, sx, sy, u, time, seit) {
    let x = sx + Math.sin(time * 0.8 + t.seed) * 6 * u, y = sy;
    if (seit < WIEDER_DA) { if (seit > 0.9) return; x += (t.fluchtX ?? 1) * seit * 60 * u; y += (t.fluchtY ?? 0) * seit * 60 * u; }
    const r = px(ctx, x, y, u);
    const bein = Math.sin(time * 16) > 0 ? 0.5 : 0;
    r(-4, -0.5 + bein, 1.5, 1, '#a83a2a'); r(2.5, -0.5 - bein, 1.5, 1, '#a83a2a');   // Beine
    r(-2.5, -2, 5, 2.5, '#d8583a'); r(-2.5, -2, 5, 0.8, '#f07858');                 // Panzer
    const auf = Math.sin(time * 4 + t.seed) > 0 ? 1 : 0;
    r(-4.5, -3.5 - auf, 1.8, 1.6, '#e8684a'); r(2.7, -3.5 - auf, 1.8, 1.6, '#e8684a');   // Scheren
    r(-1.2, -3, 0.7, 1, '#1a1010'); r(0.6, -3, 0.7, 1, '#1a1010');                  // Stielaugen
  },
  // Glut: Funken steigen aus der Asche und verglühen
  glut(ctx, t, sx, sy, u, time) {
    for (let i = 0; i < 3; i++) {
      const periode = 2.2 + i * 0.6, k = ((time + t.seed * 0.29 + i * 0.9) % periode) / periode;
      const x = sx + Math.sin(k * 6 + t.seed + i * 2) * 3 * u + (i - 1) * 3 * u, y = sy + 4 * u - k * 20 * u;
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = k < 0.4 ? '#ffe070' : k < 0.7 ? '#ff9a30' : '#c84020';
      ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u), Math.ceil(u));
      ctx.globalAlpha = 1;
    }
  },
  // Fledermaus: flattert in Schleifen durch die Höhle
  fledermaeuse(ctx, t, sx, sy, u, time) {
    const x = sx + Math.sin(time * 0.9 + t.seed) * 20 * u + Math.sin(time * 2.1 + t.seed) * 4 * u;
    const y = sy - 10 * u + Math.sin(time * 1.8 + t.seed * 1.3) * 6 * u;
    const r = px(ctx, x, y, u);
    const f = Math.sin(time * 18 + t.seed) > 0;
    r(-1, -1, 2, 2, '#2a2230');                                         // Körper
    r(-0.8, -0.6, 0.5, 0.5, '#ff5040'); r(0.3, -0.6, 0.5, 0.5, '#ff5040');   // Augen
    if (f) { r(-4, -2, 3, 1, '#3a3040'); r(1, -2, 3, 1, '#3a3040'); }
    else { r(-4, 0, 3, 1, '#3a3040'); r(1, 0, 3, 1, '#3a3040'); }
  },
  // Entenfamilie: Mutter vorn, zwei Küken hinterher, kleine Wellen
  enten(ctx, t, sx, sy, u, time) {
    const w = time * 0.35 + t.seed;
    for (let i = 0; i < 3; i++) {
      const a = w - i * 0.35;
      const x = sx + Math.cos(a) * 7 * u, y = sy + Math.sin(a) * 3 * u;
      const r = px(ctx, x, y, u);
      const gross = i === 0;
      const rechts = -Math.sin(a) > 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1, u * 0.6);
      ctx.beginPath(); ctx.ellipse(x, y + 1.5 * u, (gross ? 5 : 3) * u, 1.2 * u, 0, 0, Math.PI * 2); ctx.stroke();
      if (gross) {
        r(-3, -2, 6, 3, '#c8b890'); r(-3, -2, 6, 1, '#e0d4b0');
        r(rechts ? 1 : -3, -5, 2.5, 3, '#2a6a3a'); r(rechts ? 3.5 : -4, -4, 1.5, 1, '#e8a030');   // Kopf, Schnabel
      } else {
        r(-1.5, -1, 3, 2, '#f0d860'); r(rechts ? 0.5 : -1.5, -2.5, 1.5, 1.5, '#f0d860'); r(rechts ? 2 : -2.2, -2, 0.8, 0.6, '#e8a030');
      }
    }
  },
  // Fisch: springt alle paar Sekunden im Bogen aus dem Wasser, Spritzer und Ring
  fische(ctx, t, sx, sy, u, time) {
    const periode = 6 + (t.seed % 5), k = ((time + t.seed) % periode) / 0.7;
    if (k > 1.6) return;
    if (k <= 1) {
      const x = sx + (k - 0.5) * 8 * u, y = sy - Math.sin(k * Math.PI) * 7 * u;
      const r = px(ctx, x, y, u);
      r(-2, -1, 4, 2, '#8ab0c8'); r(-2, -1, 4, 0.8, '#c8e0f0'); r(2, -1.5, 1.5, 3, '#6a90a8');
      if (k < 0.15 || k > 0.85) for (let i = 0; i < 3; i++) r(-3 + i * 2.5, -2 - i % 2, 1, 1, '#e8f6ff');
    }
    const ring = Math.min(1, Math.max(0, k - 0.9) / 0.7);
    if (ring > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - ring)})`; ctx.lineWidth = Math.max(1, u * 0.7);
      ctx.beginPath(); ctx.ellipse(sx + 4 * u, sy, (2 + ring * 6) * u, (1 + ring * 2) * u, 0, 0, Math.PI * 2); ctx.stroke();
    }
  },
  // Blätter: segeln vom Baum zu Boden, pendeln hin und her
  blaetter(ctx, t, sx, sy, u, time) {
    for (let i = 0; i < 2; i++) {
      const periode = 5 + i * 1.7, k = ((time + t.seed * 0.37 + i * 2.3) % periode) / periode;
      const x = sx + Math.sin(k * 9 + t.seed + i) * 6 * u + (i ? 4 : -4) * u, y = sy - 10 * u + k * 22 * u;
      const f = (t.seed + i) % 3 < 1 ? '#d8a030' : (t.seed + i) % 3 < 2 ? '#7ab04a' : '#c86a2a';
      ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
      const r = px(ctx, x, y, u);
      if (Math.sin(k * 18 + i) > 0) r(-1, 0, 2, 1, f); else r(-0.5, -0.5, 1, 2, f);
      ctx.globalAlpha = 1;
    }
  },
  // Eule: zwei leuchtende Augen im Baum, blinzeln ab und zu, dreht den Kopf
  eulen(ctx, t, sx, sy, u, time) {
    const zu = Math.sin(time * 0.8 + t.seed) > 0.94;
    const dreh = Math.sin(time * 0.3 + t.seed) * 1.5;
    const r = px(ctx, sx + dreh * u, sy - 8 * u, u);
    ctx.fillStyle = 'rgba(255,220,120,0.18)'; ctx.fillRect(Math.round(sx + (dreh - 4) * u), Math.round(sy - 11 * u), Math.ceil(8 * u), Math.ceil(5 * u));
    r(-3, -2, 2, zu ? 0.4 : 2, '#ffe070'); r(1, -2, 2, zu ? 0.4 : 2, '#ffe070');
    if (!zu) { r(-2.4, -1.4, 0.8, 0.8, '#1a1008'); r(1.6, -1.4, 0.8, 0.8, '#1a1008'); }
  },
};
