// Pause-Menü (Start-Knopf). Mit dem Steuerkreuz auswählen, mit A bestätigen.
// B oder nochmal Start = zurück ins Spiel.

const ITEMS = ['Weiter', 'Speichern'];

export class PauseMenu {
  /**
   * @param {object} opts
   * @param {() => boolean} opts.onSave     speichert, gibt true zurück wenn es geklappt hat
   * @param {() => number}  opts.getPlaytime Spielzeit in Sekunden
   */
  constructor({ onSave, getPlaytime }) {
    this.onSave = onSave;
    this.getPlaytime = getPlaytime;
    this.active = false;
    this.index = 0;
    this.message = '';
  }

  open() {
    this.active = true;
    this.index = 0;
    this.message = '';
  }

  close() {
    this.active = false;
  }

  update(input) {
    const d = input.consumeDirPress();
    if (d === 'up') this.index = (this.index + ITEMS.length - 1) % ITEMS.length;
    if (d === 'down') this.index = (this.index + 1) % ITEMS.length;

    if (input.consume('b') || input.consume('start')) {
      this.close();
      return;
    }
    if (input.consume('a')) {
      if (ITEMS[this.index] === 'Weiter') this.close();
      if (ITEMS[this.index] === 'Speichern') {
        this.message = this.onSave() ? 'Gespeichert!' : 'Speichern fehlgeschlagen!';
      }
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;

    // Spiel abdunkeln
    ctx.fillStyle = 'rgba(8, 8, 20, 0.6)';
    ctx.fillRect(0, 0, W, H);

    const boxW = Math.min(W - T, T * 7);
    const boxH = T * 4.6;
    const x = Math.round((W - boxW) / 2);
    const y = Math.round((H - boxH) / 2);
    const fontSize = Math.round(T * 0.6);
    const lineH = Math.round(fontSize * 1.6);
    const pad = Math.round(T * 0.5);

    ctx.fillStyle = '#f8f4e8';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = '#2b2b4a';
    ctx.lineWidth = Math.max(2, Math.round(T * 0.12));
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.textBaseline = 'top';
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
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
