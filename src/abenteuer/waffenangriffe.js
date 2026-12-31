// Y-Angriffe: zwei eigene Angriffe je Waffe (Daten: data/abenteuer/waffenangriffe.js).
// Y antippen = Standardangriff (Krieger) / gezielter Zauber (Magier), Y halten = Spezialangriff / Flächenzauber.
// Farben, Element und Spur-Teilchen kommen von der Waffe: eine Frostklinge friert ein, eine Flammenklinge brennt, ein Blitzstab springt weiter.
// Laufende Angriffe (Klingensturm, Sog, Regen, Beben …) stehen in a.yWirk und laufen in yTick() weiter.

import { angriffeVon, Y_WERTE } from '../../data/abenteuer/waffenangriffe.js';
import { explosion, saeule, stufenSchaden, blitzlicht } from './stufen.js';
import { spurTeilchen } from './waffenkunst.js';

const KRIEGER_WEITE = 5;     // so weit sucht der Krieger nach einem Ziel
const MAGIER_WEITE = 8;      // so weit zielt der Magier

/** Welche Angriffe die ausgerüstete Waffe hat. */
export function yAngriffe(a) { const w = a.waffe(); return angriffeVon(w.id, a.klasse()); }

/** Schaden: wächst mit der Stufe der Waffenkraft und dem Bonus der Waffe. */
function wucht(a, spez) {
  const st = a.kraft(a.klasse() === 'magier' ? 'kugel' : 'schlag');
  const s = stufenSchaden(st);
  return spez ? 5 + s * 2 + Math.round(a._bonus() * 1.5) : 3 + Math.round(s * 1.5) + a._bonus();
}

/** Ein Angriff = ein „Wurf“: merkt sich, wen er schon wie stark getroffen hat (Boss-Deckel, Heilen). */
function neuerWurf(a, def, spez) {
  const w = a.waffe();
  return { def, spez, w, element: w.element, farben: w.farben, spur: w.spur ?? ['funke', w.farben[0], w.farben[1]], getroffen: new Set(), boss: new Map(), geheilt: false, schaden: wucht(a, spez) };
}

/** Trifft einen Gegner. Große Bosse verlieren durch einen Spezialangriff höchstens Y_WERTE.bossAnteil ihres Lebens. */
function hau(a, world, wurf, g, schaden, vonX, vonY, o = {}) {
  if (!a.gegner.includes(g)) return false;
  if (g.boss && (g.kpMax ?? 0) >= 30 && wurf.spez) {
    const schon = wurf.boss.get(g) ?? 0, rest = Math.ceil(g.kpMax * Y_WERTE.bossAnteil) - schon;
    if (rest <= 0) return false;
    schaden = Math.min(schaden, rest);
    wurf.boss.set(g, schon + schaden);
  }
  const [gx, gy] = a._mitte(g);
  a._gegnerGetroffen(world, g, Math.max(1, Math.round(schaden)), gx - vonX, gy - vonY, { element: wurf.element, farbe: wurf.farben[1], stark: true, ...o });
  if (wurf.def.heilen && !wurf.geheilt && a.herzen && a.herzen.hp > 0 && a.herzen.hp < a.herzen.max) { a.herzen.hp++; wurf.geheilt = true; a._heilFunken?.(a._spieler); }
  return true;
}

/** Gegner im Umkreis r. */
function imKreis(a, x, y, r) {
  return a.gegner.filter((g) => { const [gx, gy] = a._mitte(g); return Math.hypot(gx - x, gy - y) <= r + (g.boss ? 0.6 : 0); });
}
/** Nächste Gegner (lebend), sortiert nach Abstand. */
function naechste(a, x, y, weite, n = 1) {
  return a.gegner.filter((g) => g.kp > 0).map((g) => { const [gx, gy] = a._mitte(g); return [g, Math.hypot(gx - x, gy - y)]; })
    .filter(([, d]) => d <= weite).sort((p, q) => p[1] - q[1]).slice(0, n).map(([g]) => g);
}
/** Betäuben (Sterne über dem Kopf). Bosse nur kurz. */
function betaeube(g, s) {
  const t = g.boss ? s * 0.35 : s;
  g.benommen = Math.max(g.benommen ?? 0, t); g.ko = Math.max(g.ko ?? 0, t);
}

/**
 * Y losgelassen: Angriff auslösen. spez = Y lange genug gehalten.
 * Gibt true zurück, wenn etwas passiert ist (sonst: Abklingzeit läuft noch).
 */
export function yAngriff(a, world, spez) {
  const def = yAngriffe(a)[spez ? 'spez' : 'std'];
  const p = world.p;
  const [px, py] = a._mitte(p);
  const magier = a.klasse() === 'magier';
  const winkel = a._anvisieren(p, px, py, magier ? MAGIER_WEITE : KRIEGER_WEITE);
  const wurf = neuerWurf(a, def, spez);
  a.zahlen.push({ x: px, y: py - 1, n: def.name, t: 0, farbe: wurf.farben[1], vx: 0 });   // Name des Angriffs kurz über der Figur
  a.wurf = { t: 0, winkel, gross: spez };
  const f = FORMEN[def.form];
  if (f) f(a, world, wurf, px, py, winkel);
  a.wackeln = Math.max(a.wackeln, spez ? 0.2 : 0.1);
  a.ton(spez ? 'wirbel' : magier ? 'zauber' : 'schlag3');
  return true;
}

// ---------- Formen ----------
const FORMEN = {
  // Krieger, Standard: Klingenwelle fliegt nach vorn und durchschneidet alles (doppelt so groß wie die Schwertwelle)
  sichel(a, world, wurf, px, py, winkel) {
    for (const d of [0, -0.22, 0.22]) {
      const gross = d === 0 ? 1.9 : 1.2;
      a.geschosse.push({ art: 'welle', x: px + Math.cos(winkel + d) * 0.6, y: py + Math.sin(winkel + d) * 0.6, vx: Math.cos(winkel + d) * 10, vy: Math.sin(winkel + d) * 10, winkel: winkel + d, t: 0, r: 0.5 * gross, gross, rang: 2, dauer: 0.5, schaden: d === 0 ? wurf.schaden : Math.ceil(wurf.schaden * 0.5), element: wurf.element, farbe: wurf.farben, getroffen: wurf.getroffen, spur: true });
    }
    spurTeilchen(a, px + Math.cos(winkel) * 0.8, py + Math.sin(winkel) * 0.8, wurf.spur, 10, { tempo: 3, streu: 0.4 });
  },
  // Krieger, Standard: Ausfallstoß durch eine Reihe von Gegnern (2,8 Felder)
  stoss(a, world, wurf, px, py, winkel) {
    a.schub.x += Math.cos(winkel) * 7; a.schub.y += Math.sin(winkel) * 7;
    a.yWirk.push({ art: 'stoss', wurf, t: 0, dauer: 0.16, x: px, y: py, winkel, laenge: 2.8 });
  },
  // Krieger, Standard: drei Erdstöße laufen nach vorn
  beben(a, world, wurf, px, py, winkel) {
    for (let i = 0; i < 3; i++) a.yWirk.push({ art: 'stossErde', wurf, t: -i * 0.1, x: px + Math.cos(winkel) * (1.1 + i * 1.05), y: py + Math.sin(winkel) * (1.1 + i * 1.05), r: 0.85 + i * 0.12, schaden: wurf.schaden });
  },
  // Krieger, Spezial: Klingen kreisen 0,9 s um dich, dann fliegen sie in einem großen Knall auseinander
  sturm(a, world, wurf, px, py) {
    a.yWirk.push({ art: 'sturm', wurf, t: 0, dauer: 0.9, takt: 0, r: 1.7 });
    a.ringe.push({ x: px, y: py, t: 0, dauer: 0.35, gross: 1.8, farbe: wurf.farben[0] });
  },
  // Krieger, Spezial: eine riesige Klinge stürzt auf das Ziel, betäubt 1 Sekunde
  sturz(a, world, wurf, px, py, winkel) {
    const z = naechste(a, px, py, KRIEGER_WEITE + 1)[0];
    const [zx, zy] = z ? a._mitte(z) : [px + Math.cos(winkel) * 2.5, py + Math.sin(winkel) * 2.5];
    a.yWirk.push({ art: 'sturz', wurf, t: 0, dauer: 0.42, x: zx, y: zy, r: 2.4 });
    saeule(a, zx, zy, wurf.farben[1], 0.5, 0.5);
  },
  // Krieger, Spezial: Säulen schießen unter bis zu fünf Gegnern hoch, nacheinander
  saeulen(a, world, wurf, px, py, winkel) {
    const ziele = naechste(a, px, py, KRIEGER_WEITE + 1.5, 5);
    if (!ziele.length) for (let i = 0; i < 3; i++) a.yWirk.push({ art: 'saeule', wurf, t: -i * 0.12, x: px + Math.cos(winkel) * (1.5 + i * 1.2), y: py + Math.sin(winkel) * (1.5 + i * 1.2) });
    ziele.forEach((g, i) => { const [gx, gy] = a._mitte(g); a.yWirk.push({ art: 'saeule', wurf, t: -i * 0.12, x: gx, y: gy, g }); });
  },

  // Magier, gezielt: Lanze durchbohrt alles auf dem Weg
  lanze(a, world, wurf, px, py, winkel) {
    a.geschosse.push({ art: 'welle', x: px + Math.cos(winkel) * 0.5, y: py + Math.sin(winkel) * 0.5, vx: Math.cos(winkel) * 15, vy: Math.sin(winkel) * 15, winkel, t: 0, r: 0.55, gross: 1.4, rang: 3, dauer: 0.6, schaden: wurf.schaden + 1, element: wurf.element, farbe: wurf.farben, getroffen: wurf.getroffen, spur: true });
    a.schub.x -= Math.cos(winkel) * 3; a.schub.y -= Math.sin(winkel) * 3;
    saeule(a, px, py, wurf.farben[0], 0.35, 0.3);
  },
  // Magier, gezielt: Strahl bis zum Ziel, trifft alles auf der Linie
  strahl(a, world, wurf, px, py, winkel) {
    const z = naechste(a, px, py, MAGIER_WEITE)[0];
    const [zx, zy] = z ? a._mitte(z) : [px + Math.cos(winkel) * 5, py + Math.sin(winkel) * 5];
    const l = Math.hypot(zx - px, zy - py) || 1;
    for (const g of [...a.gegner]) {                                    // alles in 0,55 Feldern Abstand zur Linie
      const [gx, gy] = a._mitte(g);
      const t = Math.max(0, Math.min(1, ((gx - px) * (zx - px) + (gy - py) * (zy - py)) / (l * l)));
      if (Math.hypot(gx - (px + (zx - px) * t), gy - (py + (zy - py) * t)) <= 0.55 + (g.boss ? 0.5 : 0)) hau(a, world, wurf, g, wurf.schaden + 1, px, py);
    }
    for (let i = 0; i < 3; i++) a.blitze.push({ x1: px, y1: py, x2: zx, y2: zy, t: -i * 0.04 });
    for (let s = 0; s <= l; s += 0.35) spurTeilchen(a, px + ((zx - px) * s) / l, py + ((zy - py) * s) / l, wurf.spur, 1, { tempo: 0.8, dauer: 0.35, streu: 0.15 });
    explosion(a, zx, zy, 0.9, wurf.farben, 12, false);
    blitzlicht(a, 0.12);
  },
  // Magier, gezielt: Bombe fliegt im Bogen und explodiert (wie der Felsbrocken, aber kleiner und in Stabfarbe)
  bombe(a, world, wurf, px, py, winkel) {
    const z = naechste(a, px, py, MAGIER_WEITE)[0];
    const [zx, zy] = z ? a._mitte(z) : [px + Math.cos(winkel) * 3.5, py + Math.sin(winkel) * 3.5];
    a.geschosse.push({ art: 'fels', vonX: px, vonY: py - 0.2, x: px, y: py, nachX: zx, nachY: zy, t: 0, radius: 1.5, schaden: wurf.schaden + 2, element: wurf.element, farbe: wurf.farben, gross: 2, rang: 2, stufe: 10 });
  },
  // Magier, Fläche: Nova, drei Ringe laufen von dir weg
  nova(a, world, wurf, px, py) {
    for (let i = 0; i < 3; i++) a.yWirk.push({ art: 'ring', wurf, t: -i * 0.14, x: px, y: py, r: 1.7 + i * 1, schaden: i === 0 ? wurf.schaden : Math.ceil(wurf.schaden * 0.6) });
    blitzlicht(a, 0.2);
  },
  // Magier, Fläche: Einschläge prasseln rund um das Ziel
  regen(a, world, wurf, px, py, winkel) {
    const z = naechste(a, px, py, MAGIER_WEITE)[0];
    const [zx, zy] = z ? a._mitte(z) : [px + Math.cos(winkel) * 3.5, py + Math.sin(winkel) * 3.5];
    for (let i = 0; i < 9; i++) {
      const w = a.zufall() * Math.PI * 2, d = i === 0 ? 0 : 0.6 + a.zufall() * 1.8;
      a.yWirk.push({ art: 'einschlag', wurf, t: -i * 0.1, x: zx + Math.cos(w) * d, y: zy + Math.sin(w) * d * 0.8, r: 0.95, schaden: Math.ceil(wurf.schaden * 0.55) });
    }
  },
  // Magier, Fläche: Wirbel zieht alles zusammen, dann großer Knall
  sog(a, world, wurf, px, py, winkel) {
    const z = naechste(a, px, py, MAGIER_WEITE)[0];
    const [zx, zy] = z ? a._mitte(z) : [px + Math.cos(winkel) * 3.5, py + Math.sin(winkel) * 3.5];
    a.yWirk.push({ art: 'sog', wurf, t: 0, dauer: 1.1, takt: 0, x: zx, y: zy, r: 3 });
  },
};

// ---------- laufende Angriffe ----------
/** Jedes Bild: laufende Y-Angriffe weiterführen. */
export function yTick(a, world, dt) {
  const [px, py] = a._spieler ? a._mitte(a._spieler) : [0, 0];
  for (const e of a.yWirk) {
    e.t += dt;
    if (e.t < 0) continue;
    const { wurf } = e;
    switch (e.art) {
      case 'stoss': {                                                   // Linie vor der Figur, einmal je Gegner
        const [sx, sy] = a._spieler ? a._mitte(a._spieler) : [e.x, e.y];
        for (const g of [...a.gegner]) {
          if (wurf.getroffen.has(g)) continue;
          const [gx, gy] = a._mitte(g);
          const vx = Math.cos(e.winkel), vy = Math.sin(e.winkel);
          const t = (gx - sx) * vx + (gy - sy) * vy, q = Math.abs((gx - sx) * vy - (gy - sy) * vx);
          if (t < -0.3 || t > e.laenge || q > 0.7 + (g.boss ? 0.5 : 0)) continue;
          wurf.getroffen.add(g);
          hau(a, world, wurf, g, wurf.schaden, sx, sy);
        }
        spurTeilchen(a, sx + Math.cos(e.winkel) * 1.6, sy + Math.sin(e.winkel) * 1.6, wurf.spur, 2, { tempo: 2.5, streu: 0.5, vx: Math.cos(e.winkel) * 4, vy: Math.sin(e.winkel) * 4 });
        if (e.t >= e.dauer) e.weg = true;
        break;
      }
      case 'stossErde':
      case 'einschlag': {                                               // ein Einschlag: einmal treffen, Staub und Ring
        for (const g of imKreis(a, e.x, e.y, e.r)) {
          if (e.art === 'stossErde') { if (wurf.getroffen.has(g)) continue; wurf.getroffen.add(g); }   // Beben: jeder Gegner nur einmal
          hau(a, world, wurf, g, e.schaden, e.x, e.y, { sanft: e.art === 'einschlag' });
        }
        explosion(a, e.x, e.y, e.r, wurf.farben, e.art === 'einschlag' ? 8 : 14, e.art === 'stossErde');
        spurTeilchen(a, e.x, e.y - 0.2, wurf.spur, 5, { tempo: 2.5, vy: -1.5, streu: e.r * 0.6 });
        if (e.art === 'einschlag') saeule(a, e.x, e.y, wurf.farben[1], 0.3, 0.3);
        a.wackeln = Math.max(a.wackeln, 0.12);
        a.ton(e.art === 'einschlag' ? 'treffer' : 'rumms');
        e.weg = true;
        break;
      }
      case 'saeule': {
        const [x, y] = e.g && a.gegner.includes(e.g) ? a._mitte(e.g) : [e.x, e.y];
        saeule(a, x, y, wurf.farben[0], 0.6, 0.55);
        for (const g of imKreis(a, x, y, 1.1)) { hau(a, world, wurf, g, wurf.schaden, x, y + 0.5); betaeube(g, 0.4); }
        explosion(a, x, y, 1.1, wurf.farben, 14, false);
        a.ton('rumms');
        e.weg = true;
        break;
      }
      case 'ring': {                                                    // Nova: ein Ring um die Figur
        for (const g of imKreis(a, px, py, e.r)) if (!wurf.getroffen.has(g)) { wurf.getroffen.add(g); hau(a, world, wurf, g, e.schaden, px, py); }
        for (let i = 0; i < 3; i++) a.ringe.push({ x: px, y: py, t: -i * 0.05, dauer: 0.35, gross: e.r * (0.8 + i * 0.25), farbe: i === 1 ? '#ffffff' : wurf.farben[i % 2] });
        for (let i = 0; i < 18; i++) { const w = (i / 18) * Math.PI * 2; spurTeilchen(a, px + Math.cos(w) * e.r, py + Math.sin(w) * e.r * 0.7, wurf.spur, 1, { tempo: 1, dauer: 0.4, streu: 0.1 }); }
        a.ton('wirbel');
        e.weg = true;
        break;
      }
      case 'sturm': {                                                   // Klingen kreisen, treffen 5× in der Sekunde
        const n = 6, dreh = e.t * 9;
        for (let i = 0; i < n; i++) {
          const w = dreh + (i / n) * Math.PI * 2;
          spurTeilchen(a, px + Math.cos(w) * e.r, py + Math.sin(w) * e.r * 0.75, wurf.spur, 1, { tempo: 0.3, dauer: 0.22, streu: 0.08 });
          a.teilchen.push({ x: px + Math.cos(w) * e.r, y: py + Math.sin(w) * e.r * 0.75, vx: -Math.sin(w) * 3, vy: Math.cos(w) * 2, farbe: i % 2 ? '#ffffff' : wurf.farben[0], t: 0, dauer: 0.12, fall: 0, gross: 3, hell: true });
        }
        e.takt += dt;
        if (e.takt >= 0.2) {
          e.takt = 0;
          for (const g of imKreis(a, px, py, e.r + 0.4)) hau(a, world, wurf, g, Math.ceil(wurf.schaden * 0.35), px, py, { sanft: true, ohneStopp: true });
          a.ton('schlag');
        }
        if (e.t >= e.dauer) {                                           // Schluss: großer Knall
          for (const g of imKreis(a, px, py, 2.9)) { hau(a, world, wurf, g, wurf.schaden, px, py); betaeube(g, 0.6); }
          explosion(a, px, py, 2.9, wurf.farben, 30, false);
          blitzlicht(a, 0.25);
          a.wackeln = Math.max(a.wackeln, 0.35);
          a.ton('boss');
          e.weg = true;
        }
        break;
      }
      case 'sturz': {                                                   // Klinge fällt (Bild: Lichtsäule), dann Einschlag
        if (Math.floor(e.t * 30) !== Math.floor((e.t - dt) * 30)) spurTeilchen(a, e.x + (a.zufall() - 0.5) * 0.5, e.y - 3 + e.t * 7, wurf.spur, 2, { tempo: 0.5, vy: 6, dauer: 0.25 });
        if (e.t >= e.dauer) {
          for (const g of imKreis(a, e.x, e.y, e.r)) { hau(a, world, wurf, g, wurf.schaden + 2, e.x, e.y); betaeube(g, 1); }
          explosion(a, e.x, e.y, e.r, wurf.farben, 32, true);
          saeule(a, e.x, e.y, '#ffffff', 0.9, 0.5);
          for (let i = 0; i < 4; i++) a.ringe.push({ x: e.x, y: e.y, t: -i * 0.07, dauer: 0.45, gross: e.r * (0.6 + i * 0.3), farbe: i % 2 ? '#ffffff' : wurf.farben[0] });
          blitzlicht(a, 0.3);
          a.wackeln = Math.max(a.wackeln, 0.45);
          a.stopp = Math.max(a.stopp, 0.12);
          a.ton('meteor');
          e.weg = true;
        }
        break;
      }
      case 'sog': {                                                     // Wirbel: zieht, trifft 4× in der Sekunde, dann Knall
        for (const g of imKreis(a, e.x, e.y, e.r)) {
          if (g.boss) continue;
          const [gx, gy] = a._mitte(g), d = Math.hypot(gx - e.x, gy - e.y);
          if (d > 0.4) { g.vx = -((gx - e.x) / d) * 5; g.vy = -((gy - e.y) / d) * 5; }
          g.benommen = Math.max(g.benommen ?? 0, 0.15);
        }
        for (let i = 0; i < 3; i++) {
          const w = e.t * 7 + i * 2.1, d = e.r * (1 - ((e.t * 1.5 + i * 0.33) % 1));
          spurTeilchen(a, e.x + Math.cos(w) * d, e.y + Math.sin(w) * d * 0.7, wurf.spur, 1, { tempo: 0.4, dauer: 0.3, streu: 0.1 });
        }
        if (Math.floor(e.t * 3) !== Math.floor((e.t - dt) * 3)) a.ringe.push({ x: e.x, y: e.y, t: 0, dauer: 0.4, gross: e.r, farbe: wurf.farben[0] });
        e.takt += dt;
        if (e.takt >= 0.25) { e.takt = 0; for (const g of imKreis(a, e.x, e.y, e.r * 0.6)) hau(a, world, wurf, g, Math.ceil(wurf.schaden * 0.3), e.x, e.y, { sanft: true, ohneStopp: true }); }
        if (e.t >= e.dauer) {
          for (const g of imKreis(a, e.x, e.y, 2.3)) hau(a, world, wurf, g, wurf.schaden, e.x, e.y);
          explosion(a, e.x, e.y, 2.3, wurf.farben, 30, false);
          blitzlicht(a, 0.25);
          a.wackeln = Math.max(a.wackeln, 0.35);
          a.ton('boss');
          e.weg = true;
        }
        break;
      }
      default: e.weg = true;
    }
  }
  a.yWirk = a.yWirk.filter((e) => !e.weg);
}

/** Fortschritt fürs Knopf-Bild: 0..1 Laden, Abklingzeiten. */
export function yAnzeige(a) {
  return { laden: a.yDruck ? Math.min(1, a.yDruck.t / Y_WERTE.laden) : 0, spezBereit: (a.ySpezPause ?? 0) <= 0, stdBereit: (a.yPause ?? 0) <= 0 };
}

export { Y_WERTE };
