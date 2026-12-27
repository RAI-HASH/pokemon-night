// Kampf-Ansicht: Bühne, große Monster mit Auftritt/Treffer/Besiegt-Animation, Anzeigen und Menüs.
// Die Spielregeln stehen in battle.js und battle-logic.js; hier wird nur gezeichnet.

import { drawMonster } from '../monsters/sprite.js';
import { nameOf, typeOf, maxHp, movesOf, xpProgress, lookOf, STAT_KEYS, STAT_NAMES } from '../monsters/monster.js';
import { STATUS } from '../../data/moves/status.js';
import { TYPES } from '../../data/types/types.js';
import { wrap } from '../ui/dialog.js';
import { C, FONT, panel, plate, pill, text, hpBar, thinBar, rr } from '../ui/theme.js';
import { drawScene, stageLayout } from './battle-scene.js';
import { typeFactor } from './battle-logic.js';

const MENU = [
  { label: 'Kampf', icon: 'sword', color: '#d9473f' },
  { label: 'Beutel', icon: 'bag', color: '#e0a030' },
  { label: 'Team', icon: 'ball', color: '#3f8fe0' },
  { label: 'Flucht', icon: 'run', color: '#3fae6a' },
];

const MENU_SAFARI = [
  { label: 'Stein', icon: 'ball', color: '#d9473f' },
  { label: 'Köder', icon: 'bag', color: '#e0a030' },
  { label: 'Wurf', icon: 'sword', color: '#3f8fe0' },
  { label: 'Flucht', icon: 'run', color: '#3fae6a' },
];

const ease = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
const back = (t) => { const k = Math.max(0, Math.min(1, t)) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2; };   // schwingt kurz über

// ---------- Animationen (Zustand liegt in battle.fx) ----------

export function createFx() {
  return { eMon: null, pMon: null, eHp: 0, pHp: 0, eIn: 0, pIn: 0, eHit: 0, pHit: 0, eFaint: 0, pFaint: 0, ball: null };
}

export function updateFx(b, dt) {
  const f = b.fx;
  if (f.eMon !== b.enemy) { f.eMon = b.enemy; f.eHp = b.enemy.hp; f.eIn = 0; f.eFaint = 0; f.eHit = 0; }
  else { if (b.enemy.hp < f.eHp) f.eHit = 0.6; f.eHp = b.enemy.hp; }
  if (f.pMon !== b.active) { f.pMon = b.active; f.pHp = b.active.hp; f.pIn = -0.25; f.pFaint = 0; f.pHit = 0; }
  else { if (b.active.hp < f.pHp) f.pHit = 0.6; f.pHp = b.active.hp; }
  f.eIn += dt; f.pIn += dt;
  f.eHit = Math.max(0, f.eHit - dt); f.pHit = Math.max(0, f.pHit - dt);
  f.eFaint = b.enemy.hp <= 0 ? Math.min(1, f.eFaint + dt / 0.7) : 0;
  f.pFaint = b.active.hp <= 0 ? Math.min(1, f.pFaint + dt / 0.7) : 0;
  if (f.ball !== null) f.ball += dt;
}

/** Ein Monster mit Auftritt, Treffer-Wackeln, Blinken und Besiegt-Abtauchen zeichnen. */
function monsterFx(ctx, look, x, baseY, size, T, o) {
  const { backView, time, hit, faint, inT, from, scale = 1 } = o;
  if (faint >= 1 || inT < 0) return;
  let dx = 0;
  let s = size * scale;
  if (inT < 0.9) {                                           // Auftritt: Gegner gleitet herein, dein Monster springt heraus
    if (from) dx = from * (1 - ease(inT / 0.8));
    else s *= Math.max(0.05, back(inT / 0.5));
  }
  if (hit > 0) dx += Math.sin(hit * 70) * T * 0.22 * (hit / 0.6);
  const sink = faint * s * 0.22;
  ctx.save();
  ctx.globalAlpha = (1 - faint) * (hit > 0 && Math.floor(hit * 22) % 2 === 0 ? 0.35 : 1);
  drawMonster(ctx, look, x + dx - s / 2, baseY - s * 0.86 + sink, s, { back: backView, t: time });
  ctx.restore();
}

function ball(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#e8e8f0';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9473f';
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- Anzeigen ----------

/** Namen so schreiben, dass er neben die Level-Plakette passt (Schrift schrumpft bei langen Namen). */
function fitName(ctx, name, x, y, maxW, size, extra) {
  ctx.font = `bold ${size}px ${FONT}`;
  const w = ctx.measureText(name).width;
  text(ctx, name, x, y + (w > maxW ? size * 0.12 : 0), { size: w > maxW ? size * maxW / w : size, color: '#fff', shadow: 'rgba(0,0,0,0.5)', ...extra });
}

function typePills(ctx, mon, x, y, size) {
  const t = TYPES[typeOf(mon)];
  pill(ctx, x, y, t.name, { size, bg: t.color });
}

function hudEnemy(ctx, b, T, x, y, w, h) {
  const m = b.enemy;
  plate(ctx, x, y, w, h, { r: T * 0.3, stripe: TYPES[typeOf(m)].color });
  const pad = T * 0.5;
  fitName(ctx, nameOf(m), x + pad, y + T * 0.2, w - pad - T * 2.5, T * 0.62);
  pill(ctx, x + w - T * 0.3, y + T * 0.22, `Lv ${m.level}`, { size: T * 0.38, bg: 'rgba(255,255,255,0.18)', align: 'right' });
  text(ctx, 'KP', x + pad, y + h - T * 0.72, { size: T * 0.36, color: '#9fb0e0' });
  hpBar(ctx, x + pad + T * 0.75, y + h - T * 0.72, w - pad * 2 - T * 0.55, T * 0.34, b.barE / maxHp(m));
  statusPill(ctx, m, x + pad * 0.6, y + h + T * 0.12, T * 0.34);
  if (b.trainer) {                                           // lange Namen: Schrift verkleinern, damit die Plakette im Bild bleibt
    const label = `Trainer ${b.trainer.name}`;
    let ps = T * 0.34;
    ctx.font = `bold ${ps}px ${FONT}`;
    const maxW = x + w - T * 0.3 - T * 0.2;
    while (ps > T * 0.2 && ctx.measureText(label).width + ps * 1.1 > maxW) { ps -= 1; ctx.font = `bold ${ps}px ${FONT}`; }
    pill(ctx, x + w - T * 0.3, y + h + T * 0.12, label, { size: ps, bg: '#6a4ab8', align: 'right' });
  }
}

function hudPlayer(ctx, b, T, x, y, w, h) {
  const m = b.active;
  plate(ctx, x, y, w, h, { r: T * 0.3, stripe: TYPES[typeOf(m)].color });
  const pad = T * 0.5;
  fitName(ctx, nameOf(m), x + pad, y + T * 0.18, w - pad - T * 2.5, T * 0.62);
  pill(ctx, x + w - T * 0.3, y + T * 0.2, `Lv ${m.level}`, { size: T * 0.38, bg: 'rgba(255,255,255,0.18)', align: 'right' });
  const max = maxHp(m);
  text(ctx, 'KP', x + pad, y + T * 1.1, { size: T * 0.36, color: '#9fb0e0' });
  hpBar(ctx, x + pad + T * 0.75, y + T * 1.1, w - pad * 2 - T * 0.55, T * 0.36, b.barP / max);
  text(ctx, `${Math.ceil(b.barP)} / ${max}`, x + w - T * 0.3, y + T * 1.52, { size: T * 0.42, color: '#fff', align: 'right' });
  text(ctx, 'EP', x + pad, y + h - T * 0.7, { size: T * 0.34, color: '#9fc8ff' });
  thinBar(ctx, x + pad + T * 0.75, y + h - T * 0.64, w - pad * 2 - T * 0.55, T * 0.2, xpProgress(m), '#5aa8ff');
  statusPill(ctx, m, x + pad * 0.6, y - T * 0.62, T * 0.34);   // über der Tafel (darunter liegt die Textbox)
}

/** Kleines Schild mit dem Zustand (GIFT, BRAND, LÄHM, SCHLAF); ohne Zustand wird nichts gezeichnet. */
function statusPill(ctx, m, x, y, size, align = 'left') {
  if (!m.status) return;
  pill(ctx, x, y, STATUS[m.status].short, { size, bg: STATUS[m.status].color, align });
}

// ---------- Menü-Symbole ----------

function icon(ctx, kind, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = r * 0.22;
  if (kind === 'sword') {
    ctx.lineWidth = r * 0.3;                                  // Schwert: Klinge nach rechts oben, Parierstange, Griff
    ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.2); ctx.lineTo(r * 0.8, -r * 0.8); ctx.stroke();
    ctx.lineWidth = r * 0.22;
    ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.05); ctx.lineTo(r * 0.05, r * 0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.3); ctx.lineTo(-r * 0.75, r * 0.75); ctx.stroke();
  } else if (kind === 'bag') {
    rr(ctx, -r * 0.7, -r * 0.3, r * 1.4, r * 1.05, r * 0.3); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -r * 0.3, r * 0.4, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = r * 0.12;
    ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.12); ctx.lineTo(r * 0.7, r * 0.12); ctx.stroke();
  } else if (kind === 'ball') {
    ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.75, 0); ctx.lineTo(r * 0.75, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2); ctx.fill();
  } else {                                                   // Flucht: zwei Pfeile nach rechts
    for (const o of [-0.5, 0.2]) {
      ctx.beginPath(); ctx.moveTo(o * r, -r * 0.6); ctx.lineTo((o + 0.6) * r, 0); ctx.lineTo(o * r, r * 0.6); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- Unteres Feld ----------

function drawText(ctx, b, x, y, w, h, T) {
  const size = Math.round(T * 0.54);
  const pad = Math.round(T * 0.55);
  ctx.font = `bold ${size}px ${FONT}`;
  const lines = wrap(ctx, b.text, w - pad * 2);
  let left = Math.floor(b.shown);
  lines.forEach((line, i) => {
    if (left <= 0) return;
    text(ctx, line.slice(0, left), x + pad, y + pad * 0.9 + i * size * 1.45, { size, color: C.ink });
    left -= line.length + 1;
  });
  if (b.shown >= b.text.length && Math.floor(b.time * 2.4) % 2 === 0) {
    ctx.fillStyle = C.red;
    const s = T * 0.28;
    ctx.beginPath();
    ctx.moveTo(x + w - pad - s, y + h - pad - s * 0.9);
    ctx.lineTo(x + w - pad, y + h - pad - s * 0.9);
    ctx.lineTo(x + w - pad - s / 2, y + h - pad + s * 0.1);
    ctx.fill();
  }
}

function drawMenu(ctx, b, x, y, w, h, T) {
  const pad = Math.round(T * 0.4);
  const qW = w * 0.3;
  const size = Math.round(T * 0.46);
  ctx.font = `bold ${size}px ${FONT}`;
  wrap(ctx, `Was soll ${nameOf(b.active)} tun?`, qW - pad * 0.5).forEach((line, i) =>
    text(ctx, line, x + pad, y + pad + i * size * 1.4, { size, color: C.ink }));
  const gx = x + qW + pad * 0.3;
  const gap = T * 0.22;
  const cw = (w - qW - pad * 1.3 - gap) / 2;
  const ch = (h - pad * 1.6 - gap) / 2;
  (b.safari ? MENU_SAFARI : MENU).forEach((m, i) => {
    const bx = gx + (cw + gap) * (i % 2);
    const by = y + pad * 0.8 + (ch + gap) * Math.floor(i / 2);
    const sel = b.phase === 'menu' && i === b.menuIndex;
    ctx.save();
    if (sel) { ctx.shadowColor = 'rgba(240,184,60,0.9)'; ctx.shadowBlur = T * 0.45; }
    rr(ctx, bx, by, cw, ch, ch * 0.28);
    const g = ctx.createLinearGradient(0, by, 0, by + ch);
    g.addColorStop(0, sel ? '#fff2c4' : '#fffdf6');
    g.addColorStop(1, sel ? '#f4d27a' : '#ece3c8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    rr(ctx, bx, by, cw, ch, ch * 0.28);
    ctx.strokeStyle = sel ? C.goldDark : '#b8ac88';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = m.color;                                  // runder Symbol-Knopf
    ctx.beginPath(); ctx.arc(bx + ch * 0.55, by + ch / 2, ch * 0.34, 0, Math.PI * 2); ctx.fill();
    icon(ctx, m.icon, bx + ch * 0.55, by + ch / 2, ch * 0.3, '#fff');
    text(ctx, m.label, bx + ch * 1.05, by + ch / 2 - size * 0.56, { size, color: C.ink });
  });
  if (b.hintTime > 0 && b.phase === 'menu') text(ctx, b.hint, x + pad, y + h - pad - size * 0.9, { size: size * 0.75, color: C.red });
}

function drawMoves(ctx, b, x, y, w, h, T) {
  const moves = movesOf(b.active);
  const pad = Math.round(T * 0.35);
  const gap = T * 0.2;
  const cw = (w - pad * 2 - gap) / 2;
  const ch = (h - pad * 2 - gap) / 2;
  const size = Math.round(T * 0.44);
  moves.forEach((mv, i) => {
    const bx = x + pad + (cw + gap) * (i % 2);
    const by = y + pad + (ch + gap) * Math.floor(i / 2);
    const sel = i === b.moveIndex;
    const empty = b.active.pp[i] <= 0;
    const t = TYPES[mv.type];
    ctx.save();
    if (sel) { ctx.shadowColor = 'rgba(240,184,60,0.95)'; ctx.shadowBlur = T * 0.4; }
    rr(ctx, bx, by, cw, ch, ch * 0.2);
    const g = ctx.createLinearGradient(0, by, 0, by + ch);
    g.addColorStop(0, empty ? '#d4d0c4' : sel ? '#fff2c4' : '#fffdf6');
    g.addColorStop(1, empty ? '#b8b4a8' : sel ? '#f4d27a' : '#ece3c8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, bx, by, cw, ch, ch * 0.2);
    ctx.clip();
    ctx.fillStyle = t.color;                                  // Typ-Streifen links
    ctx.fillRect(bx, by, Math.max(5, ch * 0.12), ch);
    ctx.restore();
    rr(ctx, bx, by, cw, ch, ch * 0.2);
    ctx.strokeStyle = sel ? C.goldDark : '#b8ac88';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    const tx = bx + ch * 0.28;
    const f = mv.effect ? 1 : typeFactor(mv.type, typeOf(b.enemy));
    const badge = mv.effect ? ['Status', '#6a7ab8'] : f > 1 ? ['stark', C.green] : f < 1 ? ['schwach', '#9a8a8a'] : null;   // Wirkung auf den Gegner
    const bSize = size * 0.55;
    let badgeW = 0;
    if (badge) {
      ctx.font = `bold ${bSize}px ${FONT}`;
      badgeW = ctx.measureText(badge[0]).width + bSize * 1.1 + T * 0.1;
    }
    let nameSize = size;                                      // lange Namen schrumpfen, damit sie nicht unter der Plakette liegen
    ctx.font = `bold ${nameSize}px ${FONT}`;
    const room = bx + cw - T * 0.2 - badgeW - tx;
    while (nameSize > size * 0.5 && ctx.measureText(mv.name).width > room) { nameSize -= 1; ctx.font = `bold ${nameSize}px ${FONT}`; }
    text(ctx, mv.name, tx, by + ch * 0.1 + (size - nameSize) * 0.4, { size: nameSize, color: empty ? C.inkSoft : C.ink });
    pill(ctx, tx, by + ch * 0.56, t.name, { size: size * 0.62, bg: t.color });
    if (badge) pill(ctx, bx + cw - T * 0.2, by + ch * 0.1, badge[0], { size: bSize, bg: badge[1], align: 'right' });
    text(ctx, `PP ${b.active.pp[i]}/${mv.pp}`, bx + cw - T * 0.2, by + ch * 0.58, { size: size * 0.7, color: empty ? C.red : C.inkSoft, align: 'right' });
  });
  if (b.hintTime > 0) text(ctx, b.hint, x + w - pad, y + 2, { size: size * 0.7, color: C.red, align: 'right' });
}

// ---------- Alles zusammen ----------

/** Level-Aufstieg: Fenster rechts über dem Text. Seite 0 = Zuwachs (+3), Seite 1 = neue Werte. */
function drawStatsUp(ctx, b, W, unten, T) {
  const { vorher, nachher } = b.statsUp;
  const size = Math.round(T * 0.46);
  const zeile = size * 1.5;
  const w = Math.min(W - T * 0.6, T * 4.6);
  const h = zeile * 4 + T * 0.6;
  const x = W - w - T * 0.3;
  const y = unten - h - T * 0.15;
  panel(ctx, x, y, w, h, { r: Math.round(T * 0.25) });
  STAT_KEYS.forEach((k, i) => {
    const ty = y + T * 0.3 + i * zeile;
    text(ctx, STAT_NAMES[k], x + T * 0.35, ty, { size, color: C.ink });
    const wert = b.statsSeite === 0 ? `+${nachher[k] - vorher[k]}` : String(nachher[k]);
    text(ctx, wert, x + w - T * 0.35, ty, { size, color: b.statsSeite === 0 && nachher[k] > vorher[k] ? C.red : C.ink, align: 'right' });
  });
}

export function renderBattle(b, ctx, W, H, T) {
  T = Math.min(T, W / 11);              // fast quadratische Bildschirme (Tablet): Schrift nach der Breite richten, sonst passt nichts
  const landscape = W >= T * 15;        // breites Kampfbild nur, wenn wirklich Platz nebeneinander ist
  const panelH = Math.round(landscape ? T * 3.4 : T * 4.5);
  const areaH = H - panelH;
  const lay = stageLayout(W, areaH, T);
  const f = b.fx;

  drawScene(ctx, W, areaH, T, b.scene ?? 'wiese', b.time, lay);

  // Gegner und dein Monster
  if (!b.enemyHidden && f.ball === null) {
    monsterFx(ctx, lookOf(b.enemy), lay.ex, lay.ey, lay.es, T, { time: b.time, hit: f.eHit, faint: f.eFaint, inT: f.eIn, from: W * 0.6 });
  }
  if (f.ball !== null) {                                       // Fangstein: fliegt, saugt das Monster ein, wackelt
    const t = f.ball;
    const sx = lay.px + lay.ps * 0.2;
    const sy = lay.py - lay.ps * 0.6;
    const ex = lay.ex;
    const ey = lay.ey - lay.es * 0.4;
    if (t < 0.55) {
      const k = ease(t / 0.55);
      ball(ctx, sx + (ex - sx) * k, sy + (ey - sy) * k - Math.sin(k * Math.PI) * T * 3, T * 0.5, t * 14);
      monsterFx(ctx, lookOf(b.enemy), lay.ex, lay.ey, lay.es, T, { time: b.time, hit: 0, faint: 0, inT: 5 });
    } else if (t < 0.95) {
      const k = (t - 0.55) / 0.4;
      monsterFx(ctx, lookOf(b.enemy), lay.ex, lay.ey, lay.es, T, { time: b.time, hit: 0, faint: 0, inT: 5, scale: 1 - ease(k) });
      ball(ctx, ex, ey + (lay.ey - ey) * ease(k), T * 0.5, 0);
    } else {
      const wob = Math.sin((t - 0.95) * 9) * 0.35 * Math.max(0, 1 - (t - 0.95) / 2.2);
      ball(ctx, ex, lay.ey - T * 0.3, T * 0.5, wob);
    }
  }
  monsterFx(ctx, lookOf(b.active), lay.px, lay.py, lay.ps, T, { backView: true, time: b.time + 1, hit: f.pHit, faint: f.pFaint, inT: f.pIn });

  // Anzeigen
  const k = 0.76;                                              // Anzeigen bewusst klein, damit sie keine Monster verdecken
  const hudW = landscape ? Math.min(W * 0.24, T * 7) : Math.min(W * 0.46, T * 6.8);
  const margin = T * 0.3;
  hudEnemy(ctx, b, T * k, margin, margin, hudW, T * k * 1.9);
  const ph = T * k * 2.75;
  hudPlayer(ctx, b, T * k, W - hudW - margin, areaH - ph - margin * 0.5, hudW, ph);

  // Unteres Feld (Hintergrund dunkel auffüllen, damit nichts durchscheint)
  const foot = ctx.createLinearGradient(0, areaH, 0, H);
  foot.addColorStop(0, '#1a1e36');
  foot.addColorStop(1, C.night);
  ctx.fillStyle = foot;
  ctx.fillRect(0, areaH, W, H - areaH);
  const side = landscape ? Math.round(W * 0.22) : Math.round(T * 0.35);
  const px = side;
  const py = H - panelH + Math.round(T * 0.12);
  const pw = W - side * 2;
  const phh = panelH - Math.round(T * 0.35);
  panel(ctx, px, py, pw, phh, { r: Math.round(T * 0.32) });
  if (b.phase === 'text') {
    drawText(ctx, b, px, py, pw, phh, T);
    if (b.statsUp && b.shown >= b.text.length) drawStatsUp(ctx, b, W, py, T);     // Level-Aufstieg: Fenster mit den Werten
  } else if (b.phase === 'moves') drawMoves(ctx, b, px, py, pw, phh, T);
  else if (b.phase === 'forget') {
    const size = Math.round(T * 0.5);
    ctx.font = `bold ${size}px ${FONT}`;
    wrap(ctx, `Welche Attacke soll ${nameOf(b.learner ?? b.active)} vergessen?`, pw - T).forEach((line, i) => text(ctx, line, px + T * 0.5, py + T * 0.5 + i * size * 1.4, { size }));
  } else drawMenu(ctx, b, px, py, pw, phh, T);
}
