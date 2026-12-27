// Einfaches Auswahl-Menü (Liste in der Bildschirmmitte): hoch/runter wählen, A nimmt, B geht zurück.
// Wird im Heimatdorf benutzt (Bauen, Markt, Portal, Gebäude). Aussehen aus list-box.js.

import { drawListBox } from './list-box.js';

export class Auswahl {
  constructor() {
    this.active = false;
  }

  /**
   * @param {object} o
   * @param {string} o.title
   * @param {{label: string, right?: string, disabled?: boolean, grund?: string, hinweis?: string}[]} o.rows   grund: warum gesperrt, hinweis: Text unten
   * @param {string} [o.footer]
   * @param {(row, index) => void} o.onWahl     gewählte Zeile (das Menü ist dann schon zu)
   * @param {() => void} [o.onZurueck]
   */
  open({ title, rows, footer = '', onWahl, onZurueck, start = null }) {
    this.active = true;
    this.title = title;
    this.rows = rows;
    this.footer = footer;
    this.basisFooter = footer;
    this.onWahl = onWahl;
    this.onZurueck = onZurueck;
    this.index = start != null && start >= 0 && start < rows.length ? start : Math.max(0, rows.findIndex((r) => !r.disabled));   // start: zuletzt gewählte Zeile
    this._hinweis();
  }

  /** Unten steht der Hinweis der markierten Zeile (z. B. was ein Rezept braucht), sonst der normale Text. */
  _hinweis() {
    this.footer = this.rows[this.index]?.hinweis ?? this.basisFooter;
  }

  close() {
    this.active = false;
  }

  update(input) {
    const d = input.consumeDirPress();
    const n = this.rows.length;
    if (d === 'up') { this.index = (this.index + n - 1) % n; this._hinweis(); }
    if (d === 'down') { this.index = (this.index + 1) % n; this._hinweis(); }
    if (input.consume('a')) {
      const row = this.rows[this.index];
      if (row.disabled) { this.footer = row.grund ?? 'Geht gerade nicht.'; return; }
      this.close();
      this.onWahl?.(row, this.index);
      return;
    }
    if (input.consume('b') || input.consume('start')) {
      this.close();
      this.onZurueck?.();
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    drawListBox(ctx, W, H, T, { title: this.title, rows: this.rows, index: this.index, footer: this.footer });
  }
}
