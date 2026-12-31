// Wildnis: lange Routen mit eigener Höhle am Ende, gebaut aus einer kurzen Beschreibung (data/maps/wildnis.js).
//
// Vorbild ist der Aufbau der Smaragd-Routen (siehe docs/smaragd-analyse.md, Abschnitt "Routen im Detail"):
//   - lang und schmal (hier 28 breit, 48 bis 64 lang), ein gewundener Weg, zwei Felder breit
//   - der Rand ist kein Lineal: Wald und Fels springen mal weiter vor, mal zurück
//   - die Strecke ist in Abschnitte geteilt, jeder hat ein eigenes Thema: Grasfeld, Waldstück, Teich, Lichtung, Felsen
//   - Felsvorsprünge (Einbahn-Abkürzungen nach unten), Zäune, Sackgassen mit Fundstücken
//   - Trainer stehen am Wegrand und schauen auf den Weg
//   - am Ende eine Felswand mit Höhleneingang. Die Höhle hat zwei Stockwerke, verbunden durch Leitern.
//
// Alles ist deterministisch (gleiche Beschreibung = gleiche Karte). Nach jedem Bauschritt wird geprüft, dass alle
// begehbaren Felder vom Eingang aus erreichbar bleiben (Felsvorsprünge zählen dabei als Wand).

import { TILE_INFO } from '../../data/maps/tiles.js';
import { hash01 } from '../systems/zeit/zeit.js';

// Gelände je Thema: g Boden, rand Randbewuchs, baum Bäume innen, weg Weg, gras Monster-Feld, wasser, ufer, deko, fels
export const WILD_GELAENDE = {
  wald: { g: '.', rand: '#', baum: '#', weg: ',', gras: 'G', wasser: '~', ufer: '-', deko: 'f', fels: '^', wand: '^' },
  kueste: { g: '.', rand: '#', baum: '#', weg: '-', gras: 'G', wasser: '~', ufer: '-', deko: 'f', fels: '^', wand: '^' },
  fels: { g: '.', rand: '^', baum: '#', weg: ',', gras: 'G', wasser: '~', ufer: '-', deko: 'f', fels: '^', wand: '^' },
  moor: { g: '"', rand: 't', baum: 't', weg: '=', gras: 'm', wasser: '~', ufer: '"', deko: null, fels: '^', wand: '^' },
  asche: { g: '.', rand: '^', baum: 't', weg: ',', gras: 'a', wasser: '~', ufer: '-', deko: 'f', fels: '^', wand: '^' },
  frost: { g: 'i', rand: 't', baum: 't', weg: 'i', gras: 'e', wasser: '~', ufer: 'i', deko: null, fels: '^', wand: '^' },
  stern: { g: '.', rand: '#', baum: '#', weg: 'k', gras: 'G', wasser: '~', ufer: '-', deko: 'f', fels: 'q', wand: '^' },
};

const ITEMS = [
  [0, ['heiltrank', 'heiltrank', 'heiltrank', 'kraftelixier']],
  [20, ['kraftelixier', 'kraftelixier', 'heiltrank', 'heiltrank']],
  [40, ['lebenssaft', 'kraftelixier', 'heiltrank', 'kraftelixier']],
];
const STEINE = ['edel_rubin', 'edel_saphir'];

const begehbar = (c) => { const t = TILE_INFO[c]; return !!t && !t.solid && !t.requires; };
const VIER = [[0, 1], [0, -1], [1, 0], [-1, 0]];

/** Zahl in [0, 1), immer gleich für (Ort, Zweck, n). */
const zufall = (id, tag, n = 0) => hash01(`${id}|${tag}`, n);

/** Alle vom Startfeld aus erreichbaren Felder (Schlüssel "x,y"). */
export function erreichbar(g, sx, sy, darf = begehbar) {
  const h = g.length, w = g[0].length;
  const seen = new Set([`${sx},${sy}`]);
  const q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of VIER) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const k = `${nx},${ny}`;
      if (seen.has(k) || !darf(g[ny][nx])) continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  return seen;
}

/** Zählt die begehbaren Felder. */
const zaehleBegehbar = (g) => g.reduce((n, row) => n + row.filter(begehbar).length, 0);

/**
 * Setzt Felder nur, wenn danach weiterhin alles Begehbare vom Start aus erreichbar ist (sonst wird zurückgenommen).
 * cells = [[x, y, c], ...]. Gibt true zurück, wenn es geklappt hat.
 */
function setzeSicher(g, start, cells) {
  const alt = cells.map(([x, y]) => g[y][x]);
  for (const [x, y, c] of cells) g[y][x] = c;
  const ok = erreichbar(g, start[0], start[1]).size === zaehleBegehbar(g);
  if (!ok) cells.forEach(([x, y], i) => { g[y][x] = alt[i]; });
  return ok;
}

// ---------------------------------------------------------------------------------------------------------------
// Route
// ---------------------------------------------------------------------------------------------------------------

/**
 * Baut die Route. "ein" = Seite der Karte, an der man hereinkommt (n/s/w/e). Die Höhle liegt gegenüber.
 * Gibt { rows, ausgang:[x,y], ankunft:[x,y,dir], hoehle:[x,y], vorHoehle:[x,y], npcs, interact, trainer:[{id,x,y,dir}] } zurück.
 */
export function baueRoute(spec, ein) {
  const gel = { ...WILD_GELAENDE[spec.thema], ...(spec.rand ? { rand: spec.rand } : {}) };   // rand: anderer Randbewuchs (z. B. wie die alte Route)
  const id = spec.id;
  const WC = spec.breite ?? 28;                   // Breite (quer zur Laufrichtung)
  const durch = spec.ende != null;                // Durchgang (Verlängerung einer alten Route) statt Höhle am Ende
  const LC = spec.laenge ?? 56;                   // Länge
  // Bauen in "Normallage": Eingang unten (v = LC-1), Höhle oben. Am Ende wird gedreht.
  const c = Array.from({ length: LC }, () => Array(WC).fill(gel.g));
  const inC = (u, v) => u >= 0 && v >= 0 && u < WC && v < LC;
  const set = (u, v, ch) => { if (inC(u, v)) c[v][u] = ch; };
  const weg = new Set();                          // Wegfelder ("u,v") werden nie überbaut
  const nahWeg = (u, v, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (weg.has(`${u + a},${v + b}`)) return true; return false; };

  // ---- Rand: 2 bis 4 Felder tief, wellig (keine geraden Linien) ----
  const tiefe = (seite, v) => 2 + Math.floor(1.6 * (Math.sin(v * 0.37 + zufall(id, seite) * 6) + 1) * 0.5 + zufall(id, seite + 'r', v) * 1.2);
  for (let v = 0; v < LC; v++) {
    const l = tiefe('l', v), r = tiefe('r', v);
    for (let u = 0; u < WC; u++) if (u < l || u >= WC - r) c[v][u] = gel.rand;
  }
  for (let u = 0; u < WC; u++) { c[LC - 1][u] = gel.rand; }

  // ---- Felswand mit Höhleneingang oben (bei einem Durchgang: nur Rand, Öffnung bei "ende") ----
  if (!durch) {
    for (let v = 0; v < 4; v++) for (let u = 0; u < WC; u++) c[v][u] = v === 0 ? gel.rand : gel.wand;
    for (let u = 0; u < WC; u++) if (zufall(id, 'wand', u) < 0.4) c[4][u] = c[4][u] === gel.g ? gel.wand : c[4][u];   // Wand bröckelt unregelmäßig
  } else for (let u = 0; u < WC; u++) c[0][u] = gel.rand;
  const hoehleU = durch ? spec.ende : 9 + Math.floor(zufall(id, 'hu') * 10);
  const zielV = durch ? 0 : 4;
  // ---- Weg: von unten nach oben, Wegpunkte alle ~10 Felder, zwei Felder breit ----
  const eingangU = 6 + Math.floor(zufall(id, 'eu') * (WC - 13));
  const punkte = [[eingangU, LC - 1]];
  const schritte = Math.max(1, Math.round((LC - 10) / 10));
  for (let k = 1; k <= schritte; k++) {
    const v = Math.round(LC - 1 - (k * (LC - 1 - zielV - 2)) / (schritte + 1));
    punkte.push([6 + Math.floor(zufall(id, 'wp', k) * (WC - 13)), v]);
  }
  punkte.push([hoehleU, zielV]);
  const wegFeld = (u, v) => { for (const du of [0, 1]) { set(u + du, v, gel.weg); weg.add(`${u + du},${v}`); } };
  for (let i = 0; i < punkte.length - 1; i++) {
    const [u0, v0] = punkte[i], [u1, v1] = punkte[i + 1];
    const mitte = Math.round((v0 + v1) / 2);                       // erst hoch bis zur Mitte, dann quer, dann weiter hoch
    for (let v = v0; v >= mitte; v--) wegFeld(u0, v);
    for (let u = Math.min(u0, u1); u <= Math.max(u0, u1); u++) { wegFeld(u, mitte); set(u, mitte - 1, gel.weg); weg.add(`${u},${mitte - 1}`); }
    for (let v = mitte; v >= v1; v--) wegFeld(u1, v);
  }
  c[LC - 1][eingangU + 1] = gel.rand;                              // Eingang ist ein Feld breit
  weg.delete(`${eingangU + 1},${LC - 1}`);
  if (durch) {                                                     // Öffnung ist ein Feld breit
    c[0][hoehleU + 1] = gel.rand;
    weg.delete(`${hoehleU + 1},0`);
  } else {
    set(hoehleU, 3, 'A');
    set(hoehleU + 1, 4, gel.g);
    weg.add(`${hoehleU},3`);
  }

  // ---- Abschnitte ----
  const THEMEN = spec.abschnitte ?? ['gras', 'wald', 'see', 'gras', 'lichtung', 'felsen', 'gras', 'wald'];
  const blob = (cu, cv, ru, rv, fn) => {
    for (let v = cv - rv; v <= cv + rv; v++) for (let u = cu - ru; u <= cu + ru; u++) {
      const d = ((u - cu) / (ru + 0.5)) ** 2 + ((v - cv) / (rv + 0.5)) ** 2;
      const rauh = 0.75 + zufall(id, `b${cu}${cv}`, u * 97 + v) * 0.35;
      if (d <= rauh && inC(u, v) && v > (durch ? 1 : 4) && v < LC - 1) fn(u, v, d);
    }
  };
  const frei = (u, v) => inC(u, v) && c[v][u] === gel.g && !weg.has(`${u},${v}`);
  const verstecke = [];                                            // Kandidaten für Fundstücke (Sackgassen)
  const bandHoehe = 10;
  let band = 0;
  for (let v0 = LC - 3; v0 > (durch ? 4 : 7); v0 -= bandHoehe, band++) {
    const thema = THEMEN[band % THEMEN.length];
    const vMitte = v0 - Math.floor(bandHoehe / 2);
    const z = (n) => zufall(id, `ab${band}`, n);
    if (thema === 'gras') {
      for (let k = 0; k < 3; k++) {
        const cu = 4 + Math.floor(z(k) * (WC - 8)), cv = vMitte - 3 + Math.floor(z(k + 9) * 6);
        blob(cu, cv, 2 + Math.floor(z(k + 3) * 3), 2 + Math.floor(z(k + 5) * 2), (u, v) => { if (frei(u, v)) set(u, v, gel.gras); });
      }
    } else if (thema === 'wald') {
      for (let k = 0; k < 4; k++) {                                // dichter Wald: große, ineinander laufende Baumgruppen
        const cu = 3 + Math.floor(z(k) * (WC - 6)), cv = vMitte - 3 + Math.floor(z(k + 9) * 6);
        blob(cu, cv, 3 + Math.floor(z(k + 3) * 3), 2 + Math.floor(z(k + 4) * 2), (u, v) => { if (frei(u, v) && !nahWeg(u, v, 1)) set(u, v, gel.baum); });
      }
      verstecke.push([vMitte, 'wald']);
    } else if (thema === 'see') {
      const links = z(1) < 0.5;
      const cu = links ? 7 : WC - 8, cv = vMitte;
      blob(cu, cv, 4, 3, (u, v, d) => { if (frei(u, v) && !nahWeg(u, v, 1)) set(u, v, d < 0.55 ? gel.wasser : gel.ufer); });
    } else if (thema === 'lichtung') {
      for (let k = 0; k < 5; k++) { const u = 3 + Math.floor(z(k + 70) * (WC - 6)), v = v0 - Math.floor(z(k + 80) * bandHoehe); if (frei(u, v) && !nahWeg(u, v, 1)) set(u, v, gel.baum); }   // einzelne Bäume
      if (gel.deko) for (let k = 0; k < 14; k++) { const u = 3 + Math.floor(z(k) * (WC - 6)), v = v0 - Math.floor(z(k + 30) * bandHoehe); if (frei(u, v) && !nahWeg(u, v, 0)) set(u, v, gel.deko); }
      blob(4 + Math.floor(z(50) * (WC - 8)), vMitte, 2, 2, (u, v) => { if (frei(u, v)) set(u, v, gel.gras); });
    } else if (thema === 'felsen') {
      for (let k = 0; k < 9; k++) { const u = 3 + Math.floor(z(k) * (WC - 6)), v = v0 - Math.floor(z(k + 20) * bandHoehe); if (frei(u, v) && !nahWeg(u, v, 1)) set(u, v, gel.fels); }
      blob(4 + Math.floor(z(60) * (WC - 8)), vMitte, 3, 2, (u, v) => { if (frei(u, v)) set(u, v, gel.gras); });
      verstecke.push([vMitte, 'felsen']);
    }
  }

  // ---- Drehen in die echte Lage ----
  const W = ein === 'w' || ein === 'e' ? LC : WC;
  const H = ein === 'w' || ein === 'e' ? WC : LC;
  const lage = (u, v) => ({ s: [u, v], n: [u, LC - 1 - v], w: [LC - 1 - v, u], e: [v, u] }[ein]);
  const g = Array.from({ length: H }, () => Array(W).fill(gel.rand));
  for (let v = 0; v < LC; v++) for (let u = 0; u < WC; u++) { const [x, y] = lage(u, v); g[y][x] = c[v][u]; }
  const [ax, ay] = lage(eingangU, LC - 1);
  const [ix, iy] = lage(eingangU, LC - 2);
  const [hx, hy] = lage(hoehleU, durch ? 0 : 3);
  const [vx, vy] = lage(hoehleU, durch ? 0 : 4);
  const DIR_REIN = { s: 'up', n: 'down', w: 'right', e: 'left' }[ein];
  const DIR_RAUS = { s: 'down', n: 'up', w: 'left', e: 'right' }[ein];
  const wegXY = new Set([...weg].map((k) => { const [u, v] = k.split(',').map(Number); return lage(u, v).join(','); }));
  const start = [ix, iy];

  // Unerreichbare Inseln (z. B. Gras hinter Bäumen) mit Rand füllen, damit nichts Unerreichbares herumliegt
  const ok0 = erreichbar(g, ...start);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (begehbar(g[y][x]) && !ok0.has(`${x},${y}`)) g[y][x] = gel.rand;

  // ---- Felsvorsprünge (Einbahn nach unten) und Zäune: in echter Lage, immer waagerecht ----
  const istBoden = (x, y) => y > 0 && y < H - 1 && x > 0 && x < W - 1 && (g[y][x] === gel.g || g[y][x] === gel.gras) && !wegXY.has(`${x},${y}`);
  let kanten = 0;
  for (let k = 0; k < 40 && kanten < (spec.kanten ?? 4); k++) {
    const y = 6 + Math.floor(zufall(id, 'kante', k) * (H - 12));
    const x0 = 2 + Math.floor(zufall(id, 'kx', k) * (W - 10));
    const lang = 4 + Math.floor(zufall(id, 'kl', k) * 6);
    const cells = [];
    for (let x = x0; x < x0 + lang; x++) if (istBoden(x, y) && istBoden(x, y - 1) && istBoden(x, y + 1)) cells.push([x, y, 'j']); else break;
    if (cells.length >= 4 && setzeSicher(g, start, cells)) kanten++;
  }
  let zaeune = 0;
  for (let k = 0; k < 30 && zaeune < 2; k++) {
    const y = 6 + Math.floor(zufall(id, 'zaun', k) * (H - 12));
    const x0 = 2 + Math.floor(zufall(id, 'zx', k) * (W - 8));
    const cells = [];
    for (let x = x0; x < x0 + 5; x++) if (istBoden(x, y) && g[y][x] === gel.g) cells.push([x, y, 'z']); else break;
    if (cells.length === 5 && setzeSicher(g, start, cells)) zaeune++;
  }

  // ---- Trainer am Wegrand, Blick auf den Weg ----
  const trainer = [];
  const anzahl = spec.trainer?.length ?? 3;
  const wegListe = [...wegXY].map((k) => k.split(',').map(Number)).filter(([x, y]) => Math.abs(x - ix) + Math.abs(y - iy) > 6 && Math.abs(x - vx) + Math.abs(y - vy) > 4);
  wegListe.sort((a, b) => (ein === 's' ? b[1] - a[1] : ein === 'n' ? a[1] - b[1] : ein === 'w' ? a[0] - b[0] : b[0] - a[0]));
  const belegt = [];
  for (let i = 0; i < anzahl; i++) {
    const ziel = Math.floor(((i + 0.7) / (anzahl + 0.4)) * wegListe.length);
    for (let j = 0; j < wegListe.length; j++) {
      const [wx, wy] = wegListe[(ziel + j) % wegListe.length];
      let gefunden = null;
      for (const [dx, dy, dir] of [[1, 0, 'left'], [-1, 0, 'right'], [0, 1, 'up'], [0, -1, 'down']]) {
        const tx = wx + dx, ty = wy + dy;
        if (!(g[ty]?.[tx] === gel.g) || wegXY.has(`${tx},${ty}`)) continue;
        if (belegt.some(([a, b]) => Math.abs(a - tx) + Math.abs(b - ty) < 7)) continue;
        // die Figur darf keinen Durchgang versperren
        const alt = g[ty][tx];
        g[ty][tx] = gel.rand;
        const ok = erreichbar(g, ...start).size === zaehleBegehbar(g);
        g[ty][tx] = alt;
        if (ok) { gefunden = { x: tx, y: ty, dir }; break; }
      }
      if (gefunden) { trainer.push({ ...gefunden, id: `w_${id}_${i}` }); belegt.push([gefunden.x, gefunden.y]); break; }
    }
  }

  // ---- Fundstücke: in Sackgassen (viele Wände ringsum), weit weg vom Weg ----
  const interact = {};
  const lv = spec.lv;
  const itemListe = [...ITEMS].reverse().find(([ab]) => lv >= ab)[1];
  const besetzt = new Set(trainer.map((t) => `${t.x},${t.y}`));
  const kand = [];
  const erreicht = erreichbar(g, ...start);
  for (const k of erreicht) {
    const [x, y] = k.split(',').map(Number);
    if (g[y][x] !== gel.g || wegXY.has(k) || besetzt.has(k)) continue;
    const waende = VIER.filter(([dx, dy]) => !begehbar(g[y + dy]?.[x + dx] ?? '#')).length;
    if (waende < 2) continue;
    let fern = 99;
    for (const w of wegXY) { const [a, b] = w.split(',').map(Number); fern = Math.min(fern, Math.abs(a - x) + Math.abs(b - y)); }
    if (fern < 2) continue;
    kand.push([x, y, waende * 3 + fern + zufall(id, 'it', x * 31 + y)]);
  }
  kand.sort((a, b) => b[2] - a[2]);
  const funde = [];
  for (const [x, y] of kand) {
    if (funde.length >= (spec.funde ?? 3)) break;
    if (funde.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 8)) continue;
    if (!setzeSicherFund(g, start, x, y)) continue;
    const n = funde.length;
    const item = n === 0 && spec.stein ? spec.stein : itemListe[Math.floor(zufall(id, 'itm', n) * itemListe.length)];
    interact[`${x},${y}`] = { item, n: n === 0 && spec.stein ? 1 : 1 + Math.floor(zufall(id, 'itn', n) * 2), id: `wfund_${id}_${n}`, leave: gel.g };
    funde.push([x, y]);
  }

  // ---- Schild am Eingang ----
  const schildPos = [[1, 0], [-1, 0], [2, 0], [-2, 0], [0, -1]].map(([dx, dy]) => {
    const rx = { s: [dx, -2 + dy], n: [dx, 2 - dy], w: [2 - dy, dx], e: [-2 + dy, dx] }[ein];
    return [ix + rx[0], iy + rx[1]];
  }).find(([x, y]) => spec.schild && g[y]?.[x] === gel.g && !wegXY.has(`${x},${y}`) && setzeSicher(g, start, [[x, y, 'S']]));
  if (schildPos) interact[`${schildPos[0]},${schildPos[1]}`] = spec.schild;

  return {
    rows: g.map((r) => r.join('')),
    ausgang: [ax, ay], ankunft: [ix, iy, DIR_REIN], raus: DIR_RAUS,
    hoehle: [hx, hy], vorHoehle: [vx, vy],
    trainer, interact,
  };
}

/** Fundstück (solid) setzen, wenn es nichts versperrt. */
function setzeSicherFund(g, start, x, y) { return setzeSicher(g, start, [[x, y, 'T']]); }

// ---------------------------------------------------------------------------------------------------------------
// Höhle (ein Stockwerk)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Baut ein Höhlen-Stockwerk: Kammern, verbunden durch Gänge; Felsnasen und Kristalle am Rand.
 * eingang: 'A' (Ausgang unten in der Mitte) oder 'v' (Leiter nach oben, in einer Kammer).
 * Gibt { rows, eingang:[x,y], ankunft:[x,y,dir], leiter:[x,y] | null, leiterAnkunft:[x,y,dir] | null, frei: [[x,y]] } zurück.
 */
export function baueHoehle(id, { w = 26, h = 22, eingang = 'A', leiterRunter = true, funde = [] } = {}) {
  const g = Array.from({ length: h }, () => Array(w).fill('^'));
  const z = (tag, n = 0) => zufall(id, tag, n);
  // 3 x 2 Raster, in jeder Zelle eine Kammer
  const kammern = [];
  const cw = Math.floor((w - 2) / 3), ch = Math.floor((h - 4) / 2);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const kw = 4 + Math.floor(z('kw', i + j * 3) * (cw - 5));
    const kh = 3 + Math.floor(z('kh', i + j * 3) * (ch - 4));
    const kx = 1 + i * cw + 1 + Math.floor(z('kx', i + j * 3) * Math.max(1, cw - kw - 1));
    const ky = 1 + j * ch + 1 + Math.floor(z('ky', i + j * 3) * Math.max(1, ch - kh - 1));
    kammern.push({ x: kx, y: ky, w: kw, h: kh, cx: kx + (kw >> 1), cy: ky + (kh >> 1) });
  }
  for (const k of kammern) for (let y = k.y; y < k.y + k.h; y++) for (let x = k.x; x < k.x + k.w; x++) g[y][x] = ':';
  // Gänge: Schlangenlinie durch alle Kammern (unten links → unten rechts → oben rechts → oben links), dazu eine Abkürzung
  const reihe = [3, 4, 5, 2, 1, 0];
  const gang = (a, b) => {
    const [x0, y0, x1, y1] = [a.cx, a.cy, b.cx, b.cy];
    const quer = z('gq', a.cx * 7 + b.cy) < 0.5;
    const xs = (from, to, y) => { for (let x = Math.min(from, to); x <= Math.max(from, to); x++) { g[y][x] = ':'; if (g[y + 1]?.[x] && y + 1 < h - 1) g[y + 1][x] = ':'; } };
    const ys = (from, to, x) => { for (let y = Math.min(from, to); y <= Math.max(from, to); y++) { g[y][x] = ':'; if (x + 1 < w - 1) g[y][x + 1] = ':'; } };
    if (quer) { xs(x0, x1, y0); ys(y0, y1, x1); } else { ys(y0, y1, x0); xs(x0, x1, y1); }
  };
  for (let i = 0; i < reihe.length - 1; i++) gang(kammern[reihe[i]], kammern[reihe[i + 1]]);
  if (z('abk') < 0.6) gang(kammern[3], kammern[1]);
  // Rand bleibt Fels
  for (let y = 0; y < h; y++) { g[y][0] = '^'; g[y][w - 1] = '^'; }
  for (let x = 0; x < w; x++) { g[0][x] = '^'; g[h - 1][x] = '^'; }

  let ein, ankunft;
  if (eingang === 'A') {
    const k = kammern[4];                                  // untere Mitte
    const ex = k.cx;
    for (let y = k.y + k.h; y < h - 1; y++) g[y][ex] = ':';
    g[h - 1][ex] = 'A';
    ein = [ex, h - 1];
    ankunft = [ex, h - 2, 'up'];
  } else {
    const k = kammern[3];
    g[k.cy][k.cx] = 'v';
    ein = [k.cx, k.cy];
    ankunft = [k.cx, k.cy + 1, 'down'];
    g[k.cy + 1][k.cx] = ':';
  }
  let leiter = null, leiterAnkunft = null;
  if (leiterRunter) {
    const k = kammern[0];                                  // oben links: am weitesten vom Eingang
    g[k.cy][k.cx] = 'v';
    g[k.cy + 1][k.cx] = ':';
    leiter = [k.cx, k.cy];
    leiterAnkunft = [k.cx, k.cy + 1, 'down'];
  }
  const start = [ankunft[0], ankunft[1]];
  // Felsnasen in großen Kammern (nur wo sie nichts versperren)
  for (let n = 0; n < 14; n++) {
    const k = kammern[n % kammern.length];
    const x = k.x + 1 + Math.floor(z('nase', n) * Math.max(1, k.w - 2));
    const y = k.y + 1 + Math.floor(z('nasey', n) * Math.max(1, k.h - 2));
    if (g[y][x] !== ':' || (leiter && Math.abs(x - leiter[0]) + Math.abs(y - leiter[1]) < 2) || Math.abs(x - start[0]) + Math.abs(y - start[1]) < 2) continue;
    if (VIER.every(([dx, dy]) => g[y + dy][x + dx] === ':')) setzeSicher(g, start, [[x, y, '^']]);
  }
  // Kristalle in der Wand, wo Boden angrenzt
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (g[y][x] === '^' && VIER.some(([dx, dy]) => g[y + dy][x + dx] === ':') && z('kri', x * 53 + y) < 0.07) g[y][x] = '*';
  }
  // Fundstücke in Kammer-Ecken
  const interact = {};
  const fertig = [];
  const ecken = kammern.flatMap((k) => [[k.x, k.y], [k.x + k.w - 1, k.y], [k.x, k.y + k.h - 1], [k.x + k.w - 1, k.y + k.h - 1]]);
  ecken.sort((a, b) => z('ecke', a[0] * 41 + a[1]) - z('ecke', b[0] * 41 + b[1]));
  for (const f of funde) {
    for (const [x, y] of ecken) {
      if (g[y][x] !== ':' || fertig.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 6)) continue;
      if (Math.abs(x - start[0]) + Math.abs(y - start[1]) < 4) continue;
      if (leiter && Math.abs(x - leiter[0]) + Math.abs(y - leiter[1]) < 2) continue;
      if (!setzeSicher(g, start, [[x, y, 'T']])) continue;
      interact[`${x},${y}`] = { ...f, leave: ':' };
      fertig.push([x, y]);
      break;
    }
  }
  // Freie Plätze für Figuren (Kammermitte, nicht im Weg)
  const frei = kammern.map((k) => [k.cx + 1, k.cy - 1]).filter(([x, y]) => g[y]?.[x] === ':');
  return { rows: g.map((r) => r.join('')), eingang: ein, ankunft, leiter, leiterAnkunft, interact, frei, start };
}

// ---------------------------------------------------------------------------------------------------------------
// Zusammenbauen und anschließen
// ---------------------------------------------------------------------------------------------------------------

const GEGENSEITE = { n: 's', s: 'n', w: 'e', e: 'w' };
const LOOKS = ['wanderer', 'trainerGreen', 'trainerBlue', 'bauer', 'gelehrte', 'dame'];

/** Figur auf einen freien Platz der Höhle; sie schaut in eine Richtung, in der Boden ist. */
function figur(h, i, rest) {
  const [x, y] = h.frei[i % h.frei.length];
  const ROWS = h.rows;
  const dir = [['down', 0, 1], ['left', -1, 0], ['right', 1, 0], ['up', 0, -1]].find(([, dx, dy]) => ROWS[y + dy]?.[x + dx] === ':')?.[0] ?? 'down';
  return { x, y, dir, ...rest };
}

/** Erzeugt Route + Höhle (2 Stockwerke) aus einer Beschreibung. Gibt { karten: {id: karte}, routeAnschluss } zurück. */
export function baueWildnis(spec, ein) {
  const r = baueRoute(spec, ein);
  const h1Id = spec.hoehle.id;
  const h2Id = `${spec.hoehle.id}_2`;
  const lv = spec.lv;
  const h1 = baueHoehle(h1Id, { eingang: 'A', leiterRunter: true, funde: [{ item: spec.hoehle.fund ?? 'heiltrank', n: 2, id: `wfund_${h1Id}_0` }] });
  const h2 = baueHoehle(h2Id, { eingang: 'v', leiterRunter: false, funde: [{ item: spec.hoehle.schatz, n: 1, id: `wfund_${h2Id}_0` }, { item: 'lebenssaft', n: 1, id: `wfund_${h2Id}_1` }] });

  const routeNpcs = r.trainer.map((t, i) => ({ x: t.x, y: t.y, dir: t.dir, look: spec.trainer?.[i]?.look ?? LOOKS[i % LOOKS.length], trainer: t.id, sight: 3 }));
  const route = {
    id: spec.id,
    name: spec.name,
    spawn: { x: r.ankunft[0], y: r.ankunft[1], dir: r.ankunft[2] },
    respawn: null,
    rows: r.rows,
    warps: { [`${r.hoehle[0]},${r.hoehle[1]}`]: { map: h1Id, x: h1.ankunft[0], y: h1.ankunft[1], dir: h1.ankunft[2] } },
    interact: r.interact,
    npcs: routeNpcs,
    encounters: spec.arten.map(([species, plus = 0, weight = 10]) => ({ species, min: lv + plus, max: lv + plus + 3, weight })),
    wildnis: true,
  };
  const hoehle1 = {
    id: h1Id, name: spec.hoehle.name, cave: true,
    spawn: { x: h1.ankunft[0], y: h1.ankunft[1], dir: h1.ankunft[2] }, respawn: null,
    rows: h1.rows,
    warps: {
      [`${h1.eingang[0]},${h1.eingang[1]}`]: { map: spec.id, x: r.vorHoehle[0], y: r.vorHoehle[1], dir: { up: 'down', down: 'up', left: 'right', right: 'left' }[{ s: 'up', n: 'down', w: 'right', e: 'left' }[ein]] },
      [`${h1.leiter[0]},${h1.leiter[1]}`]: { map: h2Id, x: h2.ankunft[0], y: h2.ankunft[1], dir: h2.ankunft[2] },
    },
    interact: h1.interact,
    npcs: h1.frei.length && spec.hoehle.trainer ? [figur(h1, 1, { look: spec.hoehle.trainer.look ?? 'wanderer', trainer: `w_${h1Id}_0`, sight: 3 })] : [],
    encounters: spec.hoehle.arten.map(([species, plus = 0, weight = 10]) => ({ species, min: lv + 2 + plus, max: lv + 5 + plus, weight })),
    wildnis: true,
  };
  const hoehle2 = {
    id: h2Id, name: `${spec.hoehle.name}, Tiefe`, cave: true,
    spawn: { x: h2.ankunft[0], y: h2.ankunft[1], dir: h2.ankunft[2] }, respawn: null,
    rows: h2.rows,
    warps: { [`${h2.eingang[0]},${h2.eingang[1]}`]: { map: h1Id, x: h1.leiterAnkunft[0], y: h1.leiterAnkunft[1], dir: h1.leiterAnkunft[2] } },
    interact: h2.interact,
    npcs: h2.frei.length && spec.hoehle.einsiedler ? [figur(h2, 2, { look: 'gelehrte', text: spec.hoehle.einsiedler })] : [],
    encounters: [...spec.hoehle.arten, ...(spec.hoehle.selten ?? [])].map(([species, plus = 0, weight = 10]) => ({ species, min: lv + 4 + plus, max: lv + 7 + plus, weight })),
    wildnis: true,
  };
  return { route, hoehle1, hoehle2, ausgang: r.ausgang, ankunft: r.ankunft, raus: r.raus };
}

/**
 * Baut alle Wildnis-Gebiete und hängt sie an ihre Eltern-Karte (ein Ausgang im Rand, wie bei den neuen Orten).
 * findeAnschluss kommt aus ortbau.js. Gibt die Liste der IDs zurück, die keinen Platz gefunden haben.
 */
export function baueWildnisse(liste, maps, findeAnschluss) {
  const fehlend = [];
  const belegt = {};
  for (const spec of liste) {
    const eltern = maps[spec.eltern];
    if (!eltern) { fehlend.push(spec.id); continue; }
    const stelle = findeAnschluss(eltern, spec.seite, spec, belegt[spec.eltern] ??= []);
    if (!stelle) { fehlend.push(spec.id); continue; }
    const [ex, ey, ax, ay, adir] = stelle;
    belegt[spec.eltern].push([ex, ey]);
    const ein = GEGENSEITE[spec.seite];
    const { route, hoehle1, hoehle2, ausgang, ankunft } = baueWildnis(spec, ein);
    const rows = eltern.rows.slice();
    for (const [gx, gy] of [[ex, ey], ...(stelle[5] ?? [])]) rows[gy] = rows[gy].slice(0, gx) + ',' + rows[gy].slice(gx + 1);
    maps[spec.eltern] = { ...eltern, rows, warps: { ...(eltern.warps ?? {}), [`${ex},${ey}`]: { map: spec.id, x: ankunft[0], y: ankunft[1], dir: ankunft[2], ...(spec.sperre ?? {}) } } };   // sperre: { requires, lockedText }
    const rRows = route.rows.slice();
    const weg = WILD_GELAENDE[spec.thema].weg;
    rRows[ausgang[1]] = rRows[ausgang[1]].slice(0, ausgang[0]) + weg + rRows[ausgang[1]].slice(ausgang[0] + 1);
    maps[spec.id] = {
      ...route, rows: rRows,
      warps: { ...route.warps, [`${ausgang[0]},${ausgang[1]}`]: { map: spec.eltern, x: ax, y: ay, dir: adir } },
      ...(eltern.climate ? { climate: eltern.climate } : {}),
    };
    maps[hoehle1.id] = hoehle1;
    maps[hoehle2.id] = hoehle2;
  }
  return fehlend;
}
