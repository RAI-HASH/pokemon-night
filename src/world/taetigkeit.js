// Leute bei der Arbeit (Daten: data/story/dorfleben.js TAETIGKEITEN). Eigener Entwurf, kleine Pixel-Werkzeuge über der Figur.
// fegen: Besen schwingt, Staub · holz: Axt hebt und fällt auf den Hackklotz, Späne · angeln: Rute und Pose im Wasser, ab und zu ein Fisch
// fangen: zwei Kinder jagen sich im Kreis · musik: Laute, Noten steigen auf · ausrufer: Glocke schwingt, „!“ über dem Kopf
// person(look, x, y, dir, schritt, laeuft) zeichnet eine Figur (world.js gibt sie mit, damit Volk und Aussehen stimmen).

const RAND = '#1d1a2e';

/** Ein Pixelrechteck in 1/16-Feld-Einheiten relativ zu (ox, oy). */
const pix = (ctx, ox, oy, u) => (x, y, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };

/** Eine Pixel-Linie mit dunklem Rand (Stiele, Angelruten). */
function linie(ctx, bx, by, u, x1, y1, x2, y2, farbe, dicke) {
  ctx.lineCap = 'square';
  for (const [f, d] of [[RAND, dicke + 0.8], [farbe, dicke]]) {
    ctx.strokeStyle = f; ctx.lineWidth = Math.max(1, d * u);
    ctx.beginPath(); ctx.moveTo(bx + x1 * u, by + y1 * u); ctx.lineTo(bx + x2 * u, by + y2 * u); ctx.stroke();
  }
}

export function zeichneTaetigkeit(ctx, bx, by, T, n, time, person) {
  const u = T / 16, art = n.taetigkeit, s = (n.x * 7 + n.y * 13) % 10;   // s: jeder hat seinen eigenen Takt
  const r = pix(ctx, bx, by, u);
  if (art === 'fangen') {                                               // zwei Kinder laufen im Kreis hintereinander her
    const w = time * 2.2 + s;
    const kinder = [0, Math.PI * 0.8].map((v) => {
      const a = w - v, x = Math.cos(a) * 0.75, y = Math.sin(a) * 0.45;
      const vx = -Math.sin(a), vy = Math.cos(a);
      const dir = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : vy > 0 ? 'down' : 'up';
      return { x, y, dir };
    }).sort((a, b) => a.y - b.y);
    for (const k of kinder) person(n.look, bx + k.x * T, by + k.y * T, k.dir, Math.floor(time * 10), true);
    return;
  }
  person(n.look, bx, by, n.dir, 0, false);
  if (art === 'fegen') {
    const schwung = Math.sin(time * 5 + s);
    const hx = 13 + schwung * 4;
    linie(ctx, bx, by, u, 11, 8, hx, 15.5, '#8a5a2a', 0.9);             // Stiel von der Hand zur Bürste
    r(hx - 3.5, 14.6, 7, 3, RAND); r(hx - 3, 15, 6, 1.4, '#d8b070'); r(hx - 3, 16.4, 6, 0.8, '#9a7a40');   // Bürste
    if (Math.abs(schwung) > 0.85) for (let i = 0; i < 3; i++) r(hx + (schwung > 0 ? 3 : -4) + i * 0.8, 14.5 - i, 1, 1, 'rgba(200,190,160,0.7)');   // Staub
  } else if (art === 'holz') {
    const rechts = n.dir === 'right';
    const kx = rechts ? 14 : -6;                                       // Hackklotz neben der Figur
    r(kx, 9.5, 8, 7, RAND); r(kx + 0.6, 11, 6.8, 5, '#7a4a22'); r(kx + 2, 11.5, 0.8, 4.4, '#5a3418'); r(kx + 5, 11.8, 0.8, 4, '#5a3418');   // Stumpf mit Rinde
    r(kx + 0.6, 10, 6.8, 1.8, '#d8aa6a'); r(kx + 2.4, 10.5, 3.2, 0.8, '#a87a44');   // Schnittfläche mit Ring
    const k = ((time * 1.4 + s * 0.1) % 1);                            // 0..1: ausholen, zuschlagen
    const winkel = k < 0.7 ? -1.9 * (k / 0.7) : -1.9 + 1.9 * Math.min(1, (k - 0.7) / 0.12);
    ctx.save(); ctx.translate(bx + (rechts ? 11 : 5) * u, by + 9 * u); ctx.scale(rechts ? 1 : -1, 1); ctx.rotate(-winkel);
    ctx.fillStyle = RAND; ctx.fillRect(-u * 0.2, -u * 0.6, u * 7.4, u * 1.4);
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(0, -u * 0.3, u * 7, u * 0.8);   // Stiel
    ctx.fillStyle = RAND; ctx.fillRect(u * 5, -u * 2.2, u * 2.8, u * 3.2);
    ctx.fillStyle = '#b8c0cc'; ctx.fillRect(u * 5.4, -u * 1.9, u * 2.1, u * 2.6);   // Klinge
    ctx.restore();
    if (k > 0.82 && k < 0.95) for (let i = 0; i < 4; i++) r(kx + 2 + i * 1.3, 10 - (i % 2) * 1.5 - (k - 0.82) * 20, 1, 1, '#e8c890');   // Späne
  } else if (art === 'angeln') {
    const fisch = ((time + s) % 9) > 8.2;                               // ab und zu zappelt einer dran
    const wipp = Math.sin(time * 2 + s) * 0.6 + (fisch ? Math.sin(time * 30) * 0.8 : 0);
    const [gx, gy, sx, sy, px0, py0] = {                              // Griff, Rutenspitze, Pose
      down: [12, 10, 17, 21, 17, 27], up: [12, 9, 16, -4, 16, -9], left: [4, 10, -9, 3, -12, 12], right: [12, 10, 25, 3, 28, 12],
    }[n.dir] ?? [12, 10, 17, 21, 17, 27];
    linie(ctx, bx, by, u, gx, gy, sx, sy, '#a8743a', 0.8);
    const px = px0, py = py0 + wipp;
    ctx.strokeStyle = 'rgba(240,240,240,0.7)'; ctx.lineWidth = Math.max(1, u * 0.4);
    ctx.beginPath(); ctx.moveTo(bx + sx * u, by + sy * u); ctx.lineTo(bx + px * u, by + py * u); ctx.stroke();
    r(px - 1, py - 1, 2, 2, '#e83a3a'); r(px - 1, py, 2, 1, '#ffffff');
    if (fisch) for (let i = 0; i < 3; i++) r(px - 3 + i * 2.5, py - 1.5 - (i % 2), 1, 1, '#e8f6ff');
  } else if (art === 'musik') {
    const zupf = Math.sin(time * 8 + s) > 0 ? 0.5 : 0;
    r(3, 9.5, 7, 4, RAND); r(3.5, 10, 6, 3, '#c8843a'); r(5.5, 11, 1.5, 1.2, '#3a2010');   // Lautenkörper
    r(9.5, 8.5 - zupf, 5, 1.4, RAND); r(9.8, 8.8 - zupf, 4.5, 0.8, '#8a5a2a');              // Hals
    for (let i = 0; i < 2; i++) {                                       // Noten steigen auf
      const k = ((time * 0.6 + s * 0.1 + i * 0.5) % 1);
      ctx.globalAlpha = 1 - k;
      const nx = 10 + Math.sin(k * 6 + i) * 3 + i * 3, ny = 2 - k * 14;
      r(nx, ny, 1.6, 1.4, '#ffe080'); r(nx + 1.2, ny - 3, 0.6, 3.2, '#ffe080');
      ctx.globalAlpha = 1;
    }
  } else if (art === 'ausrufer') {
    const schwung = Math.sin(time * 6 + s);
    ctx.save(); ctx.translate(bx + 12 * u, by + 8 * u); ctx.rotate(schwung * 0.6);
    ctx.fillStyle = RAND; ctx.fillRect(-u * 0.5, -u * 4, u * 1, u * 4);
    ctx.fillStyle = RAND; ctx.fillRect(-u * 2.2, -u * 0.2, u * 4.4, u * 3.4);
    ctx.fillStyle = '#e8c040'; ctx.fillRect(-u * 1.7, 0, u * 3.4, u * 2.8);   // Glocke
    ctx.fillStyle = '#fff0a0'; ctx.fillRect(-u * 1.2, u * 0.3, u * 0.8, u * 2);
    ctx.restore();
    if (Math.sin(time * 1.2 + s) > 0.3) {                               // „!“ über dem Kopf
      r(6.5, -9, 3, 6, RAND); r(7, -8.5, 2, 3.4, '#ffffff'); r(7, -4.4, 2, 1.2, '#ffffff');
    }
  }
}
