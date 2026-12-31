// Kaufmenü im Laden. Hoch/runter = Ware wählen, links/rechts = Menge, A = kaufen, B = gehen.

import { drawListBox } from './list-box.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';
import { SHOPS, preisVon } from '../../data/items/shops.js';

const MAX_QTY = 99;

export class Shop {
  /**
   * @param {object} o
   * @param {() => Object<string,number>} o.getItems
   * @param {() => number} o.getMoney
   * @param {(n:number) => void} o.setMoney
   */
  constructor({ getItems, getMoney, setMoney }) {
    this.getItems = getItems;
    this.getMoney = getMoney;
    this.setMoney = setMoney;
    this.active = false;
    this.stock = [];
    this.index = 0;
    this.qty = 1;
    this.message = '';
    this.onClose = null;
  }

  open(shopId, onClose) {
    this.stock = SHOPS[shopId].stock;
    this.shopName = SHOPS[shopId].name;
    this.index = 0;
    this.qty = 1;
    this.message = '';
    this.onClose = onClose;
    this.active = true;
  }

  close() {
    this.active = false;
    const done = this.onClose;
    this.onClose = null;
    done?.();
  }

  update(input) {
    const d = input.consumeDirPress();
    const rows = this.stock.length + 1;                       // letzte Zeile = "Zurück"
    if (d === 'up') { this.index = (this.index + rows - 1) % rows; this.qty = 1; this.message = ''; }
    if (d === 'down') { this.index = (this.index + 1) % rows; this.qty = 1; this.message = ''; }
    const onItem = this.index < this.stock.length;
    if (onItem && d === 'right') this.qty = Math.min(MAX_QTY, this.qty + 1);
    if (onItem && d === 'left') this.qty = Math.max(1, this.qty - 1);

    if (input.consume('b')) {
      this.close();
    } else if (input.consume('a')) {
      if (!onItem) {
        this.close();
        return;
      }
      const id = this.stock[this.index];
      const cost = preisVon(ITEMS[id]) * this.qty;
      if (cost > this.getMoney()) {
        this.message = 'Nicht genug Münzen!';
      } else {
        this.setMoney(this.getMoney() - cost);
        const items = this.getItems();
        items[id] = (items[id] ?? 0) + this.qty;
        this.message = `Danke! ${this.qty}× ${ITEMS[id].name}`;
        this.qty = 1;
      }
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    ctx.fillStyle = 'rgba(8, 8, 20, 0.5)';
    ctx.fillRect(0, 0, W, H);

    const items = this.getItems();
    const rows = this.stock.map((id, i) => ({
      label: `${ITEMS[id].name} (${items[id] ?? 0})`,
      right: i === this.index ? `×${this.qty} = ${preisVon(ITEMS[id]) * this.qty}` : `${preisVon(ITEMS[id])}`,
    }));
    rows.push({ label: 'Zurück' });

    const onItem = this.index < this.stock.length;
    drawListBox(ctx, W, H, T, {
      title: `${this.shopName.toUpperCase()}   ${this.getMoney()} ${MONEY_NAME}`,
      rows,
      index: this.index,
      footer: this.message || (onItem ? ITEMS[this.stock[this.index]].desc : 'B = gehen'),
    });
  }
}
