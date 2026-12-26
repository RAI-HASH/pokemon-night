// Team-Liste: Bild, Name, Level, Typ und KP-Balken pro Monster.
// Mit index >= 0 ist eine Zeile markiert (Auswahl, z. B. beim Wechseln im Kampf).

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf, lookOf } from '../monsters/monster.js';
import { TYPES } from '../../data/types/types.js';
import { drawFrame } from './list-box.js';

export function drawPartyList(ctx, W, H, T, { party, index = -1, title = 'TEAM', footer = '', time = 0 }) {
  const boxW = Math.min(W - T * 0.6, T * 9);
  const boxH = H - T * 1.2;
  const x = Math.round((W - boxW) / 2);
  const y = Math.round(T * 0.6);
  const pad = Math.round(T * 0.4);
  const font = Math.round(T * 0.5);

  drawFrame(ctx, x, y, boxW, boxH, T);
  ctx.font = `bold ${font}px "Courier New", monospace`;
  ctx.fillStyle = '#1b1b2e';
  ctx.fillText(title, x + pad, y + pad * 0.7);

  if (party.length === 0) {
    ctx.fillStyle = '#55556e';
    ctx.fillText('Noch kein Monster.', x + pad, y + pad * 0.7 + font * 2);
  }

  const top = y + pad * 0.7 + font * 1.6;
  const rowH = Math.min(T * 1.5, (boxH - (top - y) - T * 1.1) / Math.max(1, party.length));
  party.forEach((m, i) => {
    const ry = top + i * rowH;
    const s = rowH * 0.95;
    const fainted = m.hp <= 0;
    if (i === index) {
      ctx.fillStyle = '#ffe9c0';
      ctx.fillRect(x + 3, ry - 2, boxW - 6, rowH);
      ctx.fillStyle = '#d94a4a';
      ctx.fillText('▶', x + 2, ry + rowH * 0.25);
    }
    ctx.globalAlpha = fainted ? 0.45 : 1;
    drawMonster(ctx, lookOf(m), x + pad + font * 0.6, ry, s, { t: time + i });
    ctx.globalAlpha = 1;

    const tx = x + pad + font * 0.6 + s + pad * 0.6;
    ctx.font = `bold ${font}px "Courier New", monospace`;
    ctx.fillStyle = fainted ? '#9a9aae' : '#1b1b2e';
    ctx.fillText(`${nameOf(m)}  Lv${m.level}`, tx, ry);
    ctx.font = `bold ${Math.round(font * 0.7)}px "Courier New", monospace`;
    ctx.fillStyle = TYPES[typeOf(m)].color;
    ctx.fillText(TYPES[typeOf(m)].name, x + boxW - pad - font * 3.2, ry + font * 0.1);

    const frac = m.hp / maxHp(m);
    const barW = boxW - (tx - x) - pad;
    const barY = ry + font * 1.25;
    ctx.fillStyle = '#44445a';
    ctx.fillRect(tx, barY, barW, Math.round(T * 0.2));
    ctx.fillStyle = frac > 0.5 ? '#3fbf4f' : frac > 0.2 ? '#e8c030' : '#d94a4a';
    ctx.fillRect(tx, barY, Math.round(barW * Math.max(0, frac)), Math.round(T * 0.2));
    ctx.fillStyle = '#55556e';
    ctx.fillText(fainted ? 'besiegt' : `${m.hp}/${maxHp(m)} KP`, tx, barY + T * 0.28);
  });

  if (footer) {
    ctx.font = `bold ${Math.round(font * 0.8)}px "Courier New", monospace`;
    ctx.fillStyle = '#55556e';
    ctx.fillText(footer, x + pad, y + boxH - pad * 1.6);
  }
}
