// Fusions-Menü am Altar: erstes Monster wählen, zweites wählen, Vorschau, bestätigen.
// A = auswählen / bestätigen, B = einen Schritt zurück.

import { drawFrame, drawListBox } from './list-box.js';
import { drawMonster } from '../monsters/sprite.js';
import { nameOf, typeOf, fusionLevel, lookOf } from '../monsters/monster.js';
import { fuse, fuseInParty, canFuse, MAX_FUSION } from '../systems/fusion/fusion.js';
import { TYPES } from '../../data/types/types.js';

export class FusionMenu {
  /** @param {{ getParty: () => object[] }} o */
  constructor({ getParty }) {
    this.getParty = getParty;
    this.active = false;
    this.time = 0;
    this.onDone = null;
  }

  open(onDone) {
    this.active = true;
    this.stage = 'a';            // 'a' | 'b' | 'confirm' | 'done'
    this.index = 0;
    this.a = -1;
    this.b = -1;
    this.preview = null;
    this.child = null;
    this.hint = '';
    this.onDone = onDone;
  }

  close(result) {
    this.active = false;
    const done = this.onDone;
    this.onDone = null;
    done?.(result);
  }

  update(dt, input) {
    this.time += dt;
    const party = this.getParty();
    const d = input.consumeDirPress();
    const n = party.length;
    if (this.stage === 'a' || this.stage === 'b') {
      if (d === 'up') this.index = (this.index + n - 1) % n;
      if (d === 'down') this.index = (this.index + 1) % n;
    }

    if (input.consume('b')) {
      this.hint = '';
      if (this.stage === 'a') this.close(null);
      else if (this.stage === 'b') { this.stage = 'a'; this.index = this.a; }
      else if (this.stage === 'confirm') { this.stage = 'b'; this.index = this.b; }
      return;
    }
    if (!input.consume('a')) return;

    if (this.stage === 'a') {
      if (!canFuse(party[this.index])) { this.hint = 'Endstufe: kann nicht mehr fusioniert werden!'; return; }
      this.a = this.index;
      this.stage = 'b';
      this.index = party.findIndex((_, i) => i !== this.a && canFuse(party[i]));
      if (this.index < 0) { this.stage = 'a'; this.index = this.a; this.hint = 'Kein passendes zweites Monster.'; }
    } else if (this.stage === 'b') {
      if (this.index === this.a) { this.hint = 'Das ist schon das erste Monster.'; return; }
      if (!canFuse(party[this.index])) { this.hint = 'Endstufe: kann nicht mehr fusioniert werden!'; return; }
      this.b = this.index;
      this.preview = fuse(party[this.a], party[this.b]);
      this.stage = 'confirm';
    } else if (this.stage === 'confirm') {
      this.parents = [nameOf(party[this.a]), nameOf(party[this.b])];
      this.child = fuseInParty(party, this.a, this.b);
      this.stage = 'done';
      this.time = 0;
    } else if (this.stage === 'done') {
      this.close(this.child);
    }
  }

  _rows(party, skip) {
    return party.map((m, i) => ({
      label: `${nameOf(m)} Lv${m.level}${fusionLevel(m) ? ' ★' + fusionLevel(m) : ''}`,
      right: !canFuse(m) ? 'Endstufe' : i === skip ? 'gewählt' : '',
      disabled: !canFuse(m) || i === skip,
    }));
  }

  render(ctx, W, H, T) {
    if (!this.active) return;
    ctx.fillStyle = 'rgba(8, 8, 24, 0.7)';
    ctx.fillRect(0, 0, W, H);
    const party = this.getParty();

    if (this.stage === 'a' || this.stage === 'b') {
      drawListBox(ctx, W, H, T, {
        title: this.stage === 'a' ? 'ERSTES MONSTER WÄHLEN' : 'ZWEITES MONSTER WÄHLEN',
        rows: this._rows(party, this.stage === 'b' ? this.a : -1),
        index: this.index,
        footer: this.hint || 'A = wählen   B = zurück',
      });
      return;
    }
    this._renderPreview(ctx, W, H, T, party);
  }

  _renderPreview(ctx, W, H, T, party) {
    const done = this.stage === 'done';
    const boxW = Math.min(W - T * 0.6, T * 9.5);
    const boxH = Math.min(H - T * 1.2, T * 10.4);
    const x = Math.round((W - boxW) / 2);
    const y = Math.round((H - boxH) / 2);
    const font = Math.round(T * 0.5);
    const pad = Math.round(T * 0.4);
    drawFrame(ctx, x, y, boxW, boxH, T);
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.font = `bold ${font}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';
    const cx = x + boxW / 2;
    ctx.fillText(done ? 'VERSCHMOLZEN!' : 'FUSION', cx, y + pad);

    const kid = done ? this.child : this.preview;
    // Bilder passen sich der Höhe an (Platz für Titel, Namen, Typ und zwei Fußzeilen abziehen)
    const avail = boxH - pad - font * 8.4;
    const s = Math.min(T * 2.6, avail * 0.4);
    if (!done) {
      const a = party[this.a];
      const b = party[this.b];
      const ry = y + pad + font * 1.6;
      drawMonster(ctx, lookOf(a), x + boxW * 0.25 - s / 2, ry, s, { t: this.time });
      drawMonster(ctx, lookOf(b), x + boxW * 0.75 - s / 2, ry, s, { t: this.time + 1 });
      ctx.fillStyle = '#d94a4a';
      ctx.font = `bold ${Math.round(T * 0.9)}px "Courier New", monospace`;
      ctx.fillText('+', cx, ry + s * 0.3);
      ctx.font = `bold ${Math.round(font * 0.8)}px "Courier New", monospace`;
      ctx.fillStyle = '#1b1b2e';
      ctx.fillText(nameOf(a), x + boxW * 0.25, ry + s);
      ctx.fillText(nameOf(b), x + boxW * 0.75, ry + s);
    }

    const ks = Math.min(T * (done ? 4.6 : 3.4), avail * (done ? 1.0 : 0.6));
    const ky = done ? y + pad + font * 1.8 : y + pad + font * 1.6 + s + font * 1.6;
    if (done) {                                              // kleine Leucht-Ringe beim Ergebnis
      const glow = Math.max(0, 1 - this.time / 1.2);
      ctx.fillStyle = `rgba(255, 240, 160, ${0.5 * glow})`;
      ctx.beginPath();
      ctx.arc(cx, ky + ks / 2, ks * (0.5 + this.time * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    drawMonster(ctx, lookOf(kid), cx - ks / 2, ky, ks, { t: this.time });

    const ty = ky + ks + font * 0.3;
    ctx.font = `bold ${font}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';
    const stufe = fusionLevel(kid);
    ctx.fillText(`${nameOf(kid)}  ★${stufe}${stufe >= MAX_FUSION ? ' Endstufe' : ''}`, cx, ty);
    ctx.font = `bold ${Math.round(font * 0.8)}px "Courier New", monospace`;
    ctx.fillStyle = TYPES[typeOf(kid)].color;
    ctx.fillText(TYPES[typeOf(kid)].name, cx, ty + font * 1.2);
    ctx.fillStyle = '#55556e';
    if (done) {
      ctx.fillText('A = weiter', cx, y + boxH - pad - font * 0.9);
    } else {
      ctx.fillStyle = '#d94a4a';
      ctx.fillText('Eltern verschwinden für immer!', cx, y + boxH - pad - font * 2.1);
      ctx.fillStyle = '#55556e';
      ctx.fillText('A = ja     B = zurück', cx, y + boxH - pad - font * 0.9);
    }
    ctx.textAlign = 'left';
  }
}
