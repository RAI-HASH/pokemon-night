// Gemeinsame Fenster-Bausteine: Rahmen und eine scrollbare Auswahlliste.
// Wird vom Beutel im Kampf, vom Laden und vom Pause-Menü benutzt.

export function drawFrame(ctx, x, y, w, h, T) {
  ctx.fillStyle = '#f8f4e8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2b2b4a';
  ctx.lineWidth = Math.max(2, Math.round(T * 0.12));
  ctx.strokeRect(x, y, w, h);
  ctx.textBaseline = 'top';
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
  const footH = footer ? Math.round(font * 2.2) : 0;
  const maxRows = Math.max(2, Math.floor((H - T * 1.2 - headH - footH - pad * 2) / rowH));
  const visible = Math.min(rows.length, maxRows);
  const h = pad * 2 + headH + visible * rowH + footH;
  const x = Math.round((W - w) / 2);
  const y = Math.round((H - h) / 2);

  drawFrame(ctx, x, y, w, h, T);
  ctx.font = `bold ${font}px "Courier New", monospace`;
  ctx.fillStyle = '#1b1b2e';
  ctx.fillText(title, x + pad, y + pad);

  const first = Math.min(Math.max(0, index - visible + 1), Math.max(0, rows.length - visible));
  for (let i = 0; i < visible; i++) {
    const row = rows[first + i];
    const ry = y + pad + headH + i * rowH;
    if (first + i === index) {
      ctx.fillStyle = '#d94a4a';
      ctx.fillText('▶', x + pad, ry);
    }
    ctx.fillStyle = row.disabled ? '#9a9aae' : '#1b1b2e';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, x + pad + font * 1.2, ry);
    if (row.right) {
      ctx.textAlign = 'right';
      ctx.fillText(row.right, x + w - pad, ry);
      ctx.textAlign = 'left';
    }
  }
  if (rows.length > visible) {                       // Hinweis: es gibt mehr Zeilen
    ctx.fillStyle = '#55556e';
    ctx.fillText(first > 0 ? '▲' : ' ', x + w - pad - font, y + pad);
    ctx.fillText(first + visible < rows.length ? '▼' : ' ', x + w - pad - font, y + h - footH - pad - font * 0.4);
  }
  if (footer) {
    ctx.font = `bold ${Math.round(font * 0.8)}px "Courier New", monospace`;
    ctx.fillStyle = '#55556e';
    ctx.fillText(footer, x + pad, y + h - pad - font * 0.9);
  }
}
