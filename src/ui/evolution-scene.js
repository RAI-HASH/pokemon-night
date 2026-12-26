// Die Entwicklungs-Szene nach einem Kampf: Das Monster leuchtet, wechselt sein Aussehen und hat danach die neue Art.
// B während des Leuchtens = abbrechen. Mehrere Monster laufen nacheinander (Warteschlange).

import { C, FONT, panel, text } from './theme.js';
import { wrap } from './dialog.js';
import { drawMonster } from '../monsters/sprite.js';
import { nameOf, lookOf } from '../monsters/monster.js';
import { MONSTERS } from '../monsters/registry.js';
import { MOVES } from '../../data/moves/moves.js';
import { pendingEvolutions, evolve, declineEvolution } from '../monsters/evolution.js';

const GLOW_SECONDS = 4.5;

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
    this.lines = [`Nanu? ${this.oldName} verändert sich!`, ...(this.cur.forced ? [] : ['(B = abbrechen)'])];
  }

  update(dt, input) {
    this.time += dt;
    this.t += dt;
    const { mon, to } = this.cur;
    if (this.phase === 'glow') {
      if (input.consume('b') && !this.cur.forced) {
        declineEvolution(mon);
        this.phase = 'text';
        this.lines = [`${this.oldName} hat sich doch nicht verändert.`];
        return;
      }
      if (this.t >= GLOW_SECONDS) {
        const learned = evolve(mon, to);
        this.onEvolved(mon);
        this.phase = 'text';
        this.shownNew = true;
        this.lines = [`${this.oldName} hat sich zu ${MONSTERS[to].name} entwickelt!`, ...learned.map((id) => `${MONSTERS[to].name} lernt ${MOVES[id].name}!`)];
        this.pageIndex = 0;
      }
      return;
    }
    if (input.consume('a') || input.consume('b')) {
      if (this.shownNew && this.pageIndex < this.lines.length - 1) { this.pageIndex++; return; }
      this.shownNew = false;
      this._next();
    }
  }

  render(ctx, W, H, T) {
    if (!this.active || !this.cur) return;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1024');
    g.addColorStop(1, '#2a2350');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const size = Math.min(W * 0.7, H * 0.4);
    const cx = W / 2;
    const cy = H * 0.33;
    const evolving = this.phase === 'glow';
    const p = evolving ? Math.min(1, this.t / GLOW_SECONDS) : 1;

    // Leuchten: wächst, solange es sich verändert
    const glow = evolving ? 0.25 + 0.75 * Math.sin(Math.PI * p) : 0.2 * (1 - Math.min(1, this.t / 1.2));
    const rg = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * (0.55 + glow * 0.35));
    rg.addColorStop(0, `rgba(255,255,255,${0.35 + glow * 0.6})`);
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    // Wechsel zwischen alter und neuer Gestalt, immer schneller
    let mixNew;
    if (this.phase === 'glow') mixNew = p < 0.15 ? 0 : 0.5 + 0.5 * Math.sin(Math.pow(p, 2.2) * 60);
    else mixNew = this.shownNew || this.cur.mon.species === this.cur.to ? 1 : 0;
    const x = cx - size / 2;
    const y = cy - size / 2;
    ctx.save();
    ctx.globalAlpha = 1 - mixNew;
    if (ctx.globalAlpha > 0.01) drawMonster(ctx, this.oldLook, x, y, size, { t: this.time });
    ctx.globalAlpha = mixNew;
    if (ctx.globalAlpha > 0.01) drawMonster(ctx, this.newLook, x, y, size, { t: this.time });
    ctx.restore();

    // Textbox
    const bw = Math.min(W - T, T * 9.6);
    const bh = T * 3.2;
    const bx = (W - bw) / 2;
    const by = H - bh - T * 0.6;
    panel(ctx, bx, by, bw, bh, { r: T * 0.3 });
    const font = Math.round(T * 0.5);
    const shown = this.phase === 'text' && this.shownNew ? [this.lines[this.pageIndex]] : this.lines;
    ctx.font = `bold ${font}px ${FONT}`;
    let row = 0;
    for (const l of shown) for (const line of wrap(ctx, l, bw - T)) text(ctx, line, bx + T * 0.5, by + T * 0.4 + row++ * font * 1.35, { size: font, color: C.ink });
  }
}
