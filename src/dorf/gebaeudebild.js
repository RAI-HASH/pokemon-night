// Große, eigene Bilder für Bäckerei, Scheune, Hühner-, Kuh-, Schaf- und Schweinestall, Imkerei und Weberei
// (4 x 3 Felder, wie die Zwergenschmiede).
// In Kunstpixeln: 1 Feld = 16, das Bild ist 64 x 48 und darf nach oben überstehen (Dach, Schornstein, Wetterhahn).
// Die Tür liegt immer in der dritten Spalte (Pixel 32 bis 48), dort drückt man A.
// dach / wand = Farben aus dem Umfärben (ROOFS / WAENDE in src/world/draw.js).

import { ROOFS, WAENDE } from '../world/draw.js';

const OUT = '#1d1a2e';

function pinsel(ctx, ox, oy, T) {
  const u = T / 16;
  return (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
}

/** Satteldach als Treppen-Dreieck: von (x0..x1) unten bei yUnten bis zur Spitze bei yOben, mit Ziegelreihen. */
function giebel(r, x0, x1, yOben, yUnten, t) {
  const mitte = (x0 + x1) / 2, halbUnten = (x1 - x0) / 2, hoehe = yUnten - yOben;
  for (let y = yOben; y <= yUnten; y++) {
    const halb = Math.round(2 + (halbUnten - 2) * ((y - yOben) / hoehe));
    r(mitte - halb - 1, y, halb * 2 + 2, 1, OUT);
    if (y > yOben) r(mitte - halb, y, halb * 2, 1, (y - yOben) % 4 === 0 ? t[2] : (y - yOben) % 4 === 1 ? t[0] : t[1]);
  }
  for (let y = yOben + 4; y < yUnten; y += 4) {                          // Ziegelfugen
    const halb = Math.round(2 + (halbUnten - 2) * ((y - yOben) / hoehe));
    for (let x = Math.round(mitte - halb) + (y % 8 ? 2 : 5); x < mitte + halb - 1; x += 6) r(x, y + 1, 1, 2, t[2]);
  }
  r(x0 - 2, yUnten, x1 - x0 + 4, 3, OUT); r(x0 - 1, yUnten + 1, x1 - x0 + 2, 1, t[3]);   // Traufe
}

/** Holztür mit Rahmen in Spalte 3 (Pixel 32..48), Unterkante bei 47. */
function tuer(r, holz = '#8a5a2e', dunkel = '#5a3a1c', x = 34, w = 12, oben = 30) {
  r(x - 1, oben - 1, w + 2, 48 - oben + 1, OUT);
  r(x, oben, w, 47 - oben, holz);
  for (let i = x + 3; i < x + w; i += 4) r(i, oben, 1, 47 - oben, dunkel);
  r(x + w - 3, oben + 8, 2, 2, '#e0b040');                                // Klinke
}

const schatten = (r) => r(-1, 46, 66, 3, 'rgba(0,0,0,0.28)');

/**
 * Bäckerei: Fachwerkhaus mit Schaufenster voller Brote, Markise, Brezel-Schild und gemauertem Backofen-Schornstein.
 * ofen: 0..1 wie stark der Ofen glüht (stärker, wenn der Bäcker arbeitet).
 */
export function zeichneBaeckerei(ctx, ox, oy, T, zeit, { dach = 'Yellow', wand = 'creme', ofen = 0.4 } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Yellow, w = WAENDE[wand] ?? WAENDE.creme;
  const flacker = Math.sin(zeit * 9) * 0.5 + Math.sin(zeit * 5.3) * 0.5;
  schatten(r);
  r(48, -12, 10, 28, OUT); r(49, -11, 8, 27, '#a85a3a');                  // Backofen-Schornstein aus Ziegeln
  for (let y = -10; y < 16; y += 3) { r(49, y, 8, 1, '#7a3a24'); r(y % 6 ? 51 : 54, y + 1, 1, 2, '#7a3a24'); }
  r(47, -14, 12, 3, OUT); r(48, -13, 10, 1, '#5a3a2a');
  r(50, -13, 6, 1, ofen + flacker * 0.2 > 0.5 ? '#ffb040' : '#c86a30');
  giebel(r, 0, 64, -4, 18, t);
  r(24, 4, 16, 10, OUT); r(25, 5, 14, 8, w[0]); r(26, 6, 5, 6, '#3a2a40'); r(33, 6, 5, 6, '#3a2a40');   // Giebelfenster
  r(26, 6, 5, 1, '#8ab0d8'); r(33, 6, 5, 1, '#8ab0d8');
  r(0, 20, 64, 28, OUT); r(1, 21, 62, 26, w[0]);                           // Fachwerk-Wand
  for (const x of [1, 20, 31, 49, 62]) r(x, 21, 2, 26, '#6a4424');
  r(1, 21, 62, 2, '#6a4424'); r(1, 33, 62, 2, '#6a4424');
  r(3, 23, 1, 10, '#6a4424'); r(18, 23, 1, 10, '#6a4424');                 // Streben
  for (let i = 0; i < 10; i++) { r(4 + i * 1.4, 23 + i, 1, 1, '#6a4424'); r(17 - i * 1.4, 23 + i, 1, 1, '#6a4424'); }
  r(1, 44, 62, 3, w[1]);                                                   // Sockel
  r(4, 25, 26, 4, OUT);                                                    // Markise rot-weiß gestreift
  for (let x = 5; x < 29; x += 4) { r(x, 26, 2, 3, '#d8403a'); r(x + 2, 26, 2, 3, '#fff4e0'); }
  for (let x = 5; x < 29; x += 4) r(x + 1, 29, 2, 1, '#d8403a');
  r(5, 30, 24, 13, OUT); r(6, 31, 22, 11, '#4a3020');                      // Schaufenster mit Broten
  r(6, 31, 22, 1, '#8ab0d8'); r(16, 31, 1, 11, OUT);
  const glanz = 0.15 + ofen * 0.25 + flacker * 0.05;
  ctx.globalAlpha = glanz; r(6, 32, 22, 10, '#ffb860'); ctx.globalAlpha = 1;
  r(7, 37, 7, 3, '#c8884c'); r(8, 36, 5, 1, '#e0a868'); r(9, 38, 1, 1, '#8a5a2e'); r(12, 38, 1, 1, '#8a5a2e');   // Laib
  r(18, 38, 8, 2, '#d89a50'); r(19, 37, 6, 1, '#f0c070');                  // Baguette
  r(19, 33, 3, 3, '#f4c8d8'); r(23, 33, 3, 3, '#f0c070'); r(20, 33, 1, 1, '#e8384a');   // Törtchen
  r(4, 42, 26, 2, OUT); r(5, 42, 24, 1, '#a07040');
  tuer(r, '#9a6a3e', '#6a4424', 34, 12, 29);
  r(37, 32, 6, 5, OUT); r(38, 33, 4, 3, '#8ab0d8');                        // Türfenster
  r(52, 22, 1, 3, OUT);                                                    // Brezel-Schild am Ausleger
  r(50, 22, 12, 1, OUT);
  const schw = Math.round(Math.sin(zeit * 1.6) * 0.6);
  r(51 + schw, 25, 10, 9, OUT); r(52 + schw, 26, 8, 7, '#e8c070');
  r(53 + schw, 27, 6, 1, '#a86a30'); r(53 + schw, 27, 1, 4, '#a86a30'); r(58 + schw, 27, 1, 4, '#a86a30');
  r(54 + schw, 30, 4, 1, '#a86a30'); r(55 + schw, 28, 2, 2, '#a86a30');
  r(53, 41, 6, 6, OUT); r(54, 42, 4, 4, '#a87040');                        // Mehlsack
  r(54, 42, 4, 1, '#f4f0e8');
}

/** Scheune (Farmhaus): Holzbretter, großes Scheunentor mit Kreuzstreben, Heuboden mit Heu, Wetterhahn auf dem First. */
export function zeichneScheune(ctx, ox, oy, T, zeit, { dach = 'Red', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Red, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  r(31, -16, 2, 8, OUT);                                                    // Wetterhahn, dreht sich leicht
  const dreh = Math.sin(zeit * 0.7) > 0 ? 1 : -1;
  r(28, -18, 8, 1, OUT); r(31 - dreh, -21, 4, 4, OUT); r(32 - dreh, -20, 2, 2, '#e0b040'); r(30 + dreh * 3, -19, 2, 2, OUT);
  giebel(r, -2, 66, -8, 16, t);                                              // breites Scheunendach
  r(24, -1, 16, 15, OUT); r(25, 0, 14, 14, '#2a1a12');                      // Heuboden-Luke mit Heu
  r(25, 8, 14, 6, '#e8c860'); r(26, 6, 4, 2, '#e8c860'); r(32, 5, 5, 3, '#e8c860'); r(27, 9, 1, 3, '#b89838'); r(34, 10, 1, 3, '#b89838');
  r(22, 13, 20, 2, OUT); r(23, 13, 18, 1, '#8a5a2e');
  r(0, 18, 64, 30, OUT);                                                    // Bretterwand
  r(1, 19, 62, 28, w[0]);
  for (let x = 1; x < 63; x += 5) { r(x, 19, 1, 28, w[1]); r(x + 2, 22 + (x % 3) * 6, 1, 1, w[1]); }
  r(1, 19, 62, 1, w[2]); r(1, 44, 62, 3, '#5a3a1c');
  r(26, 23, 28, 25, OUT);                                                   // großes Scheunentor (Tür in Spalte 3)
  r(27, 24, 13, 23, '#c84a32'); r(41, 24, 12, 23, '#c84a32');
  r(40, 24, 1, 23, OUT);
  for (const [x0, x1] of [[27, 40], [41, 53]]) {                            // weiße Rahmen und Kreuzstreben
    r(x0, 24, x1 - x0, 1, '#f4ece0'); r(x0, 46, x1 - x0, 1, '#f4ece0'); r(x0, 24, 1, 23, '#f4ece0'); r(x1 - 1, 24, 1, 23, '#f4ece0');
    for (let i = 0; i < 21; i++) { const a = Math.round(x0 + 1 + i * (x1 - x0 - 2) / 21); r(a, 25 + i, 1, 1, '#f4ece0'); r(x1 - 2 - (a - x0 - 1), 25 + i, 1, 1, '#f4ece0'); }
  }
  r(38, 34, 1, 3, '#e0b040'); r(42, 34, 1, 3, '#e0b040');                   // Griffe
  r(5, 25, 14, 10, OUT); r(6, 26, 12, 8, '#3a2a40'); r(6, 26, 12, 1, '#8ab0d8'); r(11, 26, 1, 8, OUT); r(6, 30, 12, 1, OUT);   // Fenster
  r(4, 35, 16, 2, OUT); r(5, 35, 14, 1, '#a07040');
  r(4, 38, 10, 8, OUT); r(5, 39, 8, 6, '#e8c860'); r(5, 41, 8, 1, '#b89838'); r(5, 43, 8, 1, '#b89838');   // Heuballen
  r(56, 30, 1, 17, OUT); r(57, 32, 4, 1, OUT); r(60, 30, 1, 17, OUT);       // Mistgabel an der Wand
}

/** Hühnerstall: Hühnerhaus auf Pfählen mit Rampe, Nestkästen mit Eiern, kleines rundes Fenster und Körnerschale. */
export function zeichneHuehnerstall(ctx, ox, oy, T, zeit, { dach = 'Red', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Red, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, 2, 62, -2, 16, t);
  r(28, 4, 8, 8, OUT); r(29, 5, 6, 6, '#3a2a40'); r(30, 6, 2, 2, '#8ab0d8');  // rundes Giebelfenster
  r(4, 18, 56, 20, OUT); r(5, 19, 54, 18, w[0]);                              // Häuschen
  for (let x = 5; x < 59; x += 6) r(x, 19, 1, 18, w[1]);
  r(5, 19, 54, 1, w[2]);
  for (const x of [6, 18]) {                                                  // Nestkästen mit Stroh und Eiern
    r(x, 23, 10, 9, OUT); r(x + 1, 24, 8, 7, '#2a1a12'); r(x + 1, 28, 8, 3, '#e8c860');
    r(x + 3, 27, 3, 3, '#f8f4e8'); r(x + 3, 27, 1, 1, '#ffffff');
  }
  r(4, 37, 56, 3, OUT); r(5, 37, 54, 1, '#8a5a2e');                           // Boden des Hauses
  for (const x of [6, 26, 54]) { r(x, 40, 4, 8, OUT); r(x + 1, 40, 2, 7, '#7a4a24'); }   // Pfähle
  r(34, 26, 12, 12, OUT); r(35, 27, 10, 11, '#2a1a12');                       // Hühnerluke (Tür in Spalte 3)
  r(35, 27, 10, 1, '#8a5a2e');
  for (let i = 0; i < 9; i++) r(36 + Math.round(i * 0.9), 38 + i, 9, 1, i % 3 ? '#a87040' : OUT);   // Rampe mit Sprossen
  const nick = Math.floor(zeit * 2) % 4 === 0 ? 1 : 0;                        // Huhn schaut aus der Luke
  r(37, 31 + nick, 6, 6, OUT); r(38, 32 + nick, 4, 4, '#ffffff'); r(39, 31 + nick, 2, 1, '#e8384a');
  r(42, 33 + nick, 2, 1, '#f0a020'); r(40, 33 + nick, 1, 1, OUT);
  r(48, 24, 8, 8, OUT); r(49, 25, 6, 6, '#e8c860'); r(49, 25, 6, 1, '#fff0a0');   // Schild mit Ei
  r(51, 26, 2, 4, '#f8f4e8'); r(50, 27, 4, 2, '#f8f4e8');
  r(12, 43, 12, 4, OUT); r(13, 43, 10, 2, '#8a8a98'); r(14, 43, 8, 1, '#e8c860');   // Körnerschale
}

/** Kuhstall: Steinsockel, Holz darüber, halb offene Stalltür mit neugieriger Kuh, Milchkannen und Heuraufe. */
export function zeichneKuhstall(ctx, ox, oy, T, zeit, { dach = 'Brown', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Brown, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, -2, 66, -6, 16, t);
  r(26, 0, 12, 10, OUT); r(27, 1, 10, 8, '#2a1a12');                          // Heuluke
  r(27, 5, 10, 4, '#e8c860'); r(29, 3, 4, 2, '#e8c860');
  r(0, 18, 64, 30, OUT);
  r(1, 19, 62, 16, w[0]);                                                      // Holz oben
  for (let x = 1; x < 63; x += 5) r(x, 19, 1, 16, w[1]);
  r(1, 19, 62, 1, w[2]);
  r(1, 35, 62, 12, '#8a8a98');                                                 // Steinsockel
  for (let y = 35, z = 0; y < 47; y += 4, z++) { r(1, y, 62, 1, '#a8a8b6'); for (let x = (z % 2) * 4 + 3; x < 62; x += 8) r(x, y, 1, 4, '#6a6a78'); }
  r(5, 23, 14, 9, OUT); r(6, 24, 12, 7, '#3a2a40'); r(6, 24, 12, 1, '#8ab0d8'); r(12, 24, 1, 7, OUT);   // Stallfenster
  r(32, 24, 18, 24, OUT);                                                      // Stalltür: oben offen, unten zu
  r(33, 25, 16, 10, '#2a1a12');
  const kopf = Math.sin(zeit * 0.9) > 0.3 ? 1 : 0;                            // Kuh schaut heraus und kaut
  r(35, 27 + kopf, 12, 9, OUT); r(36, 28 + kopf, 10, 7, '#f4f0e8');
  r(36, 28 + kopf, 4, 3, '#2a2a30'); r(43, 30 + kopf, 3, 3, '#2a2a30');        // Flecken
  r(34, 27 + kopf, 3, 2, OUT); r(45, 27 + kopf, 3, 2, OUT);                    // Ohren
  r(38, 30 + kopf, 1, 1, OUT); r(43, 30 + kopf, 1, 1, OUT);                    // Augen
  r(37, 33 + kopf, 8, 3, '#f0a8b0'); r(39, 34 + kopf, 1, 1, OUT); r(42, 34 + kopf, 1, 1, OUT);   // Schnauze
  r(33, 35, 16, 12, '#9a6a3e'); r(33, 35, 16, 1, '#c8904c');                   // untere Tür
  for (let i = 0; i < 11; i++) r(34 + Math.round(i * 1.3), 36 + i, 2, 1, '#6a4424');
  r(46, 40, 2, 2, '#e0b040');
  r(53, 37, 6, 10, OUT); r(54, 38, 4, 8, '#c8c8d4'); r(54, 38, 1, 8, '#e8e8f0'); r(53, 36, 6, 2, OUT);   // Milchkannen
  r(58, 39, 5, 8, OUT); r(59, 40, 3, 6, '#b8b8c4');
  r(3, 39, 14, 8, OUT); r(4, 40, 12, 6, '#e8c860'); r(4, 42, 12, 1, '#b89838');   // Heuballen
  r(22, 22, 8, 8, OUT); r(23, 23, 6, 6, '#e8e0d0'); r(24, 24, 4, 4, '#ffffff'); r(25, 25, 2, 2, '#4a90e2');   // Schild mit Milch
}

/** Imkerei: Holzhaus mit Strohdach-Optik, Wabenfenster, Honigtöpfe im Regal und drei Bienenkörbe davor. */
export function zeichneImkerei(ctx, ox, oy, T, zeit, { dach = 'Yellow', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Yellow, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, 2, 62, -2, 16, t);
  for (let y = 3; y < 16; y += 3) { const halb = Math.round(2 + 28 * (y + 2) / 18) - 2; r(32 - halb, y, halb * 2, 1, 'rgba(90,60,20,0.25)'); }   // Halme (nur auf dem Dach)
  r(0, 18, 64, 30, OUT); r(1, 19, 62, 28, w[0]);
  for (let x = 1; x < 63; x += 6) r(x, 19, 1, 28, w[1]);
  r(1, 19, 62, 1, w[2]); r(1, 44, 62, 3, '#5a3a1c');
  r(5, 23, 18, 12, OUT); r(6, 24, 16, 10, '#3a2a18');                        // Wabenfenster
  for (let y = 25, z = 0; y < 33; y += 3, z++) for (let x = 7 + (z % 2) * 2; x < 21; x += 4) { r(x, y, 3, 2, '#f0b020'); r(x, y, 1, 1, '#ffe070'); }
  r(4, 35, 20, 2, OUT); r(5, 35, 18, 1, '#a07040');
  for (const x of [6, 12, 18]) { r(x, 38, 5, 5, OUT); r(x + 1, 39, 3, 3, '#f0b020'); r(x, 37, 5, 2, '#e8e0d0'); }   // Honigtöpfe
  tuer(r, '#a87040', '#7a4a24', 34, 12, 28);
  r(36, 30, 8, 6, OUT); r(37, 31, 6, 4, '#f0b020'); r(38, 32, 2, 1, '#ffe070');   // Waben-Schild an der Tür
  for (const [x, y] of [[50, 30], [53, 38], [48, 39]]) {                       // Bienenkörbe
    r(x, y, 10, 9, OUT); r(x + 1, y + 1, 8, 7, '#d8a040');
    for (let i = y + 2; i < y + 8; i += 2) r(x + 1, i, 8, 1, '#a87028');
    r(x + 4, y + 6, 2, 2, OUT);
  }
  for (let i = 0; i < 4; i++) {                                               // Bienen
    const bx = 52 + Math.sin(zeit * 3 + i * 1.7) * 7, by = 26 + Math.cos(zeit * 4 + i * 2.3) * 5;
    r(bx, by, 2, 1, '#f0c020'); r(bx + 1, by, 1, 1, OUT);
  }
}

/** Schafstall: runder Stall aus Feldsteinen und Holz, Wollballen, Schaf-Schild und ein Spinnrad unter dem Vordach. */
export function zeichneSchafstall(ctx, ox, oy, T, zeit, { dach = 'Blue', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Blue, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, -2, 66, -4, 16, t);
  r(26, 2, 12, 10, OUT); r(27, 3, 10, 8, '#f4f0e8'); r(28, 5, 3, 3, '#ffffff'); r(33, 4, 3, 3, '#ffffff'); r(29, 8, 1, 1, OUT); r(34, 8, 1, 1, OUT);   // Schaf-Schild
  r(0, 18, 64, 30, OUT);
  r(1, 19, 62, 14, w[0]); for (let x = 1; x < 63; x += 5) r(x, 19, 1, 14, w[1]); r(1, 19, 62, 1, w[2]);
  r(1, 33, 62, 14, '#9a948a');                                                // Feldsteine
  for (const [x, y, ww] of [[2, 34, 7], [10, 35, 6], [17, 34, 8], [26, 35, 5], [51, 34, 6], [58, 35, 4], [3, 40, 6], [11, 41, 8], [20, 40, 6], [50, 41, 7], [58, 40, 4]]) { r(x, y, ww, 4, '#b8b2a6'); r(x, y + 3, ww, 1, '#78726a'); }
  r(5, 22, 16, 9, OUT); r(6, 23, 14, 7, '#3a2a40'); r(6, 23, 14, 1, '#8ab0d8'); r(13, 23, 1, 7, OUT);
  tuer(r, '#8a5a2e', '#5a3a1c', 34, 12, 26);
  for (const [x, y] of [[6, 39], [14, 41]]) { r(x, y, 9, 7, OUT); r(x + 1, y + 1, 7, 5, '#f4f0e8'); r(x + 2, y + 2, 2, 2, '#ffffff'); }   // Wollballen
  const dreh = zeit * 3;                                                       // Spinnrad
  r(52, 30, 9, 9, OUT); r(53, 31, 7, 7, '#a87040'); r(55, 33, 3, 3, '#5a3a1c');
  r(56 + Math.round(Math.cos(dreh) * 3), 34 + Math.round(Math.sin(dreh) * 3), 1, 1, '#f0e0b0');
  r(55, 39, 2, 8, OUT); r(51, 45, 10, 2, OUT);
}

/** Schweinestall: niedriger Stall mit Schlammpfütze, Futtertrog, rundem Fenster und Schwein-Schild. */
export function zeichneSchweinestall(ctx, ox, oy, T, zeit, { dach = 'Brown', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Brown, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, 0, 64, 2, 18, t);
  r(0, 20, 64, 28, OUT); r(1, 21, 62, 26, w[0]);
  for (let x = 1; x < 63; x += 5) r(x, 21, 1, 26, w[1]);
  r(1, 21, 62, 1, w[2]); r(1, 44, 62, 3, '#5a3a1c');
  r(7, 24, 12, 12, OUT); r(8, 25, 10, 10, '#3a2a40'); r(9, 26, 4, 3, '#8ab0d8'); r(12, 25, 1, 10, OUT); r(8, 29, 10, 1, OUT);   // Fenster
  r(24, 6, 16, 11, OUT); r(25, 7, 14, 9, '#f0a8b0');                           // Schwein-Schild
  r(29, 10, 6, 4, '#e07888'); r(30, 11, 1, 1, OUT); r(33, 11, 1, 1, OUT); r(27, 8, 2, 1, OUT); r(35, 8, 2, 1, OUT);
  tuer(r, '#8a5a2e', '#5a3a1c', 34, 12, 28);
  r(2, 41, 24, 6, '#6a4a2a'); r(4, 40, 20, 1, '#6a4a2a');                      // Schlammpfütze
  r(6, 42, 5, 1, '#8a6a40'); r(15, 43, 6, 1, '#8a6a40');
  const blub = Math.floor(zeit * 1.5) % 3;
  if (blub === 0) r(18, 41, 2, 1, '#9a7a50');
  r(48, 40, 14, 6, OUT); r(49, 41, 12, 3, '#a87040'); r(50, 41, 10, 1, '#e8c070'); r(51, 42, 3, 1, '#f08a30');   // Futtertrog
}

/** Weberei: hohes Fachwerkhaus mit großem Fenster, in dem der Webstuhl steht, Stoffbahnen und Garnrollen. */
export function zeichneWeberei(ctx, ox, oy, T, zeit, { dach = 'Purple', wand = 'creme' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Purple, w = WAENDE[wand] ?? WAENDE.creme;
  schatten(r);
  giebel(r, 0, 64, -8, 16, t);
  r(26, -2, 12, 12, OUT); r(27, -1, 10, 10, '#3a2a40'); r(27, -1, 10, 1, '#8ab0d8'); r(31, -1, 1, 10, OUT); r(27, 4, 10, 1, OUT);   // Giebelfenster
  r(0, 18, 64, 30, OUT); r(1, 19, 62, 28, w[0]);
  for (const x of [1, 24, 31, 49, 62]) r(x, 19, 2, 28, '#5a3a48');
  r(1, 19, 62, 2, '#5a3a48'); r(1, 32, 62, 2, '#5a3a48'); r(1, 44, 62, 3, w[1]);
  r(4, 22, 18, 21, OUT); r(5, 23, 16, 19, '#3a2a40');                          // großes Fenster mit Webstuhl
  r(6, 24, 14, 1, '#8ab0d8');
  r(7, 26, 12, 2, '#8a5a2e'); r(7, 38, 12, 2, '#8a5a2e'); r(7, 26, 1, 14, '#8a5a2e'); r(18, 26, 1, 14, '#8a5a2e');
  const schuss = Math.floor(zeit * 2) % 6;
  for (let y = 28; y < 38; y++) r(8, y, 10, 1, y - 28 < 10 - schuss ? (y % 2 ? '#a45ac8' : '#e070a8') : 'rgba(240,230,210,0.5)');
  for (let x = 8; x < 18; x += 2) r(x, 28, 1, 10, 'rgba(255,255,255,0.25)');
  tuer(r, '#7a4a5a', '#4a2a38', 34, 12, 30);
  for (const [x, c] of [[51, '#e070a8'], [55, '#4a7ad8'], [59, '#3fae4a']]) { r(x, 22, 3, 20, OUT); r(x + 1, 23, 1, 18, c); }   // Stoffbahnen
  r(50, 21, 12, 2, OUT);
  for (const [x, c] of [[51, '#f0c030'], [56, '#e0394a']]) { r(x, 42, 5, 5, OUT); r(x + 1, 43, 3, 3, c); r(x + 2, 44, 1, 1, '#ffffff'); }   // Garnrollen
}

/** Waffenhaus: Steinhaus mit Waffenständer, Schild und Bannern. Hier verwaltet man Waffen, Fähigkeiten und Outfits. */
export function zeichneWaffenhaus(ctx, ox, oy, T, zeit, { dach = 'Stone', wand = 'stein' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Stone, w = WAENDE[wand] ?? WAENDE.stein ?? WAENDE.creme;
  schatten(r);
  giebel(r, 0, 64, -6, 16, t);
  r(28, -1, 8, 8, OUT); r(29, 0, 6, 6, '#d8a830'); r(31, 1, 2, 4, '#9aa4b4'); r(30, 2, 4, 1, '#9aa4b4');   // Schwert-Wappen im Giebel
  r(0, 18, 64, 30, OUT); r(1, 19, 62, 28, w[0]);
  for (let y = 22; y < 46; y += 5) for (let x = 1 + ((y / 5) % 2) * 4; x < 62; x += 8) r(x, y, 1, 3, w[1]);   // Steinfugen
  for (let y = 21; y < 46; y += 5) r(1, y, 62, 1, w[1]);
  // Banner links und rechts der Tür
  const weh = Math.round(Math.sin(zeit * 2) * 0.6);
  for (const [x, c] of [[25, '#b02a2a'], [48, '#2f55b0']]) { r(x, 20, 7, 18, OUT); r(x + 1, 21, 5, 15 + weh, c); r(x + 2, 24, 3, 3, '#e8c040'); r(x + 1, 36 + weh, 2, 1, c); r(x + 4, 36 + weh, 2, 1, c); }
  // Waffenständer im Fenster: Schwert, Axt, Stab
  r(3, 22, 20, 20, OUT); r(4, 23, 18, 18, '#2a2232');
  r(5, 24, 16, 1, '#8ab0d8');
  r(7, 26, 2, 12, '#d8e0ea'); r(6, 34, 4, 1, '#e8c040'); r(7, 35, 2, 4, '#5a3a1a');                      // Schwert
  r(12, 26, 2, 14, '#8a5a2e'); r(10, 26, 4, 5, '#9aa4b4'); r(10, 26, 1, 5, '#d8e0ea');                   // Axt
  r(17, 27, 1, 13, '#6a4a2a'); r(16, 25, 3, 3, '#9a7cff');                                                // Stab mit Kristall
  if (Math.sin(zeit * 3) > 0.3) r(17, 25, 1, 1, '#ffffff');
  r(4, 40, 18, 1, '#5a3a1a');
  tuer(r, '#5a4a3a', '#3a2a1a', 34, 12, 30);
  // Schild über der Tür
  r(36, 22, 8, 7, OUT); r(37, 23, 6, 5, '#9aa4b4'); r(38, 24, 4, 3, '#b02a2a'); r(39, 28, 2, 1, OUT);
  // Fass mit Speeren rechts
  r(55, 32, 8, 14, OUT); r(56, 33, 6, 12, '#8a5a2e'); r(56, 36, 6, 1, '#5a3a1a'); r(56, 41, 6, 1, '#5a3a1a');
  for (const x of [57, 60]) { r(x, 22, 1, 11, '#6a4a2a'); r(x - 1, 20, 3, 3, '#d8e0ea'); }
}

/** Magierturm: runder Steinturm mit spitzem Dach, leuchtenden Fenstern und schwebender Kugel. Hier wertet der Zauberer auf. */
export function zeichneMagierturm(ctx, ox, oy, T, zeit) {
  const r = pinsel(ctx, ox, oy, T);
  const puls = 0.5 + 0.5 * Math.sin(zeit * 2.5);
  schatten(r);
  // Anbau links (kleines Studierzimmer)
  r(0, 26, 22, 22, OUT); r(1, 27, 20, 20, '#5a5868'); for (let y = 31; y < 46; y += 5) r(1, y, 20, 1, '#46445a');
  r(-1, 22, 24, 5, OUT); r(0, 23, 22, 3, '#3a2a6a'); r(0, 23, 22, 1, '#5a4a9a');
  r(5, 31, 10, 9, OUT); r(6, 32, 8, 7, `rgba(200,140,255,${0.55 + puls * 0.4})`); r(10, 32, 1, 7, OUT); r(6, 35, 8, 1, OUT);
  // Turm
  r(22, 0, 36, 48, OUT); r(23, 1, 34, 46, '#6a6878');
  r(23, 1, 6, 46, '#8a889a'); r(51, 1, 6, 46, '#4e4c5e');                 // rund: Licht links, Schatten rechts
  for (let y = 5; y < 46; y += 6) for (let x = 24 + ((y / 6) % 2) * 5; x < 56; x += 10) r(x, y, 1, 3, '#4e4c5e');
  for (let y = 4; y < 46; y += 6) r(23, y, 34, 1, '#5a5868');
  // Spitzdach
  for (let y = -34; y <= 0; y++) {
    const halb = Math.round(3 + 18 * ((y + 34) / 34));
    r(40 - halb - 1, y, halb * 2 + 2, 1, OUT);
    if (y > -34) r(40 - halb, y, halb * 2, 1, (y + 34) % 6 === 0 ? '#2a1a50' : y % 2 ? '#3a2a6a' : '#4a3a8a');
  }
  r(17, 0, 46, 3, OUT); r(18, 1, 44, 1, '#e8c040');
  // Sterne auf dem Dach
  for (const [x, y] of [[36, -16], [44, -8], [33, -4], [41, -24]]) { r(x, y, 1, 1, Math.sin(zeit * 3 + x) > 0 ? '#ffe890' : '#8a7ad8'); }
  // schwebende Kugel über der Spitze
  const k = Math.round(Math.sin(zeit * 2) * 2);
  r(37, -44 + k, 6, 6, OUT); r(38, -43 + k, 4, 4, '#c89aff'); r(38, -43 + k, 2, 2, '#ffffff');
  ctx.globalAlpha = 0.25 + puls * 0.3; r(35, -46 + k, 10, 10, '#c89aff'); ctx.globalAlpha = 1;
  // Fenster (leuchten violett)
  for (const [x, y] of [[37, 8], [27, 16], [47, 16]]) { r(x - 1, y - 1, 8, 11, OUT); r(x, y, 6, 9, `rgba(180,120,255,${0.6 + puls * 0.4})`); r(x, y, 6, 1, '#e8d8ff'); r(x + 3, y, 1, 9, OUT); }
  // Runen am Turm
  ctx.globalAlpha = 0.4 + puls * 0.6;
  for (const [x, y] of [[26, 30], [53, 30], [26, 38], [53, 38]]) { r(x, y, 2, 1, '#c89aff'); r(x, y + 1, 1, 2, '#c89aff'); }
  ctx.globalAlpha = 1;
  tuer(r, '#3a2a6a', '#2a1a50', 34, 12, 30);
  r(34, 29, 12, 1, '#e8c040');
}

/** Lagerhaus: große Holzhalle mit Flügeltor, Kisten, Säcken und Fässern davor, Kran am Giebel. */
export function zeichneLagerhaus(ctx, ox, oy, T, zeit, { dach = 'Brown', wand = 'holz' } = {}) {
  const r = pinsel(ctx, ox, oy, T);
  const t = ROOFS[dach] ?? ROOFS.Brown, w = WAENDE[wand] ?? WAENDE.holz;
  schatten(r);
  giebel(r, -2, 66, -10, 16, t);
  r(28, -4, 8, 8, OUT); r(29, -3, 6, 6, '#3a2a1a'); r(29, -3, 6, 1, '#8a6a4a');   // Luke im Giebel
  r(36, -6, 14, 2, OUT); r(37, -5, 12, 1, '#8a5a2e'); r(47, -4, 1, 8, '#4a3a2a');   // Kranbalken mit Seil
  const sw = Math.round(Math.sin(zeit * 1.5));
  r(45 + sw, 4, 5, 4, OUT); r(46 + sw, 5, 3, 2, '#c8a060');                       // hängender Sack
  r(0, 18, 64, 30, OUT); r(1, 19, 62, 28, w[0]);
  for (let x = 5; x < 62; x += 5) r(x, 19, 1, 28, w[1]);                           // Bretter
  r(1, 19, 62, 2, w[2]); r(1, 44, 62, 3, w[1]);
  // großes Flügeltor (die Tür liegt in Spalte 3)
  r(30, 24, 20, 24, OUT); r(31, 25, 18, 22, '#6a4a2a'); r(40, 25, 1, 22, OUT);
  for (const y of [28, 36, 44]) r(31, y, 18, 1, '#4a3a1a');
  r(31, 25, 9, 1, '#8a6a4a'); r(41, 25, 8, 1, '#8a6a4a');
  r(37, 34, 2, 2, '#e0b040'); r(42, 34, 2, 2, '#e0b040');
  // Kisten und Säcke links, Fässer rechts
  for (const [x, y, c] of [[3, 36, '#a87040'], [11, 36, '#b88050'], [7, 28, '#a87040']]) { r(x, y, 9, 9, OUT); r(x + 1, y + 1, 7, 7, c); r(x + 1, y + 4, 7, 1, '#6a4a2a'); r(x + 4, y + 1, 1, 7, '#6a4a2a'); }
  r(20, 38, 8, 8, OUT); r(21, 39, 6, 7, '#e8dcc0'); r(22, 38, 4, 1, '#c8b898'); r(23, 41, 2, 2, '#c8a040');   // Mehlsack
  for (const x of [52, 58]) { r(x - 1, 33, 8, 13, OUT); r(x, 34, 6, 11, '#8a5a2e'); r(x, 37, 6, 1, '#4a3a2a'); r(x, 42, 6, 1, '#4a3a2a'); }
  r(53, 30, 4, 3, OUT); r(54, 31, 2, 1, '#f0b020');                                // Honigtopf obendrauf
}

/** Für dorfleben.js: welches Bild zu welchem Gebäude gehört. */
export const GEBAEUDE_BILDER = {
  baeckerei: zeichneBaeckerei,
  scheune: zeichneScheune,
  huehnerstall: zeichneHuehnerstall,
  kuhstall: zeichneKuhstall,
  imkerei: zeichneImkerei,
  schafweide: zeichneSchafstall,
  schweinestall: zeichneSchweinestall,
  weberei: zeichneWeberei,
  waffenhaus: zeichneWaffenhaus,
  magierturm: zeichneMagierturm,
  lagerhaus: zeichneLagerhaus,
};
