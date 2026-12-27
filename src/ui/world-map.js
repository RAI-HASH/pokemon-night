// Weltkarte im Pausemenü: alle Orte als Punkte, verbunden durch Wege. Besuchte Orte sind farbig, deren Nachbarn
// erscheinen als graues "?". Steuerkreuz = von Ort zu Ort springen, A = hinfliegen (mit Flügelpass), B = zurück.
// Logik und Daten: src/systems/weltkarte/weltkarte.js, data/world/weltkarte.js.

import { drawFrame } from './list-box.js';
import { C, text, pill, heading, rr } from './theme.js';
import { MAPS } from '../../data/maps/index.js';
import { WELTKARTE, KANTEN, ART, bekannte, naechster, ortVon, zaehle } from '../systems/weltkarte/weltkarte.js';
import { fortschritt, komplettZaehler } from '../systems/chronik/chronik.js';
import { zyklus } from '../abenteuer/beute.js';

export class WorldMapView {
  /**
   * @param {object} opts
   * @param {() => Object<string,boolean>} opts.getVisited  besuchte Orte
   * @param {() => object} opts.getFlags                     Spielstand-Merker (für den Fortschritt je Ort)
   * @param {() => string} opts.getHere                     ID der Karte, auf der der Spieler steht
   * @param {() => {id:string,name:string}[]} opts.getFlyTargets  Ziele, zu denen man fliegen darf (leer ohne Flügelpass)
   * @param {(t:{id:string,name:string}) => void} opts.onFly
   */
  constructor({ getVisited, getFlags = () => ({}), getHere, getFlyTargets = () => [], onFly = () => {}, getPartner = () => null }) {
    this.getPartner = getPartner;    // { id, name, text }: wo der Mitspieler gerade ist (Herz auf der Karte)
    this.reisen = false;             // Reisen: besuchte Orte antippen = hinreisen
    this._punkte = [];
    this.getVisited = getVisited;
    this.getFlags = getFlags;
    this.getHere = getHere;
    this.getFlyTargets = getFlyTargets;
    this.onFly = onFly;
    this.sel = 'startdorf';
    this.here = null;
    this.cam = { x: 0, y: 0 };
    this.time = 0;
  }

  open({ reisen = false } = {}) {
    this.reisen = reisen;
    this.here = ortVon(this.getHere());
    this.sel = this.here && this.sichtbar().has(this.here) ? this.here : (this.sichtbar().has('startdorf') ? 'startdorf' : [...this.sichtbar()][0]);
    this.cam = { x: WELTKARTE[this.sel].x, y: WELTKARTE[this.sel].y };
    this.time = 0;
  }

  /** Auf die Karte getippt (Bildschirmpixel): Ort auswählen, beim Reisen gleich hinreisen. true = Karte schließen. */
  tippen(px, py, T) {
    const treffer = this._punkte.map((p) => [p, Math.hypot(p.x - px, p.y - py)]).filter(([, d]) => d < T * 0.8).sort((a, b) => a[1] - b[1])[0];
    if (!treffer) return false;
    const id = treffer[0].id;
    const ziel = this.getFlyTargets().find((t) => t.id === id);
    if (ziel && (this.reisen || this.sel === id)) { this.onFly(ziel); return true; }
    this.sel = id;
    return false;
  }

  sichtbar() {
    const s = bekannte(this.getVisited());
    if (this.here) s.add(this.here);                          // der eigene Standort ist immer zu sehen
    return s;
  }

  /** Gibt true zurück, wenn die Karte geschlossen werden soll. */
  update(input, d) {
    this.time += 1 / 60;
    const ids = this.sichtbar();
    if (!ids.has(this.sel)) this.sel = [...ids][0];
    if (d) {
      const n = naechster(this.sel, d, ids);
      if (n) this.sel = n;
    }
    const z = WELTKARTE[this.sel];                            // Ansicht gleitet zum Cursor
    this.cam.x += (z.x - this.cam.x) * 0.2;
    this.cam.y += (z.y - this.cam.y) * 0.2;
    if (input.consume('a')) {
      const ziel = this.getFlyTargets().find((t) => t.id === this.sel);
      if (ziel) { this.onFly(ziel); return true; }
    }
    return input.consume('b') || input.consume('start');
  }

  render(ctx, W, H, T) {
    const visited = this.getVisited();
    const flags = this.getFlags();
    const ids = this.sichtbar();
    const pad = Math.round(T * 0.35);
    const x = W > H ? Math.round(Math.min(T * 3.9, W * 0.21)) : Math.round(T * 0.3);     // Querformat: Platz für die Steuerknöpfe am Rand
    const y = Math.round(T * 0.4);
    const w = W - x * 2;
    const h = H - y * 2;
    drawFrame(ctx, x, y, w, h, T);

    // Kopf: Titel und Zähler
    const font = Math.round(T * 0.5);
    const head = Math.round(font * 1.9);
    heading(ctx, this.reisen ? 'REISEN' : 'WELTKARTE', x + pad, y + pad * 0.8, w - pad * 2, font);
    const z = zaehle(visited);
    const pw = pill(ctx, x + w - pad, y + pad * 0.6, `${z.besucht}/${z.gesamt} Orte`, { size: Math.round(T * 0.34), bg: C.blue, align: 'right' });
    const kz = komplettZaehler(this.getFlags());
    pill(ctx, x + w - pad - pw - T * 0.15, y + pad * 0.6, `★ ${kz.komplett}/${kz.gesamt}`, { size: Math.round(T * 0.34), bg: C.goldDark, align: 'right' });

    // Fuß: Name, Art und Hinweis
    const foot = Math.round(T * 2.15);
    const mx = x + pad;
    const my = y + pad + head;
    const mw = w - pad * 2;
    const mh = h - pad * 2 - head - foot;

    // Kartenfläche (Pergament, alles darin wird abgeschnitten)
    ctx.save();
    rr(ctx, mx, my, mw, mh, Math.round(T * 0.2));
    ctx.clip();
    ctx.fillStyle = C.paperDark;
    ctx.fillRect(mx, my, mw, mh);

    const cell = T * 0.85;                                     // Pixel pro Einheit
    const ox = mx + mw / 2 - this.cam.x * cell;
    const oy = my + mh / 2 - this.cam.y * cell;
    const px = (id) => ox + WELTKARTE[id].x * cell;
    const py = (id) => oy + WELTKARTE[id].y * cell;

    // feines Punktraster
    ctx.fillStyle = 'rgba(90,75,40,0.18)';
    const g0x = Math.floor((mx - ox) / cell);
    const g1x = Math.ceil((mx + mw - ox) / cell);
    const g0y = Math.floor((my - oy) / cell);
    const g1y = Math.ceil((my + mh - oy) / cell);
    for (let gx = g0x; gx <= g1x; gx++) for (let gy = g0y; gy <= g1y; gy++) ctx.fillRect(Math.round(ox + gx * cell) - 1, Math.round(oy + gy * cell) - 1, 2, 2);

    // Wege
    ctx.lineCap = 'round';
    for (const [a, b] of KANTEN) {
      if (!ids.has(a) || !ids.has(b)) continue;
      const fest = visited[a] && visited[b];
      ctx.strokeStyle = fest ? '#8a6a35' : 'rgba(110,95,60,0.55)';
      ctx.lineWidth = Math.max(2, T * (fest ? 0.14 : 0.1));
      ctx.setLineDash(fest ? [] : [T * 0.18, T * 0.2]);
      ctx.beginPath();
      ctx.moveTo(px(a), py(a));
      ctx.lineTo(px(b), py(b));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Orte (erst die Wege-Punkte, dann Dörfer, dann Städte oben drauf)
    const flug = new Set(this.getFlyTargets().map((t) => t.id));
    this._punkte = [];
    const ordnung = { route: 0, ort: 1, dorf: 2, stadt: 3 };
    const liste = [...ids].sort((a, b) => ordnung[WELTKARTE[a].typ] - ordnung[WELTKARTE[b].typ]);
    for (const id of liste) {
      const sx = px(id);
      const sy = py(id);
      if (sx < mx - T || sx > mx + mw + T || sy < my - T || sy > my + mh + T) continue;
      zeichnePunkt(ctx, sx, sy, T, WELTKARTE[id].typ, !!visited[id], flug.has(id));
      this._punkte.push({ id, x: sx, y: sy });
      if (visited[id] && fortschritt(id, flags)?.komplett) zeichneStern(ctx, sx + T * 0.34, sy - T * 0.34, T * 0.2);
      const m = MAPS[id];                                                // hier wartet noch eine Truhe (diesen 20-Minuten-Abschnitt)
      if (visited[id] && m?.encounters && !m.indoor && !flags.truhen?.[id]?.includes?.(zyklus())) zeichneTruhenFunkeln(ctx, sx - T * 0.36, sy - T * 0.36, T, this.time + sx * 0.01);
    }

    // Cursor
    const pulse = 1 + Math.sin(this.time * 6) * 0.08;
    const cr = T * 0.52 * pulse;
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = Math.max(2, T * 0.12);
    rr(ctx, px(this.sel) - cr, py(this.sel) - cr, cr * 2, cr * 2, cr * 0.5);
    ctx.stroke();
    ctx.strokeStyle = C.goldDark;
    ctx.lineWidth = Math.max(1, T * 0.04);
    rr(ctx, px(this.sel) - cr - T * 0.05, py(this.sel) - cr - T * 0.05, cr * 2 + T * 0.1, cr * 2 + T * 0.1, cr * 0.55);
    ctx.stroke();

    // Du bist hier: roter Pfeil über dem Ort, wippt leicht
    if (this.here && ids.has(this.here)) {
      const hx = px(this.here);
      const hy = py(this.here) - T * 0.55 - Math.abs(Math.sin(this.time * 4)) * T * 0.12;
      ctx.beginPath();
      ctx.moveTo(hx, hy + T * 0.2);
      ctx.lineTo(hx - T * 0.2, hy - T * 0.14);
      ctx.lineTo(hx + T * 0.2, hy - T * 0.14);
      ctx.closePath();
      ctx.fillStyle = C.red;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = Math.max(1.5, T * 0.06);
      ctx.stroke();
    }
    // Mitspieler: rosa Herz-Nadel mit Namen (etwas rechts versetzt, damit sie deinen Pfeil nicht verdeckt)
    const pa = this.getPartner();
    if (pa?.id && WELTKARTE[pa.id]) {
      const hx = px(pa.id) + T * 0.42, hy = py(pa.id) - T * 0.5 - Math.abs(Math.sin(this.time * 3 + 1)) * T * 0.1;
      ctx.fillStyle = '#1d1a2e';
      ctx.beginPath(); ctx.arc(hx, hy, T * 0.26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff6aa8';
      ctx.beginPath(); ctx.arc(hx, hy, T * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx - T * 0.1, hy + T * 0.15); ctx.lineTo(hx, hy + T * 0.38); ctx.lineTo(hx + T * 0.1, hy + T * 0.15); ctx.fill();
      text(ctx, '♥', hx, hy - T * 0.16, { size: Math.round(T * 0.26), color: '#fff', align: 'center' });
      pill(ctx, hx + T * 0.3, hy - T * 0.2, pa.name, { size: Math.round(T * 0.28), bg: '#c0306a', align: 'left' });
    }
    ctx.restore();

    // Rahmen um die Kartenfläche
    ctx.strokeStyle = C.line;
    ctx.lineWidth = Math.max(2, T * 0.06);
    rr(ctx, mx, my, mw, mh, Math.round(T * 0.2));
    ctx.stroke();

    // Fuß
    const fy = my + mh + pad * 0.7;
    const bekanntSel = !!visited[this.sel];
    const name = bekanntSel || this.sel === this.here ? (MAPS[this.sel]?.name ?? this.sel) : '???';
    text(ctx, name, mx, fy, { size: Math.round(T * 0.52), color: C.ink });
    const art = ART[WELTKARTE[this.sel].typ];
    const status = this.sel === this.here ? 'Hier bist du' : bekanntSel ? 'besucht' : 'noch nicht besucht';
    pill(ctx, mx + mw, fy + T * 0.02, art, { size: Math.round(T * 0.32), bg: C.night2, align: 'right' });
    const kannFliegen = flug.has(this.sel);
    text(ctx, `${status}${kannFliegen ? (this.reisen ? '   Antippen oder A = hinreisen' : '   A = hinfliegen') : this.reisen ? '   (nur besuchte Städte)' : ''}   B = zurück`, mx, fy + T * 0.82, { size: Math.round(T * 0.34), color: C.inkSoft });
    if (pa) text(ctx, `♥ ${pa.name}: ${pa.text}`, mx, fy + T * 1.28 + (bekanntSel && fortschritt(this.sel, flags) ? T * 0.46 : 0), { size: Math.round(T * 0.34), color: '#c0306a' });
    const f = bekanntSel ? fortschritt(this.sel, flags) : null;
    if (f) {
      const zeile = `Aufgaben ${f.quests[0]}/${f.quests[1]}   Trainer ${f.trainer[0]}/${f.trainer[1]}   Chronik ${f.chronik[0]}/${f.chronik[1]}${f.komplett ? '   ★ komplett' : ''}`;
      text(ctx, zeile, mx, fy + T * 1.28, { size: Math.round(T * 0.34), color: f.komplett ? C.goldDark : C.inkSoft });
    }
  }
}

/** Ein Punkt der Karte. Besucht = farbig, nur bekannt = grau. Städte Quadrat, Dörfer Kreis, Wege kleiner Punkt, Orte Dreieck. */
function zeichnePunkt(ctx, x, y, T, typ, besucht, flugziel) {
  const farbe = { stadt: C.red, dorf: C.blue, route: '#9a7b3c', ort: '#7a54a8' }[typ];
  ctx.fillStyle = besucht ? farbe : '#b3ad98';
  ctx.strokeStyle = besucht ? C.line : '#7d7864';
  ctx.lineWidth = Math.max(2, T * 0.07);
  const s = { stadt: 0.62, dorf: 0.44, route: 0.28, ort: 0.5 }[typ] * T;
  ctx.beginPath();
  if (typ === 'stadt') ctx.rect(x - s / 2, y - s / 2, s, s);
  else if (typ === 'ort') { ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x + s * 0.6, y + s * 0.45); ctx.lineTo(x - s * 0.6, y + s * 0.45); ctx.closePath(); }
  else ctx.arc(x, y, s / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (flugziel) {                                           // goldener Kern: hier kann man hinfliegen
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x, y, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!besucht) text(ctx, '?', x, y - T * 0.17, { size: Math.round(T * 0.34), color: '#fff', align: 'center' });
}

/** Kleine Truhe mit Funkeln: an diesem Ort wartet eine ungeöffnete Truhe. */
function zeichneTruhenFunkeln(ctx, x, y, T, time) {
  const b = Math.round(T * 0.3), h = Math.round(T * 0.22);
  ctx.fillStyle = '#1d1a2e'; ctx.fillRect(x - b / 2 - 1, y - h / 2 - 1, b + 2, h + 2);
  ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - b / 2, y - h / 2, b, h);
  ctx.fillStyle = '#e8b830'; ctx.fillRect(x - b / 2, y - 1, b, 2); ctx.fillRect(x - 1, y - h / 2, 2, h);
  const f = 0.5 + 0.5 * Math.sin(time * 5), l = T * 0.18 * (0.5 + f * 0.5);
  ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = Math.max(1, T * 0.04); ctx.globalAlpha = 0.4 + f * 0.6;
  ctx.beginPath(); ctx.moveTo(x + b * 0.5 - l, y - h); ctx.lineTo(x + b * 0.5 + l, y - h); ctx.moveTo(x + b * 0.5, y - h - l); ctx.lineTo(x + b * 0.5, y - h + l); ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Kleiner goldener Stern (Ort komplett erledigt). */
function zeichneStern(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = C.gold;
  ctx.fill();
  ctx.strokeStyle = C.goldDark;
  ctx.lineWidth = Math.max(1, r * 0.2);
  ctx.stroke();
}
