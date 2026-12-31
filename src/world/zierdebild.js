// Bilder für die Zierde der Welt (data/maps/zierde.js): Prunkbrunnen (3x3 Felder) und edle Einzelstücke je Volk.
// 16x16 Kunstpixel pro Feld, eigener Entwurf. draw.js ruft zeichneZierde() auf; k bringt die Zeichen-Helfer mit
// (r = Rechteck in Kunstpixeln, ground = Boden darunter, nb = Name eines Nachbarfeldes).

export const ZIERDE_BILDER = new Set([
  'prunkbrunnen', 'elbenlampe', 'mondblumen', 'elbenstatue', 'kohlebecken', 'zwergenstatue', 'erzlore',
  'blumenkuebel', 'parkbank', 'knochenpfahl',
]);

// Steinfarben des Brunnens je Volk: [hell, mittel, dunkel, Wasser, Wasser hell, Zierband]
const BRUNNEN_STEIN = {
  mensch: ['#e4d8bc', '#c0ae8a', '#8a7658', '#3a7bd5', '#8ac4ff', '#d8a840'],
  elben: ['#f4f6fa', '#cdd3de', '#949cae', '#28a8b4', '#8cf0e6', '#b8dcf0'],
  zwerge: ['#9a9aa4', '#74747e', '#4c4c56', '#3466b0', '#88b4f0', '#e0b040'],
  ork: ['#8a7a68', '#6a5a4a', '#46382c', '#4a6a5a', '#8aa898', '#b84a30'],
};

/** Malt eine waagerechte Ellipse aus Pixelreihen (Mitte cx, cy; Halbachsen rx, ry). */
function ellipse(R, cx, cy, rx, ry, farbe) {
  for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
    const t = (y - cy) / ry;
    const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (hw > 0) R(cx - hw, y, hw * 2, 1, farbe);
  }
}

/** Malt eine Zierde. */
export function zeichneZierde(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, pick } = k;
  const nacht = fx.phase === 'nacht' || fx.phase === 'abend';
  const schatten = (x, y, w) => r(x, y, w, 2, 'rgba(0,0,0,0.22)');
  const leuchten = (x, y, radius, farbe = '255,220,120', staerke = 0.22) => {
    ctx.fillStyle = `rgba(${farbe},${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const funkeln = (x, y, phase = 0) => { if (Math.sin(time * 4 + phase + tx * 1.7 + ty) > 0.7) r(x, y, 1, 1, '#ffffff'); };

  switch (name) {
    case 'prunkbrunnen': {                                            // 3x3: großes Becken, Säule mit zwei Schalen, Wasserspiel
      const gleich = (dx, dy) => nb(dx, dy) === 'prunkbrunnen';
      const lx = gleich(-1, 0) ? (gleich(-2, 0) ? 2 : 1) : 0;
      const ly = gleich(0, -1) ? (gleich(0, -2) ? 2 : 1) : 0;
      k.tile([[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([dx, dy]) => nb(dx, dy) === 'pflaster') ? 'pflaster' : 'steinweg');   // gepflasterter Platz unter dem Brunnen (auf dem Burgmarkt dasselbe Pflaster)
      ctx.save();
      const oben = ly === 0 ? 6 : 0;                                  // oberste Reihe: Fontäne darf über das Feld hinaus spritzen
      ctx.beginPath(); ctx.rect(ox, oy - oben * u, 16 * u, (16 + oben) * u); ctx.clip();
      const R = (x, y, w, hh, f) => {                                 // nur malen, was in diesem Feld liegt (spart ~90 % auf dem iPhone)
        const ax = x - lx * 16, ay = y - ly * 16;
        if (ax >= 16 || ay >= 16 || ax + w <= 0 || ay + hh <= -oben) return;
        r(ax, ay, w, hh, f);
      };
      const [hell, mittel, dunkel, wasser, wasserHell, band] = BRUNNEN_STEIN[fx.volk] ?? BRUNNEN_STEIN.mensch;
      const elben = fx.volk === 'elben';
      // Schatten, Seitenwand, Rand, Wasser
      ellipse(R, 24, 37, 23, 9, 'rgba(0,0,0,0.22)');
      ellipse(R, 24, 34, 23, 11, OUT);
      ellipse(R, 24, 34, 22, 10, dunkel);
      for (let x = 4; x < 45; x += 5) R(x, 36 + Math.round(Math.sin(x) * 0.5), 1, 5, mittel);   // Steinfugen vorn
      ellipse(R, 24, 30, 23, 11, OUT);
      ellipse(R, 24, 30, 22, 10, mittel);
      ellipse(R, 24, 29.5, 22, 9.5, hell);
      ellipse(R, 24, 30.5, 18, 7, OUT);
      ellipse(R, 24, 31, 17, 6.5, wasser);
      // Wellenringe, die von der Mitte nach außen laufen
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.45 + i / 3) % 1;
        const rx = 5 + p * 11, ry = 2 + p * 4;
        for (let a = 0; a < 18; a++) {
          const w = a / 18 * Math.PI * 2;
          if (Math.sin(w) < -0.2 && p > 0.6) continue;                 // hinten verdeckt die Säule
          R(Math.round(24 + Math.cos(w) * rx), Math.round(31 + Math.sin(w) * ry), 1, 1, p < 0.7 ? wasserHell : 'rgba(255,255,255,0.35)');
        }
      }
      if (elben || nacht) ellipse(R, 24, 31, 16, 6, elben ? 'rgba(140,240,230,0.25)' : 'rgba(120,180,255,0.12)');   // Wasser leuchtet
      // Zierband vorn am Rand (Gold, Silber oder Bronze)
      for (let x = 6; x <= 42; x += 4) R(x, 39 - Math.round(Math.abs(x - 24) / 6), 2, 1, band);
      // Säule mit Schalen
      R(21, 12, 6, 20, OUT); R(22, 12, 4, 20, mittel); R(22, 12, 1, 20, hell);
      R(19, 28, 10, 4, OUT); R(20, 28, 8, 3, mittel); R(20, 28, 8, 1, hell);          // Fuß
      ellipse(R, 24, 18, 10, 3.5, OUT); ellipse(R, 24, 17.5, 9, 2.6, hell); ellipse(R, 24, 17.5, 7, 1.6, wasser);   // untere Schale
      R(15, 19, 18, 1, dunkel);
      ellipse(R, 24, 9, 6, 2.5, OUT); ellipse(R, 24, 8.5, 5, 1.8, hell); ellipse(R, 24, 8.5, 3, 1, wasser);         // obere Schale
      R(23, 3, 2, 5, OUT); R(23, 3, 1, 4, hell);
      if (elben) { R(22, 0, 4, 3, OUT); R(23, 1, 2, 1, '#e8ffff'); leuchten(24 - lx * 16, 1 - ly * 16, 5, '160,240,255', nacht ? 0.35 : 0.15); }   // Mondstein
      else { R(22, 1, 4, 2, OUT); R(23, 1, 2, 1, band); }
      // Wasser läuft über die Schalenränder
      for (const [sx, sy, bis] of [[15, 19, 30], [33, 19, 30], [19, 10, 17], [29, 10, 17]]) {
        for (let i = 0; i < 3; i++) {
          const p = (time * 1.6 + i / 3 + sx * 0.1) % 1;
          R(sx + (sx < 24 ? -1 : 0), Math.round(sy + p * (bis - sy)), 1, 2, wasserHell);
        }
        R(sx - 1, bis, 2, 1, 'rgba(255,255,255,0.6)');
      }
      // Fontäne oben
      for (let i = 0; i < 8; i++) {
        const p = (time * 1.2 + i / 8) % 1;
        const seite = i % 2 ? 1 : -1;
        R(Math.round(24 + seite * p * 5), Math.round(1 - Math.sin(p * Math.PI) * 4 + p * 7), 1, 1, '#d8f0ff');
      }
      if (elben) for (let i = 0; i < 5; i++) {                       // Lichtfunken steigen aus dem Wasser
        const p = (time * 0.3 + i / 5) % 1;
        R(Math.round(10 + i * 7 + Math.sin(time + i) * 2), Math.round(30 - p * 26), 1, 1, `rgba(200,255,250,${(1 - p).toFixed(2)})`);
      }
      ctx.restore();
      break;
    }

    case 'elbenlampe': {                                              // Silberne Laterne der Elben: Ranke mit Mondsteinkugel
      k.ground();
      schatten(4, 14, 8);
      if (nacht) leuchten(10, -1, 13, '170,225,255', 0.16);
      leuchten(10, -1, 5, '200,240,255', nacht ? 0.45 : 0.18);
      r(5, 12, 6, 4, OUT); r(6, 12, 4, 3, '#e8ecf4'); r(6, 12, 4, 1, '#ffffff');      // Sockel aus Marmor
      r(7, -2, 2, 14, OUT); r(7, -2, 1, 14, '#d8e4f0'); r(8, -2, 1, 14, '#9aa8bc');   // schlanker Silberpfahl
      r(6, 4, 1, 3, '#b8c8dc'); r(9, 7, 1, 2, '#b8c8dc'); r(5, 5, 1, 1, '#5ab878'); r(10, 8, 1, 1, '#5ab878');   // Ranke mit Blättchen
      r(8, -4, 4, 1, OUT); r(9, -5, 3, 1, '#c8d8ec'); r(11, -4, 1, 2, '#9aa8bc');      // gebogener Arm
      r(9, -2, 4, 4, OUT); r(10, -1, 2, 2, nacht ? '#ffffff' : '#dff4ff');              // Kugel
      r(10, -2, 1, 1, '#ffffff');
      for (let i = 0; i < 2; i++) {                                   // zwei Lichtfunken kreisen um die Kugel
        const w = time * 2 + i * Math.PI + tx;
        r(Math.round(10.5 + Math.cos(w) * 4), Math.round(0 + Math.sin(w) * 2.5), 1, 1, 'rgba(220,250,255,0.9)');
      }
      break;
    }

    case 'mondblumen': {                                              // leuchtende Mondblumen (man kann darüber laufen)
      k.ground();
      const plaetze = [[3, 9], [8, 5], [12, 10], [6, 12], [11, 3]].slice(0, 3 + pick(3, 4));
      for (const [i, [x, y]] of plaetze.entries()) {
        const wiegen = Math.round(Math.sin(time * 1.5 + i + tx) * 0.6);
        r(x, y + 1, 1, 3, '#2e6a3a'); r(x - 1, y + 3, 1, 1, '#3e8a4a'); r(x + 1, y + 2, 1, 1, '#3e8a4a');
        if (nacht) leuchten(x + 0.5 + wiegen, y, 3, '150,220,255', 0.3);
        r(x - 1 + wiegen, y, 3, 1, '#dff4ff'); r(x + wiegen, y - 1, 1, 3, '#dff4ff');
        r(x + wiegen, y, 1, 1, nacht ? '#ffffff' : '#8fd8ff');
      }
      break;
    }

    case 'elbenstatue': {                                             // Marmorstatue: Elbin mit Stab und Kristall
      k.ground();
      schatten(2, 14, 12);
      r(2, 11, 12, 5, OUT); r(3, 11, 10, 4, '#d8dce6'); r(3, 11, 10, 1, '#f4f6fa'); r(3, 13, 10, 1, '#b8dcf0');   // Sockel mit Silberband
      r(5, 0, 6, 11, OUT); r(6, 0, 4, 11, '#eef0f6'); r(6, 0, 1, 11, '#ffffff'); r(9, 2, 1, 9, '#c8ccd8');       // Gewand
      r(5, 9, 6, 2, '#dfe2ea'); r(7, 3, 2, 1, '#c8ccd8');
      r(6, -4, 4, 4, OUT); r(7, -3, 2, 3, '#f4f6fa'); r(6, -3, 1, 5, '#e0e4ec'); r(9, -3, 1, 5, '#e0e4ec');        // Kopf, langes Haar
      r(9, -4, 1, 1, '#c8ccd8');                                      // spitzes Ohr
      r(11, -5, 1, 16, OUT); r(11, -4, 1, 14, '#c8b890');               // Stab
      r(10, -7, 3, 3, OUT); r(11, -6, 1, 1, '#9af0ff');                 // Kristall
      leuchten(11.5, -5.5, 3, '150,240,255', nacht ? 0.4 : 0.15);
      funkeln(12, -7);
      break;
    }

    case 'kohlebecken': {                                             // Feuerschale der Zwerge auf Steinsockel
      k.ground();
      schatten(3, 14, 10);
      leuchten(8, 3, nacht ? 12 : 7, '255,160,70', nacht ? 0.22 : 0.1);
      r(5, 9, 6, 7, OUT); r(6, 9, 4, 6, '#7a7a84'); r(6, 9, 1, 6, '#9a9aa4'); r(4, 13, 8, 3, OUT); r(5, 13, 6, 2, '#6a6a74');   // Sockel
      r(2, 5, 12, 5, OUT); r(3, 5, 10, 3, '#3a3a44'); r(3, 5, 10, 1, '#6a6a78'); r(4, 8, 8, 1, '#2a2a32');   // eiserne Schale
      r(3, 6, 1, 1, '#e0b040'); r(12, 6, 1, 1, '#e0b040');            // Goldnieten
      r(4, 4, 8, 2, '#c04020'); r(5, 4, 2, 1, '#ff7a30'); r(9, 4, 2, 1, '#ff9a40');   // Glut
      for (let i = 0; i < 4; i++) {                                    // Flammen züngeln
        const f = Math.floor(time * 8 + i * 1.7 + tx) % 3;
        const hh = 3 + ((i * 5 + f) % 3);
        const x = 4 + i * 2;
        r(x, 4 - hh, 2, hh, '#e04a20'); r(x, 4 - hh + 1, 1, hh - 1, '#ff9a30'); if (f !== 1) r(x, 4 - hh + 2, 1, 1, '#ffd860');
      }
      for (let i = 0; i < 3; i++) {                                    // Funken steigen
        const p = (time * 0.8 + i / 3 + tx * 0.13) % 1;
        r(Math.round(6 + i * 2 + Math.sin(p * 6 + i) * 2), Math.round(-1 - p * 9), 1, 1, `rgba(255,${200 - p * 120 | 0},80,${(1 - p).toFixed(2)})`);
      }
      break;
    }

    case 'zwergenstatue': {                                           // Steinerner Zwergenkönig mit Hammer
      k.ground();
      schatten(1, 14, 14);
      r(1, 11, 14, 5, OUT); r(2, 11, 12, 4, '#7a7a84'); r(2, 11, 12, 1, '#9a9aa4');
      r(6, 13, 4, 1, '#e0b040'); r(7, 12, 2, 1, '#e0b040');            // goldene Rune
      r(3, 2, 10, 9, OUT); r(4, 3, 8, 8, '#8a8a94'); r(4, 3, 1, 8, '#a4a4ae');        // breiter Körper
      r(5, 4, 6, 7, '#b4b4bc'); r(6, 9, 4, 2, '#a0a0aa'); r(7, 10, 2, 1, '#8a8a94');  // langer Bart
      r(4, -3, 8, 6, OUT); r(5, -2, 6, 4, '#a4a4ae'); r(6, 0, 1, 1, OUT); r(9, 0, 1, 1, OUT);   // Kopf mit Augen
      r(4, -4, 8, 2, OUT); r(5, -4, 6, 1, '#c8a040'); r(3, -3, 1, 2, '#c8a040'); r(12, -3, 1, 2, '#c8a040');   // Krone
      r(12, -2, 2, 10, OUT); r(12, -1, 1, 9, '#6a4a2a');               // Hammerstiel
      r(11, -5, 4, 4, OUT); r(12, -4, 2, 2, '#9a9aa4');                // Hammerkopf
      funkeln(5, -4, 1);
      break;
    }

    case 'erzlore': {                                                 // Grubenwagen voller Erz auf Schienen
      k.ground();
      for (let x = 0; x < 16; x += 4) r(x + 1, 13, 2, 3, '#6a4a2a');  // Schwellen
      r(0, 13, 16, 1, '#5a5a64'); r(0, 15, 16, 1, '#5a5a64');
      r(2, 5, 12, 8, OUT); r(3, 6, 10, 6, '#5a5a66'); r(3, 6, 10, 1, '#7a7a88'); r(3, 9, 10, 1, '#4a4a54');
      for (const x of [4, 11]) { r(x, 7, 1, 1, '#9a9aa8'); r(x, 10, 1, 1, '#9a9aa8'); }
      r(3, 12, 3, 3, OUT); r(10, 12, 3, 3, OUT); r(4, 13, 1, 1, '#9a9aa8'); r(11, 13, 1, 1, '#9a9aa8');   // Räder
      r(3, 3, 10, 3, '#6a6a70'); r(4, 2, 3, 2, '#7a7a80'); r(9, 2, 3, 2, '#6a6a72');   // Erzbrocken
      r(5, 3, 1, 1, '#e0b040'); r(10, 2, 1, 1, '#8ac4ff'); r(7, 4, 1, 1, '#e04a5a');
      funkeln(5, 2, 2); funkeln(10, 1, 3);
      break;
    }

    case 'blumenkuebel': {                                            // halbes Fass voller Blumen
      k.ground();
      schatten(2, 14, 12);
      r(2, 8, 12, 8, OUT); r(3, 9, 10, 6, '#a06a38'); r(3, 9, 10, 1, '#c08a50');
      for (const x of [5, 8, 11]) r(x, 9, 1, 6, '#7a4a22');
      r(2, 11, 12, 1, '#5a5a68'); r(2, 14, 12, 1, '#5a5a68');
      r(2, 5, 12, 4, '#3e8a3a'); r(3, 4, 4, 2, '#4ea84a'); r(9, 4, 4, 2, '#4ea84a'); r(1, 7, 2, 2, '#3e8a3a'); r(13, 7, 2, 3, '#3e8a3a');   // Blätter
      const FARBEN = [['#e04a5a', '#ff8a9a'], ['#f0d040', '#fff0a0'], ['#e86ab0', '#ffb0e0'], ['#8a6ae0', '#c0b0ff'], ['#f08a30', '#ffc080']];
      const a = FARBEN[pick(5, 3)], b = FARBEN[pick(5, 7)];
      for (const [x, y, f] of [[3, 4, a], [7, 2, b], [11, 4, a], [5, 6, b], [10, 6, a], [13, 8, b], [1, 6, a]]) {
        r(x, y, 2, 2, f[0]); r(x, y, 1, 1, f[1]);
      }
      break;
    }

    case 'parkbank': {                                                // Holzbank mit eisernen Beinen
      k.ground();
      schatten(1, 14, 14);
      r(1, 3, 14, 4, OUT); r(2, 3, 12, 1, '#c08a50'); r(2, 5, 12, 1, '#a06a38');      // Lehne
      r(0, 8, 16, 3, OUT); r(1, 8, 14, 2, '#c08a50'); r(1, 8, 14, 1, '#e0aa68');      // Sitz
      for (const x of [1, 13]) { r(x, 2, 2, 12, '#2a2a34'); r(x, 13, 3, 1, '#2a2a34'); }   // Gusseisen
      r(0, 7, 3, 1, '#2a2a34'); r(13, 7, 3, 1, '#2a2a34');
      if (pick(3, 5) === 0) { r(9, 6, 3, 2, '#e04a5a'); r(10, 5, 1, 1, '#3e8a3a'); }   // jemand hat eine Rose liegen lassen
      break;
    }

    case 'knochenpfahl': {                                            // Kriegspfahl der Orks mit Schädel und Lumpenbanner
      k.ground();
      schatten(4, 14, 8);
      r(7, -2, 3, 18, OUT); r(8, -2, 1, 18, '#6a4a2a');
      r(3, 2, 11, 2, OUT); r(4, 2, 9, 1, '#7a5a3a');                   // Querholz
      r(4, 4, 4, 7, OUT); r(5, 4, 2, 6, '#8a2a20'); r(5, 7, 2, 1, '#2a1a14'); r(5, 10, 1, 2, '#8a2a20');   // Lumpenbanner
      r(10, 4, 1, 5, '#3a2a1a'); r(9, 9, 3, 2, '#e8e0c8');             // Knochen an der Schnur
      r(5, -6, 7, 5, OUT); r(6, -5, 5, 3, '#e8e0c8'); r(7, -4, 1, 1, OUT); r(9, -4, 1, 1, OUT); r(7, -2, 3, 1, '#c8c0a8');   // Schädel
      r(4, -8, 2, 3, '#e8e0c8'); r(11, -8, 2, 3, '#e8e0c8'); r(3, -9, 1, 2, '#d8d0b8'); r(13, -9, 1, 2, '#d8d0b8');   // Hörner
      if (nacht) { r(7, -4, 1, 1, '#ff4a20'); r(9, -4, 1, 1, '#ff4a20'); leuchten(8.5, -3.5, 3, '255,80,40', 0.2); }   // glühende Augen
      r(12, 6, 1, 3, '#c84a2a'); r(13, 7, 1, 2, '#e0a040');            // Federn
      break;
    }
  }
}
