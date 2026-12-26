// Bericht über ein Monster (Pausemenü → Team → Bericht), zwei Seiten:
//   Seite 1 "Werte": Bild, Level, Erfahrung, KP, alle Statuswerte mit Anlagen, Fähigkeit.
//   Seite 2 "Attacken": jede Attacke mit Typ, Stärke, Genauigkeit, PP und Wirkung.

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, maxHp, typeOf, lookOf, statsOf, speciesOf, movesOf, xpForLevel, xpProgress, fusionLevel, MAX_LEVEL, STAT_KEYS, STAT_NAMES, ANLAGE_MAX } from '../monsters/monster.js';
import { attackeInfo } from '../monsters/attacke-info.js';
import { abilityOf } from '../monsters/ability.js';
import { MOVES } from '../../data/moves/moves.js';
import { STATUS } from '../../data/moves/status.js';
import { TYPES } from '../../data/types/types.js';
import { drawFrame } from './list-box.js';
import { wrap } from './dialog.js';
import { C, FONT, text, pill, heading, hpBar, thinBar } from './theme.js';

export const BERICHT_SEITEN = ['WERTE', 'ATTACKEN'];

export function drawMonsterReport(ctx, W, H, T, { mon, time = 0, seite = 0 }) {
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
  heading(ctx, `${nameOf(mon).toUpperCase()} · ${BERICHT_SEITEN[seite]} ${seite + 1}/${BERICHT_SEITEN.length}`, x + pad, y + pad * 0.7, inner, font);

  // Kopf: Bild links, Daten rechts
  const top = y + pad * 0.7 + font * 2.1;
  const pic = seite === 0 ? U * 2.4 : U * 1.3;          // auf der Attacken-Seite kleiner, damit alles Platz hat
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
  if (seite === 0) {
  text(ctx, `KP ${mon.hp}/${max}`, rx, by, { size: small, color: C.ink });
  hpBar(ctx, rx, by + small * 1.4, rw, Math.round(U * 0.2), Math.max(0, mon.hp) / max, { track: 'rgba(43,47,74,0.35)' });
  const frac = xpProgress(mon);
  const nextXp = mon.level >= MAX_LEVEL ? null : xpForLevel(mon.level + 1) - mon.xp;
  text(ctx, mon.level >= MAX_LEVEL ? 'Höchstes Level' : `EP: noch ${nextXp} bis Level ${mon.level + 1}`, rx, by + small * 2.4, { size: small * 0.9, color: C.inkSoft });
  thinBar(ctx, rx, by + small * 3.7, rw, Math.round(U * 0.14), frac, '#4aa8ff', 'rgba(43,47,74,0.35)');
  }

  let cy = top + pic + pad * 1.0;
  if (seite === 0) {
    // Statuswerte: Wert und Anlage (eigene Stärke dieses Monsters, 0 bis ANLAGE_MAX)
    const s = statsOf(mon);
    const a = mon.anlagen ?? {};
    const zeile = small * 1.55;
    text(ctx, 'Wert', x + pad + inner * 0.42, cy, { size: small * 0.8, color: C.inkSoft, align: 'right' });
    text(ctx, 'Anlage', x + pad + inner * 0.5, cy, { size: small * 0.8, color: C.inkSoft });
    cy += small * 1.2;
    STAT_KEYS.forEach((k, i) => {
      const ry = cy + i * zeile;
      text(ctx, STAT_NAMES[k], x + pad, ry, { size: small, color: C.ink });
      text(ctx, String(s[k]), x + pad + inner * 0.42, ry, { size: small, color: C.ink, align: 'right' });
      const bx = x + pad + inner * 0.5;
      const bw = inner * 0.36;
      thinBar(ctx, bx, ry + small * 0.35, bw, Math.round(U * 0.16), (a[k] ?? 0) / ANLAGE_MAX, '#f0a830', 'rgba(43,47,74,0.25)');
      text(ctx, `${a[k] ?? 0}`, x + boxW - pad, ry, { size: small * 0.85, color: C.inkSoft, align: 'right' });
    });
    cy += zeile * 4 + small * 0.6;

    // Fähigkeit
    const ab = abilityOf(mon);
    text(ctx, `Fähigkeit: ${ab.name}`, x + pad, cy, { size: small, color: C.ink });
    ctx.font = `bold ${Math.round(small * 0.85)}px ${FONT}`;
    wrap(ctx, ab.text ?? '', inner).forEach((line, i) => text(ctx, line, x + pad, cy + small * 1.3 + i * small * 1.05, { size: small * 0.85, color: C.inkSoft }));
  } else {
    // Attacken mit allen Daten
    const moves = movesOf(mon);
    const unten = y + boxH - pad * 2.4;
    const klein = Math.round(small * 0.8);
    ctx.font = `bold ${klein}px ${FONT}`;
    const texte = moves.map((mv) => wrap(ctx, attackeInfo(mv).wirkung, inner).slice(0, 2));
    const hoehe = texte.map((t) => small * 1.3 + klein * 1.2 * (t.length + 1) + small * 0.45);
    const faktor = Math.min(1, (unten - cy) / hoehe.reduce((a, b) => a + b, 0));   // passt es nicht, rückt alles enger
    let ry = cy;
    moves.forEach((mv, i) => {
      if (i) ry += hoehe[i - 1] * faktor;
      const mt = TYPES[mv.type];
      const info = attackeInfo(mv);
      const pw = pill(ctx, x + pad, ry, mt.name, { size: small * 0.8, bg: mt.color });
      text(ctx, mv.name, x + pad + pw + small * 0.5, ry, { size: small, color: C.ink });
      const pp = mon.pp?.[i] ?? mv.pp;
      text(ctx, `PP ${pp}/${MOVES[mon.moves[i]]?.pp ?? mv.pp}`, x + boxW - pad, ry, { size: small * 0.85, color: C.inkSoft, align: 'right' });
      const daten = [info.staerke === 'Status' ? 'Status' : `Stärke ${mv.power}`, `Genauigkeit ${info.genau}`, info.zusatz].filter(Boolean).join(' · ');
      text(ctx, daten, x + pad, ry + small * 1.3, { size: klein, color: C.ink });
      texte[i].forEach((line, k) => text(ctx, line, x + pad, ry + small * 1.3 + klein * 1.2 * (k + 1), { size: klein, color: C.inkSoft }));
    });
  }

  text(ctx, 'A = Seite   ◀ ▶ = Monster   B = zurück', x + pad, y + boxH - pad * 1.5, { size: Math.round(font * 0.7), color: C.inkSoft });
}
