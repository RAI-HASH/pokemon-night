// Bilder für die Burg um das Heimatdorf (src/dorf/dorf.js, GRUND). 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichneBurg() auf.
//
//   burgmauer  Wehrmauer mit Zinnen (oben: Mauerfront mit Fahnen und Fackeln, links/rechts/unten: Wehrgang von oben)
//   burgturm   Rundturm mit Zinnenkranz und Wimpel
//   burgtor    offenes Tor in der Mauer (gekauftes Land liegt draußen)
//   pflaster   Kopfsteinpflaster auf dem Marktplatz
//   marktstand Stand mit gestreiftem Dach und Waren (drei Sorten, je nach Platz)
//
// Die Mauer liegt am Rand der Grundkarte (30 x 24 Felder). Wo "draußen" ist, folgt aus der Lage: x 0 links, x 29 rechts, y 0 oben, y 23 unten.

export const BURG_BILDER = new Set(['burgmauer', 'burgturm', 'burgtor', 'pflaster', 'marktstand']);

const STEIN = { hell: '#cfc6b2', mitte: '#aca290', dunkel: '#837a6a', fuge: '#625a4e', weg: '#bab09c', moos: '#6f8f4c' };
const BREITE = 30, HOEHE = 24;

/** Malt ein Burgfeld. k: Zeichen-Helfer aus draw.js. */
export function zeichneBurg(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT } = k;
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const mauerArt = (n) => n === 'burgmauer' || n === 'burgturm';
  const leuchten = (x, y, radius, farbe, staerke) => {
    ctx.fillStyle = `rgba(${farbe},${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  /** Steine im Verband: Reihen von hoeheStein Pixeln, versetzt. */
  const steine = (x, y, w, h, hoeheStein = 4) => {
    r(x, y, w, h, STEIN.mitte);
    for (let yy = 0; yy < h; yy += hoeheStein) {
      const reihe = Math.floor((ty * 16 + y + yy) / hoeheStein);
      r(x, y + yy, w, 1, STEIN.hell);                                    // Licht auf der Oberkante
      r(x, y + yy + hoeheStein - 1, w, 1, STEIN.fuge);
      for (let xx = (reihe % 2) * 3; xx < w; xx += 6) r(x + xx, y + yy, 1, hoeheStein, STEIN.fuge);
      if ((tx * 7 + reihe * 3) % 11 === 0) r(x + 2, y + yy + 1, 3, hoeheStein - 2, STEIN.dunkel);   // einzelner dunklerer Stein
    }
  };
  const pflaster = () => {
    r(0, 0, 16, 16, '#9a9080');
    for (let y = 0; y < 16; y += 4) {
      const v = ((ty * 4 + y / 4) % 2) * 2;
      for (let x = -v; x < 16; x += 4) {
        const h = (tx * 13 + ty * 7 + x * 3 + y * 5) % 3;
        r(x + 0.5, y + 0.5, 3, 3, ['#b8ae9c', '#aaa08e', '#c4baa6'][h]);
        r(x + 0.5, y + 0.5, 3, 1, '#d2c8b4');
        r(x + 0.5, y + 3, 3, 0.5, '#7e7566');
      }
    }
    if ((tx * 5 + ty * 3) % 13 === 0) { r(2, 12, 2, 1, STEIN.moos); r(3, 11, 1, 1, STEIN.moos); }   // Gras in den Fugen
  };
  const fackel = (x, y) => {                                              // Wandfackel: Halter, Flamme, nachts ein Lichtschein
    r(x, y + 3, 2, 4, '#4a3a2a'); r(x - 1, y + 3, 4, 1, '#2a2420');
    const f = Math.sin(time * 9 + tx) > 0;
    r(x - 0.5, y + (f ? 0 : 0.5), 3, 3, '#f8902a'); r(x, y + 1, 2, 2, '#ffd860');
    if (nacht) leuchten(x + 1, y + 1.5, 5, '255,200,110', 0.25);
  };

  switch (name) {
    case 'pflaster': pflaster(); break;

    case 'burgmauer': {
      const oben = ty === 0, unten = ty === HOEHE - 1, links = tx === 0, rechts = tx === BREITE - 1;
      if (oben) {                                                         // Front der Nordmauer: man sieht die Steine von vorn
        r(0, 0, 16, 3, STEIN.weg);                                        // Wehrgang
        for (let x = 0; x < 16; x += 8) { r(x, 0, 5, 3, STEIN.hell); r(x, 2, 5, 1, STEIN.dunkel); }   // Zinnen
        steine(0, 3, 16, 12);
        r(0, 15, 16, 1, 'rgba(0,0,0,0.3)');                               // Schatten am Mauerfuß
        if (tx % 6 === 3) {                                               // Fahne der Menschen: rot mit goldener Krone
          r(4, 4, 8, 1, '#4a3a2a');
          r(5, 5, 6, 8, '#a02028'); r(5, 5, 1, 8, '#c03038'); r(5, 13, 2, 1, '#a02028'); r(9, 13, 2, 1, '#a02028');
          r(6, 8, 4, 2, '#e8c048'); r(6, 7, 1, 1, '#e8c048'); r(8, 7, 0.8, 1, '#e8c048'); r(9, 7, 1, 1, '#e8c048');
        } else if (tx % 6 === 0) fackel(7, 6);
        else if ((tx * 3) % 7 === 1) { r(3, 13, 3, 2, STEIN.moos); r(4, 12, 1, 1, STEIN.moos); }      // Moos am Fuß
        break;
      }
      // Wehrgang von oben: Zinnen zur Außenseite, Innenkante mit Schatten
      r(0, 0, 16, 16, STEIN.weg);
      for (let i = 0; i < 16; i += 4) r(i, (tx + ty + i / 4) % 2 ? 6 : 9, 3, 1, '#a89e8a');   // Bodenplatten des Gangs
      if (links || rechts) {
        const aussen = links ? 0 : 11;
        r(aussen, 0, 5, 16, STEIN.mitte);
        for (let y = 0; y < 16; y += 8) { r(aussen, y, 5, 5, STEIN.hell); r(aussen, y + 5, 5, 1, STEIN.fuge); }
        const innen = links ? 15 : 0;
        r(innen, 0, 1, 16, STEIN.fuge);
        r(links ? 13 : 1, 0, 2, 16, STEIN.dunkel);                        // Innenwand fällt zum Hof ab
        if (ty % 5 === 2) fackel(links ? 9 : 5, 4);
      } else if (unten) {
        r(0, 11, 16, 5, STEIN.mitte);
        for (let x = 0; x < 16; x += 8) { r(x, 11, 5, 5, STEIN.hell); r(x + 5, 11, 1, 5, STEIN.fuge); }
        r(0, 0, 16, 2, STEIN.dunkel); r(0, 0, 16, 1, STEIN.fuge);
        if (tx % 7 === 3) fackel(7, 3);
      }
      break;
    }

    case 'burgturm': {                                                    // Rundturm von oben: Zinnenkranz, Dach mit Wimpel
      const oben = ty === 0;
      if (oben) { r(0, 0, 16, 3, STEIN.weg); steine(0, 3, 16, 13); }      // vorn an der Nordmauer: Turmfront
      else r(0, 0, 16, 16, STEIN.weg);
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, 8 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = STEIN.mitte; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, 7.3 * u, 0, Math.PI * 2); ctx.fill();
      for (let a = 0; a < 8; a++) {                                       // acht Zinnen rundum
        const w = a / 8 * Math.PI * 2 + 0.2;
        r(8 + Math.cos(w) * 5.6 - 1.5, 8 + Math.sin(w) * 5.6 - 1.5, 3, 3, STEIN.hell);
      }
      ctx.fillStyle = '#4a5a74'; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, 4 * u, 0, Math.PI * 2); ctx.fill();   // Schieferdach
      ctx.fillStyle = '#6a7e9c'; ctx.beginPath(); ctx.arc(ox + 7 * u, oy + 7 * u, 2.2 * u, 0, Math.PI * 2); ctx.fill();
      r(7.5, 1, 1, 7, '#3a2a1a');                                         // Fahnenstange mit Wimpel im Wind
      const weh = Math.round(Math.sin(time * 3 + tx + ty) * 1);
      r(8.5, 1, 4, 2, '#a02028'); r(12.5, 1 + weh * 0.5, 2, 1.5, '#a02028'); r(8.5, 1, 4, 0.7, '#c84048');
      if (nacht) leuchten(8, 8, 3, '255,190,100', 0.18);                  // Wache mit Laterne auf dem Turm
      break;
    }

    case 'burgtor': {                                                     // offenes Tor: Pflaster, Torbogen-Schatten, hochgezogenes Fallgitter
      pflaster();
      const quer = mauerArt(nb(0, -1)) || mauerArt(nb(0, 1)) || nb(0, -1) === 'burgtor' || nb(0, 1) === 'burgtor';   // Tor in der Seitenmauer
      if (quer) {
        r(0, 0, 16, 16, 'rgba(40,30,20,0.18)');
        if (!['burgtor'].includes(nb(0, -1))) { r(0, 0, 16, 3, STEIN.dunkel); r(0, 3, 16, 1, OUT); for (let x = 1; x < 16; x += 3) r(x, 0, 1, 3, '#3a3430'); }
        if (!['burgtor'].includes(nb(0, 1))) { r(0, 13, 16, 3, STEIN.dunkel); r(0, 12, 16, 1, OUT); }
      } else {
        r(0, 0, 16, 16, 'rgba(40,30,20,0.18)');
        if (nb(-1, 0) !== 'burgtor') { r(0, 0, 3, 16, STEIN.dunkel); r(3, 0, 1, 16, OUT); for (let y = 1; y < 16; y += 3) r(0, y, 3, 1, '#3a3430'); }
        if (nb(1, 0) !== 'burgtor') { r(13, 0, 3, 16, STEIN.dunkel); r(12, 0, 1, 16, OUT); }
      }
      break;
    }

    case 'marktstand': {                                                  // Stand: Tresen mit Waren, darüber ein gestreiftes Tuchdach
      pflaster();
      const sorte = Math.floor(tx / 2) % 3;                               // Gemüse, Fisch, Stoffe
      const tuch = [['#c83a3a', '#f4ece0'], ['#3a6ac8', '#f4ece0'], ['#3a9a5a', '#f8e8a0']][sorte];
      r(2, 14, 12, 2, 'rgba(0,0,0,0.25)');
      r(1, 8, 14, 7, OUT); r(2, 9, 12, 5, '#8a5a32'); r(2, 9, 12, 1, '#a8743e'); r(2, 13, 12, 1, '#5a3a1e');   // Tresen
      const ware = [
        () => { for (let i = 0; i < 5; i++) r(3 + i * 2.2, 8, 2, 2, ['#d83a2a', '#f0a020', '#6ab040', '#d83a2a', '#a050c0'][i]); },      // Äpfel, Kürbis, Kohl
        () => { for (let i = 0; i < 3; i++) { r(3 + i * 3.6, 8, 3, 1.5, '#a8c0d0'); r(3 + i * 3.6, 8, 1, 1.5, '#7890a0'); } },           // Fische
        () => { r(3, 7, 3, 3, '#a02028'); r(6.5, 7, 3, 3, '#e8c048'); r(10, 7, 3, 3, '#3a6ac8'); r(3, 7, 10, 0.6, 'rgba(255,255,255,0.3)'); },   // Stoffballen
      ][sorte];
      ware();
      r(1.5, 2, 1, 7, '#5a3a1e'); r(13.5, 2, 1, 7, '#5a3a1e');             // Pfosten
      r(0, 0, 16, 4, OUT);
      for (let x = 0; x < 16; x += 4) { r(x, 0.5, 2, 3, tuch[0]); r(x + 2, 0.5, 2, 3, tuch[1]); }
      for (let x = 0; x < 16; x += 4) { r(x + 0.5, 3.5, 1, 1, tuch[0]); r(x + 2.5, 3.5, 1, 1, tuch[1]); }   // gezackter Saum
      break;
    }
  }
}
