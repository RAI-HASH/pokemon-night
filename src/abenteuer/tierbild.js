// Aussehen der neuen Gegner-Familien (Weltbuch 6a): Riesenspinne, Schattenwolf, Ork, Goblin. Eigener Entwurf.
// Gleiche Kunstpixel wie src/abenteuer/gegnerbild.js: 16 × 16 je Feld, rect(x, y, w, h, farbe), fx spiegelt nach links.

const OUT = '#1d1a2e';

/** Riesenspinne: dicker Hinterleib mit roter Sanduhr, acht Beine, die beim Laufen tippeln, rote Augen. */
export function spinne(rect, fx, dir, schritt, laeuft, time) {
  const k = laeuft ? (schritt % 2 ? 0.7 : -0.7) : Math.sin(time * 3) * 0.2;
  const dunkel = '#241a18', mitte = '#4a3428', hell = '#6e5038';
  for (let i = 0; i < 4; i++) {                                          // Beine: vier je Seite, Knie nach oben
    const y = 6 + i * 1.8, w = (i % 2 ? k : -k);
    rect(0, y - 1.5 + w, 4.5, 1.4, OUT); rect(11.5, y - 1.5 - w, 4.5, 1.4, OUT);
    rect(0.4, y - 1.2 + w, 4, 0.8, dunkel); rect(11.6, y - 1.2 - w, 4, 0.8, dunkel);
    rect(0, y - 1.2 + w, 1, 3.4, OUT); rect(15, y - 1.2 - w, 1, 3.4, OUT);
    rect(0.2, y - 1 + w, 0.6, 3, dunkel); rect(15.2, y - 1 - w, 0.6, 3, dunkel);
  }
  const vorn = dir !== 'up';
  const hy = vorn ? 9 : 1, ky = vorn ? 2 : 6;                             // von hinten: Kopf oben, Hinterleib unten
  rect(3.4, ky - 0.6, 9.2, 8.2, OUT); rect(4, ky, 8, 7, mitte); rect(5, ky + 0.6, 3, 2, hell);
  rect(7, ky + 2.2, 2, 1.2, '#c8302a'); rect(7.5, ky + 3.4, 1, 0.8, '#c8302a'); rect(7, ky + 4.2, 2, 1.2, '#c8302a');   // Sanduhr
  rect(4.6, hy - 0.6, 6.8, 5, OUT); rect(5.2, hy, 5.6, 3.8, dunkel);
  if (vorn) {
    const auge = Math.floor(time * 2 + 0.3) % 5 ? '#ff3a2a' : '#ffb0a0';
    rect(fx(6, 1), hy + 0.8, 1, 1, auge); rect(fx(9, 1), hy + 0.8, 1, 1, auge);
    rect(fx(7, 0.7), hy + 1.6, 0.7, 0.7, '#ff7a5a'); rect(fx(8.3, 0.7), hy + 1.6, 0.7, 0.7, '#ff7a5a');
    rect(6.4, hy + 3.6, 0.9, 1.4, '#e8e0d0'); rect(8.7, hy + 3.6, 0.9, 1.4, '#e8e0d0');   // Giftzähne
  }
}

/** Schattenwolf: von der Seite lang und geduckt, von vorn Kopf mit spitzen Ohren und gelben Augen. Alpha: dunkler mit Narbe. */
export function wolf(rect, fx, dir, seite, schritt, laeuft, time, alpha = false) {
  const fell = alpha ? '#3a3a48' : '#5c5c6a', dunkel = alpha ? '#22222e' : '#3c3c4a', hell = alpha ? '#5a5a6c' : '#8c8c9c';
  const auge = alpha ? '#ff5a3a' : '#ffd040';
  const b = laeuft ? (schritt % 2 ? 1 : 0) : 0;
  if (seite) {
    rect(fx(1, 11), 5.4, 11, 6.2, OUT); rect(fx(9.4, 6), 2.4, 6, 5.6, OUT); rect(fx(-0.4, 4), 4.4, 4, 3, OUT);
    rect(fx(0, 3.4), 5, 3.4, 2, dunkel);                                 // Schwanz
    rect(fx(2, 10), 6, 10, 5, fell); rect(fx(3, 8), 9.4, 8, 1.6, hell);  // Rumpf, heller Bauch
    rect(fx(3, 7), 6, 7, 1.2, dunkel);                                   // Rückenfell
    for (const [x, v] of [[2.5, b], [5, 1 - b], [8.5, b], [11, 1 - b]]) { rect(fx(x - 0.3, 1.8), 10.6, 1.8, 4 - v, OUT); rect(fx(x, 1.2), 10.8, 1.2, 3.6 - v, dunkel); }
    rect(fx(10, 5), 3, 5, 4.6, fell); rect(fx(13.6, 2.2), 5, 2.2, 2, hell); rect(fx(15, 1), 5, 1, 1, OUT);   // Kopf, Schnauze, Nase
    rect(fx(10.4, 1.4), 0.8, 1.4, 2.6, OUT); rect(fx(10.7, 0.8), 1.2, 0.8, 2, dunkel);   // Ohr
    rect(fx(12.6, 1), 4, 1, 1, auge);
    if (alpha) rect(fx(11.6, 0.6), 3.2, 0.6, 2.4, '#c86a6a');            // Narbe
    rect(fx(13.2, 2.2), 7, 2.2, 0.5, '#efe6d0');                          // Zähne
  } else {
    const vorn = dir !== 'up';
    rect(3.4, 6.4, 9.2, 6.2, OUT); rect(4, 7, 8, 5, fell); if (vorn) rect(6, 8, 4, 3.6, hell);
    for (const [x, v] of [[4.4, b], [10.4, 1 - b]]) { rect(x - 0.3, 11.6, 1.8, 3.4 - v, OUT); rect(x, 11.8, 1.2, 3 - v, dunkel); }
    rect(4.4, 1.4, 7.2, 6.2, OUT); rect(5, 2, 6, 5, fell);
    rect(4.4, -0.6, 2, 3, OUT); rect(9.6, -0.6, 2, 3, OUT); rect(4.8, -0.2, 1.2, 2.4, dunkel); rect(10, -0.2, 1.2, 2.4, dunkel);   // Ohren
    if (vorn) {
      rect(6.5, 5, 3, 2.4, hell); rect(7.4, 5, 1.2, 0.9, OUT);          // Schnauze, Nase
      rect(6, 3.4, 1, 1, auge); rect(9, 3.4, 1, 1, auge);
      if (alpha) rect(9.6, 2, 0.6, 2.6, '#c86a6a');
    } else rect(5.6, 2.6, 4.8, 1.4, dunkel);
  }
}

/** Ork: breit, grüne Haut, Eisenhelm, Hauer, Lederpanzer mit Gürtel, große Axt. */
export function ork(rect, fx, dir, seite, schritt, laeuft) {
  const haut = '#5e8a3a', hautD = '#3e6a26', leder = '#6a4628', lederD = '#4a2e18', eisen = '#5c5c66', eisenH = '#8a8a98';
  const b = laeuft ? (schritt % 2 ? 1 : 0) : 0;
  const vorn = dir === 'down', hinten = dir === 'up';
  const axt = seite ? fx(12.5, 1) : 13;
  if (hinten) { rect(2, 1.6, 1, 10.6, OUT); rect(2.2, 2, 0.6, 10, '#6a4a24'); }
  rect(4.4, 10.4, 3.2, 4.2 - b, OUT); rect(8.4, 10.4, 3.2, 3.2 + b, OUT);   // Beine
  rect(4.8, 10.8, 2.4, 3.4 - b, lederD); rect(8.8, 10.8, 2.4, 2.4 + b, lederD);
  rect(3, 5.4, 10, 6, OUT); rect(3.6, 6, 8.8, 5, leder); rect(3.6, 9, 8.8, 1, '#2a1a10');   // Rumpf, Gürtel
  if (vorn) { rect(7.2, 9, 1.6, 1, '#c8a040'); rect(5, 6.6, 6, 1, lederD); }
  rect(1.6, 6, 2.2, 4.8, OUT); rect(12.2, 6, 2.2, 4.8, OUT); rect(2, 6.4, 1.6, 4, haut); rect(12.4, 6.4, 1.6, 4, haut);   // Arme
  rect(4.4, 0.6, 7.2, 6.2, OUT); rect(5, 1.4, 6, 5, haut); rect(5, 5.4, 6, 1, hautD);   // Kopf
  rect(4.2, 0.4, 7.6, 2.4, OUT); rect(4.6, 0.8, 6.8, 1.8, eisen); rect(5, 0.8, 3, 0.6, eisenH);   // Helm
  if (!hinten) {
    if (vorn) { rect(6, 3.4, 1, 1, '#ff4020'); rect(9, 3.4, 1, 1, '#ff4020'); rect(6, 5.6, 0.8, 1.2, '#efe6d0'); rect(9.2, 5.6, 0.8, 1.2, '#efe6d0'); }
    else { rect(fx(9, 1), 3.4, 1, 1, '#ff4020'); rect(fx(10, 0.8), 5.6, 0.8, 1.2, '#efe6d0'); }
    rect(axt, 1.6, 1, 10.6, OUT); rect(axt + 0.2, 2, 0.6, 10, '#6a4a24');   // Axtstiel
    rect(axt + 0.8, 1.4, 2.6, 4, OUT); rect(axt + 1, 1.8, 2, 3.2, '#c8ccd8'); rect(axt + 2.4, 1.8, 0.6, 3.2, '#8e98a8');
  }
}

/** Goblin: klein, gelbgrün, riesige Ohren, Lumpen, Speer zum Werfen. */
export function goblin(rect, fx, dir, seite, schritt, laeuft, zauber) {
  const haut = '#9aaa44', hautD = '#6a7a2a', lumpen = '#7a5a3a', lumpenD = '#5a3e24';
  const b = laeuft ? (schritt % 2 ? 1 : 0) : 0;
  const vorn = dir === 'down', hinten = dir === 'up';
  const speer = seite ? fx(11.5, 1) : 12.5, hoch = zauber > 0 ? -1.5 * zauber : 0;   // holt zum Wurf aus
  rect(5.2, 11, 2.4, 3.6 - b, OUT); rect(8.4, 11, 2.4, 2.8 + b, OUT); rect(5.6, 11.4, 1.6, 2.8 - b, hautD); rect(8.8, 11.4, 1.6, 2 + b, hautD);
  rect(4.4, 7, 7.2, 4.8, OUT); rect(5, 7.6, 6, 3.8, lumpen); rect(5, 10.6, 6, 0.8, lumpenD);
  rect(4.8, 2.4, 6.4, 5.4, OUT); rect(5.4, 3, 5.2, 4.4, haut);              // Kopf
  rect(1.6, 3, 3.6, 2.2, OUT); rect(10.8, 3, 3.6, 2.2, OUT); rect(2, 3.4, 3, 1.4, haut); rect(11, 3.4, 3, 1.4, haut);   // Ohren
  if (!hinten) {
    if (vorn) { rect(6.4, 4.4, 1, 1, '#ffe040'); rect(8.6, 4.4, 1, 1, '#ffe040'); rect(7, 6.2, 2, 0.6, OUT); }
    else rect(fx(8.6, 1), 4.4, 1, 1, '#ffe040');
    rect(speer, 0 + hoch, 1, 13, OUT); rect(speer + 0.2, 0.4 + hoch, 0.6, 12.2, '#8a6a3a');
    rect(speer - 0.4, -1.4 + hoch, 1.8, 2, OUT); rect(speer - 0.1, -1 + hoch, 1.2, 1.4, '#c8ccd8');
  }
}
