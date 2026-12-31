// Außenansicht der Paläste der Völker (data/maps/palast.js): Türme, Zinnenmauer und Tor. 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichnePalast() auf. Welches Volk, steht in fx.palastVolk (src/world/kartenstil.js).
//
//   palastturm   Turm (oben mit Dach, das über das Feld hinausragt)
//   palastmauer  Mauer mit Zinnen, Fenstern und Bannern
//   palasttor    Tor (begehbar: hier geht es hinein)
//
// Ein Palast ist 7 Felder breit und 3 hoch:  Ё Ђ Ђ Ђ Ђ Ђ Ё / Ё Ђ Ђ Ђ Ђ Ђ Ё / Ё Ђ Ђ Ѓ Ђ Ђ Ё

export const PALAST_BILDER = new Set(['palastturm', 'palastmauer', 'palasttor']);
const TEILE = PALAST_BILDER;

export const STIL = {
  mensch: { stein: ['#d2cab8', '#aea694', '#868070', '#5e584c'], dach: ['#4a5a7a', '#6a80a2', '#2e3a54'], spitze: 12, fahne: '#a02028', zier: '#e8c048', licht: '#ffd070' },
  elben: { stein: ['#f6f6f0', '#d8dcd8', '#aeb8b6', '#7e8c8a'], dach: ['#3a8a7a', '#62b8a6', '#245e52'], spitze: 16, fahne: '#3a7a6a', zier: '#dce8f0', licht: '#a8f0ff' },
  zwerge: { stein: ['#9a9aa4', '#7a7a84', '#5a5a64', '#3a3a44'], dach: null, spitze: 0, fahne: '#2a4a7a', zier: '#e8c048', licht: '#ff9a40' },
  ork: { stein: ['#8a6a4a', '#6a4e36', '#4e3826', '#2e2018'], dach: null, spitze: 0, fahne: '#8a1a1a', zier: '#d8d0b8', licht: '#ff7a30' },
};

/** Malt ein Palastfeld. k: Zeichen-Helfer aus draw.js. */
export function zeichnePalast(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT } = k;
  const volk = STIL[fx.palastVolk] ? fx.palastVolk : 'mensch';
  const S = STIL[volk];
  const [hell, mitte, dunkel, fuge] = S.stein;
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const schnee = fx.schneeDecke || fx.snowy;
  const teil = (n) => TEILE.has(n);
  const oben = !teil(nb(0, -1)), unten = !teil(nb(0, 1));
  const ork = volk === 'ork';

  const leuchten = (x, y, radius, staerke) => {
    ctx.fillStyle = `rgba(255,200,120,${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const dreieck = (x1, y1, x2, y2, x3, y3, f) => {
    ctx.fillStyle = f; ctx.beginPath();
    ctx.moveTo(ox + x1 * u, oy + y1 * u); ctx.lineTo(ox + x2 * u, oy + y2 * u); ctx.lineTo(ox + x3 * u, oy + y3 * u); ctx.closePath(); ctx.fill();
  };
  /** Mauerwerk: Steine in Reihen (Orks: senkrechte Holzpfähle). */
  const mauerwerk = (x, y, w, h) => {
    r(x, y, w, h, mitte);
    if (ork) {
      for (let xx = 0; xx < w; xx += 4) { r(x + xx, y, 1, h, fuge); r(x + xx + 1, y, 1, h, hell); if ((tx + xx) % 3 === 0) r(x + xx + 2, y + 5, 1, 2, dunkel); }
      return;
    }
    for (let yy = 0; yy < h; yy += 4) {
      const reihe = Math.floor((ty * 16 + y + yy) / 4);
      r(x, y + yy, w, 1, hell); r(x, y + yy + 3, w, 1, dunkel);
      for (let xx = (reihe % 2) * 4; xx < w; xx += 8) r(x + xx, y + yy, 1, 4, fuge);
    }
    if (volk === 'zwerge' && (ty % 3 === 1)) r(x, y + 8, w, 1, S.zier);            // Goldband mit Runen
  };
  const fenster = (x, y, w, h) => {                                                // Bogenfenster; nachts leuchtet es
    r(x - 0.5, y - 0.5, w + 1, h + 1, OUT);
    r(x, y, w, h, nacht ? S.licht : '#2a2430');
    r(x + 0.5, y - 1, w - 1, 1, OUT);
    if (!nacht) r(x, y, w, 1, '#5a6a8a');
    if (nacht) leuchten(x + w / 2, y + h / 2, w + 2, 0.18);
  };
  const zeichen = (x, y) => {                                                      // Wappen des Volks (6x6)
    if (volk === 'elben') { r(x + 1, y, 3, 1, S.zier); r(x, y + 1, 2, 4, S.zier); r(x + 1, y + 5, 3, 1, S.zier); }
    else if (volk === 'zwerge') { r(x, y, 6, 2, S.zier); r(x + 2, y + 2, 2, 4, '#8a6a44'); }
    else if (ork) { r(x + 1, y, 4, 4, S.zier); r(x + 1, y + 1, 1, 1, '#2a0a0a'); r(x + 4, y + 1, 1, 1, '#2a0a0a'); r(x, y + 4, 1, 2, S.zier); r(x + 5, y + 4, 1, 2, S.zier); }
    else { r(x, y + 2, 6, 3, S.zier); r(x, y, 1, 2, S.zier); r(x + 2.5, y, 1, 2, S.zier); r(x + 5, y, 1, 2, S.zier); }
  };
  const banner = (x, y, lang) => {
    r(x - 1, y, 10, 1, '#3a2a1a');
    r(x, y + 1, 8, lang, OUT); r(x + 0.5, y + 1, 7, lang - 0.5, S.fahne); r(x + 0.5, y + 1, 1, lang - 0.5, 'rgba(255,255,255,0.15)');
    r(x + 0.5, y + lang, 2.5, 1.5, S.fahne); r(x + 5, y + lang, 2.5, 1.5, S.fahne);
    zeichen(x + 1, y + 3);
  };
  const zinnen = (y) => {                                                          // Zinnen (Orks: angespitzte Pfähle)
    if (ork) { for (let x = 0; x < 16; x += 4) { dreieck(x, y + 3, x + 2, y - 2, x + 4, y + 3, OUT); dreieck(x + 0.6, y + 3, x + 2, y - 1, x + 3.4, y + 3, mitte); } return; }
    for (let x = 0; x < 16; x += 8) { r(x, y, 5, 4, OUT); r(x + 0.5, y + 0.5, 4, 3.5, hell); r(x + 0.5, y + 3, 4, 1, dunkel); }
    if (schnee) for (let x = 0; x < 16; x += 8) r(x + 0.5, y, 4, 1.2, '#f4f8ff');
  };

  switch (name) {
    case 'palastmauer': {
      if (oben) {
        r(0, 3, 16, 13, OUT); mauerwerk(0, 4, 16, 12); zinnen(0);
        if (tx % 2 === 0) fenster(6, 8, 4, 6);
        break;
      }
      r(0, 0, 16, 16, OUT); mauerwerk(0, 0, 16, 16);
      if (nb(0, 1) === 'palasttor') {                                              // über dem Tor: Wappen auf einem Schild
        r(4, 3, 8, 10, OUT); r(4.5, 3.5, 7, 8.5, S.fahne); r(6, 12, 4, 2, S.fahne); zeichen(5, 5);
      } else if (!unten) {
        if (tx % 2) banner(4, 0, 12); else fenster(6, 4, 4, 7);
      } else {
        r(0, 13, 16, 3, dunkel); r(0, 13, 16, 1, hell);                            // Sockel
        if (ork && tx % 3 === 0) { r(5, 7, 5, 4, S.zier); r(6, 8, 1, 1, '#2a0a0a'); r(8, 8, 1, 1, '#2a0a0a'); }   // Schädel am Pfahl
        else if (tx % 2) fenster(6, 3, 4, 6);
      }
      if (volk === 'elben' && (tx + ty) % 3 === 0) { r(0, 2, 1, 10, '#5a9a4a'); r(1, 4, 1, 2, '#7ab85a'); r(1, 9, 1, 2, '#7ab85a'); }   // Ranken
      break;
    }

    case 'palasttor': {
      r(0, 0, 16, 16, OUT); mauerwerk(0, 0, 16, 16);
      r(2, 2, 12, 14, OUT); r(3, 3, 10, 13, '#1a1410');                            // Torbogen
      r(4, 1, 8, 2, OUT); r(5, 2, 6, 1.5, '#1a1410');
      r(3.5, 4, 4, 12, ork ? '#4a3020' : '#6a4a2a'); r(8.5, 4, 4, 12, ork ? '#4a3020' : '#6a4a2a');   // Torflügel
      for (const y of [6, 11]) { r(3.5, y, 9, 1, '#3a3430'); }
      r(7, 9, 0.8, 2, S.zier); r(8.2, 9, 0.8, 2, S.zier);                          // Griffe
      if (nacht) { leuchten(1, 6, 4, 0.25); leuchten(15, 6, 4, 0.25); }
      r(0, 5, 2, 3, '#3a2a1a'); r(14, 5, 2, 3, '#3a2a1a');                         // Fackeln neben dem Tor
      const f = Math.sin(time * 9 + tx) > 0;
      r(0, f ? 3 : 3.5, 2, 2, '#f8902a'); r(14, f ? 3.5 : 3, 2, 2, '#f8902a');
      break;
    }

    case 'palastturm': {
      const x0 = 1, w = 14;
      r(x0 - 0.5, 0, w + 1, 16, OUT);
      mauerwerk(x0, 0, w, 16);
      r(x0, 0, 2, 16, 'rgba(255,255,255,0.18)'); r(x0 + w - 2, 0, 2, 16, 'rgba(0,0,0,0.18)');   // rund: Licht links, Schatten rechts
      if (oben) {
        const top = 1;
        if (S.dach) {                                                                // Kegeldach, ragt nach oben hinaus
          const [d, dh, dd] = S.dach;
          dreieck(-0.5, top + 3, 8, top - S.spitze - 1, 16.5, top + 3, OUT);
          dreieck(0.5, top + 2.5, 8, top - S.spitze, 15.5, top + 2.5, d);
          dreieck(0.5, top + 2.5, 8, top - S.spitze, 6, top + 2.5, dh);
          dreieck(11, top + 2.5, 8, top - S.spitze, 15.5, top + 2.5, dd);
          for (let i = 1; i < 4; i++) r(8 - i * 2, top - S.spitze + i * (S.spitze / 4) + 1, i * 4, 0.6, 'rgba(0,0,0,0.15)');   // Schindelreihen
          if (schnee) dreieck(4, top - S.spitze / 2, 8, top - S.spitze, 12, top - S.spitze / 2, '#f4f8ff');
          r(7.5, top - S.spitze - 6, 1, 6, '#3a2a1a');                               // Fahnenstange mit Wimpel
          const weh = Math.sin(time * 3 + tx) * 0.8;
          r(8.5, top - S.spitze - 6, 4, 2, S.fahne); r(12.5, top - S.spitze - 5.5 + weh, 2, 1.4, S.fahne);
          if (volk === 'elben') { r(7.5, top - S.spitze - 8, 1, 2, '#e8f8ff'); if (nacht) leuchten(8, top - S.spitze - 7, 3, 0.3); }   // Mondkristall
        } else {
          zinnen(top - 3);                                                           // flacher Turm: Zinnen, Feuer oder Hörner
          if (ork) { dreieck(1, -3, -2, -9, 3, -4, S.zier); dreieck(15, -3, 18, -9, 13, -4, S.zier); }
          else { r(6, -4, 4, 3, '#3a3430'); r(6.5, -6, 3, 2, Math.sin(time * 8 + tx) > 0 ? '#ffb040' : '#f8902a'); if (nacht) leuchten(8, -5, 5, 0.3); }
          r(x0 - 0.5, top, w + 1, 1, OUT);
        }
        fenster(6.5, 7, 3, 5);
      } else if (!unten) {
        fenster(6.5, 4, 3, 6);
        if (volk === 'zwerge') r(x0, 12, w, 1.5, S.zier);
      } else {
        r(x0 - 1, 11, w + 2, 5, OUT); r(x0 - 0.5, 11.5, w + 1, 4.5, dunkel); r(x0 - 0.5, 11.5, w + 1, 1, hell);   // breiter Turmsockel
        fenster(6.5, 4, 3, 5);
      }
      break;
    }
  }
}
