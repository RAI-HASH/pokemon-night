// Gemeinsame Fenster-Bausteine: Rahmen und eine scrollbare Auswahlliste.
// Wird vom Beutel im Kampf, vom Laden und vom Pause-Menü benutzt. Das Aussehen kommt aus ui/theme.js.

import { panel, C, text, cursor, selectBar, heading } from './theme.js';

export function drawFrame(ctx, x, y, w, h, T) {
  panel(ctx, x, y, w, h, { r: Math.max(8, Math.round(T * 0.3)) });
}

/**
 * Zeichnet eine Liste in der Bildschirmmitte.
 * @param opts.title   Überschrift
 * @param opts.rows    [{ label, right?, disabled? }]
 * @param opts.index   markierte Zeile
 * @param opts.footer  Hinweistext unten (optional)
 */
export function drawListBox(ctx, W, H, T, { title, rows, index, footer }) {
  const font = Math.round(T * 0.5);
  const rowH = Math.round(font * 1.7);
  const pad = Math.round(T * 0.4);
  const w = Math.min(W - T * 0.6, T * 9.5);
  const headH = Math.round(font * 1.9);
  const fs = Math.round(font * 0.78);                 // Hinweis unten: bricht in bis zu 2 Zeilen um
  let zeilen = [];
  if (footer) {
    ctx.font = `bold ${fs}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
    const max = w - pad * 2;
    for (const wort of String(footer).split(' ')) {
      const z = zeilen.length ? `${zeilen[zeilen.length - 1]} ${wort}` : wort;
      if (zeilen.length && ctx.measureText(z).width <= max) zeilen[zeilen.length - 1] = z;
      else zeilen.push(wort);
    }
    if (zeilen.length > 3) zeilen = [...zeilen.slice(0, 2), `${zeilen[2]} …`];   // höchstens 3 Zeilen, nichts läuft aus dem Fenster
  }
  const footH = footer ? Math.round(fs * (zeilen.length * 1.3 + 1.1)) : 0;
  const maxRows = Math.max(2, Math.floor((H - T * 1.2 - headH - footH - pad * 2) / rowH));
  const visible = Math.min(rows.length, maxRows);
  const h = pad * 2 + headH + visible * rowH + footH;
  const x = Math.round((W - w) / 2);
  const y = Math.round((H - h) / 2);

  drawFrame(ctx, x, y, w, h, T);
  heading(ctx, title, x + pad, y + pad * 0.8, w - pad * 2, font);

  const first = Math.min(Math.max(0, index - visible + 1), Math.max(0, rows.length - visible));
  for (let i = 0; i < visible; i++) {
    const row = rows[first + i];
    const ry = y + pad + headH + i * rowH;
    const sel = first + i === index;
    if (sel) {
      selectBar(ctx, x + pad * 0.5, ry - rowH * 0.1, w - pad, rowH * 0.95);
      cursor(ctx, x + pad * 0.8, ry + rowH * 0.37, font * 0.6);
    }
    const color = row.disabled ? '#9a9aae' : C.ink;
    text(ctx, row.label, x + pad + font * 1.2, ry, { size: font, color });
    if (row.right) text(ctx, row.right, x + w - pad * 1.1, ry, { size: font, color: sel ? C.ink : C.inkSoft, align: 'right' });
  }
  if (rows.length > visible) {                       // Hinweis: es gibt mehr Zeilen
    const ah = font * 0.5;
    ctx.fillStyle = C.inkSoft;
    if (first > 0) { ctx.beginPath(); ctx.moveTo(x + w - pad - ah, y + pad * 0.9 + ah); ctx.lineTo(x + w - pad, y + pad * 0.9 + ah); ctx.lineTo(x + w - pad - ah / 2, y + pad * 0.9); ctx.fill(); }
    if (first + visible < rows.length) {
      const by = y + h - footH - pad * 0.6;
      ctx.beginPath(); ctx.moveTo(x + w - pad - ah, by - ah); ctx.lineTo(x + w - pad, by - ah); ctx.lineTo(x + w - pad - ah / 2, by); ctx.fill();
    }
  }
  if (footer) {
    ctx.fillStyle = 'rgba(43,47,74,0.25)';
    ctx.fillRect(x + pad, y + h - footH - pad * 0.1, w - pad * 2, 1.5);
    zeilen.forEach((z, i) => text(ctx, z, x + pad, y + h - footH + fs * 0.55 + i * fs * 1.3 - pad * 0.1, { size: fs, color: C.inkSoft }));
  }
}
