// Pause-Menü (Start-Knopf). Mit dem Steuerkreuz auswählen, mit A bestätigen.
// B oder nochmal Start = zurück ins Spiel (in der Team-Ansicht: zurück ins Menü).

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf } from '../monsters/monster.js';
import { TYPES } from '../../data/types/types.js';

const ITEMS = ['Weiter', 'Team', 'Speichern'];

export class PauseMenu {
  /**
   * @param {object} opts
   * @param {() => boolean} opts.onSave       speichert, gibt true zurück wenn es geklappt hat
   * @param {() => number}  opts.getPlaytime  Spielzeit in Sekunden
   * @param {() => object[]} opts.getParty    dein Team
   * @param {() => {stone:number}} opts.getItems  deine Gegenstände
   */
  constructor({ onSave, getPlaytime, getParty, getItems }) {
    this.onSave = onSave;
    this.getPlaytime = getPlaytime;
    this.getParty = getParty;
    this.getItems = getItems;
    this.active = false;
    this.view = 'menu';       // 'menu' | 'team'
    this.index = 0;
    this.message = '';
    this.time = 0;
  }

  open() {
    this.active = true;
    this.view = 'menu';
    this.index = 0;
    this.message = '';
  }

  close() {
    this.active = false;
  }

  update(input) {
    this.time += 1 / 60;
    const d = input.consumeDirPress();

    if (this.view === 'team') {
      if (input.consume('b') || input.consume('a') || input.consume('start')) this.view = 'menu';
      return;
    }

    if (d === 'up') this.index = (this.index + ITEMS.length - 1) % ITEMS.length;
    if (d === 'down') this.index = (this.index + 1) % ITEMS.length;

    if (input.consume('b') || input.consume('start')) {
      this.close();
      return;
    }
    if (input.consume('a')) {
      const choice = ITEMS[this.index];
      if (choice === 'Weiter') this.close();
      if (choice === 'Team') this.view = 'team';
      if (choice === 'Speichern') {
        this.message = this.onSave() ? 'Gespeichert!' : 'Speichern fehlgeschlagen!';
      }
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;

    // Spiel abdunkeln
    ctx.fillStyle = 'rgba(8, 8, 20, 0.6)';
    ctx.fillRect(0, 0, W, H);

    if (this.view === 'team') this._renderTeam(ctx, W, H, T);
    else this._renderMenu(ctx, W, H, T);
  }

  _box(ctx, x, y, w, h, T) {
    ctx.fillStyle = '#f8f4e8';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2b2b4a';
    ctx.lineWidth = Math.max(2, Math.round(T * 0.12));
    ctx.strokeRect(x, y, w, h);
    ctx.textBaseline = 'top';
  }

  _renderMenu(ctx, W, H, T) {
    const boxW = Math.min(W - T, T * 7);
    const boxH = T * 5.6;
    const x = Math.round((W - boxW) / 2);
    const y = Math.round((H - boxH) / 2);
    const fontSize = Math.round(T * 0.6);
    const lineH = Math.round(fontSize * 1.6);
    const pad = Math.round(T * 0.5);

    this._box(ctx, x, y, boxW, boxH, T);
    ctx.font = `bold ${fontSize}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';
    ctx.fillText('PAUSE', x + pad, y + pad * 0.7);

    ITEMS.forEach((label, i) => {
      const ly = y + pad * 0.7 + lineH * (i + 1.2);
      if (i === this.index) {
        ctx.fillStyle = '#d94a4a';
        ctx.fillText('▶', x + pad, ly);
      }
      ctx.fillStyle = '#1b1b2e';
      ctx.fillText(label, x + pad + fontSize * 1.3, ly);
    });

    // Spielzeit und Rückmeldung
    const small = Math.round(T * 0.4);
    ctx.font = `bold ${small}px "Courier New", monospace`;
    ctx.fillStyle = '#55556e';
    ctx.fillText(`Spielzeit ${formatTime(this.getPlaytime())}`, x + pad, y + boxH - pad * 1.6);
    if (this.message) {
      ctx.fillStyle = '#2f7d32';
      ctx.fillText(this.message, x + pad, y + boxH - pad * 0.9);
    }
  }

  _renderTeam(ctx, W, H, T) {
    const party = this.getParty();
    const boxW = Math.min(W - T * 0.6, T * 9);
    const boxH = H - T * 1.2;
    const x = Math.round((W - boxW) / 2);
    const y = Math.round(T * 0.6);
    const pad = Math.round(T * 0.4);
    const font = Math.round(T * 0.5);

    this._box(ctx, x, y, boxW, boxH, T);
    ctx.font = `bold ${font}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';
    ctx.fillText('TEAM', x + pad, y + pad * 0.7);

    if (party.length === 0) {
      ctx.fillStyle = '#55556e';
      ctx.fillText('Noch kein Monster.', x + pad, y + pad * 0.7 + font * 2);
    }

    const top = y + pad * 0.7 + font * 1.6;
    const rowH = Math.min(T * 1.5, (boxH - (top - y) - T * 1.1) / Math.max(1, party.length));
    party.forEach((m, i) => {
      const ry = top + i * rowH;
      const s = rowH * 0.95;
      drawMonster(ctx, m.species, x + pad, ry, s, { t: this.time + i });
      const tx = x + pad + s + pad * 0.6;
      ctx.font = `bold ${font}px "Courier New", monospace`;
      ctx.fillStyle = '#1b1b2e';
      ctx.fillText(`${nameOf(m)}  Lv${m.level}`, tx, ry);
      ctx.font = `bold ${Math.round(font * 0.7)}px "Courier New", monospace`;
      ctx.fillStyle = TYPES[typeOf(m)].color;
      ctx.fillText(TYPES[typeOf(m)].name, x + boxW - pad - font * 3.2, ry + font * 0.1);

      const frac = m.hp / maxHp(m);
      const barW = boxW - (tx - x) - pad;
      const barY = ry + font * 1.25;
      ctx.fillStyle = '#44445a';
      ctx.fillRect(tx, barY, barW, Math.round(T * 0.2));
      ctx.fillStyle = frac > 0.5 ? '#3fbf4f' : frac > 0.2 ? '#e8c030' : '#d94a4a';
      ctx.fillRect(tx, barY, Math.round(barW * Math.max(0, frac)), Math.round(T * 0.2));
      ctx.fillStyle = '#55556e';
      ctx.fillText(`${m.hp}/${maxHp(m)} KP`, tx, barY + T * 0.28);
    });

    ctx.font = `bold ${Math.round(font * 0.8)}px "Courier New", monospace`;
    ctx.fillStyle = '#55556e';
    ctx.fillText(`Fangsteine: ${this.getItems().stone ?? 0}      B = zurück`, x + pad, y + boxH - pad * 1.6);
  }
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
