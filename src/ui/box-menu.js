// Box-Menü am PC: Monster aus der Box holen, ins Team einlagern oder tauschen.
// Hoch/Runter = auswählen, A = bestätigen, B = zurück.

import { drawListBox } from './list-box.js';
import { nameOf, maxHp } from '../monsters/monster.js';
import { canDeposit, canWithdraw, deposit, withdraw, swap } from '../systems/box/box.js';

const MAIN = ['Monster holen', 'Monster einlagern', 'Monster tauschen', 'Zurück'];

export class BoxMenu {
  /** @param {{ getParty: () => object[], getBox: () => object[] }} o */
  constructor({ getParty, getBox }) {
    this.getParty = getParty;
    this.getBox = getBox;
    this.active = false;
    this.onDone = null;
  }

  open(onDone) {
    this.active = true;
    this.stage = 'main';          // 'main' | 'withdraw' | 'deposit' | 'swapParty' | 'swapBox'
    this.index = 0;
    this.pickedParty = -1;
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

  _list() {
    if (this.stage === 'withdraw' || this.stage === 'swapBox') return this.getBox();
    return this.getParty();
  }

  update(dt, input) {
    const party = this.getParty();
    const box = this.getBox();
    const n = this.stage === 'main' ? MAIN.length : Math.max(1, this._list().length);
    const d = input.consumeDirPress();
    if (d === 'up') this.index = (this.index + n - 1) % n;
    if (d === 'down') this.index = (this.index + 1) % n;
    if (d) this.hint = '';

    if (input.consume('b')) {
      this.hint = '';
      if (this.stage === 'main') this.close();
      else if (this.stage === 'swapBox') { this.stage = 'swapParty'; this.index = this.pickedParty; }
      else { this.stage = 'main'; this.index = 0; }
      return;
    }
    if (!input.consume('a')) return;

    if (this.stage === 'main') {
      if (this.index === 3) { this.close(); return; }
      this.stage = ['withdraw', 'deposit', 'swapParty'][this.index];
      this.hint = '';
      if (this._list().length === 0) {
        this.hint = this.stage === 'withdraw' ? 'Die Box ist leer.' : '';
        if (this.stage === 'withdraw') this.stage = 'main';
      }
      if (this.stage === 'swapParty' && box.length === 0) { this.stage = 'main'; this.hint = 'Die Box ist leer.'; }
      this.index = this.stage === 'main' ? this.index : 0;
      return;
    }

    if (this.stage === 'withdraw') {
      const c = canWithdraw(party, box, this.index);
      if (!c.ok) { this.hint = c.reason; return; }
      const m = withdraw(party, box, this.index);
      this.hint = `${nameOf(m)} ist jetzt im Team.`;
      this.changed = true;
      this.index = Math.min(this.index, Math.max(0, box.length - 1));
      if (box.length === 0) this.stage = 'main';
    } else if (this.stage === 'deposit') {
      const c = canDeposit(party, this.index);
      if (!c.ok) { this.hint = c.reason; return; }
      const m = deposit(party, box, this.index);
      this.hint = `${nameOf(m)} liegt jetzt in der Box.`;
      this.changed = true;
      this.index = Math.min(this.index, party.length - 1);
    } else if (this.stage === 'swapParty') {
      this.pickedParty = this.index;
      this.stage = 'swapBox';
      this.index = 0;
    } else if (this.stage === 'swapBox') {
      if (swap(party, box, this.pickedParty, this.index)) {
        this.hint = 'Getauscht!';
        this.changed = true;
        this.stage = 'main';
        this.index = 0;
      } else {
        this.hint = 'Ein fittes Monster muss bleiben!';
      }
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    const party = this.getParty();
    const box = this.getBox();
    const row = (m) => ({ label: `${nameOf(m)} Lv${m.level}`, right: m.hp <= 0 ? 'besiegt' : `${m.hp}/${maxHp(m)}` });
    const titles = {
      main: `PC  (Team ${party.length}/6, Box ${box.length})`,
      withdraw: 'Aus der Box holen',
      deposit: 'Ins Team einlagern → Box',
      swapParty: 'Tauschen: Team-Monster wählen',
      swapBox: 'Tauschen: Box-Monster wählen',
    };
    const rows = this.stage === 'main' ? MAIN.map((label) => ({ label })) : this._list().map(row);
    drawListBox(ctx, W, H, T, {
      title: titles[this.stage],
      rows: rows.length ? rows : [{ label: '(leer)', disabled: true }],
      index: this.index,
      footer: this.hint || 'A = wählen   B = zurück',
    });
  }
}
