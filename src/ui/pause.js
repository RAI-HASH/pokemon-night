// Pause-Menü (Start-Knopf). Mit dem Steuerkreuz auswählen, mit A bestätigen.
// B oder nochmal Start = zurück ins Spiel (in Team/Beutel: zurück ins Menü).

import { drawFrame, drawListBox } from './list-box.js';
import { drawPartyList } from './party-list.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';

const ITEM_LABELS = ['Weiter', 'Team', 'Beutel', 'Fähigkeiten', 'Speichern'];

export class PauseMenu {
  /**
   * @param {object} opts
   * @param {() => boolean} opts.onSave       speichert, gibt true zurück wenn es geklappt hat
   * @param {() => number}  opts.getPlaytime  Spielzeit in Sekunden
   * @param {() => object[]} opts.getParty    dein Team
   * @param {() => Object<string,number>} opts.getItems  deine Gegenstände
   * @param {() => number}  opts.getMoney     deine Münzen
   */
  constructor({ onSave, getPlaytime, getParty, getItems, getMoney, getBadges = () => 0, badgeTotal = 10, getAbilities = () => [] }) {
    this.getAbilities = getAbilities;
    this.onSave = onSave;
    this.getPlaytime = getPlaytime;
    this.getParty = getParty;
    this.getItems = getItems;
    this.getMoney = getMoney;
    this.getBadges = getBadges;
    this.badgeTotal = badgeTotal;
    this.active = false;
    this.view = 'menu';       // 'menu' | 'team' | 'bag' | 'skills'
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

    if (this.view !== 'menu') {
      if (input.consume('b') || input.consume('a') || input.consume('start')) this.view = 'menu';
      return;
    }

    if (d === 'up') this.index = (this.index + ITEM_LABELS.length - 1) % ITEM_LABELS.length;
    if (d === 'down') this.index = (this.index + 1) % ITEM_LABELS.length;

    if (input.consume('b') || input.consume('start')) {
      this.close();
      return;
    }
    if (input.consume('a')) {
      const choice = ITEM_LABELS[this.index];
      if (choice === 'Weiter') this.close();
      if (choice === 'Team') this.view = 'team';
      if (choice === 'Beutel') this.view = 'bag';
      if (choice === 'Fähigkeiten') this.view = 'skills';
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

    if (this.view === 'team') {
      drawPartyList(ctx, W, H, T, {
        party: this.getParty(),
        footer: `${this.getMoney()} ${MONEY_NAME}      B = zurück`,
        time: this.time,
      });
    } else if (this.view === 'bag') this._renderBag(ctx, W, H, T);
    else if (this.view === 'skills') this._renderSkills(ctx, W, H, T);
    else this._renderMenu(ctx, W, H, T);
  }

  _renderSkills(ctx, W, H, T) {
    const owned = this.getAbilities();
    const rows = owned.length
      ? owned.map((a) => ({ label: a.name, right: "✔" }))
      : [{ label: 'Noch keine Fähigkeiten.', disabled: true }, { label: 'Besiege Arenaleiter!', disabled: true }];
    drawListBox(ctx, W, H, T, { title: 'FÄHIGKEITEN', rows, index: -1, footer: 'B = zurück' });
  }

  _renderBag(ctx, W, H, T) {
    const items = this.getItems();
    const owned = Object.keys(ITEMS).filter((id) => (items[id] ?? 0) > 0);
    const rows = owned.length
      ? owned.map((id) => ({ label: ITEMS[id].name, right: `×${items[id]}` }))
      : [{ label: 'Nichts im Beutel.', disabled: true }];
    drawListBox(ctx, W, H, T, {
      title: 'BEUTEL',
      rows,
      index: -1,
      footer: `${this.getMoney()} ${MONEY_NAME}      B = zurück`,
    });
  }

  _renderMenu(ctx, W, H, T) {
    const boxW = Math.min(W - T, T * 7);
    const boxH = T * 7.2;
    const x = Math.round((W - boxW) / 2);
    const y = Math.round((H - boxH) / 2);
    const fontSize = Math.round(T * 0.6);
    const lineH = Math.round(fontSize * 1.6);
    const pad = Math.round(T * 0.5);

    drawFrame(ctx, x, y, boxW, boxH, T);
    ctx.font = `bold ${fontSize}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';
    ctx.fillText('PAUSE', x + pad, y + pad * 0.7);

    ITEM_LABELS.forEach((label, i) => {
      const ly = y + pad * 0.7 + lineH * (i + 1.2);
      if (i === this.index) {
        ctx.fillStyle = '#d94a4a';
        ctx.fillText('▶', x + pad, ly);
      }
      ctx.fillStyle = '#1b1b2e';
      ctx.fillText(label, x + pad + fontSize * 1.3, ly);
    });

    // Spielzeit, Geld und Rückmeldung
    const small = Math.round(T * 0.4);
    ctx.font = `bold ${small}px "Courier New", monospace`;
    ctx.fillStyle = '#55556e';
    ctx.fillText(`Zeit ${formatTime(this.getPlaytime())}  ${this.getMoney()} ${MONEY_NAME}  Orden ${this.getBadges()}/${this.badgeTotal}`, x + pad, y + boxH - pad * 1.6);
    if (this.message) {
      ctx.fillStyle = '#2f7d32';
      ctx.fillText(this.message, x + pad, y + boxH - pad * 0.9);
    }
  }
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
