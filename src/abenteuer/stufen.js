// Stufen 1–20 der Fähigkeiten: was jede Stufe stärker macht, und die großen Effekte der Meilensteine (10, 15)
// und der Meisterstufe 20 (gottgleiche Angriffe mit kurzer Abklingzeit).
// Texte und Kosten: data/abenteuer/faehigkeiten.js. Bilder: src/abenteuer/stufenbild.js. Aufgerufen aus abenteuer.js.
//
// Alle Effekte liegen in a.effekte als { art, t, dauer, ... }; TICK[art] lässt sie wirken, stufenbild.js malt sie.

import { FAEHIGKEITEN } from '../../data/abenteuer/faehigkeiten.js';

/** Abklingzeit der Meister-Angriffe (Sekunden). */
export const MEISTER_PAUSE = { schlag: 4, wirbel: 6, sprint: 6, kugel: 3, fels: 8, sprung: 6, schild: 0, bumerang: 7, bann: 8 };
/** So lange A halten (über die normale Ladezeit hinaus), bis die Meister-Ladung bereit ist (Klingensturm, Weltenbrecher). */
export const MEISTER_LADEN = 1.45;
/** Höchstens so viele Teilchen gleichzeitig (iPhone bleibt flüssig). */
export const TEILCHEN_MAX = 320;
/** Meister-Angriffe ziehen einem Dungeon-Boss pro Treffer höchstens diesen Anteil ab. */
const BOSS_ANTEIL = 0.07;

/** Rang 0–4 (Stufe 1, 5, 10, 15, 20): danach richten sich Farben, Leuchten und Partikel. */
export const rangVon = (s) => (s >= 20 ? 4 : s >= 15 ? 3 : s >= 10 ? 2 : s >= 5 ? 1 : 0);
/** Die alten drei Stufen: 1 bis 2 = alte Stufe 1, 3 bis 4 = alte Stufe 2, ab 5 = alte Stufe 3. */
export const altStufe = (s) => (s >= 5 ? 3 : s >= 3 ? 2 : 1);
/** Zusatzschaden durch Übung: +1 ab Stufe 6, +2 ab 11, +3 ab 16. */
export const stufenSchaden = (s) => Math.floor((s - 1) / 5);
/** 0 (Stufe 1) bis 1 (Stufe 20): für fließendes Wachsen (Größe, Partikel). */
export const wachstum = (s) => (Math.max(1, Math.min(20, s)) - 1) / 19;

/** Farben je Rang: [Grund, Glanz]. Ab Rang 1 weißer Kern, ab Rang 3 goldener Rand, Meister schillert. */
export function rangFarben(rang, basis, time) {
  if (rang >= 4) { const h = (Math.floor(time * 220 / 30) % 12) * 30; return [`hsl(${h},100%,68%)`, `hsl(${(h + 60) % 360},100%,86%)`]; }   // 12 Farbtöne: Leuchtbilder bleiben vorgemalt
  if (rang >= 3) return [basis[0], '#ffe27a'];
  if (rang >= 1) return [basis[0], '#ffffff'];
  return basis;
}

// ---------------- Meister bereit? ----------------

export function meisterBereit(a, id) { return a.kraft(id) >= 20 && a.time >= (a._meisterT?.[id] ?? 0); }
export function meisterNutzen(a, id, name = null) {
  a._meisterT ??= {};
  a._meisterT[id] = a.time + MEISTER_PAUSE[id];
  a.banner = { text: (name ?? FAEHIGKEITEN[id]?.meister ?? '').toUpperCase(), t: 0 };   // Waffen-Meisterkunst: eigener Name   // Schriftzug mit dem Namen des Angriffs
  a.grau = 0.95;                                                         // kurzer Zeitstillstand: die Welt wird grau, nur der Zauber leuchtet
  a.zoom = Math.max(a.zoom ?? 0, 0.06);
}

/** Goldene Funken um die Figur, solange ein Meister-Angriff bereit ist; ein Klang, sobald er wieder bereit wird. */
export function meisterAura(a, dt) {
  const p = a._spieler;
  if (!p) return;
  const ids = a.klasse() === 'magier' ? ['kugel', 'fels', 'sprung', 'bann'] : ['schlag', 'wirbel', 'sprint', 'bumerang'];
  const bereit = ids.filter((id) => a.kraft(id) >= 20 && a.time >= (a._meisterT?.[id] ?? 0));
  const vorher = a._meisterBereit ?? bereit.length;
  a._meisterBereit = bereit.length;
  if (!bereit.length) return;
  const [px, py] = a._mitte(p);
  if (bereit.length > vorher) { a.ringe.push({ x: px, y: py, t: 0, dauer: 0.45, gross: 1.4, farbe: '#ffe27a' }); a.ton('bereit'); }
  if (Math.floor(a.time * 9) === Math.floor((a.time - dt) * 9)) return;
  const w = a.zufall() * Math.PI * 2;
  a.teilchen.push({ x: px + Math.cos(w) * 0.5, y: py + 0.2 + Math.sin(w) * 0.25, vx: 0, vy: -1.6, farbe: a.zufall() < 0.5 ? '#ffe27a' : '#ffffff', t: 0, dauer: 0.6, fall: -0.1 });
}

// ---------------- Bausteine ----------------

/** Treffer über die normale Treffer-Logik; Meister-Angriffe sind an Bossen gedeckelt. */
export function treffe(a, world, g, schaden, rx, ry, o = {}) {
  if (!a.gegner.includes(g)) return;
  if (g.boss && o.meister && GEGNER_BOSS(g)) schaden = Math.min(schaden, Math.max(2, Math.ceil((g.kpMax ?? 60) * BOSS_ANTEIL)));
  a._gegnerGetroffen(world, g, schaden, rx, ry, o);
}
const GEGNER_BOSS = (g) => (g.kpMax ?? 0) >= 30;

function nahe(a, x, y, r) {
  return a.gegner.filter((g) => { const [gx, gy] = a._mitte(g); return Math.hypot(gx - x, gy - y) <= r + (g.boss ? 0.6 : 0); });
}

/** Trifft alles im Umkreis r um (x, y). */
export function flaeche(a, world, x, y, r, schaden, o = {}) {
  for (const g of nahe(a, x, y, r)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, schaden, gx - x, gy - y, { stark: true, ...o }); }
}

/** Gegner zum Punkt (x, y) ziehen (keine großen Bosse). */
function ziehen(a, x, y, r, kraft) {
  for (const g of a.gegner) {
    if (g.boss) continue;
    const [gx, gy] = a._mitte(g);
    const d = Math.hypot(gx - x, gy - y);
    if (d > r || d < 0.5) continue;
    g.vx = -((gx - x) / d) * kraft; g.vy = -((gy - y) / d) * kraft;
    g.benommen = Math.max(g.benommen, 0.12);
  }
}

/** Gras und Büsche im Umkreis schneiden. */
function schneiden(a, world, x, y, r) {
  const [tx, ty] = [Math.floor(x), Math.floor(y)];
  const n = Math.ceil(r);
  for (let yy = ty - n; yy <= ty + n; yy++) for (let xx = tx - n; xx <= tx + n; xx++) if (Math.hypot(xx + 0.5 - x, yy + 0.5 - y) <= r) a._schneide(world, xx, yy);
}

export function blitzlicht(a, n) { a.blitzlicht = Math.max(a.blitzlicht ?? 0, n); }
/** Bildblitz verglüht – auch im Trefferstopp; starke Blitze schneller: kurz und hell statt lange milchig. */
export function blitzAbklingen(a, dt) { a.blitzlicht = Math.max(0, (a.blitzlicht ?? 0) - dt * (2.4 + 5 * (a.blitzlicht ?? 0))); }
export function abdunkeln(a, n, dauer, x = null, y = null) {
  a.dunkel = Math.max(a.dunkel ?? 0, n); a.dunkelT = Math.max(a.dunkelT ?? 0, dauer);
  if (x != null) a.dunkelOrt = [x, y];                                   // Lichtkegel auf den Zauber, der Rest wird dunkel
  else if (a._spieler) a.dunkelOrt = a._mitte(a._spieler);
}
export function saeule(a, x, y, farbe, breite = 0.5, dauer = 0.55) { a.effekte.push({ art: 'saeule', x, y, t: 0, dauer, farbe, breite }); }

/** Große Explosion: Ringe, Funken, Trümmer. */
export function explosion(a, x, y, r, farben, n = 24, truemmer = true) {
  a.effekte.push({ art: 'kern', x, y, t: 0, dauer: 0.3, r, farbe: farben[0] });   // Kern-Blitz: erst weiß, dann farbig
  a.zoom = Math.max(a.zoom ?? 0, 0.04);
  const rauch = Math.min(16, 6 + Math.round(r * 3));
  for (let i = 0; i < rauch; i++) {                                     // Rauch steigt langsam auf
    const w = a.zufall() * Math.PI * 2, d = a.zufall() * r * 0.6;
    a.teilchen.push({ x: x + Math.cos(w) * d, y: y + Math.sin(w) * d * 0.6, vx: (a.zufall() - 0.5) * 0.8, vy: -0.8 - a.zufall() * 0.6, farbe: i % 2 ? '#2a2238' : '#3a3048', t: 0, dauer: 0.9 + a.zufall() * 0.4, fall: -0.05, gross: 2 + Math.floor(a.zufall() * 2), alpha: 0.5 });
  }
  for (let i = 0; i < 8; i++) a.teilchen.push({ x: x + (a.zufall() - 0.5) * r, y: y + (a.zufall() - 0.5) * r * 0.6, vx: (a.zufall() - 0.5) * 2, vy: -0.6, farbe: i % 2 ? '#ffd060' : '#ff8a30', t: 0, dauer: 1.2, fall: -0.08, hell: true });   // Glut glimmt nach
  for (let i = 0; i < 3; i++) a.ringe.push({ x, y, t: -i * 0.06, dauer: 0.4 + i * 0.08, gross: r * (0.7 + i * 0.35), farbe: i === 1 ? '#ffffff' : farben[i % 2] });
  for (let i = 0; i < n; i++) {
    const w = (i / n) * Math.PI * 2 + a.zufall() * 0.4, v = (3 + a.zufall() * 4) * Math.max(1, r * 0.6);
    a.teilchen.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.7 - (truemmer ? 1.5 : 0), farbe: i % 3 === 0 ? '#ffffff' : farben[i % 2], t: 0, dauer: 0.45 + a.zufall() * 0.3, fall: truemmer ? 0.6 : 0, hell: true });
  }
}

/** Kettenblitz: springt von (x, y) zu bis zu n Gegnern, jeder höchstens weite Felder vom letzten. */
export function kette(a, world, x, y, n, schaden, weite = 3, schon = new Set()) {
  let cx = x, cy = y;
  for (let i = 0; i < n; i++) {
    let best = null, nah = weite;
    for (const g of a.gegner) {
      if (schon.has(g)) continue;
      const [gx, gy] = a._mitte(g);
      const d = Math.hypot(gx - cx, gy - cy);
      if (d < nah) { nah = d; best = g; }
    }
    if (!best) break;
    schon.add(best);
    const [gx, gy] = a._mitte(best);
    a.blitze.push({ x1: cx, y1: cy, x2: gx, y2: gy, t: 0 });
    treffe(a, world, best, schaden, gx - cx, gy - cy, { element: 'blitz', kette: true, farbe: '#fff070', ohneStopp: true });
    cx = gx; cy = gy;
  }
}

// ---------------- Krieger ----------------

/** Schwerthieb: Schwertwellen (ab 5), große Welle (10), Wellenfächer (15), Himmelsklinge (20, beim dritten Hieb). */
export function schlagStufe(a, world, n, winkel, px, py) {
  const s = a.kraft('schlag');
  if (n !== 3 || s < 5) return;
  const w = a.waffe();
  const rang = rangVon(s);
  const gross = 1 + (s >= 10 ? 0.6 : 0) + wachstum(s) * 0.4;
  const welle = (d) => a.geschosse.push({
    art: 'welle', x: px + Math.cos(winkel + d) * 0.6, y: py + Math.sin(winkel + d) * 0.6, vx: Math.cos(winkel + d) * (9 + s * 0.15), vy: Math.sin(winkel + d) * (9 + s * 0.15),
    winkel: winkel + d, t: 0, r: 0.55 * gross, gross, rang, dauer: 0.42 + (s >= 10 ? 0.12 : 0), schaden: 2 + stufenSchaden(s) + a._bonus(), element: w.element, farbe: w.farben, getroffen: new Set(), spur: s >= 10,
  });
  for (const d of s >= 15 ? [-0.42, 0, 0.42] : [0]) welle(d);
  if (s >= 15) for (const d of [-0.42, 0.42]) a.blitze.push({ x1: px, y1: py, x2: px + Math.cos(winkel + d) * 2.2, y2: py + Math.sin(winkel + d) * 2.2, t: 0 });
  if (meisterBereit(a, 'schlag')) {                                     // Meisterstufe: die Himmelsklinge stürzt herab
    meisterNutzen(a, 'schlag');
    const ziel = a._zielen(px, py, 6) ?? [px + Math.cos(winkel) * 2.5, py + Math.sin(winkel) * 2.5];
    a.effekte.push({ art: 'himmel', x: ziel[0], y: ziel[1], t: 0, dauer: 1.3, fall: 0.38, r: 2.3, schaden: 7 + stufenSchaden(s) + a._bonus(), element: w.element, risse: risse(a, 9) });
    a.runen.push({ x: ziel[0], y: ziel[1], t: 0, dauer: 1.2, r: 2.4, farbe: '#ffd040' });
    abdunkeln(a, 0.5, 0.4, ziel[0], ziel[1]);
    a.ton('meister');
  }
}

/** Zufällige Bodenrisse (Winkel und Längen) für Einschläge. */
function risse(a, n) {
  return Array.from({ length: n }, (_, i) => ({ w: (i / n) * Math.PI * 2 + a.zufall() * 0.5, l: 1.2 + a.zufall() * 1.6, k: (a.zufall() - 0.5) * 0.8 }));
}

/** Rundumschlag losgelassen: Feuerwelle (ab 10, ab 15 Feuersbrunst), Klingensturm (20, mit Meister-Ladung). */
export function wirbelStufe(a, world, px, py, meister) {
  const s = a.kraft('wirbel');
  if (s >= 10) a.effekte.push({ art: 'feuerwelle', x: px, y: py, t: 0, dauer: s >= 15 ? 0.6 : 0.45, r0: 1.2, r1: s >= 15 ? 4.2 : 3.2, schaden: 1 + stufenSchaden(s), getroffen: new Set(), rang: rangVon(s) });
  if (meister && meisterBereit(a, 'wirbel')) {
    meisterNutzen(a, 'wirbel');
    a.effekte.push({ art: 'klingensturm', x: px, y: py, t: 0, dauer: 1.7, r: 2.4, n: 8, dreh: 0, schaden: 2 + stufenSchaden(s), schaden2: 5 + stufenSchaden(s) + a._bonus(), treffer: new Map(), element: a.waffe().element });
    abdunkeln(a, 0.35, 1.5);
    blitzlicht(a, 0.25);
    a.ton('meister');
  }
}

/** Sprintschlag: brennende Spur (ab 10) wird während des Sprints gelegt. */
export function sprintSpur(a, s, px, py) {
  if (s.art !== 'sprint' || s.st < 10) return;
  const l = s._glutAb;
  if (l && Math.hypot(px - l[0], py - l[1]) < 0.7) return;
  s._glutAb = [px, py];
  a.effekte.push({ art: 'glut', x: px, y: py + 0.2, t: 0, dauer: s.meister ? 1.6 : 1.1, r: 0.6, gold: !!s.meister, tick: 0.15 });
}

/** Ende des Sprints: Spiegelbilder (15), Kometensturz mit Sternenfeuer (20); Arkansprung: Riss, Ketten, Riss der Welten. */
export function sprintEnde(a, world, s, px, py) {
  if (s.art === 'sprint') {
    if (s.st >= 15 && s.getroffen.size) a.effekte.push({ art: 'echo', x: px, y: py, t: 0, dauer: 0.45, ziele: [...s.getroffen], spur: s.spur.map((q) => ({ ...q })), winkel: s.winkel, schaden: 1 + stufenSchaden(s.st) + a._bonus() });
    if (s.meister) {                                                    // Kometensturz: Sternenfeuer am Ende
      flaeche(a, world, px, py, 3, 6 + stufenSchaden(s.st) + a._bonus(), { meister: true, farbe: '#ffe27a' });
      explosion(a, px, py, 3, ['#ffe27a', '#ff9a30'], 40);
      for (let i = 0; i < 12; i++) a.effekte.push({ art: 'strahl', x: px, y: py, w: (i / 12) * Math.PI * 2, l: 3.4, t: 0, dauer: 0.5, farbe: i % 2 ? '#ffffff' : '#ffe27a' });
      saeule(a, px, py, '#fff2b0', 1, 0.7);
      a.runen.push({ x: px, y: py, t: 0, dauer: 1.3, r: 3, farbe: '#ffd040' });
      blitzlicht(a, 0.55); a.wackeln = Math.max(a.wackeln, 0.5); a.stopp = Math.max(a.stopp, 0.14);
      schneiden(a, world, px, py, 3);
      a.ton('donner');
    }
    return;
  }
  // Arkansprung
  a.effekte.push({ art: 'nachbild', x: px, y: py, t: 0, dauer: 0.35, farbe: '#ffffff' });
  if (s.st < 3) a.ringe.push({ x: px, y: py, t: 0, dauer: 0.3, gross: 0.8, farbe: '#e8dcff' });
  if (s.st >= 15) kette(a, world, px, py, 6, 2 + stufenSchaden(s.st), 4);
  if (s.meister) {
    const [x0, y0] = s.start;
    a.effekte.push({ art: 'weltriss', x0, y0, x1: px, y1: py, x: (x0 + px) / 2, y: (y0 + py) / 2, t: 0, dauer: 1.2, schaden: 4 + stufenSchaden(s.st) + a._bonus(), zack: risse(a, 10), getroffen: new Set() });
    flaeche(a, world, px, py, 3, 4 + stufenSchaden(s.st) + a._bonus(), { meister: true, farbe: '#e0a0ff' });
    kette(a, world, px, py, 8, 2 + stufenSchaden(s.st), 5);
    explosion(a, px, py, 3, ['#b040ff', '#ff4ad0'], 36, false);
    a.runen.push({ x: px, y: py, t: 0, dauer: 1.4, r: 3.1, farbe: '#b040ff', runen: 14, gegen: true });
    blitzlicht(a, 0.5); a.wackeln = Math.max(a.wackeln, 0.45);
    a.ton('donner');
  }
}

/** Sprint beginnt: Meister-Komet (Krieger) oder Riss der Welten (Magier) vormerken, Arkanriss am Absprung (ab 10). */
export function sprintBeginn(a, s, px, py) {
  s.start = [px, py];
  if (s.art === 'blink') a.effekte.push({ art: 'nachbild', x: px, y: py, t: 0, dauer: 0.45, farbe: '#e8dcff' });   // Silhouette bleibt am Absprung
  const id = s.art === 'blink' ? 'sprung' : 'sprint';
  if (meisterBereit(a, id)) {
    meisterNutzen(a, id);
    s.meister = true;
    if (s.art === 'blink') { a.stopp = Math.max(a.stopp, 0.22); abdunkeln(a, 0.55, 0.6); a.sterneT = 1; blitzlicht(a, 0.2); a.ton('meister'); }
    else { s.weite += 1.5; s.dauer *= 1.3; abdunkeln(a, 0.3, 0.5); a.ton('meister'); }
  }
  if (s.art === 'blink' && s.st >= 10) a.effekte.push({ art: 'riss', x: px, y: py, t: 0, dauer: 0.7, zuend: 0.6, r: 1.6 + wachstum(s.st) * 0.6, schaden: 2 + stufenSchaden(s.st) });
}

/** Schild: Parade (ab 5) betäubt den Angreifer, Dornen (ab 10) verletzen ihn. Gibt true zurück, wenn pariert. */
export function schildBlock(a, world, qx, qy) {
  const s = a.kraft('schild');
  const sch = a.schild;
  if (!sch) return false;
  sch.blocks = (sch.blocks ?? 0) + 1;
  if (qx == null) return false;
  const g = nahe(a, qx, qy, 1.3)[0];
  const parade = s >= 5 && sch.t < 0.3 + wachstum(s) * 0.15;
  if (g && parade) {
    g.benommen = Math.max(g.benommen, g.boss ? 0.3 : 1.2); g.ko = g.boss ? 0 : 1.2;
    const [gx, gy] = a._mitte(g);
    a.zahlen.push({ x: gx, y: gy - 0.8, n: 'Parade!', t: 0, farbe: '#ffe27a', stark: true });
    a.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.35, gross: 1.3, farbe: '#ffe27a' });
    a.stopp = Math.max(a.stopp, 0.08);
  }
  if (g && s >= 10) { const [gx, gy] = a._mitte(g); treffe(a, world, g, 1 + stufenSchaden(s), gx - qx, gy - qy, { farbe: '#a8e0ff', ohneStopp: true }); }
  return parade;
}

/** Schild endet: Druckwelle (ab 15), Ägis der Götter (20): Lichtstrahlen zu allen Gegnern, stärker je mehr geblockt wurde. */
export function schildEnde(a, world, px, py) {
  const s = a.kraft('schild');
  const blocks = a.schild?.blocks ?? 0;
  if (s >= 15) {
    flaeche(a, world, px, py, 1.8, 2 + Math.floor(blocks / 2) + stufenSchaden(s), { farbe: '#a8e0ff' });
    for (let i = 0; i < 3; i++) a.ringe.push({ x: px, y: py, t: -i * 0.06, dauer: 0.35, gross: 1.8 + i * 0.3, farbe: i === 1 ? '#ffffff' : '#a8e0ff' });
    a.ton('krach');
  }
  if (s >= 20 && blocks > 0) {
    const schaden = Math.min(12, 3 + blocks * 2);
    for (const g of nahe(a, px, py, 4.5)) {
      const [gx, gy] = a._mitte(g);
      a.effekte.push({ art: 'strahl', x: px, y: py, w: Math.atan2(gy - py, gx - px), l: Math.hypot(gx - px, gy - py), t: 0, dauer: 0.45, farbe: '#ffe27a' });
      treffe(a, world, g, schaden, gx - px, gy - py, { meister: true, stark: true, farbe: '#ffe27a' });
    }
    saeule(a, px, py, '#fff2b0', 1.2, 0.6);
    blitzlicht(a, 0.45);
    a.ton('meister');
  }
}

// ---------------- Magier ----------------

/** Wie viele Arkankugeln (1, 2, 3, 4, 5) und ob sie verfolgen, zerplatzen, Ketten werfen. */
export function kugelArt(s) {
  return { n: s >= 15 ? 3 : s >= 3 ? 2 : 1, such: s >= 5, platzt: s >= 10, kette: s >= 15 };   // höchstens drei Kugeln (mehr war Dauerfeuer ohne Zielen)
}

/** Meisterstufe: jeder vierte Zauber wird zum Sternenherz (wenn bereit). true = Sternenherz geworfen. */
export function sternenherz(a, hx, hy, winkel) {
  if (a.kraft('kugel') < 20) return false;
  a._kugelZahl = ((a._kugelZahl ?? 0) + 1) % 4;
  if (a._kugelZahl !== 0 || !meisterBereit(a, 'kugel')) return false;
  meisterNutzen(a, 'kugel');
  a.effekte.push({ art: 'sternherz', x: hx, y: hy, vx: Math.cos(winkel) * 5.2, vy: Math.sin(winkel) * 5.2, t: 0, dauer: 3, r: 0.3, strahl: 0.1, schaden: 6 + stufenSchaden(20) + a._bonus() });
  saeule(a, hx, hy, '#fff2b0', 0.8, 0.4);                                // Lichtsäule am Stab
  abdunkeln(a, 0.45, 1, hx, hy);
  a.sterneT = 1.4;                                                       // Sternenhimmel erscheint
  a.stopp = Math.max(a.stopp, 0.18);
  blitzlicht(a, 0.2);
  a.ton('meister');
  return true;
}

/** Arkankugel trifft g: zerplatzen (ab 10) und Kettenblitze (ab 15). */
export function kugelTreffer(a, world, k, g) {
  const [gx, gy] = a._mitte(g);
  if (k.platzt) {
    for (const h of nahe(a, k.x, k.y, 1.1)) { if (h === g) continue; const [hx, hy] = a._mitte(h); treffe(a, world, h, 1, hx - k.x, hy - k.y, { farbe: k.farbe[1], ohneStopp: true }); }
    a.ringe.push({ x: k.x, y: k.y, t: 0, dauer: 0.3, gross: 1.2, farbe: k.farbe[1] });
  }
  if (k.kette) kette(a, world, gx, gy, 2, 1, 3, new Set([g]));
}

/** Felswurf: wie viele Brocken, wie groß; ab 10 als brennende Meteore. */
export function felsArt(s) {
  return { n: s >= 10 ? 5 : s >= 5 ? 3 : 1, radius: 1.6 * (s >= 3 ? 1.3 : 1) + wachstum(s) * 0.55, meteor: s >= 10, splitter: s >= 15, krater: s >= 10 };
}

/** Meisterstufe: Weltenbrecher (mit Meister-Ladung). true = geworfen. */
export function weltenbrecher(a, zx, zy, meister) {
  if (!meister || !meisterBereit(a, 'fels')) return false;
  meisterNutzen(a, 'fels');
  a.effekte.push({ art: 'weltenbrecher', x: zx, y: zy, t: 0, dauer: 1.7, fall: 1.05, r: 3.6, schaden: 9 + stufenSchaden(20) + a._bonus(), risse: risse(a, 12) });
  a.runen.push({ x: zx, y: zy, t: 0, dauer: 1.9, r: 3.6, farbe: '#ff4a2a', runen: 14, gegen: true });
  abdunkeln(a, 0.62, 1.05, zx, zy);
  a.himmelRiss = 1.05; a.himmelOrt = [zx, zy];                           // oben reißt der Himmel auf
  a.stopp = Math.max(a.stopp, 0.22);
  a.ton('meister');
  return true;
}

/** Ein Felsbrocken ist eingeschlagen: glühender Krater (ab 10), Flammensplitter (ab 15). */
export function felsEinschlag(a, k) {
  if ((k.stufe ?? 1) >= 3 && !k.krater) a.effekte.push({ art: 'brand', x: k.x, y: k.y, t: 0, dauer: 2, r: (k.radius ?? 1.6) * 0.5 });   // Brandfleck
  if (k.krater) a.effekte.push({ art: 'krater', x: k.x, y: k.y, t: 0, dauer: 1.8, r: (k.radius ?? 1.6) * 0.7, tick: 0.3 });
  if (k.splitter) a.effekte.push({ art: 'splitter', x: k.x, y: k.y, t: 0, dauer: 0.4, r: (k.radius ?? 1.6) * 1.5, w0: a.zufall() * 6, getroffen: new Set() });
}

// ---------------- Effekte laufen lassen ----------------

export const TICK = {
  himmel(a, world, e) {
    if (e.knall || e.t < e.fall) return;
    e.knall = true;
    flaeche(a, world, e.x, e.y, e.r, e.schaden, { meister: true, element: e.element, farbe: '#fff6c0' });
    explosion(a, e.x, e.y, e.r, ['#ffffff', '#ffe27a'], 40);
    saeule(a, e.x, e.y, '#fff2b0', 1.1, 0.7);
    blitzlicht(a, 0.6); a.wackeln = Math.max(a.wackeln, 0.5); a.stopp = Math.max(a.stopp, 0.15);
    schneiden(a, world, e.x, e.y, e.r);
    a.ton('donner');
  },
  feuerwelle(a, world, e) {
    const r = e.r0 + (e.r1 - e.r0) * Math.min(1, e.t / e.dauer);
    for (const g of [...a.gegner]) {
      if (e.getroffen.has(g)) continue;
      const [gx, gy] = a._mitte(g);
      if (Math.abs(Math.hypot(gx - e.x, gy - e.y) - r) > 0.5 + (g.boss ? 0.5 : 0)) continue;
      e.getroffen.add(g);
      treffe(a, world, g, e.schaden, gx - e.x, gy - e.y, { element: 'feuer', farbe: '#ff8a30', ohneStopp: true });
    }
    for (let i = 0; i < 3; i++) { const w = a.zufall() * Math.PI * 2; a.teilchen.push({ x: e.x + Math.cos(w) * r, y: e.y + Math.sin(w) * r * 0.8, vx: 0, vy: -2.5, farbe: i ? '#ff8a30' : '#ffe070', t: 0, dauer: 0.4, fall: -0.2 }); }
  },
  klingensturm(a, world, e, dt) {
    const p = a._spieler;
    if (p) [e.x, e.y] = a._mitte(p);
    e.dreh += dt * 8;
    const R = Math.min(1, e.t / 0.25) * e.r;
    ziehen(a, e.x, e.y, e.r + 1.6, 2.6);
    for (const g of [...a.gegner]) {
      const [gx, gy] = a._mitte(g);
      if (Math.hypot(gx - e.x, gy - e.y) > R + 0.7 + (g.boss ? 0.6 : 0)) continue;
      if (e.t - (e.treffer.get(g) ?? -9) < 0.3) continue;
      e.treffer.set(g, e.t);
      treffe(a, world, g, e.schaden, gx - e.x, gy - e.y, { meister: true, sanft: true, ohneStopp: true, element: e.element, farbe: '#c8f0ff' });
    }
    if (Math.floor(e.t * 20) !== Math.floor((e.t - dt) * 20)) { const w = e.dreh + a.zufall(); a.teilchen.push({ x: e.x + Math.cos(w) * R, y: e.y + Math.sin(w) * R * 0.8, vx: -Math.sin(w) * 5, vy: Math.cos(w) * 4, farbe: '#c8f0ff', t: 0, dauer: 0.3, fall: 0 }); }
    if (e.ende || e.t < e.dauer - 0.06) return;
    e.ende = true;
    flaeche(a, world, e.x, e.y, 3.3, e.schaden2, { meister: true, farbe: '#ffffff' });
    explosion(a, e.x, e.y, 3.3, ['#c8f0ff', '#ffe27a'], 40);
    saeule(a, e.x, e.y, '#e0f6ff', 1.2, 0.7);
    a.runen.push({ x: e.x, y: e.y, t: 0, dauer: 1.2, r: 3.3, farbe: '#80d0ff' });
    blitzlicht(a, 0.5); a.wackeln = Math.max(a.wackeln, 0.5); a.stopp = Math.max(a.stopp, 0.14);
    schneiden(a, world, e.x, e.y, 3.3);
    a.ton('donner');
  },
  glut(a, world, e, dt) {
    e.tick -= dt;
    if (e.tick > 0) return;
    e.tick = 0.4;
    for (const g of nahe(a, e.x, e.y, e.r)) treffe(a, world, g, 1, 0, 0, { element: 'feuer', nach: true, farbe: '#ff8a30' });
    a.teilchen.push({ x: e.x + (a.zufall() - 0.5) * 0.6, y: e.y, vx: 0, vy: -2, farbe: e.gold ? '#ffe27a' : '#ff8a30', t: 0, dauer: 0.4, fall: -0.2 });
  },
  echo(a, world, e) {
    if (e.knall || e.t < 0.22) return;
    e.knall = true;
    for (const g of e.ziele) {
      if (!a.gegner.includes(g)) continue;
      const [gx, gy] = a._mitte(g);
      treffe(a, world, g, e.schaden, Math.cos(e.winkel), Math.sin(e.winkel), { stark: true, farbe: '#c8e8ff' });
      a.effekte.push({ art: 'strahl', x: gx - Math.cos(e.winkel + 0.8) * 0.9, y: gy - Math.sin(e.winkel + 0.8) * 0.9, w: e.winkel + 0.8, l: 1.8, t: 0, dauer: 0.25, farbe: '#c8e8ff' });
    }
    a.ton('schlag3');
  },
  sternherz(a, world, e, dt) {
    if (e.knall) return;
    e.x += e.vx * dt; e.y += e.vy * dt;
    e.r = Math.min(0.9, 0.3 + e.t * 1.6);
    ziehen(a, e.x, e.y, 2.8, 3.2);
    e.strahl -= dt;
    if (e.strahl <= 0) {
      e.strahl = 0.15;
      let best = null, nah = 2.8;
      for (const g of a.gegner) { const [gx, gy] = a._mitte(g); const d = Math.hypot(gx - e.x, gy - e.y); if (d < nah) { nah = d; best = g; } }
      if (best) { const [gx, gy] = a._mitte(best); a.blitze.push({ x1: e.x, y1: e.y, x2: gx, y2: gy, t: 0 }); treffe(a, world, best, 1, gx - e.x, gy - e.y, { farbe: '#ffe27a', ohneStopp: true, sanft: true, kette: true }); }
    }
    a.teilchen.push({ x: e.x + (a.zufall() - 0.5) * e.r, y: e.y + (a.zufall() - 0.5) * e.r, vx: -e.vx * 0.3, vy: -e.vy * 0.3, farbe: a.zufall() < 0.5 ? '#ffe27a' : '#b0e0ff', t: 0, dauer: 0.35, fall: 0 });
    const beruehrt = a.gegner.some((g) => { const [gx, gy] = a._mitte(g); return Math.hypot(gx - e.x, gy - e.y) < e.r + (g.boss ? 0.8 : 0.35); });
    const tile = world.tileAt?.(Math.floor(e.x), Math.floor(e.y));
    const wand = !tile || (tile.solid && tile.name !== 'water' && !tile.ledge && !tile.hazard);
    if (!beruehrt && !wand && e.t < 1.4) return;
    e.knall = true; e.weg = true;
    flaeche(a, world, e.x, e.y, 2.7, e.schaden, { meister: true, farbe: '#ffe27a' });
    explosion(a, e.x, e.y, 2.7, ['#ffe27a', '#80c8ff'], 44, false);
    for (let i = 0; i < 10; i++) a.effekte.push({ art: 'strahl', x: e.x, y: e.y, w: (i / 10) * Math.PI * 2 + 0.3, l: 3, t: 0, dauer: 0.45, farbe: i % 2 ? '#ffffff' : '#ffe27a' });
    saeule(a, e.x, e.y, '#fff6d0', 1.1, 0.6);
    a.runen.push({ x: e.x, y: e.y, t: 0, dauer: 1.3, r: 2.8, farbe: '#ffd040' });
    blitzlicht(a, 0.6); a.wackeln = Math.max(a.wackeln, 0.5); a.stopp = Math.max(a.stopp, 0.14);
    schneiden(a, world, e.x, e.y, 2.7);
    a.ton('donner');
  },
  krater(a, world, e, dt) {
    e.tick -= dt;
    if (e.tick > 0) return;
    e.tick = 0.5;
    for (const g of nahe(a, e.x, e.y, e.r)) treffe(a, world, g, 1, 0, 0, { element: 'feuer', nach: true, farbe: '#ff6a20' });
    for (let i = 0; i < 3; i++) a.teilchen.push({ x: e.x + (a.zufall() - 0.5) * e.r * 1.6, y: e.y + (a.zufall() - 0.5) * e.r, vx: 0, vy: -1.8, farbe: i ? '#ff6a20' : '#ffd060', t: 0, dauer: 0.5, fall: -0.15 });
  },
  splitter(a, world, e) {
    if (e.t < e.dauer * 0.7 || e.knall) return;
    e.knall = true;
    for (let i = 0; i < 7; i++) {
      const w = e.w0 + (i / 7) * Math.PI * 2;
      const sx = e.x + Math.cos(w) * e.r, sy = e.y + Math.sin(w) * e.r * 0.8;
      for (const g of nahe(a, sx, sy, 0.8)) { if (e.getroffen.has(g)) continue; e.getroffen.add(g); treffe(a, world, g, 1, Math.cos(w), Math.sin(w), { element: 'feuer', farbe: '#ffb050', ohneStopp: true }); }
      a.ringe.push({ x: sx, y: sy, t: 0, dauer: 0.22, gross: 0.6, farbe: '#ffb050' });
    }
  },
  weltenbrecher(a, world, e) {
    if (e.knall || e.t < e.fall) return;
    e.knall = true;
    flaeche(a, world, e.x, e.y, 1.6, e.schaden, { meister: true, element: 'feuer', farbe: '#ffd060' });
    flaeche(a, world, e.x, e.y, e.r, Math.ceil(e.schaden / 2), { meister: true, farbe: '#ff8a30' });
    explosion(a, e.x, e.y, e.r, ['#ff6a20', '#ffd060'], 56);
    for (let i = 0; i < 4; i++) a.ringe.push({ x: e.x, y: e.y, t: -0.1 - i * 0.08, dauer: 0.6, gross: e.r * (0.9 + i * 0.3), farbe: i % 2 ? '#ffffff' : '#ff8a30' });
    saeule(a, e.x, e.y, '#ffd8a0', 1.6, 0.8);
    a.effekte.push({ art: 'krater', x: e.x, y: e.y, t: 0, dauer: 2.6, r: 2.2, tick: 0.4, gross: true });
    blitzlicht(a, 0.75); a.wackeln = Math.max(a.wackeln, 0.7); a.stopp = Math.max(a.stopp, 0.18);
    schneiden(a, world, e.x, e.y, e.r);
    a.ton('donner'); a.ton('krach');
  },
  riss(a, world, e) {
    if (e.knall || e.t < e.zuend) return;
    e.knall = true;
    flaeche(a, world, e.x, e.y, e.r, e.schaden, { farbe: '#e0a0ff' });
    explosion(a, e.x, e.y, e.r, ['#b040ff', '#ff4ad0'], 20, false);
    a.ton('krach');
  },
  weltriss(a, world, e, dt) {
    const dx = e.x1 - e.x0, dy = e.y1 - e.y0, l = Math.hypot(dx, dy) || 1;
    if (e.t < 0.35) {                                                     // Gegner werden zum Riss gezogen
      for (const g of a.gegner) {
        if (g.boss) continue;
        const [gx, gy] = a._mitte(g);
        const f = Math.max(0, Math.min(1, ((gx - e.x0) * dx + (gy - e.y0) * dy) / (l * l)));
        const qx = e.x0 + dx * f, qy = e.y0 + dy * f, d = Math.hypot(gx - qx, gy - qy);
        if (d < 2.5 && d > 0.3) { g.vx = -((gx - qx) / d) * 4; g.vy = -((gy - qy) / d) * 4; }
      }
    }
    if (e.saeulen || e.t < 0.35) return;
    e.saeulen = true;
    for (let i = 0; i <= 7; i++) {
      const f = i / 7, sx = e.x0 + dx * f, sy = e.y0 + dy * f;
      a.effekte.push({ art: 'saeule', x: sx, y: sy, t: -i * 0.08, dauer: 0.6, farbe: i % 2 ? '#e0a0ff' : '#ffffff', breite: 0.7 });
      for (const g of nahe(a, sx, sy, 1)) { if (e.getroffen.has(g)) continue; e.getroffen.add(g); const [gx, gy] = a._mitte(g); treffe(a, world, g, e.schaden, gx - sx, gy - sy, { meister: true, stark: true, farbe: '#e0a0ff' }); }
    }
    blitzlicht(a, 0.45); a.wackeln = Math.max(a.wackeln, 0.45);
    a.ton('donner');
  },
};

/** Jedes Bild: Effekte wirken lassen, Bildschirm-Blitz und Abdunkeln abklingen, Teilchen begrenzen, Meister-Aura. */
export function effekteTick(a, world, dt) {
  blitzAbklingen(a, dt);
  a.grau = Math.max(0, (a.grau ?? 0) - dt * 3.2);
  a.zoom = Math.max(0, (a.zoom ?? 0) - dt * 0.25);
  a.sterneT = Math.max(0, (a.sterneT ?? 0) - dt);
  a.himmelRiss = Math.max(0, (a.himmelRiss ?? 0) - dt);
  if (a.kunstHimmel && (a.kunstHimmel.t += dt) > a.kunstHimmel.dauer) a.kunstHimmel = null;
  if (a.banner && (a.banner.t += dt) > 1.1) a.banner = null;
  if ((a.dunkelT ?? 0) > 0) a.dunkelT -= dt; else a.dunkel = Math.max(0, (a.dunkel ?? 0) - dt * 1.4);
  for (const e of a.effekte) {
    e.t += dt;
    if (e.t < 0) continue;
    try { TICK[e.art]?.(a, world, e, dt); }
    catch (err) {                                                          // ein kaputter Effekt verschwindet, statt jedes Bild erneut abzustürzen
      e.weg = true;
      if (typeof document === 'undefined') throw err;                      // in den Tests (Node) soll der Fehler auffallen
      console.error(`Effekt ${e.art}:`, err);
    }
  }
  a.effekte = a.effekte.filter((e) => e.t < e.dauer && !e.weg);
  meisterAura(a, dt);
  if (a.teilchen.length > TEILCHEN_MAX) a.teilchen.splice(0, a.teilchen.length - TEILCHEN_MAX);
}
