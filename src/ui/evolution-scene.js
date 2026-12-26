// Die Entwicklungs-Szene (nach dem Vorbild der GBA-Spiele, eigene Umsetzung):
//   1. Ansage "Nanu? X entwickelt sich!", das Monster steht ruhig da.
//   2. Es wird zur weißen Silhouette, Funken kreisen heran.
//   3. Alte und neue Gestalt wechseln sich ab (die eine schrumpft, die andere wächst), immer schneller.
//   4. Weißer Blitz, die neue Gestalt bleibt, die Farbe kehrt zurück, die Funken springen nach außen.
//   5. "Glückwunsch! X hat sich zu Y entwickelt!" und neue Attacken.
// B während der Verwandlung = abbrechen. Mehrere Monster laufen nacheinander (Warteschlange).

import { C, FONT, panel, text } from './theme.js';
import { wrap } from './dialog.js';
import { drawMonster } from '../monsters/sprite.js';
import { nameOf, lookOf } from '../monsters/monster.js';
import { MONSTERS } from '../monsters/registry.js';
import { MOVES } from '../../data/moves/moves.js';
import { pendingEvolutions, evolve, declineEvolution } from '../monsters/evolution.js';

// Zeitplan der Verwandlung (Sekunden ab Beginn)
const T_INTRO = 1.4;            // Ansage, Monster in Farbe
const T_WEISS = 2.2;            // bis hier: Übergang zur weißen Silhouette
const T_WECHSEL = 7.4;          // bis hier: Wechsel alt ↔ neu, immer schneller
const GLOW_SECONDS = 7.9;       // bis hier: Blitz, dann ist es entwickelt
const T_FARBE = 1.0;            // nach der Entwicklung: Farbe kehrt zurück
const FUNKEN = 28;

/** Wechsel-Fortschritt: Wie weit ist die neue Gestalt gerade "da"? 0 = alt, 1 = neu. Immer schnellere Schwingung. */
export function wechselAnteil(t) {
  if (t <= T_WEISS) return 0;
  if (t >= T_WECHSEL) return 1;
  const p = (t - T_WEISS) / (T_WECHSEL - T_WEISS);
  const phase = 1.5 * p + 9 * p * p * p;                    // Schwingungen pro Sekunde nehmen zu
  return 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
}

export class EvolutionScene {
  constructor() {
    this.active = false;
    this.time = 0;
    this.queue = [];
    this.cur = null;
  }

  /** Startet die Szene für alle Monster im Team, die sich entwickeln können. Gibt true zurück, wenn etwas zu tun ist. */
  start(party, { onEvolved = () => {}, onDone = () => {} } = {}) {
    this.queue = pendingEvolutions(party);
    this.onEvolved = onEvolved;
    this.onDone = onDone;
    if (!this.queue.length) return false;
    this.active = true;
    this._next();
    return true;
  }

  /** Entwicklung mitten im Kampf: nur dieses Monster, B bricht ab. Danach läuft onDone (der Kampf geht weiter). */
  startOne(mon, to, { onEvolved = () => {}, onDone = () => {} } = {}) {
    this.queue = [{ mon, to }];
    this.onEvolved = onEvolved;
    this.onDone = onDone;
    this.active = true;
    this._next();
  }

  /** Entwicklung durch einen Stein: nur dieses eine Monster, ohne Abbrechen (der Stein ist schon verbraucht). */
  startForced(mon, to, { onEvolved = () => {}, onDone = () => {} } = {}) {
    this.queue = [{ mon, to, forced: true }];
    this.onEvolved = onEvolved;
    this.onDone = onDone;
    this.active = true;
    this._next();
  }

  _next() {
    this.cur = this.queue.shift();
    if (!this.cur) {
      this.active = false;
      this.onDone();
      return;
    }
    const { mon, to } = this.cur;
    this.oldName = nameOf(mon);
    this.oldLook = lookOf(mon);
    this.newLook = to;
    this.phase = 'glow';
    this.t = 0;
    this.lines = [`Nanu? ${this.oldName} entwickelt sich!`, ...(this.cur.forced ? [] : ['(B = abbrechen)'])];
  }

  update(dt, input) {
    this.time += dt;
    this.t += dt;
    const { mon, to } = this.cur;
    if (this.phase === 'glow') {
      if (input.consume('b') && !this.cur.forced) {
        declineEvolution(mon);
        this.phase = 'text';
        this.lines = [`Hm? ${this.oldName} hat aufgehört, sich zu entwickeln.`];
        this.t = 0;
        return;
      }
      if (this.t >= GLOW_SECONDS) {
        const learned = evolve(mon, to);
        this.onEvolved(mon);
        this.phase = 'text';
        this.shownNew = true;
        this.lines = [`Glückwunsch! ${this.oldName} hat sich zu ${MONSTERS[to].name} entwickelt!`, ...learned.map((id) => `${MONSTERS[to].name} lernt ${MOVES[id].name}!`)];
        this.pageIndex = 0;
        this.t = 0;
      }
      return;
    }
    if (this.shownNew && this.t < T_FARBE * 0.6) return;     // Farbe kehrt erst zurück
    if (input.consume('a') || input.consume('b')) {
      if (this.shownNew && this.pageIndex < this.lines.length - 1) { this.pageIndex++; return; }
      this.shownNew = false;
      this._next();
    }
  }

  /** Zeichnet das Monster in ein Hilfsbild; weiss = 0..1 färbt es zur weißen Silhouette. */
  _figur(look, size, weiss) {
    const px = Math.ceil(size);
    if (!this.buf || this.buf.width !== px) {
      this.buf = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(px, px) : Object.assign(document.createElement('canvas'), { width: px, height: px });
    }
    const b = this.buf.getContext('2d');
    b.clearRect(0, 0, px, px);
    b.globalCompositeOperation = 'source-over';
    b.globalAlpha = 1;
    drawMonster(b, look, 0, 0, px, { t: this.time });
    if (weiss > 0) {
      b.globalCompositeOperation = 'source-atop';
      b.globalAlpha = Math.min(1, weiss);
      b.fillStyle = '#fff';
      b.fillRect(0, 0, px, px);
    }
    return this.buf;
  }

  render(ctx, W, H, T) {
    if (!this.active || !this.cur) return;
    const verwandelt = this.phase === 'glow';
    const t = this.t;
    const nachher = this.phase === 'text' && this.shownNew;
    const abgebrochen = this.phase === 'text' && !this.shownNew;

    // Hintergrund: dunkles Blau mit langsam kreisenden Lichtstrahlen
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1030');
    g.addColorStop(1, '#22306a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const size = Math.min(W * 0.62, H * 0.38);
    const cx = W / 2;
    const cy = H * 0.34;
    const staerke = verwandelt ? Math.min(1, Math.max(0, (t - T_INTRO) / 1.2)) : nachher ? Math.max(0, 1 - t / 1.5) : 0;
    if (staerke > 0) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.time * 0.25);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = `rgba(150,190,255,${0.07 * staerke})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(W, -size * 0.12);
        ctx.lineTo(W, size * 0.12);
        ctx.fill();
      }
      ctx.restore();
    }

    // Wie weiß, welche Gestalt, wie groß?
    let weiss = 0;
    let anteilNeu = 0;
    if (verwandelt) {
      weiss = t < T_INTRO ? 0 : Math.min(1, (t - T_INTRO) / (T_WEISS - T_INTRO));
      anteilNeu = wechselAnteil(t);
    } else if (nachher) {
      weiss = Math.max(0, 1 - t / T_FARBE);
      anteilNeu = 1;
    }
    const skAlt = 1 - anteilNeu * 0.75;                     // die eine schrumpft, die andere wächst
    const skNeu = 0.25 + anteilNeu * 0.75;
    const male = (look, sk) => {
      if (sk <= 0.02) return;
      const bild = this._figur(look, size, weiss);
      const s2 = size * sk;
      ctx.drawImage(bild, cx - s2 / 2, cy + size / 2 - s2, s2, s2);   // wächst vom Boden aus
    };
    if (verwandelt && t > T_WEISS) {
      if (anteilNeu < 0.5) { male(this.newLook, skNeu); male(this.oldLook, skAlt); } else { male(this.oldLook, skAlt); male(this.newLook, skNeu); }
    } else {
      male(nachher || this.cur.mon.species === this.cur.to ? this.newLook : this.oldLook, 1);
    }

    // Funken: kreisen spiralförmig heran, nach der Entwicklung springen sie nach außen
    const funke = (x, y, r, a) => {
      ctx.fillStyle = `rgba(255,255,230,${a})`;
      ctx.fillRect(x - r, y - r * 0.25, r * 2, r * 0.5);
      ctx.fillRect(x - r * 0.25, y - r, r * 0.5, r * 2);
    };
    if (verwandelt && t > T_INTRO) {
      for (let i = 0; i < FUNKEN; i++) {
        const lauf = ((t - T_INTRO) * 0.45 + i / FUNKEN) % 1;          // jeder Funke: von außen nach innen
        const w = i * 2.4 + t * (1.5 + lauf * 3);
        const rad = size * (1.1 - lauf * 0.95);
        funke(cx + Math.cos(w) * rad, cy + Math.sin(w) * rad * 0.8, T * 0.12 * (0.6 + lauf), 0.85 * (1 - lauf * 0.6));
      }
    }
    if (nachher && t < 1.6) {
      for (let i = 0; i < FUNKEN; i++) {
        const w = (i / FUNKEN) * Math.PI * 2;
        const rad = size * (0.2 + t * 0.9);
        funke(cx + Math.cos(w) * rad, cy + Math.sin(w) * rad * 0.8, T * 0.14, Math.max(0, 1 - t / 1.6));
      }
    }
    // Blitz am Ende der Verwandlung
    if (verwandelt && t > T_WECHSEL) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, (t - T_WECHSEL) / (GLOW_SECONDS - T_WECHSEL))})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (nachher && t < 0.35) {
      ctx.fillStyle = `rgba(255,255,255,${1 - t / 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (abgebrochen && t < 0.4) {
      ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - t / 0.4)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Textbox
    const bw = Math.min(W - T, T * 9.6);
    const bh = T * 3.2;
    const bx = (W - bw) / 2;
    const by = H - bh - T * 0.6;
    panel(ctx, bx, by, bw, bh, { r: T * 0.3 });
    const font = Math.round(T * 0.5);
    const shown = nachher ? [this.lines[this.pageIndex]] : this.lines;
    ctx.font = `bold ${font}px ${FONT}`;
    let row = 0;
    for (const l of shown) for (const line of wrap(ctx, l, bw - T)) text(ctx, line, bx + T * 0.5, by + T * 0.4 + row++ * font * 1.35, { size: font, color: C.ink });
  }
}
