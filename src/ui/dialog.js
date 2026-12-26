// Textbox am unteren Bildrand. Der Text tippt sich Buchstabe für Buchstabe ein.
// A (oder B): erst alles anzeigen, dann zur nächsten Seite / schließen.

const CHARS_PER_SECOND = 45;

export class Dialog {
  constructor() {
    this.active = false;
    this.pages = [];
    this.page = 0;
    this.shown = 0;
    this.time = 0;
  }

  /** Öffnet die Textbox. onClose läuft, sobald die letzte Seite weggeklickt wurde. */
  open(text, onClose = null) {
    this.pages = Array.isArray(text) ? text : [text];
    this.page = 0;
    this.shown = 0;
    this.active = true;
    this.onClose = onClose;
  }

  update(dt, input) {
    if (!this.active) return;
    this.time += dt;
    const len = this.pages[this.page].length;
    this.shown = Math.min(len, this.shown + dt * CHARS_PER_SECOND);

    if (input.consume('a') || input.consume('b')) {
      if (this.shown < len) {
        this.shown = len;                       // Text sofort fertig anzeigen
      } else if (this.page + 1 < this.pages.length) {
        this.page++;
        this.shown = 0;
      } else {
        this.active = false;                    // letzte Seite -> schließen
        const done = this.onClose;
        this.onClose = null;
        done?.();
      }
    }
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    const margin = Math.round(T * 0.35);
    const pad = Math.round(T * 0.4);
    // Im Querformat liegen die Knöpfe über dem Bild -> Box links/rechts davon halten
    const side = W > H ? Math.round(Math.min(T * 3.6, W * 0.17)) : margin;
    const boxW = W - side * 2;
    const boxH = Math.round(T * 3);
    const x = side;
    const y = H - boxH - margin;
    const fontSize = Math.round(T * 0.55);
    const lineH = Math.round(fontSize * 1.4);

    // Box
    ctx.fillStyle = '#f8f4e8';
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeStyle = '#2b2b4a';
    ctx.lineWidth = Math.max(2, Math.round(T * 0.12));
    ctx.strokeRect(x, y, boxW, boxH);

    // Text, umbrochen auf die Boxbreite
    ctx.font = `bold ${fontSize}px "Courier New", monospace`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#1b1b2e';
    const lines = wrap(ctx, this.pages[this.page], boxW - pad * 2);
    let left = Math.floor(this.shown);
    lines.forEach((line, i) => {
      if (left <= 0) return;
      ctx.fillText(line.slice(0, left), x + pad, y + pad + i * lineH);
      left -= line.length + 1;
    });

    // Blinkendes Dreieck: "weiter mit A"
    if (this.shown >= this.pages[this.page].length && Math.floor(this.time * 2) % 2 === 0) {
      const s = Math.round(T * 0.25);
      ctx.fillStyle = '#d94a4a';
      ctx.beginPath();
      ctx.moveTo(x + boxW - pad - s, y + boxH - pad - s);
      ctx.lineTo(x + boxW - pad, y + boxH - pad - s);
      ctx.lineTo(x + boxW - pad - s / 2, y + boxH - pad);
      ctx.fill();
    }
  }
}

export function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}
