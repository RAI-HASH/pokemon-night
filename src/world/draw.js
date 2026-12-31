// Zeichnet Felder, Spieler und Figuren im Pixel-Look (selbst gemalt, kein Original-Material).
//
// Jedes Feld wird auf einem 16x16-Raster gedacht; "u" rechnet das auf die echte Feldgröße um.
// Der Stil: dunkle Umrisse, drei Farbtöne pro Fläche (hell, mittel, dunkel), Licht kommt von oben links.

import { pilzAuf, PILZ_FARBEN } from './nachtlicht.js';
import { zeichneOutfit } from './outfitbild.js';
import { zeichneDeko, DEKO_BILDER } from '../dorf/dekobild.js';
import { zeichneMoebel, MOEBEL_BILDER } from '../dorf/moebelbild.js';
import { zeichneTempel, TEMPEL_BILDER } from './tempelbild.js';
import { zeichneBurg, BURG_BILDER } from '../dorf/burgbild.js';
import { zeichnePalast, PALAST_BILDER } from './palastbild.js';
import { zeichneStadtmauer, MAUER_BILDER } from './stadtmauerbild.js';
import { zeichneZierde, ZIERDE_BILDER } from './zierdebild.js';
import { TAPETEN, BOEDEN } from '../../data/dorf/moebel.js';

const hash = (x, y) => (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0;
const OUT = '#1d1a2e';   // gemeinsame Umrissfarbe
// Grundfarbe der Böden (für runde Ecken an Wegen und Ufern)
const BODEN_FARBE = { path: '#dcc48e', caveFloor: '#4c4660', grass: '#6cc04a', flower: '#6cc04a', tallgrass: '#2c7c2e', forestFloor: '#3f8a3a', sand: '#f0dca0', snow: '#eaf3fc', deepSnow: '#dce9f6', ash: '#5a4e54' };
// Sprungkanten: Rand, Rand hell, Kante, Kante hell, Kante dunkel, Kerben – je nach Boden
const KANTE_FARBEN = {
  grass: ['#3f8a30', '#8bdc66', '#a8743c', '#d0a060', '#6e4420', '#8a5a2c'],
  snow: ['#c8dcf0', '#ffffff', '#8fa4c0', '#b8c8de', '#5e6e8a', '#7a8aa6'],
  sand: ['#d8c080', '#fff2c8', '#b8925a', '#d8b078', '#7a5a30', '#9a7444'],
  ash: ['#4a3e44', '#7a6c72', '#3a3034', '#5a4e54', '#1e181c', '#2e2428'],
};
KANTE_FARBEN.deepSnow = KANTE_FARBEN.snow;
const ECKE = [5, 3, 2, 1];   // Viertelkreis: so viele Pixel Boden in den ersten Zeilen ab der Ecke

// Dachfarben: [hell, mittel, dunkel, ganz dunkel]
export const ROOFS = {
  Green: ['#8be86e', '#3fae4a', '#26762f', '#144a1e'],
  Blue: ['#7aa3f2', '#3d6fd0', '#27479a', '#182c64'],
  Yellow: ['#f6d870', '#e0b030', '#a8801c', '#6e5210'],
  Purple: ['#c4a4f8', '#7a52c8', '#4e2f94', '#2e1a5e'],
  Red: ['#f49a8a', '#d0503a', '#983424', '#5a1c14'],
  Brown: ['#d8b088', '#9a6a3e', '#6a4424', '#3e2614'],
  Stone: ['#c8c8d4', '#8a8a9c', '#5e5e70', '#363644'],
};

/** Dachfarben im Abenteuer (alte Dörfer): Moos-Schindeln, Schiefer, Stroh, Dunkelschiefer, Ton, Holz, Stein. Schlüssel wie ROOFS. */
export const MA_DACH = {
  Green: ['#94b46a', '#6a8a48', '#48663a', '#2c4024'],
  Blue: ['#94a2b6', '#68768e', '#48546a', '#2c3444'],
  Yellow: ['#e8c878', '#c09a48', '#8e6e2c', '#5e4818'],
  Purple: ['#a292b0', '#76668a', '#524566', '#30283e'],
  Red: ['#dc8a68', '#ae5a3e', '#7e3c28', '#4c2218'],
  Brown: ['#b89068', '#886644', '#60462c', '#3a2a1a'],
  Stone: ['#b4b4bc', '#86868e', '#5e5e68', '#38383f'],
};

/** So viele Kunstpixel ragt eine Baumkrone über ihr Feld nach oben (nur wenn die Welt die Kronen extra malt). */
export const KRONE_UEBERHANG = 5;
/** Felder mit Krone, die die Welt zwischen die Figuren sortiert. */
export const MIT_KRONE = new Set(['tree', 'pine', 'obstApfel', 'obstKirsche']);
// Wandfarben im Heimatdorf (Umfärben): [Wand, Schatten-Sockel, helle Kante]
export const WAENDE = { creme: ['#f2e8cc', '#b8aa88', '#d4c8a4'], rosa: ['#f8d8e0', '#c8a0a8', '#e8bcc8'], mint: ['#d4f0dc', '#98b8a0', '#b8dcc4'], himmel: ['#d8e8f8', '#a0b0c8', '#bcd0e8'], holz: ['#c89058', '#8a5a2e', '#a87040'], stein: ['#c4c4d0', '#8a8a98', '#a8a8b6'] };

/** Farben der Dungeon-Kammern (map.dgFarbe): Boden, Fugen, Risse, Wand (Mitte, Licht, Fuge), Rune. */
const FELS_STANDARD = ['#4a4862', '#5a5876', '#6e6c8e', '#56546e', '#6a6888', '#38364c', '#8a88a8', '#b2b0cc', '#c8c6de', '#34324a', '#3a3850', '#5e5c7a', '#28263a'];
const BODEN_STANDARD = ['#4c4660', '#443e58', '#5e5878', '#3a3450', '#7a7498', '#38324a', '#6a6488'];

const DG_FARBEN = {
  lila: { boden: ['#2e2638', '#352c40'], fuge: '#1e1828', riss: '#141018', wand: ['#3e3450', '#56486e', '#221c2e'], rune: '#c060ff' },
  rot: { boden: ['#382428', '#402a2e'], fuge: '#241418', riss: '#160c0e', wand: ['#4e2a30', '#6e3a42', '#2a1418'], rune: '#ff3a5a' },
  gruen: { boden: ['#24322a', '#2a3a30'], fuge: '#16201a', riss: '#0e1410', wand: ['#2e4234', '#42604a', '#18241c'], rune: '#5aff9a' },
  blau: { boden: ['#222c3a', '#283444'], fuge: '#141c26', riss: '#0c1018', wand: ['#2c3a52', '#3e5272', '#161e2c'], rune: '#5ac8ff' },
  gold: { boden: ['#3a3024', '#42382a'], fuge: '#261e14', riss: '#18120a', wand: ['#54442c', '#76603c', '#2c2416'], rune: '#ffc040' },
  schwarz: { boden: ['#1c1620', '#221a26'], fuge: '#100c12', riss: '#08060a', wand: ['#2a2030', '#3e3046', '#120e16'], rune: '#ff2a6a' },
};

export function drawTile(ctx, name, ox, oy, T, tx, ty, time, fx = {}, nb = () => null) {
  const u = T / 16;
  const r = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const h = hash(tx, ty);
  const pick = (n, shift) => (h >> shift) % n;
  const GRAS_FARBE = fx.orkland ? '#5a5238' : fx.duester ? '#3c6338' : fx.schneeDecke ? '#eaf2fa' : null;   // Gras sieht je Gegend anders aus
  const bodenFarbe = (n) => (GRAS_FARBE && (n === 'grass' || n === 'flower') ? GRAS_FARBE : BODEN_FARBE[n]);

  // ---------- Bausteine ----------
  const duesterGras = () => {
    r(0, 0, 16, 16, '#3c6338');
    r(pick(14, 17), pick(14, 21), 1, 1, '#32552f');
    r(pick(14, 25), pick(14, 1), 1, 1, '#466f40');
    r(2 + pick(4, 2), 3 + pick(3, 5), 2, 1, '#2a4826');
    r(9 + pick(4, 7), 10 + pick(4, 9), 2, 1, '#2a4826');
    r(3 + pick(8, 11), 7 + pick(6, 13), 1, 2, '#557d48');
    const nahBaum = ['tree', 'pine'].some((n) => [nb(0, -1), nb(-1, 0), nb(1, 0)].includes(n));
    if (nahBaum && h % 3 === 0) {                                   // Wurzeln kriechen aus dem Wald
      const W1 = '#3a2a1c', W2 = '#57412b';
      r(0, 2 + pick(3, 3), 5, 1, W1); r(4, 3 + pick(3, 3), 4, 1, W1); r(7, 4 + pick(3, 3), 1, 3, W1); r(1, 1 + pick(3, 3), 3, 1, W2);
    }
    if (fx.elbenwald) {                                              // Elbenwald: Silberfarn und Mondmoos statt Dornen und welkem Laub
      if (h % 5 === 0) { const x = 3 + pick(8, 3), y = 6 + pick(6, 9); r(x, y, 1, 4, '#8ab0a8'); r(x - 2, y + 1, 2, 1, '#a8c8c0'); r(x + 1, y, 2, 1, '#a8c8c0'); r(x - 1, y + 3, 1, 1, '#a8c8c0'); r(x + 1, y + 2, 2, 1, '#8ab0a8'); }
      if (h % 4 === 1) r(2 + pick(11, 13), 2 + pick(11, 17), 1, 1, fx.phase === 'nacht' || fx.phase === 'abend' ? '#7af8e8' : '#5ae0d0');
      return;
    }
    if (h % 11 === 0) {                                              // Dornenranke
      const D1 = '#2a1e24', D2 = '#4a3240';
      r(2, 11, 11, 1, D1); r(3, 10, 1, 1, D2); r(6, 12, 1, 1, D2); r(9, 10, 1, 1, D2); r(12, 12, 1, 1, D2);
      r(5, 9, 1, 2, D1); r(10, 12, 1, 2, D1);
    }
    if (h % 7 === 1) { r(4 + pick(6, 3), 5 + pick(6, 6), 2, 1, '#6a5030'); r(9 + pick(4, 8), 2 + pick(5, 10), 1, 1, '#7a5a34'); }   // welkes Laub
  };
  const grass = () => {
    if (fx.duester) { duesterGras(); return; }
    if (fx.schneeDecke) {                                           // hoch in den Bergen: Schnee, nur Grasbüschel schauen heraus
      r(0, 0, 16, 16, '#eaf2fa');
      r(pick(14, 17), pick(14, 21), 2, 1, '#d4e2f0');
      r(2 + pick(9, 3), 5 + pick(8, 7), 3, 1, '#dce8f4');
      if (h % 3 === 0) { const x = 2 + pick(10, 5), y = 4 + pick(9, 11); r(x, y, 1, 2, '#5a8a4a'); r(x + 2, y - 1, 1, 3, '#4a7a3e'); r(x + 1, y + 1, 1, 1, '#6a9a52'); }
      if (h % 7 === 0) { r(9, 10, 3, 2, '#8a8690'); r(9, 10, 3, 1, '#ffffff'); }   // Stein im Schnee
      return;
    }                      // düsterer Wald: dunkles Moos, Wurzeln, Dornen, welkes Laub
    if (fx.orkland) {                                               // Orkland: verbrannte Erde, Asche, glimmende Reste, Knochen
      r(0, 0, 16, 16, '#5a5238');
      r(pick(14, 17), pick(14, 21), 2, 1, '#463e2c'); r(pick(14, 25), pick(14, 1), 1, 1, '#6e6444');
      r(2 + pick(4, 2), 3 + pick(3, 5), 2, 1, '#4a4230'); r(3 + pick(8, 11), 7 + pick(6, 13), 1, 2, '#7a6e48');
      if (h % 5 === 0) r(4 + pick(6, 3), 5 + pick(6, 7), 3, 2, '#5a4e54');                     // Ascheflecken
      if (h % 9 === 0) r(9 + pick(4, 9), 9 + pick(4, 12), 1, 1, (Math.floor(time * 2) + tx) % 3 ? '#e0602a' : '#ffa040');   // Glut
      if (h % 13 === 0) { r(5, 11, 4, 1, '#e8e0c8'); r(4, 10, 1, 1, '#e8e0c8'); r(9, 12, 1, 1, '#e8e0c8'); }   // Knochen
      return;
    }
    r(0, 0, 16, 16, '#6cc04a');                                     // eine Farbe über alle Felder: kein Schachbrett, keine Vierecke
    r(pick(14, 17), pick(14, 21), 1, 1, '#5fb042');                 // feine Sprenkel (je Feld anders)
    r(pick(14, 25), pick(14, 1), 1, 1, '#79cc56');
    r(pick(14, 4), pick(14, 28), 1, 1, '#5fb042');
    r(2 + pick(4, 2), 3 + pick(3, 5), 2, 1, '#4f9f38');            // dunkle Büschel
    r(9 + pick(4, 7), 10 + pick(4, 9), 2, 1, '#4f9f38');
    r(3 + pick(8, 11), 7 + pick(6, 13), 1, 2, '#8bdc66');           // helle Halme
    if (h % 4 === 0) r(11, 3 + pick(4, 15), 1, 2, '#8bdc66');
    const pz = pilzAuf(tx, ty);                                    // kleine Pilze (leuchten nachts, src/world/nachtlicht.js)
    if (pz) {
      const hut = PILZ_FARBEN[pz.art][0];
      r(pz.x, pz.y - 2, 1, 2, '#efe8d4'); r(pz.x - 2, pz.y - 3, 5, 1, hut); r(pz.x - 1, pz.y - 4, 3, 1, hut); r(pz.x - 1, pz.y - 4, 1, 1, '#f4ecdc');
      if (pz.zwei) { r(pz.x + 4, pz.y, 1, 2, '#efe8d4'); r(pz.x + 3, pz.y - 1, 3, 1, hut); }
    }
    rundeEcken((n) => n === 'water', '#e4f6ff', (cy) => (cy < 0 ? '#3a7bd5' : '#2f68bd'), false);   // Inseln und Landzungen rund
  };

  // ---- Abenteuer: Häuser wie in einem alten Dorf (Holzschindeln, Stroh, Schiefer, Fachwerk, Schornstein mit Rauch)
  const nachtFenster = fx.phase === 'nacht' || fx.phase === 'abend';
  const maDach = (kind, lower, hi, mid, dk, vdk) => {
    const stroh = kind === 'Yellow';
    r(0, 0, 16, 16, mid);
    const von = lower ? 0 : 2, bis = lower ? 10 : 16;
    if (stroh) {                                                    // Strohdach: Halme und Bindestränge
      for (let x = 0; x < 16; x++) {
        const k = (x * 7 + tx * 5 + ty * 3) % 5;
        if (k === 0) r(x, von, 1, bis - von, dk);
        if (k === 2) r(x, von + (x % 3), 1, bis - von - 3, hi);
      }
      for (let y = von + 4; y < bis; y += 6) r(0, y, 16, 1, vdk);
    } else {                                                        // Schindeln: versetzte Reihen, jede Schindel mit Lichtkante
      for (let y = von, i = 0; y < bis; y += 3, i++) {
        r(0, y + 2, 16, 1, dk);
        const ver = ((i + ty) % 2) * 2;
        for (let x = ver; x < 16; x += 4) {
          r(x, y, 1, 2, dk);
          if ((hash(tx * 4 + x, ty * 6 + i) & 3) === 0) r(x + 1, y, 3, 1, hi);   // hellere Schindel
          else if ((hash(tx * 4 + x, ty * 6 + i) & 7) === 5) r(x + 1, y, 3, 2, vdk);   // dunkle, alte Schindel
        }
      }
      if (kind === 'Green' || fx.duester) for (let i = 0; i < 2; i++) r(pick(13, 3 + i * 8), von + pick(bis - von - 2, 7 + i * 4), 2, 1, '#5a7a3a');   // Moos
    }
    if (!lower) {
      if (!isRoof(nb(0, -1))) { r(0, 0, 16, 2, '#4a3222'); r(0, 0, 16, 1, '#6a4a30'); r(0, 2, 16, 1, 'rgba(0,0,0,0.3)'); }   // Firstbalken
      if (isRoof(nb(-1, 0)) && !isRoof(nb(-2, 0)) && !isRoof(nb(0, -1)) && isRoof(nb(1, 0))) {   // Schornstein (einer pro Haus)
        r(9, -6, 6, 10, OUT);
        r(10, -5, 4, 8, '#8a7e74');
        r(10, -5, 4, 1, '#a89a8e'); r(10, -2, 2, 1, '#6a6058'); r(12, 0, 2, 1, '#6a6058');
        r(9, -7, 6, 2, '#4a423c');
        if (!fx.verlassen) for (let i = 0; i < 4; i++) {           // Rauch steigt und verweht
          const p = (time * 0.35 + i / 4 + tx * 0.07) % 1;
          const gr = 2 + p * 4;
          r(11.5 - gr / 2 + Math.sin(p * 5 + i) * 2 + p * 4, -9 - p * 22, gr, gr, `rgba(214,214,224,${(0.55 * (1 - p)).toFixed(2)})`);
        }
      }
    } else {                                                        // Traufe: Holzbrett, Sparrenköpfe, Schatten darunter
      r(0, 10, 16, 2, '#5a3a22'); r(0, 10, 16, 1, '#7a5232');
      r(0, 12, 16, 1, OUT);
      r(0, 13, 16, 3, vdk);
      for (let x = 1; x < 16; x += 4) r(x, 13, 2, 2, '#4a3020');
      if (stroh) for (let x = 0; x < 16; x += 2) r(x, 9 + ((x + tx) % 3 === 0 ? 1 : 0), 1, 2, dk);   // ausgefranste Strohkante
    }
  };
  const MA_BALKEN = '#5a3a22', MA_BALKEN_HELL = '#7a5232';
  const maWand = (tuer) => {
    const [wf, sockel, kante] = WAENDE[fx.stil?.(tx, ty)] ?? ['#e6d8b8', '#8a8076', '#c8b898'];
    r(0, 0, 16, 16, wf);
    r(2 + pick(10, 3), 3 + pick(6, 7), 2, 1, kante);               // Putz mit Flecken
    r(3 + pick(9, 11), 6 + pick(4, 13), 1, 1, kante);
    r(0, 0, 16, 1, MA_BALKEN); r(0, 1, 16, 1, 'rgba(0,0,0,0.16)');  // Rähm unter dem Dach
    r(0, 11, 16, 2, MA_BALKEN); r(0, 11, 16, 1, MA_BALKEN_HELL);    // Schwelle
    const ecke = (dx) => !isWall(nb(dx, 0));
    if (ecke(-1)) r(0, 0, 2, 13, MA_BALKEN); else r(0, 2, 1, 9, MA_BALKEN);
    if (ecke(1)) r(14, 0, 2, 13, MA_BALKEN);
    r(0, 13, 16, 3, sockel); r(0, 13, 16, 1, kante);                // Feldstein-Sockel
    for (let x = ty % 2 * 2; x < 16; x += 5) r(x, 14, 1, 2, '#5e564e');
  };

  // ---- Völker (src/world/kartenstil.js): Orks in Fellzelten, Elben unter Laubdächern im Düsterwald, Zwerge in Stein und Schnee
  const zeltDach = (lower) => {                                     // Fellzelt: genähte Bahnen, Stangen oben, bemalte Bänder
    const bahn = ['#9a7448', '#86623c', '#a8805a'];
    for (let x = 0; x < 16; x += 4) r(x, 0, 4, 16, bahn[((x >> 2) + tx) % 3]);
    for (let x = 3; x < 16; x += 4) for (let y = 1; y < 16; y += 3) r(x, y, 1, 1, '#4a321e');   // Nähte
    if (h % 3 === 0) { r(2 + pick(8, 3), 3 + pick(6, 6), 4, 3, '#6a4a2c'); r(2 + pick(8, 3), 3 + pick(6, 6), 4, 1, '#7a5634'); }   // Flicken
    if (!lower) {
      r(0, 7, 16, 2, '#8a2a1a'); if (h % 2) r(6, 6, 4, 4, '#e8dcc0');   // rotes Band, Knochenzeichen
      if (!isRoof(nb(0, -1))) {                                     // Stangen ragen oben heraus, Rauch steigt aus dem Abzug
        r(4, -4, 1, 6, '#5a3a22'); r(11, -4, 1, 6, '#5a3a22'); r(5, -3, 1, 2, '#5a3a22'); r(10, -3, 1, 2, '#5a3a22');
        r(5, 0, 6, 2, '#2a1a10');
        if (isRoof(nb(-1, 0)) && !isRoof(nb(-2, 0))) for (let i = 0; i < 3; i++) {
          const p = (time * 0.4 + i / 3 + tx * 0.1) % 1, gr = 2 + p * 3;
          r(8 - gr / 2 + Math.sin(p * 4 + i) * 2, -4 - p * 18, gr, gr, `rgba(150,140,140,${(0.5 * (1 - p)).toFixed(2)})`);
        }
      }
    } else {
      r(0, 10, 16, 2, '#6a4a2c');
      for (let x = 0; x < 16; x += 2) r(x, 12, 1, 1 + ((x + tx) % 3), '#86623c');   // Fransen
      r(0, 13, 16, 3, 'rgba(0,0,0,0.3)');
      if (!isRoof(nb(-1, 0))) { r(0, 9, 2, 5, '#e8dcc0'); r(0, 9, 1, 1, OUT); }        // Hauer an den Ecken
      if (!isRoof(nb(1, 0))) { r(14, 9, 2, 5, '#e8dcc0'); r(15, 9, 1, 1, OUT); }
    }
  };
  const elbenLicht = fx.phase !== 'tag';
  const laubDach = (lower) => {                                     // lebendes Laubdach mit silbernen Blüten
    r(0, 0, 16, 16, '#2e5a3a');
    for (let i = 0; i < 9; i++) {
      const lx = (hash(tx * 9 + i, ty * 5) % 14), ly = (hash(tx * 3, ty * 7 + i) % (lower ? 8 : 14));
      const f = ['#3e7a48', '#4a8a52', '#2a4e32', '#5a9a5a'][i % 4];
      r(lx, ly, 3, 2, f); r(lx + 1, ly - 1, 1, 1, f);
    }
    if (h % 2 === 0) { r(3 + pick(9, 2), 2 + pick(6, 5), 1, 1, '#eef4ff'); r(9 + pick(5, 8), 4 + pick(5, 11), 1, 1, '#d8e8ff'); }
    if (!lower) {
      if (!isRoof(nb(0, -1))) { r(0, 0, 16, 2, '#c8c0a0'); r(0, 0, 16, 1, '#e8e2cc'); for (let x = 1; x < 16; x += 5) r(x, -1, 2, 1, '#c8c0a0'); }   // geschwungener Silberholz-First
    } else {
      r(0, 9, 16, 3, '#c8c0a0'); r(0, 9, 16, 1, '#e8e2cc'); r(0, 11, 16, 1, '#8a8470');
      for (let x = 2; x < 16; x += 6) r(x, 9, 2, 1, '#9ad8e8');      // eingelegte Mondsteine
      r(0, 12, 16, 1, OUT); r(0, 13, 16, 3, 'rgba(0,10,20,0.3)');
      if (h % 3 === 0) { r(7, 12, 1, 2, '#8a8470'); r(6, 14, 3, 2, elbenLicht ? '#c8f0ff' : '#7aa8b8'); if (elbenLicht) r(4, 12, 7, 5, 'rgba(160,230,255,0.25)'); }   // Elbenlicht
    }
  };
  const schneeKappe = (lower) => {                                   // Schnee auf Dächern, Eiszapfen an der Traufe
    if (!lower) { if (!isRoof(nb(0, -1))) { r(0, -1, 16, 4, '#f4f8ff'); for (let x = 0; x < 16; x += 2) r(x, 3, 2, (x + tx) % 3 === 0 ? 2 : 1, '#f4f8ff'); r(0, -1, 16, 1, '#ffffff'); } else if (h % 2) r(pick(10, 2), pick(10, 6), 5, 2, '#e8f0fa'); }
    else { r(0, 8, 16, 2, '#f4f8ff'); for (let x = 1; x < 16; x += 3) r(x, 13, 1, 1 + ((x + tx) % 3), '#d8f0ff'); }
  };
  const ruinDach = (lower) => {                                     // verlassen: Löcher, Ruß, nackte Sparren
    if (h % 3 === 0) {
      r(3, lower ? 1 : 4, 9, lower ? 6 : 8, '#140e0c');
      for (let x = 4; x < 12; x += 3) r(x, lower ? 1 : 4, 1, lower ? 6 : 8, '#4a3222');
    }
    if (h % 4 === 1) r(pick(10, 3), pick(8, 7), 6, 4, 'rgba(20,14,10,0.5)');
  };
  /** Wand oder Tür eines Volkes (true = gemalt). Menschen: false, dann malt case 'wall' das Fachwerk. */
  const volkWand = (tuer) => {
    const ecke = (dx) => !isWall(nb(dx, 0));
    if (fx.verlassen) {                                              // verlassen: Fachwerk mit Ruß, vernagelt, kaputte Tür
      maWand(tuer);
      r(2 + pick(8, 5), 2 + pick(4, 9), 3, 1, '#6a5a48'); r(9, 5 + pick(4, 3), 1, 4, '#6a5a48');   // Risse
      if (tuer) { r(3, 3, 10, 13, '#0e0a08'); r(3, 3, 3, 13, '#5a3418'); r(4, 6, 1, 1, '#3a3a44'); r(9, 13, 4, 3, '#5a3418'); r(2, 15, 12, 1, '#9a9088'); }
      else {
        r(4, 3, 8, 7, '#120c0a'); r(4, 0, 8, 4, 'rgba(10,6,4,0.55)');  // dunkles Loch, Ruß darüber
        r(3, 5, 10, 2, '#7a5a3a'); r(3, 5, 10, 1, '#9a7850'); r(5, 3, 2, 7, '#6a4a2a');           // Bretter quer
        r(5, 5, 1, 1, '#3a3a44'); r(10, 5, 1, 1, '#3a3a44');
      }
      return true;
    }
    if (fx.volk === 'ork') {                                         // Fellwand mit Stangen, Schädeln, rotem Clanzeichen
      r(0, 0, 16, 16, '#8a6440');
      for (let y = 2; y < 13; y += 4) r(0, y, 16, 1, '#6a4a2c');
      if (ecke(-1)) r(0, 0, 2, 16, '#5a3a22'); if (ecke(1)) r(14, 0, 2, 16, '#5a3a22');
      r(0, 13, 16, 3, '#5a4a3a'); r(0, 13, 16, 1, '#7a6a58');
      if (tuer) {                                                    // Zelteingang: zurückgeschlagene Fellbahn
        r(3, 2, 10, 14, OUT); r(4, 3, 8, 13, '#1a1008');
        r(4, 3, 3, 13, '#a8805a'); r(4, 3, 3, 1, '#c89a6a'); r(6, 6, 1, 7, '#6a4a2c');
        r(1, 4, 2, 2, '#e8dcc0'); r(1, 4, 1, 1, OUT); r(13, 4, 2, 2, '#e8dcc0');    // Hauer am Eingang
        const f = Math.sin(time * 10 + tx) > 0;                       // Fackel
        r(14, 6, 1, 6, '#4a2a14'); r(13, 3, 3, 3, f ? '#ff8a2a' : '#ffc040'); r(14, 2, 1, 1, '#ffe080');
        r(2, 15, 12, 1, '#4a3a2a');
      } else {
        if (h % 2) { r(5, 3, 6, 5, '#e8dcc0'); r(6, 4, 1, 2, OUT); r(9, 4, 1, 2, OUT); r(7, 7, 2, 1, OUT); r(5, 8, 6, 1, '#c8bca0'); }   // Schädel
        else { r(6, 3, 4, 6, '#a0281a'); r(5, 4, 1, 3, '#a0281a'); r(10, 4, 1, 3, '#a0281a'); r(7, 9, 2, 2, '#a0281a'); }               // rote Hand
        r(3, 10, 1, 3, '#d8d0bc'); r(12, 10, 1, 3, '#d8d0bc');      // hängende Knochen
      }
      return true;
    }
    if (fx.volk === 'elben') {                                       // helles Silberholz, Ranken, runde Fenster mit Elbenlicht
      r(0, 0, 16, 16, '#d8d0b8');
      for (let x = 2; x < 16; x += 4) { r(x, 0, 1, 13, '#bab29a'); if ((x + ty) % 3 === 0) r(x - 1, 3 + (x % 5), 1, 3, '#f0ead8'); }
      r(0, 13, 16, 3, '#6a7a6a'); r(0, 13, 16, 1, '#8a9a8a');
      for (let y = 0; y < 13; y += 2) r(ecke(-1) ? 1 : 15, y, 1, 1, (y >> 1) % 2 ? '#4a7a3a' : '#3a6a32');   // Ranke
      if (h % 2) r(ecke(-1) ? 2 : 13, 4 + pick(4, 3), 2, 1, '#5a9a4a');
      const leuchte = elbenLicht ? '#c8f0ff' : '#6a9aa8';
      if (tuer) {                                                    // Spitzbogentür mit Blattschnitzerei
        r(4, 3, 8, 13, OUT); r(5, 2, 6, 1, OUT); r(6, 1, 4, 1, OUT);
        r(5, 4, 6, 12, '#8a9a7a'); r(6, 3, 4, 1, '#8a9a7a'); r(7, 2, 2, 1, '#8a9a7a');
        r(7, 6, 2, 4, '#5a8a4a'); r(6, 7, 1, 2, '#5a8a4a'); r(9, 7, 1, 2, '#5a8a4a');
        r(9, 11, 1, 1, '#e8e2cc'); r(2, 4, 1, 3, '#8a8470'); r(1, 7, 3, 3, leuchte);
        if (elbenLicht) r(0, 5, 5, 7, 'rgba(160,230,255,0.25)');
        r(3, 15, 10, 1, '#9aa89a');
      } else {
        r(4, 3, 8, 8, OUT); r(5, 2, 6, 1, OUT); r(5, 4, 6, 6, leuchte); r(6, 3, 4, 1, leuchte);
        r(8, 3, 1, 7, '#bab29a'); r(5, 6, 6, 1, '#bab29a');
        if (elbenLicht) r(3, 1, 10, 11, 'rgba(160,230,255,0.2)'); else r(5, 4, 2, 1, '#c8e8f0');
      }
      return true;
    }
    if (fx.volk === 'zwerge') {                                      // dicke Steinquader mit Runen, Fenster mit Essenglut
      r(0, 0, 16, 16, '#6e6a74');
      for (let y = 0; y < 13; y += 4) { r(0, y, 16, 1, '#4a464e'); const v = ((y >> 2) + ty) % 2 ? 3 : 7; r(v, y, 1, 4, '#4a464e'); r(v + 8, y, 1, 4, '#4a464e'); r(v - 2, y + 1, 3, 1, '#827e88'); }
      r(0, 13, 16, 3, '#4a464e'); r(0, 13, 16, 1, '#5e5a64');
      if (fx.schneeDecke && h % 2) r(0, 12, 16, 1, '#e8f0fa');
      const glut = 0.6 + 0.4 * Math.sin(time * 3 + tx);
      if (tuer) {                                                    // Steinbogen mit schwerer Eisentür und leuchtender Rune
        r(3, 2, 10, 14, '#3a363e'); r(4, 3, 8, 13, '#4a4a52');
        for (let y = 5; y < 16; y += 4) r(4, y, 8, 1, '#2a2a30');
        r(7, 6, 2, 4, `rgba(255,170,60,${glut})`); r(6, 7, 4, 1, `rgba(255,170,60,${glut})`);
        r(10, 11, 1, 2, '#c8a040'); r(3, 2, 10, 1, '#8a8690');
        r(2, 15, 12, 1, '#8a8690');
      } else {
        r(5, 4, 6, 6, '#2a2630'); r(6, 5, 4, 4, `rgba(255,${130 + glut * 50 | 0},50,0.9)`); r(7, 5, 1, 4, '#3a363e');
        r(4, 3, 8, 1, '#8a8690'); r(4, 10, 8, 1, '#8a8690');
        r(6, 11, 4, 1, `rgba(255,150,60,${0.25 * glut})`);
      }
      return true;
    }
    return false;
  };
  // ---- Gasthaus (früher Pflegehaus, grünes Dach): Blockhaus unten, Fachwerk-Obergeschoss, steiles Dach mit Gaube ----
  const gastStil = !!fx.mittelalter && !fx.verlassen && !fx.volk;      // Völker (Orks, Elben, Zwerge) bauen auf ihre Art
  const istGastWand = () => gastStil && (nb(0, -1) === 'eaveGreen' || nb(0, -1) === 'eaveGreenMoon');
  const gastLicht = (x, y, w, hh) => { if (nachtFenster) r(x, y, w, hh, 'rgba(255,196,96,0.18)'); };
  const laterneAm = (lx, ly) => {                                    // kleine Laterne an einem Eisenarm, leuchtet nachts
    r(lx + 1, ly - 2, 1, 2, '#2a2a30');
    r(lx, ly, 3, 4, OUT); r(lx + 1, ly + 1, 1, 2, nachtFenster ? '#ffe08a' : '#a89068');
    if (nachtFenster) { const f = 0.22 + 0.06 * Math.sin(time * 5 + tx); r(lx - 3, ly - 2, 9, 9, `rgba(255,210,110,${f.toFixed(2)})`); }
  };
  const gastWand = (tuer) => {                                       // Blockhaus: liegende Stämme, Balkenköpfe an den Ecken, Steinsockel
    for (let y = 0; y < 13; y += 3) { r(0, y, 16, 3, '#8a5a32'); r(0, y, 16, 1, '#a8743e'); r(0, y + 2, 16, 1, '#5a3418'); }
    if (h % 3 === 0) r(2 + pick(10, 3), 4, 2, 1, '#5a3418');          // Astloch
    const links = !isWall(nb(-1, 0)), rechts = !isWall(nb(1, 0));
    for (let y = 0; y < 13; y += 3) {                                 // Stammenden mit Jahresringen
      if (links) { r(0, y, 3, 3, '#c8945a'); r(1, y + 1, 1, 1, '#8a5a32'); r(0, y + 2, 3, 1, '#6a4020'); }
      if (rechts) { r(13, y, 3, 3, '#c8945a'); r(14, y + 1, 1, 1, '#8a5a32'); r(13, y + 2, 3, 1, '#6a4020'); }
    }
    r(0, 13, 16, 3, '#7a7470'); r(0, 13, 16, 1, '#9a948e'); r(3 + pick(3, 5), 14, 1, 2, '#5a5450'); r(10 + pick(3, 9), 14, 1, 2, '#5a5450');
    r(0, 0, 16, 2, 'rgba(0,0,0,0.25)');                              // Schatten unter dem Obergeschoss
    if (tuer) {                                                      // schwere Doppeltür mit Eisenbändern und Ringgriffen
      r(2, 1, 12, 15, OUT); r(3, 2, 10, 14, '#6a3a1e'); r(3, 2, 10, 1, '#8a5430');
      for (const x of [5, 10]) r(x, 2, 1, 14, '#4a2810');
      r(7, 2, 2, 14, '#3a200c');
      r(3, 5, 10, 1, '#3a3a44'); r(3, 11, 10, 1, '#3a3a44'); r(3, 5, 1, 1, '#7a7a88'); r(12, 11, 1, 1, '#7a7a88');
      r(6, 8, 1, 2, '#c8a040'); r(9, 8, 1, 2, '#c8a040');
      r(1, 15, 14, 1, '#9a9088');
      if (nachtFenster) { r(3, 15, 10, 1, 'rgba(255,200,110,0.55)'); r(1, 10, 14, 6, 'rgba(255,200,110,0.12)'); }
      return;
    }
    r(3, 3, 10, 8, OUT);                                             // Fenster mit Bleiglas
    r(4, 4, 8, 6, nachtFenster ? '#ffc860' : '#4e6074');
    if (nachtFenster) r(4, 4, 8, 2, '#ffe8b0'); else { r(4, 4, 3, 1, '#a8c0d4'); r(4, 5, 1, 1, '#7e96ac'); }
    r(7, 4, 2, 6, '#3a3040'); r(4, 6, 8, 1, '#3a3040');
    gastLicht(2, 2, 12, 10);
    r(3, 11, 10, 2, '#6a4424'); r(3, 11, 10, 1, '#8a5a32');           // Blumenkasten mit Geranien
    for (let x = 4; x < 12; x += 2) { r(x, 10, 1, 1, ['#e04a5a', '#f0d040', '#e86a9a', '#e04a5a'][(x + tx) % 4]); r(x + 1, 10, 1, 1, '#4a8a3a'); }
  };
  const gastDach = (lower, emblem) => {
    const [hi, mid, dk, vdk] = MA_DACH.Red;
    const links = !isRoof(nb(-1, 0)), rechts = !isRoof(nb(1, 0));
    if (!lower) {                                                    // steiles Ziegeldach, ragt über das Feld nach oben
      const oben = !isRoof(nb(0, -1));
      const top = oben ? -7 : 0;
      r(0, top, 16, 16 - top, mid);
      for (let y = top, i = 0; y < 16; y += 3, i++) {
        r(0, y + 2, 16, 1, dk);
        const ver = ((i + ty) % 2) * 2;
        for (let x = ver; x < 16; x += 4) {
          r(x, y, 1, 2, dk);
          if ((hash(tx * 4 + x, ty * 6 + i) & 3) === 0) r(x + 1, y, 3, 1, hi);
        }
      }
      if (oben) { r(0, top - 1, 16, 1, OUT); r(0, top, 16, 2, '#4a3222'); r(0, top, 16, 1, '#6a4a30'); }   // Firstbalken
      if (links) { r(0, top, 2, 16 - top, '#5a3a22'); r(0, top, 1, 16 - top, OUT); }   // Windbretter am Giebel
      if (rechts) { r(14, top, 2, 16 - top, '#5a3a22'); r(15, top, 1, 16 - top, OUT); }
      if (!links && !rechts) {                                       // Dachgaube mit Fenster (Gästezimmer)
        r(3, 0, 10, 2, OUT); r(4, -1, 8, 1, OUT); r(6, -2, 4, 1, OUT);
        r(4, 1, 8, 1, vdk); r(5, 0, 6, 1, vdk); r(7, -1, 2, 1, vdk);
        r(4, 2, 8, 10, OUT); r(5, 3, 6, 8, '#e8dcc0');
        r(6, 4, 4, 6, nachtFenster ? '#ffd070' : '#4e6074'); r(8, 4, 1, 6, MA_BALKEN); r(6, 6, 4, 1, MA_BALKEN);
        if (nachtFenster) r(3, 2, 10, 11, 'rgba(255,200,100,0.15)');
        r(4, 12, 8, 1, 'rgba(0,0,0,0.3)');
      }
      if (rechts && oben) {                                          // Schornstein aus Ziegeln mit Rauch
        r(8, top - 9, 6, 13, OUT); r(9, top - 8, 4, 11, '#9a5a44'); r(9, top - 8, 4, 1, '#c07a5a');
        for (let y = top - 6; y < top + 3; y += 3) r(9, y, 4, 1, '#6a3a2a');
        r(8, top - 10, 6, 2, '#4a423c');
        for (let i = 0; i < 4; i++) {
          const pp = (time * 0.35 + i / 4 + tx * 0.07) % 1, gr = 2 + pp * 4;
          r(10.5 - gr / 2 + Math.sin(pp * 5 + i) * 2 + pp * 4, top - 12 - pp * 22, gr, gr, `rgba(214,214,224,${(0.55 * (1 - pp)).toFixed(2)})`);
        }
      }
      if (fx.schneeDecke) schneeKappe(false);
      return;
    }
    // Obergeschoss: Fachwerk, ragt ein Stück vor (Konsolen), Fenster mit Läden, Laternen an den Ecken
    r(0, 0, 16, 16, '#e8dcc0');
    r(2 + pick(10, 3), 3 + pick(5, 7), 2, 1, '#d4c4a0');
    r(0, 0, 16, 2, MA_BALKEN); r(0, 0, 16, 1, MA_BALKEN_HELL); r(0, 10, 16, 2, MA_BALKEN);
    if (links) r(0, 0, 2, 12, MA_BALKEN);
    if (rechts) r(14, 0, 2, 12, MA_BALKEN);
    if (emblem === 'moon') {                                         // Wirtshausschild mit Krug an einem Eisenarm
      r(2, 2, 1, 8, MA_BALKEN); r(13, 2, 1, 8, MA_BALKEN);
      r(1, 3, 13, 1, '#2a2a30'); r(13, 2, 1, 3, '#2a2a30');
      r(4, 4, 1, 2, '#2a2a30'); r(10, 4, 1, 2, '#2a2a30');
      const sw = Math.round(Math.sin(time * 1.6 + tx) * 0.6);        // Schild schaukelt leicht im Wind
      r(3 + sw, 6, 9, 8, OUT); r(4 + sw, 7, 7, 6, '#9a6a38'); r(4 + sw, 7, 7, 1, '#c8904c');
      r(5 + sw, 8, 4, 4, '#e0b040'); r(5 + sw, 8, 4, 1, '#ffffff'); r(9 + sw, 9, 1, 2, '#e0b040'); r(6 + sw, 9, 1, 3, '#f0d070');
      if (nachtFenster) r(2, 5, 12, 10, 'rgba(255,200,110,0.12)');
    } else if (links || rechts) {                                    // Ecke: Andreaskreuz und Laterne
      for (let i = 0; i < 8; i++) { r(3 + i, 2 + i, 2, 1, MA_BALKEN); r(11 - i, 2 + i, 2, 1, MA_BALKEN); }
      laterneAm(links ? 3 : 10, 4);
    } else {                                                         // Fenster der Gaststube oben
      r(3, 2, 10, 8, OUT); r(4, 3, 8, 6, nachtFenster ? '#ffcf70' : '#5a6a80');
      if (nachtFenster) r(4, 3, 8, 2, '#ffe8b0'); else r(4, 3, 3, 1, '#a8c0d4');
      r(7, 3, 2, 6, MA_BALKEN); r(4, 5, 8, 1, MA_BALKEN);
      r(1, 2, 2, 8, '#7a3a22'); r(13, 2, 2, 8, '#7a3a22'); r(1, 2, 2, 1, '#9a5a3a'); r(13, 2, 2, 1, '#9a5a3a');
      gastLicht(2, 1, 12, 10);
    }
    for (let x = 1; x < 16; x += 3) r(x, 11, 1, 1, nachtFenster ? ['#ffe08a', '#ffb060', '#fff0c0'][(x + tx) % 3] : '#6a5a4a');   // Lichterkette unterm Sims
    r(0, 12, 16, 1, OUT); r(0, 13, 16, 3, 'rgba(0,0,0,0.3)');      // Vorsprung mit Schatten
    r(1, 12, 2, 3, '#4a2c16'); r(13, 12, 2, 3, '#4a2c16');           // Konsolen
  };
  const roof = (kind, lower, emblem) => {
    if (gastStil && kind === 'Green') { ground(); gastDach(lower, emblem); if (lower) outline((n) => !isRoof(n) && !isWall(n)); return; }   // Gasthaus
    const art = fx.volk === 'zwerge' ? 'Stone' : kind;                // Zwerge bauen in Stein
    const [hi, mid, dk, vdk] = fx.mittelalter ? MA_DACH[art] ?? MA_DACH.Brown : ROOFS[kind];
    const zeltL = fx.mittelalter && fx.volk === 'ork' && !fx.verlassen && !lower && !isRoof(nb(0, -1)) && !isRoof(nb(-1, 0));
    const zeltR = fx.mittelalter && fx.volk === 'ork' && !fx.verlassen && !lower && !isRoof(nb(0, -1)) && !isRoof(nb(1, 0)) && !zeltL;
    if (zeltL || zeltR) {                                             // Zeltspitze: schräge Kante statt eckiges Dach
      ground();
      ctx.save(); ctx.beginPath();
      const P = (x, y) => [ox + x * u, oy + y * u];
      const pts = zeltL ? [P(9, -2), P(16, -2), P(16, 16), P(0, 16)] : [P(0, -2), P(7, -2), P(16, 16), P(0, 16)];
      ctx.moveTo(...pts[0]); for (const q of pts.slice(1)) ctx.lineTo(...q); ctx.closePath(); ctx.clip();
      zeltDach(lower); ctx.restore();
      for (let y = 0; y < 16; y++) { const x = zeltL ? 9 - y * 9 / 16 : 7 + y * 9 / 16; r(Math.round(x) - (zeltL ? 1 : 0), y, 1, 1, OUT); }
      return;
    }
    if (fx.mittelalter) {
      if (fx.volk === 'ork' && !fx.verlassen) zeltDach(lower);
      else if (fx.volk === 'elben' && !fx.verlassen) laubDach(lower);
      else maDach(art, lower, hi, mid, dk, vdk);
      if (fx.verlassen) ruinDach(lower);
      else if (fx.schneeDecke && fx.volk !== 'ork') schneeKappe(lower);
    }
    else {
      r(0, 0, 16, 16, mid);
      if (!lower) {
        r(0, 0, 16, 2, hi);                                           // First: hell
        r(0, 2, 16, 1, dk);
        for (let i = 0; i < 2; i++) {                                 // Ziegelreihen
          const yy = 5 + i * 5;
          r(0, yy, 16, 1, dk);
          for (let x = (i % 2) * 4; x < 16; x += 8) r(x, yy - 4 + (i ? 0 : 0), 1, 4, dk);
        }
        r(0, 14, 16, 2, dk);
      } else {
        r(0, 0, 16, 1, hi);
        r(0, 4, 16, 1, dk);
        for (let x = 2; x < 16; x += 8) r(x, 0, 1, 4, dk);
        for (let x = 6; x < 16; x += 8) r(x, 5, 1, 4, dk);
        r(0, 9, 16, 1, dk);
        r(0, 10, 16, 3, vdk);                                         // Dachkante mit Schatten
        r(0, 13, 16, 3, 'rgba(0,0,0,0.25)');                          // Schatten auf der Wand
        r(0, 12, 16, 1, OUT);
      }
    }
    outline((n) => !isRoof(n));                                      // Umriss rund ums Dach
    if (emblem === 'moon') {                                        // Gasthaus-Schild mit Krug (früher Mond-Zeichen)
      r(3, -1, 10, 10, OUT);
      r(4, 0, 8, 8, '#9a6a38'); r(4, 0, 8, 1, '#c8904c');
      r(5, 2, 4, 5, '#e0b040'); r(5, 2, 4, 1, '#ffffff'); r(9, 3, 1, 3, '#e0b040'); r(6, 3, 1, 4, '#f0d070');
    }
    if (emblem === 'leaf') {                                        // Tempel-Zeichen: goldene Sonne (früher Blatt der Arena)
      r(3, -1, 10, 10, OUT);
      r(4, 0, 8, 8, vdk);
      r(6, 2, 4, 4, '#e8c048'); r(7, 3, 2, 2, '#fff0a0');
      r(7, 0, 2, 1, '#e8c048'); r(7, 7, 2, 1, '#e8c048'); r(4, 3, 1, 2, '#e8c048'); r(11, 3, 1, 2, '#e8c048');
      r(5, 1, 1, 1, '#c8a038'); r(10, 1, 1, 1, '#c8a038'); r(5, 6, 1, 1, '#c8a038'); r(10, 6, 1, 1, '#c8a038');
    }
    if (emblem === 'coin') {                                        // Münz-Zeichen (Laden)
      r(5, 1, 6, 7, '#f6d870');
      r(6, 2, 4, 5, '#e0b030');
      r(7, 3, 2, 3, '#fff6d8');
      r(5, 0, 6, 1, OUT);
      r(4, 1, 1, 7, OUT);
      r(11, 1, 1, 7, OUT);
      r(5, 8, 6, 1, OUT);
    }
    if (['ei', 'milch', 'weizen', 'brot', 'amboss', 'honig', 'leinen', 'wolle', 'trueffel'].includes(emblem)) {   // Schild mit Zeichen (Dorfgebäude)
      r(3, -1, 10, 10, OUT);
      r(4, 0, 8, 8, '#f4ead0');
      if (emblem === 'ei') { r(6, 1, 4, 6, '#ffffff'); r(5, 2, 6, 4, '#ffffff'); r(9, 3, 1, 3, '#d8d0c0'); r(6, 2, 1, 1, '#ffffff'); }
      if (emblem === 'milch') { r(6, 2, 4, 5, '#d8dce8'); r(7, 1, 2, 1, '#a8acb8'); r(6, 4, 4, 1, '#4a7ad8'); }
      if (emblem === 'weizen') { for (const x of [5, 7, 9]) { r(x + 1, 3, 1, 5, '#a8801c'); r(x, 1, 3, 3, '#e8c040'); } }
      if (emblem === 'brot') { r(5, 3, 7, 3, '#c8843a'); r(6, 2, 5, 1, '#e0a050'); r(7, 3, 1, 1, '#f4d090'); r(9, 3, 1, 1, '#f4d090'); }
      if (emblem === 'honig') { r(5, 2, 6, 5, '#e0a020'); r(6, 1, 4, 1, '#e0a020'); r(6, 3, 2, 2, '#f6d870'); r(9, 3, 1, 3, '#b07818'); r(7, 7, 2, 1, '#e0a020'); }
      if (emblem === 'wolle') { r(5, 3, 6, 4, '#f4f0e8'); r(4, 4, 8, 2, '#f4f0e8'); r(6, 2, 4, 1, '#f4f0e8'); r(6, 4, 1, 1, '#d8d0c0'); r(9, 5, 1, 1, '#d8d0c0'); }
      if (emblem === 'trueffel') { r(5, 3, 6, 4, '#5a3a22'); r(6, 2, 4, 1, '#5a3a22'); r(6, 3, 2, 1, '#8a6040'); r(9, 5, 1, 1, '#3a2414'); r(6, 6, 1, 1, '#3a2414'); }
      if (emblem === 'leinen') { r(5, 2, 6, 1, '#8a5a2e'); r(5, 6, 6, 1, '#8a5a2e'); r(6, 3, 4, 3, '#e8e0f4'); r(6, 4, 4, 1, '#a45ac8'); }
      if (emblem === 'amboss') { r(4, 2, 8, 2, '#4a4a58'); r(6, 4, 4, 2, '#4a4a58'); r(5, 6, 6, 1, '#4a4a58'); r(5, 2, 5, 1, '#8a8a9c'); }
    }
  };

  const ballShape = (bx, by, color) => {                            // kleiner Ball (3x3)
    r(bx, by, 3, 3, OUT);
    r(bx + 1, by, 1, 1, color);
    r(bx, by + 1, 3, 1, color);
    r(bx + 1, by + 2, 1, 1, '#f4f4f4');
  };

  // ---- Nachbar-Logik: Kanten, Schatten, Umrisse ----
  const isRoof = (n) => !!n && (n.startsWith('roof') || n.startsWith('eave'));
  const isWall = (n) => n === 'wall' || n === 'door' || n === 'dorfTuer';
  const isBuilding = (n) => isRoof(n) || isWall(n);
  const LAND = ['grass', 'flower', 'tallgrass', 'forestFloor', 'tree', 'sand', 'pine', 'sign', 'pedestal', 'ledge', 'fence'];
  const isLand = (n) => LAND.includes(n);
  const wegRand = (n) => LAND.includes(n) || n === 'snow' || n === 'deepSnow' || n === 'ash';
  const SIDES = [['t', 0, -1], ['b', 0, 1], ['l', -1, 0], ['r', 1, 0]];
  const edges = (test, size, color, hi) => {
    for (const [s, dx, dy] of SIDES) {
      if (!test(nb(dx, dy))) continue;
      const rect = { t: [0, 0, 16, size], b: [0, 16 - size, 16, size], l: [0, 0, size, 16], r: [16 - size, 0, size, 16] }[s];
      r(...rect, color);
      if (hi) {
        const line = { t: [0, size, 16, 1], b: [0, 15 - size, 16, 1], l: [size, 0, 1, 16], r: [15 - size, 0, 1, 16] }[s];
        r(...line, hi);
      }
    }
  };
  const outline = (test) => {                                     // dunkler Umriss, wo ein Gebäude aufhört
    for (const [s, dx, dy] of SIDES) {
      if (!test(nb(dx, dy))) continue;
      r(...{ t: [0, 0, 16, 1], b: [0, 15, 16, 1], l: [0, 0, 1, 16], r: [15, 0, 1, 16] }[s], OUT);
    }
  };
  // Runde Ecken (Platin-Optik): an einer Außenecke (Nachbar-Boden auf zwei Seiten) wird ein Viertelkreis
  // in der Bodenfarbe des Nachbarn hineingemalt; an einer Innenecke (nur schräg Boden) ein kleiner Bogen im Randton.
  const rundeEcken = (test, rand, farbeVon = null, innen = true) => {
    for (const [cx, cy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const a = nb(cx, 0), b = nb(0, cy);
      const xAt = (w) => (cx < 0 ? 0 : 16 - w);
      const yAt = (i) => (cy < 0 ? i : 15 - i);
      if (test(a) && test(b)) {
        const farbe = farbeVon ? farbeVon(cy) : bodenFarbe(a) ?? bodenFarbe(b) ?? bodenFarbe(groundName()) ?? bodenFarbe('grass');
        ECKE.forEach((w, i) => {
          r(xAt(w), yAt(i), w, 1, farbe);
          r(cx < 0 ? w : 15 - w, yAt(i), 1, 1, rand);
        });
      } else if (innen && !test(a) && !test(b) && test(nb(cx, cy))) {
        r(xAt(3), yAt(0), 3, 1, rand);
        r(xAt(1), yAt(1), 1, 2, rand);
        r(xAt(2), yAt(1), 1, 1, rand);
      }
    }
  };
  const groundShadow = () => {                                    // Schatten unter Häusern und Felsen
    if (isWall(nb(0, -1))) r(0, 0, 16, 3, 'rgba(20,20,50,0.18)');
    else if (nb(0, -1) === 'rock') r(0, 0, 16, 2, 'rgba(20,20,50,0.2)');
    const bau = (n) => !!n && (n.startsWith('roof') || n.startsWith('eave') || isWall(n));
    if (bau(nb(-1, 0))) {                                            // Haus links daneben: Schatten fällt nach rechts (Licht von links oben)
      r(0, isWall(nb(0, -1)) ? 3 : 0, 4, 16, 'rgba(20,20,50,0.16)');
      r(4, 0, 1, 16, 'rgba(20,20,50,0.07)');
    } else if (isWall(nb(-1, -1)) && !bau(nb(0, -1))) r(0, 0, 4, 3, 'rgba(20,20,50,0.16)');   // Ecke unten rechts am Haus
  };

  const floorTile = () => {
    const B = BOEDEN[fx.innen?.()?.boden];                        // Haus im Heimatdorf: selbst gewählter Boden
    if (B?.muster) { bodenMuster(B); return; }
    const light = (tx + ty) % 2 === 0;
    r(0, 0, 16, 16, light ? '#ece2cc' : '#ddd0b6');
    r(0, 15, 16, 1, 'rgba(0,0,0,0.08)');
    r(15, 0, 1, 16, 'rgba(0,0,0,0.08)');
  };
  const bodenMuster = ({ muster, farben: [a, b, c] }) => {
    if (muster === 'dielen') {                                     // lange Bretter mit versetzten Fugen
      r(0, 0, 16, 16, a);
      for (let y = 0; y < 16; y += 4) { r(0, y + 3, 16, 1, c); r((tx * 7 + ty * 3 + y * 5) % 16, y, 1, 3, c); if ((y / 4 + tx) % 2) r(0, y, 16, 1, b); }
    } else if (muster === 'parkett') {                             // Fischgrät: abwechselnd längs und quer
      for (let q = 0; q < 4; q++) {
        const qx = (q % 2) * 8, qy = Math.floor(q / 2) * 8;
        r(qx, qy, 8, 8, (q + tx + ty) % 2 ? a : b);
        if ((q + tx + ty) % 2) { r(qx + 3, qy, 1, 8, c); r(qx + 7, qy, 1, 8, c); } else { r(qx, qy + 3, 8, 1, c); r(qx, qy + 7, 8, 1, c); }
      }
    } else if (muster === 'fliesen') {
      r(0, 0, 16, 16, (tx + ty) % 2 ? a : b);
      r(0, 15, 16, 1, c); r(15, 0, 1, 16, c);
      if ((tx + ty) % 2) r(1, 1, 5, 1, '#ffffff');
    } else if (muster === 'stein') {
      r(0, 0, 16, 16, a);
      r(0, 7, 16, 1, c); r(0, 15, 16, 1, c); r((ty % 2) * 6 + 4, 0, 1, 7, c); r(((ty + 1) % 2) * 6 + 7, 8, 1, 7, c);
      r(pick(10, 3) + 1, pick(5, 7) + 1, 3, 2, b);
    } else if (muster === 'flausch') {
      r(0, 0, 16, 16, a);
      for (let i = 0; i < 6; i++) r(pick(15, i * 3), pick(15, i * 3 + 9), 1, 1, i % 2 ? b : c);
    } else {                                                       // Marmor: helle Platten mit feinen Adern
      r(0, 0, 16, 16, a);
      for (let i = 0; i < 8; i++) r((i * 2 + tx * 5) % 16, (i + ty * 3) % 16, 2, 1, b);
      r(0, 15, 16, 1, c); r(15, 0, 1, 16, c);
    }
  };

  // ---- Bäume: kein Quadrat mehr. Boden wie in der Umgebung, Krone mit Umriss.
  // Stehen Bäume dicht, füllt dunkles Blätterdach die Lücken; am Waldrand bleibt die Kante rund.
  const isTreeN = (n) => n === 'tree' || n === 'pine';
  const GROUND_OF = { snow: 'snow', deepSnow: 'snow', sand: 'sand', forestFloor: 'forestFloor', ash: 'ash', moor: 'forestFloor', planks: 'forestFloor', caveFloor: 'caveFloor', ladder: 'caveFloor', caveDoor: 'caveFloor', ruinFloor: 'ruinFloor', floor: 'floor', mat: 'floor', rug: 'floor', counter: 'floor', pflaster: 'pflaster', marktstand: 'pflaster', burgtor: 'pflaster' };   // drinnen: Fässer und Deko stehen auf dem Holzboden
  const groundName = () => {
    const count = {}, schwach = {};
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const n = nb(dx, dy);
      if (!n || isTreeN(n)) continue;
      const echt = ['grass', 'tallgrass', 'flower'].includes(n);
      const g = GROUND_OF[n] ?? (echt || ['path', 'sign', 'itemBall', 'berrybush', 'ledge', 'fence', 'bush'].includes(n) ? 'grass' : null);
      if (!g) continue;                                             // Fels, Wasser, Wände zählen nicht als Boden
      const echtBoden = GROUND_OF[n] || echt;
      const ziel = echtBoden ? count : schwach;                       // Weg, Schild, Zaun ... sagen kaum etwas über den Boden
      ziel[g] = (ziel[g] ?? 0) + (dx && dy ? 1 : 2);
    }
    let best = 'grass', bestN = 0;
    // Nur wenn ringsum kein echter Boden liegt, entscheiden Weg und Zaun (sonst grünes Quadrat im Schnee neben Weg oder Zaun)
    for (const [g, c] of Object.entries(Object.keys(count).length ? count : schwach)) if (c > bestN) { best = g; bestN = c; }
    if (!bestN && name === 'pine') return 'forestFloor';
    return best;
  };
  const TREE_COL = {
    leaf: { O: '#173d1d', h: '#7fd46a', m: '#4caa48', d: '#2f8038', D: '#1f5a2a', canopy: '#1b4a24' },
    pine: { O: '#132f22', h: '#6cc48a', m: '#36905a', d: '#25704a', D: '#1a5238', canopy: '#16402c' },
    kirsch: { O: '#4a1a32', h: '#ffd8ec', m: '#f4a8cc', d: '#d878a8', D: '#a85080', canopy: '#7a3058' },
    leafDuester: { O: '#0c1f10', h: '#3f7a3c', m: '#2a5c2c', d: '#1e4622', D: '#143318', canopy: '#0f2814' },
    pineDuester: { O: '#0a1a14', h: '#3a6e50', m: '#22503a', d: '#183e2e', D: '#112e22', canopy: '#0c2219' },
    tot: { O: '#1a1410', h: '#7a6a58', m: '#544638', d: '#3e342a', D: '#2a221c', canopy: '#1f1a15' },   // welker, kahler Baum
    elben: { O: '#0a1a1e', h: '#5ab8a0', m: '#2e7a70', d: '#1e5450', D: '#143a3a', canopy: '#0e2a2c' },        // Elbenwald: Silberlaub
    pineElben: { O: '#081618', h: '#4aa498', m: '#2a6a66', d: '#1a4c4a', D: '#103434', canopy: '#0c2426' },
    verkohlt: { O: '#140e0c', h: '#5a4a3a', m: '#3a2e26', d: '#2a201a', D: '#1a1410', canopy: '#18120e' },     // Orkland: verbrannt
  };
  const LEAF = [
    '....OOOOOOOO....',
    '..OOhhhmhhhmOO..',
    '.OhhhhmmhhhmmdO.',
    '.OhhmmmmhmmmmdO.',
    'OhhmmmdmmmhhmddO',
    'OhmmmddmmhhmmmdO',
    'OmmhhmmmmmmmmddO',
    'OhhhmmmmdmmdmddO',
    'OmmmmmmddmmmmdDO',
    'OmmmdmmmmmmddDDO',
    '.OdmmmmddmmmdDO.',
    '.ODdddddddddDDO.',
    '..OODDDDDDDDOO..',
    '....OOOOOOOO....',
  ];
  const PINE = [
    '.......OO.......',
    '......OhmO......',
    '.....OhhmdO.....',
    '....OhhmmmdO....',
    '.....OOmmdO.....',
    '....OhhmmmdO....',
    '...OhhmmmmmdO...',
    '..OhmmmmmmmddO..',
    '...OOOmmmdOOO...',
    '...OhhmmmmmdO...',
    '..OhhmmmmmmddO..',
    '.OhmmmmmmmmmddO.',
    '.ODddmmmmdddDDO.',
    '..OOOOOOOOOOOO..',
  ];
  // ---------- Höhlen je Gegend (src/world/hoehle.js): Schmuck an Wand und Boden, Wandfackeln ----------
  const fackel = (x, y) => {                                          // Wandhalter mit flackernder Flamme
    r(x, y + 3, 2, 4, '#3a2a1a'); r(x - 1, y + 3, 4, 1, '#6a6a72');
    const f = Math.sin(time * 11 + tx * 3) > 0;
    r(x - 1, y - 1, 4, 4, 'rgba(255,170,60,0.35)');
    r(x, y, 2, 3, f ? '#ff9a2a' : '#ffb840'); r(x, y - 1 - (f ? 1 : 0), 1, 2, '#ffe080'); r(x + 1, y + 1, 1, 1, '#fff4c0');
  };
  const hoehlenWand = (up, dn) => {
    const d = fx.hoehle.deko, F = fx.hoehle.fels;
    if (d === 'erz' && h % 3 === 0) { r(3 + pick(8, 2), 4 + pick(5, 6), 2, 1, '#e8c050'); r(9 + pick(5, 9), 6 + pick(4, 12), 1, 1, '#8ad8ff'); }   // Erzadern
    if (d === 'glut' && h % 4 === 0) { const g = 0.5 + 0.5 * Math.sin(time * 2 + tx); r(4 + pick(6, 3), 5, 1, 4, `rgba(255,${90 + g * 60 | 0},30,${0.5 + g * 0.4})`); }
    if (d === 'pilz' && h % 5 === 0) r(2 + pick(10, 4), 2 + pick(6, 8), 3, 1, '#4a7a3a');     // Moos
    if (!dn) {
      for (let i = 0; i < 3; i++) if ((h >> (i * 3)) % 3 === 0) {   // Tropfsteine hängen von der Wand
        const x = 2 + i * 5 + pick(2, i + 4);
        r(x, 15, 2, 1, F[10]); r(x, 16, 1, 1, F[12]);
      }
      if (d === 'frost') { for (let x = 1; x < 16; x += 3) r(x, 14, 1, 2 + ((h >> x) & 1), '#d8f0ff'); r(0, 9, 16, 1, '#e8f6ff'); }   // Eiszapfen, Raureif
      if (d === 'pfuetze' && h % 4 === 0) { const t = (time * 0.8 + tx * 0.37) % 1; r(7, 9 + t * 7, 1, 1, '#9ad8f0'); }                // Tropfen fällt
      if (fx.fackelAn?.(tx, ty)) fackel(7, 9);
    }
    if (!up && d === 'frost') r(0, 0, 16, 2, '#f4faff');                                  // Schnee auf dem Grat
  };
  const hoehlenBoden = () => {
    const d = fx.hoehle.deko;
    const anWand = nb(0, -1) === 'rock', links = nb(-1, 0) === 'rock', rechts = nb(1, 0) === 'rock';
    if (d === 'netz' && anWand && (links || rechts) && h % 2 === 0) {   // Spinnennetz in der Ecke
      const x0 = links ? 0 : 15, sx = links ? 1 : -1;
      for (let i = 0; i < 7; i++) { r(x0 + sx * i, 0, 1, 1, 'rgba(230,230,240,0.55)'); r(x0, i, 1, 1, 'rgba(230,230,240,0.55)'); r(x0 + sx * (6 - i), i, 1, 1, 'rgba(230,230,240,0.45)'); }
      r(x0 + sx * 2, 2, 1, 1, 'rgba(230,230,240,0.5)'); r(x0 + sx * 3, 3, 1, 1, 'rgba(230,230,240,0.5)');
    }
    if (d === 'netz' && h % 29 === 0) { r(4, 9, 6, 1, '#d8d0bc'); r(3, 8, 1, 3, '#d8d0bc'); r(10, 8, 1, 3, '#d8d0bc'); r(9, 4, 3, 3, '#e8e0cc'); r(9, 5, 1, 1, OUT); }   // Knochen
    if (d === 'pfuetze' && h % 7 === 0) { const g = 0.5 + 0.5 * Math.sin(time * 1.5 + tx); r(3, 8, 9, 4, '#2a4a5a'); r(4, 9, 7, 2, '#3a6a80'); r(5 + g * 3, 9, 2, 1, '#9ad8f0'); }
    if (d === 'erz' && h % 9 === 0) { r(3, 10, 3, 2, '#6a5040'); r(9, 11, 2, 1, '#5a4030'); r(4, 10, 1, 1, '#e8c050'); }   // Geröll mit Erz
    if (d === 'frost' && h % 4 === 0) { r(2 + pick(6, 3), 4 + pick(6, 7), 5, 2, 'rgba(230,246,255,0.55)'); r(9, 11, 3, 1, 'rgba(230,246,255,0.45)'); }
    if (d === 'pilz' && h % 9 === 0) {                                // leuchtende Pilze
      const g = 0.55 + 0.45 * Math.sin(time * 2 + tx * 1.7);
      r(3, 10, 1, 3, '#c8d0b0'); r(2, 9, 3, 1, `rgba(120,255,200,${g})`); r(9, 12, 1, 2, '#c8d0b0'); r(8, 11, 3, 1, `rgba(140,220,255,${g})`);
      r(1, 7, 6, 5, `rgba(120,255,200,${g * 0.12})`);
    }
    if (d === 'glut' && h % 8 === 0) { const g = 0.5 + 0.5 * Math.sin(time * 2.5 + ty); r(3, 7, 5, 1, `rgba(255,110,30,${g})`); r(7, 8, 1, 3, `rgba(255,110,30,${g})`); r(8, 10, 4, 1, `rgba(255,150,40,${g * 0.8})`); }
    if (h % 31 === 0) { r(6, 9, 4, 5, fx.hoehle.boden[3]); r(7, 6, 2, 3, fx.hoehle.boden[3]); r(7, 6, 1, 7, fx.hoehle.boden[2]); r(5, 14, 6, 1, 'rgba(0,0,0,0.25)'); }   // kleiner Tropfstein am Boden
  };
  const ground = () => {                                          // Boden wie in der Umgebung (für Büsche, Steine, Schilder)
    const g = groundName();
    if (g === 'grass') grass(); else drawTile(ctx, g, ox, oy, T, tx, ty, time, fx, nb);
  };
  const treeTile = (pine, obst = null) => {
    const C = obst === 'kirsch' ? TREE_COL.kirsch
      : fx.elbenwald ? TREE_COL[pine ? 'pineElben' : 'elben']                                   // edel: keine toten Bäume
      : fx.orkland && !obst ? (h % 2 ? TREE_COL.verkohlt : TREE_COL.tot)
      : fx.duester ? (!pine && h % 9 === 0 ? TREE_COL.tot : TREE_COL[pine ? 'pineDuester' : 'leafDuester']) : TREE_COL[pine ? 'pine' : 'leaf'];
    const g = groundName();
    const dy = fx.nurKrone ? -KRONE_UEBERHANG : 0;                  // Krone ragt nach oben ins Feld dahinter (wie bei den DS-Spielen)
    if (!fx.nurKrone) {
    drawTile(ctx, g, ox, oy, T, tx, ty, time, fx, nb);              // Boden darunter (Gras, Schnee, Sand, Waldboden ...)
    const up = isTreeN(nb(0, -1)), dn = isTreeN(nb(0, 1)), lf = isTreeN(nb(-1, 0)), rt = isTreeN(nb(1, 0));
    // Malt die Welt die Krone 5 Pixel höher (kronenSpaeter), rutscht alles mit: sonst schwebt die Krone über einer Lücke
    const s = fx.kronenSpaeter ? KRONE_UEBERHANG : 0;
    const yy = (y) => Math.max(0, y - s);
    // Blätterdach zwischen den Kronen: Seiten zu Nachbarbäumen, Ecken nur, wenn alle drei Nachbarn Bäume sind
    if (up) r(4, 0, 8, yy(4), C.canopy);
    if (lf) r(0, yy(4), 4, 10 - s / 2, C.canopy);
    if (rt) r(12, yy(4), 4, 10 - s / 2, C.canopy);
    if (up && lf && isTreeN(nb(-1, -1))) r(0, 0, 5, 5, C.canopy);
    if (up && rt && isTreeN(nb(1, -1))) r(11, 0, 5, 5, C.canopy);
    if (dn && lf && isTreeN(nb(-1, 1))) r(0, 10, 5, 6, C.canopy);
    if (dn && rt && isTreeN(nb(1, 1))) r(11, 10, 5, 6, C.canopy);
    if (dn) r(3, 13, 10, 3, C.canopy);                              // dichter Wald: Schatten zur Krone darunter
    // Stamm immer: von unter der Krone bis zum Boden, mit Wurzeln und rundem Schatten
    const oben = 12 - s, holz = fx.elbenwald ? ['#8a94a8', '#c8d0dc', '#eef2f8'] : fx.orkland ? ['#1a1410', '#2e241c', '#463a2e'] : pine ? ['#5a3a20', '#7a5030', '#946238'] : ['#6a4424', '#8a5a30', '#a8743e'];   // Elben: Silberrinde, Orks: verkohlt
    const schatten = g === 'snow' ? 'rgba(60,80,120,0.28)' : 'rgba(8,24,12,0.34)';
    r(3, 14, 10, 2, schatten); r(2, 15, 12, 1, schatten); r(4, 13, 8, 1, schatten);
    r(6, oben, 4, 16 - oben - 1, OUT);
    r(5, 13, 6, 2, OUT);                                            // Wurzelansatz
    r(7, oben, 2, 16 - oben - 2, holz[1]);
    r(6, 13, 4, 1, holz[1]);
    r(7, oben, 1, 16 - oben - 2, holz[2]);                          // Licht von links
    r(8, oben + 2, 1, 2, holz[0]);                                  // Rinde
    r(5, 14, 1, 1, holz[0]); r(10, 14, 1, 1, holz[0]);              // Wurzeln
    if (!fx.duester && !pine && h % 4 === 0) { r(2, 13, 1, 1, '#e8e0a0'); r(13, 14, 1, 1, '#f4f0f8'); }   // Blümchen am Fuß
    }
    if (fx.kronenSpaeter && !fx.nurKrone) return;                   // die Welt malt die Krone später, zwischen die Figuren sortiert
    const mask = pine ? PINE : LEAF;
    const flip = pick(2, 6) === 1 && !pine;                          // gespiegelte Kronen: weniger Gleichförmigkeit
    const wind = Math.sin(time * 1.1 + tx * 0.55 + ty * 0.21);       // Wind: obere Kronenhälfte wiegt einen Pixel (Welle über den Wald)
    const sway = wind > 0.55 ? 1 : wind < -0.75 ? -1 : 0;
    for (let y = 0; y < mask.length; y++) {
      const row = mask[y];
      const sx = y < 7 ? sway : 0;
      for (let x = 0; x < 16; x++) {
        const c = row[flip ? 15 - x : x];
        if (c === '.') continue;
        r(x + sx, y + dy, 1, 1, C[c]);
      }
    }
    if (obst === 'apfel') for (const [ax, ay] of [[4, 4], [10, 3], [7, 7], [12, 8], [3, 9], [9, 10]]) { r(ax, ay + dy, 2, 2, '#e0394a'); r(ax, ay + dy, 1, 1, '#ff9a9a'); }
    if (obst === 'kirsch') {                                         // Blüten wehen herab
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.4 + i / 3 + tx * 0.13) % 1;
        r(3 + ((i * 5 + tx) % 10) + Math.round(Math.sin(p * 6) * 1.5), 6 + p * 9 + dy, 1, 1, '#ffd8ec');
      }
    }
    if (fx.snowy || fx.schneeDecke || g === 'snow') {                // Schneehäubchen
      r(pine ? 6 : 5, (pine ? 1 : 1) + dy, pine ? 3 : 6, 1, '#f4f8ff');
      r(pine ? 5 : 3, (pine ? 5 : 2) + dy, pine ? 5 : 4, 1, '#e4ecfa');
      if (pine) r(4, 9 + dy, 7, 1, '#e4ecfa');
    }
  };

  if (MOEBEL_BILDER.has(name)) {                                   // Möbel im eigenen Haus: src/dorf/moebelbild.js
    zeichneMoebel(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, pick, tile: (n) => drawTile(ctx, n, ox, oy, T, tx, ty, time, fx, nb) });
    return;
  }
  if (MAUER_BILDER.has(name)) {                                    // Stadtmauern: src/world/stadtmauerbild.js
    zeichneStadtmauer(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT });
    return;
  }
  if (PALAST_BILDER.has(name)) {                                   // Paläste von außen: src/world/palastbild.js
    zeichnePalast(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT });
    return;
  }
  if (BURG_BILDER.has(name)) {                                     // Burg um das Heimatdorf: src/dorf/burgbild.js
    zeichneBurg(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT });
    return;
  }
  if (TEMPEL_BILDER.has(name)) {                                   // Tempel der Völker: src/world/tempelbild.js
    zeichneTempel(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT });
    return;
  }
  if (ZIERDE_BILDER.has(name)) {                                   // Zierde der Welt (Brunnen, Laternen, Statuen): src/world/zierdebild.js
    zeichneZierde(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, pick, ground, tile: (n) => drawTile(ctx, n, ox, oy, T, tx, ty, time, fx, nb) });
    return;
  }
  if (DEKO_BILDER.has(name)) {                                     // Dorf-Deko: eigene Bilder in src/dorf/dekobild.js
    zeichneDeko(name, { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, pick, ground, tile: (n) => drawTile(ctx, n, ox, oy, T, tx, ty, time, fx, nb) });
    return;
  }

  switch (name) {
    // ---------- draußen ----------
    case 'grass':
      grass();
      groundShadow();
      break;

    case 'path': {
      const P = fx.elbenwald ? ['#8a94a0', '#a8b2bc', '#6a7a78', '#3a6a5a', '#5a6a6a']          // Elben: helle Steinplatten mit Moosfugen
        : fx.orkland ? ['#6a5a44', '#7a6a50', '#54463a', '#3e3428', '#5a4c3a']                 // Orks: festgetretene Asche
        : fx.duester ? ['#8a7650', '#9a8660', '#76643e', '#5e4e30', '#706040'] : ['#dcc48e', '#e8d4a2', '#c8ac74', '#a88c58', '#c4a870'];   // düsterer Wald: matschiger Pfad
      r(0, 0, 16, 16, P[0]);
      r(0, 0, 16, 1, P[1]);
      r(1 + pick(5, 3), 3 + pick(5, 6), 3, 2, P[2]);
      r(8 + pick(5, 8), 9 + pick(4, 11), 2, 2, P[2]);
      if (h % 3 === 0) r(4 + pick(6, 14), 12, 1, 1, P[3]);
      if (fx.elbenwald) { r(0, 7, 16, 1, P[3]); r(7 + (ty & 1) * 4, 0, 1, 7, P[3]); r(3 + (ty & 1) * 6, 8, 1, 8, P[3]); }   // Plattenfugen mit Moos
      edges(wegRand, 2, P[4], P[1]);                                  // Wegrand zum Gras (und Schnee, Asche) hin
      rundeEcken(wegRand, P[4]);                                      // runde Ecken statt Vierecke
      groundShadow();
      break;
    }

    case 'sand':
      r(0, 0, 16, 16, '#f0dca0');
      r(2 + pick(6, 3), 3 + pick(8, 6), 1, 1, '#d8c080');
      r(9 + pick(5, 9), 9 + pick(5, 12), 2, 1, '#d8c080');
      r(3 + pick(8, 13), 12, 1, 1, '#fff2c8');
      rundeEcken((n) => n === 'grass' || n === 'flower' || n === 'tallgrass', '#d8c080');   // Sand läuft rund ins Gras aus
      groundShadow();
      break;

    case 'tree':                                                     // Laubbaum: runde Krone auf dem Boden, im Wald wachsen die Kronen zusammen
      treeTile(!!fx.schneeDecke);                                    // im Schnee der Berge: Tannen statt Laubbäume
      break;

    case 'obstApfel': case 'obstKirsche':                            // Dorf: Apfelbaum und Kirschblütenbaum
      treeTile(false, name === 'obstApfel' ? 'apfel' : 'kirsch');
      break;

    case 'water': {
      const Wc = fx.duester ? ['#1e3a44', '#16303a', '#4a7a80', '#3a6670', '#2a525c', '#7aa0a0', '#5a8488'] : ['#3a7bd5', '#2f68bd', '#9fcdf8', '#7fb4ee', '#5a97e0', '#e4f6ff', '#8ec8f5'];   // düsterer Wald: schwarzer Weiher
      r(0, 0, 16, 16, Wc[0]);
      r(0, 8, 16, 8, Wc[1]);                                         // tieferes Wasser unten
      const wave = Math.floor(time * 3 + tx + ty) % 4;               // vier Wellenphasen: Wasser fließt ruhiger
      const wx = [0, 2, 4, 2][wave];
      r(1 + wx * 1.25, 3, 5, 1, Wc[2]);
      r(9 - wx * 1.25, 6, 4, 1, Wc[3]);
      r(2 + wx, 11, 5, 1, Wc[4]);
      r(10 - wx * 0.75, 13, 4, 1, Wc[3]);
      if ((Math.floor(time * 3) + tx * 3 + ty) % 9 === 0) r(7, 5, 1, 1, fx.duester ? '#a0c8c0' : '#ffffff');   // Glitzern
      edges((n) => !!n && n !== 'water' && n !== 'seerose' && n !== 'bruecke', 2, Wc[5], Wc[6]);      // Uferschaum
      rundeEcken((n) => !!n && BODEN_FARBE[n] !== undefined, Wc[5]);   // runde Buchten statt eckiger Ufer
      break;
    }

    case 'flower':
      ground();                                                      // Blumen auf dem Boden der Umgebung (im Sand kein grünes Quadrat)
      for (const [fx2, fy2, c] of [[3, 4, '#f0587a'], [10, 8, '#ffe14a'], [5, 11, '#ffffff'], [12, 3, '#ffe14a']]) {
        r(fx2, fy2, 2, 2, c);
        r(fx2, fy2 + 2, 1, 2, '#3f8a30');
        r(fx2 + 0, fy2, 1, 1, 'rgba(255,255,255,0.5)');
      }
      break;

    case 'tallgrass': {                                              // hohes Gras: Büschel versetzt wie Ziegel, Wind wiegt die Spitzen als Welle über das Feld
      const frost = fx.volk === 'zwerge' || fx.schneeDecke;          // Berge der Zwerge: bereifte Heide statt sattem Grün
      const steppe = !frost && (fx.orkland || fx.volk === 'ork');     // Orkland: trockenes, gelbbraunes Steppengras
      r(0, 0, 16, 16, frost ? '#64766c' : steppe ? '#5a4e30' : fx.duester ? '#1e4a24' : '#2c7c2e');   // eine Farbe über alle Felder: keine Quadrate (düsterer Wald: dunkler)
      r(0, 7, 16, 1, 'rgba(8,40,18,0.22)');
      const STAMP = [                                               // L hell, M mittel, D dunkel, . leer
        '....L....',
        '.L..L..L.',
        '.L..M..M.',
        '.M.LM.LM.',
        '.MMLMMLM.',
        '..MMMMM..',
        '..DMMMD..',
        '...DDD...',
      ];
      const COL = frost ? { L: '#eef4f8', M: '#98aca0', D: '#56685e' } : steppe ? { L: '#d8c070', M: '#9a8648', D: '#5e5030' } : fx.duester ? { L: '#7aa860', M: '#3a7a34', D: '#1e5424' } : { L: '#c6f88e', M: '#5fc443', D: '#2d8c32' };   // düsterer Wald: gedämpft
      // Windwelle: wandert langsam in Weltkoordinaten von links nach rechts, dadurch hängen benachbarte Büschel zusammen
      const wind = (gx, gy) => Math.sin(time * 2.1 - gx * 0.045 - gy * 0.02) + 0.45 * Math.sin(time * 3.7 - gx * 0.09);
      const stamp = (sx, sy) => {
        const w = wind(tx * 16 + sx + 4, ty * 16 + sy);
        const lean = w > 0.75 ? 1 : w < -0.9 ? -1 : 0;               // -1, 0, +1 Pixel
        const px = (x, y) => (x >= 0 && y >= 0 && x < 9 && y < 8) ? STAMP[y][x] : '.';
        const shift = (y) => (y < 3 ? lean : 0);
        for (let y = -1; y <= 8; y++) for (let x = -1; x <= 9; x++) {   // Umriss: leere Nachbarn von Farbpixeln
          if (px(x, y) !== '.') continue;
          if (px(x - 1, y) !== '.' || px(x + 1, y) !== '.' || px(x, y - 1) !== '.' || px(x, y + 1) !== '.') r(sx + x + shift(y), sy + y, 1, 1, frost ? '#3a4a42' : '#17461a');
        }
        for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
          const c = STAMP[y][x];
          if (c !== '.') r(sx + x + shift(y), sy + y, 1, 1, COL[c]);
        }
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, T, T);
      ctx.clip();
      stamp(-0.5, -0.5); stamp(7.5, -0.5);                          // obere Reihe
      stamp(-4.5, 7.5); stamp(3.5, 7.5); stamp(11.5, 7.5);          // untere Reihe, um halbe Breite versetzt
      ctx.restore();
      // weicher Rand zum normalen Gras: Pixel-Raster statt dunkler Linie
      for (const [side, dx, dy] of SIDES) {
        if (nb(dx, dy) === 'tallgrass') continue;
        for (let d = 0; d < 3; d++) for (let i = 0; i < 16; i++) {
          if ((hash(tx * 16 + i + (dy ? 0 : d * 7), ty * 16 + d + (dx ? i : 0)) % 3) > 0 && (i + d) % 2 === 0 && d < 3 - ((hash(i + d, tx + ty * 5) % 2))) {
            const [x, y] = side === 't' ? [i, d] : side === 'b' ? [i, 15 - d] : side === 'l' ? [d, i] : [15 - d, i];
            r(x, y, 1, 1, frost ? '#8a9c92' : bodenFarbe('grass'));
          }
        }
      }
      rundeEcken((n) => !!n && n !== 'tallgrass' && BODEN_FARBE[n] !== undefined, frost ? '#3a4a42' : steppe ? '#3e3420' : '#17461a', null, false);   // runde Ecken der Grasfläche
      break;
    }

    // ---------- Sperren: mit passender Fähigkeit sieht man sie "geöffnet" ----------
    case 'bush': {
      ground();
      if (fx.abilities?.sichel) {                                    // abgeschnitten: nur noch Stümpfe
        for (const [sx, sy] of [[3, 5], [9, 3], [11, 10], [5, 11]]) { r(sx, sy, 2, 2, '#7a5a30'); r(sx, sy, 2, 1, '#b08848'); }
        r(6, 8, 3, 1, '#5aa83c');
        break;
      }
      r(1, 3, 14, 12, OUT); r(0, 5, 16, 8, OUT); r(3, 1, 10, 2, OUT);
      r(1, 4, 14, 10, '#2f7a2c'); r(3, 2, 10, 2, '#2f7a2c');
      r(3, 2, 10, 4, '#3f9a38');
      for (const [bx, by] of [[3, 3], [8, 2], [11, 6], [4, 8], [9, 9]]) { r(bx, by, 3, 2, '#7ad852'); r(bx, by, 1, 1, '#c8f6a0'); }
      r(1, 11, 14, 3, '#1f5a22');
      r(2, 14, 12, 1, 'rgba(0,0,0,0.25)');
      break;
    }

    case 'boulder': {
      ground();
      if (fx.abilities?.kraftring) {                                 // beiseite geschoben: Geröll
        r(2, 11, 4, 3, OUT); r(3, 11, 2, 2, '#9a9aaa');
        r(9, 12, 5, 3, OUT); r(10, 12, 3, 2, '#8a8a9c');
        break;
      }
      r(1, 3, 14, 12, OUT);
      r(2, 3, 12, 11, '#8a8a9c');
      r(3, 4, 7, 4, '#b4b4c4');
      r(3, 4, 3, 1, '#dcdce8');
      r(9, 9, 5, 4, '#6a6a7c');
      r(4, 10, 4, 1, '#6a6a7c');
      r(1, 14, 14, 1, 'rgba(0,0,0,0.25)');
      break;
    }

    case 'cliff': {
      if (fx.abilities?.kletterhaken) {                              // mit Haken und Seil: Weg nach oben
        r(0, 0, 16, 16, '#7a6a58');
        r(5, 0, 2, 16, '#c8a870'); r(9, 0, 2, 16, '#c8a870');
        for (let y = 1; y < 16; y += 3) r(5, y, 6, 1, '#e8d098');
        r(5, 0, 1, 16, '#e8d098');
        break;
      }
      r(0, 0, 16, 16, '#6a5a4c');
      r(0, 0, 16, 5, '#8a7a68');
      for (let i = 0; i < 4; i++) { r(i * 4 + (pick(3, 3)), 5, 1, 11, '#4a3c30'); }
      r(0, 5, 16, 1, '#4a3c30');
      r(2 + pick(5, 5), 8, 4, 1, '#9a8a76');
      r(0, 15, 16, 1, OUT);
      break;
    }

    case 'rapids': {
      r(0, 0, 16, 16, '#2f6fc0');
      const wv = Math.floor(time * 3 + tx + ty) % 4;
      for (let i = 0; i < 4; i++) r((i * 5 + wv * 3) % 14, 2 + i * 4, 5, 1, '#cfe8ff');   // schnelle Strömung
      r(0, 14, 16, 2, '#245aa0');
      if (fx.abilities?.floss) {                                     // Floß aus Baumstämmen
        r(1, 5, 14, 7, OUT);
        for (let i = 0; i < 3; i++) { r(2, 6 + i * 2, 12, 2, i % 2 ? '#8a5a30' : '#a8743c'); r(2, 6 + i * 2, 12, 1, '#c89458'); }
      }
      break;
    }

    case 'lava': {
      const g2 = Math.floor(time * 2 + tx * 2 + ty) % 3;
      r(0, 0, 16, 16, '#c8341c');
      r(0, 0, 16, 16, g2 === 0 ? 'rgba(255,140,40,0.35)' : 'rgba(255,200,60,0.15)');
      for (const [lx, ly] of [[2, 3], [9, 2], [5, 9], [11, 11], [1, 13]]) r(lx + (g2 === 1 ? 1 : 0), ly, 4, 2, '#ffb030');
      if (fx.abilities?.aschenschuhe) { r(0, 0, 16, 16, 'rgba(40,20,20,0.55)'); r(3, 4, 10, 8, '#3a2a28'); }   // erkaltete Kruste
      break;
    }

    case 'itemBall': {                                               // Fundstück: kleine Holztruhe mit Goldbeschlag (A öffnet sie)
      ground();
      r(2, 13, 12, 2, 'rgba(20,16,30,0.3)');
      r(2, 4, 12, 10, OUT);
      r(3, 5, 10, 3, '#b06a2c'); r(3, 5, 10, 1, '#d08a4a'); r(3, 9, 10, 4, '#8a4e22'); r(3, 8, 10, 1, OUT);
      r(5, 5, 1, 8, '#e0b040'); r(10, 5, 1, 8, '#e0b040');
      r(7, 7, 2, 3, '#f8d860'); r(7, 9, 2, 1, OUT);
      if (Math.floor(time * 2 + tx * 3) % 5 === 0) r(12, 3, 1, 1, '#ffffff');   // kurzes Funkeln
      break;
    }

    case 'planks':
      r(0, 0, 16, 16, '#7a5330');
      for (let i = 0; i < 4; i++) { r(0, i * 4, 16, 1, '#a07040'); r(0, i * 4 + 3, 16, 1, '#4a3018'); }
      r(1 + pick(3, 2), 1, 1, 1, '#2c1c0c'); r(13 - pick(3, 5), 9, 1, 1, '#2c1c0c');
      break;
    case 'moor':
      r(0, 0, 16, 16, '#3f6a42');
      r(2 + pick(8, 3), 4 + pick(6, 4), 5, 2, '#2c5058');             // Tümpel
      r(8 + pick(5, 7), 11, 3, 1, '#2c5058');
      r(1 + pick(10, 9), 2, 1, 3, '#7fae60'); r(12 - pick(6, 11), 8, 1, 3, '#7fae60');
      r(0, 0, 16, 16, 'rgba(200,230,230,' + (0.08 + 0.05 * Math.sin(time * 0.9 + tx * 0.7 + ty * 0.4)).toFixed(3) + ')');   // Nebel
      break;
    case 'snow':
      r(0, 0, 16, 16, '#eaf3fc');
      r(2 + pick(8, 3), 4 + pick(6, 4), 3, 1, '#c8dcf0'); r(9 + pick(5, 7), 11, 4, 1, '#c8dcf0');
      r(1 + pick(12, 9), 2 + pick(9, 5), 1, 1, '#ffffff'); r(10, 7 + pick(5, 2), 1, 1, '#ffffff');
      groundShadow();
      break;
    case 'deepSnow':
      r(0, 0, 16, 16, '#dce9f6');
      r(1 + pick(6, 3), 3, 6, 2, '#b9d0e6'); r(8 + pick(5, 7), 9, 6, 2, '#b9d0e6');
      r(2 + pick(9, 4), 6 + pick(5, 8), 1, 1, '#ffffff'); r(12, 12, 1, 1, '#ffffff');
      break;
    case 'ash':
      r(0, 0, 16, 16, '#5a4e54');
      r(2 + pick(8, 3), 4 + pick(6, 4), 3, 1, '#473c42'); r(9 + pick(5, 7), 11, 4, 1, '#7a6a70');
      if (hash(tx, ty) % 9 === 0) r(5 + pick(6, 2), 8, 1, 1, Math.floor(time * 3 + tx) % 2 ? '#e0602a' : '#a03a1c');   // Glut
      break;
    case 'ruinFloor':
      r(0, 0, 16, 16, '#8f897b');
      r(0, 7, 16, 1, '#6e695e'); r(7, 0, 1, 16, '#6e695e'); r(0, 15, 16, 1, '#6e695e'); r(15, 0, 1, 16, '#6e695e');
      if (hash(tx * 3, ty) % 4 === 0) r(2 + pick(8, 5), 2 + pick(8, 6), 3, 2, '#5f7a4a');       // Moos
      break;
    case 'ruinPillar':
      r(0, 0, 16, 16, '#8f897b');
      r(3, 0, 10, 16, OUT); r(4, 0, 8, 16, '#b4ad9c'); r(4, 0, 2, 16, '#cfc9b8'); r(10, 0, 2, 16, '#8a8473');
      r(2, 0, 12, 2, '#a39c8b'); r(2, 14, 12, 2, '#a39c8b');
      break;
    case 'hotspring': {
      r(0, 0, 16, 16, '#3fb9b0');
      const hv = Math.floor(time * 2 + tx + ty) % 3;
      r(2 + hv, 4, 5, 1, '#a8f0e8'); r(8 - hv, 10, 5, 1, '#a8f0e8');
      r(0, 0, 16, 1, '#2a8a88'); r(0, 15, 16, 1, '#2a8a88');
      r(5, 1 + (Math.floor(time * 4) % 3), 2, 2, 'rgba(255,255,255,0.45)');   // Dampf
      break;
    }
    case 'deepwater': {
      r(0, 0, 16, 16, '#17387a');
      const dv = Math.floor(time * 2 + tx + ty) % 4;
      r((dv * 3) % 12, 3, 4, 1, '#2f5ca8'); r((dv * 5 + 6) % 12, 9, 4, 1, '#2f5ca8');
      if (fx.abilities?.taucherglocke) {                              // Taucherglocke: Messingglocke mit Fenster
        r(3, 3, 10, 10, OUT); r(4, 4, 8, 8, '#c8a040'); r(5, 5, 6, 3, '#9ed8f0'); r(4, 11, 8, 1, '#8a6a20');
      }
      break;
    }
    case 'sign':
      ground();
      r(7, 9, 2, 7, '#5b3a1c');
      r(1, 1, 14, 9, OUT);
      r(2, 2, 12, 7, '#d9a85f');
      r(2, 2, 12, 1, '#efc98a');
      r(4, 4, 8, 1, '#8a6330');
      r(4, 6, 6, 1, '#8a6330');
      break;

    case 'pedestal': {
      grass();
      r(2, 8, 12, 8, OUT);
      r(3, 9, 10, 7, '#8a8a9c');
      r(3, 9, 10, 1, '#b8b8c8');
      r(2, 7, 12, 3, '#c9c9d8');
      const orb = { 19: '#f0803c', 20: '#4a90e2', 21: '#5cc05a' }[tx] ?? '#f2d03c';
      r(4, 1, 8, 8, OUT);
      r(5, 2, 6, 6, orb);
      r(5, 2, 2, 2, '#ffffff');
      r(9, 5, 2, 3, 'rgba(0,0,0,0.25)');
      break;
    }

    case 'runenstein': {                                    // aufrechter Stein mit leuchtenden Runen (Frostheiligtum)
      ground();
      r(2, 14, 12, 2, 'rgba(0,0,0,0.22)');
      r(3, 1, 10, 14, OUT);
      r(2, 3, 12, 11, OUT);
      r(4, 2, 8, 12, '#8f95a8');
      r(3, 4, 10, 9, '#8f95a8');
      r(4, 2, 8, 1, '#b9bfd0');
      r(3, 4, 1, 8, '#a7adc0');
      r(11, 4, 2, 9, '#6f7488');
      const glanz = '#7fd4ff';
      r(6, 4, 1, 4, glanz); r(6, 4, 3, 1, glanz); r(8, 6, 1, 3, glanz);   // Rune oben
      r(5, 10, 5, 1, glanz); r(7, 9, 1, 3, glanz);                          // Rune unten
      r(3, 1, 3, 1, '#f4f8ff'); r(4, 2, 2, 1, '#f4f8ff');                   // Schnee auf der Kante
      break;
    }

    // ---------- Häuser ----------
    case 'roofGreen': roof('Green', false); break;
    case 'eaveGreen': roof('Green', true); break;
    case 'eaveGreenMoon': roof('Green', true, 'moon'); break;
    case 'roofBlue': roof('Blue', false); break;
    case 'eaveBlue': roof('Blue', true); break;
    case 'eaveBlueCoin': roof('Blue', true, 'coin'); break;
    case 'roofYellow': roof('Yellow', false); break;
    case 'roofPurple': roof('Purple', false); break;
    case 'eavePurple': roof('Purple', true); break;
    case 'eavePurpleBadge': roof('Purple', true, 'leaf'); break;
    case 'eaveYellow': roof('Yellow', true); break;

    case 'wall': {
      if (istGastWand()) { gastWand(false); outline((n) => !isBuilding(n)); break; }
      if (fx.mittelalter && volkWand(false)) { outline((n) => !isBuilding(n)); break; }
      if (fx.mittelalter) {                                          // Fachwerk mit Fensterläden, nachts warmes Licht
        maWand(false);
        r(4, 3, 8, 7, MA_BALKEN);
        r(5, 4, 6, 5, nachtFenster ? '#f4c060' : '#4e6074');
        if (nachtFenster) { r(5, 4, 6, 2, '#ffe4a0'); r(3, 2, 10, 9, 'rgba(255,196,96,0.16)'); }
        else { r(5, 4, 2, 1, '#a8c0d4'); r(5, 5, 1, 1, '#7e96ac'); r(9, 7, 2, 1, '#3a4858'); }
        r(8, 4, 1, 5, MA_BALKEN); r(5, 6, 6, 1, MA_BALKEN);          // Sprossen
        r(2, 3, 2, 7, '#6a4a2a'); r(12, 3, 2, 7, '#6a4a2a');          // Fensterläden
        r(2, 3, 2, 1, '#8a6038'); r(12, 3, 2, 1, '#8a6038'); r(3, 5, 1, 1, '#3a3a44'); r(12, 5, 1, 1, '#3a3a44');
        if (h % 3 === 0) { r(4, 10, 8, 1, '#6a4424'); r(5, 9, 1, 1, '#e04a5a'); r(7, 9, 1, 1, '#f0d040'); r(9, 9, 1, 1, '#e86a9a'); r(10, 9, 1, 1, '#5aa848'); }   // Blumenkasten
        outline((n) => !isBuilding(n));
        break;
      }
      const [wf, sockel, kante] = WAENDE[fx.stil?.(tx, ty)] ?? WAENDE.creme;
      r(0, 0, 16, 16, wf);
      if (fx.stil?.(tx, ty) === 'holz') for (let y = 4; y < 13; y += 3) r(0, y, 16, 1, sockel);   // Holzbretter
      if (fx.stil?.(tx, ty) === 'stein') for (let y = 3; y < 13; y += 3) { r(0, y, 16, 1, sockel); r(((y / 3) % 2) * 5 + 2, y - 2, 1, 2, sockel); r(((y / 3) % 2) * 5 + 10, y - 2, 1, 2, sockel); }
      r(0, 0, 16, 3, 'rgba(0,0,0,0.12)');                            // Schatten unter dem Dach
      r(0, 13, 16, 3, sockel);                                       // Sockel
      r(0, 13, 16, 1, kante);
      r(3, 4, 10, 8, OUT);                                           // Fenster
      r(4, 5, 8, 6, '#8fc4ee');
      r(4, 5, 8, 2, '#c4e4fa');
      r(7, 5, 2, 6, wf);
      r(4, 8, 8, 1, wf);
      outline((n) => !isBuilding(n));
      break;
    }

    case 'door':
      if (istGastWand()) { gastWand(true); outline((n) => !isBuilding(n)); break; }
      if (fx.mittelalter && volkWand(true)) { outline((n) => !isBuilding(n)); break; }
      if (fx.mittelalter) {                                          // Bogentür aus Bohlen mit Eisenbändern und Laterne
        maWand(true);
        r(3, 3, 10, 13, OUT); r(4, 2, 8, 1, OUT);
        r(4, 4, 8, 12, '#7a4a26'); r(5, 3, 6, 1, '#7a4a26');
        r(6, 3, 1, 13, '#5a3418'); r(9, 3, 1, 13, '#5a3418');
        r(4, 4, 8, 1, '#946038');
        r(4, 7, 8, 1, '#3a3a44'); r(4, 12, 8, 1, '#3a3a44'); r(4, 7, 1, 1, '#6a6a78'); r(4, 12, 1, 1, '#6a6a78');
        r(10, 9, 1, 2, '#c8a040');
        r(13, 4, 2, 1, '#3a3a44'); r(13, 5, 2, 3, OUT); r(13, 5, 2, 2, nachtFenster ? '#ffd870' : '#a89068');   // Laterne
        if (nachtFenster) r(11, 3, 6, 7, 'rgba(255,210,110,0.18)');
        r(2, 15, 12, 1, '#9a9088');                                  // Trittstein
        outline((n) => !isBuilding(n));
        break;
      }
      r(0, 0, 16, 16, '#f2e8cc');
      r(0, 0, 16, 3, 'rgba(0,0,0,0.12)');
      r(0, 13, 16, 3, '#b8aa88');
      r(2, 1, 12, 15, OUT);
      r(3, 2, 10, 14, '#8a5a2e');
      r(3, 2, 10, 2, '#a8723c');
      r(4, 4, 3, 5, '#6e4622'); r(9, 4, 3, 5, '#6e4622');
      r(4, 10, 3, 5, '#6e4622'); r(9, 10, 3, 5, '#6e4622');
      r(10, 9, 2, 2, '#ffe14a');
      r(0, 15, 16, 1, '#8a7a58');
      outline((n) => !isBuilding(n));
      break;

    // ---------- Innenräume ----------
    case 'floor':
      floorTile();
      break;

    case 'innerWall': {
      const tap = TAPETEN[fx.innen?.()?.tapete] ?? TAPETEN.creme;     // Haus im Heimatdorf: selbst gewählte Tapete
      const [oben, unten, leiste, kante, akzent] = tap.farben;
      r(0, 0, 16, 16, ty % 2 ? unten : oben);
      const hoehe = ty % 2 ? 12 : 16;
      if (tap.muster === 'streifen') for (let x = 1; x < 16; x += 5) r(x, 0, 2, hoehe, akzent);
      if (tap.muster === 'holz') for (let x = (ty % 2) * 2; x < 16; x += 5) { r(x, 0, 1, hoehe, leiste); r(x + 1, 0, 1, hoehe, akzent); }
      if (tap.muster === 'ziegel') for (let y = 0; y < hoehe; y += 4) { r(0, y + 3, 16, 1, akzent); r(((y / 4 + ty) % 2) * 4 + 3, y, 1, 3, akzent); r(((y / 4 + ty) % 2) * 4 + 11, y, 1, 3, akzent); }
      if (tap.muster === 'herzen') { const hx = (tx % 2) * 8 + 3, hy = ty % 2 ? 4 : 8; r(hx, hy, 2, 1, akzent); r(hx + 3, hy, 2, 1, akzent); r(hx, hy + 1, 5, 1, akzent); r(hx + 1, hy + 2, 3, 1, akzent); r(hx + 2, hy + 3, 1, 1, akzent); }
      if (tap.muster === 'sterne') { r(pick(14, 3) + 1, pick(hoehe - 2, 7) + 1, 1, 1, akzent); r(pick(14, 11) + 1, pick(hoehe - 2, 15) + 1, 1, 1, '#ffffff'); if ((tx + ty) % 3 === 0) { r(7, 4, 1, 3, akzent); r(6, 5, 3, 1, akzent); } }
      if (ty % 2) {
        r(0, 12, 16, 4, leiste);                                     // Fußleiste
        r(0, 12, 16, 1, kante);
      } else {
        r(0, 0, 16, 1, 'rgba(255,255,255,0.35)');
      }
      break;
    }

    case 'counter':
      floorTile();
      r(0, 3, 16, 3, OUT);
      r(0, 4, 16, 2, '#e0a868');                                     // Platte (von oben)
      r(0, 6, 16, 10, '#a86a38');                                    // Front
      r(0, 6, 16, 2, '#c8884c');
      r(0, 13, 16, 3, '#7a4a24');
      r(4, 9, 8, 3, '#8a5530');
      r(4, 9, 8, 1, '#c8884c');
      break;

    case 'healer': {
      floorTile();
      const st = fx.heal;                                            // { balls, glow, t }
      r(1, 5, 14, 11, OUT);
      r(2, 6, 12, 9, '#e6e6ee');
      r(2, 6, 12, 2, '#ffffff');
      r(2, 13, 12, 2, '#a8a8bc');
      r(2, 1, 12, 6, OUT);
      r(3, 2, 10, 4, st?.glow ? (Math.floor(time * 8) % 2 ? '#fff4a0' : '#ffd24a') : '#7e86a8');
      for (let i = 0; i < 6; i++) {                                  // sechs Plätze für Bälle
        const bx = 3 + (i % 3) * 3;
        const by = i < 3 ? 2 : 4;
        r(bx, by, 2, 1, '#2a2f4a');
        if (st && i < st.balls) ballShape(bx - 0.5, by - 1, '#e85050');
      }
      r(4, 9, 3, 3, '#4a90e2'); r(9, 9, 3, 3, st?.glow ? '#ffe14a' : '#e85050');
      break;
    }

    case 'computer':
      floorTile();
      r(2, 1, 12, 10, OUT);
      r(3, 2, 10, 7, '#1c3a5c');
      r(4, 3, 8, 5, '#58c8f0');
      r(4, 3, 8, 1, '#c8f4ff');
      r(5, 5, 4, 1, '#ffffff');
      r(5, 6, 6, 1, '#ffffff');
      r(6, 11, 4, 2, '#8a8a9c');
      r(2, 13, 12, 3, OUT);
      r(3, 13, 10, 2, '#c8c8d8');
      break;

    case 'shelf': {
      floorTile();
      r(0, 0, 16, 16, OUT);
      r(1, 1, 14, 14, '#a8703c');
      r(1, 1, 14, 1, '#d09858');
      r(1, 7, 14, 1, '#6e4622');
      r(1, 14, 14, 1, '#6e4622');
      const cols = ['#e85050', '#4a90e2', '#5cc05a', '#ffe14a'];
      for (let i = 0; i < 4; i++) {
        r(2 + i * 3 + (tx % 2), 3, 2, 4, cols[(i + tx) % 4]);
        r(2 + i * 3 + (tx % 2), 9, 2, 5, cols[(i + tx + 2) % 4]);
      }
      break;
    }

    case 'plant':
      floorTile();
      r(4, 9, 8, 7, OUT);
      r(5, 10, 6, 5, '#c86a3c');
      r(5, 10, 6, 1, '#e8905a');
      r(3, 2, 10, 8, OUT);
      r(4, 3, 8, 6, '#3f9a3a');
      r(5, 3, 3, 2, '#7ad852');
      r(8, 6, 3, 2, '#2f7a2c');
      break;

    case 'mat':
      floorTile();
      r(1, 2, 14, 12, OUT);
      r(2, 3, 12, 10, '#d04848');
      r(2, 3, 12, 1, '#f08080');
      r(2, 12, 12, 1, '#a02828');
      r(4, 6, 8, 1, '#ffe14a');
      break;

    // ---------- Möbel (Häuser, src/world/hausbau.js) ----------
    case 'bed': {                                                    // Bett von oben: Kopfteil, Kissen, Decke mit Falte
      floorTile();
      r(1, 14, 14, 2, 'rgba(40,30,20,0.18)');
      r(1, 0, 14, 15, OUT);
      r(2, 1, 12, 3, '#8a5a32'); r(2, 1, 12, 1, '#b07a48');          // Kopfteil aus Holz
      r(3, 4, 10, 3, '#fdfaf2'); r(3, 6, 10, 1, '#d8d2c4');          // Kissen
      const decke = ['#4a7ad8', '#d85a6a', '#5aa85a'][(tx + ty) % 3];
      r(2, 7, 12, 7, decke); r(2, 7, 12, 1, 'rgba(255,255,255,0.35)');
      r(2, 10, 12, 1, 'rgba(0,0,0,0.12)'); r(2, 13, 12, 1, 'rgba(0,0,0,0.2)');
      break;
    }
    case 'table': {                                                  // Holztisch mit Tischtuch-Kante, rundet zu Nachbartischen ab
      floorTile();
      const l = nb(-1, 0) === 'table', rt = nb(1, 0) === 'table';
      r(l ? 0 : 1, 13, (l ? 16 : 15) - (rt ? 0 : 1), 2, 'rgba(40,30,20,0.18)');
      r(l ? 0 : 1, 3, 16 - (l ? 0 : 1) - (rt ? 0 : 1), 10, OUT);
      r(l ? 0 : 2, 4, 16 - (l ? 0 : 2) - (rt ? 0 : 2), 6, '#c8884c');
      r(l ? 0 : 2, 4, 16 - (l ? 0 : 2) - (rt ? 0 : 2), 1, '#e8b070');
      r(l ? 0 : 2, 10, 16 - (l ? 0 : 2) - (rt ? 0 : 2), 2, '#8a5530');
      if (!l) r(3, 12, 2, 3, '#6a4020');
      if (!rt) r(11, 12, 2, 3, '#6a4020');
      if ((tx + ty) % 2 === 0) { r(6, 5, 4, 3, '#fdfaf2'); r(7, 5, 2, 1, '#e85050'); }   // Teller / Vase
      break;
    }
    case 'tv': case 'stove': case 'sofa':                            // Mittelalter: Truhe, Kamin, Holzbank statt Fernseher, Herd, Sofa
      if (fx.mittelalter) { drawTile(ctx, { tv: 'schatztruhe', stove: 'kamin', sofa: 'parkbank' }[name], ox, oy, T, tx, ty, time, fx, nb); break; }
      if (name === 'stove') { drawTile(ctx, 'herdAlt', ox, oy, T, tx, ty, time, fx, nb); break; }
      if (name === 'sofa') { drawTile(ctx, 'sofaAlt', ox, oy, T, tx, ty, time, fx, nb); break; }
    // falls through
    case 'tvAlt': {                                                  // Fernseher auf Schränkchen
      floorTile();
      r(1, 9, 14, 7, OUT); r(2, 10, 12, 5, '#8a5a32'); r(2, 10, 12, 1, '#b07a48');
      r(2, 1, 12, 9, OUT); r(3, 2, 10, 7, '#2a2a3c');
      r(4, 3, 8, 5, '#6aa8e8'); r(4, 3, 8, 1, '#c8e8ff'); r(5, 5, 3, 2, '#9ad86a');
      r(7, 0, 1, 1, OUT); r(9, 0, 1, 1, OUT);                         // Antenne
      break;
    }
    case 'herdAlt': {                                                // Herd mit zwei Platten und Topf
      floorTile();
      r(1, 2, 14, 14, OUT); r(2, 3, 12, 12, '#e8e8f0'); r(2, 3, 12, 1, '#ffffff');
      r(3, 4, 4, 3, '#3a3a4a'); r(9, 4, 4, 3, '#3a3a4a');
      r(9, 2, 4, 3, '#c85a3a'); r(9, 2, 4, 1, '#e8885a');             // Topf
      r(3, 9, 10, 5, '#c8c8d4'); r(4, 10, 8, 1, '#9a9aac');           // Ofentür
      break;
    }
    case 'sofaAlt': {                                                // Sofa von vorn: Lehne, Kissen, Armlehnen
      floorTile();
      r(0, 14, 16, 2, 'rgba(40,30,20,0.18)');
      r(0, 3, 16, 12, OUT);
      r(1, 4, 14, 5, '#5a8a4a'); r(1, 4, 14, 1, '#7ab06a');           // Lehne
      r(1, 9, 14, 5, '#6a9a5a'); r(1, 9, 14, 1, '#8ac07a');           // Sitzfläche
      if (nb(-1, 0) !== 'sofa') r(0, 6, 3, 9, '#4a7a3a');
      if (nb(1, 0) !== 'sofa') r(13, 6, 3, 9, '#4a7a3a');
      break;
    }
    case 'rug': {                                                    // Teppich: Rand nur außen, innen zusammenhängend
      floorTile();
      const l = nb(-1, 0) === 'rug', rt = nb(1, 0) === 'rug', o = nb(0, -1) === 'rug', u = nb(0, 1) === 'rug';
      r(0, 0, 16, 16, '#b8506a');
      for (let i = 2; i < 16; i += 4) r((i + ty * 2) % 16, (i + tx * 3) % 16, 2, 2, '#d8788a');   // Muster
      if (!l) { r(0, 0, 2, 16, '#f0d27a'); r(0, 0, 1, 16, OUT); }
      if (!rt) { r(14, 0, 2, 16, '#f0d27a'); r(15, 0, 1, 16, OUT); }
      if (!o) { r(0, 0, 16, 2, '#f0d27a'); r(0, 0, 16, 1, OUT); }
      if (!u) { r(0, 14, 16, 2, '#f0d27a'); r(0, 15, 16, 1, OUT); }
      break;
    }
    case 'stairs': {                                                 // Treppe nach oben/unten
      r(0, 0, 16, 16, '#7a5a3a');
      for (let i = 0; i < 4; i++) { r(1, 1 + i * 4, 14, 3, i % 2 ? '#c8a070' : '#d8b080'); r(1, 1 + i * 4, 14, 1, '#f0d0a0'); }
      r(0, 0, 1, 16, OUT); r(15, 0, 1, 16, OUT);
      break;
    }

    // ---------- Wald und Höhle ----------
    case 'forestFloor':
      if (fx.duester) { r(0, 0, 16, 16, '#26392a'); r(pick(14, 17), pick(14, 21), 1, 1, '#1e2f22'); r(1 + pick(10, 3), 2 + pick(10, 6), 2, 1, '#5a3e22'); r(6 + pick(8, 9), 9 + pick(5, 12), 2, 1, '#6a4a28'); r(2 + pick(6, 14), 12, 3, 1, '#1c2c1e'); break; }   // düsterer Waldboden
      r(0, 0, 16, 16, '#3f8a3a');
      r(pick(14, 17), pick(14, 21), 1, 1, '#367c32');                // feine Sprenkel statt Schachbrett
      r(1 + pick(10, 3), 2 + pick(10, 6), 2, 1, '#b8742c');         // Laub
      r(6 + pick(8, 9), 9 + pick(5, 12), 2, 1, '#d89040');
      r(2 + pick(6, 14), 12, 3, 1, '#2f6e2c');                      // Moos
      if (h % 5 === 0) r(10, 5, 1, 1, '#f0d060');
      break;

    case 'pine':                                                     // Nadelbaum: spitze Krone, gleiche Regeln wie der Laubbaum
      treeTile(true);
      break;

    case 'rock': {                                                   // Fels: dunkle Masse, oben eine helle Kante, unten eine Felswand mit Rissen
      const isR = (n) => n === 'rock' || n === 'crystal' || n === null;      // außerhalb der Karte zählt als Fels
      const F = fx.hoehle?.fels ?? fx.fels ?? FELS_STANDARD;
      const up = isR(nb(0, -1)), dn = isR(nb(0, 1)), lf = isR(nb(-1, 0)), rt = isR(nb(1, 0));
      r(0, 0, 16, 16, F[0]);
      r(1 + pick(5, 2), 2 + pick(5, 5), 6, 4, F[1]);                   // Buckel
      r(1 + pick(5, 2), 2 + pick(5, 5), 3, 1, F[2]);
      r(8 + pick(4, 8), 8 + pick(4, 11), 5, 3, F[3]);
      r(8 + pick(4, 8), 8 + pick(4, 11), 2, 1, F[4]);
      if (h % 3 === 0) r(4 + pick(6, 13), 12, 2, 1, F[5]);
      if (!up) {                                                    // Grat: Licht von oben
        r(0, 0, 16, 3, F[6]);
        r(0, 0, 16, 1, F[7]);
        r(2 + pick(8, 4), 1, 3, 1, F[8]);
        r(0, 3, 16, 1, F[9]);
      }
      if (!dn) {                                                    // Felswand zum Boden hin
        r(0, 9, 16, 7, F[10]);
        r(0, 12, 16, 1, F[12]);                                       // Gesteinsschichten
        r(0, 9, 16, 1, F[11]);
        r(2 + pick(3, 3), 10, 1, 5, F[12]);
        r(7 + pick(3, 6), 11, 1, 4, F[12]);
        r(12 + pick(2, 9), 10, 1, 3, F[12]);
        r(0, 15, 16, 1, OUT);
      }
      if (fx.hoehle) hoehlenWand(up, dn);
      if (!up && fx.schneeDecke && !fx.hoehle) {                     // Schneekappe auf dem Grat
        r(0, 0, 16, 3, '#f4faff'); r(0, 3, 16, 1, '#c8d4e8');
        for (let x = 1; x < 15; x += 4) r(x + pick(2, x), 3, 2, 1 + ((h >> x) & 1), '#e4ecfa');
      }
      if (!lf) { r(0, 0, 1, 16, OUT); r(1, up ? 0 : 3, 1, dn ? 16 : 6, F[4]); }
      if (!rt) { r(15, 0, 1, 16, OUT); r(14, up ? 0 : 3, 1, dn ? 16 : 6, F[10]); }
      // Runde Außenecken (Platin-Optik): Boden der Umgebung als Viertelkreis, dunkler Umriss entlang des Bogens
      const eckeFels = (cx, cy) => {
        const bf = (n) => (n === 'caveFloor' && fx.hoehle ? fx.hoehle.boden[0] : bodenFarbe(n));
        const farbe = bf(nb(cx, 0)) ?? bf(nb(0, cy)) ?? bf(groundName()) ?? BODEN_FARBE.grass;
        ECKE.forEach((w, i) => {
          const y = cy < 0 ? i : 15 - i;
          r(cx < 0 ? 0 : 16 - w, y, w, 1, farbe);
          r(cx < 0 ? w : 15 - w, y, 1, 1, OUT);
        });
      };
      if (!up && !lf) eckeFels(-1, -1);
      if (!up && !rt) eckeFels(1, -1);
      if (!dn && !lf) eckeFels(-1, 1);
      if (!dn && !rt) eckeFels(1, 1);
      break;
    }

    case 'caveFloor': {
      const B = fx.hoehle?.boden ?? BODEN_STANDARD;
      r(0, 0, 16, 16, B[0]);
      r(pick(14, 17), pick(14, 21), 1, 1, B[1]);                // feine Sprenkel statt Schachbrett
      r(2 + pick(8, 3), 3 + pick(8, 6), 3, 2, B[2]);
      r(9 + pick(4, 9), 10 + pick(4, 12), 2, 1, B[3]);
      if (h % 4 === 0) r(6, 7, 1, 1, B[4]);
      if (h % 7 === 0) { r(3 + pick(6, 2), 9 + pick(4, 7), 2, 2, B[5]); r(3 + pick(6, 2), 9 + pick(4, 7), 1, 1, B[6]); }   // Kiesel
      if (nb(0, -1) === 'rock' || nb(0, -1) === 'crystal') r(0, 0, 16, 3, 'rgba(10,6,20,0.35)');                                  // Schatten unter der Felswand
      if (nb(-1, 0) === 'rock') r(0, 0, 2, 16, 'rgba(10,6,20,0.2)');
      if (fx.hoehle) hoehlenBoden();
      break;
    }

    case 'crystal': {                                                // Kristallgruppe: drei Spitzen, Lichtkante, pulsierender Schein
      r(0, 0, 16, 16, fx.hoehle?.boden[0] ?? '#4c4660');
      const pulse = 0.5 + 0.5 * Math.sin(time * 2 + tx);
      const kf = fx.hoehle?.deko === 'glut' ? ['#ff7a4a', '#ffc0a0', '#c8402a'] : fx.hoehle?.deko === 'pilz' ? ['#7affb0', '#d0ffe8', '#3ab87a'] : ['#7fe4ff', '#e8fcff', '#58b8e8'];
      r(1, 1, 14, 14, `rgba(110,220,255,${0.06 + pulse * 0.1})`);    // Leuchten
      r(2, 13, 12, 2, 'rgba(0,0,0,0.35)');
      const spitze = (x, y, w, hh, f) => { r(x - 1, y, w + 2, hh + 1, OUT); r(x, y + 1, w, hh - 1, f); r(x, y + 1, 1, hh - 1, kf[1]); r(x + (w >> 1), y - 1, 1, 2, OUT); };
      spitze(6, 2, 4, 12, kf[0]); spitze(2, 7, 3, 7, kf[2]); spitze(11, 6, 3, 8, kf[2]);
      if (pulse > 0.85) r(7, 4, 1, 1, '#ffffff');
      break;
    }

    case 'altar': {
      r(0, 0, 16, 16, fx.hoehle?.boden[0] ?? '#4c4660');
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.5);
      r(0, 0, 16, 16, `rgba(190,150,255,${0.06 + pulse * 0.14})`);   // violettes Leuchten
      r(1, 9, 14, 7, OUT);
      r(2, 10, 12, 5, '#8a88a4');
      r(2, 10, 12, 1, '#c8c6e0');
      r(3, 6, 10, 4, OUT);
      r(4, 7, 8, 2, '#a8a6c4');
      r(6, 0, 4, 8, OUT);                                           // großer Kristall
      r(7, 1, 2, 6, '#d8b8ff');
      r(7, 1, 1, 4, '#ffffff');
      r(4, 3, 3, 5, OUT); r(5, 4, 1, 3, '#9a8cff');
      r(10, 4, 3, 4, OUT); r(11, 5, 1, 2, '#7fe4ff');
      break;
    }

    case 'chest': case 'chestOpen': {                                // Truhe aus Holz mit Goldbeschlägen (offen: dunkles Inneres)
      r(0, 0, 16, 16, '#8f897b'); r(0, 15, 16, 1, '#6e695e'); r(15, 0, 1, 16, '#6e695e');
      r(2, 14, 12, 1, 'rgba(20,16,30,0.35)');
      if (name === 'chest') {
        r(2, 4, 12, 10, OUT);
        r(3, 5, 10, 4, '#b06a2c'); r(3, 5, 10, 1, '#d08a4a'); r(3, 9, 10, 4, '#8a4e22'); r(3, 8, 10, 1, OUT);
        r(5, 5, 1, 8, '#e0b040'); r(10, 5, 1, 8, '#e0b040');
        r(7, 7, 2, 3, '#f8d860'); r(7, 9, 2, 1, OUT);
      } else {
        r(2, 2, 12, 12, OUT);
        r(3, 3, 10, 3, '#8a4e22'); r(3, 3, 10, 1, '#b06a2c');
        r(3, 7, 10, 6, '#8a4e22'); r(4, 7, 8, 3, '#2a1a12');
        r(5, 3, 1, 3, '#e0b040'); r(10, 3, 1, 3, '#e0b040'); r(5, 10, 1, 3, '#e0b040'); r(10, 10, 1, 3, '#e0b040');
      }
      break;
    }
    case 'lockedDoor':                                               // schwere Holztür mit Vorhängeschloss im Fels
      r(0, 0, 16, 16, '#3a3450');
      r(2, 1, 12, 15, OUT); r(3, 2, 10, 14, '#7a4a22'); r(3, 2, 10, 1, '#9a6a3a');
      r(7, 2, 1, 14, '#5a3418'); r(3, 6, 10, 1, '#5a3418'); r(3, 12, 10, 1, '#5a3418');
      r(6, 6, 4, 2, OUT); r(6, 6, 1, 2, '#c8c8d8'); r(9, 6, 1, 2, '#c8c8d8');
      r(5, 8, 6, 5, OUT); r(6, 9, 4, 3, '#e8c040'); r(7, 10, 2, 2, OUT);
      break;
    case 'caveDoor':
      r(0, 0, 16, 16, '#5a5870');
      r(1, 2, 14, 14, OUT);
      r(2, 3, 12, 13, '#0c0a14');
      r(3, 2, 10, 2, '#8a88a4');
      r(5, 5, 6, 11, '#181424');
      break;

    case 'ledge': {                                                  // Felsvorsprung: Boden oben, Erdkante unten (man springt hinunter)
      ground();
      const lf = nb(-1, 0) === 'ledge', rt = nb(1, 0) === 'ledge';
      const [rand, randHell, erde, erdeHell, erdeDunkel, kerbe] = KANTE_FARBEN[groundName()] ?? KANTE_FARBEN.grass;   // im Schnee eisig, im Sand sandig
      r(lf ? 0 : 2, 6, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 4, rand);                      // Rand in der Farbe des Bodens
      r(lf ? 0 : 2, 6, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 1, randHell);
      r(lf ? 0 : 2, 10, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 4, erde);                    // Kante
      r(lf ? 0 : 2, 10, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 1, erdeHell);
      r(lf ? 0 : 2, 13, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 1, erdeDunkel);
      r(lf ? 0 : 2, 14, 16 - (lf ? 0 : 2) - (rt ? 0 : 2), 2, 'rgba(20,40,10,0.25)');    // Schatten darunter
      if (!lf) r(1, 8, 1, 6, erdeDunkel);
      if (!rt) r(14, 8, 1, 6, erdeDunkel);
      for (let i = 2 + pick(3, 2); i < 14; i += 5) r(i, 11, 2, 1, kerbe);
      break;
    }

    case 'fence': {                                                  // Holzzaun: Pfosten und zwei Latten, Latten nur zu Nachbarzäunen
      ground();
      const zaunN = (n) => n === 'fence' || n === 'gartentor';
      const lf = zaunN(nb(-1, 0)), rt = zaunN(nb(1, 0));
      const up = zaunN(nb(0, -1)), dn = zaunN(nb(0, 1));
      const Z = { holz: ['#d8a868', '#c08850', '#b07a40', '#c89058', '#e8b878'], weiss: ['#ffffff', '#e4e0d8', '#d8d4cc', '#f0ece4', '#ffffff'], stein: ['#c4c4d0', '#a8a8b8', '#8a8a98', '#a8a8b8', '#d0d0dc'] }[fx.stil?.(tx, ty)] ?? ['#d8a868', '#c08850', '#b07a40', '#c89058', '#e8b878'];
      if (lf || rt || (!up && !dn)) {
        r(lf ? 0 : 6, 5, (rt ? 16 : 10) - (lf ? 0 : 6), 2, OUT); r(lf ? 0 : 6, 5, (rt ? 16 : 10) - (lf ? 0 : 6), 1, Z[0]);
        r(lf ? 0 : 6, 10, (rt ? 16 : 10) - (lf ? 0 : 6), 2, OUT); r(lf ? 0 : 6, 10, (rt ? 16 : 10) - (lf ? 0 : 6), 1, Z[1]);
      }
      if (up || dn) r(7, up ? 0 : 6, 2, dn ? (up ? 16 : 10) : 10, Z[2]);
      r(6, 3, 4, 11, OUT); r(7, 4, 2, 9, Z[3]); r(7, 4, 1, 9, Z[4]);
      r(5, 14, 6, 1, 'rgba(0,0,0,0.25)');
      break;
    }

    case 'ladder':                                                   // Leiter in der Höhle: Loch mit Sprossen
      drawTile(ctx, 'caveFloor', ox, oy, T, tx, ty, time, fx, nb);
      r(2, 2, 12, 12, OUT); r(3, 3, 10, 10, '#141020');
      r(4, 1, 1, 14, '#a07a48'); r(11, 1, 1, 14, '#a07a48');
      for (let y = 3; y < 14; y += 3) { r(4, y, 8, 1, '#c89a60'); r(4, y + 1, 8, 1, '#5a4020'); }
      break;

    case 'berrybush': {                                              // Beerenbusch: mit Beeren (bereit) oder nur Laub
      ground();
      r(3, 14, 10, 2, 'rgba(10,30,15,0.25)');                       // Schatten am Boden
      const BUSCH = [                                               // runder Busch statt Block (O Rand, h hell, m mittel, d dunkel)
        '......OOOO......',
        '....OOhhmmOO....',
        '...OhhhmmmmdO...',
        '..OhhmmmmmmmdO..',
        '..OhmmmmhmmmdO..',
        '.OhmmmmmmmmmddO.',
        '.OmmmmmmmmmmddO.',
        '.OmmmmmmmmmdddO.',
        '..OdmmmmmmdddO..',
        '..OddmmmmdddDO..',
        '...OOdddddDOO...',
        '.....OOOOOO.....',
      ];
      const BC = { O: OUT, h: '#6bd070', m: '#3fa84a', d: '#2f8a3a', D: '#1f6a2c' };
      BUSCH.forEach((row, y) => { for (let x = 0; x < 16; x++) if (row[x] !== '.') r(x, y + 3, 1, 1, BC[row[x]]); });
      if (fx.berryReady?.(tx, ty)) {
        const col = ['#e0394a', '#4a6ae8', '#f0a030'][(tx * 3 + ty) % 3];
        for (const [bx, by] of [[5, 7], [9, 6], [7, 10], [11, 10], [4, 11]]) { r(bx, by, 2, 2, '#1d2033'); r(bx, by, 1.5, 1.5, col); r(bx, by, 1, 1, '#ffffff'); }
      }
      break;
    }
    // ---------- Arena-Dreher ----------
    case 'hedge':
      floorTile();
      r(0, 1, 16, 15, OUT); r(1, 2, 14, 12, '#2f7d32'); r(1, 2, 14, 3, '#4fae4a');
      for (let i = 0; i < 4; i++) r(2 + i * 3 + pick(2, 3 + i), 5 + (i % 2) * 4, 2, 2, '#1f5a26');
      r(3 + pick(8, 2), 3, 2, 1, '#8be86e');
      r(1, 13, 14, 1, '#1f5a26');
      break;
    case 'barrier': {
      floorTile();
      if (fx.gateStyle === 'gitter') {                                 // Eisengitter (Dungeons): senkt sich, wenn ein Schalter gedrückt ist
        r(0, 1, 16, 2, OUT); r(0, 13, 16, 2, OUT); r(0, 1, 16, 1, '#6a6e88'); r(0, 13, 16, 1, '#6a6e88');
        for (const bx of [1, 5, 9, 13]) { r(bx, 1, 3, 14, OUT); r(bx + 1, 1, 1, 14, '#9aa0bc'); }
        break;
      }
      if (fx.gateStyle === 'shadow') {                                 // Schattenwand (Nacht-Arena)
        r(0, 0, 16, 16, OUT); r(1, 0, 14, 16, '#2a1c4a');
        const sh = Math.floor(time * 2 + ty) % 3;
        r(3, 2 + sh, 4, 3, '#4a2f8a'); r(9, 8 - sh, 4, 3, '#3a2470'); r(6, 12, 3, 2, '#5a3aa8');
        r(1, 0, 14, 1, 'rgba(200,160,255,0.35)');
        break;
      }
      r(0, 5, 16, 6, OUT); r(0, 6, 16, 4, '#3a3f5a');                  // Strom-Sperre: Stäbe mit blauem Funken
      r(1, 2, 2, 12, OUT); r(13, 2, 2, 12, OUT); r(1, 3, 2, 10, '#8a90b0'); r(13, 3, 2, 10, '#8a90b0');
      const zz = Math.floor(time * 6 + tx) % 3;
      r(3, 7 + (zz === 0 ? -1 : zz === 1 ? 0 : 1), 3, 1, '#8ae0ff'); r(6, 7 + (zz === 2 ? -1 : 1), 4, 1, '#ffffff'); r(10, 7 + (zz === 1 ? 1 : -1), 3, 1, '#8ae0ff');
      break;
    }
    case 'ice':
      r(0, 0, 16, 16, '#bfe6f8');
      r(0, 0, 16, 2, '#e4f6ff'); r(0, 14, 16, 2, '#8cc4e4');
      r(2 + pick(5, 3), 4 + pick(4, 5), 5, 1, '#e8fbff'); r(7 + pick(4, 7), 10, 4, 1, '#e8fbff');
      r(1, 1, 1, 6, 'rgba(255,255,255,0.45)');
      if (hash(tx, ty) % 5 === 0) r(10 + pick(3, 9), 3, 1, 1, '#ffffff');
      break;
    case 'windUp': case 'windDown': case 'windLeft': case 'windRight': {
      floorTile();
      r(0, 0, 16, 16, 'rgba(160,220,255,0.28)');
      const dirv = { windUp: [0, -1], windDown: [0, 1], windLeft: [-1, 0], windRight: [1, 0] }[name];
      const along = (Math.floor(time * 8) % 4) * 4;
      for (let k = 0; k < 2; k++) {                                    // laufende Pfeilspitzen
        const t0 = ((along + k * 8) % 16);
        const cx = dirv[0] ? (dirv[0] > 0 ? t0 : 15 - t0) : 8;
        const cy = dirv[1] ? (dirv[1] > 0 ? t0 : 15 - t0) : 8;
        for (let j = -3; j <= 3; j++) {
          const px = cx - (dirv[0] ? Math.abs(j) * dirv[0] : -j);
          const py = cy - (dirv[1] ? Math.abs(j) * dirv[1] : -j);
          r(Math.max(0, Math.min(15, px)), Math.max(0, Math.min(15, py)), 1, 1, '#ffffff');
        }
      }
      break;
    }
    case 'jet': {
      floorTile();
      const on = (Math.floor(time / 1.2) + ty) % 2 === 0;       // gleiche Regel wie jetActive() in movement.js
      const rock = fx.hazard === 'rock';
      if (!on) {                                                       // ruhig: nur ein Gitter im Boden
        r(2, 2, 12, 12, rock ? '#6e695e' : '#7a3a2a'); r(3, 3, 10, 10, rock ? '#4e4a42' : '#3a1a14');
        r(5, 7, 6, 2, rock ? '#8f897b' : '#a04a2a');
        break;
      }
      if (rock) {                                                      // Steinschlag
        r(1, 2, 14, 13, 'rgba(60,50,40,0.5)');
        r(3, 4, 10, 8, OUT); r(4, 5, 8, 6, '#9a9484'); r(4, 5, 3, 2, '#c8c2b0'); r(9, 9, 3, 2, '#6e695e');
        r(0, 1, 1, 4, '#cfc9b8'); r(15, 0, 1, 5, '#cfc9b8');
      } else {                                                         // Flammenstoß
        const fl = Math.floor(time * 10) % 2;
        r(2, 2, 12, 13, 'rgba(255,120,40,0.35)');
        r(4, 3 - fl, 8, 12 + fl, OUT); r(5, 4 - fl, 6, 10 + fl, '#e8481c'); r(6, 6 - fl, 4, 7 + fl, '#ffa030'); r(7, 8, 2, 5, '#ffe070');
      }
      break;
    }
    case 'mirror': {
      floorTile();
      r(2, 0, 12, 16, OUT); r(3, 1, 10, 14, '#a08ad8'); r(4, 2, 8, 12, '#d8f0ff');
      const sh2 = Math.floor(time * 1.5 + tx) % 4;
      r(5 + sh2, 3, 1, 5, '#ffffff'); r(9, 9 + (sh2 % 2), 2, 2, '#b8d8f4');
      r(6, 5, 4, 1, 'rgba(80,60,140,0.35)');
      break;
    }
    case 'curtain':
      floorTile();
      r(0, 0, 16, 16, OUT); r(1, 0, 14, 16, '#a45ac8');
      for (let x = 2; x < 15; x += 3) { r(x, 1, 1, 14, '#c48ae4'); r(x + 1, 1, 1, 14, '#7a3a9c'); }
      for (const [px, py] of [[3, 4], [8, 7], [12, 10], [5, 12]]) { r(px, py, 2, 2, '#ffffff'); r(px, py, 1, 1, '#ffe8ff'); }
      r(0, 0, 16, 2, '#e8c040');
      break;

    // ---------- Heimatdorf (src/dorf/dorf.js) ----------
    case 'roofRed': roof('Red', false); break;
    case 'eaveRed': roof('Red', true); break;
    case 'eaveRedEi': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Red', true, 'ei'); break;   // umgefärbt: Schild auf der neuen Dachfarbe
    case 'eaveRedWeizen': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Red', true, 'weizen'); break;   // umgefärbt: Schild auf der neuen Dachfarbe
    case 'roofBrown': roof('Brown', false); break;
    case 'eaveBrown': roof('Brown', true); break;
    case 'eaveBrownMilch': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Brown', true, 'milch'); break;   // umgefärbt: Schild auf der neuen Dachfarbe
    case 'eaveYellowHonig': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Yellow', true, 'honig'); break;
    case 'eaveBlueWolle': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Blue', true, 'wolle'); break;
    case 'eaveBrownTrueffel': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Brown', true, 'trueffel'); break;
    case 'eavePurpleLeinen': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Purple', true, 'leinen'); break;
    case 'eaveYellowBrot': roof(ROOFS[fx.stil?.(tx, ty)] ? fx.stil(tx, ty) : 'Yellow', true, 'brot'); break;   // umgefärbt: Schild auf der neuen Dachfarbe
    case 'roofStone': roof('Stone', false); break;
    case 'eaveStone': roof('Stone', true); break;
    case 'eaveStoneAmboss': roof('Stone', true, 'amboss'); break;

    case 'dorfTuer': {                                               // Tür eines Dorfgebäudes (A öffnet das Menü)
      const [wf, sockel] = WAENDE[fx.stil?.(tx, ty)] ?? WAENDE.creme;
      r(0, 0, 16, 16, wf);
      r(0, 0, 16, 3, 'rgba(0,0,0,0.12)');
      r(0, 13, 16, 3, sockel);
      r(2, 1, 12, 15, OUT);
      r(3, 2, 10, 14, '#9a6232');
      r(3, 2, 10, 2, '#b87c40');
      for (let x = 5; x < 13; x += 3) r(x, 4, 1, 12, '#7a4a22');
      r(10, 9, 2, 2, '#ffe14a');
      r(0, 15, 16, 1, '#8a7a58');
      outline((n) => !isBuilding(n));
      break;
    }

    case 'acker': {                                                  // Acker: Erde mit Furchen, darauf wächst die Saat
      ground();
      r(0, 1, 16, 15, '#5a3a22');
      const f = fx.feld?.(tx, ty);
      r(1, 2, 14, 13, f?.gegossen && f.stufe < 3 ? '#5e3c24' : '#7a5232');   // gegossen: dunkle, nasse Erde
      for (let y = 4; y < 15; y += 4) { r(1, y, 14, 1, '#5e3c20'); r(1, y + 1, 14, 1, f?.gegossen && f.stufe < 3 ? '#6e4a2e' : '#8e6440'); }
      if (f && f.stufe >= 0) {
        const wachs = f.stufe;                                       // 0 klein, 1 mittel, 2 groß, 3 reif
        const pflanzen = [[4, 6], [11, 6], [4, 12], [11, 12]];
        const wind = Math.round(Math.sin(time * 2 + tx + ty) * 0.6);
        for (const [px, py] of pflanzen) {
          if (wachs === 0) { r(px, py, 1, 2, '#6ad050'); r(px - 1, py, 1, 1, '#8be86e'); continue; }
          if (f.saat === 'saat_weizen') {
            const hoch = wachs === 1 ? 4 : 6;
            const farbe = wachs === 3 ? '#e8c040' : '#7ac850';
            r(px + wind, py - hoch + 2, 1, hoch, farbe); r(px - 1, py - hoch + 3, 1, hoch - 1, farbe); r(px + 1, py - hoch + 3, 1, hoch - 1, farbe);
            if (wachs === 3) { r(px - 1 + wind, py - hoch + 1, 3, 2, '#f6d870'); r(px + wind, py - hoch, 1, 1, '#fff2b0'); }
          } else if (f.saat === 'saat_karotte') {
            const g = wachs === 1 ? 2 : 3;
            r(px - 1, py - g, 1, g, '#3fae4a'); r(px + 1, py - g, 1, g, '#3fae4a'); r(px, py - g - 1, 1, g + 1, '#6ad050');
            if (wachs === 3) { r(px - 1, py + 1, 3, 2, '#f08a30'); r(px, py + 1, 1, 1, '#ffb060'); }
          } else if (f.saat === 'saat_erdbeere') {
            const g = wachs === 1 ? 2 : 3;
            r(px - g + 1, py - g + 1, g * 2 - 1, g, '#3fa84a'); r(px - g + 2, py - g, g * 2 - 3, 1, '#6bd070');
            if (wachs === 3) { r(px - 2, py, 2, 2, '#e0394a'); r(px + 1, py - 1, 2, 2, '#e0394a'); r(px - 2, py, 1, 1, '#ffb0b8'); }
          } else if (f.bild) {                                           // Jahreszeiten-Saat: Form und Farben aus den Daten
            const { form, frucht, blatt } = f.bild;
            if (form === 'halm') {                                     // Mais: hohe Stängel, reif mit gelbem Kolben
              const hoch = wachs === 1 ? 4 : 7;
              r(px, py - hoch + 1, 1, hoch, blatt); r(px + 1, py - hoch + 3, 1, 2, blatt); r(px - 1, py - 2, 1, 2, blatt);
              if (wachs === 3) { r(px + 1, py - 5, 2, 3, frucht); r(px + 1, py - 6, 1, 1, '#c8e070'); }
            } else if (form === 'strauch') {                           // Tomate: Busch mit roten Früchten
              r(px - 1, py - (wachs === 1 ? 2 : 4), 3, wachs === 1 ? 3 : 5, blatt); r(px, py - (wachs === 1 ? 3 : 5), 1, 1, blatt);
              if (wachs === 3) { r(px - 1, py - 2, 1, 1, frucht); r(px + 1, py - 3, 1, 1, frucht); r(px, py, 1, 1, frucht); }
            } else if (form === 'kopf') {                              // Kohl: runder Kopf aus Blättern
              const g = wachs === 1 ? 1 : 2;
              r(px - g, py - g, g * 2 + 1, g + 1, blatt); if (wachs >= 2) r(px - 1, py - 1, 3, 2, frucht);
              if (wachs === 3) r(px, py - 2, 1, 1, '#c8f0d8');
            } else {                                                   // Knolle (Radieschen): Blätter, reif schaut die Knolle raus
              r(px - 1, py - 2, 1, 2, blatt); r(px + 1, py - 2, 1, 2, blatt); r(px, py - 3, 1, 3, blatt);
              if (wachs === 3) { r(px - 1, py, 3, 2, frucht); r(px, py + 2, 1, 1, '#f0f0f0'); }
            }
          } else if (f.saat === 'saat_flachs') {                         // Flachs: dünne Halme, reif mit blauen Blüten
            const hoch = wachs === 1 ? 3 : 5;
            r(px, py - hoch + 1, 1, hoch, '#5ab848'); r(px - 1, py - hoch + 2, 1, hoch - 1, '#6ad050');
            if (wachs === 3) { r(px - 1 + wind, py - hoch, 2, 2, '#6a8ae8'); r(px + wind, py - hoch, 1, 1, '#b0c8ff'); }
          } else {                                                     // Kürbis
            r(px - 1, py - 1, 3, 1, '#3fae4a'); r(px - 2, py, 1, 1, '#3fae4a');
            if (wachs >= 2) { const s = wachs === 3 ? 3 : 2; r(px - s + 1, py - s + 2, s * 2, s, wachs === 3 ? '#f08a20' : '#a8c850'); r(px, py - s + 2, 1, s, wachs === 3 ? '#c8601a' : '#88a838'); }
          }
        }
        if (wachs === 3) {                                             // reif: Glitzern
          const a = 0.5 + 0.5 * Math.sin(time * 5 + tx * 2);
          r(13, 1, 1, 3, `rgba(255,255,220,${a})`); r(12, 2, 3, 1, `rgba(255,255,220,${a})`);
        }
      }
      break;
    }

    case 'beetRot': case 'beetGelb': case 'beetBlau': case 'beetRosa': {   // Blumenbeet mit Holzrand
      ground();
      const farbe = { beetRot: ['#e0394a', '#ff8a96'], beetGelb: ['#f0c030', '#fff0a0'], beetBlau: ['#4a6ae8', '#a8c0ff'], beetRosa: ['#e070a8', '#ffc0e0'] }[name];
      r(1, 3, 14, 12, OUT); r(2, 4, 12, 10, '#6e4626'); r(2, 4, 12, 1, '#8e6440');
      for (const [bx, by] of [[3, 5], [8, 5], [5, 8], [10, 8], [3, 11], [8, 11]]) {
        r(bx + 1, by + 2, 1, 2, '#3fae4a');
        r(bx, by, 3, 2, farbe[0]); r(bx + 1, by, 1, 1, farbe[1]);
      }
      break;
    }

    case 'laterne': {                                                // Laterne: leuchtet abends
      ground();
      r(6, 14, 4, 2, 'rgba(0,0,0,0.25)');
      r(7, 5, 2, 10, OUT); r(7, 6, 1, 9, '#5a5a68');
      r(4, 0, 8, 7, OUT); r(5, 1, 6, 5, '#ffe490'); r(6, 2, 4, 3, '#fff8d0');
      r(4, 0, 8, 1, '#3a3a48'); r(6, 6, 4, 1, '#3a3a48');
      const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
      if (nacht) { ctx.fillStyle = 'rgba(255,220,120,0.22)'; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 3 * u, 9 * u, 0, Math.PI * 2); ctx.fill(); }
      break;
    }

    case 'bank': {                                                   // Holzbank
      ground();
      r(1, 12, 14, 2, 'rgba(0,0,0,0.22)');
      r(1, 3, 14, 5, OUT); r(2, 4, 12, 3, '#b07a40'); r(2, 4, 12, 1, '#d09a58');
      r(1, 8, 14, 3, OUT); r(2, 8, 12, 2, '#9a6232');
      r(2, 10, 2, 3, OUT); r(12, 10, 2, 3, OUT);
      break;
    }

    case 'brunnen': {                                                // Brunnen: Steinring, Wasser, kleines Dach
      ground();
      r(2, 13, 12, 3, 'rgba(0,0,0,0.25)');
      r(1, 7, 14, 8, OUT); r(2, 8, 12, 6, '#a8a8b8'); r(2, 8, 12, 1, '#d0d0dc');
      for (let x = 3; x < 14; x += 4) r(x, 11, 1, 3, '#7a7a8a');
      r(4, 9, 8, 2, '#3a7bd5'); r(5, 9, 3, 1, '#8ac4ff');
      r(2, 1, 1, 7, OUT); r(13, 1, 1, 7, OUT);
      r(1, 0, 14, 3, OUT); r(2, 1, 12, 1, '#c0503a');
      r(7, 3, 2, 3, '#8a5a2e');
      break;
    }

    case 'erz': case 'geroell': {                                    // Steinbruch: Erzfelsen oder Geröll (abgebaut, wächst nach)
      r(0, 0, 16, 16, '#d8c090');
      r(2 + pick(6, 3), 3 + pick(8, 6), 2, 1, '#b8a070');
      r(9 + pick(5, 9), 11, 2, 1, '#b8a070');
      if (name === 'geroell') { r(4, 9, 3, 2, '#8a8a98'); r(9, 6, 2, 2, '#9a9aa8'); r(10, 11, 2, 1, '#7a7a88'); break; }
      r(2, 13, 12, 3, 'rgba(0,0,0,0.25)');
      r(1, 3, 14, 12, OUT); r(2, 4, 12, 10, '#8a8a9a'); r(3, 4, 9, 3, '#a8a8b8'); r(2, 11, 12, 3, '#6a6a7a');
      const funkel = 0.6 + 0.4 * Math.sin(time * 3 + tx * 5);
      for (const [ex, ey] of [[4, 7], [9, 5], [7, 10], [11, 9]]) { r(ex, ey, 2, 2, '#c87a2a'); r(ex, ey, 1, 1, `rgba(255,210,140,${funkel})`); }
      break;
    }

    case 'portal': {                                                 // Portal: Steinbogen mit wirbelndem Licht
      ground();
      r(1, 14, 14, 2, 'rgba(0,0,0,0.3)');
      r(0, 0, 16, 16, OUT);
      r(1, 1, 14, 15, '#8a8aa0'); r(1, 1, 14, 2, '#b8b8cc');
      for (let y = 4; y < 16; y += 4) { r(1, y, 3, 1, '#6a6a80'); r(12, y, 3, 1, '#6a6a80'); }
      r(4, 3, 8, 13, '#2a1a4a');
      for (let i = 0; i < 9; i++) {                                  // Wirbel
        const w = time * 3 + i * 0.7;
        const rr2 = 1 + (i % 4);
        const px = 8 + Math.cos(w) * rr2 * 0.9;
        const py = 9 + Math.sin(w) * rr2 * 1.4;
        r(px - 0.5, py - 0.5, 1.5, 1.5, ['#c49cff', '#8af0ff', '#ffffff', '#e070ff'][i % 4]);
      }
      r(6, 3, 4, 1, '#e8c040'); r(7, 2, 2, 1, '#fff2a0');
      break;
    }

    // ---------- Dungeon der zehn Kammern ----------
    case 'dgBoden': case 'dgRune': case 'dgKnochen': case 'dgTeppich': case 'dgTorOffen': {
      const P = DG_FARBEN[fx.dgFarbe] ?? DG_FARBEN.lila;
      const hell = (tx * 7 + ty * 13) % 5 === 0;
      r(0, 0, 16, 16, hell ? P.boden[1] : P.boden[0]);                 // Steinplatten mit Fugen
      r(0, 0, 16, 1, P.fuge); r(0, 0, 1, 16, P.fuge);
      if ((tx + ty) % 2) r(8, 0, 1, 8, P.fuge); else r(0, 8, 16, 1, P.fuge);
      if ((tx * 3 + ty * 5) % 7 === 0) { r(3, 4, 2, 1, P.riss); r(5, 5, 1, 2, P.riss); }   // Risse
      if (name === 'dgTeppich') { r(2, 0, 12, 16, '#5a0e1e'); r(3, 0, 10, 16, '#8a1a2e'); r(3, 0, 1, 16, '#c8a040'); r(12, 0, 1, 16, '#c8a040'); if (ty % 2 === 0) r(7, 6, 2, 2, '#c8a040'); }
      if (name === 'dgKnochen') { r(3, 9, 6, 2, OUT); r(3, 9, 6, 1, '#d8d0bc'); r(2, 8, 2, 2, '#d8d0bc'); r(8, 8, 2, 2, '#d8d0bc'); r(9, 3, 4, 4, OUT); r(9, 3, 4, 3, '#e8e0cc'); r(10, 4, 1, 1, OUT); r(12, 4, 1, 1, OUT); }
      if (name === 'dgRune') {                                         // Runenbahn: verbundene, glühende Linien mit Zeichen (Welle läuft durch)
        const glut = 0.45 + 0.4 * Math.sin(time * 2.4 - (tx + ty) * 0.6);
        const nach = [[0, -1, 7, 0, 2, 8], [0, 1, 7, 8, 2, 8], [-1, 0, 0, 7, 8, 2], [1, 0, 8, 7, 8, 2]];
        r(5, 5, 6, 6, P.fuge);                                           // eingelassene Rinne
        for (const [dx, dy, x, y, w, h] of nach) if (nb(dx, dy) === 'dgRune') r(x - (w === 2 ? 0 : 0), y, w, h, P.fuge);
        ctx.save(); ctx.globalAlpha = glut;
        for (const [dx, dy, x, y, w, h] of nach) if (nb(dx, dy) === 'dgRune') r(x + (w === 2 ? 0.5 : 0), y + (h === 2 ? 0.5 : 0), w === 2 ? 1 : w, h === 2 ? 1 : h, P.rune);
        const z = (tx * 5 + ty * 3) % 4;                                 // vier verschiedene Runenzeichen
        if (z === 0) { r(7, 5, 2, 6, P.rune); r(5, 6, 2, 1, P.rune); r(9, 9, 2, 1, P.rune); }
        else if (z === 1) { r(5, 5, 6, 1, P.rune); r(7, 6, 2, 5, P.rune); r(5, 10, 2, 1, P.rune); }
        else if (z === 2) { r(5, 7, 6, 2, P.rune); r(6, 5, 1, 2, P.rune); r(9, 9, 1, 2, P.rune); }
        else { r(6, 5, 1, 6, P.rune); r(9, 5, 1, 6, P.rune); r(6, 7, 4, 1, P.rune); }
        ctx.globalAlpha = glut * 0.35;
        r(4, 4, 8, 8, P.rune);                                           // weicher Schein
        ctx.restore();
      }
      if (name === 'dgTorOffen') {                                    // offenes Tor: Torbogen mit wirbelndem Licht
        r(0, 0, 16, 16, OUT); r(1, 0, 14, 16, '#1a0e22');
        r(0, 0, 3, 16, '#3a2a40'); r(13, 0, 3, 16, '#3a2a40'); r(0, 0, 16, 3, '#3a2a40');
        const w = time * 3;
        for (let i = 0; i < 10; i++) { const a = w + i * 0.63; r(8 + Math.cos(a) * (2 + (i % 4)) - 0.5, 9 + Math.sin(a) * (2 + (i % 4)) - 0.5, 1.5, 1.5, i % 2 ? '#ff4a7a' : '#c87aff'); }
        r(6, 12, 4, 4, 'rgba(255,120,200,0.35)');
      }
      break;
    }
    case 'dgWand': {
      const P = DG_FARBEN[fx.dgFarbe] ?? DG_FARBEN.lila;
      const unten = nb(0, 1) !== 'dgWand';
      r(0, 0, 16, 16, P.wand[0]);
      for (let y = 0; y < 16; y += 4) {                                // Ziegel, versetzt
        r(0, y, 16, 1, P.wand[2]);
        const v = (y / 4 + ty) % 2 ? 4 : 0;
        for (let x = v; x < 16; x += 8) r(x, y, 1, 4, P.wand[2]);
        r(0, y + 1, 16, 1, P.wand[1]);
      }
      if (unten) { r(0, 12, 16, 4, P.wand[2]); r(0, 12, 16, 1, P.wand[1]); r(0, 15, 16, 1, OUT); }   // Mauerfuß zum Boden hin
      if (unten && h % 6 === 0) { r(3, 12, 1, 4, '#4a4a52'); r(4, 15, 1, 1, '#4a4a52'); r(11, 12, 1, 3, '#4a4a52'); }   // Ketten
      if (!unten && h % 7 === 0) r(4 + pick(6, 3), 5 + pick(4, 7), 3, 1, P.riss);
      if (fx.dgFarbe === 'gruen' && h % 3 === 0) r(pick(12, 2), 0, 4, 2, '#3a6a3a');       // Moos
      if (unten && fx.fackelAn?.(tx, ty)) fackel(7, 6);
      break;
    }
    case 'dgFeuer': case 'dgStatue': case 'dgLager': case 'dgBrunnen': case 'dgTor': {
      drawTile(ctx, 'dgBoden', ox, oy, T, tx, ty, time, fx, nb);
      if (name === 'dgFeuer') {                                        // Feuerschale auf Steinsockel, Flammen tanzen
        r(4, 9, 8, 7, OUT); r(5, 10, 6, 5, '#5a4a5a'); r(5, 10, 6, 1, '#8a7a8a');
        r(2, 6, 12, 4, OUT); r(3, 6, 10, 3, '#6a5a6a'); r(3, 6, 10, 1, '#9a8a9a');
        for (let i = 0; i < 4; i++) {
          const h = 3 + Math.round((Math.sin(time * 9 + i * 1.9 + tx) + 1) * 2);
          r(4 + i * 2, 6 - h, 2, h, i % 2 ? '#ff8a20' : '#ffc040'); r(4 + i * 2, 6 - Math.ceil(h / 2), 1, 1, '#fff4b0');
        }
      }
      if (name === 'dgStatue') {                                       // gehörnte Dämonenstatue mit glühenden Augen
        r(3, 12, 10, 4, OUT); r(4, 13, 8, 2, '#4a4252');
        r(4, 2, 8, 11, OUT); r(5, 3, 6, 9, '#6a6278'); r(5, 3, 2, 9, '#8a82a0');
        r(2, -1, 3, 4, OUT); r(11, -1, 3, 4, OUT); r(3, 0, 1, 3, '#a8a0b8'); r(12, 0, 1, 3, '#a8a0b8');
        const glut = 0.5 + 0.5 * Math.sin(time * 3 + tx);
        r(6, 5, 1, 1, `rgba(255,50,70,${glut})`); r(9, 5, 1, 1, `rgba(255,50,70,${glut})`);
        r(6, 8, 4, 1, '#3a3246');
      }
      if (name === 'dgLager') {                                        // große beschlagene Lagertruhe
        r(1, 4, 14, 11, OUT); r(2, 5, 12, 9, '#6a3a1e'); r(2, 5, 12, 3, '#8a5228'); r(2, 8, 12, 1, OUT);
        r(1, 4, 2, 11, '#a8a0b0'); r(13, 4, 2, 11, '#a8a0b0'); r(7, 7, 2, 3, '#e8c040'); r(7, 9, 2, 1, OUT);
      }
      if (name === 'dgBrunnen') {                                      // Heilbrunnen: Wasser leuchtet grün-türkis, Funken steigen
        r(1, 6, 14, 10, OUT); r(2, 7, 12, 8, '#6a6a7a'); r(2, 7, 12, 1, '#9a9aaa');
        r(3, 8, 10, 4, '#2ad0b0'); r(4, 8, 6, 1, '#a0fff0');
        for (let i = 0; i < 3; i++) { const yy = 7 - ((time * 6 + i * 3) % 7); r(5 + i * 3, yy, 1, 1, '#c0fff4'); }
        r(7, 1, 2, 6, OUT); r(7, 2, 2, 4, '#9a9aaa');
      }
      if (name === 'dgTor') {                                          // Dämonentor zu: schwere Flügel, Schädel, Ketten, glühende Runen
        r(0, 0, 16, 16, OUT); r(1, 1, 14, 15, '#2a1a26');
        r(1, 1, 6, 15, '#3e2434'); r(9, 1, 6, 15, '#3e2434'); r(7, 1, 2, 15, '#160c14');
        for (const y of [4, 10]) { r(1, y, 14, 1, '#6a5a60'); }
        r(5, 5, 6, 5, OUT); r(6, 5, 4, 4, '#d8d0bc'); r(6, 6, 1, 1, '#ff2a40'); r(9, 6, 1, 1, '#ff2a40'); r(7, 8, 2, 1, OUT);   // Schädel
        const glut = 0.4 + 0.6 * Math.abs(Math.sin(time * 2));
        r(2, 12, 1, 2, `rgba(255,40,80,${glut})`); r(13, 12, 1, 2, `rgba(255,40,80,${glut})`); r(4, 13, 1, 1, `rgba(200,80,255,${glut})`); r(11, 13, 1, 1, `rgba(200,80,255,${glut})`);
      }
      break;
    }
    case 'dgPlatte': {                                                // Druckplatte: Steinplatte mit Rune, leuchtet, wenn jemand darauf steht
      drawTile(ctx, 'dgBoden', ox, oy, T, tx, ty, time, fx, nb);
      const P = DG_FARBEN[fx.dgFarbe] ?? DG_FARBEN.lila;
      const an = fx.platteAn?.(tx, ty);
      r(2, 3, 12, 11, OUT); r(3, 4, 10, 9, an ? '#5a5a6a' : '#4a4a56'); r(3, 4, 10, 1, '#7a7a8a'); r(3, 12, 10, 1, '#2a2a34');
      const glut = an ? 0.8 + 0.2 * Math.sin(time * 8) : 0.25 + 0.15 * Math.sin(time * 2 + tx);
      ctx.save(); ctx.globalAlpha = glut;
      r(7, 5, 2, 7, P.rune); r(5, 7, 6, 2, P.rune); r(5, 5, 1, 1, P.rune); r(10, 5, 1, 1, P.rune); r(5, 10, 1, 1, P.rune); r(10, 10, 1, 1, P.rune);
      if (an) { ctx.globalAlpha = 0.3; r(0, 0, 16, 16, P.rune); }
      ctx.restore();
      break;
    }
    case 'dgLava': {
      const w = Math.sin(time * 2 + tx * 0.9 + ty * 0.5);
      r(0, 0, 16, 16, '#a8200a'); r(0, 0, 16, 16, w > 0 ? 'rgba(255,120,20,0.45)' : 'rgba(255,60,0,0.25)');
      r((tx * 5 + Math.floor(time * 3)) % 14, 4, 3, 1, '#ffd040'); r((tx * 3 + 8 + Math.floor(time * 2)) % 14, 10, 2, 1, '#ffe080');
      if ((Math.floor(time * 2) + tx + ty) % 9 === 0) { r(7, 7, 2, 2, '#ffe080'); r(7, 5, 2, 1, 'rgba(255,200,80,0.6)'); }   // Blase
      break;
    }
    case 'dgAbgrund': {
      r(0, 0, 16, 16, '#05030a');
      if (nb(0, -1) !== 'dgAbgrund') { r(0, 0, 16, 3, '#2a1e30'); r(0, 3, 16, 1, '#120a18'); }   // Kante oben
      if ((tx * 7 + ty * 3) % 11 === 0) r(6, 8, 1, 1, 'rgba(180,120,255,0.5)');
      break;
    }

    case 'dungeonportal': {                                          // Dämonenportal: schwarzer Obsidianbogen mit Hörnern, rot-lila Wirbel
      ground();
      r(1, 14, 14, 2, 'rgba(0,0,0,0.35)');
      r(0, 1, 16, 15, OUT);
      r(1, 2, 14, 14, '#2a2234'); r(1, 2, 14, 1, '#4a3a5a');
      r(0, -1, 2, 3, OUT); r(14, -1, 2, 3, OUT); r(0, 0, 1, 2, '#d8c8b0'); r(15, 0, 1, 2, '#d8c8b0');   // Hörner
      for (let y = 5; y < 16; y += 4) { r(1, y, 3, 1, '#1a1424'); r(12, y, 3, 1, '#1a1424'); }
      const glut = 0.6 + 0.4 * Math.sin(time * 4 + tx);
      r(2, 6, 1, 1, `rgba(255,60,90,${glut})`); r(13, 6, 1, 1, `rgba(255,60,90,${glut})`);   // glühende Runen
      r(2, 11, 1, 1, `rgba(190,90,255,${glut})`); r(13, 11, 1, 1, `rgba(190,90,255,${glut})`);
      r(4, 4, 8, 12, '#14081e');
      for (let i = 0; i < 12; i++) {                                 // Wirbel nach innen
        const w = -time * 2.6 + i * 0.55;
        const rr2 = 3.6 - (i % 6) * 0.55;
        const px = 8 + Math.cos(w) * rr2 * 0.95;
        const py = 10 + Math.sin(w) * rr2 * 1.45;
        r(px - 0.5, py - 0.5, 1.5, 1.5, ['#ff3a6a', '#b04aff', '#ff8a3a', '#7a1aff'][i % 4]);
      }
      r(7, 9, 2, 2, `rgba(255,200,230,${glut})`);                    // glühender Kern
      r(6, 2, 4, 2, OUT); r(7, 2, 2, 1, '#ff3a6a');                  // Schädelstein oben
      break;
    }

    case 'farmtruhe': {                                              // Farmtruhe vor der Scheune: der Bauer legt hier die Ernte hinein
      ground();
      r(0, 13, 16, 3, 'rgba(0,0,0,0.25)');
      const voll = (fx.truhe?.(tx, ty) ?? 0) > 0;
      if (voll) { r(3, 1, 4, 4, '#f6d870'); r(4, 0, 2, 1, '#fff2b0'); r(8, 2, 3, 3, '#f08a30'); r(11, 1, 2, 3, '#3fae4a'); }   // Ernte schaut raus
      r(0, 4, 16, 11, OUT);
      r(1, 5, 14, 9, '#9a6232'); r(1, 5, 14, 1, '#c08a48');          // Holz
      r(1, 8, 14, 1, '#6e4220');                                     // Deckelkante
      r(1, 6, 14, 1, '#3f8a3a'); r(1, 12, 14, 1, '#3f8a3a');         // grüne Bänder
      r(3, 5, 1, 9, '#3f8a3a'); r(12, 5, 1, 9, '#3f8a3a');
      r(6, 9, 4, 3, OUT); r(7, 10, 2, 1, '#e8c040');                 // Schloss
      r(5, 12, 1, 2, '#f6d870'); r(10, 12, 1, 2, '#f6d870');         // Weizen-Zeichen
      break;
    }

    case 'schmiedekiste': {                                          // Schmiedekiste: eisenbeschlagen; Erz (grau) und Eisenbarren (silbern) schauen raus
      ground();
      r(0, 13, 16, 3, 'rgba(0,0,0,0.25)');
      const ki = fx.schmiedekiste?.() ?? null;
      if (ki?.erz > 0) { r(2, 2, 4, 3, '#5a5866'); r(3, 1, 2, 1, '#8a8898'); if (ki.erz > 2) r(6, 3, 3, 2, '#6e6c7c'); if (ki.erz > 5) r(4, 0, 2, 1, '#a8a6b6'); }
      if (ki?.eisen > 0) { r(9, 2, 5, 2, '#c8ccd8'); r(9, 2, 5, 1, '#f0f2f8'); if (ki.eisen > 1) r(10, 1, 4, 1, '#dfe2ea'); }
      r(0, 4, 16, 11, OUT);
      r(1, 5, 14, 9, '#5a3a22'); r(1, 5, 14, 1, '#7a5432');          // dunkles Holz
      r(1, 8, 14, 1, '#3a2414');                                     // Deckelkante
      r(1, 6, 14, 1, '#8a90a4'); r(1, 12, 14, 1, '#8a90a4');         // Eisenbänder
      r(3, 5, 1, 9, '#8a90a4'); r(12, 5, 1, 9, '#8a90a4');
      r(2, 6, 1, 1, '#d0d4e0'); r(13, 6, 1, 1, '#d0d4e0'); r(2, 12, 1, 1, '#d0d4e0'); r(13, 12, 1, 1, '#d0d4e0');   // Nieten
      r(6, 9, 4, 3, OUT); r(7, 10, 2, 1, '#ff8a3a');                 // Schloss mit Glut
      break;
    }

    case 'amboss': {                                                 // Amboss auf einem Holzklotz vor der Zwergenschmiede
      ground();
      r(2, 13, 13, 3, 'rgba(0,0,0,0.25)');
      r(4, 9, 9, 6, OUT); r(5, 10, 7, 5, '#8a5a2e'); r(5, 10, 7, 1, '#b07a44');   // Klotz
      r(7, 11, 3, 1, '#6e4220');
      r(1, 3, 14, 4, OUT); r(2, 4, 12, 2, '#4a4e5e'); r(2, 4, 12, 1, '#8a90a4');   // Amboss oben
      r(0, 4, 2, 2, OUT); r(1, 4, 1, 1, '#6a7082');                  // Horn
      r(5, 7, 6, 3, OUT); r(6, 7, 4, 2, '#3a3e4a');                  // Fuß
      r(13, 2, 2, 1, '#8a90a4');
      break;
    }

    case 'gebaeudeBau':                                              // Bäckerei, Scheune, Ställe: das große Bild malt dorfleben.js darüber
      ground();
      break;

    case 'schmiedeBau':                                              // Zwergenschmiede: das große Bild malt dorfleben.js darüber
      r(0, 0, 16, 16, '#5e5a68');
      r(0, 15, 16, 1, '#4a4654');
      break;

    case 'marktkiste': {                                             // Marktkiste: hier verkaufst du deine Ernte
      ground();
      r(1, 13, 14, 3, 'rgba(0,0,0,0.25)');
      r(1, 4, 14, 11, OUT); r(2, 5, 12, 9, '#c08a48'); r(2, 5, 12, 1, '#e0aa68');
      r(2, 9, 12, 1, '#8e5e2a'); r(5, 5, 1, 9, '#8e5e2a'); r(10, 5, 1, 9, '#8e5e2a');
      r(3, 1, 4, 4, '#e8c040'); r(4, 2, 2, 2, '#fff2a0');            // Ernte schaut oben raus
      r(8, 2, 3, 3, '#e0394a'); r(11, 1, 3, 4, '#f08a30');
      break;
    }

    default:
      r(0, 0, 16, 16, '#ff00ff');       // unbekanntes Feld = pink, fällt sofort auf
  }
}

// ---------- Figuren ----------

/** Aussehen der Figuren. hat = Kappe/Haube, apron = Schürze, glasses = Brille. */
export const LOOKS = {
  player: { hair: '#3a2a1a', skin: '#f2c9a0', top: '#d94a4a', bottom: '#2b3a67', shoe: '#222233', hat: '#f4f4f4' },
  nurse: { hair: '#f08ab0', skin: '#f6d2b0', top: '#fdeef4', bottom: '#f6a8c4', shoe: '#c05878', hat: '#ffffff', bun: true },
  clerk: { hair: '#5a3a22', skin: '#e8b890', top: '#4a7ad8', bottom: '#2a3a66', shoe: '#222233', hat: '#2f55b0', apron: '#f4f4f4' },
  trainerBlue: { hair: '#2a2a3a', skin: '#f2c9a0', top: '#4a7ad8', bottom: '#3a3a5a', shoe: '#222233', hat: '#e8e8f0' },
  trainerGreen: { hair: '#7a4a22', skin: '#f6d2b0', top: '#5cc05a', bottom: '#2f6e3a', shoe: '#222233', bun: true },
  trainerRed: { hair: '#8a3a1a', skin: '#e8b890', top: '#d9603a', bottom: '#4a2a2a', shoe: '#222233', hat: '#f0a040' },
  leader: { hair: '#3fa04a', skin: '#f6d2b0', top: '#f4f0e0', bottom: '#2f7a42', shoe: '#44334f', glasses: true, bun: true },
  zirkel: { hair: '#14141f', skin: '#d8b8a0', top: '#2a2050', bottom: '#14141f', shoe: '#0a0a12', hat: '#3a2a6a' },
  schleier: { hair: '#c8c8e0', skin: '#dcc0a8', top: '#4a2a8a', bottom: '#1c1236', shoe: '#0a0a12', hat: '#6a3ad0', glasses: true },
  magister: { hair: '#e8e8f4', skin: '#e0c8b4', top: '#0e0e26', bottom: '#0e0e26', shoe: '#050510', hat: '#7a4ae8', glasses: true },
  rhea: { hair: '#e0a030', skin: '#f2c9a0', top: '#2fb5a8', bottom: '#3a3a5a', shoe: '#222233', hat: '#f4f4f4' },
  bauer: { hair: '#8a6a3a', skin: '#e8b890', top: '#c8a24a', bottom: '#5a4a2a', shoe: '#3a2a1a', hat: '#e8d070' },
  fischer: { hair: '#4a4a5a', skin: '#d8a880', top: '#3a6aa8', bottom: '#2a3a4a', shoe: '#222233', hat: '#2a4a78' },
  kind: { hair: '#c84a2a', skin: '#f6d2b0', top: '#f0c030', bottom: '#4a8ad8', shoe: '#c8402a' },
  wanderer: { hair: '#6a4a2a', skin: '#e8b890', top: '#7a8a4a', bottom: '#5a4a3a', shoe: '#3a2a1a', hat: '#8a6a3a' },
  baecker: { hair: '#2a2a2a', skin: '#f2c9a0', top: '#f4f0e8', bottom: '#8a7a6a', shoe: '#3a2a1a', hat: '#ffffff', apron: true },
  schmied: { hair: '#2a1a1a', skin: '#c89870', top: '#6a6a78', bottom: '#3a3a44', shoe: '#1a1a22', apron: true },
  gaertner: { hair: '#d8c8a0', skin: '#f2cfae', top: '#6ab05a', bottom: '#4a6a3a', shoe: '#44334f', hat: '#e8d070', bun: true },
  dame: { hair: '#2a1a3a', skin: '#f6d2b0', top: '#c84a6a', bottom: '#7a2a4a', shoe: '#44223a', bun: true },
  matrose: { hair: '#2a2a3a', skin: '#e0a880', top: '#f4f4f4', bottom: '#2a3a67', shoe: '#222233', hat: '#2a3a67' },
  gelehrte: { hair: '#8a8aa0', skin: '#f2cfae', top: '#4a6a8a', bottom: '#3a3a5a', shoe: '#222233', glasses: true },
  mueller: { hair: '#c8c0b0', skin: '#f2c9a0', top: '#e8dcc0', bottom: '#6a5a4a', shoe: '#3a2a1a', hat: '#f4f0e8', apron: true },
  weberin: { hair: '#a04a2a', skin: '#f6d2b0', top: '#a45ac8', bottom: '#5a3a78', shoe: '#44334f', bun: true },
  knecht: { hair: '#3a2a1a', skin: '#d8a880', top: '#8a6a4a', bottom: '#4a3a2a', shoe: '#2a1a12', apron: '#5a4a3a' },
  lagerist: { hair: '#6a3a1a', skin: '#f2c9a0', top: '#3a7a5a', bottom: '#4a4a5a', shoe: '#2a2a33', hat: '#a8743a' },
  granny: { hair: '#d8d8e4', skin: '#f2cfae', top: '#8a5ac0', bottom: '#5a3a88', shoe: '#44334f', glasses: true, bun: true },
  // ---- Abenteuer: Leute aus einem alten Dorf (src/world/leute.js wählt sie aus). rock = langes Kleid oder Kutte,
  // bart, kapuze, guertel, helm, haube: zusätzliche Teile; je Art drei Farbvarianten (…0, …1, …2)
  buerger0: { hair: '#5a3a22', skin: '#e8b890', top: '#6a7a3a', bottom: '#5a4430', shoe: '#2e2014', guertel: '#3a2616', bart: '#5a3a22' },
  buerger1: { hair: '#2a1e16', skin: '#d8a880', top: '#7a4a2a', bottom: '#3e3a34', shoe: '#2e2014', guertel: '#2a1a10' },
  buerger2: { hair: '#a8743a', skin: '#f2c9a0', top: '#4a5a6e', bottom: '#5a4a3a', shoe: '#2e2014', guertel: '#6a4a2a', bart: '#8a5a2a' },
  buergerin0: { hair: '#6a3a1a', skin: '#f2c9a0', top: '#8a3a32', bottom: '#8a3a32', shoe: '#2e2014', rock: '#7a3028', haube: '#ece4d4' },
  buergerin1: { hair: '#c89048', skin: '#f6d2b0', top: '#4a6a5a', bottom: '#4a6a5a', shoe: '#2e2014', rock: '#3e5a4c', bun: true },
  buergerin2: { hair: '#2a1a12', skin: '#e0b088', top: '#6a5a8a', bottom: '#6a5a8a', shoe: '#2e2014', rock: '#5a4a78', haube: '#d8ccb4' },
  bauerMA0: { hair: '#8a6a3a', skin: '#e0a878', top: '#d8ccaa', bottom: '#6a5236', shoe: '#2e2014', hat: '#d8b860', guertel: '#5a3a20', bart: '#7a5a30' },
  bauerMA1: { hair: '#4a3020', skin: '#d8a070', top: '#b8a88a', bottom: '#5a4a32', shoe: '#2e2014', hat: '#c8a850', guertel: '#4a3018' },
  bauerMA2: { hair: '#c8a060', skin: '#f2c9a0', top: '#c8b890', bottom: '#4e4a3a', shoe: '#2e2014', guertel: '#5a3a20' },
  wache0: { hair: '#3a2a1a', skin: '#e0b088', top: '#8a8c98', bottom: '#4a4a54', shoe: '#22222a', helm: '#9a9cac', waffenrock: '#8a2a2a', bart: '#3a2a1a' },
  wache1: { hair: '#6a4a2a', skin: '#d8a880', top: '#8a8c98', bottom: '#4a4a54', shoe: '#22222a', helm: '#9a9cac', waffenrock: '#2a4a7a' },
  wache2: { hair: '#2a2a2a', skin: '#c89870', top: '#8a8c98', bottom: '#4a4a54', shoe: '#22222a', helm: '#7a7c8a', waffenrock: '#5a5a2a', bart: '#2a2a2a' },
  alte0: { hair: '#d8d8e0', skin: '#ecc8a8', top: '#4a3e4e', bottom: '#4a3e4e', shoe: '#22181e', rock: '#3e3442', bun: true, kapuze: '#5a4a5a' },
  alte1: { hair: '#c8c8d0', skin: '#e8c4a0', top: '#5a4a3a', bottom: '#5a4a3a', shoe: '#22181e', rock: '#4a3e30', bun: true },
  alte2: { hair: '#e8e8f0', skin: '#f2cfae', top: '#3a4a5a', bottom: '#3a4a5a', shoe: '#22181e', rock: '#2e3c4a', bart: '#e8e8f0' },
  haendler0: { hair: '#3a2416', skin: '#e8b890', top: '#2e6a4a', bottom: '#4a3a2a', shoe: '#2e2014', hat: '#a83a2a', guertel: '#c8a040', bart: '#3a2416' },
  haendler1: { hair: '#6a3a1a', skin: '#f2c9a0', top: '#7a2a4a', bottom: '#3a2a2a', shoe: '#2e2014', hat: '#3a5a8a', guertel: '#c8a040' },
  haendler2: { hair: '#1a1a1a', skin: '#c89870', top: '#8a6a2a', bottom: '#4a3a2a', shoe: '#2e2014', hat: '#2e4a2e', guertel: '#c8a040', apron: '#e8dcc0' },
  moench0: { hair: '#5a3a22', skin: '#e8b890', top: '#6a4e34', bottom: '#6a4e34', shoe: '#2e2014', rock: '#5a4028', kapuze: '#5a4028', guertel: '#d8c8a0' },
  moench1: { hair: '#8a8a8a', skin: '#e0b898', top: '#4a4a58', bottom: '#4a4a58', shoe: '#1a1a22', rock: '#3e3e4a', kapuze: '#3e3e4a', guertel: '#c8b888', bart: '#9a9a9a' },
  moench2: { hair: '#2a1a12', skin: '#d8a880', top: '#e4dcc8', bottom: '#e4dcc8', shoe: '#2e2014', rock: '#d4ccb4', guertel: '#8a6a3a' },
  heilerin0: { hair: '#7a4a2a', skin: '#f6d2b0', top: '#e8e4d8', bottom: '#e8e4d8', shoe: '#2e2014', rock: '#5a7a5a', haube: '#f4f0e8', apron: '#f4f0e8' },
  heilerin1: { hair: '#2a1a12', skin: '#e0b088', top: '#e8e4d8', bottom: '#e8e4d8', shoe: '#2e2014', rock: '#4a6a7a', haube: '#f4f0e8', apron: '#f4f0e8' },
  heilerin2: { hair: '#c89048', skin: '#f2c9a0', top: '#e8e4d8', bottom: '#e8e4d8', shoe: '#2e2014', rock: '#6a5a7a', haube: '#f4f0e8', apron: '#f4f0e8' },
  kindMA0: { hair: '#c84a2a', skin: '#f6d2b0', top: '#c8a848', bottom: '#5a4a32', shoe: '#2e2014', guertel: '#5a3a20', klein: true },
  kindMA1: { hair: '#e0c070', skin: '#f6d2b0', top: '#8a4a6a', bottom: '#8a4a6a', shoe: '#2e2014', rock: '#7a3a5a', klein: true },
  kindMA2: { hair: '#3a2416', skin: '#d8a880', top: '#5a7a4a', bottom: '#4e4434', shoe: '#2e2014', klein: true },
  hallmar: { hair: '#6a6a72', skin: '#d8c0a8', top: '#5a5a64', bottom: '#3a3a44', shoe: '#1a1a22', rock: '#4a4a54', umhang: '#3e3e48', bart: '#7a7a84', guertel: '#2a2a30' },
  // Völker: Orks (grüne Haut, Hauer), Elben (spitze Ohren, lange helle Haare), Zwerge (klein, Bart, Helm)
  ork0: { hair: '#1a1a14', skin: '#6a9a4a', top: '#5a4030', bottom: '#3a2a1e', shoe: '#1a120a', hauer: true, guertel: '#8a2a1a' },
  ork1: { hair: '#2a2014', skin: '#5a8a3e', top: '#6a6a72', bottom: '#3a3a40', shoe: '#1a1a1a', hauer: true, helm: '#5a5a62', waffenrock: '#8a2a1a' },
  ork2: { hair: '#3a2a1a', skin: '#7aa25a', top: '#7a5a3a', bottom: '#4a3424', shoe: '#2a1a10', hauer: true, umhang: '#4a3a2a', guertel: '#d8d0bc' },
  elbe0: { hair: '#e8dca8', skin: '#f4e4d0', top: '#3e6a4a', bottom: '#2e4e3a', shoe: '#3a3a2a', ohren: true, rock: '#3e6a4a', guertel: '#c8c0a0' },
  elbe1: { hair: '#d8dce8', skin: '#f0e0d0', top: '#c8c8d4', bottom: '#8a8a9a', shoe: '#4a4a5a', ohren: true, umhang: '#4a6a5a' },
  elbe2: { hair: '#8a5a3a', skin: '#ecd8c0', top: '#5a7a3a', bottom: '#3a4a2a', shoe: '#2a2a1a', ohren: true, kapuze: '#3a5a3a' },
  zwergMA0: { hair: '#c8642a', skin: '#e8b088', top: '#6a4a2a', bottom: '#4a3a2a', shoe: '#2a1a10', bart: '#c8642a', helm: '#8a8c98', guertel: '#c8a040', klein: true },
  zwergMA1: { hair: '#4a3a2a', skin: '#e0a880', top: '#5a5a6a', bottom: '#3a3a44', shoe: '#1a1a22', bart: '#5a4a3a', guertel: '#c8a040', apron: '#4a3020', klein: true },
  zwergMA2: { hair: '#d8d0c8', skin: '#e8b890', top: '#7a2a2a', bottom: '#4a2a2a', shoe: '#2a1a10', bart: '#e8e0d8', helm: '#c8a040', klein: true },
  zwerg: { hair: '#c8642a', skin: '#e8b088', top: '#6a4a2a', bottom: '#4a3a2a', shoe: '#2a1a10', bart: '#c8642a', helm: '#8a8c98', guertel: '#c8a040', apron: '#5a3a22', klein: true },
  ritter0: { hair: '#4a3a2a', skin: '#e8b890', top: '#9a9cac', bottom: '#6a6c7a', shoe: '#2a2a34', helm: '#b4b6c4', waffenrock: '#e8e0c8', umhang: '#8a2a2a' },
  ritter1: { hair: '#1a1a1a', skin: '#c89870', top: '#9a9cac', bottom: '#6a6c7a', shoe: '#2a2a34', helm: '#b4b6c4', waffenrock: '#2a3a6a', umhang: '#1e2a4a', bart: '#1a1a1a' },
  ritter2: { hair: '#c8a060', skin: '#f2c9a0', top: '#9a9cac', bottom: '#6a6c7a', shoe: '#2a2a34', helm: '#c8a848', waffenrock: '#4a2a5a', umhang: '#3a1e4a' },
};

export function drawPerson(ctx, ox, oy, T, dir, look, step = 0, moving = false, outfit = null, seed = 0) {
  const L = LOOKS[look] ?? LOOKS.player;
  if (L.klein) { ox += T * 0.09; oy += T * 0.16; T *= 0.84; }        // Kinder sind kleiner
  const u = T / 16;
  let quer = null;                                    // schräge Blickrichtung ('down-right' ...): Vorder- oder Rückansicht, leicht gedreht
  if (dir?.includes('-')) [dir, quer] = dir.split('-');
  // Stehen: ab und zu blinzeln und sich umschauen (seed: jede Figur in ihrem eigenen Takt)
  const takt = (step + seed) % 70;
  const blinzeln = !moving && !outfit && (step + seed) % 33 === 0;
  if (!moving && !outfit && seed && dir === 'down' && !quer) quer = takt >= 40 && takt < 52 ? 'right' : takt >= 56 && takt < 64 ? 'left' : null;
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u));
  };
  const odd = moving && step % 2 === 1;
  const even = moving && !odd;
  const legL = odd ? 2 : 3;
  const legR = even ? 2 : 3;
  const side = dir === 'left' || dir === 'right';
  const flip = dir === 'right';
  const fx = (x, w = 1) => (flip ? 16 - x - w : x);   // spiegelt Seitenansichten

  // Schatten: oval statt Rechteck
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  if (ctx.ellipse) { ctx.beginPath(); ctx.ellipse(ox + 8 * u, oy + 15 * u, 4.5 * u, 1.3 * u, 0, 0, Math.PI * 2); ctx.fill(); } else rect(4, 14, 8, 2, 'rgba(0,0,0,0.25)');
  if (moving && step % 2 === 1) oy -= Math.round(u);                // beim Laufen wippt die Figur einen Pixel

  // Umriss: alle Teile einen Pixel größer in dunkel
  const parts = [];
  parts.push([5, 11, 2, legL, L.bottom], [9, 11, 2, legR, L.bottom]);
  parts.push([4, 6, 8, 6, L.top]);
  parts.push([3, 7, 2, 4, L.top], [11, 7, 2, 4, L.top]);
  parts.push([4, 1, 8, 7, L.skin]);
  if (side) { parts.length = 0; parts.push([6, 11, 2, legL, L.bottom], [8, 11, 2, legR, L.bottom], [5, 6, 6, 6, L.top], [6, 7, 3, 4, L.top], [4, 1, 8, 7, L.skin]); }
  if (L.rock) parts.push(side ? [4, 10, 8, 4] : [3, 10, 10, 4]);    // langes Kleid oder Kutte bis zu den Knöcheln
  if (L.umhang && dir !== 'down') parts.push(side ? [fx(8, 4), 6, 4, 8] : [3, 6, 10, 8]);
  for (const [x, y, w, h] of parts) rect(x - 1, y - 1, w + 2, h + 2, OUT);
  if (L.umhang && dir === 'down') { rect(2, 6, 12, 8, OUT); rect(3, 7, 10, 6, L.umhang); rect(3, 7, 10, 1, 'rgba(0,0,0,0.25)'); }   // Umhang hinter dem Körper

  // Beine, Schuhe
  if (!side) {
    rect(5, 11, 2, legL, L.bottom); rect(9, 11, 2, legR, L.bottom);
    const fuss = quer === 'right' ? 1 : quer === 'left' ? -1 : 0;     // schräg: Schuhspitzen zeigen zur Seite
    rect(5 + fuss, 10 + legL, 2, 1, L.shoe); rect(9 + fuss, 10 + legR, 2, 1, L.shoe);
  } else {
    rect(6, 11, 2, legL, L.bottom); rect(8, 11, 2, legR, L.bottom);
    rect(fx(5, 3), 10 + legL, 3, 1, L.shoe); rect(fx(8, 3), 10 + legR, 3, 1, L.shoe);
  }

  if (L.rock) {                                                       // Kleid oder Kutte: Saum schwingt beim Gehen
    const sw = moving ? (step % 2 ? 1 : -1) : 0;
    if (!side) { rect(4, 10, 8, 3, L.rock); rect(3 + (sw > 0 ? 1 : 0), 12, 10, 2, L.rock); rect(4, 13, 8, 1, 'rgba(0,0,0,0.22)'); }
    else { rect(5, 10, 6, 3, L.rock); rect(4 + sw, 12, 8, 2, L.rock); rect(5, 13, 6, 1, 'rgba(0,0,0,0.22)'); }
    if (moving) rect(step % 2 ? 5 : 9, 14, 2, 1, L.shoe);
  }
  // Oberkörper
  if (!side) {
    rect(4, 6, 8, 6, L.top);
    rect(4, 6, 8, 1, 'rgba(255,255,255,0.25)');
    rect(3, 7, 2, 4, L.top); rect(11, 7, 2, 4, L.top);
    rect(3, 11, 2, 1, L.skin); rect(11, 11, 2, 1, L.skin);
    if (L.apron && dir === 'down') { rect(5, 8, 6, 4, L.apron); rect(5, 8, 6, 1, 'rgba(0,0,0,0.12)'); }
  } else {
    rect(5, 6, 6, 6, L.top);
    rect(5, 6, 6, 1, 'rgba(255,255,255,0.25)');
    rect(fx(6, 3), 7, 3, 4, L.top);
    rect(fx(7, 1), 11, 1, 1, L.skin);
    if (L.apron) rect(fx(9, 2), 8, 2, 4, L.apron);
  }

  if (L.waffenrock) {                                                 // Waffenrock über dem Kettenhemd (Wachen, Ritter)
    if (!side) { rect(6, 7, 4, 5, L.waffenrock); rect(6, 7, 4, 1, 'rgba(255,255,255,0.2)'); if (dir === 'down') rect(7, 8, 2, 2, 'rgba(255,240,200,0.55)'); }
    else rect(fx(6, 4), 7, 4, 5, L.waffenrock);
    rect(side ? 5 : 4, 6, side ? 6 : 8, 1, 'rgba(255,255,255,0.35)');   // Kettenglanz an den Schultern
  }
  if (L.guertel) { if (!side) rect(4, 10, 8, 1, L.guertel); else rect(5, 10, 6, 1, L.guertel); if (dir === 'down') rect(7, 10, 2, 1, '#c8a040'); }
  if (L.umhang && dir === 'up') { rect(3, 6, 10, 8, L.umhang); rect(3, 6, 10, 1, 'rgba(255,255,255,0.18)'); rect(7, 7, 1, 7, 'rgba(0,0,0,0.2)'); }
  if (L.umhang && side) { rect(fx(9, 3), 6, 3, 8, L.umhang); rect(fx(11, 1), 7, 1, 7, 'rgba(0,0,0,0.25)'); }
  // ohne Helm oder Kapuze: Outfit unter den Kopf malen, damit Gesicht und Haare frei bleiben
  const unterKopf = !!outfit?.teile && !outfit.teile.kopf;
  if (unterKopf) zeichneOutfit(ctx, ox, oy, T, dir, quer, outfit, legL, legR, performance.now() / 1000);

  // Kopf
  rect(4, 1, 8, 7, L.skin);
  if (dir === 'down') {
    rect(4, 1, 8, 3, L.hair); rect(4, 3, 1, 3, L.hair); rect(11, 3, 1, 3, L.hair);
    if (blinzeln) { rect(6, 6, 1, 1, OUT); rect(9, 6, 1, 1, OUT); } else { rect(6, 5, 1, 2, OUT); rect(9, 5, 1, 2, OUT); }
    if (L.glasses) { rect(5, 5, 3, 1, '#8a8aa0'); rect(8, 5, 3, 1, '#8a8aa0'); }
    rect(7, 7, 2, 1, '#d88c7c');
  } else if (dir === 'up') {
    rect(4, 1, 8, 7, L.hair);
    rect(4, 7, 8, 1, 'rgba(0,0,0,0.2)');
  } else {
    rect(fx(4, 8), 1, 8, 3, L.hair);
    rect(fx(8, 4), 3, 4, 5, L.hair);
    rect(fx(5, 1), 5, 1, 2, OUT);
    if (L.glasses) rect(fx(4, 3), 5, 3, 1, '#8a8aa0');
  }
  if (quer && dir === 'down') {                                        // schräg nach vorn: Gesicht zur Seite gedreht
    const r = quer === 'right';
    const q = (x, w = 1) => (r ? x : 16 - x - w);
    rect(4, 1, 8, 7, L.skin);
    rect(4, 1, 8, 3, L.hair);
    rect(q(4, 2), 3, 2, 4, L.hair);                                    // Hinterkopf-Seite
    rect(q(11), 3, 1, 2, L.hair);
    if (blinzeln) { rect(q(8), 6, 1, 1, OUT); rect(q(10), 6, 1, 1, OUT); } else { rect(q(8), 5, 1, 2, OUT); rect(q(10), 5, 1, 2, OUT); }
    if (L.glasses) { rect(q(7, 3), 5, 3, 1, '#8a8aa0'); rect(q(10, 2), 5, 2, 1, '#8a8aa0'); }
    rect(q(9, 2), 7, 2, 1, '#d88c7c');
    rect(q(12), 4, 1, 3, OUT);                                         // Wange ragt ein Pixel heraus
  } else if (quer && dir === 'up') {                                   // schräg nach hinten: man sieht ein Ohr
    const r = quer === 'right';
    rect(r ? 11 : 4, 4, 1, 3, L.skin);
    rect(r ? 10 : 5, 6, 1, 1, L.skin);
  }
  if (L.lang) {                                                        // lange Haare (Spielerin)
    if (dir === 'down') { rect(3, 2, 1, 8, L.hair); rect(12, 2, 1, 8, L.hair); rect(4, 6, 1, 3, L.hair); rect(11, 6, 1, 3, L.hair); }
    else if (dir === 'up') { rect(3, 1, 10, 9, L.hair); rect(4, 9, 8, 1, 'rgba(0,0,0,0.18)'); }
    else { rect(fx(9, 4), 3, 4, 7, L.hair); rect(fx(12, 1), 4, 1, 5, L.hair); }
    if (L.schleife) {                                                  // Haarschleife
      const sx = dir === 'down' || dir === 'up' ? 9 : fx(10, 3);
      rect(sx, 0, 3, 2, L.schleife); rect(sx + 1, 0, 1, 2, 'rgba(255,255,255,0.35)');
    }
  }
  if (L.bun) {                                                         // Dutt / Haarknoten
    rect(dir === 'down' || dir === 'up' ? 5 : fx(9, 2), 0, 2, 2, L.hair);
    rect(dir === 'down' || dir === 'up' ? 9 : fx(9, 2), 0, 2, 2, L.hair);
  }
  if (L.bart) {                                                        // Bart
    if (dir === 'down' && !quer) { rect(5, 7, 6, 1, L.bart); rect(6, 8, 4, 1, L.bart); rect(4, 5, 1, 2, L.bart); rect(11, 5, 1, 2, L.bart); }
    else if (dir === 'down') { const q = (x, w = 1) => (quer === 'right' ? x : 16 - x - w); rect(q(7, 5), 7, 5, 1, L.bart); rect(q(8, 3), 8, 3, 1, L.bart); }
    else if (side) { rect(fx(4, 4), 6, 4, 2, L.bart); rect(fx(5, 2), 8, 2, 1, L.bart); }
  }
  if (L.haube) {                                                       // Haube oder Kopftuch
    if (dir === 'up') rect(4, 0, 8, 6, L.haube);
    else if (side) { rect(fx(4, 8), 0, 8, 2, L.haube); rect(fx(9, 3), 2, 3, 4, L.haube); }
    else { rect(4, 0, 8, 2, L.haube); rect(3, 1, 1, 5, L.haube); rect(12, 1, 1, 5, L.haube); }
  }
  if (L.kapuze) {                                                      // Kapuze: umrahmt das Gesicht
    rect(3, -1, 10, 2, OUT);
    if (dir === 'up') { rect(3, 0, 10, 9, L.kapuze); rect(4, 8, 8, 1, 'rgba(0,0,0,0.25)'); }
    else if (side) { rect(fx(3, 10), 0, 10, 3, L.kapuze); rect(fx(8, 5), 3, 5, 5, L.kapuze); }
    else { rect(3, 0, 10, 3, L.kapuze); rect(3, 3, 2, 5, L.kapuze); rect(11, 3, 2, 5, L.kapuze); rect(4, 3, 8, 1, 'rgba(0,0,0,0.3)'); }
  }
  if (L.ohren && dir !== 'up') {                                       // spitze Elbenohren
    if (side) { rect(fx(10, 2), 3, 2, 2, L.skin); rect(fx(12, 1), 2, 1, 1, L.skin); }
    else { rect(3, 3, 1, 2, L.skin); rect(2, 2, 1, 1, L.skin); rect(12, 3, 1, 2, L.skin); rect(13, 2, 1, 1, L.skin); }
  }
  if (L.hauer && dir !== 'up') {                                       // Orkhauer
    if (side) rect(fx(5, 1), 7, 1, 2, '#f0e8d0');
    else { rect(5, 7, 1, 2, '#f0e8d0'); rect(10, 7, 1, 2, '#f0e8d0'); }
  }
  if (L.helm) {                                                        // Eisenhelm mit Nasenschutz
    rect(3, -1, 10, 4, OUT);
    if (dir === 'up') { rect(4, 0, 8, 5, L.helm); rect(4, 0, 8, 1, 'rgba(255,255,255,0.4)'); }
    else if (side) { rect(fx(4, 8), 0, 8, 3, L.helm); rect(fx(4, 8), 0, 8, 1, 'rgba(255,255,255,0.4)'); rect(fx(4, 1), 3, 1, 2, L.helm); }
    else { rect(4, 0, 8, 3, L.helm); rect(4, 0, 8, 1, 'rgba(255,255,255,0.4)'); rect(7, 3, 2, 2, L.helm); rect(6, 2, 4, 1, 'rgba(0,0,0,0.25)'); }
  }
  if (L.hat) {                                                         // Kappe / Haube
    rect(4, 0, 8, 2, OUT);
    rect(5, 0, 6, 2, L.hat);
    if (dir === 'down') rect(4, 2, 8, 1, L.hat);
    if (side) rect(fx(3, 3), 2, 3, 1, L.hat);
  }
  if (outfit && !unterKopf) zeichneOutfit(ctx, ox, oy, T, dir, quer, outfit, legL, legR, performance.now() / 1000);   // Klassen-Outfit (Magier, Krieger)
}

/** Sitzende Figur (Bank, Strohballen, Picknickdecke, am Lagerfeuer): Oberkörper wie sonst, die Beine angewinkelt. */
export function drawSitzend(ctx, ox, oy, T, dir, look) {
  const u = T / 16;
  const L = LOOKS[look] ?? LOOKS.player;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox - 2 * u, oy - 4 * u, 20 * u, 15 * u);
  ctx.clip();
  drawPerson(ctx, ox, oy, T, dir, look, 0, false);
  ctx.restore();
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  if (dir === 'down') {
    rect(4, 11, 8, 3, OUT); rect(5, 11, 2, 2, L.bottom); rect(9, 11, 2, 2, L.bottom); rect(5, 13, 2, 1, L.shoe); rect(9, 13, 2, 1, L.shoe);
  } else if (dir === 'left' || dir === 'right') {
    const x = dir === 'left' ? 3 : 8;
    rect(x, 10, 5, 3, OUT); rect(x + 1, 11, 3, 1, L.bottom); rect(dir === 'left' ? x : x + 4, 11, 1, 1, L.shoe);
  }
}

export function drawPlayer(ctx, ox, oy, T, dir, stepCount, moving, outfit = null) {
  drawPerson(ctx, ox, oy, T, dir, 'player', stepCount, moving, outfit);
}

/** Bodenschalter (Arena-Dreher): ein Knopf im Boden, nach dem Betreten eingedrückt und grün. */
export function drawPlate(ctx, ox, oy, T, pressed, time = 0) {
  const u = T / 16;
  const r = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  r(2, 3, 12, 11, OUT);
  r(3, 4, 10, 9, pressed ? '#2e6a3a' : '#7a7e9a');
  r(4, 5, 8, 6, pressed ? '#58c070' : (Math.floor(time * 2) % 2 ? '#e8d040' : '#c8b030'));
  if (!pressed) r(4, 5, 8, 1, '#fff2a0');
}
