// Outfits über der Spielfigur: Magier mit Kapuze und Robe, Krieger mit Helm, Rüstung und Umhang.
// Daten: data/abenteuer/outfits.js. Aufgerufen am Ende von drawPerson (src/world/draw.js), gleiche 16x16-Pixel.

const OUT = '#1d1a2e';
const SCHATTEN = '#07060c';

/**
 * dir: 'down' | 'up' | 'left' | 'right', quer: 'left' | 'right' | null (schräg), o: Outfit,
 * legL/legR: Beinlänge (Schritt-Animation), time: Sekunden (Glühen, Flammen).
 */
export function zeichneOutfit(ctx, ox, oy, T, dir, quer, o, legL, legR, time = 0) {
  const u = T / 16;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  const side = dir === 'left' || dir === 'right';
  const flip = dir === 'right';
  const fx = (x, w = 1) => (flip ? 16 - x - w : x);
  const umriss = (liste) => { for (const [x, y, w, h] of liste) r(x - 1, y - 1, w + 2, h + 2, OUT); };
  const glimm = 0.6 + 0.4 * Math.sin(time * 5);
  const teil = o.teile ?? { kopf: true, koerper: true, umhang: true };   // ohne Angabe (Leute im Dorf): alles an
  const kopf = teil.kopf, leib = teil.koerper, cape = teil.umhang;
  if (o.art === 'kapuze') kapuze(); else helm();

  // ---------------- Magier ----------------
  function kapuze() {
    const schwung = legL !== legR ? (legL < legR ? -1 : 1) : 0;         // Robe schwingt beim Laufen
    if (!side) {
      if (leib) {
        umriss([[4, 6, 8, 4], [3, 9, 10, 5], [2, 7, 3, 4], [11, 7, 3, 4]]);
        r(4, 6, 8, 4, o.robe); r(3, 9, 10, 5, o.robe);                  // Robe, unten weiter
        r(3 + Math.max(0, schwung), 13, 10 - Math.abs(schwung), 1, o.saum);
        r(4, 6, 1, 7, o.hell);
        if (dir === 'down') { r(7, 7, 2, 7, o.saum); r(4, 9, 8, 1, '#2a2030'); r(7, 9, 2, 1, o.augen); }   // Mittelborte, Gürtel mit Stein
        r(2, 7, 3, 4, o.robe); r(11, 7, 3, 4, o.robe);                  // weite Ärmel
        r(2, 10, 3, 1, o.saum); r(11, 10, 3, 1, o.saum);
      }
      if (cape) { r(3, 6, 10, 2, o.mantel); r(3, 6, 10, 1, 'rgba(255,255,255,0.12)'); }   // Schulterumhang
      if (!kopf) { if (dir !== 'down' && cape) r(5, 8, 6, 5, o.mantel); }   // ohne Kapuze: nur der Umhang hinten
      else {
      // Kapuze
      umriss([[3, 0, 10, 8]]);
      r(4, 0, 8, 8, o.robe); r(5, -1, 6, 1, o.robe); r(4, 0, 8, 1, o.hell);
      if (dir === 'down') {
        const q = quer === 'right' ? 1 : quer === 'left' ? -1 : 0;
        r(5 + q, 3, 6, 5, SCHATTEN);                                    // dunkles Gesicht im Schatten
        r(5 + q, 3, 6, 1, o.robe);
        ctx.globalAlpha = glimm;
        r(6 + q, 5, 1, 1, o.augen); r(9 + q, 5, 1, 1, o.augen);          // leuchtende Augen
        ctx.globalAlpha = 1;
        r(4, 7, 1, 1, o.saum); r(11, 7, 1, 1, o.saum);
      } else {
        r(7, 0, 2, 7, o.hell);                                          // Naht auf der Kapuze hinten
        if (cape) r(5, 8, 6, 5, o.mantel);                              // Umhang hinten
        if (cape && (o.deko === 'runen' || o.deko === 'eis')) { ctx.globalAlpha = glimm; r(7, 9, 2, 1, o.saum); r(6, 10, 1, 2, o.saum); r(9, 10, 1, 2, o.saum); r(7, 12, 2, 1, o.saum); ctx.globalAlpha = 1; }
      }
      }
    } else {
      if (leib) {
        umriss([[5, 6, 6, 4], [4, 9, 8, 5]]);
        r(5, 6, 6, 4, o.robe); r(4, 9, 8, 5, o.robe);
        r(4 + (schwung > 0 ? 1 : 0), 13, 8, 1, o.saum);
        r(fx(6, 3), 7, 3, 4, o.hell); r(fx(6, 3), 10, 3, 1, o.saum);  // Ärmel
      }
      if (cape) r(fx(9, 3), 6, 3, 6, o.mantel);                         // Umhang hinten
      if (kopf) {
        umriss([[3, 0, 9, 8]]);
        r(3, 0, 9, 8, o.robe); r(fx(4, 7), -1, 7, 1, o.robe); r(fx(10, 3), 1, 3, 6, o.hell);
        r(fx(3, 4), 3, 4, 5, SCHATTEN);                                 // Gesicht zur Seite
        ctx.globalAlpha = glimm; r(fx(4, 1), 5, 1, 1, o.augen); ctx.globalAlpha = 1;
      }
    }
    // Deko
    if (!leib) { if (o.deko === 'eis' && cape) r(side ? fx(4, 8) : 3, 6, side ? 8 : 10, 1, o.mantel); return; }
    if (o.deko === 'sterne') for (const [x, y] of [[5, 11], [10, 9], [9, 12], [4, 8]]) if (!side || x > 4) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3 + x); r(x, y, 1, 1, o.saum); ctx.globalAlpha = 1; }
    if (o.deko === 'schaedel' && dir === 'down') { r(7, 6, 2, 2, '#e8dcc0'); r(7, 7, 1, 1, SCHATTEN); r(8, 7, 1, 1, SCHATTEN); }
    if (o.deko === 'eis') { r(side ? fx(4, 8) : 3, 6, side ? 8 : 10, 1, o.mantel); if (!side) { r(3, 7, 1, 1, o.mantel); r(12, 7, 1, 1, o.mantel); } }   // Pelzkragen
    if (o.deko === 'flammen') {                                         // geisterhafte Flammen am Saum
      for (let i = 0; i < 4; i++) {
        const h = 1 + Math.round((Math.sin(time * 9 + i * 1.7) + 1) * 0.8);
        ctx.globalAlpha = 0.75;
        r(side ? 5 + i * 2 : 4 + i * 2.5, 13 - h, 1, h, o.saum);
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---------------- Krieger ----------------
  function helm() {
    if (!side) {
      if (dir === 'up' && cape) { umriss([[3, 6, 10, 8]]); r(3, 6, 10, 8, o.umhang); r(3, 6, 10, 1, 'rgba(255,255,255,0.15)'); r(7, 7, 2, 6, 'rgba(0,0,0,0.15)'); }   // Umhang hinten
      if (leib) umriss([[5, 11, 2, legL], [9, 11, 2, legR], [4, 6, 8, 6], [2, 6, 3, 2], [11, 6, 3, 2]]);
      if (kopf) umriss([[3, 0, 10, 8]]);
      if (dir === 'down' && cape) { umriss([[3, 6, 1, 7], [12, 6, 1, 7]]); r(2, 7, 1, 6, o.umhang); r(13, 7, 1, 6, o.umhang); }   // Umhang seitlich
      if (leib) {
      r(5, 11, 2, legL, o.dunkel); r(9, 11, 2, legR, o.dunkel);       // Beinschienen
      r(5, 11, 2, 1, o.platte); r(9, 11, 2, 1, o.platte);
      r(5, 10 + legL, 2, 1, OUT); r(9, 10 + legR, 2, 1, OUT);
      r(4, 6, 8, 6, o.platte); r(4, 6, 8, 1, o.hell); r(4, 11, 8, 1, o.dunkel);   // Brustpanzer
      if (dir === 'down') { r(6, 8, 4, 5, o.rock); r(6, 8, 4, 1, 'rgba(255,255,255,0.2)'); r(7, 9, 2, 2, o.schmuck); r(4, 10, 8, 1, '#3a2a1a'); r(7, 10, 2, 1, o.schmuck); }
      r(3, 8, 2, 3, o.dunkel); r(11, 8, 2, 3, o.dunkel);               // Arme, Handschuhe
      r(3, 10, 2, 2, o.platte); r(11, 10, 2, 2, o.platte);
      r(2, 6, 3, 2, o.platte); r(11, 6, 3, 2, o.platte);               // Schulterplatten
      r(2, 6, 3, 1, o.hell); r(11, 6, 3, 1, o.hell);
      if (o.pelz) { r(4, 6, 8, 1, o.pelz); r(3, 5, 10, 1, o.pelz); }
      }
      if (kopf) {
      // Helm
      r(4, 0, 8, 8, o.platte); r(4, 0, 8, 1, o.hell); r(4, 0, 1, 7, o.hell); r(11, 1, 1, 7, o.dunkel);
      if (dir === 'down') {
        const q = quer === 'right' ? 1 : quer === 'left' ? -1 : 0;
        r(5 + q, 4, 6, 1, SCHATTEN); r(7 + q, 4, 2, 3, SCHATTEN);         // Sehschlitz (T-Visier)
        if (o.glut) { ctx.globalAlpha = glimm; r(5 + q, 4, 2, 1, o.glut); r(9 + q, 4, 2, 1, o.glut); ctx.globalAlpha = 1; }
        r(5, 6, 1, 1, o.dunkel); r(10, 6, 1, 1, o.dunkel);             // Luftlöcher
      } else r(7, 1, 2, 6, o.dunkel);                                   // Kamm hinten
      }
    } else {
      if (cape) { umriss([[fx(10, 2), 6, 2, 7]]); r(fx(10, 2), 6, 2, 7, o.umhang); }   // Umhang weht nach hinten
      if (leib) {
      umriss([[6, 11, 2, legL], [8, 11, 2, legR], [5, 6, 6, 6]]);
      r(6, 11, 2, legL, o.dunkel); r(8, 11, 2, legR, o.dunkel);
      r(fx(5, 3), 10 + legL, 3, 1, OUT); r(fx(8, 3), 10 + legR, 3, 1, OUT);
      r(5, 6, 6, 6, o.platte); r(5, 6, 6, 1, o.hell); r(fx(5, 2), 8, 2, 4, o.rock);
      r(fx(6, 3), 7, 3, 3, o.dunkel); r(fx(6, 3), 10, 3, 2, o.platte);  // Arm
      r(fx(7, 4), 6, 4, 2, o.platte); r(fx(7, 4), 6, 4, 1, o.hell);      // Schulter
      if (o.pelz) r(fx(5, 6), 5, 6, 1, o.pelz);
      }
      if (kopf) {
      umriss([[3, 0, 9, 8]]);
      r(3, 0, 9, 8, o.platte); r(3, 0, 9, 1, o.hell); r(fx(10, 2), 1, 2, 7, o.dunkel);
      r(fx(3, 4), 4, 4, 1, SCHATTEN);                                   // Sehschlitz vorn
      if (o.glut) { ctx.globalAlpha = glimm; r(fx(3, 2), 4, 2, 1, o.glut); ctx.globalAlpha = 1; }
      }
    }
    if (!kopf) return;                                                  // Helmschmuck nur mit Helm
    // Helmschmuck
    const mitte = side ? fx(7, 2) : 7;
    if (o.deko === 'feder') {
      const w = Math.round(Math.sin(time * 4));
      r(mitte, -2, 2, 2, OUT); r(mitte + w, -4, 2, 3, o.schmuck); r(mitte + w + (side ? (flip ? -2 : 2) : 1), -5, 2, 2, o.schmuck);
      r(mitte + w, -4, 1, 1, 'rgba(255,255,255,0.4)');
    }
    if (o.deko === 'kamm') { r(mitte, -2, 2, 2, OUT); r(mitte, -2, 2, 2, o.schmuck); }
    if (o.deko === 'hoerner') {
      r(2, -1, 2, 3, OUT); r(12, -1, 2, 3, OUT);
      r(2, 0, 2, 2, o.schmuck); r(12, 0, 2, 2, o.schmuck); r(1, -2, 2, 2, o.schmuck); r(13, -2, 2, 2, o.schmuck);
    }
    if (o.deko === 'stacheln') { for (const x of side ? [4, 7, 10] : [4, 7, 10]) { r(x, -2, 2, 2, OUT); r(x, -1, 2, 1, o.hell); } if (!side) { r(1, 5, 2, 1, o.hell); r(13, 5, 2, 1, o.hell); } }
    if (o.deko === 'ohren') { r(3, -2, 3, 3, OUT); r(10, -2, 3, 3, OUT); r(4, -1, 2, 2, o.pelz); r(10, -1, 2, 2, o.pelz); r(4, 0, 1, 1, o.dunkel); r(11, 0, 1, 1, o.dunkel); }
  }
}
