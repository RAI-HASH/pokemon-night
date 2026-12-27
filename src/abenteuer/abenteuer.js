// Abenteuer-Modus (Vorbild: Action-Abenteuer wie „The Minish Cap“, siehe docs/minish-cap-analyse.md):
// Herzen, Schwertschlag, Gras schneiden, Gegner, Funde (Herz, Münzen).
// Läuft nur im Spielmodus ohne Monster (data/spielmodus.js). Die Welt (src/world/world.js) ruft uns über Haken auf.
//
// Die Gegner sind PLATZHALTER (schlichte Schatten), bis der Nutzer eigene Gegner gestaltet.

import { TILE_INFO } from '../../data/maps/tiles.js';

export const START_HERZEN = 6;          // in halben Herzen: 6 = 3 Herzen
export const SCHWERT_DAUER = 0.24;      // Sekunden pro Schlag
export const UNVERWUNDBAR = 1.2;        // nach einem Treffer kurz unverwundbar (Figur blinkt)
export const GEGNER_KP = 2;             // zwei Schwerttreffer
export const FUND_DAUER = 10;           // so lange liegt ein Fund, bevor er verschwindet
const GEGNER_TEMPO = 2;                 // Felder pro Sekunde
const SICHT = 5;                        // so nah muss man kommen, damit ein Gegner einen verfolgt
const SCHNEIDBAR = { G: '.', u: '.' };  // hohes Gras und Büsche werden zu kurzem Gras (bis man die Karte wieder betritt)
const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class Abenteuer {
  /**
   * @param {object} flags            Spielstand-Merker; hier liegen die Herzen (flags.herzen = { max, hp })
   * @param {(n:number)=>void} onGeld Münzen aufgehoben
   * @param {()=>void} onTod          alle Herzen weg
   * @param {(art:string)=>void} ton  Geräusch: 'schlag' | 'treffer' | 'aua' | 'fund' | 'gras' | 'weg'
   * @param {()=>number} zufall       Zufallszahl 0..1 (Tests können sie festlegen)
   */
  constructor({ flags, onGeld = () => {}, onTod = () => {}, ton = () => {}, zufall = Math.random }) {
    this.flags = flags;
    flags.herzen ??= { max: START_HERZEN, hp: START_HERZEN };
    this.onGeld = onGeld;
    this.onTod = onTod;
    this.ton = ton;
    this.zufall = zufall;
    this.gegner = [];
    this.funde = [];
    this.teilchen = [];
    this.schlag = null;          // { t, dir, getroffen }
    this.unverwundbar = 0;
    this.time = 0;
  }

  get herzen() { return this.flags.herzen; }

  /** Alle Herzen wieder voll (Pflegehaus, Gasthof, Aufwachen). */
  heilen() { this.herzen.hp = this.herzen.max; }

  /** Neue Karte betreten: Gegner verteilen, alte Funde weg. */
  neueKarte(world) {
    this.gegner = [];
    this.funde = [];
    this.teilchen = [];
    this.schlag = null;
    const felder = [];
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        if (!TILE_INFO[world.charAt(x, y)]?.encounter) continue;          // Gegner wohnen dort, wo früher wilde Monster waren
        if (Math.abs(x - world.p.x) + Math.abs(y - world.p.y) < 6) continue;
        if (!this._frei(world, x, y)) continue;
        felder.push([x, y]);
      }
    }
    const n = Math.min(5, Math.round(felder.length / 40) + (felder.length ? 1 : 0));
    for (let i = 0; i < n && felder.length; i++) {
      const [x, y] = felder.splice(Math.floor(this.zufall() * felder.length), 1)[0];
      this.gegner.push({ x, y, fromX: x, fromY: y, wp: 1, moving: false, kp: GEGNER_KP, cool: 0.5 + this.zufall() * 1.5, aua: 0, dir: 'down' });
    }
  }

  /** Darf ein Gegner auf dieses Feld? (keine Wände, Türen, Kanten, Leute) */
  _frei(world, x, y) {
    if (world.isBlocked(x, y)) return false;
    const t = world.tileAt(x, y);
    if (!t || t.ledge || t.hazard || t.slide || t.push) return false;
    if (world.map.warps?.[`${x},${y}`]) return false;
    return !this.gegner.some((g) => (g.x === x && g.y === y));
  }

  /** A gedrückt und vor dir ist nichts zum Reden: Schwertschlag. */
  schwert(world) {
    if (this.schlag) return;
    this.schlag = { t: 0, dir: world.p.dir, getroffen: false };
    this.ton('schlag');
  }

  /** Während eines Schlags bleibt die Figur stehen. */
  gesperrt() { return !!this.schlag; }

  /** Spieler blinkt nach einem Treffer. */
  sichtbar() { return this.unverwundbar <= 0 || Math.floor(this.unverwundbar * 14) % 2 === 0; }

  update(dt, world) {
    this.time += dt;
    this.unverwundbar = Math.max(0, this.unverwundbar - dt);
    const p = world.p;
    const px = p.moving ? p.fromX + (p.x - p.fromX) * p.progress : p.x;
    const py = p.moving ? p.fromY + (p.y - p.fromY) * p.progress : p.y;

    // Schwert
    if (this.schlag) {
      const s = this.schlag;
      s.t += dt;
      if (!s.getroffen && s.t >= SCHWERT_DAUER * 0.3) { s.getroffen = true; this._triff(world, s.dir); }
      if (s.t >= SCHWERT_DAUER) this.schlag = null;
    }

    // Gegner
    for (const g of this.gegner) {
      g.aua = Math.max(0, g.aua - dt);
      if (g.moving) {
        g.wp += dt * (g.stoss ? GEGNER_TEMPO * 3 : GEGNER_TEMPO);
        if (g.wp >= 1) { g.wp = 1; g.moving = false; g.stoss = false; g.fromX = g.x; g.fromY = g.y; }
        continue;
      }
      g.cool -= dt;
      if (g.cool > 0) continue;
      const dx = p.x - g.x, dy = p.y - g.y;
      let dir;
      if (Math.abs(dx) + Math.abs(dy) <= SICHT && this.zufall() < 0.7) {                      // verfolgen
        dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      } else if (this.zufall() < 0.6) {
        dir = ['up', 'down', 'left', 'right'][Math.floor(this.zufall() * 4)];
      }
      g.cool = 0.25 + this.zufall() * 0.9;
      if (!dir) continue;
      g.dir = dir;
      const [vx, vy] = VEC[dir];
      if (this._frei(world, g.x + vx, g.y + vy)) this._gehe(g, vx, vy);
    }

    // Berührt ein Gegner die Figur?
    if (this.unverwundbar <= 0) {
      for (const g of this.gegner) {
        const gx = g.fromX + (g.x - g.fromX) * g.wp, gy = g.fromY + (g.y - g.fromY) * g.wp;
        if (Math.abs(gx - px) < 0.7 && Math.abs(gy - py) < 0.7) { this._autsch(world, g); break; }
      }
    }

    // Funde einsammeln
    for (const f of this.funde) f.t += dt;
    this.funde = this.funde.filter((f) => {
      if (f.t >= FUND_DAUER) return false;
      if (Math.abs(f.x - px) < 0.6 && Math.abs(f.y - py) < 0.6) {
        if (f.art === 'herz') this.herzen.hp = Math.min(this.herzen.max, this.herzen.hp + 2);
        else this.onGeld(f.wert);
        this.ton('fund');
        return false;
      }
      return true;
    });

    // Teilchen (Grasschnipsel, Rauch)
    for (const t of this.teilchen) { t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vy += 9 * dt * (t.fall ?? 1); }
    this.teilchen = this.teilchen.filter((t) => t.t < t.dauer);
  }

  _gehe(g, vx, vy, stoss = false) {
    g.fromX = g.x; g.fromY = g.y;
    g.x += vx; g.y += vy;
    g.wp = 0; g.moving = true; g.stoss = stoss;
  }

  /** Das Schwert trifft das Feld vor dir. */
  _triff(world, dir) {
    const p = world.p;
    const [vx, vy] = VEC[dir];
    const fx = p.x + vx, fy = p.y + vy;
    let treffer = false;
    for (const g of [...this.gegner]) {
      const gx = g.fromX + (g.x - g.fromX) * g.wp, gy = g.fromY + (g.y - g.fromY) * g.wp;
      if (Math.hypot(gx - fx, gy - fy) > 0.9 && Math.hypot(gx - p.x, gy - p.y) > 0.6) continue;
      treffer = true;
      g.kp--;
      g.aua = 0.3;
      if (g.kp <= 0) {
        this.gegner.splice(this.gegner.indexOf(g), 1);
        this._wolke(gx, gy, '#5a4a7a', 10);
        this._fallenLassen(Math.round(gx), Math.round(gy), 0.35, 0.45);
        this.ton('weg');
      } else {
        g.cool = 0.6;
        if (!g.moving && this._frei(world, g.x + vx, g.y + vy)) this._gehe(g, vx, vy, true);   // zurückgestoßen
        this.ton('treffer');
      }
    }
    const c = world.charAt(fx, fy);
    if (!treffer && SCHNEIDBAR[c] && world.rows[fy]?.[fx] === c) {
      world.geschnitten.set(`${fx},${fy}`, SCHNEIDBAR[c]);
      this._wolke(fx, fy, c === 'u' ? '#3f8a3a' : '#5cb848', 8, 0.6);
      this._fallenLassen(fx, fy, 0.1, 0.12);
      this.ton('gras');
    }
  }

  /** Mit etwas Glück liegt danach ein Herz oder Münzen da. */
  _fallenLassen(x, y, herzChance, muenzChance) {
    const r = this.zufall();
    if (r < herzChance) this.funde.push({ x, y, art: 'herz', t: 0 });
    else if (r < herzChance + muenzChance) this.funde.push({ x, y, art: 'muenze', wert: this.zufall() < 0.2 ? 5 : 1, t: 0 });
  }

  _autsch(world, g) {
    this.herzen.hp = Math.max(0, this.herzen.hp - 1);
    this.unverwundbar = UNVERWUNDBAR;
    this.ton('aua');
    const p = world.p;
    const auf = g.x === p.x && g.y === p.y;                                 // läuft der Gegner gerade auf dein Feld? Dann zählt, woher er kommt
    const qx = auf ? g.fromX : g.x, qy = auf ? g.fromY : g.y;
    const dx = Math.sign(p.x - qx), dy = Math.sign(p.y - qy);              // Rückstoß weg vom Gegner (wenn dort frei ist)
    const [vx, vy] = dx || dy ? (Math.abs(p.x - qx) >= Math.abs(p.y - qy) && dx ? [dx, 0] : [0, dy]) : VEC[{ up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir]];
    if (!p.moving && !world.isBlocked(p.x + vx, p.y + vy) && !world.map.warps?.[`${p.x + vx},${p.y + vy}`]) world.teleport({ x: p.x + vx, y: p.y + vy, dir: p.dir });
    if (this.herzen.hp <= 0) { this.heilen(); this.onTod(); }
  }

  _wolke(x, y, farbe, n, fall = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.zufall();
      this.teilchen.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 1.5 * fall, farbe, t: 0, dauer: 0.45, fall });
    }
  }

  /** Was die Welt zwischen ihre Figuren sortiert: [{ y, draw }]. */
  figuren(world, ctx, camX, camY, T) {
    const out = [];
    const p = world.p;
    const px = p.moving ? p.fromX + (p.x - p.fromX) * p.progress : p.x;
    const py = p.moving ? p.fromY + (p.y - p.fromY) * p.progress : p.y;
    for (const f of this.funde) {
      if (f.t > FUND_DAUER - 3 && Math.floor(f.t * 8) % 2) continue;      // blinkt, kurz bevor er verschwindet
      out.push({ y: f.y - 0.1, draw: () => zeichneFund(ctx, f, f.x * T - camX, f.y * T - camY, T, this.time) });
    }
    for (const g of this.gegner) {
      const gx = g.fromX + (g.x - g.fromX) * g.wp, gy = g.fromY + (g.y - g.fromY) * g.wp;
      out.push({ y: gy, draw: () => zeichneSchatten(ctx, gx * T - camX, gy * T - camY, T, this.time + gx, g.aua > 0) });
    }
    if (this.schlag) {
      const s = this.schlag;
      out.push({ y: py + (s.dir === 'up' ? -0.01 : 0.01), draw: () => zeichneSchwert(ctx, (px + 0.5) * T - camX, (py + 0.55) * T - camY, T, s.dir, s.t / SCHWERT_DAUER) });
    }
    out.push({ y: 999, draw: () => {
      for (const t of this.teilchen) {
        ctx.globalAlpha = 1 - t.t / t.dauer;
        ctx.fillStyle = t.farbe;
        const s = Math.max(2, Math.round(T * 0.12));
        ctx.fillRect(Math.round(t.x * T - camX - s / 2), Math.round(t.y * T - camY - s / 2), s, s);
      }
      ctx.globalAlpha = 1;
    } });
    return out;
  }

  /** Herzen oben links. */
  hud(ctx, W, H, T) {
    const { max, hp } = this.herzen;
    const s = Math.max(1, Math.round(T / 16));            // Pixelgröße eines Herzens (9x8 Pixel)
    for (let i = 0; i < max / 2; i++) {
      const voll = hp - i * 2;
      zeichneHerz(ctx, Math.round(T * 0.3 + i * s * 10), Math.round(T * 0.3), s, voll >= 2 ? 1 : voll === 1 ? 0.5 : 0);
    }
  }
}

// ---------------- Zeichnen ----------------

const HERZ = [
  '.XX...XX.',
  'XooX.XooX',
  'XoooXoooX',
  'XoooooooX',
  '.XoooooX.',
  '..XoooX..',
  '...XoX...',
  '....X....',
];

/** Ein Herz aus Pixeln; anteil 1 = voll, 0.5 = halb, 0 = leer. */
export function zeichneHerz(ctx, x, y, s, anteil) {
  HERZ.forEach((zeile, r) => {
    for (let c = 0; c < zeile.length; c++) {
      const z = zeile[c];
      if (z === '.') continue;
      let farbe = '#1d1a2e';
      if (z === 'o') farbe = anteil === 1 || (anteil === 0.5 && c < 4.5) ? (r === 1 && c % 4 === 2 ? '#ffb0b8' : '#e83048') : '#5a3040';
      ctx.fillStyle = farbe;
      ctx.fillRect(x + c * s, y + r * s, s, s);
    }
  });
}

function zeichneFund(ctx, f, ox, oy, T, time) {
  const u = T / 16;
  const hop = Math.sin(time * 5 + f.x) * u * 0.8;
  ctx.fillStyle = 'rgba(10,20,10,0.25)';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + 12 * u), Math.round(6 * u), Math.round(2 * u));
  if (f.art === 'herz') zeichneHerz(ctx, Math.round(ox + 4 * u), Math.round(oy + 3 * u + hop), Math.max(1, Math.round(u * 0.9)), 1);
  else {
    const cx = ox + 8 * u, cy = oy + 7 * u + hop;
    ctx.fillStyle = '#1d1a2e';
    ctx.fillRect(Math.round(cx - 3 * u), Math.round(cy - 4 * u), Math.round(6 * u), Math.round(8 * u));
    ctx.fillStyle = f.wert >= 5 ? '#e8e8f8' : '#f0c030';
    ctx.fillRect(Math.round(cx - 2 * u), Math.round(cy - 3 * u), Math.round(4 * u), Math.round(6 * u));
    ctx.fillStyle = f.wert >= 5 ? '#ffffff' : '#fff0a0';
    ctx.fillRect(Math.round(cx - 1 * u), Math.round(cy - 2 * u), Math.round(1 * u), Math.round(3 * u));
  }
}

/** PLATZHALTER-Gegner: ein dunkler, wabernder Schatten mit glühenden Augen. Wird ersetzt, sobald der Nutzer Gegner gestaltet. */
function zeichneSchatten(ctx, ox, oy, T, time, aua) {
  const u = T / 16;
  const w = Math.sin(time * 6) * 0.6;
  ctx.fillStyle = 'rgba(10,10,20,0.3)';
  ctx.fillRect(Math.round(ox + 3 * u), Math.round(oy + 13 * u), Math.round(10 * u), Math.round(2 * u));
  ctx.fillStyle = aua ? '#ffffff' : '#1d1a2e';
  ctx.beginPath();
  ctx.ellipse(ox + 8 * u, oy + (9 - w) * u, (6 + w * 0.5) * u, (5.5 - w * 0.4) * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = aua ? '#ffd0d0' : '#4a3a6a';
  ctx.beginPath();
  ctx.ellipse(ox + 8 * u, oy + (9 - w) * u, (5 + w * 0.5) * u, (4.5 - w * 0.4) * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe060';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + (8 - w) * u), Math.round(2 * u), Math.round(2 * u));
  ctx.fillRect(Math.round(ox + 9 * u), Math.round(oy + (8 - w) * u), Math.round(2 * u), Math.round(2 * u));
}

/** Schwert: schwingt in einem Viertelkreis vor der Figur. k = 0..1 Fortschritt. */
function zeichneSchwert(ctx, cx, cy, T, dir, k) {
  const basis = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[dir];
  const a = basis - Math.PI * 0.45 + Math.PI * 0.9 * Math.min(1, k * 1.3);
  const len = T * 0.95;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  ctx.globalAlpha = 0.35 * (1 - k);                       // Wisch-Spur
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, len, -Math.PI * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  const d = Math.max(2, Math.round(T * 0.13));
  ctx.fillStyle = '#1d1a2e';
  ctx.fillRect(T * 0.15, -d / 2 - 1, len - T * 0.15 + 1, d + 2);            // Umriss
  ctx.fillStyle = '#dfe6f2';
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, d);                         // Klinge
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, Math.max(1, d / 3));
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);                               // Griff
  ctx.fillStyle = '#e8c040';
  ctx.fillRect(T * 0.27, -d * 1.2, T * 0.06, d * 2.4);                        // Parierstange
  ctx.restore();
}
