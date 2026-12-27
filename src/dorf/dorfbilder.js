// Bilder fürs Heimatdorf, die größer oder lebendiger sind als ein einzelnes Feld:
// die Zwergenschmiede (4 x 3 Felder, Schornstein ragt darüber), der Zwergenschmied, der Korb des Bauern,
// der Schornstein der Bäckerei, Sprechblasen und Herzchen. Alles in Kunstpixeln (1 Feld = 16), wie draw.js.

const OUT = '#1d1a2e';

function pinsel(ctx, ox, oy, T, spiegeln = false, breite = 16) {
  const u = T / 16;
  return (x, y, w, h, c) => {
    const xx = spiegeln ? breite - x - w : x;
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + xx * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
}

/**
 * Zwergenschmiede: dicke Steinmauern, Schieferdach mit goldenem Amboss-Wappen, Essenfeuer im Fenster,
 * große Rundbogentür mit Eisenbändern, Schornstein mit Glut. ox, oy = linke obere Ecke der 4 x 3 Felder.
 * glut: 0..1, wie stark das Feuer gerade lodert (stärker, wenn der Zwerg drinnen ist).
 */
export function zeichneSchmiede(ctx, ox, oy, T, zeit, { glut = 0.5 } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const flacker = (Math.sin(zeit * 13) + Math.sin(zeit * 7.3)) * 0.5;   // -1 .. 1
  const f = Math.floor(zeit * 8) % 3;

  r(-1, 46, 66, 3, 'rgba(0,0,0,0.28)');                                  // Schatten

  // Schornstein (rechts hinten, ragt über das Dach)
  r(46, -14, 11, 32, OUT);
  r(47, -13, 9, 30, '#5e5a68');
  for (let y = -12; y < 16; y += 4) { r(47, y, 9, 1, '#4a4654'); r(y % 8 ? 50 : 53, y + 1, 1, 3, '#4a4654'); }
  r(47, -13, 2, 30, '#77738a');
  r(45, -16, 13, 4, OUT); r(46, -15, 11, 2, '#3a3848'); r(46, -15, 11, 1, '#6a667a');
  r(48, -14, 7, 1, glut + flacker * 0.2 > 0.5 ? '#ffd060' : '#ff8a30');   // Glut oben

  // Dach: steiler Schiefer, Goldkante
  for (let i = 0; i <= 15; i++) {
    const y = 16 - i;
    const halb = Math.round(34 - i * 1.55);
    r(32 - halb - 1, y - 1, halb * 2 + 2, 2, OUT);
  }
  for (let i = 0; i <= 14; i++) {
    const y = 16 - i;
    const halb = Math.round(33 - i * 1.55);
    r(32 - halb, y, halb * 2, 1, i % 3 === 0 ? '#3a3e54' : i % 3 === 1 ? '#4c5270' : '#5a6082');
  }
  for (let x = 6; x < 60; x += 6) r(x, 13, 1, 3, '#3a3e54');               // Schieferplatten
  for (let x = 12; x < 54; x += 6) r(x, 9, 1, 3, '#3a3e54');
  for (let x = 18; x < 48; x += 6) r(x, 5, 1, 3, '#3a3e54');
  r(-2, 16, 68, 5, OUT); r(-1, 17, 66, 3, '#2e2c3a'); r(-1, 19, 66, 1, '#c89a30');   // Traufe mit Goldband
  for (let x = 1; x < 64; x += 8) r(x, 17, 2, 2, '#e8c040');                       // Nieten
  r(27, 0, 10, 3, OUT); r(28, 1, 8, 1, '#e8c040');                                // First mit Goldspitze
  r(25, -2, 3, 3, OUT); r(26, -1, 1, 1, '#f0e8d0'); r(36, -2, 3, 3, OUT); r(37, -1, 1, 1, '#f0e8d0');   // Hörner am First

  // Wappen: goldener Schild mit Amboss und Hammer
  r(25, 4, 14, 12, OUT); r(26, 5, 12, 9, '#e8c040'); r(27, 14, 10, 1, '#e8c040'); r(29, 15, 6, 1, '#e8c040');
  r(27, 6, 10, 7, '#8a2a1a'); r(28, 14, 8, 1, '#8a2a1a');
  r(28, 9, 8, 2, '#c8c8d4'); r(30, 11, 4, 2, '#9a9aac'); r(27, 9, 2, 1, '#c8c8d4');   // Amboss
  r(33, 6, 1, 3, '#a07040'); r(31, 6, 5, 1, '#e8e8f0');                            // Hammer darüber

  // Mauer aus großen Steinblöcken
  r(0, 20, 64, 28, OUT);
  r(1, 21, 62, 26, '#6e6a78');
  for (let y = 21, z = 0; y < 47; y += 5, z++) {
    r(1, y, 62, 1, '#8a8696');                                           // helle Oberkante
    r(1, y + 4, 62, 1, '#57535f');                                       // Fuge
    for (let x = (z % 2) * 5 + 4; x < 62; x += 10) r(x, y, 1, 5, '#57535f');
  }
  r(0, 21, 6, 27, OUT); r(1, 22, 4, 25, '#7e7a8a'); r(1, 22, 4, 1, '#c89a30');     // Pfeiler links
  r(58, 21, 6, 27, OUT); r(59, 22, 4, 25, '#7e7a8a'); r(59, 22, 4, 1, '#c89a30');  // Pfeiler rechts
  r(1, 44, 62, 3, '#4e4a58');                                            // Sockel

  // Essenfenster links: Feuer hinter Gittern
  r(8, 26, 18, 14, OUT);
  r(9, 27, 16, 12, '#2a1410');
  const hoch = 3 + Math.round((flacker + 1) * 1.5 + glut * 2);
  r(10, 38 - hoch - 3, 14, hoch + 3, '#a8301c');
  r(11, 38 - hoch - 1, 12, hoch + 1, '#e8601c');
  r(12 + f, 38 - hoch, 3, hoch, '#ffa030'); r(17 - f, 38 - hoch + 1, 3, hoch - 1, '#ffa030');
  r(14, 36, 6, 2, '#ffe070');
  for (let x = 12; x < 24; x += 4) r(x, 27, 1, 12, '#3a3a44');           // Gitter
  r(9, 27, 16, 1, '#3a3a44');
  r(7, 40, 20, 2, OUT); r(8, 40, 18, 1, '#8a8696');                     // Fensterbank
  ctx.globalAlpha = 0.18 + glut * 0.2 + flacker * 0.05;                  // Feuerschein auf der Mauer
  r(6, 24, 22, 18, '#ff9040');
  ctx.globalAlpha = 1;

  // Große Rundbogentür (Spalte 3: hier steht man davor und drückt A)
  r(30, 24, 20, 24, OUT);
  r(32, 23, 16, 2, OUT); r(34, 22, 12, 2, OUT);
  r(31, 26, 18, 21, '#8a8696'); r(33, 24, 14, 2, '#8a8696'); r(35, 23, 10, 1, '#8a8696');   // Steinbogen
  r(33, 28, 14, 19, '#5a3418'); r(35, 26, 10, 2, '#5a3418'); r(37, 25, 6, 1, '#5a3418');   // Holz
  r(39, 26, 2, 21, '#3e2410');                                           // Mitte
  for (const y of [31, 39]) { r(33, y, 14, 2, '#2a2a34'); r(34, y, 1, 1, '#e8c040'); r(45, y, 1, 1, '#e8c040'); r(38, y, 1, 1, '#e8c040'); r(41, y, 1, 1, '#e8c040'); }
  r(37, 35, 1, 2, '#e8c040'); r(42, 35, 1, 2, '#e8c040');                // Türringe
  for (const [x, y] of [[32, 27], [34, 24], [39, 23], [44, 24], [47, 27]]) r(x, y, 1, 1, '#e8c040');   // Runen im Bogen
  ctx.globalAlpha = 0.6 + glut * 0.3 + flacker * 0.1;
  r(34, 46, 12, 1, '#ffb040');                                           // Glut unter der Tür
  ctx.globalAlpha = 1;

  // Schild mit Hammer (rechts neben der Tür)
  r(54, 23, 1, 3, '#3a3a44');
  r(51, 26, 8, 8, OUT); r(52, 27, 6, 6, '#a07040'); r(52, 27, 6, 1, '#c89060');
  r(54, 28, 2, 4, '#5a3418'); r(53, 28, 4, 1, '#c8c8d4');

  // Laternen an den Pfeilern
  for (const x of [2, 60]) {
    r(x - 1, 27, 4, 6, OUT); r(x, 28, 2, 4, glut + flacker * 0.15 > 0.45 ? '#ffd060' : '#ffb040');
  }
}

/** Schornstein der Bäckerei (oben rechts aufs Dach). */
export function zeichneSchornstein(ctx, ox, oy, T) {
  const r = pinsel(ctx, ox, oy, T);
  r(48, -6, 8, 14, OUT);
  r(49, -5, 6, 12, '#b0563a');
  for (let y = -4; y < 7; y += 3) { r(49, y, 6, 1, '#8a3a24'); r(y % 2 ? 51 : 53, y + 1, 1, 2, '#8a3a24'); }
  r(47, -7, 10, 3, OUT); r(48, -6, 8, 1, '#6a6a78');
}

/**
 * Zwergenschmied: klein und breit, Hörnerhelm, roter Bart mit Zöpfen, Lederschürze, Hammer.
 * zw: { schlag: 0..1 (Hammer oben -> unten), barren: glühendes Eisen in der Hand, arbeit: schlägt gerade }
 */
export function zeichneZwerg(ctx, ox, oy, T, dir, step = 0, moving = false, zw = {}) {
  const seite = dir === 'left' || dir === 'right';
  const r = pinsel(ctx, ox, oy, T, dir === 'right');
  const HAUT = '#f0b890', BART = '#c8562a', BART2 = '#e8803a', HELM = '#a0a6b8', HELM2 = '#6a7082', HORN = '#f0e8d0';
  const KITTEL = '#3a5a9a', SCHUERZE = '#7a4a24', STIEFEL = '#2a1a10';
  const b = moving && step % 2 ? 1 : 0;
  const oben = zw.arbeit && (zw.schlag ?? 0) < 0.5;                       // Hammer ausgeholt

  r(2, 14, 12, 2, 'rgba(0,0,0,0.28)');
  if (!seite) {
    // Stiefel und Beine
    r(3, 12 - b, 4, 3 + b, OUT); r(9, 12 - (1 - b) * (moving ? 1 : 0), 4, 3, OUT);
    r(4, 13 - b, 2, 1, STIEFEL); r(10, 13, 2, 1, STIEFEL);
    // Körper
    r(1, 6, 14, 8, OUT);
    r(2, 7, 12, 6, KITTEL);
    r(2, 10, 12, 1, '#4a2a14'); r(7, 10, 2, 1, '#e8c040');               // Gürtel mit Goldschnalle
    if (dir === 'down') r(5, 9, 6, 5, SCHUERZE);
    // Arme
    r(0, 7, 3, 5, OUT); r(13, 7, 3, 5, OUT);
    r(1, 8, 1, 3, KITTEL); r(14, 8, 1, 3, KITTEL); r(1, 11, 1, 1, HAUT); r(14, 11, 1, 1, HAUT);
    // Kopf
    r(3, 0, 10, 9, OUT);
    r(4, 3, 8, 4, HAUT);
    if (dir === 'down') {
      r(5, 4, 1, 1, OUT); r(10, 4, 1, 1, OUT);
      r(4, 3, 3, 1, BART2); r(9, 3, 3, 1, BART2);                       // buschige Augenbrauen
      r(7, 5, 2, 1, '#d88c6c');                                          // Nase
      r(3, 6, 10, 4, OUT); r(4, 6, 8, 4, BART); r(5, 6, 6, 1, BART2);     // Bart
      r(5, 10, 2, 3, OUT); r(9, 10, 2, 3, OUT); r(5, 10, 2, 2, BART); r(9, 10, 2, 2, BART);   // Zöpfe
      r(5, 12, 2, 1, '#e8c040'); r(9, 12, 2, 1, '#e8c040');             // Bartringe
    } else {
      r(4, 3, 8, 5, BART); r(4, 6, 8, 2, '#a8461e');                     // Haare und Bart von hinten
      r(6, 8, 4, 2, BART);
    }
    r(3, 0, 10, 4, HELM); r(3, 3, 10, 1, HELM2); r(7, 0, 2, 1, '#e0e4f0');   // Helm
    r(1, -1, 2, 3, OUT); r(13, -1, 2, 3, OUT); r(1, -1, 1, 2, HORN); r(14, -1, 1, 2, HORN);   // Hörner
    // Hammer in der rechten Hand
    if (dir === 'down') {
      if (oben) { r(13, 2, 1, 6, '#7a4a22'); r(11, 0, 5, 3, OUT); r(12, 1, 3, 1, '#9aa0b0'); }
      else { r(14, 10, 1, 5, '#7a4a22'); r(12, 13, 5, 3, OUT); r(13, 14, 3, 1, '#9aa0b0'); }
    }
    if (zw.barren) { r(5, 11, 6, 2, OUT); r(6, 11, 4, 1, '#ff9a30'); r(7, 11, 2, 1, '#ffe070'); }
    return;
  }
  // Seitenansicht (nach links; nach rechts wird gespiegelt)
  r(4, 12 - b, 4, 3 + b, OUT); r(9, 12 - (moving ? 1 - b : 0), 4, 3, OUT);
  r(5, 13 - b, 2, 1, STIEFEL); r(10, 13, 2, 1, STIEFEL);
  r(3, 6, 11, 8, OUT); r(4, 7, 9, 6, KITTEL);
  r(4, 10, 9, 1, '#4a2a14');
  r(4, 9, 3, 5, SCHUERZE);
  r(4, 0, 9, 9, OUT); r(5, 3, 7, 4, HAUT);
  r(5, 4, 1, 1, OUT); r(6, 4, 1, 1, '#ffffff'); r(4, 3, 3, 1, BART2);
  r(3, 5, 2, 1, '#d88c6c');                                             // Nase nach vorn
  r(2, 6, 7, 5, OUT); r(3, 6, 5, 4, BART); r(3, 6, 4, 1, BART2);        // Bart nach vorn
  r(3, 10, 2, 3, OUT); r(3, 10, 2, 2, BART); r(3, 12, 2, 1, '#e8c040');
  r(10, 3, 2, 5, '#a8461e'); r(9, 4, 1, 1, '#d88c6c');                // Haar hinten, Ohr
  r(4, 0, 9, 4, HELM); r(4, 3, 9, 1, HELM2); r(6, 0, 2, 1, '#e0e4f0');
  r(2, -1, 3, 2, OUT); r(2, -1, 2, 1, HORN); r(12, -1, 3, 2, OUT); r(13, -1, 2, 1, HORN);
  // Arm mit Hammer: ausgeholt (über dem Kopf nach hinten) oder zugeschlagen (vorn unten)
  if (oben) {
    r(9, 1, 3, 7, OUT); r(10, 2, 1, 5, KITTEL);
    r(10, -3, 1, 5, '#7a4a22'); r(8, -5, 5, 3, OUT); r(9, -4, 3, 1, '#9aa0b0');
  } else if (zw.arbeit) {
    r(1, 8, 6, 3, OUT); r(2, 9, 4, 1, KITTEL); r(1, 9, 1, 1, HAUT);
    r(-2, 9, 4, 1, '#7a4a22'); r(-4, 7, 3, 5, OUT); r(-3, 8, 1, 3, '#9aa0b0');
  } else {
    r(7, 7, 3, 5, OUT); r(8, 8, 1, 3, KITTEL); r(8, 11, 1, 1, HAUT);
    r(9, 9, 1, 5, '#7a4a22'); r(8, 13, 4, 3, OUT); r(9, 14, 2, 1, '#9aa0b0');
  }
  if (zw.barren) { r(1, 10, 5, 2, OUT); r(2, 10, 3, 1, '#ff9a30'); }
}

/** Korb des Bauern mit der Ernte darin (vor dem Bauch, von vorn; sonst an der Seite). */
export function zeichneKorb(ctx, ox, oy, T, dir, farben) {
  const r = pinsel(ctx, ox, oy, T, dir === 'right');
  const [x, y] = dir === 'down' ? [4, 9] : dir === 'up' ? [4, 8] : [0, 9];
  if (dir === 'up') return;                                             // von hinten sieht man ihn nicht
  r(x, y, 8, 5, OUT);
  r(x + 1, y + 1, 6, 3, '#c89048');
  r(x + 1, y + 2, 6, 1, '#a07030');
  r(x + 2, y + 1, 1, 3, '#a07030'); r(x + 5, y + 1, 1, 3, '#a07030');
  farben.slice(0, 3).forEach((c, i) => r(x + 1 + i * 2, y - 1, 2, 2, c));   // Ernte schaut oben raus
  r(x + 1, y - 3, 1, 3, OUT); r(x + 6, y - 3, 1, 3, OUT); r(x + 1, y - 4, 6, 1, OUT);   // Henkel
}

/** Farbe einer Ware für den Korb. */
export const WARENFARBE = { weizen: '#f6d870', karotte: '#f08a30', erdbeere: '#e0394a', kuerbis: '#e8862a', flachs: '#6a8ae8', radieschen: '#e0394a', tomate: '#e8402a', mais: '#f0c830', kohl: '#8ac0a0' };

/** Glühender Eisenbarren auf dem Amboss. */
export function zeichneGlut(ctx, ox, oy, T, zeit) {
  const r = pinsel(ctx, ox, oy, T);
  const hell = Math.sin(zeit * 6) > 0;
  r(5, 4, 7, 2, OUT);
  r(6, 4, 5, 1, hell ? '#ffe070' : '#ffa030');
  ctx.globalAlpha = 0.25;
  r(3, 1, 11, 7, '#ff9040');
  ctx.globalAlpha = 1;
}

/** Offener Deckel der Farmtruhe (wenn der Bauer gerade etwas hineinlegt oder du sie öffnest). */
export function zeichneTruheOffen(ctx, ox, oy, T) {
  const r = pinsel(ctx, ox, oy, T);
  r(1, -3, 14, 6, OUT);
  r(2, -2, 12, 4, '#9a6232');
  r(2, -2, 12, 1, '#c08a48');
  r(2, 1, 12, 1, '#3f8a3a');
  r(3, 3, 10, 2, '#2a1a10');
  r(4, 3, 3, 2, '#f6d870'); r(8, 3, 2, 2, '#f08a30');
}

/** Sprechblase mit Text über einer Figur (x, y = Mitte oben in Bildschirm-Pixeln). */
export function zeichneBlase(ctx, x, y, T, text, alpha = 1) {
  const size = Math.round(T * 0.46);                                    // gut lesbar auf dem iPhone
  ctx.font = `bold ${size}px "Trebuchet MS", Arial, sans-serif`;
  const w = ctx.measureText(text).width + size * 1.1;
  const h = size * 1.7;
  const bx = Math.round(x - w / 2), by = Math.round(y - h - size * 0.5);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = OUT;
  ctx.fillRect(bx - 2, by - 2, w + 4, h + 4);
  ctx.fillRect(x - size * 0.35 - 2, by + h, size * 0.7 + 4, size * 0.3 + 2);
  ctx.fillStyle = '#fffdf4';
  ctx.fillRect(bx, by, w, h);
  ctx.fillRect(x - size * 0.35, by + h, size * 0.7, size * 0.25);
  ctx.fillRect(x - size * 0.15, by + h + size * 0.25, size * 0.3, size * 0.2);
  ctx.fillStyle = OUT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, by + h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.globalAlpha = 1;
}

/** Kleines Pixel-Herz (x, y = Mitte, Bildschirm-Pixel). */
export function zeichneHerz(ctx, x, y, T, alpha = 1) {
  const u = Math.max(1, Math.round(T / 16));
  const r = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x + (a - 3.5) * u), Math.round(y + (b - 3) * u), w * u, h * u); };
  ctx.globalAlpha = alpha;
  r(0, 1, 7, 3, OUT); r(1, 0, 2, 1, OUT); r(4, 0, 2, 1, OUT); r(1, 4, 5, 1, OUT); r(2, 5, 3, 1, OUT); r(3, 6, 1, 1, OUT);
  r(1, 1, 2, 3, '#ff5a7a'); r(4, 1, 2, 3, '#ff5a7a'); r(3, 2, 1, 3, '#ff5a7a'); r(2, 4, 3, 1, '#ff5a7a');
  r(1, 1, 1, 1, '#ffd0dc');
  ctx.globalAlpha = 1;
}

// ---------- Windmühle, Gewächshaus, Bienen (Paket „Dorf wächst“) ----------

/** Windmühle über ihren 4x3 Feldern (64x48 Pixel): weißer Turm, Tür unten in der dritten Spalte, Flügel drehen sich. */
export function zeichneMuehle(ctx, ox, oy, T, zeit) {
  const r = pinsel(ctx, ox, oy, T);
  const u = T / 16;
  r(4, 46, 56, 3, 'rgba(0,0,0,0.28)');
  for (let y = 14; y < 48; y += 2) {                                       // Turm: unten breiter als oben
    const w = Math.round(22 + ((y - 14) / 34) * 14);
    const x0 = 32 - w / 2;
    r(x0 - 1, y, w + 2, 2, OUT);
    r(x0, y, w, 2, '#f2e8cc');
    r(x0 + w - 5, y, 5, 2, '#d8ccaa');                                    // Schatten rechts
    if (y % 8 === 0) r(x0, y, w, 1, '#e4d8b8');
  }
  r(14, 42, 36, 6, OUT); r(15, 42, 34, 5, '#a8a8b8'); r(15, 42, 34, 1, '#d0d0dc');   // Steinsockel
  r(34, 34, 10, 14, OUT); r(35, 35, 8, 13, '#9a6232'); r(35, 35, 8, 2, '#b87c40'); r(41, 41, 1, 2, '#ffe14a');   // Tür
  r(27, 22, 6, 6, OUT); r(28, 23, 4, 4, '#8fc4ee'); r(28, 23, 4, 1, '#c4e4fa');   // Fenster
  r(18, 6, 28, 9, OUT); r(20, 4, 24, 3, OUT);                              // Dach-Kappe
  r(19, 7, 26, 7, '#c0503a'); r(21, 5, 22, 3, '#c0503a'); r(21, 5, 22, 1, '#e07a5a'); r(19, 12, 26, 2, '#8a3426');
  const cx = ox + 32 * u, cy = oy + 10 * u;                                // Flügel
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(zeit * 1.1);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = OUT; ctx.fillRect(-u, 0, 2 * u, 27 * u);
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(-0.5 * u, 0, u, 27 * u);
    ctx.fillStyle = OUT; ctx.fillRect(u, 6 * u, 7 * u, 21 * u);
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(1.5 * u, 6.5 * u, 6 * u, 20 * u);
    ctx.fillStyle = '#c8b898';
    for (let k = 10; k < 27; k += 4) ctx.fillRect(1.5 * u, k * u, 6 * u, 0.6 * u);
    ctx.fillRect(4.2 * u, 6.5 * u, 0.6 * u, 20 * u);
  }
  ctx.restore();
  ctx.fillStyle = OUT; ctx.fillRect(cx - 2.5 * u, cy - 2.5 * u, 5 * u, 5 * u);
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(cx - 1.5 * u, cy - 1.5 * u, 3 * u, 3 * u);
}

/** Gewächshaus über seinen 4x3 Feldern: Glas mit weißem Rahmen, drinnen Tomaten und Blumen, Tür in der dritten Spalte. */
export function zeichneGewaechshaus(ctx, ox, oy, T, zeit) {
  const r = pinsel(ctx, ox, oy, T);
  r(0, 46, 64, 3, 'rgba(0,0,0,0.25)');
  r(1, 40, 62, 8, OUT); r(2, 40, 60, 7, '#b8643c');                         // Ziegelsockel
  for (let x = 2; x < 62; x += 6) r(x, 43, 1, 4, '#8a4a32');
  r(2, 40, 60, 1, '#d8845c');
  r(1, 16, 62, 25, OUT);
  r(2, 17, 60, 23, '#bfe4f4');                                             // Glas
  for (const [x, h] of [[6, 10], [14, 14], [22, 9], [46, 12], [54, 15]]) {   // Pflanzen drinnen
    r(x, 40 - h, 5, h, '#3fae4a'); r(x + 1, 40 - h, 3, 2, '#6ad050');
    r(x + 1, 40 - h + 3, 2, 2, (x + h) % 3 ? '#e0394a' : '#f0c030'); r(x + 3, 40 - h + 6, 2, 2, '#e0394a');
  }
  for (let y = 0; y < 13; y++) {                                           // Glasdach als Giebel
    const halb = Math.round(4 + y * 2.3);
    r(32 - halb - 1, 4 + y, halb * 2 + 2, 1, OUT);
    r(32 - halb, 4 + y, halb * 2, 1, '#cfeefa');
  }
  r(31, 3, 2, 14, '#f4f4f4');
  for (const x of [2, 12, 22, 32, 42, 52, 61]) r(x, 17, 1, 23, '#f4f4f4');  // Rahmen
  r(2, 28, 60, 1, '#f4f4f4');
  for (let y = 0; y < 13; y += 4) r(32 - Math.round(4 + y * 2.3), 4 + y, Math.round(4 + y * 2.3) * 2, 1, '#f4f4f4');
  r(34, 30, 10, 18, OUT); r(35, 31, 8, 16, '#d8f2fc'); r(38, 31, 1, 16, '#f4f4f4'); r(41, 39, 1, 2, '#ffe14a');   // Glastür
  const glanz = ((zeit * 12) % 90) - 15;                                   // Lichtreflex wandert über das Glas
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 6; i++) if (glanz + i > 2 && glanz + i < 60) r(glanz + i, 18 + i * 3, 2, 3, '#ffffff');
  ctx.globalAlpha = 1;
}

/** Bienen, die um einen Punkt summen (Imkerei). cx, cy in Pixeln. */
export function zeichneBienen(ctx, cx, cy, T, zeit, anzahl = 4) {
  const u = T / 16;
  for (let i = 0; i < anzahl; i++) {
    const a = zeit * (2 + i * 0.3) + i * 2.1;
    const x = cx + Math.cos(a) * (10 + 4 * Math.sin(zeit + i)) * u;
    const y = cy + Math.sin(a * 1.4) * 6 * u;
    ctx.fillStyle = Math.sin(zeit * 40 + i) > 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)';
    ctx.fillRect(Math.round(x), Math.round(y - u), Math.ceil(2 * u), Math.ceil(u));     // Flügel
    ctx.fillStyle = '#1d1a2e';
    ctx.fillRect(Math.round(x - u), Math.round(y), Math.ceil(3 * u), Math.ceil(2 * u));
    ctx.fillStyle = '#f0c030';
    ctx.fillRect(Math.round(x - u), Math.round(y), Math.ceil(u), Math.ceil(2 * u));
    ctx.fillRect(Math.round(x + u), Math.round(y), Math.ceil(u), Math.ceil(2 * u));
  }
}

/**
 * Karren des Lageristen mit allem, was er geladen hat: Eier, Eisenbarren, Gemüsekorb, Brot, Milch, Wolle, Honig ...
 * ox, oy: Feld, auf dem der Karren steht. dir: wohin der Lagerist läuft (die Deichsel zeigt zu ihm).
 */
export function zeichneKarren(ctx, ox, oy, T, dir, waren = {}, zeit = 0, faehrt = false) {
  const u = T / 16;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  const OUT = '#1d1a2e';
  const seit = dir === 'left' || dir === 'right';
  r(2, 14, 12, 2, 'rgba(0,0,0,0.25)');
  // Deichsel zum Lageristen
  if (dir === 'right') { r(13, 9, 4, 2, OUT); r(13, 9, 3, 1, '#8a5a2e'); }
  if (dir === 'left') { r(-1, 9, 4, 2, OUT); r(0, 9, 3, 1, '#8a5a2e'); }
  if (dir === 'down') { r(6, 13, 1, 4, '#8a5a2e'); r(9, 13, 1, 4, '#8a5a2e'); }
  if (dir === 'up') { r(6, 1, 1, 4, '#8a5a2e'); r(9, 1, 1, 4, '#8a5a2e'); }
  // Kasten
  r(1, 6, 14, 7, OUT); r(2, 7, 12, 5, '#b07a40'); r(2, 7, 12, 1, '#d8a868'); r(2, 10, 12, 1, '#8a5a2e');
  for (const x of [5, 10]) r(x, 7, 1, 5, '#8a5a2e');
  // Räder (drehen sich beim Fahren)
  const dreh = faehrt ? Math.floor(zeit * 8) % 2 : 0;
  for (const x of seit ? [3, 9] : [0, 12]) {
    r(x, 10, 4, 4, OUT); r(x + 1, 11, 2, 2, '#6a4a2a');
    r(x + 1 + dreh, 11 + dreh, 1, 1, '#d8a868');
  }
  // Ladung: bis zu vier Sorten nebeneinander
  const sorten = Object.entries(waren).filter(([, n]) => n > 0).slice(0, 4);
  sorten.forEach(([id, n], i) => {
    const x = 2 + i * 3, y = 6;
    const viel = Math.min(3, Math.ceil(n / 3));
    if (id === 'ei') for (let k = 0; k < viel; k++) { r(x + (k % 2), y - 1 - Math.floor(k / 2), 2, 2, OUT); r(x + (k % 2), y - 1 - Math.floor(k / 2), 2, 1, '#fff8e8'); }
    else if (id === 'eisen') for (let k = 0; k < viel; k++) { r(x - 1, y - 1 - k, 4, 1, OUT); r(x - 1, y - 1 - k, 3, 1, k % 2 ? '#c8d0dc' : '#9aa4b4'); }
    else if (id === 'erz') { r(x, y - 2, 3, 2, OUT); r(x, y - 2, 2, 1, '#8a7a6a'); r(x + 2, y - 1, 1, 1, '#d8a040'); }
    else if (id === 'milch') { r(x, y - 3, 2, 3, OUT); r(x, y - 2, 2, 2, '#f4f4f4'); r(x, y - 3, 2, 1, '#4a7ad8'); }
    else if (id === 'wolle') { r(x - 1, y - 2, 4, 2, OUT); r(x - 1, y - 2, 3, 2, '#f4f0e8'); r(x, y - 3, 2, 1, '#f4f0e8'); }
    else if (id === 'honig') { r(x, y - 3, 3, 3, OUT); r(x, y - 2, 2, 2, '#f0b020'); r(x, y - 3, 3, 1, '#c8a060'); }
    else if (['brot', 'kuchen', 'pfannkuchen', 'honigkuchen', 'trueffelbrot', 'mehl'].includes(id)) { r(x - 1, y - 2, 4, 2, OUT); r(x - 1, y - 2, 3, 2, id === 'mehl' ? '#f4f0e8' : '#c8843a'); r(x, y - 2, 1, 1, '#e8b070'); }
    else if (WARENFARBE[id]) { r(x - 1, y - 2, 4, 2, OUT); r(x - 1, y - 1, 3, 1, '#8a5a2e'); r(x - 1, y - 2, 1, 1, WARENFARBE[id]); r(x + 1, y - 2, 1, 1, WARENFARBE[id]); r(x, y - 3, 1, 1, WARENFARBE[id]); }   // Gemüsekorb
    else { r(x - 1, y - 3, 4, 3, OUT); r(x - 1, y - 3, 3, 3, '#a87040'); r(x - 1, y - 2, 3, 1, '#8a5a2e'); }   // Kiste
  });
}
