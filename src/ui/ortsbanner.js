// Ortsname-Banner: gleitet beim Betreten eines Ortes von oben ins Bild, bleibt kurz stehen und gleitet wieder hinaus.
// Beim allerersten Besuch steht darunter "Neu entdeckt!". Logik, wann ein Banner kommt: systems/weltkarte/weltkarte.js.

import { C, FONT, rr } from './theme.js';

const IN = 0.35;       // Sekunden hinein
const STAY = 1.9;      // Sekunden stehen
const OUT = 0.35;      // Sekunden hinaus

export class OrtsBanner {
  constructor() { this.name = ''; this.neu = false; this.t = Infinity; }

  show(name, neu = false) { this.name = name; this.neu = neu; this.t = 0; }

  get active() { return this.t < IN + STAY + OUT; }

  update(dt) { if (this.active) this.t += dt; }

  /** 0 = ganz draußen, 1 = ganz drin. */
  get slide() {
    if (this.t < IN) return easeOut(this.t / IN);
    if (this.t < IN + STAY) return 1;
    return 1 - easeOut((this.t - IN - STAY) / OUT);
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    const size = Math.round(T * 0.62);
    const sub = Math.round(T * 0.34);
    ctx.font = `bold ${size}px ${FONT}`;
    const w = Math.min(W - T, Math.max(T * 5, ctx.measureText(this.name).width + T * 1.2));
    const h = Math.round(size * 1.45 + (this.neu ? sub * 1.5 : 0));
    const x = Math.round((W - w) / 2);
    const y = Math.round(-h + (h + T * 0.45) * this.slide);
    ctx.save();
    ctx.shadowColor = 'rgba(10,12,30,0.5)';
    ctx.shadowBlur = T * 0.3;
    ctx.shadowOffsetY = T * 0.1;
    rr(ctx, x, y, w, h, T * 0.25);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = Math.max(2, T * 0.07);
    rr(ctx, x, y, w, h, T * 0.25);
    ctx.stroke();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = Math.max(1, T * 0.04);
    rr(ctx, x + T * 0.1, y + T * 0.1, w - T * 0.2, h - T * 0.2, T * 0.18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = `bold ${size}px ${FONT}`;
    ctx.fillStyle = C.ink;
    ctx.fillText(this.name, W / 2, y + size * 0.32);
    if (this.neu) {
      ctx.font = `bold ${sub}px ${FONT}`;
      ctx.fillStyle = C.goldDark;
      ctx.fillText('Neu entdeckt!', W / 2, y + size * 1.3);
    }
    ctx.textAlign = 'left';
  }
}

const easeOut = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
