// Team-Liste: Bild, Name, Level, Typ und KP-Balken pro Monster.
// Mit index >= 0 ist eine Zeile markiert (Auswahl, z. B. beim Wechseln im Kampf).

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf, lookOf } from '../monsters/monster.js';
import { STATUS } from '../../data/moves/status.js';
import { TYPES } from '../../data/types/types.js';
import { drawFrame } from './list-box.js';
import { C, text, pill, heading, cursor, selectBar, hpBar } from './theme.js';

export function drawPartyList(ctx, W, H, T, { party, index = -1, title = 'TEAM', footer = '', time = 0 }) {
  const boxW = Math.min(W - T * 0.6, T * 9);
  const boxH = H - T * 1.2;
  const x = Math.round((W - boxW) / 2);
  const y = Math.round(T * 0.6);
  const pad = Math.round(T * 0.4);
  const font = Math.round(T * 0.5);

  drawFrame(ctx, x, y, boxW, boxH, T);
  heading(ctx, title, x + pad, y + pad * 0.7, boxW - pad * 2, font);

  if (party.length === 0) text(ctx, 'Noch kein Monster.', x + pad, y + pad * 0.7 + font * 2.2, { size: font, color: C.inkSoft });

  const top = y + pad * 0.7 + font * 2.1;
  const rowH = Math.min(T * 1.5, (boxH - (top - y) - T * 1.1) / Math.max(1, party.length));
  party.forEach((m, i) => {
    const ry = top + i * rowH;
    const s = rowH * 0.92;
    const fainted = m.hp <= 0;
    if (i === index) {
      selectBar(ctx, x + pad * 0.4, ry - 2, boxW - pad * 0.8, rowH - 2);
      cursor(ctx, x + pad * 0.6, ry + rowH * 0.45, font * 0.55);
    }
    ctx.globalAlpha = fainted ? 0.45 : 1;
    drawMonster(ctx, lookOf(m), x + pad + font * 0.9, ry, s, { t: time + i });
    ctx.globalAlpha = 1;

    const tx = x + pad + font * 0.9 + s + pad * 0.6;
    text(ctx, nameOf(m), tx, ry + rowH * 0.02, { size: font * 0.95, color: fainted ? '#9a9aae' : C.ink });
    const t = TYPES[typeOf(m)];
    const tw = pill(ctx, x + boxW - pad * 0.8, ry + rowH * 0.02, t.name, { size: font * 0.52, bg: t.color, align: 'right' });
    if (m.status && !fainted) pill(ctx, x + boxW - pad * 0.8 - tw - font * 0.25, ry + rowH * 0.02, STATUS[m.status].short, { size: font * 0.52, bg: STATUS[m.status].color, align: 'right' });   // Zustand links neben dem Typ
    pill(ctx, tx, ry + font * 1.25, `Lv ${m.level}`, { size: font * 0.5, bg: C.night2 });

    const frac = m.hp / maxHp(m);
    const barX = tx + font * 2.6;
    const barW = boxW - (barX - x) - pad;
    hpBar(ctx, barX, ry + font * 1.35, barW, Math.round(T * 0.2), frac, { track: 'rgba(43,47,74,0.35)' });
    text(ctx, fainted ? 'besiegt' : `${m.hp}/${maxHp(m)} KP`, barX, ry + font * 1.35 + T * 0.24, { size: font * 0.5, color: C.inkSoft });
  });

  if (footer) text(ctx, footer, x + pad, y + boxH - pad * 1.7, { size: Math.round(font * 0.78), color: C.inkSoft });
}
