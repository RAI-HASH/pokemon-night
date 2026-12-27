// Tiere im Heimatdorf (Huhn, Kuh): kleine Pixelbilder im Stil der Figuren (Rechtecke mit dunklem Umriss).
// Mit kleinen Bewegungen: Hühner picken nach Körnern, Kühe kauen und schlagen mit dem Schwanz.

const OUT = '#1d1a2e';

/**
 * Zeichnet ein Tier auf das Feld (ox, oy). dir: Blickrichtung, step/moving: Laufbild.
 * pose: { pick: Kopf unten (Huhn pickt), kauen: 0/1 (Kuh), zeit: Sekunden für Schwanz und Flattern, flattern: Flügel hoch }
 */
export function zeichneTier(ctx, ox, oy, T, art, dir, step = 0, moving = false, pose = {}) {
  const u = T / 16;
  const links = dir !== 'right';
  const r = (x, y, w, h, c) => {
    const xx = links ? x : 16 - x - w;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + xx * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const hop = moving && step % 2 ? -1 : 0;
  const zeit = pose.zeit ?? 0;
  if (art === 'huhn') {
    const pick = pose.pick && !moving;
    r(5, 14, 7, 2, 'rgba(0,0,0,0.25)');
    r(6, 12, 1, 2, '#e8a020'); r(9, 12, 1, 2, '#e8a020');             // Beine
    if (moving && step % 2) { r(5, 13, 1, 1, '#e8a020'); }
    r(4, 7 + hop, 9, 6, OUT); r(5, 8 + hop, 7, 4, '#f8f4ec');          // Körper
    r(5, 11 + hop, 7, 1, '#e4dccc');                                   // Bauch-Schatten
    r(10, 6 + hop, 3, 4, OUT); r(11, 7 + hop, 2, 3, '#f0e8dc');        // Schwanz
    const ky = pick ? 4 : 0;                                           // beim Picken ist der Kopf unten
    const kx = pick ? -1 : 0;
    r(3 + kx, 4 + hop + ky, 5, 5, OUT); r(4 + kx, 5 + hop + ky, 3, 3, '#f8f4ec');   // Kopf
    r(4 + kx, 3 + hop + ky, 2, 2, '#e0394a');                          // Kamm
    r(4 + kx, 8 + hop + ky, 1, 2, '#e0394a');                          // Kehllappen
    r(2 + kx, 6 + hop + ky, 2, 1, '#f0a020');                          // Schnabel
    r(4 + kx, 6 + hop + ky, 1, 1, OUT);                                // Auge
    if (pose.flattern) { r(6, 5 + hop, 4, 3, OUT); r(7, 5 + hop, 3, 2, '#ffffff'); }   // Flügel hoch
    else r(7, 9 + hop, 3, 2, '#e8e0d0');                               // Flügel
    if (pick) { r(1, 13, 1, 1, '#e8c040'); r(3, 14, 1, 1, '#e8c040'); }   // Körner am Boden
    return;
  }
  // Kuh
  r(2, 14, 13, 2, 'rgba(0,0,0,0.25)');
  const bein = moving && step % 2 ? 1 : 0;
  for (const [x, d] of [[4, bein], [7, 0], [10, bein], [13, 0]]) { r(x - 1, 11, 2, 4 - d, OUT); r(x - 1, 11, 2, 3 - d, '#f4f0e8'); r(x - 1, 14 - d, 2, 1, '#4a3a30'); }
  r(2, 5, 14, 8, OUT); r(3, 6, 12, 6, '#f4f0e8');                     // Körper
  r(3, 11, 12, 1, '#dcd6ca');
  r(6, 6, 3, 3, '#2a2a34'); r(11, 8, 3, 2, '#2a2a34'); r(4, 10, 2, 2, '#2a2a34');   // Flecken
  const schwanz = Math.sin(zeit * 3) > 0.6 ? 1 : 0;                   // Schwanz schlägt ab und zu
  r(14 + schwanz, 6, 1, 5, OUT); r(15 - schwanz, 10, 1, 2, '#2a2a34');
  const kau = pose.kauen && !moving ? Math.floor(zeit * 4) % 2 : 0;
  r(0, 3, 5, 6, OUT); r(1, 4, 3, 4, '#f4f0e8');                        // Kopf
  r(0, 7 + kau, 3, 2, '#f0a8b0');                                      // Schnauze (kaut)
  r(0, 7 + kau, 1, 1, '#c07080');
  r(1, 2, 1, 2, '#e8d8b0'); r(4, 2, 1, 2, '#e8d8b0');                  // Hörner
  r(3, 4, 2, 1, '#2a2a34');                                            // Ohr
  r(2, 5, 1, 1, OUT);                                                  // Auge
  r(7, 12, 3, 1, '#f0a8b0');                                           // Euter
  r(4, 9, 2, 2, '#e8c040'); r(4, 10, 2, 1, '#c89a20');                 // Glocke am Hals
}
