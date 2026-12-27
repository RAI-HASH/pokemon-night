// Tiere im Heimatdorf (Huhn, Kuh): kleine Pixelbilder im Stil der Figuren (Rechtecke mit dunklem Umriss).

const OUT = '#1d1a2e';

/** Zeichnet ein Tier auf das Feld (ox, oy). dir: Blickrichtung, step/moving: Laufbild. */
export function zeichneTier(ctx, ox, oy, T, art, dir, step = 0, moving = false) {
  const u = T / 16;
  const links = dir !== 'right';
  const r = (x, y, w, h, c) => {
    const xx = links ? x : 16 - x - w;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + xx * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const hop = moving && step % 2 ? -1 : 0;
  if (art === 'huhn') {
    r(5, 14, 7, 2, 'rgba(0,0,0,0.25)');
    r(6, 12, 1, 2, '#e8a020'); r(9, 12, 1, 2, '#e8a020');             // Beine
    r(4, 7 + hop, 9, 6, OUT); r(5, 8 + hop, 7, 4, '#f8f4ec');          // Körper
    r(10, 6 + hop, 3, 4, OUT); r(11, 7 + hop, 2, 3, '#f0e8dc');        // Schwanz
    r(3, 4 + hop, 5, 5, OUT); r(4, 5 + hop, 3, 3, '#f8f4ec');          // Kopf
    r(4, 3 + hop, 2, 2, '#e0394a');                                    // Kamm
    r(2, 6 + hop, 2, 1, '#f0a020');                                    // Schnabel
    r(4, 6 + hop, 1, 1, OUT);                                          // Auge
    r(7, 9 + hop, 3, 2, '#e8e0d0');                                    // Flügel
    return;
  }
  // Kuh
  r(2, 14, 13, 2, 'rgba(0,0,0,0.25)');
  const bein = moving && step % 2 ? 1 : 0;
  for (const [x, d] of [[4, bein], [7, 0], [10, bein], [13, 0]]) { r(x - 1, 11, 2, 4 - d, OUT); r(x - 1, 11, 2, 3 - d, '#f4f0e8'); }
  r(2, 5, 14, 8, OUT); r(3, 6, 12, 6, '#f4f0e8');                     // Körper
  r(6, 6, 3, 3, '#2a2a34'); r(11, 8, 3, 2, '#2a2a34'); r(4, 10, 2, 2, '#2a2a34');   // Flecken
  r(14, 6, 2, 4, '#f4f0e8');                                           // Schwanz
  r(0, 3, 5, 6, OUT); r(1, 4, 3, 4, '#f4f0e8');                        // Kopf
  r(0, 7, 3, 2, '#f0a8b0');                                            // Schnauze
  r(1, 2, 1, 2, '#e8d8b0'); r(4, 2, 1, 2, '#e8d8b0');                  // Hörner
  r(2, 5, 1, 1, OUT);                                                  // Auge
  r(7, 12, 3, 1, '#f0a8b0');                                           // Euter
}
