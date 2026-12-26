// Zeichnet Felder und den Spieler.
// Platzhalter-Grafik aus Rechtecken. Später ersetzen wir das durch echte Pixel-Sprites aus assets/.
//
// Jedes Feld wird auf einem 16x16-Raster gedacht; "u" rechnet das auf die echte Feldgröße um.

const hash = (x, y) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0;

export function drawTile(ctx, name, ox, oy, T, tx, ty, time) {
  const u = T / 16;
  const r = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const h = hash(tx, ty);

  const grass = () => {
    r(0, 0, 16, 16, '#68b848');
    if (h % 3 === 0) r(3 + ((h >> 4) % 9), 3 + ((h >> 8) % 9), 2, 1, '#4f9a38');
    if (h % 5 === 0) r(2 + ((h >> 6) % 10), 9 + ((h >> 10) % 5), 1, 2, '#7fcf5a');
  };

  switch (name) {
    case 'grass':
      grass();
      break;
    case 'path':
      r(0, 0, 16, 16, '#d8c08a');
      if (h % 2 === 0) r(2 + ((h >> 3) % 10), 2 + ((h >> 7) % 10), 2, 1, '#c4a870');
      if (h % 3 === 0) r(8 + ((h >> 5) % 6), 10, 1, 1, '#b89a60');
      break;
    case 'tree':
      grass();
      r(6, 10, 4, 6, '#6b4423');
      r(2, 3, 12, 7, '#2f7d32');
      r(4, 1, 8, 10, '#2f7d32');
      r(5, 2, 4, 3, '#46a046');
      break;
    case 'water': {
      r(0, 0, 16, 16, '#3a7bd5');
      const wave = Math.floor(time * 2 + tx + ty) % 2;      // Wellen bewegen sich
      r(2 + wave * 4, 4, 5, 1, '#8ec0f5');
      r(8 - wave * 4, 10, 5, 1, '#8ec0f5');
      break;
    }
    case 'flower':
      grass();
      r(4, 5, 2, 2, '#e8506a');
      r(10, 9, 2, 2, '#f2d03c');
      r(5, 11, 2, 2, '#f2d03c');
      break;
    case 'roof':
      r(0, 0, 16, 16, '#b5483a');
      r(0, 4, 16, 1, '#8f3328');
      r(0, 9, 16, 1, '#8f3328');
      r(0, 14, 16, 2, '#8f3328');
      break;
    case 'wall':
      r(0, 0, 16, 16, '#e8dcc0');
      r(0, 15, 16, 1, '#cdbf9c');
      r(5, 5, 6, 5, '#7fb5e0');          // Fenster
      r(5, 7, 6, 1, '#e8dcc0');
      break;
    case 'door':
      r(0, 0, 16, 16, '#e8dcc0');
      r(3, 2, 10, 14, '#7a4a24');
      r(10, 9, 2, 2, '#f2d03c');
      break;
    case 'tallgrass': {
      r(0, 0, 16, 16, '#4f9a38');
      const sway = Math.sin(time * 3 + tx * 1.7 + ty) > 0 ? 1 : 0;    // Gras wiegt sich leicht
      for (const [gx, gy] of [[2, 4], [8, 3], [12, 5], [5, 9], [11, 11], [2, 13]]) {
        r(gx + sway, gy, 1, 5, '#2f7d32');
        r(gx + 1, gy + 1, 1, 4, '#6ac04a');
        r(gx + 2 - sway, gy, 1, 5, '#2f7d32');
      }
      break;
    }
    case 'pedestal': {
      grass();
      r(3, 9, 10, 7, '#8a8a9c');
      r(2, 7, 12, 3, '#c9c9d8');
      // Farbe der Kugel je nach Spalte: Feuer (rot), Wasser (blau), Pflanze (grün)
      const orb = { 14: '#f0803c', 15: '#4a90e2', 16: '#5cc05a' }[tx] ?? '#f2d03c';
      r(5, 2, 6, 6, '#1b1b2e');
      r(6, 3, 4, 4, orb);
      r(6, 3, 1, 1, '#ffffff');
      break;
    }
    case 'sign':
      grass();
      r(7, 8, 2, 8, '#6b4423');
      r(2, 2, 12, 8, '#c89b5a');
      r(4, 4, 8, 1, '#8a6330');
      r(4, 6, 6, 1, '#8a6330');
      break;
    default:
      r(0, 0, 16, 16, '#ff00ff');       // unbekanntes Feld = pink, fällt sofort auf
  }
}

export function drawPlayer(ctx, ox, oy, T, dir, stepCount, moving) {
  const u = T / 16;
  const r = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const odd = moving && stepCount % 2 === 1;
  const bob = moving && !odd ? 0 : 0;   // Platz für spätere Lauf-Animation

  r(4, 13, 8, 2, 'rgba(0,0,0,.25)');                  // Schatten
  // Beine (beim Laufen abwechselnd kürzer)
  r(5, 11, 2, odd ? 2 : 3, '#2b3a67');
  r(9, 11, 2, moving && !odd ? 2 : 3, '#2b3a67');
  r(4, 6 + bob, 8, 6, '#d94a4a');                      // Oberkörper
  r(5, 1 + bob, 6, 6, '#f2c9a0');                      // Kopf
  r(5, 1 + bob, 6, dir === 'up' ? 4 : 2, '#3a2a1a');   // Haare (von hinten mehr)

  const eye = '#222';
  if (dir === 'down') { r(6, 4, 1, 1, eye); r(9, 4, 1, 1, eye); }
  if (dir === 'left') { r(5, 4, 1, 1, eye); }
  if (dir === 'right') { r(10, 4, 1, 1, eye); }
}
