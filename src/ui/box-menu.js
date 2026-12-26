// Box-Menü am PC im Stil der Smaragd-Box: Infofeld, Reiter, Banner mit Box-Nummer und eine
// Wiese mit 6 x 5 Monster-Symbolen. Alles selbst gemalt (eigene Farben und Formen).
//
// Bedienung:  Steuerkreuz = Zeiger bewegen (links/rechts am Rand = andere Box)
//             A = Monster wählen (Aktionsmenü)   B = zurück / abbrechen
//             Zeiger nach ganz oben = Reiter "Team/Box" und "Schließen"
// Aktionen:   Ins Team holen / In die Box / Tauschen. Die Regeln stehen in systems/box/box.js.

import { drawFrame, drawListBox } from './list-box.js';
import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf, lookOf, movesOf, fusionLevel } from '../monsters/monster.js';
import { canDeposit, canWithdraw, deposit, withdraw, swap } from '../systems/box/box.js';
import { TYPES } from '../../data/types/types.js';

const COLS = 6;
const ROWS = 5;
const PER_BOX = COLS * ROWS;
const FONT = '"Courier New", monospace';

// Farben (eigene Palette: warmer Sand, Schiefer-Blau, Wiesengrün)
const C = {
  bg: '#f1dcc4', bgDark: '#d8bfa0',
  panel: '#6f789c', panelDark: '#444a68', panelLight: '#9aa3c8',
  text: '#fdfaf0', textDark: '#1b1b2e', gold: '#ffd84a',
  grass: '#7cc04a', grassDark: '#62a436', grassEdge: '#35672a',
  tabTeam: '#86cfa8', tabBox: '#86b8ea', tabClose: '#e89a8a',
};

export class BoxMenu {
  /** @param {{ getParty: () => object[], getBox: () => object[] }} o */
  constructor({ getParty, getBox }) {
    this.getParty = getParty;
    this.getBox = getBox;
    this.active = false;
    this.time = 0;
    this.onDone = null;
  }

  open(onDone) {
    this.active = true;
    this.view = 'box';        // 'box' | 'party'
    this.page = 0;
    this.r = 0;               // Zeile (-1 = Reiter-Leiste oben)
    this.c = 0;
    this.popup = null;        // { title, options: [{label, run}], index }
    this.swapFrom = null;     // { from: 'box'|'party', index }
    this.hint = '';
    this.changed = false;
    this.onDone = onDone;
  }

  close() {
    this.active = false;
    const done = this.onDone;
    this.onDone = null;
    done?.(this.changed);
  }

  // ---------------- Hilfen ----------------

  get cols() { return this.view === 'box' ? COLS : 2; }
  get rows() { return this.view === 'box' ? ROWS : 3; }
  get list() { return this.view === 'box' ? this.getBox() : this.getParty(); }
  get pages() { return Math.max(1, Math.ceil(this.getBox().length / PER_BOX)); }

  _index(r = this.r, c = this.c) {
    return (this.view === 'box' ? this.page * PER_BOX : 0) + r * this.cols + c;
  }

  _selected() {
    return this.r < 0 ? null : this.list[this._index()] ?? null;
  }

  /** Nach Änderungen: Seite und Zeiger wieder auf gültige Felder setzen. */
  _clamp() {
    this.page = Math.min(this.page, this.pages - 1);
    this.c = Math.min(this.c, this.cols - 1);
    this.r = Math.min(this.r, this.rows - 1);
  }

  _setView(view) {
    this.view = view;
    this.page = 0;
    this.r = 0;
    this.c = 0;
  }

  // ---------------- Bedienung ----------------

  update(dt, input) {
    this.time += dt;
    const d = input.consumeDirPress();

    if (this.popup) {
      const p = this.popup;
      if (d === 'up') p.index = (p.index + p.options.length - 1) % p.options.length;
      if (d === 'down') p.index = (p.index + 1) % p.options.length;
      if (input.consume('b')) this.popup = null;
      else if (input.consume('a')) {
        const run = p.options[p.index].run;
        this.popup = null;
        run();
      }
      return;
    }

    if (d) this._move(d);
    if (input.consume('b')) {
      if (this.swapFrom) { this.swapFrom = null; this.hint = 'Tauschen abgebrochen.'; this._clamp(); }
      else this.close();
      return;
    }
    if (input.consume('a')) this._confirm();
  }

  _move(d) {
    this.hint = '';
    if (this.r < 0) {                                  // Reiter-Leiste
      if (d === 'left') this.c = 0;
      if (d === 'right') this.c = 1;
      if (d === 'down') { this.r = 0; this.c = this.c === 0 ? 0 : this.cols - 1; }
      return;
    }
    if (d === 'up') this.r -= 1;
    else if (d === 'down') this.r = Math.min(this.rows - 1, this.r + 1);
    else if (d === 'left') {
      if (this.c > 0) this.c -= 1;
      else if (this.view === 'box' && this.pages > 1) { this.page = (this.page + this.pages - 1) % this.pages; this.c = this.cols - 1; }
    } else if (d === 'right') {
      if (this.c < this.cols - 1) this.c += 1;
      else if (this.view === 'box' && this.pages > 1) { this.page = (this.page + 1) % this.pages; this.c = 0; }
    }
    if (this.r < 0) { this.r = -1; this.c = this.c >= this.cols / 2 ? 1 : 0; }
  }

  _confirm() {
    if (this.r < 0) {                                  // Reiter
      if (this.c === 1) this.close();
      else if (this.swapFrom) this.hint = 'Wähle erst den Tauschpartner.';
      else this._setView(this.view === 'box' ? 'party' : 'box');
      return;
    }
    const m = this._selected();
    if (!m) { this.hint = 'Hier ist nichts.'; return; }
    if (this.swapFrom) { this._finishSwap(); return; }
    this._openActions(m);
  }

  _openActions(m) {
    const idx = this._index();
    const isBox = this.view === 'box';
    const options = [
      isBox
        ? { label: 'Ins Team holen', run: () => this._withdraw(idx) }
        : { label: 'In die Box', run: () => this._deposit(idx) },
      { label: 'Tauschen', run: () => this._startSwap(idx) },
      { label: 'Abbrechen', run: () => {} },
    ];
    this.popup = { title: `${nameOf(m)} Lv${m.level}`, options, index: 0 };
  }

  _withdraw(i) {
    const party = this.getParty();
    const box = this.getBox();
    const check = canWithdraw(party, box, i);
    if (!check.ok) { this.hint = check.reason; return; }
    this.hint = `${nameOf(withdraw(party, box, i))} ist jetzt im Team.`;
    this.changed = true;
    this._clamp();
  }

  _deposit(i) {
    const party = this.getParty();
    const check = canDeposit(party, i);
    if (!check.ok) { this.hint = check.reason; return; }
    this.hint = `${nameOf(deposit(party, this.getBox(), i))} liegt jetzt in der Box.`;
    this.changed = true;
    this._clamp();
  }

  _startSwap(i) {
    const other = this.view === 'box' ? this.getParty() : this.getBox();
    if (other.length === 0) { this.hint = 'Es gibt keinen Tauschpartner.'; return; }
    this.swapFrom = { from: this.view, index: i };
    this._setView(this.view === 'box' ? 'party' : 'box');
    this.hint = 'Wähle den Tauschpartner. B = abbrechen';
  }

  _finishSwap() {
    const { from, index } = this.swapFrom;
    const here = this._index();
    const pi = from === 'party' ? index : here;
    const bi = from === 'box' ? index : here;
    if (swap(this.getParty(), this.getBox(), pi, bi)) {
      this.hint = 'Getauscht!';
      this.changed = true;
      this.swapFrom = null;
      this._clamp();
    } else {
      this.hint = 'Ein fittes Monster muss bleiben!';
    }
  }

  // ---------------- Zeichnen ----------------

  render(ctx, W, H, T) {
    if (!this.active) return;
    const party = this.getParty();
    const L = this._layout(W, H, T);

    ctx.fillStyle = C.bg;                               // Hintergrund deckt die Welt komplett ab
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.bgDark;
    for (let y = 0; y < H; y += Math.round(T * 0.5)) ctx.fillRect(0, y, W, 1);

    this._drawInfo(ctx, L.info, T);
    this._drawTabs(ctx, L.tabs, T);
    this._drawBanner(ctx, L.banner, T);
    this._drawGrid(ctx, L.grid, T);

    ctx.font = `bold ${Math.round(T * 0.38)}px ${FONT}`;       // Hinweiszeile
    ctx.textAlign = 'left';
    ctx.fillStyle = C.textDark;
    const hint = this.hint || (this.swapFrom ? 'Wähle den Tauschpartner.' : `Team ${party.length}/6   Box ${this.getBox().length}`);
    ctx.fillText(hint, L.hint.x, L.hint.y);

    if (this.popup) {
      drawListBox(ctx, W, H, T, {
        title: this.popup.title,
        rows: this.popup.options.map((o) => ({ label: o.label })),
        index: this.popup.index,
        footer: 'A = wählen   B = zurück',
      });
    }
  }

  /** Aufteilung des Bildschirms: Hochformat = Infofeld oben, Querformat = Infofeld links. */
  _layout(W, H, T) {
    const m = Math.round(T * 0.3);
    const wide = W >= H * 1.15;
    const hintH = Math.round(T * 0.8);
    const tabsH = Math.round(T * 0.85);
    const bannerH = Math.round(T * 0.95);
    let info;
    let x0;
    let wCol;
    let y0;
    if (wide) {
      const iw = Math.round(W * 0.36);
      info = { x: m, y: m, w: iw - m, h: H - m * 2 };
      x0 = iw + m;
      wCol = W - x0 - m;
      y0 = m;
    } else {
      const ih = Math.round(Math.min(T * 3.9, H * 0.3));
      info = { x: m, y: m, w: W - m * 2, h: ih };
      x0 = m;
      wCol = W - m * 2;
      y0 = m + ih + m;
    }
    const tabs = { x: x0, y: y0, w: wCol, h: tabsH };
    const banner = { x: x0, y: y0 + tabsH + Math.round(m * 0.5), w: wCol, h: bannerH };
    const gy = banner.y + bannerH + Math.round(m * 0.5);
    const gh = H - gy - hintH - m;
    const cell = Math.floor(Math.min(wCol / COLS, gh / ROWS));
    const gw = cell * COLS;
    const grid = { x: x0 + Math.round((wCol - gw) / 2), y: gy, cell, w: gw, h: Math.max(cell * ROWS, gh) };
    const hint = { x: x0, y: H - hintH - Math.round(m * 0.2) + Math.round(T * 0.12) };
    return { info, tabs, banner, grid, hint, wide, m };
  }

  _drawInfo(ctx, r, T) {
    const pad = Math.round(T * 0.22);
    ctx.fillStyle = C.panelDark;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = C.panel;
    ctx.fillRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);

    ctx.textBaseline = 'top';
    ctx.font = `bold ${Math.round(T * 0.4)}px ${FONT}`;
    ctx.fillStyle = C.gold;
    ctx.textAlign = 'left';
    ctx.fillText('~ MONSTER-DATEN ~', r.x + pad, r.y + pad);

    // Vorschau-Fenster (blaues Schachbrett wie ein Bildschirm)
    const top = r.y + pad + Math.round(T * 0.55);
    const win = Math.round(Math.min(r.w * 0.42, r.h - (top - r.y) - pad));
    const wx = r.x + pad;
    ctx.fillStyle = C.panelDark;
    ctx.fillRect(wx - 3, top - 3, win + 6, win + 6);
    const sq = Math.max(4, Math.round(win / 14));
    for (let yy = 0; yy < win; yy += sq) {
      for (let xx = 0; xx < win; xx += sq) {
        ctx.fillStyle = ((xx / sq + yy / sq) & 1) ? '#cfe8fa' : '#b4d6f2';
        ctx.fillRect(wx + xx, top + yy, Math.min(sq, win - xx), Math.min(sq, win - yy));
      }
    }

    const m = this._selected();
    const tx = wx + win + pad * 1.5;
    const tw = r.x + r.w - pad - tx;
    const f = Math.round(T * 0.38);
    if (!m) {
      ctx.font = `bold ${f}px ${FONT}`;
      ctx.fillStyle = C.panelLight;
      ctx.fillText(this.r < 0 ? 'Reiter' : 'Leer', tx, top);
      return;
    }

    drawMonster(ctx, lookOf(m), wx, top, win, { t: this.time });
    ctx.font = `bold ${Math.round(f * 1.1)}px ${FONT}`;
    ctx.fillStyle = C.text;
    ctx.fillText(`${nameOf(m)}  Lv${m.level}`, tx, top, tw);
    let y = top + f * 1.45;
    ctx.font = `bold ${f}px ${FONT}`;
    ctx.fillStyle = TYPES[typeOf(m)].color;
    const fl = fusionLevel(m);
    ctx.fillText(`${TYPES[typeOf(m)].name}${fl ? `  Fusion ${fl}` : ''}`, tx, y, tw);
    y += f * 1.4;
    const frac = Math.max(0, m.hp / maxHp(m));                 // KP-Balken
    ctx.fillStyle = C.panelDark;
    ctx.fillRect(tx, y, tw, Math.round(f * 0.55));
    ctx.fillStyle = frac > 0.5 ? '#3fbf4f' : frac > 0.2 ? '#e8c030' : '#d94a4a';
    ctx.fillRect(tx, y, Math.round(tw * frac), Math.round(f * 0.55));
    y += f * 0.75;
    ctx.fillStyle = C.text;
    ctx.fillText(m.hp <= 0 ? 'besiegt' : `KP ${m.hp}/${maxHp(m)}`, tx, y, tw);
    y += f * 1.5;
    ctx.font = `bold ${Math.round(f * 0.9)}px ${FONT}`;
    for (const mv of movesOf(m)) {                                // Attacken
      if (y + f > r.y + r.h - 2) break;
      ctx.fillStyle = TYPES[mv.type].color;
      ctx.fillRect(tx, y + f * 0.22, Math.round(f * 0.5), Math.round(f * 0.5));
      ctx.fillStyle = C.text;
      ctx.fillText(mv.name, tx + f * 0.75, y, tw - f * 0.75);
      y += f * 1.15;
    }
  }

  _drawTabs(ctx, r, T) {
    const gap = Math.round(T * 0.2);
    const w1 = Math.round((r.w - gap) * 0.52);
    const w2 = r.w - gap - w1;
    const tab = (x, w, color, label, selected) => {
      ctx.fillStyle = C.panelDark;
      ctx.fillRect(x, r.y, w, r.h);
      ctx.fillStyle = color;
      ctx.fillRect(x + 3, r.y + 3, w - 6, r.h - 6);
      if (selected) {
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = Math.max(3, Math.round(T * 0.1));
        ctx.strokeRect(x - 1, r.y - 1, w + 2, r.h + 2);
        this._drawHand(ctx, x + w * 0.5, r.y + r.h + Math.round(T * 0.35), T);
      }
      ctx.font = `bold ${Math.round(T * 0.4)}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C.textDark;
      ctx.fillText(label, x + w / 2, r.y + r.h / 2 + 1, w - 8);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
    };
    tab(r.x, w1, this.view === 'box' ? C.tabTeam : C.tabBox, this.view === 'box' ? 'TEAM ANSEHEN' : 'ZUR BOX', this.r < 0 && this.c === 0);
    tab(r.x + w1 + gap, w2, C.tabClose, 'SCHLIESSEN', this.r < 0 && this.c === 1);
  }

  _drawBanner(ctx, r, T) {
    ctx.fillStyle = C.panelDark;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    const x = r.x + 3;
    const y = r.y + 3;
    const w = r.w - 6;
    const h = r.h - 6;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();                                                  // nichts darf über den Rahmen malen
    const sky = ctx.createLinearGradient(0, y, 0, y + h);        // Himmel mit Hügel und Baum
    sky.addColorStop(0, '#7ec8f0');
    sky.addColorStop(1, '#d6f1ff');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#4e9c3c';
    ctx.beginPath();
    ctx.ellipse(x + w * 0.72, y + h * 1.1, w * 0.4, h * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w * 0.2, y + h * 1.15, w * 0.3, h * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';                                   // Baumstamm + Krone
    ctx.fillRect(x + w * 0.06, y + h * 0.3, Math.max(3, w * 0.02), h * 0.7);
    ctx.fillStyle = '#2f7d32';
    ctx.beginPath();
    ctx.arc(x + w * 0.07, y + h * 0.3, h * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const pages = this.pages;
    const label = this.view === 'box' ? `BOX ${this.page + 1}/${pages}` : 'TEAM';
    ctx.font = `bold ${Math.round(T * 0.5)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.textDark;
    ctx.fillText(label, r.x + r.w / 2 + 2, r.y + r.h / 2 + 3);
    ctx.fillStyle = C.text;
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
    if (this.view === 'box' && pages > 1) {                       // Pfeile zum Blättern
      ctx.fillStyle = C.panelDark;
      const ay = r.y + r.h / 2;
      const s = Math.round(T * 0.28);
      ctx.beginPath();
      ctx.moveTo(r.x + s * 2, ay - s); ctx.lineTo(r.x + s * 2, ay + s); ctx.lineTo(r.x + s * 0.8, ay);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - s * 2, ay - s); ctx.lineTo(r.x + r.w - s * 2, ay + s); ctx.lineTo(r.x + r.w - s * 0.8, ay);
      ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }

  _drawGrid(ctx, g, T) {
    const party = this.view === 'party';
    // Team-Ansicht: 2 x 3 große Felder, Box-Ansicht: 6 x 5 kleine
    const cols = this.cols;
    const rows = this.rows;
    const cw = party ? Math.floor(g.w / cols) : g.cell;
    const ch = party ? Math.floor(g.h / rows) : g.cell;
    const gw = cw * cols;
    const gh = ch * rows;
    const gx = party ? g.x : g.x;
    const gy = g.y;

    ctx.fillStyle = C.grassEdge;
    ctx.fillRect(gx - 3, gy - 3, gw + 6, gh + 6);
    ctx.fillStyle = C.grass;
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = C.grassDark;                                  // Grasbüschel
    const step = Math.max(8, Math.round(T * 0.45));
    for (let yy = 4; yy < gh - 2; yy += step) {
      for (let xx = 3 + ((yy / step) & 1) * Math.round(step / 2); xx < gw - 4; xx += step) {
        ctx.fillRect(gx + xx, gy + yy, 3, 1);
        ctx.fillRect(gx + xx + 1, gy + yy - 1, 1, 1);
      }
    }

    const list = this.list;
    const base = party ? 0 : this.page * PER_BOX;
    const size = Math.min(cw, ch);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const m = list[base + r * cols + c];
        const x = gx + c * cw;
        const y = gy + r * ch;
        const sel = this.r === r && this.c === c;
        if (sel) {
          ctx.fillStyle = 'rgba(255, 244, 160, 0.55)';
          ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
        }
        if (this.swapFrom && !m) continue;
        if (m) {
          ctx.globalAlpha = m.hp <= 0 ? 0.5 : 1;
          const s = Math.round(size * 0.94);
          drawMonster(ctx, lookOf(m), x + (cw - s) / 2, y + (ch - s) / 2, s, { t: sel ? this.time * 1.5 : 0 });
          ctx.globalAlpha = 1;
        }
        if (sel) {
          ctx.strokeStyle = C.gold;
          ctx.lineWidth = Math.max(2, Math.round(T * 0.07));
          ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
          this._drawHand(ctx, x + cw / 2, y + ch * 0.18, T, true);
        }
      }
    }
  }

  /** Zeiger-Hand: zeigt mit dem Finger nach unten auf das gewählte Feld. */
  _drawHand(ctx, x, tipY, T, small = false) {
    const s = Math.round(T * (small ? 0.62 : 0.8));
    const bob = Math.round(Math.sin(this.time * 6) * s * 0.08);
    const y = tipY + bob;
    const poly = (pts, fill) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px * s, y + py * s) : ctx.moveTo(x + px * s, y + py * s)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = Math.max(2, Math.round(s * 0.12));
      ctx.strokeStyle = C.textDark;
      ctx.lineJoin = 'round';
      ctx.stroke();
    };
    poly([[-0.14, 0], [0.14, 0], [0.14, -0.45], [0.42, -0.45], [0.42, -0.85], [-0.42, -0.85], [-0.42, -0.45], [-0.14, -0.45]], '#fdfaf0');
    ctx.fillStyle = '#c9c4d6';                                    // Schatten am Handgelenk
    ctx.fillRect(x - 0.3 * s, y - 0.9 * s, 0.6 * s, 0.1 * s);
  }
}
