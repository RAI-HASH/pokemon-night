// Bilder für die Tempel der Völker (data/maps/tempel.js). 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichneTempel() auf; welches Volk, steht in fx.tempel (mensch, elben, zwerge, ork, glocke).
//
//   tempelboden   polierte Bodenplatten      tempelwand    Steinwand mit Sockel
//   tempelfenster buntes Glasfenster         kirchenbank   Bank (Nachbarn verbinden sich zu einer langen Bank)
//   tempelsaeule  Säule                      tempelaltar   Altar mit dem Heiligtum des Volks
//   opferschale   Feuerschale mit Flamme

export const TEMPEL_BILDER = new Set(['tempelteppich', 'tempelboden', 'tempelwand', 'tempelfenster', 'kirchenbank', 'tempelsaeule', 'tempelaltar', 'opferschale']);

/** Farben je Volk. */
const STIL = {
  mensch: { boden: ['#c8b898', '#b8a888', '#a89878'], wand: ['#a89c88', '#8a7e6c', '#6a604e'], holz: ['#7a4a2a', '#5a3418', '#a86a3a'],
    saeule: ['#e0d4b8', '#c0b498', '#9a8e74'], glas: ['#c83a3a', '#3a6ac8', '#e8c048', '#3a9a5a'], tuch: '#a02028', flamme: ['#ffd860', '#f8902a'] },
  elben: { boden: ['#dce4e8', '#c8d4dc', '#b0bcc8'], wand: ['#b8c8cc', '#98aab0', '#788a94'], holz: ['#e8e4d8', '#c8c4b4', '#f8f6ee'],
    saeule: ['#f4f8fa', '#d4dce4', '#a8b4c0'], glas: ['#7ad8e8', '#5aa8d8', '#c8f0e0', '#8ae0a8'], tuch: '#3a7a6a', flamme: ['#e8f8ff', '#7ad0f0'] },
  zwerge: { boden: ['#8a8a94', '#7a7a84', '#5a5a64'], wand: ['#6a6a74', '#54545e', '#3a3a44'], holz: ['#6a4a2e', '#4a3220', '#8a6a44'],
    saeule: ['#8a8a96', '#6a6a78', '#4a4a56'], glas: ['#e8a040', '#d0682a', '#f8d070', '#a04a2a'], tuch: '#2a4a7a', flamme: ['#ffe080', '#f87a20'], gold: '#e8c048' },
  ork: { boden: ['#6a5040', '#5a4232', '#4a3426'], wand: ['#5a4030', '#4a3222', '#3a2418'], holz: ['#5a3a22', '#3a2414', '#7a5232'],
    saeule: ['#d8d0b8', '#b0a890', '#8a8068'], glas: ['#a02020', '#6a1a1a', '#d84a2a', '#3a1a10'], tuch: '#7a1a1a', flamme: ['#ffb040', '#d8301a'] },
  glocke: { boden: ['#3a3444', '#2e2a38', '#24202c'], wand: ['#2a2632', '#201c28', '#16121c'], holz: ['#2a2028', '#1a1418', '#3a2e38'],
    saeule: ['#4a4454', '#3a3444', '#2a2432'], glas: ['#8a3ac8', '#5a1a8a', '#c87af0', '#3a1a5a'], tuch: '#4a1a5a', flamme: ['#e0a0ff', '#8a3ad0'] },
};

/** Malt ein Tempelfeld. k: Zeichen-Helfer aus draw.js. */
export function zeichneTempel(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT } = k;
  const volk = STIL[fx.tempel] ? fx.tempel : 'mensch';
  const S = STIL[volk];
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const leuchten = (x, y, radius, farbe, staerke) => {
    ctx.fillStyle = `rgba(${farbe},${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const boden = () => {
    const [a, b, c] = S.boden;
    r(0, 0, 16, 16, (tx + ty) % 2 ? a : b);                          // Schachbrett aus großen Platten
    r(0, 15, 16, 1, c); r(15, 0, 1, 16, c);
    if (volk === 'elben' && (tx + ty) % 3 === 0) { r(7, 7, 2, 2, '#ffffff'); r(6, 8, 4, 0.5, '#e0f0f8'); }   // eingelegter Mondstein
    if (volk === 'zwerge' && (tx * 3 + ty) % 4 === 0) { r(3, 3, 10, 1, S.gold); r(3, 12, 10, 1, S.gold); }  // Goldfugen
    if (volk === 'ork' && (tx * 5 + ty * 3) % 7 === 0) { r(4, 9, 5, 1, '#d8d0b8'); r(5, 10, 1, 2, '#d8d0b8'); } // Knochen am Boden
    if (volk === 'glocke' && (tx + ty * 2) % 5 === 0) { r(2, 5, 6, 1, '#5a2a7a'); r(7, 5, 1, 5, '#5a2a7a'); }  // Risse
  };
  const wandGrund = () => {
    const [a, b, c] = S.wand;
    r(0, 0, 16, 16, a);
    for (let y = 0; y < 16; y += 4) { r(0, y + 3, 16, 1, b); r(((y / 4 + tx) % 2) * 8 + 3, y, 1, 3, b); }
    if (ty % 2 || nb(0, 1) !== name) { r(0, 12, 16, 4, c); r(0, 12, 16, 1, b); }   // Sockel unten
  };
  const gleich = (dx, dy) => nb(dx, dy) === name;

  switch (name) {
    case 'tempelboden': boden(); break;

    case 'tempelwand': wandGrund(); break;

    case 'tempelteppich': {                                         // Läufer im Mittelgang, mit Saum an beiden Seiten
      boden();
      r(2, 0, 12, 16, S.tuch); r(2, 0, 1, 16, '#e8c048'); r(13, 0, 1, 16, '#e8c048');
      if (ty % 2) { r(6, 7, 4, 2, '#e8c048'); r(7, 6, 2, 4, '#e8c048'); }
      break;
    }

    case 'tempelfenster': {
      wandGrund();
      const [g1, g2, g3, g4] = S.glas;
      r(3, 1, 10, 12, OUT); r(4, 0, 8, 2, OUT);                     // Spitzbogen
      if (volk === 'ork') {                                          // Orks: Fellbanner statt Glas, mit roter Klaue
        r(4, 1, 8, 12, '#8a6a4a'); r(4, 1, 8, 1, '#5a3a22');
        for (const x of [5, 7, 9]) r(x, 4, 1, 6, g1);
        r(4, 12, 2, 2, '#8a6a4a'); r(10, 12, 2, 2, '#8a6a4a');
        break;
      }
      r(4, 2, 8, 10, g2); r(5, 1, 6, 1, g2);
      r(4, 2, 4, 5, g1); r(8, 7, 4, 5, g1);                          // bunte Felder
      r(6, 4, 4, 4, g3); r(7, 3, 2, 6, g3); r(5, 5, 6, 2, g3);       // Rose / Stern in der Mitte
      r(7, 5, 2, 2, g4);
      r(4, 7, 8, 0.5, OUT); r(8, 2, 0.5, 10, OUT);                   // Bleiruten
      const glanz = 0.18 + Math.sin(time * 1.5 + tx) * 0.06;
      r(4, 2, 2, 3, `rgba(255,255,255,${glanz.toFixed(2)})`);
      leuchten(8, 14, 7, volk === 'elben' ? '150,230,255' : volk === 'glocke' ? '170,90,240' : '255,210,140', nacht ? 0.08 : 0.16);
      break;
    }

    case 'kirchenbank': {
      boden();
      const [h, d, kante] = S.holz;
      const l = !gleich(-1, 0), re = !gleich(1, 0);
      const x0 = l ? 1 : 0, w = 16 - (l ? 1 : 0) - (re ? 1 : 0);
      r(x0, 3, w, 5, OUT); r(x0, 4, w, 3, d); r(x0, 4, w, 1, kante);  // Lehne
      r(x0, 9, w, 4, OUT); r(x0, 9, w, 3, h); r(x0, 9, w, 1, kante);  // Sitz
      r(x0, 13, w, 2, 'rgba(30,20,10,0.25)');
      if (l) { r(1, 2, 2, 13, OUT); r(1, 3, 1, 11, d); }               // Wangen an den Enden
      if (re) { r(13, 2, 2, 13, OUT); r(14, 3, 1, 11, d); }
      if (volk === 'elben' && l) { r(1, 1, 2, 2, '#a8e0c8'); }        // Blattranke
      if (volk === 'zwerge') { r(x0, 6, w, 1, '#3a3a44'); }           // Eisenband
      if (volk === 'ork') { r(x0 + 2, 9, w - 4, 2, '#8a6a4a'); r(x0 + 3, 9, w - 6, 1, '#a88a64'); }   // Fell auf dem Sitz
      break;
    }

    case 'tempelsaeule': {
      boden();
      const [hell, mitte, dunkel] = S.saeule;
      r(2, 13, 12, 3, OUT); r(3, 13, 10, 2, mitte); r(3, 13, 10, 1, hell);   // Sockel
      r(4, 1, 8, 13, OUT); r(5, 2, 6, 11, mitte); r(5, 2, 2, 11, hell); r(10, 2, 1, 11, dunkel);   // Schaft
      r(8, 2, 0.5, 11, dunkel);                                       // Kannelur
      r(2, 0, 12, 3, OUT); r(3, 0, 10, 2, hell);                      // Kapitell
      if (volk === 'elben') for (let y = 3; y < 13; y += 3) { r(5 + (y % 2) * 3, y, 2, 1, '#8ac8a8'); r(6 + (y % 2), y + 1, 1, 1, '#c8f0d8'); }   // Silberranken
      if (volk === 'zwerge') { r(5, 5, 6, 1, S.gold); r(5, 10, 6, 1, S.gold); r(7, 7, 2, 2, '#7af0ff'); }   // Goldbänder und Rune
      if (volk === 'ork') { r(5, 2, 6, 4, '#e8e0c8'); r(6, 3, 1, 1, OUT); r(9, 3, 1, 1, OUT); r(4, 1, 2, 2, '#e8e0c8'); r(10, 1, 2, 2, '#e8e0c8'); r(5, 7, 6, 1, '#7a1a1a'); }   // Schädel oben, Blutband
      if (volk === 'glocke') { r(7, 5, 1, 6, '#8a3ac8'); }
      if (volk === 'mensch') { r(5, 3, 6, 1, '#c8a848'); }
      break;
    }

    case 'tempelaltar': {
      boden();
      const l = !gleich(-1, 0), re = !gleich(1, 0);
      const [hell, mitte, dunkel] = S.saeule;
      r(l ? 1 : 0, 6, 16 - (l ? 1 : 0) - (re ? 1 : 0), 9, OUT);
      r(l ? 2 : 0, 7, 16 - (l ? 2 : 0) - (re ? 2 : 0), 7, mitte); r(l ? 2 : 0, 7, 16 - (l ? 2 : 0) - (re ? 2 : 0), 1, hell);
      r(l ? 2 : 0, 13, 16 - (l ? 2 : 0) - (re ? 2 : 0), 1, dunkel);
      r(l ? 4 : 0, 7, 16 - (l ? 4 : 0) - (re ? 4 : 0), 5, S.tuch); r(l ? 4 : 0, 11, 16 - (l ? 4 : 0) - (re ? 4 : 0), 1, '#e8c048');   // Altartuch mit Goldsaum
      const inMitte = gleich(-1, 0) && gleich(1, 0);                    // Heiligtum: auf dem mittleren Teil (3 Felder), sonst auf der Fuge (2) oder mittig (1)
      const zwei = !inMitte && (gleich(-1, 0) !== gleich(1, 0));
      if (!inMitte && !(zwei && re) && !(l && re)) break;
      const cx = zwei ? 0 : 8;
      if (volk === 'mensch') {                                        // goldene Sonnenscheibe
        r(cx - 3, 0, 6, 6, OUT); r(cx - 2, 1, 4, 4, '#e8c048'); r(cx - 1, 2, 2, 2, '#fff0a0');
        for (const [dx, dy] of [[-4, 2], [3, 2], [-1, -1]]) r(cx + dx, dy + 1, 1, 1, '#e8c048');
        leuchten(cx, 3, 5, '255,220,120', 0.2);
      } else if (volk === 'elben') {                                  // Schale mit Mondlicht
        r(cx - 3, 3, 6, 3, OUT); r(cx - 2, 3, 4, 2, '#c8d4dc');
        const p = 0.5 + Math.sin(time * 2) * 0.2;
        r(cx - 1, 1, 2, 2, `rgba(220,250,255,${p.toFixed(2)})`); leuchten(cx, 2, 6, '170,230,255', 0.22);
      } else if (volk === 'zwerge') {                                 // Amboss mit Rune
        r(cx - 4, 2, 8, 3, OUT); r(cx - 3, 2, 6, 2, '#5a5a66'); r(cx - 4, 2, 2, 1, '#5a5a66'); r(cx - 1, 4, 2, 2, '#3a3a44');
        r(cx - 1, 2, 2, 1, Math.floor(time * 2) % 2 ? '#7af0ff' : '#4ab0d0');
      } else if (volk === 'ork') {                                    // gehörnter Schädel mit Glut
        r(cx - 3, 1, 6, 5, OUT); r(cx - 2, 1, 4, 4, '#e8e0c8'); r(cx - 2, 2, 1, 1, '#d8301a'); r(cx + 1, 2, 1, 1, '#d8301a');
        r(cx - 5, 0, 2, 2, '#e8e0c8'); r(cx + 3, 0, 2, 2, '#e8e0c8'); leuchten(cx, 3, 5, '255,90,40', 0.18);
      } else {                                                        // kleine schwarze Glocke
        r(cx - 2, 0, 4, 2, OUT); r(cx - 3, 2, 6, 4, OUT); r(cx - 2, 1, 4, 4, '#2a2a32'); r(cx - 2, 1, 1, 4, '#4a4a58');
        leuchten(cx, 3, 6, '170,90,240', 0.15);
      }
      break;
    }

    case 'opferschale': {
      boden();
      const [f1, f2] = S.flamme;
      r(6, 9, 4, 6, OUT); r(7, 10, 2, 5, '#6a6a74'); r(4, 14, 8, 2, OUT);   // Ständer
      r(2, 6, 12, 4, OUT); r(3, 6, 10, 3, volk === 'ork' ? '#e8e0c8' : volk === 'zwerge' ? '#e8c048' : '#a8a0a8');   // Schale
      const fl = Math.floor(time * 7 + tx) % 3;
      r(4, 3 - fl, 8, 4 + fl, f2); r(5, 1 - fl, 6, 5, f1); r(7, 0, 2, 3, '#ffffff');
      leuchten(8, 4, nacht ? 12 : 8, volk === 'elben' ? '160,220,255' : volk === 'glocke' ? '170,90,240' : '255,170,80', nacht ? 0.28 : 0.15);
      break;
    }
  }
}
