// Tiere im Heimatdorf (Huhn, Kuh, Schaf, Schwein) und Haustiere (Hund, Katze): kleine Pixelbilder im Stil der Figuren (Rechtecke mit dunklem Umriss).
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
  if (art === 'schaf') {
    r(2, 14, 13, 2, 'rgba(0,0,0,0.25)');
    const bein = moving && step % 2 ? 1 : 0;
    for (const [x, d] of [[5, bein], [8, 0], [11, bein], [13, 0]]) { r(x - 1, 11, 2, 4 - d, OUT); r(x - 1, 11, 2, 3 - d, '#3a3440'); }
    r(3, 4 + hop, 13, 9, OUT);                                         // Wollknäuel-Körper
    r(4, 5 + hop, 11, 7, '#f4f0e8'); r(3, 6 + hop, 1, 4, '#f4f0e8'); r(15, 6 + hop, 1, 4, '#f4f0e8');
    for (const [x, y] of [[5, 6], [8, 5], [11, 6], [6, 9], [10, 9], [13, 8]]) r(x, y + hop, 2, 1, '#dcd6ca');
    const kau = pose.kauen && !moving ? Math.floor(zeit * 4) % 2 : 0;
    r(0, 4, 5, 6, OUT); r(1, 5, 3, 4, '#3a3440');                     // dunkles Gesicht
    r(1, 4, 3, 1, '#f4f0e8');                                          // Wollmütze
    r(0, 8 + kau, 2, 1, '#5a5060');
    r(4, 5, 2, 1, '#3a3440');                                          // Ohr
    r(1, 6, 1, 1, '#f4f0e8');                                          // Auge
    return;
  }
  if (art === 'schwein') {
    const wuehl = pose.pick && !moving;                                // wühlt mit der Schnauze im Boden
    r(2, 14, 13, 2, 'rgba(0,0,0,0.25)');
    const bein = moving && step % 2 ? 1 : 0;
    for (const [x, d] of [[5, bein], [8, 0], [11, bein], [13, 0]]) { r(x - 1, 11, 2, 4 - d, OUT); r(x - 1, 11, 2, 3 - d, '#e89aa8'); }
    r(3, 5 + hop, 13, 8, OUT); r(4, 6 + hop, 11, 6, '#f4b4c0'); r(4, 11 + hop, 11, 1, '#e09aa8');   // Körper
    const ringel = Math.sin(zeit * 5) > 0 ? 0 : 1;
    r(15, 6 - ringel, 1, 2, OUT); r(15, 6 - ringel, 1, 1, '#e89aa8');   // Ringelschwanz
    const ky = wuehl ? 3 : 0;
    r(0, 4 + ky, 6, 6, OUT); r(1, 5 + ky, 4, 4, '#f4b4c0');           // Kopf
    r(0, 7 + ky, 2, 2, '#e07a90'); r(0, 8 + ky, 1, 1, '#8a3a50');     // Rüssel
    r(3, 4 + ky, 2, 2, '#e89aa8');                                     // Ohr
    r(2, 6 + ky, 1, 1, OUT);                                           // Auge
    if (wuehl) { r(0, 13, 1, 1, '#7a5232'); r(2, 14, 1, 1, '#7a5232'); }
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


/**
 * Haustier (Hund oder Katze), etwas kleiner als die Figur. farbe: Fellfarbe.
 * pose: { sitzt, wedeln (Schwanz), zeit }
 */
export function zeichneHaustier(ctx, ox, oy, T, art, farbe, dir, step = 0, moving = false, pose = {}) {
  const u = T / 16;
  const links = dir === 'left' || (dir !== 'right' && (pose.seite ?? true));
  const r = (x, y, w, h, c) => {
    const xx = links ? x : 16 - x - w;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + xx * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const zeit = pose.zeit ?? 0;
  const hell = art === 'katze' ? '#f4f0ea' : '#f0dcc0';
  const bein = moving && step % 2 ? 1 : 0;
  const sitzt = pose.sitzt && !moving;
  r(3, 14, 10, 2, 'rgba(0,0,0,0.25)');
  if (sitzt) {
    r(5, 8, 7, 7, OUT); r(6, 9, 5, 5, farbe); r(7, 11, 3, 3, hell);    // sitzender Körper
    r(5, 14, 2, 1, farbe); r(10, 14, 2, 1, farbe);
  } else {
    for (const [x, d] of [[5, bein], [7, 0], [10, bein], [12, 0]]) { r(x - 1, 11, 2, 4 - d, OUT); r(x - 1, 11, 2, 3 - d, farbe); }
    r(4, 8, 10, 5, OUT); r(5, 9, 8, 3, farbe); r(6, 11, 5, 1, hell);    // Körper
  }
  const wedel = pose.wedeln ? (Math.sin(zeit * (art === 'hund' ? 18 : 4)) > 0 ? 1 : -1) : 0;   // Schwanz
  if (art === 'katze') { r(13, 4 + wedel, 2, 7, OUT); r(13, 5 + wedel, 1, 6, farbe); }
  else { r(13, 6 + wedel, 3, 3, OUT); r(13, 7 + wedel, 2, 1, farbe); }
  const ky = sitzt ? 2 : 3;
  r(1, ky, 7, 6, OUT); r(2, ky + 1, 5, 4, farbe);                      // Kopf
  r(1, ky + 3, 3, 2, hell);                                            // Schnauze
  r(1, ky + 3, 1, 1, OUT);                                             // Nase
  r(3, ky + 2, 1, 1, OUT);                                             // Auge
  if (art === 'katze') { r(2, ky - 1, 2, 2, OUT); r(5, ky - 1, 2, 2, OUT); r(2, ky, 1, 1, farbe); r(6, ky, 1, 1, farbe); }   // spitze Ohren
  else { r(5, ky, 3, 4, OUT); r(6, ky + 1, 1, 3, '#5a3a22'); r(1, ky + 5, 2, 1, '#e07a90'); }   // Schlappohr, Zunge
}
