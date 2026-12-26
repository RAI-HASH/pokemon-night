// Monsterdex-Bildschirm (im Pause-Menü): Liste aller Arten, A öffnet die Seite eines Monsters.
//   Liste:  Hoch/Runter = blättern, A = Seite öffnen, B = zurück
//   Seite:  Links/Rechts = Beschreibung / "Warum sieht es so aus?", Hoch/Runter = vorheriges/nächstes Monster, B = zurück

import { drawListBox, drawFrame } from './list-box.js';
import { wrap } from './dialog.js';
import { C, FONT, text, pill, heading } from './theme.js';
import { drawMonster } from '../monsters/sprite.js';
import { MONSTERS } from '../monsters/registry.js';
import { TYPES } from '../../data/types/types.js';
import { DEX } from '../../data/monsters/dex.js';
import { ITEMS } from '../../data/items/items.js';
import { dexList, dexCounts, stateOf } from '../systems/dex/dex.js';
import { abilityIdOf } from '../monsters/ability.js';
import { ABILITIES } from '../../data/monsters/faehigkeiten.js';

const no3 = (n) => String(n).padStart(3, '0');

export class DexView {
  constructor({ getFlags }) {
    this.getFlags = getFlags;
    this.list = dexList();
    this.index = 0;
    this.detail = false;
    this.page = 0;           // 0 = Beschreibung, 1 = Grund fürs Design
    this.time = 0;
  }

  open() {
    this.index = 0;
    this.detail = false;
    this.page = 0;
  }

  /** Gibt true zurück, wenn der Dex geschlossen werden soll. */
  update(input, d) {
    this.time += 1 / 60;
    const n = this.list.length;
    if (this.detail) {
      if (d === 'left' || d === 'right') this.page = 1 - this.page;
      if (d === 'up') this.index = (this.index + n - 1) % n;
      if (d === 'down') this.index = (this.index + 1) % n;
      if (input.consume('b') || input.consume('a') || input.consume('start')) this.detail = false;
      return false;
    }
    if (d === 'up') this.index = (this.index + n - 1) % n;
    if (d === 'down') this.index = (this.index + 1) % n;
    if (d === 'left') this.index = Math.max(0, this.index - 5);
    if (d === 'right') this.index = Math.min(n - 1, this.index + 5);
    if (input.consume('a')) { this.detail = true; this.page = 0; }
    if (input.consume('b') || input.consume('start')) return true;
    return false;
  }

  render(ctx, W, H, T) {
    const flags = this.getFlags();
    if (this.detail) { this._renderDetail(ctx, W, H, T, flags); return; }
    const c = dexCounts(flags);
    const rows = this.list.map(({ no, id }) => {
      const st = stateOf(flags, id);
      return {
        label: `${no3(no)}  ${st === 'unknown' ? '???' : MONSTERS[id].name}`,
        right: st === 'caught' ? '●' : st === 'seen' ? '○' : '',
        disabled: st === 'unknown',
      };
    });
    drawListBox(ctx, W, H, T, {
      title: 'MONSTERDEX',
      rows,
      index: this.index,
      footer: `Gesehen ${c.seen}   Gefangen ${c.caught} / ${c.total}   (● = gefangen)`,
    });
  }

  _renderDetail(ctx, W, H, T, flags) {
    const { no, id } = this.list[this.index];
    const st = stateOf(flags, id);
    const sp = MONSTERS[id];
    const dex = DEX[id];
    const pad = Math.round(T * 0.45);
    const w = Math.min(W - T * 0.5, T * 9.8);
    const h = Math.min(H - T * 0.6, T * 11.5);
    const x = Math.round((W - w) / 2);
    const y = Math.round((H - h) / 2);
    const font = Math.round(T * 0.46);
    drawFrame(ctx, x, y, w, h, T);
    heading(ctx, `Nr. ${no3(no)}  ${st === 'unknown' ? '???' : sp.name}`, x + pad, y + pad * 0.8, w - pad * 2, font);

    // Bild links (unbekannt: dunkle Silhouette)
    const s = Math.min(T * 2.9, w * 0.32);
    const by = y + pad + font * 2.2;
    ctx.save();
    if (st === 'unknown') ctx.filter = 'brightness(0)';
    if (st === 'unknown') ctx.globalAlpha = 0.35;
    drawMonster(ctx, id, x + pad, by, s, { t: this.time });
    ctx.restore();

    // Daten rechts
    const rx = x + pad + s + pad;
    const small = Math.round(font * 0.8);
    if (st === 'unknown') {
      text(ctx, 'Noch nie gesehen.', rx, by, { size: font, color: C.inkSoft });
    } else {
      const t = TYPES[sp.type];
      pill(ctx, rx, by, t.name, { size: small, bg: t.color });
      if (st === 'caught') {
        text(ctx, dex.kategorie, rx, by + small * 2.1, { size: font, color: C.ink });
        let px = rx;
        px += pill(ctx, px, by + small * 4.1, `${dex.hoehe} m`, { size: small, bg: C.night2 }) + small * 0.4;
        pill(ctx, px, by + small * 4.1, `${dex.gewicht} kg`, { size: small, bg: C.night2 });
        const ab = ABILITIES[abilityIdOf(sp)];
        text(ctx, `Fähigkeit: ${ab.name}`, rx, by + small * 5.8, { size: Math.round(small * 0.9), color: C.goldDark });
        const ab2 = Math.round(small * 0.68);
        ctx.font = `bold ${ab2}px ${FONT}`;
        wrap(ctx, ab.text, x + w - pad - rx).slice(0, 2).forEach((line, i) => text(ctx, line, rx, by + small * 6.85 + i * ab2 * 1.2, { size: ab2, color: C.inkSoft }));
      } else {
        text(ctx, 'Gesehen, aber noch', rx, by + small * 2.1, { size: small * 1.05, color: C.inkSoft });
        text(ctx, 'nicht gefangen.', rx, by + small * 3.4, { size: small * 1.05, color: C.inkSoft });
      }
    }

    // Text unten
    const ty = by + s + pad * 0.6;
    if (st === 'caught') {
      text(ctx, this.page === 0 ? 'BESCHREIBUNG' : 'WARUM SIEHT ES SO AUS?', x + pad, ty, { size: Math.round(font * 0.7), color: C.goldDark });
      const body = this.page === 0 ? dex.text : dex.grund;
      const avail = y + h - pad * 3.1 - (ty + font * 1.2);          // so viel Platz ist für den Text
      let size = small;
      let lines;
      for (;;) {                                                       // Schrift verkleinern, bis alles passt
        ctx.font = `bold ${size}px ${FONT}`;
        lines = wrap(ctx, body, w - pad * 2);
        if (lines.length * size * 1.35 <= avail || size <= small * 0.65) break;
        size *= 0.94;
      }
      lines.forEach((line, i) => text(ctx, line, x + pad, ty + font * 1.2 + i * size * 1.35, { size, color: C.ink }));
    } else {
      text(ctx, st === 'seen' ? 'Fang es, um mehr zu erfahren!' : 'Finde es und seine Seite füllt sich.', x + pad, ty, { size: small, color: C.inkSoft });
    }

    // Entwicklungen
    if (st !== 'unknown') {
      const name = (mid) => (stateOf(flags, mid) === 'unknown' ? '???' : MONSTERS[mid].name);
      const parts = [];
      if (sp.evolvesFrom?.id) parts.push(`Entwickelt sich aus ${name(sp.evolvesFrom.id)}${sp.evolvesFrom.stone ? ` mit ${ITEMS[sp.evolvesFrom.stone].name}` : ''}`);
      if (sp.evolvesTo?.length) parts.push(`wird zu ${sp.evolvesTo.map(name).join(' oder ')}`);
      if (parts.length) text(ctx, parts.join(', '), x + pad, y + h - pad * 2.9, { size: Math.round(small * 0.85), color: C.inkSoft });
    }
    text(ctx, st === 'caught' ? '◀ ▶ Seite   ▲ ▼ Monster   B = zurück' : '▲ ▼ Monster   B = zurück', x + pad, y + h - pad - small * 1.2, { size: Math.round(small * 0.8), color: C.inkSoft });
    if (st === 'caught') text(ctx, this.page === 0 ? '1/2' : '2/2', x + w - pad, ty, { size: Math.round(font * 0.7), color: C.inkSoft, align: 'right' });
  }
}
