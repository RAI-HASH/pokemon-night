// Kleine Auswahl: ein Monster aus dem Team wählen (Hoch/Runter, A = wählen, B = abbrechen).

import { drawPartyList } from './party-list.js';

export class PickMonster {
  constructor({ getParty }) {
    this.getParty = getParty;
    this.active = false;
    this.index = 0;
    this.title = 'WELCHES MONSTER?';
    this.time = 0;
    this.onPick = () => {};
  }

  open(title, onPick) {
    this.active = true;
    this.index = 0;
    this.title = title;
    this.onPick = onPick;
  }

  update(dt, input) {
    this.time += dt;
    const party = this.getParty();
    const d = input.consumeDirPress();
    if (party.length && d === 'up') this.index = (this.index + party.length - 1) % party.length;
    if (party.length && d === 'down') this.index = (this.index + 1) % party.length;
    if (input.consume('b') || input.consume('start')) { this.active = false; return; }
    if (input.consume('a') && party.length) {
      this.active = false;
      this.onPick(party[this.index], this.index);
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    ctx.fillStyle = 'rgba(8,8,20,0.6)';
    ctx.fillRect(0, 0, W, H);
    drawPartyList(ctx, W, H, T, { party: this.getParty(), index: this.index, title: this.title, footer: 'A = wählen   B = zurück', time: this.time });
  }
}
