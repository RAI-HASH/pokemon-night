// Bilder für die Dorf-Deko (Wege, Pflanzen, Möbel, Lichter, Wasser, Mauern). 16x16 Pixel pro Feld, GBA-Optik.
// draw.js ruft zeichneDeko() auf; k bringt die Zeichen-Helfer mit (r = Rechteck in Pixeln, ground = Boden darunter ...).
// Farbe wählt man im Dorf mit „Umfärben“ (fx.stil gibt sie pro Feld zurück).

export const DEKO_BILDER = new Set([
  'steinweg', 'ziegelweg', 'holzsteg', 'kiesweg', 'sandboden', 'trittsteine',
  'hecke', 'dekoBusch', 'sonnenblumen', 'kuerbisDeko', 'blumentopf', 'rosenbogen',
  'picknickdecke', 'gartentisch', 'schaukel', 'lagerfeuer', 'briefkasten', 'strohballen', 'fass', 'vogelhaus',
  'lichterkette', 'steinlaterne', 'fackel', 'statue', 'herzhecke', 'fahne', 'sonnenuhr', 'schneemann',
  'springbrunnen', 'vogelbad', 'felsen', 'steinmauer', 'seerose', 'bruecke', 'gartentor',
  'muehleBau', 'glashausBau', 'auftragstafel', 'landSchild', 'holzstamm', 'baumstumpf', 'muschel', 'muschelLeer', 'kristall', 'kristallLeer',
  'goldstatue', 'herzbrunnen', 'sternlaterne', 'regenbogen', 'kristallbaum', 'palme',
  'projektplatz', 'herzbank', 'maibaum', 'freundschaftsbaum', 'tierkorb',
  'ritterstatue', 'edelbrunnen', 'rubinlaterne', 'zauberturm', 'runenstein',
]);
const REGENBOGEN = ['#e0394a', '#f08a30', '#f0c030', '#3fae4a', '#4a7ad8', '#a45ac8'];

/** Farben zum Umfärben (Fahne, Decke, Blumentopf). [hell, mittel, dunkel] */
export const TOENE = {
  rot: ['#ff8a8a', '#e0394a', '#a02030'], blau: ['#a8c8ff', '#4a7ad8', '#2a4a98'], gruen: ['#a8e890', '#3fae4a', '#25703a'],
  gelb: ['#fff0a0', '#f0c030', '#b08820'], lila: ['#e0b0ff', '#a45ac8', '#6a3088'], rosa: ['#ffd0e8', '#e070a8', '#a84078'],
};
const BUNT = ['#ff6a6a', '#ffd84a', '#6ae06a', '#6ab0ff', '#e080ff'];

/** Malt die Deko. Gibt false zurück, wenn der Name keine Deko ist. */
export function zeichneDeko(name, k) {
  const { r, ctx, ox, oy, u, tx, ty, time, fx, nb, OUT, pick } = k;
  const nacht = fx.nachtWert !== undefined ? fx.nachtWert >= 0.35 : fx.phase === 'nacht' || fx.phase === 'abend';   // erst an, wenn es wirklich dunkel wird
  const stil = fx.stil?.(tx, ty);
  const schatten = (x, y, w) => r(x, y, w, 2, 'rgba(0,0,0,0.22)');
  const leuchten = (x, y, radius, farbe = '255,220,120', staerke = 0.22) => {
    ctx.fillStyle = `rgba(${farbe},${staerke})`;
    ctx.beginPath(); ctx.arc(ox + x * u, oy + y * u, radius * u, 0, Math.PI * 2); ctx.fill();
  };
  const gleich = (dx, dy, ...namen) => namen.includes(nb(dx, dy));

  switch (name) {
    // ---------- Wege & Böden ----------
    case 'steinweg': {
      r(0, 0, 16, 16, '#8a8a98');
      const versatz = ty % 2 ? 4 : 0;
      for (const [x, y, w, h] of [[1 - versatz, 1, 7, 6], [9 - versatz, 1, 7, 6], [17 - versatz, 1, 7, 6], [1, 9, 6, 6], [8, 9, 7, 6]]) {
        const x0 = Math.max(0, x), w0 = Math.min(16, x + w) - x0;
        if (w0 <= 0) continue;
        r(x0, y, w0, h, '#c4c4d0'); r(x0, y, w0, 1, '#dcdce6'); r(x0, y + h - 1, w0, 1, '#a8a8b6');
      }
      break;
    }
    case 'ziegelweg': {
      r(0, 0, 16, 16, '#8a4a32');
      for (let y = 0; y < 16; y += 4) {
        const v = (y / 4 + ty) % 2 ? 4 : 0;
        for (let x = -v; x < 16; x += 8) {
          const x0 = Math.max(0, x), w0 = Math.min(16, x + 7) - x0;
          if (w0 > 0) { r(x0, y, w0, 3, '#c8643c'); r(x0, y, w0, 1, '#e08458'); }
        }
      }
      break;
    }
    case 'holzsteg': {
      r(0, 0, 16, 16, '#6e4422');
      for (let y = 0; y < 16; y += 4) { r(0, y, 16, 3, '#a06a38'); r(0, y, 16, 1, '#c08a50'); r((y * 3 + tx * 5) % 13 + 1, y + 1, 1, 1, '#4a2c14'); }
      break;
    }
    case 'kiesweg': {
      r(0, 0, 16, 16, '#c8c0b0');
      for (let i = 0; i < 9; i++) r((pick(15, i * 3) + i * 5) % 15, (pick(15, i * 2 + 1) + i * 7) % 15, 2, 1, ['#a8a090', '#e4dccc', '#8a8478'][i % 3]);
      break;
    }
    case 'sandboden':
      k.tile('sand');
      break;
    case 'trittsteine': {
      k.ground();
      for (const [x, y, w] of [[2, 2, 6], [9, 7, 6], [3, 11, 5]]) {
        r(x, y + 1, w, 3, OUT); r(x + 1, y, w - 2, 5, OUT);
        r(x + 1, y + 1, w - 2, 3, '#b8b8c4'); r(x + 1, y + 1, w - 2, 1, '#d8d8e2');
      }
      break;
    }

    // ---------- Pflanzen ----------
    case 'hecke': {
      k.ground();
      const l = gleich(-1, 0, 'hecke'), re = gleich(1, 0, 'hecke'), o = gleich(0, -1, 'hecke'), un = gleich(0, 1, 'hecke');
      const x0 = l ? 0 : 1, x1 = re ? 16 : 15, y0 = o ? 0 : 2, y1 = un ? 16 : 14;
      if (!un) schatten(x0 + 1, 14, x1 - x0 - 2);
      r(x0, y0, x1 - x0, y1 - y0, OUT);
      r(x0 + (l ? 0 : 1), y0 + (o ? 0 : 1), x1 - x0 - (l ? 0 : 1) - (re ? 0 : 1), y1 - y0 - (o ? 0 : 1) - (un ? 0 : 1), '#3f9a40');
      if (!o) r(x0 + 1, y0 + 1, x1 - x0 - 2, 2, '#62c050');
      for (let i = 0; i < 6; i++) r(2 + ((i * 5 + tx * 3) % 11), 4 + ((i * 3 + ty * 7) % 8), 2, 1, i % 2 ? '#2a7030' : '#7ad860');
      break;
    }
    case 'dekoBusch': {
      k.ground();
      schatten(3, 13, 10);
      r(2, 5, 12, 9, OUT); r(3, 4, 10, 1, OUT);
      r(3, 5, 10, 8, '#3f9a40'); r(4, 5, 6, 2, '#62c050'); r(4, 4, 8, 1, '#3f9a40');
      r(10, 9, 2, 2, '#2a7030'); r(5, 10, 2, 1, '#2a7030'); r(6, 7, 1, 1, '#8ae870');
      break;
    }
    case 'sonnenblumen': {
      k.ground();
      schatten(3, 14, 10);
      for (const [x, hoch, ph] of [[3, 6, 0], [8, 2, 1.3], [12, 5, 2.4]]) {
        const w = Math.round(Math.sin(time * 1.6 + ph + tx) * 0.6);
        r(x, hoch + 3, 1, 14 - hoch - 3, '#3a8a30');
        r(x + 1, hoch + 7, 2, 1, '#5ab848');
        r(x - 2 + w, hoch - 1, 5, 5, '#f0c030'); r(x - 1 + w, hoch - 2, 3, 7, '#f0c030'); r(x - 3 + w, hoch, 7, 3, '#f0c030');
        r(x - 1 + w, hoch, 3, 3, '#7a4a1a'); r(x + w, hoch, 1, 1, '#a06a30');
      }
      break;
    }
    case 'kuerbisDeko': {
      k.ground();
      schatten(2, 13, 12);
      r(2, 6, 12, 8, OUT); r(3, 5, 10, 1, OUT);
      r(3, 6, 10, 7, '#f08a20'); r(4, 5, 8, 1, '#f08a20');
      r(5, 6, 1, 7, '#c8601a'); r(10, 6, 1, 7, '#c8601a'); r(4, 6, 1, 2, '#ffb060');
      r(7, 2, 2, 4, '#3a7a2a'); r(9, 3, 2, 1, '#5ab848');
      const glut = nacht ? '#ffe060' : '#6a2a08';
      r(5, 8, 2, 2, glut); r(9, 8, 2, 2, glut); r(6, 11, 4, 1, glut); r(7, 12, 2, 1, glut);
      if (nacht) leuchten(8, 9, 8, '255,170,60', 0.2 + 0.05 * Math.sin(time * 7));
      break;
    }
    case 'blumentopf': {
      k.ground();
      const [hell, mittel] = TOENE[stil] ?? TOENE.rot;
      schatten(4, 14, 8);
      r(4, 9, 8, 6, OUT); r(5, 9, 6, 5, '#c86a3a'); r(4, 9, 8, 2, OUT); r(5, 9, 6, 1, '#e08a54');
      r(6, 4, 1, 5, '#3a8a30'); r(9, 5, 1, 4, '#3a8a30'); r(7, 6, 2, 1, '#5ab848');
      for (const [x, y] of [[5, 2], [9, 3], [7, 4]]) { r(x, y, 3, 3, mittel); r(x + 1, y + 1, 1, 1, '#fff2a0'); r(x, y, 1, 1, hell); }
      break;
    }
    case 'rosenbogen': {
      k.ground();
      for (const x of [1, 13]) { r(x, 3, 2, 13, '#7a5028'); r(x - 1, 2, 4, 14, 'rgba(40,110,40,0.9)'); }
      r(1, 0, 14, 4, OUT); r(2, 1, 12, 2, '#3f9a40');
      for (const [x, y] of [[2, 1], [6, 0], [10, 1], [13, 1], [0, 6], [14, 8], [1, 11], [13, 12], [4, 2], [12, 4]]) { r(x, y, 2, 2, '#e0394a'); r(x, y, 1, 1, '#ff9aa8'); }
      break;
    }

    // ---------- Möbel & Spaß ----------
    case 'picknickdecke': {
      k.ground();
      const [hell, mittel] = TOENE[stil] ?? TOENE.rot;
      r(1, 3, 14, 11, OUT);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) r(2 + x * 2 + (x > 2 ? 0 : 0), 4 + y * 2, 2, 2, (x + y) % 2 ? '#fff6e8' : mittel);
      r(2, 4, 12, 1, hell);
      r(9, 5, 5, 4, OUT); r(10, 6, 3, 2, '#c8904a'); r(10, 4, 3, 1, OUT);
      break;
    }
    case 'gartentisch': {
      k.ground();
      schatten(3, 14, 10);
      r(7, 8, 2, 6, OUT); r(5, 13, 6, 1, OUT);
      r(1, 5, 14, 4, OUT); r(2, 5, 12, 3, '#f4f0e8'); r(2, 7, 12, 1, '#d8d0c0');
      r(3, 2, 5, 4, OUT); r(4, 3, 3, 2, '#f6d870'); r(4, 2, 3, 1, '#ff8ac0'); r(5, 1, 1, 1, '#e0394a');
      r(10, 3, 3, 3, OUT); r(10, 3, 2, 2, '#ffffff'); r(13, 4, 1, 1, OUT);
      if (Math.sin(time * 2) > 0) r(11, 1, 1, 1, 'rgba(255,255,255,0.7)');
      break;
    }
    case 'schaukel': {
      k.ground();
      schatten(1, 14, 14);
      r(1, 1, 2, 14, OUT); r(13, 1, 2, 14, OUT); r(1, 1, 1, 13, '#a06a38'); r(14, 1, 1, 13, '#a06a38');
      r(1, 0, 14, 2, OUT); r(2, 0, 12, 1, '#c08a50');
      const s = Math.sin(time * 2.2 + tx) * 2;
      const sx = Math.round(5 + s), sy = Math.round(10 - Math.abs(s) * 0.4);
      r(sx, 2, 1, sy - 2, '#e8d8b0'); r(sx + 5, 2, 1, sy - 2, '#e8d8b0');
      r(sx - 1, sy, 8, 2, OUT); r(sx, sy, 6, 1, '#d09a58');
      break;
    }
    case 'lagerfeuer': {
      k.ground();
      leuchten(8, 9, nacht ? 12 : 7, '255,170,60', nacht ? 0.28 + 0.06 * Math.sin(time * 9) : 0.12);
      for (const [x, y] of [[2, 11], [5, 13], [9, 13], [12, 11], [4, 9], [11, 9]]) { r(x, y, 3, 2, OUT); r(x, y, 2, 1, '#a8a8b8'); }
      r(4, 11, 8, 2, '#6a4020'); r(5, 10, 6, 1, '#8a5a2e');
      const f = Math.floor(time * 8) % 3;
      r(6, 5 + f % 2, 4, 6 - f % 2, '#f06a20'); r(5, 8, 6, 3, '#f06a20');
      r(7, 4 - (f === 2 ? 1 : 0), 2, 7, '#ffb030'); r(6, 8, 4, 2, '#ffd860');
      r(7 + (f - 1), 2 + f, 1, 1, '#ffd860');
      break;
    }
    case 'briefkasten': {
      k.ground();
      schatten(5, 14, 6);
      r(7, 8, 2, 7, OUT); r(7, 8, 1, 6, '#7a5028');
      r(3, 3, 10, 6, OUT); r(4, 4, 8, 4, '#4a7ad8'); r(4, 4, 8, 1, '#8ab0f0'); r(5, 6, 4, 1, OUT);
      r(12, 2, 1, 5, OUT); r(13, 2, 2, 2, '#e0394a');
      break;
    }
    case 'strohballen': {
      k.ground();
      schatten(1, 14, 14);
      r(1, 4, 14, 11, OUT); r(2, 3, 12, 1, OUT);
      r(2, 4, 12, 10, '#e8c050'); r(2, 4, 12, 2, '#f6dc80');
      r(4, 7, 8, 1, '#c8a030'); r(4, 10, 8, 1, '#c8a030'); r(3, 13, 10, 1, '#b08820');
      r(12, 2, 1, 2, '#f6dc80'); r(3, 3, 1, 1, '#f6dc80');
      break;
    }
    case 'fass': {
      k.ground();
      schatten(3, 14, 10);
      r(3, 2, 10, 13, OUT); r(2, 4, 12, 9, OUT);
      r(4, 3, 8, 11, '#a06a38'); r(3, 5, 10, 7, '#a06a38'); r(5, 3, 2, 11, '#c08a50');
      r(2, 5, 12, 1, '#5a5a68'); r(2, 11, 12, 1, '#5a5a68'); r(4, 2, 8, 1, '#7a4a22');
      break;
    }
    case 'vogelhaus': {
      k.ground();
      schatten(5, 14, 6);
      r(7, 9, 2, 6, OUT); r(7, 9, 1, 6, '#7a5028');
      r(3, 4, 10, 6, OUT); r(4, 5, 8, 4, '#d8a868'); r(7, 6, 2, 2, '#3a2010');
      r(2, 2, 12, 3, OUT); r(3, 2, 10, 2, '#c0503a'); r(5, 1, 6, 1, OUT);
      if ((time + tx * 3) % 7 < 2.5) { r(7, 6, 2, 2, '#4a7ad8'); r(7, 6, 1, 1, '#ffffff'); r(9, 7, 1, 1, '#f0a030'); }
      break;
    }

    // ---------- Licht & Schmuck ----------
    case 'lichterkette': {
      k.ground();
      const l = gleich(-1, 0, 'lichterkette'), re = gleich(1, 0, 'lichterkette');
      r(7, 2, 2, 13, OUT); r(7, 2, 1, 12, '#8a5a2e');
      schatten(6, 14, 4);
      const kette = [];
      if (l) for (let x = 0; x < 8; x++) kette.push([x, 3 + Math.round(Math.sin((x / 8) * Math.PI) * 2)]);
      if (re) for (let x = 8; x < 16; x++) kette.push([x, 3 + Math.round(Math.sin(((x - 8) / 8) * Math.PI) * 2)]);
      if (!l && !re) for (let x = 3; x < 13; x++) kette.push([x, 4 + Math.round(Math.abs(x - 8) * -0.3 + 1)]);
      for (const [x, y] of kette) r(x, y, 1, 1, '#3a3a48');
      if (nacht) leuchten(8, 6, 11, stil === 'bunt' ? '255,220,200' : '255,225,150', 0.14);   // warmer Schein über der ganzen Kette
      kette.forEach(([x, y], i) => {                                  // Birnen: tagsüber aus (milchiges Glas), nachts hell
        if (i % 3) return;
        const farbe = stil === 'bunt' ? BUNT[(i / 3 + tx) % BUNT.length] : '#fff4c0';
        if (!nacht) { r(x - 0.5, y + 1, 2, 2, '#b8b098'); r(x - 0.5, y + 1, 1, 1, '#d8d0b8'); return; }
        const flackern = 0.42 + 0.1 * Math.sin(time * 3 + i + tx);
        leuchten(x + 0.5, y + 2, 5, stil === 'bunt' ? '255,230,200' : '255,232,160', flackern);
        r(x - 0.5, y + 1, 2, 2, farbe); r(x, y + 1, 1, 1, '#ffffff');
      });
      break;
    }
    case 'steinlaterne': {
      k.ground();
      schatten(3, 14, 10);
      r(4, 12, 8, 3, OUT); r(5, 12, 6, 2, '#a8a8b8');
      r(6, 8, 4, 4, OUT); r(7, 8, 2, 4, '#c4c4d0');
      r(4, 4, 8, 5, OUT); r(5, 5, 6, 3, nacht ? '#ffe490' : '#5a5a68'); r(7, 5, 2, 3, '#a8a8b8');
      r(2, 2, 12, 2, OUT); r(3, 2, 10, 1, '#c4c4d0'); r(6, 0, 4, 2, OUT); r(7, 0, 2, 1, '#c4c4d0');
      if (nacht) leuchten(8, 6, 9);
      break;
    }
    case 'fackel': {
      k.ground();
      schatten(6, 14, 4);
      r(7, 6, 2, 9, OUT); r(7, 6, 1, 8, '#8a5a2e'); r(6, 6, 4, 2, '#5a5a68');
      const f = Math.floor(time * 9 + tx) % 3;
      r(6, 2 + (f % 2), 4, 4 - (f % 2), '#f06a20'); r(7, 1 + (f === 2 ? 1 : 0), 2, 4, '#ffd860');
      if (nacht) leuchten(8, 3, 9, '255,180,80', 0.25 + 0.06 * Math.sin(time * 11));
      break;
    }
    case 'statue': {
      k.ground();
      schatten(2, 14, 12);
      r(2, 11, 12, 4, OUT); r(3, 11, 10, 3, '#a8a8b8'); r(3, 11, 10, 1, '#d0d0dc');
      r(6, 4, 4, 7, OUT); r(7, 4, 2, 7, '#c4c4d0');
      r(6, 1, 4, 4, OUT); r(7, 2, 2, 2, '#d8d8e2');
      r(10, 0, 1, 7, OUT); r(11, 0, 1, 6, '#e4e4ee'); r(9, 6, 3, 1, OUT);
      r(4, 5, 2, 4, OUT); r(5, 5, 1, 3, '#a8a8b8');
      break;
    }
    case 'herzhecke': {
      k.ground();
      schatten(4, 14, 8);
      r(7, 11, 2, 4, '#7a5028');
      const herz = ['..OOO..OOO..', '.OmmmO.OmmmO', 'OmhhmmOmmmmmO', 'OmhmmmmmmmmdO', 'OmmmmmmmmmmdO', '.OmmmmmmmmdO.', '..OmmmmmmdO..', '...OmmmmdO...', '....OmmdO....', '.....OOO.....'];
      herz.forEach((zeile, y) => [...zeile].forEach((c, x) => {
        if (c === '.') return;
        r(x + 1.5, y + 1, 1, 1, c === 'O' ? OUT : c === 'h' ? '#7ad860' : c === 'd' ? '#2a7030' : '#3f9a40');
      }));
      for (const [x, y] of [[4, 4], [10, 3], [7, 7], [11, 6]]) r(x, y, 1, 1, '#ff8ac0');
      break;
    }
    case 'fahne': {
      k.ground();
      const [hell, mittel, dunkel] = TOENE[stil] ?? TOENE.rot;
      schatten(3, 14, 4);
      r(3, 0, 2, 15, OUT); r(3, 0, 1, 14, '#d8d8e2'); r(2, 0, 4, 1, '#f0c030');
      for (let x = 0; x < 9; x++) {
        const w = Math.round(Math.sin(time * 4 - x * 0.7 + tx) * 1.1);
        r(5 + x, 1 + w, 1, 6, x === 8 ? dunkel : mittel);
        r(5 + x, 1 + w, 1, 1, hell);
      }
      break;
    }
    case 'sonnenuhr': {
      k.ground();
      schatten(2, 14, 12);
      r(5, 9, 6, 6, OUT); r(6, 9, 4, 5, '#a8a8b8');
      r(1, 5, 14, 5, OUT); r(2, 5, 12, 4, '#d8d8e2'); r(2, 8, 12, 1, '#b8b8c4');
      for (const x of [3, 6, 10, 12]) r(x, 6, 1, 1, '#5a5a68');
      r(8, 2, 1, 5, OUT); r(7, 3, 1, 1, OUT);
      const stunde = new Date().getHours() + new Date().getMinutes() / 60;
      const sx = Math.round(8 + Math.max(-5, Math.min(5, (stunde - 12) * 0.8)));
      r(Math.min(8, sx), 7, Math.abs(sx - 8) + 1, 1, 'rgba(40,40,60,0.45)');
      break;
    }
    case 'schneemann': {
      k.ground();
      schatten(3, 14, 10);
      r(3, 8, 10, 7, OUT); r(4, 9, 8, 5, '#f4f8ff'); r(4, 9, 3, 2, '#ffffff'); r(9, 12, 3, 2, '#d8e4f4');
      r(5, 3, 6, 6, OUT); r(6, 4, 4, 4, '#f4f8ff');
      r(6, 5, 1, 1, OUT); r(9, 5, 1, 1, OUT); r(8, 6, 3, 1, '#f08a30');
      r(5, 8, 7, 1, '#e0394a'); r(10, 9, 2, 2, '#e0394a');
      r(5, 2, 6, 1, OUT); r(6, 0, 4, 2, OUT);
      r(7, 10, 1, 1, OUT); r(7, 12, 1, 1, OUT);
      break;
    }

    // ---------- Wasser & Stein ----------
    case 'springbrunnen': {
      k.ground();
      schatten(1, 14, 14);
      r(0, 7, 16, 8, OUT); r(1, 8, 14, 6, '#a8a8b8'); r(1, 8, 14, 1, '#d0d0dc');
      r(2, 9, 12, 3, '#3a7bd5'); r(3, 9, 4, 1, '#8ac4ff');
      r(7, 3, 2, 7, OUT); r(7, 3, 1, 6, '#c4c4d0');
      r(5, 3, 6, 2, OUT); r(6, 3, 4, 1, '#3a7bd5');
      const t = time * 3;
      for (let i = 0; i < 6; i++) {
        const p = (t + i / 6) % 1;
        const seite = i % 2 ? 1 : -1;
        const x = 8 + seite * p * 5, y = 2 - Math.sin(p * Math.PI) * 2 + p * 7;
        r(x, y, 1, 1, '#c4e4fa');
      }
      r(7, 0, 2, 2, '#c4e4fa');
      if (Math.sin(time * 5 + tx) > 0.6) r(4 + pick(8, 3), 10, 1, 1, '#ffffff');
      break;
    }
    case 'vogelbad': {
      k.ground();
      schatten(4, 14, 8);
      r(6, 8, 4, 7, OUT); r(7, 8, 2, 6, '#c4c4d0'); r(5, 13, 6, 2, OUT);
      r(2, 5, 12, 4, OUT); r(3, 5, 10, 2, '#3a7bd5'); r(4, 5, 3, 1, '#8ac4ff'); r(3, 7, 10, 1, '#a8a8b8');
      if ((time + tx * 5) % 9 < 3) { r(10, 2, 3, 3, OUT); r(10, 3, 2, 2, '#e0794a'); r(13, 3, 1, 1, '#f0c030'); r(11, 2, 1, 1, '#ffffff'); }
      break;
    }
    case 'felsen': {
      k.ground();
      schatten(1, 14, 14);
      r(2, 4, 12, 11, OUT); r(1, 7, 14, 7, OUT); r(4, 3, 7, 1, OUT);
      r(3, 5, 10, 9, '#9a9aa8'); r(2, 8, 12, 5, '#9a9aa8');
      r(4, 4, 6, 3, '#c4c4d0'); r(3, 7, 3, 2, '#b8b8c4'); r(10, 10, 3, 3, '#7a7a88'); r(4, 12, 8, 1, '#7a7a88');
      r(9, 4, 3, 2, '#5ab848'); r(10, 3, 1, 1, '#7ad860');
      break;
    }
    case 'steinmauer': {
      k.ground();
      const l = gleich(-1, 0, 'steinmauer'), re = gleich(1, 0, 'steinmauer');
      const x0 = l ? 0 : 1, x1 = re ? 16 : 15;
      schatten(x0, 14, x1 - x0);
      r(x0, 3, x1 - x0, 11, OUT);
      for (let y = 0; y < 3; y++) {
        const v = (y + tx) % 2 ? 3 : 0;
        for (let x = -v; x < 16; x += 6) {
          const a = Math.max(x0 + (l ? 0 : 1), x), b = Math.min(x1 - (re ? 0 : 1), x + 5);
          if (b > a) { r(a, 4 + y * 3, b - a, 2, '#b8b8c4'); r(a, 4 + y * 3, b - a, 1, '#d4d4de'); }
        }
      }
      r(x0, 3, x1 - x0, 1, '#8a8a98');
      break;
    }
    case 'seerose': {
      k.tile('water');
      r(3, 5, 10, 7, '#25703a'); r(2, 7, 12, 3, '#25703a');
      r(4, 6, 8, 5, '#3fae4a'); r(3, 8, 10, 1, '#3fae4a'); r(8, 6, 1, 3, '#25703a');
      r(6, 4, 4, 3, '#ffd0e8'); r(7, 3, 2, 1, '#ff8ac0'); r(7, 5, 2, 1, '#f0c030');
      break;
    }
    case 'bruecke': {
      k.tile('water');
      const senkrecht = gleich(0, -1, 'bruecke') || gleich(0, 1, 'bruecke') || !gleich(0, -1, 'water', 'seerose') || !gleich(0, 1, 'water', 'seerose');
      const quer = gleich(-1, 0, 'bruecke') || gleich(1, 0, 'bruecke') || (!gleich(-1, 0, 'water', 'seerose') && !gleich(1, 0, 'water', 'seerose'));
      if (quer && !(gleich(0, -1, 'bruecke') || gleich(0, 1, 'bruecke'))) {
        r(0, 2, 16, 12, '#6e4422');
        for (let x = 0; x < 16; x += 4) { r(x, 3, 3, 10, '#a06a38'); r(x, 3, 1, 10, '#c08a50'); }
        r(0, 1, 16, 2, OUT); r(0, 13, 16, 2, OUT); r(0, 1, 16, 1, '#8a5a2e');
      } else if (senkrecht) {
        r(2, 0, 12, 16, '#6e4422');
        for (let y = 0; y < 16; y += 4) { r(3, y, 10, 3, '#a06a38'); r(3, y, 10, 1, '#c08a50'); }
        r(1, 0, 2, 16, OUT); r(13, 0, 2, 16, OUT); r(1, 0, 1, 16, '#8a5a2e');
      }
      break;
    }
    case 'gartentor': {
      k.ground();
      const stein = fx.stil?.(tx - 1, ty) === 'stein' || fx.stil?.(tx + 1, ty) === 'stein';
      const pfosten = stein ? '#a8a8b8' : '#c89058';
      for (const x of [0, 13]) { r(x, 2, 3, 13, OUT); r(x + 1, 3, 1, 11, pfosten); }
      r(3, 5, 10, 2, OUT); r(3, 11, 10, 2, OUT);
      r(3, 5, 10, 1, '#e8d8b0'); r(3, 11, 10, 1, '#e8d8b0');
      for (const x of [4, 7, 10]) { r(x, 4, 2, 10, OUT); r(x, 4, 1, 9, '#f4ead0'); }
      r(1, 0, 14, 2, OUT); r(2, 0, 12, 1, pfosten);
      break;
    }
    // ---------- Dorf wächst: Bauplätze unter den großen Bildern, Tafeln, Rohstoffe ----------
    case 'muehleBau': case 'glashausBau':                          // Windmühle und Gewächshaus malt dorfleben.js darüber
      k.ground();
      break;
    case 'auftragstafel': {
      k.ground();
      schatten(1, 14, 14);
      r(2, 9, 2, 7, OUT); r(12, 9, 2, 7, OUT); r(2, 9, 1, 6, '#8a5a2e'); r(12, 9, 1, 6, '#8a5a2e');
      r(0, 1, 16, 10, OUT); r(1, 2, 14, 8, '#b07a40'); r(1, 2, 14, 1, '#d09a58');
      for (const [x, y, rot] of [[2, 3, 0], [6, 4, 1], [10, 3, 0]]) {
        r(x, y, 4, 5, rot ? '#fff2c8' : '#f4f0e8'); r(x + 1, y + 1, 2, 1, '#8a8aa0'); r(x + 1, y + 3, 2, 1, '#8a8aa0'); r(x + 1, y, 2, 1, '#e0394a');
      }
      if (Math.sin(time * 3) > 0.3) r(13, 0, 2, 2, '#ffe14a');              // Lämpchen: hier gibt es Aufträge
      break;
    }
    case 'landSchild': {
      k.ground();
      r(7, 9, 2, 7, OUT); r(7, 9, 1, 6, '#8a5a2e');
      r(2, 3, 12, 8, OUT); r(3, 4, 10, 6, '#e8c890'); r(3, 4, 10, 1, '#fff0c8');
      r(6, 5, 4, 4, '#e0b030'); r(7, 6, 2, 2, '#fff2a0');                    // Münze: zu kaufen
      break;
    }
    case 'holzstamm': {
      k.ground();
      schatten(1, 13, 14);
      for (const [x, y] of [[1, 9], [8, 9], [4, 4]]) {
        r(x, y, 7, 5, OUT); r(x + 1, y + 1, 5, 3, '#9a6232'); r(x + 1, y + 1, 5, 1, '#b87c40');
        r(x + 5, y, 2, 5, OUT); r(x + 5, y + 1, 1, 3, '#e8c890');
      }
      break;
    }
    case 'baumstumpf': {
      k.ground();
      r(5, 9, 6, 5, OUT); r(6, 10, 4, 3, '#9a6232'); r(6, 9, 4, 1, '#e8c890'); r(7, 10, 2, 1, '#c8a070');
      r(10, 12, 2, 1, '#5ab848');
      break;
    }
    case 'muschel': case 'muschelLeer': {
      k.tile('sand');
      if (name === 'muschelLeer') break;
      const glanz = Math.sin(time * 3 + tx) > 0.7;
      r(4, 8, 8, 5, OUT); r(5, 7, 6, 1, OUT);
      r(5, 8, 6, 4, '#ffd0e0'); r(6, 7, 4, 1, '#ffd0e0');
      for (const x of [6, 8, 10]) r(x, 8, 1, 4, '#e8a0b8');
      r(7, 12, 2, 1, '#e8a0b8');
      if (glanz) { r(5, 8, 1, 1, '#ffffff'); r(12, 5, 1, 3, '#ffffff'); r(11, 6, 3, 1, '#ffffff'); }
      break;
    }
    case 'kristall': case 'kristallLeer': {
      k.ground();
      schatten(2, 14, 12);
      r(2, 8, 12, 7, OUT); r(3, 9, 10, 5, '#9a9aa8'); r(3, 9, 10, 1, '#c4c4d0');
      if (name === 'kristallLeer') { r(5, 10, 2, 1, '#7a7a88'); break; }
      for (const [x, h, f] of [[4, 7, '#b080ff'], [7, 10, '#80d8ff'], [10, 6, '#ff90d0']]) {
        r(x - 1, 9 - h, 4, h + 1, OUT); r(x, 10 - h, 2, h, f); r(x, 10 - h, 1, h, '#ffffff');
      }
      if (Math.sin(time * 4 + ty) > 0.6) { r(8, 0, 1, 3, '#ffffff'); r(7, 1, 3, 1, '#ffffff'); }
      break;
    }

    // ---------- Besonderes (Belohnungen der Auftragstafel) ----------
    case 'goldstatue': {
      k.ground();
      schatten(2, 14, 12);
      r(2, 11, 12, 4, OUT); r(3, 11, 10, 3, '#a8a8b8'); r(3, 11, 10, 1, '#d0d0dc');
      r(5, 3, 6, 8, OUT); r(6, 4, 4, 7, '#e0b030'); r(6, 4, 1, 7, '#fff0a0');
      r(5, 0, 6, 4, OUT); r(6, 1, 4, 2, '#f0c840');
      r(5, -1, 1, 2, '#f0c840'); r(7, -2, 2, 2, '#f0c840'); r(10, -1, 1, 2, '#f0c840');   // Krone
      r(11, 2, 1, 7, OUT); r(12, 1, 1, 7, '#fff0a0');
      if (Math.sin(time * 2.5 + tx) > 0.5) { r(9, 5, 1, 3, '#ffffff'); r(8, 6, 3, 1, '#ffffff'); }
      break;
    }
    case 'herzbrunnen': {
      k.ground();
      schatten(1, 14, 14);
      r(0, 8, 16, 7, OUT); r(1, 9, 14, 5, '#e8c0d0'); r(1, 9, 14, 1, '#ffe0ec');
      r(2, 10, 12, 3, '#ff8ac0'); r(3, 10, 4, 1, '#ffc0dc');
      r(4, 1, 3, 2, OUT); r(9, 1, 3, 2, OUT); r(3, 2, 10, 3, OUT); r(4, 5, 8, 2, OUT); r(6, 7, 4, 2, OUT);
      r(4, 2, 3, 3, '#e0507a'); r(9, 2, 3, 3, '#e0507a'); r(5, 4, 6, 2, '#e0507a'); r(7, 6, 2, 2, '#e0507a'); r(5, 2, 1, 1, '#ffb0c8');
      const p = (time * 2) % 1;
      r(2 + p * 3, 6 + p * 4, 1, 1, '#ffc0dc'); r(13 - p * 3, 6 + p * 4, 1, 1, '#ffc0dc');
      break;
    }
    case 'sternlaterne': {
      k.ground();
      schatten(5, 14, 6);
      r(7, 6, 2, 9, OUT); r(7, 6, 1, 8, '#5a5a68');
      const f = REGENBOGEN[Math.floor(time * 2 + tx) % REGENBOGEN.length];
      r(6, 0, 4, 1, OUT); r(4, 1, 8, 1, OUT); r(3, 2, 10, 3, OUT); r(5, 5, 2, 2, OUT); r(9, 5, 2, 2, OUT);
      r(7, 1, 2, 1, f); r(4, 2, 8, 3, f); r(5, 5, 1, 1, f); r(10, 5, 1, 1, f); r(7, 2, 2, 2, '#ffffff');
      if (nacht) leuchten(8, 3, 10, '255,255,255', 0.2);
      break;
    }
    case 'regenbogen': {
      k.ground();
      REGENBOGEN.forEach((f, i) => {
        r(i, 3 + i, 1, 13 - i, f); r(15 - i, 3 + i, 1, 13 - i, f);
        r(i + 1, 2 + i - 1, 14 - i * 2, 1, f);
      });
      break;
    }
    case 'kristallbaum': {
      k.ground();
      schatten(3, 14, 10);
      r(7, 9, 2, 6, OUT); r(7, 9, 1, 6, '#a8a8c8');
      const farben = ['#b080ff', '#80d8ff', '#ff90d0', '#a0f0c0'];
      for (const [x, y, i] of [[3, 3, 0], [8, 1, 1], [10, 5, 2], [5, 7, 3], [6, 3, 2], [11, 2, 3]]) {
        r(x - 1, y - 1, 4, 4, OUT); r(x, y, 2, 2, farben[i]); r(x, y, 1, 1, '#ffffff');
      }
      if (Math.sin(time * 3 + tx) > 0.4) { r(13, 0, 1, 3, '#ffffff'); r(12, 1, 3, 1, '#ffffff'); }
      if (nacht) leuchten(8, 5, 8, '200,160,255', 0.18);
      break;
    }
    case 'palme': {
      k.ground();
      schatten(4, 14, 8);
      for (let y = 4; y < 15; y++) r(7 + Math.round(Math.sin(y * 0.35) * 1.2), y, 2, 1, y % 2 ? '#9a6232' : '#7a4a22');
      const w = Math.round(Math.sin(time * 1.5 + tx) * 0.8);
      for (const [dx, dy, l] of [[-1, 0, 7], [1, 0, 7], [-1, -1, 5], [1, -1, 5]]) {
        for (let i = 0; i < l; i++) r(8 + dx * i + w, 3 + dy * (i > 2 ? 1 : 0) + Math.floor(i * i / 12), 2, 2, i % 2 ? '#3fae4a' : '#2a8a38');
      }
      r(6 + w, 3, 4, 3, '#2a8a38'); r(7, 5, 2, 2, '#7a4a22');
      break;
    }
    case 'runenstein': {                                          // Klassen-Stein: Runen leuchten in der Farbe der Klasse
      k.ground();
      schatten(2, 14, 12);
      r(3, 2, 10, 13, OUT); r(4, 1, 8, 1, OUT);
      r(4, 2, 8, 12, '#6a6f7e'); r(5, 1, 6, 1, '#6a6f7e');
      r(4, 2, 2, 12, '#8a90a0'); r(10, 3, 2, 11, '#4e5260');            // Licht links, Schatten rechts
      r(4, 13, 8, 1, '#4e5260');
      r(2, 13, 12, 2, OUT); r(3, 13, 10, 1, '#5e8a4a');                 // Moos am Fuß
      const magier = fx.klasse?.() === 'magier';
      const glut = 0.55 + 0.45 * Math.sin(time * 2.4);
      const rune = magier ? `rgba(200,140,255,${glut})` : `rgba(120,210,255,${glut})`;
      r(7, 4, 2, 1, rune); r(6, 5, 1, 2, rune); r(9, 5, 1, 2, rune); r(7, 7, 2, 1, rune);   // Rune oben (Kreis)
      r(7, 9, 2, 1, rune); r(7, 10, 1, 2, rune); r(6, 12, 4, 1, rune);                     // Rune unten (Schwert / Stab)
      if (Math.sin(time * 2.4) > 0.6) { r(7, 0, 1, 1, '#ffffff'); r(12, 6, 1, 1, rune); }
      break;
    }
    case 'tierkorb': {                                            // Weidenkorb mit Kissen und Knochen
      k.ground();
      schatten(1, 14, 14);
      r(1, 7, 14, 8, OUT); r(2, 8, 12, 6, '#c89858');
      for (let x = 2; x < 14; x += 2) r(x, 9, 1, 5, '#a87838');
      r(2, 8, 12, 1, '#e8b878');
      r(3, 6, 10, 3, OUT); r(4, 6, 8, 2, '#e07a90'); r(4, 6, 8, 1, '#f4a8b8');   // Kissen
      r(11, 13, 4, 2, OUT); r(12, 13, 2, 1, '#f4f0e8'); r(11, 13, 1, 1, '#f4f0e8'); r(14, 14, 1, 1, '#f4f0e8');   // Knochen
      break;
    }
    // ---------- Zusammen spielen ----------
    case 'projektplatz': {                                        // Baustelle für das gemeinsame Projekt
      k.ground();
      schatten(1, 14, 14);
      r(2, 10, 12, 4, OUT); r(3, 10, 10, 3, '#c89858'); r(3, 10, 10, 1, '#e8b878');   // Bretterstapel
      r(4, 12, 8, 1, '#9a6232');
      r(7, 4, 2, 7, OUT); r(7, 4, 1, 6, '#8a5a2e');
      r(1, 0, 14, 7, OUT); r(2, 1, 12, 5, '#f4e8c8'); r(2, 1, 12, 1, '#fff8e0');
      r(5, 2, 2, 1, '#e0507a'); r(9, 2, 2, 1, '#e0507a'); r(4, 3, 8, 1, '#e0507a'); r(5, 4, 6, 1, '#e0507a'); r(7, 5, 2, 1, '#e0507a');
      if (Math.sin(time * 3) > 0.4) r(6, 3, 1, 1, '#ffc0dc');
      break;
    }
    case 'herzbank': {                                            // Bank für zwei mit Herz in der Lehne
      k.ground();
      r(1, 12, 14, 2, 'rgba(0,0,0,0.22)');
      r(1, 3, 14, 5, OUT); r(2, 4, 12, 3, '#f0a0c0'); r(2, 4, 12, 1, '#ffd0e0');
      r(6, 3, 2, 1, OUT); r(9, 3, 2, 1, OUT);
      r(6, 4, 2, 1, '#e0507a'); r(9, 4, 2, 1, '#e0507a'); r(6, 5, 5, 1, '#e0507a'); r(7, 6, 3, 1, '#e0507a');
      r(1, 8, 14, 3, OUT); r(2, 8, 12, 2, '#d07898');
      r(2, 10, 2, 3, OUT); r(12, 10, 2, 3, OUT);
      break;
    }
    case 'maibaum': {                                             // Festbaum: Stange mit Kranz und flatternden Bändern
      k.ground();
      schatten(4, 14, 8);
      r(7, 1, 2, 14, OUT); r(7, 1, 1, 13, '#e8d8b0');
      r(4, 1, 8, 3, OUT); r(5, 1, 6, 2, '#3fae4a'); r(6, 1, 1, 1, '#e0394a'); r(9, 2, 1, 1, '#f0c030');
      const farben = ['#e0394a', '#f0c030', '#4a7ad8', '#a45ac8', '#3fae4a'];
      farben.forEach((f, i) => {
        const seite = i % 2 ? 1 : -1;
        for (let j = 0; j < 6; j++) {
          const w = Math.round(Math.sin(time * 4 + i + j * 0.6) * 0.8);
          r(8 + seite * (1 + j) + (seite < 0 ? -1 : 0), 3 + j + i * 0.4 + w, 1, 1, f);
        }
      });
      if (nacht) leuchten(8, 3, 9, '255,200,140', 0.15);
      break;
    }
    case 'freundschaftsbaum': {                                   // Baum mit Herzen statt Blättern
      k.ground();
      schatten(3, 14, 10);
      r(6, 9, 4, 6, OUT); r(7, 9, 2, 6, '#8a5a2e'); r(7, 9, 1, 6, '#a87448');
      r(1, 1, 14, 9, OUT); r(2, 0, 12, 1, OUT);
      r(2, 1, 12, 8, '#f090b8'); r(3, 0, 10, 1, '#f090b8'); r(3, 1, 6, 2, '#ffc0dc');
      for (const [x, y] of [[3, 3], [8, 2], [11, 5], [5, 6], [9, 7]]) { r(x, y, 1, 1, '#e0507a'); r(x + 2, y, 1, 1, '#e0507a'); r(x, y + 1, 3, 1, '#e0507a'); r(x + 1, y + 2, 1, 1, '#e0507a'); }
      const fall = (time * 0.6 + tx * 0.37) % 1;
      r(3 + Math.sin(time * 2 + ty) * 2 + fall * 2, 9 + fall * 6, 2, 1, '#ff8ac0');
      if (nacht) leuchten(8, 5, 9, '255,150,200', 0.16);
      break;
    }
    // ---------- Schätze aus der Abenteuer-Welt (data/dorf/schaetze.js) ----------
    case 'ritterstatue': {                                          // Knochenritter aus Stein, Hörnerhelm und Großschwert
      k.ground();
      schatten(2, 14, 12);
      r(2, 12, 12, 3, OUT); r(3, 12, 10, 2, '#9a9aa8'); r(3, 12, 10, 1, '#c4c4d0');
      r(5, 5, 6, 7, OUT); r(6, 6, 4, 5, '#b8b8c6'); r(6, 6, 4, 1, '#d8d8e2');
      r(5, 1, 6, 5, OUT); r(6, 2, 4, 3, '#c4c4d0'); r(7, 3, 1, 1, OUT); r(9, 3, 1, 1, OUT);
      r(3, 0, 2, 3, OUT); r(11, 0, 2, 3, OUT); r(4, 1, 1, 1, '#e8e4d8'); r(11, 1, 1, 1, '#e8e4d8');
      r(12, 2, 2, 10, OUT); r(12, 3, 1, 8, '#e4e4ee'); r(11, 9, 4, 1, OUT);
      if (nacht) { r(7, 3, 1, 1, '#ff5050'); r(9, 3, 1, 1, '#ff5050'); }
      break;
    }
    case 'edelbrunnen': {                                           // Brunnen, in dem bunte Edelsteine funkeln
      k.ground();
      schatten(1, 14, 14);
      r(1, 7, 14, 8, OUT); r(2, 8, 12, 6, '#a8a8b8'); r(2, 8, 12, 1, '#d0d0dc');
      r(3, 9, 10, 3, '#3a78c8'); r(3, 9, 10, 1, '#6aa8e8');
      for (const [x, c] of [[4, '#e0304a'], [7, '#28a858'], [10, '#9a48d0']]) { r(x, 10, 2, 1, c); if (Math.floor(time * 3 + x) % 3 === 0) r(x + 1, 9, 1, 1, '#ffffff'); }
      r(7, 2, 2, 6, OUT); r(7, 3, 1, 5, '#c4c4d0');
      r(5, 1, 6, 2, OUT); r(6, 1, 4, 1, '#f0b020');
      const t = Math.floor(time * 6) % 3;
      r(6 - t, 3 + t, 1, 1, '#a8d8ff'); r(9 + t, 3 + t, 1, 1, '#a8d8ff');
      if (nacht) leuchten(8, 10, 8, '160,200,255', 0.16);
      break;
    }
    case 'rubinlaterne': {                                          // Eisenlaterne mit Rubin, leuchtet rot
      k.ground();
      schatten(5, 14, 6);
      r(7, 6, 2, 9, OUT); r(7, 6, 1, 8, '#5a5a68'); r(5, 14, 6, 1, OUT);
      r(4, 1, 8, 6, OUT); r(5, 2, 6, 4, nacht ? '#ff6070' : '#c83040'); r(6, 3, 2, 2, nacht ? '#ffc0c8' : '#ff8090');
      r(4, 0, 8, 1, OUT); r(7, 0, 2, 1, '#5a5a68');
      if (nacht) leuchten(8, 4, 10, '255,90,110', 0.24 + 0.04 * Math.sin(time * 4));
      break;
    }
    case 'zauberturm': {                                            // kleiner Steinturm mit schwebender Zauberkugel
      k.ground();
      schatten(3, 14, 10);
      r(4, 6, 8, 9, OUT); r(5, 7, 6, 7, '#8a7aa8'); r(5, 7, 6, 1, '#a898c4');
      r(7, 10, 2, 4, OUT); r(7, 11, 2, 3, '#3a2a4a');
      r(3, 5, 10, 2, OUT); r(4, 5, 8, 1, '#6a5a88');
      const hop = Math.round(Math.sin(time * 3) * 1);
      r(6, 0 + hop, 4, 4, OUT); r(7, 1 + hop, 2, 2, '#c878ff'); r(7, 1 + hop, 1, 1, '#f0d8ff');
      if (Math.floor(time * 4) % 4 === 0) r(11, 1, 1, 1, '#ffffff');
      if (nacht) leuchten(8, 2, 9, '200,120,255', 0.22);
      break;
    }
    default:
      return false;
  }
  return true;
}
