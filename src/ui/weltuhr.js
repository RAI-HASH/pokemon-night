// Weltuhr oben links (unter den Herzen): runde Scheibe mit Himmel, Sonne oder Mond wandern mit, daneben die Uhrzeit.
// Eine Uhr für alle: 20 Minuten sind ein Tag (src/systems/zeit/zeit.js, weltZeit).

const NAMEN = { morgen: 'Morgen', tag: 'Tag', abend: 'Abend', nacht: 'Nacht' };

export function zeichneWeltuhr(ctx, x, y, T, wz) {
  const r = Math.round(T * 0.42);
  const cx = x + r, cy = y + r;
  ctx.save();
  // Himmel: Tag blau, Dämmerung orange-rosa, Nacht tiefblau
  const himmel = wz.phase === 'tag' ? '#5aa8e8' : wz.phase === 'nacht' ? '#141a3a' : wz.phase === 'abend' ? '#e0703a' : '#f09a9a';
  ctx.fillStyle = '#1d1a2e';
  ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = himmel;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  // Sonne am Tag, Mond in der Nacht: ziehen auf einem Bogen über die Scheibe
  const tag = wz.anteil < 0.75;                                    // Morgen bis Abend: Sonne
  const k = tag ? wz.anteil / 0.75 : (wz.anteil - 0.75) / 0.25;
  const w = Math.PI + k * Math.PI;
  const sx = cx + Math.cos(w) * r * 0.62, sy = cy + r * 0.35 + Math.sin(w) * r * 0.75;
  if (!tag) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(cx - r * 0.7 + i * r * 0.33), Math.round(cy - r * 0.5 + ((i * 7) % 5) * r * 0.15), 2, 2);
  }
  ctx.fillStyle = tag ? '#ffe060' : '#f0f0ff';
  ctx.beginPath(); ctx.arc(sx, sy, r * 0.28, 0, Math.PI * 2); ctx.fill();
  if (!tag) { ctx.fillStyle = himmel; ctx.beginPath(); ctx.arc(sx + r * 0.12, sy - r * 0.06, r * 0.24, 0, Math.PI * 2); ctx.fill(); }   // Mondsichel
  ctx.fillStyle = wz.phase === 'nacht' ? '#0e2a1a' : '#3a8a3a';      // Wiese unten
  ctx.fillRect(cx - r, cy + r * 0.42, r * 2, r);
  ctx.restore();
  // Uhrzeit und Tageszeit
  const text = `${String(wz.stunde).padStart(2, '0')}:${String(wz.minute).padStart(2, '0')}`;
  const size = Math.round(T * 0.4);
  ctx.font = `bold ${size}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const tx = cx + r + Math.round(T * 0.16);
  ctx.fillStyle = '#1d1a2e';
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(text, tx + ox, cy - size * 0.32 + oy);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, tx, cy - size * 0.32);
  ctx.font = `bold ${Math.round(size * 0.72)}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
  const t2 = NAMEN[wz.phase];
  ctx.fillStyle = '#1d1a2e';
  for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.fillText(t2, tx + ox, cy + size * 0.5 + oy);
  ctx.fillStyle = wz.phase === 'nacht' ? '#a8c0ff' : wz.phase === 'tag' ? '#fff4b0' : '#ffb880';
  ctx.fillText(t2, tx, cy + size * 0.5);

}
