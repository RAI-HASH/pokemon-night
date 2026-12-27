// Bilder für die Möbel im Haus (data/dorf/moebel.js). 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichneMoebel() auf; k bringt die Zeichen-Helfer mit (r = Rechteck in Pixeln, tile = anderes Bild darunter ...).
// fx.innen() gibt Tapete, Boden, Regal-Inhalt und die gefangenen Fische des Hauses zurück.

import { FISCHE } from '../../data/dorf/natur.js';
import { SCHATZ_FARBE } from '../../data/dorf/moebel.js';
import { EDELSTEINE } from '../../data/dorf/schaetze.js';

export const MOEBEL_BILDER = new Set([
  'doppelbett', 'sessel', 'stuhl', 'couchtisch', 'kleiderschrank', 'kommode', 'klavier', 'kuehlschrank', 'spuele',
  'stehlampe', 'kerzen', 'kamin', 'aquarium', 'teddy', 'vase', 'globus', 'lichterbaum',
  'wandbild', 'herzbild', 'fotorahmen', 'wanduhr', 'fenster', 'wandregal', 'girlande',
  'teppichBlau', 'rundteppich', 'herzteppich', 'sammelregal', 'vitrine', 'moebelkiste',
  'ritterruestung', 'knochenhelm', 'schatztruhe', 'schatzkarte', 'drachenei', 'eiskristall', 'kristallkugel', 'edellampe', 'sternenkrone',
]);

const HOLZ = ['#c8884c', '#a86a38', '#7a4a24', '#e0a868'];   // hell, mittel, dunkel, Kante

/** Kleines Bild eines Schatzes (Fisch oder Ding) in einem 5x4-Feld ab (x, y). */
export function zeichneSchatz(r, id, x, y, time = 0, glanz = false) {
  const f = FISCHE[id];
  if (f) {
    r(x, y + 1, 4, 2, f.farbe); r(x + 4, y, 1, 4, f.farbe); r(x + 1, y + 1, 1, 1, '#1d1a2e');
    return;
  }
  const e = EDELSTEINE[id];
  if (e) {                                                           // Edelstein: kleine geschliffene Raute
    r(x + 1, y, 2, 1, e.hell); r(x, y + 1, 4, 1, e.farbe); r(x, y + 1, 1, 1, e.hell); r(x + 1, y + 2, 2, 1, e.farbe); r(x + 1, y + 3, 2, 1, '#1d1a2e');
    if (glanz && Math.floor(time * 2 + x) % 3 === 0) r(x + 3, y - 1, 1, 1, '#ffffff');
    return;
  }
  const c = SCHATZ_FARBE[id] ?? '#e8c070';
  r(x, y, 4, 4, '#1d1a2e'); r(x + 1, y + 1, 2, 2, c); r(x + 1, y, 2, 1, c); r(x, y + 1, 1, 2, c); r(x + 3, y + 1, 1, 2, c);
  r(x + 1, y + 1, 1, 1, 'rgba(255,255,255,0.6)');
  if (glanz && Math.floor(time * 2 + x) % 3 === 0) r(x + 3, y - 1, 1, 1, '#ffffff');
}

/** Malt ein Möbel. */
export function zeichneMoebel(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, tile } = k;
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const innen = fx.innen?.() ?? {};
  const boden = () => tile('floor');
  const wand = () => tile('innerWall');
  const schatten = (x, y, w) => r(x, y, w, 2, 'rgba(40,30,20,0.18)');
  const leuchten = (x, y, radius, farbe = '255,220,120', staerke = 0.2) => {
    ctx.fillStyle = `rgba(${farbe},${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const gleich = (dx, dy) => nb(dx, dy) === name;

  switch (name) {
    // ---------- Wohnen ----------
    case 'doppelbett': {                                            // 2x2: oben Kopfteil und zwei Kissen, unten die Decke
      boden();
      const rechts = gleich(-1, 0), unten = gleich(0, -1);
      const x0 = rechts ? 0 : 1, w = rechts ? 15 : 15;
      if (!unten) {
        r(x0, 0, w, 16, OUT);
        r(rechts ? 0 : 2, 1, rechts ? 14 : 14, 4, '#8a5a32'); r(rechts ? 0 : 2, 1, 14, 1, '#b07a48');
        r(rechts ? 1 : 3, 6, 11, 4, '#fdfaf2'); r(rechts ? 1 : 3, 9, 11, 1, '#d8d2c4');
        r(rechts ? 0 : 2, 11, 14, 5, '#d85a7a'); r(rechts ? 0 : 2, 11, 14, 1, 'rgba(255,255,255,0.35)');
      } else {
        r(x0, 0, w, 15, OUT); schatten(x0, 14, w);
        r(rechts ? 0 : 2, 0, 14, 13, '#d85a7a');
        r(rechts ? 0 : 2, 5, 14, 1, 'rgba(0,0,0,0.12)'); r(rechts ? 0 : 2, 12, 14, 1, 'rgba(0,0,0,0.2)');
        if (!rechts) r(10, 3, 6, 5, '#f4a8b8');                      // Herz in der Mitte der Decke
        if (rechts) r(0, 3, 4, 5, '#f4a8b8');
      }
      break;
    }
    case 'sessel': {
      boden(); schatten(2, 14, 12);
      r(2, 2, 12, 13, OUT); r(3, 3, 10, 6, '#b8506a'); r(3, 3, 10, 1, '#d8788a');
      r(4, 9, 8, 5, '#c8607a'); r(4, 9, 8, 1, '#e8909a');
      r(2, 7, 3, 8, '#a04058'); r(11, 7, 3, 8, '#a04058');
      break;
    }
    case 'stuhl': {
      boden(); schatten(4, 14, 8);
      r(4, 1, 8, 14, OUT); r(5, 2, 6, 6, HOLZ[1]); r(5, 2, 6, 1, HOLZ[3]); r(6, 4, 4, 1, HOLZ[2]);
      r(4, 8, 8, 3, HOLZ[0]); r(4, 8, 8, 1, HOLZ[3]);
      r(5, 11, 1, 4, HOLZ[2]); r(10, 11, 1, 4, HOLZ[2]);
      break;
    }
    case 'couchtisch': {
      boden(); schatten(1, 13, 14);
      r(1, 5, 14, 8, OUT); r(2, 6, 12, 4, HOLZ[0]); r(2, 6, 12, 1, HOLZ[3]); r(2, 10, 12, 2, HOLZ[2]);
      r(6, 7, 4, 2, '#fdfaf2'); r(7, 6, 2, 1, '#e85050');             // Tasse
      break;
    }
    case 'kleiderschrank': {
      boden(); schatten(1, 14, 14);
      r(1, 0, 14, 15, OUT); r(2, 1, 12, 13, HOLZ[1]); r(2, 1, 12, 1, HOLZ[3]);
      r(7, 1, 2, 13, HOLZ[2]); r(5, 6, 1, 3, '#ffe14a'); r(10, 6, 1, 3, '#ffe14a');
      r(3, 12, 10, 2, HOLZ[2]);
      break;
    }
    case 'kommode': {
      boden(); schatten(1, 14, 14);
      r(1, 4, 14, 11, OUT); r(2, 5, 12, 9, HOLZ[0]); r(2, 5, 12, 1, HOLZ[3]);
      r(2, 8, 12, 1, HOLZ[2]); r(2, 11, 12, 1, HOLZ[2]);
      r(7, 6, 2, 1, '#ffe14a'); r(7, 9, 2, 1, '#ffe14a'); r(7, 12, 2, 1, '#ffe14a');
      r(4, 1, 3, 4, OUT); r(5, 1, 1, 3, '#e8e0d0');                   // kleine Vase oben
      r(10, 2, 3, 3, '#5ab848');
      break;
    }
    case 'klavier': {                                               // 2x1
      boden(); schatten(0, 14, 16);
      const rechts = gleich(-1, 0);
      r(rechts ? 0 : 1, 1, rechts ? 15 : 15, 14, OUT);
      r(rechts ? 0 : 2, 2, 13, 6, '#2a2430'); r(rechts ? 0 : 2, 2, 13, 1, '#4a4058');
      r(rechts ? 0 : 2, 8, 13, 4, '#f8f4ec');                        // Tasten
      for (let x = rechts ? 1 : 3; x < (rechts ? 14 : 15); x += 2) r(x, 8, 1, 2, '#1d1a2e');
      r(rechts ? 0 : 2, 12, 13, 3, '#2a2430');
      if (!rechts) { r(6, 3, 4, 3, '#f8f4ec'); r(7, 4, 2, 1, '#2a2430'); }   // Notenblatt
      break;
    }
    // ---------- Küche ----------
    case 'kuehlschrank': {
      boden(); schatten(2, 14, 12);
      r(2, 0, 12, 15, OUT); r(3, 1, 10, 13, '#e8f0f8'); r(3, 1, 10, 1, '#ffffff');
      r(3, 6, 10, 1, '#a8b8c8'); r(11, 2, 1, 3, '#8898a8'); r(11, 8, 1, 4, '#8898a8');
      r(5, 9, 2, 2, '#e85050'); r(7, 3, 2, 2, '#ffe14a');               // Magnete
      break;
    }
    case 'spuele': {
      boden(); schatten(1, 14, 14);
      r(1, 3, 14, 12, OUT); r(2, 4, 12, 3, '#c8d0dc'); r(4, 4, 8, 2, '#6a8aa8'); r(4, 4, 8, 1, '#8aaac8');
      r(7, 1, 2, 3, '#a8b0bc'); r(7, 1, 3, 1, '#a8b0bc');               // Wasserhahn
      r(2, 7, 12, 7, HOLZ[1]); r(7, 7, 1, 7, HOLZ[2]); r(5, 10, 1, 2, '#ffe14a'); r(9, 10, 1, 2, '#ffe14a');
      break;
    }
    // ---------- Deko ----------
    case 'stehlampe': {
      boden();
      if (nacht) leuchten(8, 5, 12, '255,220,140', 0.22);
      r(5, 14, 6, 2, OUT); r(7, 6, 2, 9, '#5a5060');
      r(3, 1, 10, 6, OUT); r(4, 2, 8, 4, nacht ? '#fff0a8' : '#f0d8a8'); r(4, 2, 8, 1, '#fffae0');
      break;
    }
    case 'kerzen': {
      boden();
      const flacker = Math.floor(time * 7 + tx) % 2;
      leuchten(8, 6, nacht ? 9 : 5, '255,200,100', nacht ? 0.25 : 0.12);
      r(3, 13, 10, 2, '#a8a0b0');
      for (const [x, h] of [[4, 6], [7, 9], [10, 5]]) {
        r(x, 13 - h, 2, h, OUT); r(x, 14 - h, 2, h - 1, '#f8f0e0');
        r(x, 11 - h - flacker, 2, 2, '#ffb040'); r(x, 12 - h, 2, 1, '#fff0a0');
      }
      break;
    }
    case 'kamin': {
      boden();
      const flamme = Math.floor(time * 6) % 3;
      leuchten(8, 11, nacht ? 14 : 9, '255,150,70', nacht ? 0.3 : 0.15);
      r(0, 1, 16, 15, OUT); r(1, 2, 14, 13, '#a8a0a8'); r(1, 2, 14, 2, '#c8c0c8');
      for (let y = 5; y < 15; y += 3) r(1, y, 14, 1, '#888090');
      r(4, 7, 8, 8, '#2a2028');
      r(5, 12 - flamme, 6, 3 + flamme, '#e8602a'); r(6, 11 - flamme, 4, 3, '#f0a030'); r(7, 12, 2, 2, '#fff0a0');
      r(4, 14, 8, 1, '#5a3a22');
      break;
    }
    case 'aquarium': {
      boden(); schatten(1, 14, 14);
      r(1, 2, 14, 13, OUT); r(2, 3, 12, 8, '#4aa8d8'); r(2, 3, 12, 1, '#8ad0f0');
      r(2, 9, 12, 2, '#e8d8a0');                                      // Sand
      r(3, 6, 1, 3, '#3a9a3a'); r(12, 5, 1, 4, '#3a9a3a');            // Wasserpflanzen
      const fische = innen.fische?.length ? innen.fische.slice(-3) : [];
      fische.forEach((id, i) => {
        const x = 3 + ((time * (1.5 + i * 0.6) + i * 4) % 8);
        r(Math.round(x), 4 + i * 2, 3, 1, FISCHE[id]?.farbe ?? '#f08a30');
        r(Math.round(x) + 3, 4 + i * 2, 1, 1, FISCHE[id]?.farbe ?? '#f08a30');
      });
      if (Math.floor(time * 2) % 2) r(9, 4, 1, 1, '#ffffff');          // Luftblase
      r(2, 11, 12, 3, '#5a5060');
      break;
    }
    case 'teddy': {
      boden(); schatten(4, 14, 8);
      r(4, 7, 8, 8, OUT); r(5, 8, 6, 6, '#b8804a'); r(6, 10, 4, 3, '#e0b080');
      r(4, 2, 8, 6, OUT); r(5, 3, 6, 4, '#b8804a'); r(4, 1, 3, 3, OUT); r(9, 1, 3, 3, OUT); r(5, 2, 1, 1, '#b8804a'); r(10, 2, 1, 1, '#b8804a');
      r(6, 4, 1, 1, OUT); r(9, 4, 1, 1, OUT); r(7, 5, 2, 1, '#5a3a22');
      r(7, 7, 2, 1, '#e05a7a');                                       // Schleife
      break;
    }
    case 'vase': {
      boden(); schatten(5, 14, 6);
      r(5, 8, 6, 7, OUT); r(6, 9, 4, 5, '#4a7ad8'); r(6, 9, 1, 4, '#8aaae8');
      for (const [x, y, c] of [[4, 3, '#e8384a'], [8, 2, '#ffd84a'], [11, 4, '#e070a8'], [6, 5, '#ffffff']]) { r(x, y, 2, 2, c); r(x + 1, y + 2, 1, 8 - y, '#3a9a3a'); }
      break;
    }
    case 'globus': {
      boden(); schatten(4, 14, 8);
      r(5, 13, 6, 2, OUT); r(7, 10, 2, 3, HOLZ[2]);
      r(3, 1, 10, 10, OUT); r(4, 2, 8, 8, '#4a90d8');
      const dreh = Math.floor(time * 2) % 4;
      r(4 + dreh, 3, 3, 3, '#5ab848'); r(6 + (dreh + 2) % 4, 6, 3, 2, '#5ab848');
      r(5, 2, 2, 1, 'rgba(255,255,255,0.5)');
      break;
    }
    case 'lichterbaum': {
      boden(); schatten(3, 14, 10);
      r(6, 12, 4, 3, '#8a5a32');
      for (const [y, w] of [[1, 2], [3, 6], [6, 10], [9, 14]]) { r(8 - w / 2 - 0.5, y, w + 1, 4, OUT); r(8 - w / 2, y + 0.5, w, 3, '#2f8a3a'); }
      r(7, 0, 2, 2, '#ffe14a');
      const lichter = [[6, 5], [9, 7], [5, 9], [10, 10], [7, 11], [11, 12], [4, 12]];
      const farben = ['#ff5a5a', '#ffd84a', '#6ab0ff', '#e080ff'];
      lichter.forEach(([x, y], i) => r(x, y, 1, 1, farben[(i + Math.floor(time * 3)) % 4]));
      if (nacht) leuchten(8, 8, 10, '255,220,160', 0.15);
      break;
    }
    // ---------- An der Wand ----------
    case 'wandbild': {
      wand();
      r(2, 2, 12, 9, OUT); r(3, 3, 10, 7, HOLZ[0]);
      r(4, 4, 8, 5, '#8ac8f0'); r(4, 7, 8, 2, '#5ab848'); r(6, 5, 3, 2, '#f0f0f8'); r(10, 4, 2, 2, '#ffe14a');
      break;
    }
    case 'herzbild': {
      wand();
      r(3, 2, 10, 9, OUT); r(4, 3, 8, 7, '#fdfaf2');
      r(5, 4, 2, 2, '#e05a7a'); r(9, 4, 2, 2, '#e05a7a'); r(5, 5, 6, 2, '#e05a7a'); r(6, 7, 4, 1, '#e05a7a'); r(7, 8, 2, 1, '#e05a7a');
      break;
    }
    case 'fotorahmen': {                                            // ein Foto von euch beiden
      wand();
      r(2, 2, 12, 9, OUT); r(3, 3, 10, 7, '#f8f4ec'); r(4, 4, 8, 5, '#ffd8a8');
      r(5, 5, 2, 2, '#5a3a22'); r(5, 7, 2, 2, '#4a7ad8');              // du
      r(9, 5, 2, 2, '#e8a040'); r(9, 7, 2, 2, '#e05a7a');              // und dein Schatz
      r(7, 5, 2, 1, '#e8384a');
      break;
    }
    case 'wanduhr': {
      wand();
      r(4, 1, 8, 10, OUT); r(5, 2, 6, 8, '#fdfaf2'); r(5, 2, 6, 1, '#ffffff');
      const jetzt = new Date();
      const zeiger = (winkel, laenge, farbe) => {
        for (let i = 1; i <= laenge; i++) r(Math.round(8 + Math.sin(winkel) * i) - 0.5, Math.round(6 - Math.cos(winkel) * i) - 0.5, 1, 1, farbe);
      };
      zeiger(((jetzt.getHours() % 12) + jetzt.getMinutes() / 60) / 12 * Math.PI * 2, 2, '#1d1a2e');
      zeiger(jetzt.getMinutes() / 60 * Math.PI * 2, 3, '#4a4058');
      r(7.5, 5.5, 1, 1, '#e05a5a');
      break;
    }
    case 'fenster': {
      wand();
      const himmel = { morgen: '#f8c8a8', tag: '#8fc4ee', abend: '#e88a6a', nacht: '#2a3468' }[fx.phase] ?? '#8fc4ee';
      r(2, 1, 12, 11, OUT); r(3, 2, 10, 9, himmel);
      if (fx.phase === 'nacht') { r(4, 3, 1, 1, '#ffffff'); r(10, 4, 1, 1, '#ffe88a'); r(6, 6, 1, 1, '#ffffff'); r(9, 2, 2, 2, '#fff4c0'); }
      else r(4, 3, 4, 2, 'rgba(255,255,255,0.6)');
      r(7.5, 2, 1, 9, '#fdfaf2'); r(3, 6, 10, 1, '#fdfaf2');
      r(1, 11, 14, 2, HOLZ[0]); r(1, 11, 14, 1, HOLZ[3]);               // Fensterbank
      break;
    }
    case 'wandregal': {
      wand();
      r(1, 8, 14, 3, OUT); r(2, 8, 12, 2, HOLZ[0]); r(2, 8, 12, 1, HOLZ[3]);
      r(3, 4, 2, 4, '#e85050'); r(5, 3, 2, 5, '#4a90e2'); r(7, 5, 2, 3, '#5cc05a');   // Bücher
      r(10, 5, 3, 3, OUT); r(11, 4, 1, 1, '#3a9a3a'); r(10, 6, 3, 2, '#c86a3c');       // Töpfchen
      break;
    }
    case 'girlande': {
      wand();
      const farben = ['#e8384a', '#ffd84a', '#4a90e2', '#5cc05a', '#e070a8'];
      r(0, 3, 16, 1, '#8a6a4a');
      for (let i = 0; i < 4; i++) { const x = i * 4; const c = farben[(i + tx) % 5]; r(x, 4, 3, 2, c); r(x + 1, 6, 1, 2, c); }
      break;
    }
    // ---------- Teppiche (begehbar) ----------
    case 'teppichBlau': {
      boden();
      const l = gleich(-1, 0), rt = gleich(1, 0), o = gleich(0, -1), un = gleich(0, 1);
      r(0, 0, 16, 16, '#4a6ab8');
      for (let i = 2; i < 16; i += 6) r((i + ty * 3) % 14, (i + tx * 5) % 14, 2, 2, '#7a9ad8');
      if (!l) { r(0, 0, 2, 16, '#e8e0f0'); r(0, 0, 1, 16, OUT); }
      if (!rt) { r(14, 0, 2, 16, '#e8e0f0'); r(15, 0, 1, 16, OUT); }
      if (!o) { r(0, 0, 16, 2, '#e8e0f0'); r(0, 0, 16, 1, OUT); }
      if (!un) { r(0, 14, 16, 2, '#e8e0f0'); r(0, 15, 16, 1, OUT); }
      break;
    }
    case 'rundteppich':
    case 'herzteppich': {                                           // 2x2: jedes Feld ist ein Viertel
      boden();
      const rechts = gleich(-1, 0), unten = gleich(0, -1);
      const herz = name === 'herzteppich';
      const farbe = herz ? '#e05a7a' : '#5aa87a', hell = herz ? '#f4a0b8' : '#8ad0a0';
      ctx.save();
      ctx.beginPath();
      ctx.rect(ox, oy, 16 * u, 16 * u);
      ctx.clip();
      const cx = ox + (rechts ? 0 : 16) * u, cy = oy + (unten ? 0 : 16) * u;
      ctx.fillStyle = OUT;
      if (herz) {                                                   // Herz aus zwei Kreisen und einem Dreieck
        const s = 16 * u;
        const herzForm = (grow) => {
          ctx.beginPath();
          ctx.arc(cx - s * 0.48, cy - s * 0.35, s * 0.52 + grow, 0, Math.PI * 2);
          ctx.arc(cx + s * 0.48, cy - s * 0.35, s * 0.52 + grow, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx - s * 0.98 - grow, cy - s * 0.2);
          ctx.lineTo(cx + s * 0.98 + grow, cy - s * 0.2);
          ctx.lineTo(cx, cy + s * 0.95 + grow);
          ctx.fill();
        };
        herzForm(u); ctx.fillStyle = farbe; herzForm(0); ctx.fillStyle = hell; ctx.beginPath(); ctx.arc(cx - s * 0.55, cy - s * 0.5, s * 0.18, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(cx, cy, 15.5 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(cx, cy, 14.5 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hell; ctx.beginPath(); ctx.arc(cx, cy, 10 * u, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(cx, cy, 6 * u, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      break;
    }
    // ---------- Sammeln ----------
    case 'sammelregal': {
      boden(); schatten(1, 14, 14);
      r(1, 0, 14, 15, OUT); r(2, 1, 12, 13, HOLZ[1]); r(2, 1, 12, 1, HOLZ[3]);
      r(2, 5, 12, 1, HOLZ[2]); r(2, 10, 12, 1, HOLZ[2]);
      const inhalt = innen.regal?.[`${tx},${ty}`] ?? [];
      const plaetze = [[6, 1], [3, 6], [9, 6]];
      inhalt.forEach((id, i) => { if (id && plaetze[i]) zeichneSchatz(r, id, plaetze[i][0], plaetze[i][1], time); });
      r(3, 11, 10, 2, HOLZ[2]);
      break;
    }
    case 'vitrine': {
      boden(); schatten(2, 14, 12);
      r(2, 10, 12, 5, OUT); r(3, 11, 10, 3, HOLZ[1]); r(3, 11, 10, 1, HOLZ[3]);
      r(3, 1, 10, 10, OUT); r(4, 2, 8, 8, 'rgba(200,230,255,0.55)');
      const id = innen.regal?.[`${tx},${ty}`]?.[0];
      if (id) { leuchten(8, 6, 6, '255,250,200', 0.25); zeichneSchatz(r, id, 6, 4, time, true); }
      r(4, 2, 1, 6, 'rgba(255,255,255,0.7)');
      break;
    }
    case 'moebelkiste': {                                           // Kiste mit dem Möbelkatalog: hier richtest du ein
      boden(); schatten(1, 14, 14);
      r(1, 4, 14, 11, OUT); r(2, 5, 12, 9, HOLZ[0]); r(2, 5, 12, 1, HOLZ[3]);
      r(2, 9, 12, 1, HOLZ[2]); r(7, 7, 2, 3, '#ffe14a');
      r(4, 1, 8, 4, OUT); r(5, 2, 6, 2, '#e05a5a'); r(6, 2, 4, 1, '#ffffff');   // Katalog obendrauf
      break;
    }
    // ---------- Schätze aus der Abenteuer-Welt ----------
    case 'ritterruestung': {                                       // Rüstung des Knochenritters auf einem Ständer
      boden(); schatten(3, 14, 10);
      r(7, 12, 2, 3, HOLZ[2]); r(4, 14, 8, 1, OUT);
      r(3, 5, 10, 7, OUT); r(4, 6, 8, 5, '#6a6a7a'); r(4, 6, 8, 1, '#9a9aaa'); r(7, 7, 2, 3, '#4a4a58');
      r(2, 5, 3, 3, OUT); r(11, 5, 3, 3, OUT); r(3, 6, 1, 1, '#9a9aaa'); r(12, 6, 1, 1, '#9a9aaa');
      r(5, 0, 6, 5, OUT); r(6, 1, 4, 3, '#7a7a8a'); r(6, 2, 4, 1, '#1d1a2e');
      break;
    }
    case 'knochenhelm': {                                          // Hörnerhelm als Trophäe an der Wand
      wand();
      r(4, 4, 8, 4, HOLZ[2]); r(4, 4, 8, 1, HOLZ[3]);
      r(5, 1, 6, 6, OUT); r(6, 2, 4, 4, '#6a6a7a'); r(6, 2, 4, 1, '#9a9aaa'); r(6, 4, 4, 1, '#1d1a2e');
      r(2, 0, 3, 3, OUT); r(11, 0, 3, 3, OUT); r(3, 1, 1, 1, '#e8e4d8'); r(12, 1, 1, 1, '#e8e4d8');
      r(7, 4, 1, 1, '#ff5050'); r(9, 4, 1, 1, '#ff5050');
      break;
    }
    case 'schatztruhe': {                                          // offene Piratentruhe voller Gold
      boden(); schatten(2, 14, 12);
      r(2, 7, 12, 8, OUT); r(3, 8, 10, 6, HOLZ[1]); r(3, 10, 10, 1, '#c8a040'); r(7, 10, 2, 2, '#f0d060');
      r(2, 3, 12, 5, OUT); r(3, 4, 10, 3, HOLZ[2]);
      r(3, 7, 10, 2, '#f0c030'); r(4, 6, 3, 1, '#f0c030'); r(9, 6, 2, 1, '#ffe080');
      if (Math.floor(time * 3) % 3 === 0) r(10, 5, 1, 1, '#ffffff');
      break;
    }
    case 'schatzkarte': {                                          // alte Karte mit rotem X
      wand();
      r(2, 2, 12, 9, OUT); r(3, 3, 10, 7, '#e8d8a8'); r(3, 3, 10, 1, '#f4ead0');
      r(4, 5, 3, 1, '#a08860'); r(6, 6, 2, 1, '#a08860'); r(8, 7, 1, 1, '#a08860');
      r(9, 6, 1, 1, '#e0304a'); r(11, 6, 1, 1, '#e0304a'); r(10, 7, 1, 1, '#e0304a'); r(9, 8, 1, 1, '#e0304a'); r(11, 8, 1, 1, '#e0304a');
      r(4, 8, 2, 1, '#6aa8d8');
      break;
    }
    case 'drachenei': {                                            // Drachenei im Nest, noch warm
      boden(); schatten(3, 14, 10);
      r(2, 11, 12, 4, OUT); r(3, 12, 10, 2, '#a87a40'); r(4, 11, 2, 1, '#c8984c'); r(10, 11, 2, 1, '#c8984c');
      r(4, 2, 8, 10, OUT); r(5, 3, 6, 8, '#d86a30'); r(5, 3, 2, 3, '#f0a060');
      r(8, 5, 2, 1, '#8a3a20'); r(6, 8, 2, 1, '#8a3a20'); r(9, 9, 1, 1, '#8a3a20');
      if (nacht) leuchten(8, 7, 7, '255,140,60', 0.14 + 0.05 * Math.sin(time * 3));
      break;
    }
    case 'eiskristall': {                                          // Eiskristall auf einem Sockel, der nie schmilzt
      boden(); schatten(4, 14, 8);
      r(4, 12, 8, 3, OUT); r(5, 12, 6, 2, '#8a8a98');
      r(6, 1, 4, 11, OUT); r(7, 2, 2, 9, '#a8e8ff'); r(7, 2, 1, 6, '#ffffff');
      r(3, 5, 3, 7, OUT); r(4, 6, 1, 5, '#7ac8f0'); r(10, 4, 3, 8, OUT); r(11, 5, 1, 6, '#7ac8f0');
      if (Math.floor(time * 3) % 4 === 0) r(9, 1, 1, 1, '#ffffff');
      leuchten(8, 7, 7, '170,230,255', nacht ? 0.2 : 0.08);
      break;
    }
    case 'kristallkugel': {                                        // Wahrsagekugel mit wirbelndem Nebel
      boden(); schatten(4, 14, 8);
      r(4, 11, 8, 4, OUT); r(5, 12, 6, 2, HOLZ[2]);
      r(3, 2, 10, 10, OUT); r(4, 3, 8, 8, '#6a3a98');
      const w = Math.floor(time * 3) % 4;
      r(5 + w, 5, 3, 2, '#c890f0'); r(9 - w, 8, 2, 1, '#e0b8ff'); r(5, 4, 2, 1, 'rgba(255,255,255,0.6)');
      if (nacht) leuchten(8, 7, 8, '200,140,255', 0.2);
      break;
    }
    case 'edellampe': {                                            // Lampe mit Rubin und Saphir im Schirm
      boden(); schatten(4, 14, 8);
      r(5, 13, 6, 2, OUT); r(7, 7, 2, 6, HOLZ[2]);
      r(3, 1, 10, 7, OUT); r(4, 2, 4, 5, nacht ? '#ff7080' : '#c83040'); r(8, 2, 4, 5, nacht ? '#80a8ff' : '#3466e0');
      r(4, 2, 8, 1, 'rgba(255,255,255,0.35)');
      if (nacht) { leuchten(5, 5, 8, '255,100,120', 0.16); leuchten(11, 5, 8, '110,150,255', 0.16); }
      break;
    }
    case 'sternenkrone': {                                         // Krone mit Sternsplitter auf einem Samtkissen
      boden(); schatten(2, 14, 12);
      r(2, 10, 12, 5, OUT); r(3, 11, 10, 3, '#a02848'); r(3, 11, 10, 1, '#d04a6a');
      r(3, 4, 10, 7, OUT); r(4, 6, 8, 4, '#f0c030'); r(4, 6, 8, 1, '#fff0a0');
      r(4, 4, 2, 2, '#f0c030'); r(7, 3, 2, 3, '#f0c030'); r(10, 4, 2, 2, '#f0c030');
      r(7, 7, 2, 2, '#d8d0ff'); r(5, 8, 1, 1, '#e0304a'); r(10, 8, 1, 1, '#3466e0');
      if (Math.floor(time * 3) % 3 === 0) r(8, 2, 1, 1, '#ffffff');
      break;
    }
    default:
  }
}
