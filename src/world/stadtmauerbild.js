// Bilder der Stadtmauern (data/maps/stadtmauer.js). 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichneStadtmauer() auf. Der Stil steht in fx.mauer (mensch, elben, zwerge, ork, holz, ruine).
//
//   mauerNord  Nordmauer: man sieht die Front (Zinnen, Steine, Fahnen, Fackeln)
//   mauerSued  Südmauer: Wehrgang von oben, Zinnen nach außen (unten)
//   mauerWest / mauerOst   Seitenmauern: Wehrgang von oben, Zinnen nach außen
//   mauerTurm  Turm (an der Nordmauer mit Dach, das über die Mauer hinausragt, sonst von oben)
//   torNord / torSued / torSeite   Tor mit hochgezogenem Fallgitter (begehbar)

import { STIL as PALAST_STIL } from './palastbild.js';

export const MAUER_BILDER = new Set(['mauerNord', 'mauerSued', 'mauerWest', 'mauerOst', 'mauerTurm', 'torNord', 'torSued', 'torSeite']);

const STIL = {
  ...PALAST_STIL,
  holz: { stein: ['#8a7050', '#6a5438', '#4e3c28', '#2e2418'], dach: ['#5a4a2a', '#7a6a3a', '#3a2e1a'], spitze: 8, fahne: '#4a6a3a', zier: '#a8a070', licht: '#ffc060' },
  ruine: { stein: ['#6a6474', '#54505e', '#3e3a48', '#2a2632'], dach: null, spitze: 0, fahne: '#4a1a5a', zier: '#8a7a9a', licht: '#c87af0' },
};

/** Malt ein Mauerfeld. k: Zeichen-Helfer aus draw.js. */
export function zeichneStadtmauer(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT } = k;
  const stil = STIL[fx.mauer] ? fx.mauer : 'mensch';
  const S = STIL[stil];
  const [hell, mitte, dunkel, fuge] = S.stein;
  const holzig = stil === 'ork' || stil === 'holz';
  const ruine = stil === 'ruine';
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const schnee = fx.schneeDecke || fx.snowy;
  const zufall = (n) => ((tx * 73 + ty * 151 + n * 37) % 97) / 97;
  const weg = holzig ? '#7a6448' : ruine ? '#4a4654' : '#b8ae9a';

  const leuchten = (x, y, radius, staerke) => {
    ctx.fillStyle = `rgba(255,200,120,${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const dreieck = (x1, y1, x2, y2, x3, y3, f) => {
    ctx.fillStyle = f; ctx.beginPath();
    ctx.moveTo(ox + x1 * u, oy + y1 * u); ctx.lineTo(ox + x2 * u, oy + y2 * u); ctx.lineTo(ox + x3 * u, oy + y3 * u); ctx.closePath(); ctx.fill();
  };
  const mauerwerk = (x, y, w, h) => {
    r(x, y, w, h, mitte);
    if (holzig) {                                                    // Pfähle
      for (let xx = 0; xx < w; xx += 4) { r(x + xx, y, 1, h, fuge); r(x + xx + 1, y, 1, h, hell); if (zufall(xx) > 0.6) r(x + xx + 2, y + h / 2, 1, 2, dunkel); }
      return;
    }
    for (let yy = 0; yy < h; yy += 4) {
      const reihe = Math.floor((ty * 16 + y + yy) / 4);
      r(x, y + yy, w, 1, hell); r(x, y + yy + 3, w, 1, dunkel);
      for (let xx = (reihe % 2) * 4; xx < w; xx += 8) r(x + xx, y + yy, 1, 4, fuge);
    }
    if (stil === 'zwerge' && ty % 4 === 1) r(x, y + 6, w, 1, S.zier);
    if (ruine) {                                                     // Risse und Moos
      if (zufall(1) > 0.5) { r(x + 3, y + 2, 1, 4, fuge); r(x + 4, y + 5, 1, 3, fuge); r(x + 5, y + 7, 2, 1, fuge); }
      if (zufall(2) > 0.6) { r(x + 9, y + h - 4, 4, 2, '#4a6a3a'); r(x + 10, y + h - 5, 2, 1, '#5a7a4a'); }
    }
  };
  /** Zinnen an einer Kante. seite: 'oben' | 'unten' | 'links' | 'rechts'. */
  const zinnen = (seite) => {
    for (let i = 0; i < 16; i += 8) {
      if (ruine && zufall(i + 3) > 0.55) continue;                  // abgebrochene Zinne
      const [x, y, w, h] = { oben: [i, 0, 5, 4], unten: [i, 12, 5, 4], links: [0, i, 4, 5], rechts: [12, i, 4, 5] }[seite];
      if (holzig) {
        const spitzen = { oben: () => dreieck(x, y + 4, x + 2.5, y - 2, x + 5, y + 4, mitte), unten: () => dreieck(x, y + 4, x + 2.5, y + 4 - 6, x + 5, y + 4, mitte) };
        if (spitzen[seite]) { spitzen[seite](); r(x + 2, y, 1, 4, hell); }
        else r(x, y, w, h, fuge), r(x + 0.5, y + 0.5, w - 1, h - 1, mitte);
        continue;
      }
      r(x, y, w, h, OUT); r(x + 0.5, y + 0.5, w - 1, h - 1, hell); r(x + 0.5, y + h - 1, w - 1, 0.8, dunkel);
      if (schnee) r(x + 0.5, y + 0.3, w - 1, 1, '#f4f8ff');
    }
  };
  const fackel = (x, y) => {
    r(x, y + 3, 2, 4, '#4a3a2a');
    const f = Math.sin(time * 9 + tx + ty) > 0;
    r(x - 0.5, y + (f ? 0 : 0.5), 3, 3, ruine ? '#a050e0' : '#f8902a'); r(x, y + 1, 2, 2, ruine ? '#e0b0ff' : '#ffd860');
    if (nacht) leuchten(x + 1, y + 1.5, 5, 0.25);
  };
  const fahne = (x, y) => {
    r(x - 1, y, 8, 1, '#3a2a1a');
    r(x, y + 1, 6, 8, OUT); r(x + 0.5, y + 1, 5, 7.5, S.fahne);
    r(x + 0.5, y + 8.5, 2, 1.5, S.fahne); r(x + 3.5, y + 8.5, 2, 1.5, S.fahne);
    r(x + 2, y + 3, 2, 3, S.zier);
    if (ruine) { r(x + 3, y + 5, 2.5, 4, 'rgba(0,0,0,0.6)'); }              // zerrissen
  };
  const wehrgang = () => {                                           // Mauerkrone von oben: Steinplatten (Holz: Bohlen)
    r(0, 0, 16, 16, weg);
    if (holzig) { for (let i = 0; i < 16; i += 4) { r(0, i, 16, 0.7, 'rgba(0,0,0,0.25)'); r(0, i + 1, 16, 0.5, 'rgba(255,255,255,0.1)'); } return; }
    for (let y = 0; y < 16; y += 5) {
      r(0, y, 16, 0.7, 'rgba(0,0,0,0.18)');
      const v = ((ty * 3 + y) % 2) * 3;
      for (let x = v; x < 16; x += 6) r(x, y, 0.7, 5, 'rgba(0,0,0,0.14)');
      r(0, y + 0.7, 16, 0.5, 'rgba(255,255,255,0.12)');
    }
    if (ruine && zufall(5) > 0.5) { r(5, 6, 4, 3, '#4a6a3a'); r(6, 5, 2, 1, '#5a7a4a'); }
  };
  const pflaster = () => {
    r(0, 0, 16, 16, holzig ? '#7a6448' : '#9a9080');
    if (holzig) { for (let i = 0; i < 16; i += 3) r(0, i, 16, 0.6, '#5a4630'); return; }
    for (let y = 0; y < 16; y += 4) for (let x = ((ty * 4 + y / 4) % 2) * 2 - 2; x < 16; x += 4) { r(x + 0.5, y + 0.5, 3, 3, ['#b8ae9c', '#aaa08e', '#c4baa6'][(tx + x + y) % 3]); r(x + 0.5, y + 3, 3, 0.5, '#7e7566'); }
  };
  /** Kegeldach über einem Turm, ragt nach oben aus dem Feld. */
  const dach = (top) => {
    if (!S.dach) {
      if (holzig) { dreieck(1, top + 3, 4, top - 4, 7, top + 3, mitte); dreieck(9, top + 3, 12, top - 4, 15, top + 3, mitte); }
      else zinnen('oben');
      if (!ruine) { r(6, top - 3, 4, 3, '#3a3430'); r(6.5, top - 5, 3, 2, Math.sin(time * 8 + tx) > 0 ? '#ffb040' : '#f8902a'); if (nacht) leuchten(8, top - 4, 5, 0.3); }
      return;
    }
    const [d, dh, dd] = S.dach, sp = S.spitze;
    dreieck(-0.5, top + 3, 8, top - sp - 1, 16.5, top + 3, OUT);
    dreieck(0.5, top + 2.5, 8, top - sp, 15.5, top + 2.5, d);
    dreieck(0.5, top + 2.5, 8, top - sp, 6, top + 2.5, dh);
    dreieck(11, top + 2.5, 8, top - sp, 15.5, top + 2.5, dd);
    if (schnee) dreieck(4, top - sp / 2, 8, top - sp, 12, top - sp / 2, '#f4f8ff');
    r(7.5, top - sp - 6, 1, 6, '#3a2a1a');
    const weh = Math.sin(time * 3 + tx) * 0.8;
    r(8.5, top - sp - 6, 4, 2, S.fahne); r(12.5, top - sp - 5.5 + weh, 2, 1.4, S.fahne);
  };

  switch (name) {
    case 'mauerNord': {
      r(0, 3, 16, 13, OUT); mauerwerk(0, 4, 16, 12); zinnen('oben');
      r(0, 15, 16, 1, 'rgba(0,0,0,0.3)');
      if (tx % 6 === 3) fahne(5, 5); else if (tx % 6 === 0) fackel(7, 7);
      break;
    }
    case 'mauerSued': wehrgang(); r(0, 0, 16, 2, dunkel); r(0, 0, 16, 1, fuge); zinnen('unten'); break;
    case 'mauerWest': wehrgang(); r(14, 0, 2, 16, dunkel); r(15, 0, 1, 16, fuge); zinnen('links'); if (ty % 6 === 3) fackel(8, 4); break;
    case 'mauerOst': wehrgang(); r(0, 0, 2, 16, dunkel); r(0, 0, 1, 16, fuge); zinnen('rechts'); if (ty % 6 === 3) fackel(6, 4); break;

    case 'mauerTurm': {
      // Turm, von vorn gesehen; das Dach ragt in das Feld darüber (die Felder werden von oben nach unten gezeichnet)
      r(0.5, 0, 15, 16, OUT); mauerwerk(1, 0, 14, 16);
      r(1, 0, 2, 16, 'rgba(255,255,255,0.15)'); r(13, 0, 2, 16, 'rgba(0,0,0,0.18)');
      r(0, 13, 16, 3, OUT); r(0.5, 13.5, 15, 2.5, dunkel); r(0.5, 13.5, 15, 0.8, hell);   // Sockel
      r(6.5, 5, 3, 5, OUT); r(7, 5.5, 2, 4, nacht && !ruine ? S.licht : '#2a2430');
      if (nacht && !ruine) leuchten(8, 7.5, 4, 0.18);
      dach(0);
      break;
    }

    case 'torNord': {                                               // Torhaus: Bogen, Fallgitter oben, Gang ins Freie
      pflaster();
      r(0, 0, 16, 16, 'rgba(20,14,10,0.35)');
      r(0, 0, 2, 16, OUT); r(14, 0, 2, 16, OUT);
      if (nb(-1, 0) !== 'torNord') { r(0, 0, 3, 16, mitte); r(0, 0, 3, 1, hell); }
      if (nb(1, 0) !== 'torNord') { r(13, 0, 3, 16, mitte); r(13, 0, 3, 1, hell); }
      for (let x = 3; x < 13; x += 2) r(x, 0, 1, 4, '#2a2420');             // Fallgitter (hochgezogen)
      r(3, 4, 10, 1, '#2a2420');
      r(-0.5, -6, 17, 7, OUT); mauerwerk(0, -5.5, 16, 6); zinnen('oben');   // Torhaus über dem Bogen
      if (!ruine) { r(6, -4.5, 4, 4, S.fahne); r(7, -3.5, 2, 2, S.zier); }
      break;
    }
    case 'torSued': {
      pflaster();
      r(0, 0, 16, 16, 'rgba(20,14,10,0.2)');
      if (nb(-1, 0) !== 'torSued') { r(0, 0, 3, 16, mitte); r(3, 0, 1, 16, OUT); }
      if (nb(1, 0) !== 'torSued') { r(13, 0, 3, 16, mitte); r(12, 0, 1, 16, OUT); }
      r(0, 13, 16, 3, 'rgba(0,0,0,0.15)');
      break;
    }
    case 'torSeite': {
      pflaster();
      r(0, 0, 16, 16, 'rgba(20,14,10,0.2)');
      if (nb(0, -1) !== 'torSeite') { r(0, 0, 16, 3, mitte); r(0, 3, 16, 1, OUT); for (let x = 1; x < 16; x += 3) r(x, 0, 1, 3, '#2a2420'); }
      if (nb(0, 1) !== 'torSeite') { r(0, 13, 16, 3, mitte); r(0, 12, 16, 1, OUT); }
      break;
    }
  }
}
