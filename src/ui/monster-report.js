// Bericht über ein Monster: Bild, Level, Erfahrung, KP, Werte, Fähigkeit und Attacken (Pausemenü → Team → Bericht).

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf, lookOf, statsOf, speciesOf, movesOf, xpForLevel, xpProgress, fusionLevel, MAX_LEVEL } from '../monsters/monster.js';
import { abilityOf } from '../monsters/ability.js';
import { MOVES } from '../../data/moves/moves.js';
import { STATUS } from '../../data/moves/status.js';
import { TYPES } from '../../data/types/types.js';
import { drawFrame } from './list-box.js';
import { wrap } from './dialog.js';
import { C, FONT, text, pill, heading, hpBar, thinBar } from './theme.js';

export function drawMonsterReport(ctx, W, H, T, { mon, time = 0 }) {
  const boxW = Math.min(W - T * 0.6, T * 9.2);
  const boxH = H - T * 1.0;
  const x = Math.round((W - boxW) / 2);
  const y = Math.round(T * 0.5);
  const U = Math.min(T, boxH / 10.2);                       // Maßeinheit: schrumpft auf kleinen Bildschirmen, damit alles hineinpasst
  const pad = Math.round(U * 0.4);
  const font = Math.round(U * 0.46);
  const small = Math.round(font * 0.8);
  const inner = boxW - pad * 2;

  drawFrame(ctx, x, y, boxW, boxH, T);
  heading(ctx, `BERICHT: ${nameOf(mon).toUpperCase()}`, x + pad, y + pad * 0.7, inner, font);

  // Kopf: Bild links, Daten rechts
  const top = y + pad * 0.7 + font * 2.1;
  const pic = U * 2.4;
  ctx.globalAlpha = mon.hp <= 0 ? 0.5 : 1;
  drawMonster(ctx, lookOf(mon), x + pad, top, pic, { t: time });
  ctx.globalAlpha = 1;
  const rx = x + pad + pic + pad * 0.7;
  const rw = x + boxW - pad - rx;
  const t = TYPES[typeOf(mon)];
  let px = rx;
  px += pill(ctx, px, top, t.name, { size: small, bg: t.color }) + small * 0.4;
  px += pill(ctx, px, top, `Lv ${mon.level}`, { size: small, bg: C.night2 }) + small * 0.4;
  if (mon.status && mon.hp > 0) pill(ctx, px, top, STATUS[mon.status].short, { size: small, bg: STATUS[mon.status].color });
  const fl = fusionLevel(mon);
  if (fl) text(ctx, `Fusion Stufe ${fl}`, rx, top + small * 1.9, { size: small, color: C.inkSoft });

  const max = maxHp(mon);
  const by = top + small * 3.0;
  text(ctx, `KP ${mon.hp}/${max}`, rx, by, { size: small, color: C.ink });
  hpBar(ctx, rx, by + small * 1.4, rw, Math.round(U * 0.2), Math.max(0, mon.hp) / max, { track: 'rgba(43,47,74,0.35)' });
  const frac = xpProgress(mon);
  const nextXp = mon.level >= MAX_LEVEL ? null : xpForLevel(mon.level + 1) - mon.xp;
  text(ctx, mon.level >= MAX_LEVEL ? 'Höchstes Level' : `EP: noch ${nextXp} bis Level ${mon.level + 1}`, rx, by + small * 2.4, { size: small * 0.9, color: C.inkSoft });
  thinBar(ctx, rx, by + small * 3.7, rw, Math.round(U * 0.14), frac, '#4aa8ff', 'rgba(43,47,74,0.35)');

  // Werte
  let cy = top + pic + pad * 1.0;
  const s = statsOf(mon);
  const cell = inner / 3;
  [['Angriff', s.atk], ['Abwehr', s.def], ['Tempo', s.spd]].forEach(([label, v], i) => {
    text(ctx, label, x + pad + i * cell, cy, { size: small * 0.9, color: C.inkSoft });
    text(ctx, String(v), x + pad + i * cell, cy + small * 1.2, { size: font, color: C.ink });
  });
  cy += small * 3.0;

  // Fähigkeit
  const ab = abilityOf(mon);
  text(ctx, `Fähigkeit: ${ab.name}`, x + pad, cy, { size: small, color: C.ink });
  ctx.font = `bold ${Math.round(small * 0.85)}px ${FONT}`;
  wrap(ctx, ab.text ?? '', inner).forEach((line, i) => text(ctx, line, x + pad, cy + small * 1.3 + i * small * 1.05, { size: small * 0.85, color: C.inkSoft }));
  cy += small * 3.5;

  // Attacken
  text(ctx, 'Attacken', x + pad, cy, { size: small, color: C.ink });
  cy += small * 1.5;
  const moves = movesOf(mon);
  const rowH = Math.min(small * 1.9, (y + boxH - pad * 3.2 - cy) / Math.max(1, moves.length));
  moves.forEach((mv, i) => {
    const ry = cy + i * rowH;
    const mt = TYPES[mv.type];
    pill(ctx, x + pad, ry, mt.name, { size: small * 0.8, bg: mt.color });
    text(ctx, mv.name, x + pad + small * 5.2, ry, { size: small, color: C.ink });
    const pp = mon.pp?.[i] ?? mv.pp;
    text(ctx, `${mv.effect ? 'Status' : `St. ${mv.power}`}   PP ${pp}/${MOVES[mon.moves[i]].pp}`, x + boxW - pad, ry, { size: small * 0.85, color: C.inkSoft, align: 'right' });
  });

  text(ctx, 'B = zurück   links/rechts = blättern', x + pad, y + boxH - pad * 1.5, { size: Math.round(font * 0.7), color: C.inkSoft });
}
