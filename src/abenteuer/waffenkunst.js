// Meisterkünste der Waffen: jede Waffe hat ihren eigenen Meisterangriff (voll aufgeladen auf Stufe 20).
// Eine Meisterkunst ist ein kleiner Ablauf aus Bausteinen (data/abenteuer/waffenkunst.js), jeder Baustein ist ein Effekt
// in a.effekte mit art 'k_…'. Hier steht, was sie bewirken; wie sie aussehen: src/abenteuer/waffenkunstbild.js.
// Dazu die Spur-Teilchen jeder Waffe beim normalen Schlag und hinter der Arkankugel.

import { kunstVon } from '../../data/abenteuer/waffenkunst.js';
import { TICK, treffe as treffeEinzeln, explosion, saeule, abdunkeln, blitzlicht, meisterBereit, meisterNutzen, stufenSchaden } from './stufen.js';

/** Eine Meisterkunst nimmt einem großen Boss insgesamt höchstens diesen Anteil ab (viele kleine Treffer zählen zusammen). */
const BOSS_TOPF = 0.3;
/** Treffer wie in stufen.js, dazu ein Schadens-Topf je Boss: sonst würden Strahlen und Schwärme ihn mit vielen gedeckelten Treffern umhauen. */
function treffe(a, world, g, schaden, rx, ry, o = {}) {
  if (!g.boss || (g.kpMax ?? 0) < 30) return treffeEinzeln(a, world, g, schaden, rx, ry, o);
  if (!(a.time - (g._kunstT ?? -99) < 4)) { g._kunstT = a.time; g._kunstSchaden = 0; }   // neue Meisterkunst: neuer Topf (Abklingzeit ist länger als 4 s)
  const rest = Math.ceil(g.kpMax * BOSS_TOPF) - g._kunstSchaden;
  if (rest <= 0) return;
  const vor = g.kp;
  treffeEinzeln(a, world, g, Math.min(schaden, rest), rx, ry, o);
  g._kunstSchaden += Math.max(0, vor - g.kp);
}
/** Trifft alles im Umkreis r (wie flaeche in stufen.js, aber mit dem Boss-Topf). */
function flaeche(a, world, x, y, r, schaden, o = {}) {
  for (const g of nahe(a, x, y, r)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, schaden, gx - x, gy - y, { stark: true, ...o }); }
}

const ELEMENT = { eis: 'eis', feuer: 'feuer', gift: 'gift', blitz: 'blitz', schwert: null, stahl: null, blut: null, muenze: null, stern: 'stern', feder: 'feuer', knochen: 'wucht', erde: 'wucht', kristall: null, galaxie: 'stern', seele: null, ranke: 'gift', schlund: 'feuer', schneesturm: 'eis', tornado: 'blitz', schwarzloch: 'stern', prisma: null, laser: 'feuer', himmel: 'blitz' };
const dmg = (e, teiler = 1) => Math.max(1, Math.round((e.basis * e.anteil) / teiler));
Object.assign(ELEMENT, { gruft: 'wucht', grab: 'wucht', lava: 'feuer', sternklinge: 'stern' });   // Unterarten der Krieger-Künste
/** Element eines Bausteins: aus den Werten (element) oder aus der Unterart. */
const elem = (e) => e.werte?.element ?? ELEMENT[e.ding] ?? undefined;
const takt = (e, dt, n) => Math.floor(e.t * n) !== Math.floor((e.t - dt) * n);   // n-mal je Sekunde wahr
const KRIEGER_REGEN = new Set(['schwert', 'blut', 'muenze', 'knochen', 'sternklinge']);   // Regen der Krieger: der letzte Einschlag kracht
const WUCHT_WELLE = new Set(['erde', 'stahl', 'gruft']);                    // Wellen der Krieger: beginnen mit Trefferstopp

/** Gegner im Umkreis r um (x, y). */
function nahe(a, x, y, r) {
  return a.gegner.filter((g) => { const [gx, gy] = a._mitte(g); return Math.hypot(gx - x, gy - y) <= r + (g.boss ? 0.6 : 0); });
}

/** Einmal je Gegner treffen (e.getroffen merkt sich, wer schon dran war). */
function einmal(a, world, e, x, y, r, schaden, o = {}) {
  for (const g of nahe(a, x, y, r)) {
    if (e.getroffen.has(g)) continue;
    e.getroffen.add(g);
    const [gx, gy] = a._mitte(g);
    treffe(a, world, g, schaden, gx - x, gy - y, { meister: true, stark: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1], ...o });
  }
}

/** Leben zurück (Blutklinge, Vampirstab, Phönixstab). */
function heilen(a, n) {
  const h = a.herzen;
  if (!h || n <= 0 || h.hp >= h.max || a.ohnmacht || h.hp <= 0) return;   // wer umgefallen ist, wird nur vom Mitspieler wiederbelebt
  h.hp = Math.min(h.max, h.hp + n);
  if (a._spieler) a._heilFunken?.(a._spieler);
}

const STEIGT = new Set(['flamme', 'seele', 'blase', 'glut', 'asche', 'schatten', 'irrlicht', 'auge']);   // steigen auf
const SCHWER = new Set(['muenze', 'tropfen', 'knochen', 'splitter', 'juwel', 'hagel', 'totenkopf', 'stahl']);   // fallen schnell
const LEICHT = new Set(['feder', 'blatt', 'flocke', 'eisstern', 'fledermaus', 'mondsichel', 'prisma']);   // schweben
const DUNKLE_FORM = new Set(['knochen', 'tropfen', 'muenze', 'juwel', 'totenkopf', 'fledermaus', 'schatten', 'mondsichel', 'auge']);   // nicht additiv malen (sonst unsichtbar)

/** Funken in der Form der Waffe (Schneeflocken, Münzen, Federn …). */
export function spurTeilchen(a, x, y, spur, n = 1, o = {}) {
  const [form, f0, f1] = spur;
  const steigt = STEIGT.has(form), schwer = SCHWER.has(form), leicht = LEICHT.has(form);
  for (let i = 0; i < n; i++) {
    const w = a.zufall() * Math.PI * 2, v = o.tempo ?? 1.2;
    a.teilchen.push({
      x: x + (a.zufall() - 0.5) * (o.streu ?? 0.3), y: y + (a.zufall() - 0.5) * (o.streu ?? 0.3),
      vx: Math.cos(w) * v + (o.vx ?? 0) + (form === 'regen' ? -0.8 : 0), vy: Math.sin(w) * v + (o.vy ?? 0) - (steigt ? 1.4 : 0) + (form === 'regen' ? 2.5 : 0),
      farbe: a.zufall() < 0.5 ? f0 : f1, t: 0, dauer: (o.dauer ?? 0.45) + a.zufall() * 0.2,
      fall: schwer ? 0.5 : leicht ? 0.08 : -0.1,
      form: form === 'funke' ? undefined : form, dreh: a.zufall() * 6, hell: !DUNKLE_FORM.has(form),
    });
  }
}

/** Spur der aktuellen Waffe. */
export function waffenSpur(a) { return kunstVon(a.waffe().id).spur; }

/**
 * Meisterkunst der Waffe auslösen (Magier: Felswurf mit Meister-Ladung; Krieger: Rundumschlag mit Meister-Ladung).
 * false = diese Waffe hat keine eigene (Startwaffen: Weltenbrecher und Klingensturm laufen wie bisher).
 */
export function meisterkunst(a, world, zx, zy, px, py, winkel, meister) {
  const w = a.waffe();
  const stil = kunstVon(w.id);
  const k = stil.kunst;
  if (!k || k.alt || !k.schritte) return false;
  const id = a.klasse() === 'magier' ? 'fels' : 'wirbel';
  if (!meister || !meisterBereit(a, id)) return false;
  meisterNutzen(a, id, k.name);
  const magier = id === 'fels';
  const [cx, cy] = magier ? [zx, zy] : [px, py];
  const basis = 9 + stufenSchaden(20) + a._bonus();
  const ende = Math.max(...k.schritte.map(([t, , w]) => t + (w?.lang ?? 0))) + 0.2;   // lang: so lange läuft ein Baustein mindestens (Himmel bleibt dunkel)
  a.effekte.push({ art: 'k_plan', x: cx, y: cy, px, py, winkel, t: 0, dauer: ende, schritte: k.schritte.map(([t, b, werte]) => ({ t, b, werte, los: false })), basis, himmel: k.himmel ?? w.farben[3] });
  a.runen.push({ x: cx, y: cy, t: 0, dauer: ende + 0.8, r: 3.2, farbe: k.himmel ?? w.farben[3], runen: 16, gegen: true });
  abdunkeln(a, 0.6, ende + 0.3, cx, cy);
  a.kunstHimmel = { farbe: k.himmel ?? w.farben[3], t: 0, dauer: ende + 0.6 };   // der Himmel färbt sich in der Farbe der Waffe
  a.stopp = Math.max(a.stopp, 0.16);
  blitzlicht(a, 0.3);
  a.ton('meister');
  return true;
}

/** Form eines Riesenhiebs (in Feldern): gerade Schnitte (linien) oder ein Bogen [w0, w1], dazu die Mitte des Treffers. */
function schnittForm(a, p, v) {
  const r = v.r ?? 3, w = p.winkel, linien = [];
  const strich = (wi, l) => linien.push([p.x - Math.cos(wi) * l, p.y - Math.sin(wi) * l * 0.8, p.x + Math.cos(wi) * l, p.y + Math.sin(wi) * l * 0.8]);
  switch (v.ding) {
    case 'kreuz': strich(w + Math.PI / 4, r * 1.15); strich(w - Math.PI / 4, r * 1.15); break;
    case 'stern': for (let i = 0; i < 4; i++) strich(w + (i * Math.PI) / 4, r * 1.05); break;
    case 'riss': strich(w - 1, r * 1.2); break;
    case 'sichel': return { linien, bogen: [w - 1.6, w + 1.6], mitte: [p.x, p.y] };
    case 'sense': return { linien, bogen: v.rueck ? [w + Math.PI * 0.5, w - Math.PI * 1.5] : [w - Math.PI, w + Math.PI], mitte: [p.x, p.y] };   // rueck: zweiter Schwung gegenläufig
    default: {                                                           // hammer, stoss: Risse sternförmig um den Einschlag
      const vorn = v.ding === 'hammer' ? 0.9 : 0, mx = p.x + Math.cos(w) * vorn, my = p.y + Math.sin(w) * vorn * 0.8;
      for (let i = 0; i < 7; i++) { const wi = (i / 7) * Math.PI * 2 + a.zufall() * 0.5, l = r * (0.45 + a.zufall() * 0.3); linien.push([mx, my, mx + Math.cos(wi) * l, my + Math.sin(wi) * l * 0.8]); }
      return { linien, bogen: null, mitte: [mx, my] };
    }
  }
  return { linien, bogen: null, mitte: [p.x, p.y] };
}

/** Zufälliger Punkt auf einem Hieb (Linien oder Bogen) und die Richtung quer dazu: [x, y, quer]. */
function hiebPunkt(a, e) {
  if (e.bogen) { const w = e.bogen[0] + a.zufall() * (e.bogen[1] - e.bogen[0]), R = e.r * (0.8 + a.zufall() * 0.25); return [e.x + Math.cos(w) * R, e.y + Math.sin(w) * R * 0.8, w]; }
  const [x0, y0, x1, y1] = e.linien[Math.floor(a.zufall() * e.linien.length)], q = a.zufall();
  return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2];
}

/** Aufgerissener Boden: Zickzack-Risse entlang des Hiebs, glühen nach und schließen sich (Bild: k_narbe). */
function narbe(a, e, dauer) {
  const zacken = [];
  if (e.bogen) {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const w = e.bogen[0] + ((e.bogen[1] - e.bogen[0]) * i) / 14, R = e.r * (0.92 + (a.zufall() - 0.5) * 0.12); pts.push([e.x + Math.cos(w) * R, e.y + Math.sin(w) * R * 0.8]); }
    zacken.push(pts);
  } else for (const [x0, y0, x1, y1] of e.linien) {
    const pts = [], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
    for (let i = 0; i <= 7; i++) { const q = i / 7, z = i && i < 7 ? (a.zufall() - 0.5) * 0.35 : 0; pts.push([x0 + (x1 - x0) * q + nx * z, y0 + (y1 - y0) * q + ny * z]); }
    zacken.push(pts);
  }
  a.effekte.push({ art: 'k_narbe', x: e.x, y: e.y, t: 0, dauer, zacken, farben: e.farben });
}

// ---------------- Bausteine starten ----------------

const START = {
  regen(a, p, v) {
    const n = v.n ?? 10, r = v.r ?? 2.8, ziele = [];
    if (v.ring) for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2; ziele.push([p.x + Math.cos(w) * r, p.y + Math.sin(w) * r * 0.8]); }
    else {
      for (const g of nahe(a, p.x, p.y, r + 1)) if (ziele.length < Math.ceil(n / 2)) ziele.push(a._mitte(g));   // die Hälfte zielt auf Gegner
      while (ziele.length < n) { const w = a.zufall() * Math.PI * 2, d = Math.sqrt(a.zufall()) * r; ziele.push([p.x + Math.cos(w) * d, p.y + Math.sin(w) * d * 0.8]); }
    }
    const fall = v.ding === 'schwert' || v.ding === 'sternklinge' ? 0.32 : v.ding === 'knochen' ? 0.4 : 0.45;
    const tropfen = ziele.map(([x, y], i) => ({ x, y, t0: v.ring ? i * 0.04 : (i / n) * 0.85 + a.zufall() * 0.08, knall: false, dreh: a.zufall() * 6 }));
    if (v.quelle === 'graeber') tropfen.forEach((d, i) => { const w = ((i % 8) / 8) * Math.PI * 2 + p.winkel, q = v.quelleR ?? 2.4; d.qx = p.x + Math.cos(w) * q; d.qy = p.y + Math.sin(w) * q * 0.8; });   // Knochen springen aus den Gräbern
    if (v.quelle === 'riss') tropfen.forEach((d) => { const w = p.winkel - 1, q = (a.zufall() - 0.5) * 2 * (v.quelleR ?? 3.4); d.qx = p.x + Math.cos(w) * q; d.qy = p.y + Math.sin(w) * q * 0.8; });   // Sternenklingen schießen aus dem Riss
    if (v.quelle) return { tropfen, fall: v.quelle === 'riss' ? 0.3 : 0.55, dauer: Math.max(...tropfen.map((d) => d.t0)) + (v.quelle === 'riss' ? 0.3 : 0.55) + 0.5 };
    return { tropfen, fall, dauer: Math.max(...tropfen.map((d) => d.t0)) + fall + 0.5 };
  },
  stacheln(a, p, v) {
    const r = v.r ?? 3, n = v.n ?? 2, spitzen = [];
    if (v.kreuz) {
      for (let s = 0; s < 4; s++) { const w = p.winkel + (s * Math.PI) / 2; for (let d = 0.7; d <= r; d += 0.55) spitzen.push({ x: p.x + Math.cos(w) * d, y: p.y + Math.sin(w) * d * 0.85, t0: d * 0.09, h: 0.9 + d * 0.12 }); }
    } else if (v.krone) {
      const m = 9; for (let i = 0; i < m; i++) { const w = (i / m) * Math.PI * 2; spitzen.push({ x: p.x + Math.cos(w) * r, y: p.y + Math.sin(w) * r * 0.8, t0: i * 0.04, h: 2.2 }); }
    } else if (v.ding === 'grab') {                                      // Grabsteine im Kreis, jeder kippt etwas und zerbirst
      for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2 + p.winkel; spitzen.push({ x: p.x + Math.cos(w) * r, y: p.y + Math.sin(w) * r * 0.8, t0: i * 0.05, h: 1.3, kipp: (a.zufall() - 0.5) * 0.5 }); }
    } else {
      for (let ring = 0; ring < n; ring++) {
        const rr = (r * (ring + 1)) / n, m = Math.max(6, Math.round((Math.PI * 2 * rr) / (v.gross ? 0.95 : 0.75)));   // große Zacken sind breiter: etwas weiter auseinander (iPhone: sonst 60 Zacken auf einmal)
        for (let i = 0; i < m; i++) { const w = (i / m) * Math.PI * 2 + ring * 0.3; spitzen.push({ x: p.x + Math.cos(w) * rr, y: p.y + Math.sin(w) * rr * 0.8, t0: ring * 0.28 + a.zufall() * 0.05, h: (v.gross ? 1.5 : 1) * (0.8 + a.zufall() * 0.5) }); }
      }
    }
    for (const s of spitzen) s.los = false;
    spitzen.sort((p, q) => p.y - q.y);                                     // hinten zuerst malen: vordere Zacken verdecken die hinteren (Ringe überlappen sich)
    return { spitzen, dauer: Math.max(...spitzen.map((s) => s.t0)) + 0.9 };
  },
  saeulen(a, p, v) {
    const n = v.n ?? 8, r = v.r ?? 2.4, orte = [];
    for (let i = 0; i < n; i++) {
      if (v.spirale) { const f = 1 - i / n, w = p.winkel + i * 0.9; orte.push({ x: p.x + Math.cos(w) * r * f, y: p.y + Math.sin(w) * r * f * 0.8, t0: i * 0.08 }); }
      else if (v.kreuz) { const st = Math.floor(i / 4), w = p.winkel + Math.PI / 4 + (i % 4) * (Math.PI / 2), d = (r * (st + 1)) / Math.ceil(n / 4); orte.push({ x: p.x + Math.cos(w) * d, y: p.y + Math.sin(w) * d * 0.8, t0: st * 0.14 }); }   // entlang des Kreuzes nach außen
      else { const w = (i / n) * Math.PI * 2; orte.push({ x: p.x + Math.cos(w) * r, y: p.y + Math.sin(w) * r * 0.8, t0: i * 0.06 }); }
    }
    if (!v.spirale) orte.push({ x: p.x, y: p.y, t0: v.kreuz ? Math.ceil(n / 4) * 0.14 + 0.08 : n * 0.06 + 0.1, gross: true });
    for (const o of orte) o.los = false;
    return { orte, dauer: Math.max(...orte.map((o) => o.t0)) + 0.7 };
  },
  wesen(a, p, v) {
    if (v.ding === 'phoenix') return phoenixStart(p);                    // eigene Flugbahn (unten bei den Stab-Bausteinen)
    if (v.ding === 'drache') {                                           // umkreist dich einmal, dann Feueratem nach vorn
      const flug = 1.5;
      return { flug, odem: 0.75, dauer: flug + 0.95, rund: v.rund ?? 3.2, w0: p.winkel + Math.PI, kx: p.x, ky: p.y, bx: p.x, by: p.y, ix: p.x, iy: p.y, ang: 0, odemTick: 0 };
    }
    if (v.ding === 'schwingen' || v.ding === 'auge') return { dauer: v.ding === 'auge' ? (v.dauer ?? 1.6) : 1.3 };
    const n = v.n ?? 6, viele = [];
    for (let i = 0; i < n; i++) { const w = (i / n) * Math.PI * 2; viele.push({ x: p.x + Math.cos(w) * 0.6, y: p.y + Math.sin(w) * 0.5, vx: Math.cos(w) * 3, vy: Math.sin(w) * 3 - 1, ziel: null, weg: false, t0: i * 0.05 }); }
    return { viele, dauer: 1.8 };
  },
  wirbel(a, p, v) { return { dauer: v.dauer ?? 1.3, tick: 0 }; },
  schnitt(a, p, v) {                                                     // Riesenhieb: Ausholen (vor), harter Treffer, Nachglühen
    const vor = v.vor ?? (v.ding === 'hammer' ? 0.32 : v.ding === 'stoss' ? 0.28 : 0.2);
    return { vor, dauer: vor + (v.ding === 'riss' ? 1 : v.ding === 'sense' ? 0.75 : 0.62), knall: false, ...schnittForm(a, p, v) };
  },
  spalt(a, p, v) {                                                       // Lavaspalten: reißen fächerförmig von dir aus auf
    const arme = v.n ?? 3, len = v.r ?? 4, punkte = [];
    for (let arm = 0; arm < arme; arm++) {
      const w = p.winkel + (arm - (arme - 1) / 2) * 0.62, qx = Math.cos(w), qy = Math.sin(w), mitte = arm === (arme - 1) / 2;
      for (let i = 1, d = 0.5; d <= len; i++, d += 0.45) {
        const z = (a.zufall() - 0.5) * 0.36;                                // Zickzack quer zur Richtung
        punkte.push({ x: p.x + qx * d - qy * z, y: p.y + (qy * d + qx * z) * 0.8, t0: i * 0.045 + (mitte ? 0 : 0.08), arm, los: false });
      }
    }
    const offen = Math.max(...punkte.map((q) => q.t0)), enden = punkte.filter((q, i) => punkte[i + 1]?.arm !== q.arm);   // letzter Punkt jeder Spalte
    return { punkte, arme, enden, offen, dauer: offen + 1 };
  },
  welle(a, p, v) { return { dauer: v.langsam ? 0.9 : 0.6 }; },
  gewitter(a, p, v) {
    const n = v.n ?? 6, r = v.r ?? 3, ziele = nahe(a, p.x, p.y, r + 1).map((g) => g), schlaege = [];
    for (let i = 0; i < n; i++) {
      const g = ziele.length ? ziele[i % ziele.length] : null;
      let x, y;
      if (g && i < n - 1) [x, y] = a._mitte(g);
      else { const w = a.zufall() * Math.PI * 2, d = a.zufall() * r; x = p.x + Math.cos(w) * d; y = p.y + Math.sin(w) * d * 0.8; }
      schlaege.push({ x, y, t0: i * (v.lang ? 0.09 : 0.07), los: false, gross: v.lang && i === n - 1 });
    }
    return { schlaege, dauer: Math.max(...schlaege.map((s) => s.t0)) + 0.5 };
  },
  strahl(a, p, v) { return { dauer: v.ding === 'laser' ? 1.2 : v.ding === 'himmel' ? 0.8 : 0.9, tick: 0, w0: a.zufall() * 6 }; },
  kreis(a, p, v) { return { dauer: (v.dauer ?? 1.3) + (v.wurf ? 0.5 : 0), dreh: 0, treffer: new Map() }; },
  haende(a, p, v) {
    const n = v.n ?? 7, r = v.r ?? 3, orte = nahe(a, p.x, p.y, r + 0.5).slice(0, n).map((g) => { const [x, y] = a._mitte(g); return { x, y, g }; });
    while (orte.length < n) { const w = a.zufall() * Math.PI * 2, d = 0.8 + a.zufall() * (r - 0.8); orte.push({ x: p.x + Math.cos(w) * d, y: p.y + Math.sin(w) * d * 0.8, g: null }); }
    orte.forEach((o, i) => { o.t0 = i * 0.06; o.los = false; o.zu = false; });
    return { orte, dauer: Math.max(...orte.map((o) => o.t0)) + 1.1 };
  },
};

// ---------------- Bausteine wirken lassen ----------------

const ziehen = (a, x, y, r, kraft) => {
  for (const g of a.gegner) {
    if (g.boss) continue;
    const [gx, gy] = a._mitte(g), d = Math.hypot(gx - x, gy - y);
    if (d > r || d < 0.4) continue;
    g.vx = -((gx - x) / d) * kraft; g.vy = -((gy - y) / d) * kraft;
    g.benommen = Math.max(g.benommen ?? 0, 0.15);
  }
};

Object.assign(TICK, {
  k_plan(a, world, e) {
    for (const s of e.schritte) {
      if (s.los || e.t < s.t) continue;
      s.los = true;
      const v = s.werte, start = START[s.b];
      if (!start) continue;
      const basis = { art: 'k_' + s.b, x: e.x, y: e.y, px: e.px, py: e.py, winkel: e.winkel, t: 0, ding: v.ding ?? s.b, farben: v.farben ?? ['#ffffff', '#ffe27a'], r: v.r ?? 3, n: v.n, anteil: v.anteil ?? 0.5, basis: e.basis, werte: v, getroffen: new Set() };
      a.effekte.push({ ...basis, ...start(a, basis, v) });
    }
  },
  k_regen(a, world, e) {
    let knall = false;
    for (const d of e.tropfen) {
      if (d.knall || e.t < d.t0 + e.fall) continue;
      d.knall = true; knall = true;
      for (const g of nahe(a, d.x, d.y, 0.95)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, e.werte.ring ? 1.5 : Math.max(1, e.tropfen.length / 4)), /* Schwerterring: jeden trifft nur ein Schwert */ gx - d.x, gy - d.y, { meister: true, ohneStopp: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] }); }
      a.ringe.push({ x: d.x, y: d.y, t: 0, dauer: 0.3, gross: 0.9, farbe: e.farben[1] });
      spurTeilchen(a, d.x, d.y, [e.ding === 'stern' || e.ding === 'sternklinge' ? 'stern' : e.ding === 'eis' ? 'splitter' : e.ding === 'blut' ? 'tropfen' : e.ding === 'muenze' ? 'muenze' : e.ding === 'feder' ? 'flamme' : e.ding === 'knochen' ? 'knochen' : 'funke', e.farben[0], e.farben[1]], 5, { tempo: 3, vy: -1.5 });
      if (e.werte.gold && a.zufall() < 0.35) a.funde.push({ x: d.x - 0.5, y: d.y - 0.5, art: 'muenze', wert: Math.max(1, Math.round(4 * (a._muenzFaktor ?? 1))), t: 0 });
      if (e.ding === 'schwert' || e.ding === 'knochen') for (const g of nahe(a, d.x, d.y, 0.95)) g.benommen = Math.max(g.benommen ?? 0, 0.4);   // schwere Dinge betäuben kurz
    }
    if (knall && !e.schluss && KRIEGER_REGEN.has(e.ding) && e.tropfen.every((d) => d.knall)) {   // der letzte Einschlag: Trefferstopp und Ruck
      e.schluss = true; a.stopp = Math.max(a.stopp, 0.1); blitzlicht(a, 0.35); a.wackeln = Math.max(a.wackeln, 0.5);
      a._ruck = { x: 0, y: 1, t: 0.09, k: 0.3 };
      if (e.werte.ton) a.ton(e.werte.ton);
    }
    if (knall) { a.wackeln = Math.max(a.wackeln, 0.18); if (e.t - (e.tonT ?? -9) >= 1 / 8 && ((e.tonT = e.t), true)) a.ton(   // höchstens 8 Töne je Sekunde, der erste Einschlag immer
      e.ding === 'muenze' ? 'fund' : 'krach'); }
    if (e.werte.heilt && !e.geheilt && e.t > e.dauer - 0.3) { e.geheilt = true; heilen(a, e.werte.heilt); }
  },
  k_stacheln(a, world, e) {
    let neu = false;
    for (const s of e.spitzen) {
      if (s.los || e.t < s.t0) continue;
      s.los = true; neu = true;
      einmal(a, world, e, s.x, s.y, e.ding === 'grab' ? 1.1 : 0.7 * (s.h > 1.5 ? 1.4 : 1), dmg(e));   // Grabsteine sind breit
      for (const g of nahe(a, s.x, s.y, 0.8)) if (e.ding === 'knochen') g.benommen = Math.max(g.benommen ?? 0, 0.6);
      spurTeilchen(a, s.x, s.y, [e.ding === 'knochen' ? 'knochen' : e.ding === 'grab' ? 'funke' : 'splitter', e.farben[0], e.farben[1]], e.spitzen.length > 30 ? 1 : 2, { tempo: 2, vy: -2 });   // viele Zacken: je eins reicht
      if (e.ding === 'grab') for (const g of nahe(a, s.x, s.y, 0.8)) g.benommen = Math.max(g.benommen ?? 0, 0.8);
    }
    for (const s of e.spitzen) {                                         // Eis zerspringt, Grabsteine zerbersten zu Knochen
      if (!s.los || s.weg || e.t < s.t0 + (e.ding === 'grab' ? 0.6 : 0.62) || (e.ding !== 'grab' && e.ding !== 'eis')) continue;
      s.weg = true;
      spurTeilchen(a, s.x, s.y - 0.4, [e.ding === 'grab' ? 'knochen' : 'splitter', e.farben[0], '#ffffff'], e.ding === 'grab' ? 4 : 1, { tempo: 3, vy: -2.5, dauer: 0.6 });
      if (e.ding === 'grab') a.ringe.push({ x: s.x, y: s.y, t: 0, dauer: 0.3, gross: 0.8, farbe: e.farben[1] });
    }
    if (neu && e.t - (e.tonT ?? -9) >= 1 / 6 && ((e.tonT = e.t), true)) {   // höchstens 6 Töne je Sekunde, der erste Einschlag immer (vorher Zufall über ein festes 0,02-s-Fenster: meist stumm, auf 120 Hz doppelt)
      a.ton(e.werte.ton ?? 'krach'); a.wackeln = Math.max(a.wackeln, 0.22); }
  },
  k_saeulen(a, world, e) {
    for (const o of e.orte) {
      if (o.los || e.t < o.t0) continue;
      o.los = true;
      saeule(a, o.x, o.y, e.farben[0], o.gross ? 1.2 : 0.6, 0.6);
      for (const g of nahe(a, o.x, o.y, o.gross ? 1.4 : e.werte.kreuz ? 1.1 : 0.85)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, o.gross ? 1 : 2), gx - o.x, gy - o.y, { meister: true, ohneStopp: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] }); }
      spurTeilchen(a, o.x, o.y, [e.ding === 'seele' ? 'seele' : 'flamme', e.farben[0], e.farben[1]], 6, { tempo: 1.5, vy: -2.5 });
      a.ringe.push({ x: o.x, y: o.y, t: 0, dauer: 0.35, gross: o.gross ? 1.6 : 0.8, farbe: e.farben[1] });
      if (o.gross) { blitzlicht(a, 0.35); a.wackeln = Math.max(a.wackeln, 0.4); a.ton('donner'); } else a.ton('krach');
    }
  },
  k_wesen(a, world, e, dt) {
    if (e.ding === 'phoenix') return phoenixTick(a, world, e, dt);
    if (e.ding === 'drache') return dracheTick(a, world, e, dt);
    if (e.ding === 'schwingen') {
      if (!e.ruf) { e.ruf = true; a.ton(e.werte.ton ?? 'boss'); }
      const schlag = (e.schlaege ?? 0) === 0 ? 0.4 : (e.schlaege ?? 0) === 1 ? 0.95 : 99;   // zwei Flügelschläge: erst die Druckwelle, dann ein weiter Sturm
      if (e.t > schlag) {                                                // Flügelschlag: Druckwelle, Trefferstopp, Ruck nach unten
        const zweiter = e.schlaege === 1, r = e.r * (zweiter ? 1.35 : 1);
        e.schlaege = (e.schlaege ?? 0) + 1; e.knall = true;
        flaeche(a, world, e.px, e.py, r, dmg(e, zweiter ? 2 : 1), { meister: true, farbe: e.farben[1] }); blitzlicht(a, zweiter ? 0.3 : 0.45); a.ton('kFluegel'); a.ton('donner');
        a.stopp = Math.max(a.stopp, zweiter ? 0.08 : 0.12); a.wackeln = Math.max(a.wackeln, 0.6); a._ruck = { x: 0, y: 1, t: 0.09, k: 0.4 };
        for (let i = 0; i < 3; i++) a.ringe.push({ x: e.px, y: e.py, t: -i * 0.08, dauer: 0.5, gross: r * (0.5 + i * 0.3), farbe: i === 1 ? '#ffb0b0' : e.farben[1] });
        for (let i = 0; i < 16; i++) { const w = (i / 16) * Math.PI * 2 + (zweiter ? 0.2 : 0); a.teilchen.push({ x: e.px, y: e.py - 0.5, vx: Math.cos(w) * 7, vy: Math.sin(w) * 5, farbe: i % 2 ? e.farben[1] : '#1a0004', t: 0, dauer: 0.45, fall: 0, form: 'feder', dreh: w, hell: i % 2 === 1 }); }   // schwarze Federn fliegen weg
      }
      return;
    }
    if (e.ding === 'auge') { if (!e.ruf) { e.ruf = true; a.ton('boss'); } return; }
    if (!e.ruf) { e.ruf = true; if (e.werte.ton) a.ton(e.werte.ton); }
    for (const w of e.viele) {                                            // Schwarm: jeder sucht sich einen Gegner
      if (w.weg || e.t < w.t0) continue;
      w.x0 ??= w.x; w.y0 ??= w.y;                                          // wo er aus dem Boden kam (Schlangenloch)
      if (e.ding === 'fledermaus' && e.t < w.t0 + 0.5) {                   // Fledermäuse kreisen erst als Wirbel über dem Ziel, dann stürzen sie herab
        const lage = Math.round(w.t0 * 20) % 3, wi = w.t0 * 9 + e.t * (6 - lage), rr = 1.3 + lage * 0.5, nx = e.x + Math.cos(wi) * rr, ny = e.y - 1.2 - lage * 0.55 + Math.sin(wi) * rr * 0.45;   // drei Lagen übereinander: ein Fledermaus-Wirbel
        w.vx = (nx - w.x) / Math.max(dt, 0.001); w.vy = (ny - w.y) / Math.max(dt, 0.001); w.x = nx; w.y = ny;
        continue;
      }
      if (!w.ziel || !a.gegner.includes(w.ziel)) {
        let best = null, nah = e.r + 2.5;
        for (const g of a.gegner) {
          let schon = 0; for (const q of e.viele) if (q !== w && q.ziel === g) schon++;   // jeder weitere Jäger (auch schon eingeschlagene) macht ein Ziel unattraktiver: der Schwarm verteilt sich
          const [gx, gy] = a._mitte(g), d = Math.hypot(gx - w.x, gy - w.y) + schon * 1.5;
          if (d < nah) { nah = d; best = g; }
        }
        w.ziel = best;
      }
      if (w.ziel) {
        const [gx, gy] = a._mitte(w.ziel), d = Math.hypot(gx - w.x, gy - w.y) || 1;
        const tempo = 7 + e.t * 4;
        w.vx += ((gx - w.x) / d * tempo - w.vx) * Math.min(1, dt * 6); w.vy += ((gy - w.y) / d * tempo - w.vy) * Math.min(1, dt * 6);
        if (d < 0.5) {
          w.weg = true;
          treffe(a, world, w.ziel, dmg(e, Math.max(1, e.viele.length / 5)), w.vx, w.vy, { meister: true, ohneStopp: true, element: ELEMENT[e.ding] ?? (e.ding === 'schlange' ? 'gift' : undefined), farbe: e.farben[1] });
          a.ringe.push({ x: w.x, y: w.y, t: 0, dauer: 0.25, gross: 0.7, farbe: e.farben[1] });
          if (e.werte.heilt && a.zufall() < 0.25) heilen(a, 1);
          a.ton('treffer');
        }
      }
      w.x += w.vx * dt; w.y += w.vy * dt;
      if (Math.floor(e.t * 20) !== Math.floor((e.t - dt) * 20)) spurTeilchen(a, w.x, w.y, [e.ding === 'geist' ? 'seele' : e.ding === 'schlange' ? 'tropfen' : 'funke', e.farben[0], e.farben[1]], 1, { tempo: 0.4 });
    }
  },
  k_wirbel(a, world, e, dt) {
    const k = e.t / e.dauer;
    ziehen(a, e.x, e.y, e.r + 1.8, e.ding === 'schwarzloch' ? 4 : 2.6);
    e.tick -= dt;
    if (e.tick <= 0) {
      e.tick = 0.28;
      for (const g of nahe(a, e.x, e.y, e.r * Math.min(1, e.t / 0.3))) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 3), gx - e.x, gy - e.y, { meister: true, sanft: true, ohneStopp: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] }); }
      if (e.ding === 'tornado' || e.ding === 'schneesturm') a.ton('wirbel');
    }
    if (Math.floor(e.t * 30) !== Math.floor((e.t - dt) * 30)) {
      const w = a.zufall() * Math.PI * 2, d = e.r * (0.4 + a.zufall() * 0.8);
      const form = e.ding === 'schneesturm' ? 'flocke' : e.ding === 'schlund' ? 'flamme' : e.ding === 'schwarzloch' ? 'stern' : 'funke';
      a.teilchen.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.8, vx: -Math.sin(w) * 5 - Math.cos(w) * 2, vy: Math.cos(w) * 4 - Math.sin(w) * 2 - (e.ding === 'tornado' ? 3 : 0), farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.4, fall: 0, form: form === 'funke' ? undefined : form, dreh: w, hell: e.ding !== 'schwarzloch' || a.zufall() < 0.5 });
    }
    if (k > 0.9 && !e.knall && e.ding !== 'schwarzloch' && !e.werte.ohneKnall) { e.knall = true; explosion(a, e.x, e.y, e.r, e.farben, 24, false); }   // ohneKnall: ein Ausbruch folgt
  },
  k_schnitt(a, world, e, dt) {
    const [mx, my] = e.mitte;
    if (!e.knall) {                                                      // Ausholen: Licht und Funken werden in die Klinge gesogen
      if (!e.ruf) { e.ruf = true; a.ton('kAusholen'); }
      if (takt(e, dt, 45)) {
        const w = a.zufall() * Math.PI * 2, d = 1.4 + a.zufall() * 1.6;
        a.teilchen.push({ x: mx + Math.cos(w) * d, y: my + Math.sin(w) * d * 0.8, vx: -Math.cos(w) * d * 4, vy: -Math.sin(w) * d * 3.2, farbe: a.zufall() < 0.5 ? e.farben[1] : '#ffffff', t: 0, dauer: 0.22, fall: 0, hell: true });
      }
      if (e.t < e.vor) return;
      e.knall = true;                                                    // der Hieb: Treffer, Trefferstopp, Kamera-Ruck
      const wucht = e.ding === 'hammer' || e.ding === 'stoss';
      flaeche(a, world, mx, my, e.r, dmg(e), { meister: true, element: elem(e), farbe: e.farben[1] });
      blitzlicht(a, wucht ? 0.6 : 0.45); a.wackeln = Math.max(a.wackeln, wucht ? 0.7 : 0.5);
      a.stopp = Math.max(a.stopp, wucht ? 0.15 : 0.11);
      a._ruck = wucht ? { x: 0, y: 1, t: 0.09, k: 0.45 } : { x: Math.cos(e.winkel), y: Math.sin(e.winkel), t: 0.09, k: 0.38 };
      a.zoom = Math.max(a.zoom ?? 0, 0.05);
      for (let i = 0; i < 26; i++) {                                     // Funkenregen aus der Schneide
        const [x, y, q] = hiebPunkt(a, e), s = a.zufall() < 0.5 ? 1 : -1, v = 2 + a.zufall() * 4;
        a.teilchen.push({ x, y, vx: Math.cos(q) * v * s, vy: Math.sin(q) * v * s * 0.8 - 2.5 - a.zufall() * 2, farbe: i % 3 ? e.farben[1] : '#ffffff', t: 0, dauer: 0.5 + a.zufall() * 0.35, fall: 0.9, hell: true });
      }
      narbe(a, e, e.ding === 'riss' ? 1.2 : 1.6);                         // der Boden reißt auf
      if (e.ding === 'sense') for (const g of nahe(a, mx, my, e.r).slice(0, 6)) {   // die Sense reißt Seelen heraus, sie fliegen zu dir
        const [gx, gy] = a._mitte(g);
        for (let i = 0; i < 3; i++) a.teilchen.push({ x: gx, y: gy - 0.3, vx: (e.px - gx) / 0.7 + (a.zufall() - 0.5) * 2, vy: (e.py - gy) / 0.7 - 1.5 - i, farbe: i ? e.farben[1] : '#ffffff', t: 0, dauer: 0.7, fall: 0.15, form: 'seele', dreh: 0, gross: 1.4, hell: true });
      }
      if (e.werte.brand) for (const [x0, y0, x1, y1] of e.linien) for (let q = 0.1; q < 1; q += 0.2) a.effekte.push({ art: 'glut', x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q, t: 0, dauer: 1.8, r: 0.6, tick: 0.3 });
      if (wucht) for (let i = 0; i < 3; i++) a.ringe.push({ x: mx, y: my, t: -i * 0.07, dauer: 0.45, gross: e.r * (0.5 + i * 0.3), farbe: i === 1 ? '#ffffff' : e.farben[i % 2] });
      a.ton(e.werte.ton ?? 'kHieb'); a.ton('donner');
      return;
    }
    if (e.t < e.vor + 0.5 && takt(e, dt, 24)) {                          // Nachglühen: Glut steigt aus dem Schnitt
      const [x, y] = hiebPunkt(a, e);
      a.teilchen.push({ x, y, vx: (a.zufall() - 0.5) * 0.6, vy: -0.8 - a.zufall(), farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.7, fall: -0.1, hell: true });
    }
  },
  k_spalt(a, world, e, dt) {
    let neu = 0;
    for (const q of e.punkte) {
      if (q.los || e.t < q.t0) continue;
      q.los = true; neu++;
      einmal(a, world, e, q.x, q.y, 0.85, dmg(e));
      spurTeilchen(a, q.x, q.y, ['flamme', e.farben[0], e.farben[1]], 2, { tempo: 1.2, vy: -3.2, dauer: 0.6 });
      if (!e.erst) {                                                     // der erste Riss: Trefferstopp und Ruck nach vorn
        e.erst = true; a.stopp = Math.max(a.stopp, 0.1); blitzlicht(a, 0.4); a.wackeln = Math.max(a.wackeln, 0.55);
        a._ruck = { x: Math.cos(e.winkel), y: Math.sin(e.winkel), t: 0.09, k: 0.35 };
        a.ton(e.werte.ton ?? 'kLava'); a.ton('donner');
      }
    }
    if (neu && takt(e, dt, 7)) { a.ton('krach'); a.wackeln = Math.max(a.wackeln, 0.3); }
    if (!e.ausbruch && e.t > e.offen + 0.2) {                            // alle Spalten offen: Lava bricht an den Enden aus
      e.ausbruch = true;
      for (const q of e.enden) {                                         // Lavafontäne statt Lichtsäule (die hat schon das Flammenkreuz)
        explosion(a, q.x, q.y, 1, e.farben, 10, true);
        for (let i = 0; i < 9; i++) a.teilchen.push({ x: q.x + (a.zufall() - 0.5) * 0.4, y: q.y, vx: (a.zufall() - 0.5) * 3, vy: -6 - a.zufall() * 4, farbe: i % 3 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.8, fall: 1.4, form: 'flamme', dreh: 0, gross: 1.6, hell: true });
        a.effekte.push({ art: 'glut', x: q.x, y: q.y, t: 0, dauer: 1.6, r: 0.8, tick: 0.3 });
      }
      a.ton('donner');
    }
  },
  k_welle(a, world, e) {
    const r = e.r * Math.min(1, e.t / (e.dauer * 0.85));
    for (const g of [...a.gegner]) {
      if (e.getroffen.has(g)) continue;
      const [gx, gy] = a._mitte(g);
      if (Math.hypot(gx - e.x, gy - e.y) > r + 0.4 + (g.boss ? 0.6 : 0)) continue;
      e.getroffen.add(g);
      treffe(a, world, g, dmg(e), gx - e.x, gy - e.y, { meister: true, ohneStopp: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] });
      if (e.ding === 'erde' || e.ding === 'gruft') g.benommen = Math.max(g.benommen ?? 0, 0.7);
    }
    if (!e.ruf && WUCHT_WELLE.has(e.ding)) {                             // Krieger-Wellen: Trefferstopp, Ruck und Brocken
      a.stopp = Math.max(a.stopp, 0.09); a._ruck = { x: 0, y: 1, t: 0.09, k: 0.3 }; blitzlicht(a, 0.3);
      if (e.werte.ton) a.ton(e.werte.ton);
      if (e.ding === 'gruft') a.effekte.push({ art: 'k_narbe', x: e.x, y: e.y, t: 0, dauer: 1.5, farben: ['#1a120a', e.farben[1]], kern: e.farben[1], zacken: Array.from({ length: 8 }, (_, i) => { const w = (i / 8) * Math.PI * 2 + a.zufall() * 0.4; return [0, 0.35, 0.7, 1].map((q, j) => [e.x + Math.cos(w + (j % 2 ? 0.12 : -0.08)) * e.r * q, e.y + Math.sin(w + (j % 2 ? 0.12 : -0.08)) * e.r * q * 0.8]); }) });   // Gräberrisse
    }
    if (!e.ruf) { e.ruf = true; a.ton(e.ding === 'erde' || e.ding === 'gruft' ? 'krach' : 'wirbel'); a.wackeln = Math.max(a.wackeln, e.ding === 'erde' ? 0.6 : 0.3); if (e.ding === 'galaxie') { explosion(a, e.x, e.y, 3, e.farben, 48, false); blitzlicht(a, 0.7); a.ton('donner'); } }
  },
  k_gewitter(a, world, e) {
    for (const s of e.schlaege) {
      if (s.los || e.t < s.t0) continue;
      s.los = true;
      const r = s.gross ? 1.8 : 0.9;
      for (const g of nahe(a, s.x, s.y, r)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, s.gross ? dmg(e, 1.5) : dmg(e, Math.max(1, e.schlaege.length / 4)), gx - s.x, gy - s.y, { meister: true, ohneStopp: true, element: 'blitz', farbe: e.farben[1] }); }
      a.ringe.push({ x: s.x, y: s.y, t: 0, dauer: 0.3, gross: r, farbe: e.farben[0] });
      spurTeilchen(a, s.x, s.y, ['funke', e.farben[0], e.farben[1]], 6, { tempo: 4 });
      blitzlicht(a, s.gross ? 0.8 : 0.2); a.wackeln = Math.max(a.wackeln, s.gross ? 0.6 : 0.2);
      a.ton('donner');
      if (s.gross) explosion(a, s.x, s.y, 1.8, e.farben, 30, false);
    }
  },
  k_strahl(a, world, e, dt) {
    e.tick -= dt;
    if (e.tick > 0) return;
    e.tick = e.ding === 'stern' ? 99 : 0.2;
    for (const [x0, y0, x1, y1] of strahlLinien(e)) {
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
      for (const g of [...a.gegner]) {
        const [gx, gy] = a._mitte(g);
        const f = Math.max(0, Math.min(1, ((gx - x0) * dx + (gy - y0) * dy) / l2));
        if (Math.hypot(gx - x0 - dx * f, gy - y0 - dy * f) > (e.ding === 'laser' ? 0.9 : 0.6) + (g.boss ? 0.6 : 0)) continue;   // der Höllenblick brennt breiter
        treffe(a, world, g, dmg(e, e.ding === 'stern' || e.ding === 'himmel' ? 1 : 3), dx, dy, { meister: true, sanft: true, ohneStopp: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] });
      }
    }
    if (!e.ruf) { e.ruf = true; a.ton('schuss'); blitzlicht(a, 0.35); }
  },
  k_kreis(a, world, e, dt) {
    const p = a._spieler;
    if (p) [e.x, e.y] = a._mitte(p);
    const blitz = e.ding === 'blitzschwert';
    e.dreh += dt * (blitz ? 3 + Math.min(e.t, 1.3) * 7 : 6);             // Blitzschwerter: drehen sich immer schneller
    const n = e.n ?? 8, wurf = e.werte.wurf && e.t > e.dauer - 0.5;
    const R = wurf ? e.r + (e.t - (e.dauer - 0.5)) * 9 : e.r * Math.min(1, e.t / 0.25);
    for (let i = 0; i < n; i++) {
      const w = e.dreh + (i / n) * Math.PI * 2, sx = e.x + Math.cos(w) * R, sy = e.y + Math.sin(w) * R * 0.8;
      for (const g of nahe(a, sx, sy, blitz ? 0.8 : 0.6)) {
        if (e.t - (e.treffer.get(g) ?? -9) < 0.3) continue;
        e.treffer.set(g, e.t);
        treffe(a, world, g, dmg(e, 3), Math.cos(w), Math.sin(w), { meister: true, sanft: true, ohneStopp: true, element: e.ding === 'blitzschwert' ? 'blitz' : undefined, farbe: e.farben[1] });
      }
    }
    if (blitz && !wurf && takt(e, dt, 5)) {                               // Kettenblitz: ein Schwert schleudert einen Blitz, der zum nächsten Gegner überspringt
      const w = e.dreh + ((e.kette = (e.kette ?? 0) + 1) % n / n) * Math.PI * 2, sx = e.x + Math.cos(w) * R, sy = e.y + Math.sin(w) * R * 0.8;
      let von = [sx, sy], schon = null;
      for (let sprung = 0; sprung < 3; sprung++) {                       // springt bis zu zweimal weiter
        let best = null, bd = sprung ? 3 : 4.5;
        for (const g of a.gegner) { if (g === schon || !(g.kp > 0)) continue; const [gx, gy] = a._mitte(g), d = Math.hypot(gx - von[0], gy - von[1]); if (d < bd) { bd = d; best = g; } }
        if (!best) break;
        const [gx, gy] = a._mitte(best);
        a.blitze.push({ x1: von[0], y1: von[1], x2: gx, y2: gy, t: 0 });
        treffe(a, world, best, dmg(e, sprung ? 7 : 5), gx - von[0], gy - von[1], { meister: true, sanft: true, ohneStopp: true, element: 'blitz', farbe: e.farben[1] });
        spurTeilchen(a, gx, gy, ['blitz', e.farben[0], '#ffffff'], 3, { tempo: 3 });
        von = [gx, gy]; schon = best;
      }
      if (schon) a.ton('blink');
    }
    if (blitz) {
      if (!e.ruf) { e.ruf = true; if (e.werte.ton) a.ton(e.werte.ton); }
      if (!e.schluss && e.t > e.dauer - (e.werte.wurf ? 0.5 : 0.15)) {   // in jedes Schwert schlägt ein Blitz vom Himmel (danach fliegen sie als Blitzspeere nach außen)
        e.schluss = true; blitzlicht(a, 0.55); a.stopp = Math.max(a.stopp, 0.1); a.wackeln = Math.max(a.wackeln, 0.5); a._ruck = { x: 0, y: 1, t: 0.09, k: 0.3 };
        for (let i = 0; i < n; i++) { const w = e.dreh + (i / n) * Math.PI * 2, sx = e.x + Math.cos(w) * R, sy = e.y + Math.sin(w) * R * 0.8; a.blitze.push({ x1: sx + 0.3, y1: sy - 7, x2: sx, y2: sy, t: 0 }); a.ringe.push({ x: sx, y: sy, t: 0, dauer: 0.3, gross: 0.9, farbe: e.farben[1] }); }
        flaeche(a, world, e.x, e.y, e.r + 0.6, dmg(e, 2), { meister: true, element: 'blitz', farbe: e.farben[1] });
        a.ton('donner');
      }
    }
  },
  k_haende(a, world, e) {
    for (const o of e.orte) {
      if (!o.los && e.t >= o.t0) {
        o.los = true;
        for (const g of nahe(a, o.x, o.y, 0.8)) { g.benommen = Math.max(g.benommen ?? 0, 1.2); g.vx = 0; g.vy = 0; const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 2), gx - o.x, gy - o.y, { meister: true, ohneStopp: true, sanft: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] }); }
        spurTeilchen(a, o.x, o.y, [e.ding === 'knochen' ? 'knochen' : 'blatt', e.farben[0], e.farben[1]], 5, { tempo: 2, vy: -2 });
        a.ton('krach');
      }
      if (o.los && !o.zu && e.t >= o.t0 + 0.55) {                         // die Hand drückt zu
        o.zu = true;
        for (const g of nahe(a, o.x, o.y, 0.8)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 2), gx - o.x, gy - o.y, { meister: true, ohneStopp: true, sanft: true, element: ELEMENT[e.ding] ?? undefined, farbe: e.farben[1] }); g.vx *= 0.3; g.vy *= 0.3; g.benommen = Math.max(g.benommen ?? 0, 0.8); }   // die Hand hält fest: kaum Rückstoß
        a.ringe.push({ x: o.x, y: o.y, t: 0, dauer: 0.25, gross: 0.7, farbe: e.farben[1] });
      }
    }
  },
});

/** Wohin der Feueratem des Drachen zielt (Bodenpunkt in Feldern): vorn vor dir. */
export function odemZiel(e) { return [e.px + Math.cos(e.winkel) * 4.6, e.py + Math.sin(e.winkel) * 3.7]; }
/** Drachenodem: der Drache umkreist dich einmal in der Luft (Atem auf den Boden, Glutspur), steigt hinter dir auf und speit einen Feuerstrom nach vorn. */
function dracheTick(a, world, e, dt) {
  const w = e.winkel, cx = e.px, cy = e.py;
  if (!e.ruf) { e.ruf = true; a.ton(e.werte.ton ?? 'kDrache'); blitzlicht(a, 0.3); a.wackeln = Math.max(a.wackeln, 0.4); }
  if (e.t < e.flug) {                                                    // Rundflug: im Uhrzeigersinn, von hinten nach vorn und zurück
    const f = e.t / e.flug, ang = e.w0 + f * Math.PI * 2, R = e.rund * (0.9 + 0.1 * Math.sin(f * Math.PI));
    e.bx = cx + Math.cos(ang) * R; e.by = cy + Math.sin(ang) * R * 0.8;  // Boden unter dem Drachen (Schatten)
    e.kx = e.bx; e.ky = e.by - 1.3 - 0.25 * Math.sin(f * Math.PI * 4);  // in der Luft, wogt auf und ab
    e.ang = Math.atan2(Math.cos(ang) * 0.8, -Math.sin(ang));            // Flugrichtung
    e.ix = cx + Math.cos(ang) * R * 0.62; e.iy = cy + Math.sin(ang) * R * 0.5;   // der Atem trifft den Boden etwas innen
    einmal(a, world, e, e.bx, e.by, 1.5, dmg(e), {});
    if (takt(e, dt, 14)) {
      for (let i = 0; i < 3; i++) a.teilchen.push({ x: e.kx, y: e.ky + 0.2, vx: (e.ix - e.kx) * 3.2 + (a.zufall() - 0.5) * 1.5, vy: (e.iy - e.ky) * 3.2, farbe: i ? e.farben[1] : '#ffffff', t: 0, dauer: 0.32, fall: 0, form: 'flamme', dreh: 0, hell: true });
      spurTeilchen(a, e.ix, e.iy, ['flamme', e.farben[0], e.farben[1]], 1, { tempo: 1, vy: -1.2 });
      if ((e.glutN = (e.glutN ?? 0) + 1) % 3 === 0) a.effekte.push({ art: 'glut', x: e.ix, y: e.iy, t: 0, dauer: 2, r: 0.7, tick: 0.3 });   // jedes dritte Mal: brennender Ring (sonst schmilzt der Boss)
    }
    if (takt(e, dt, 2.7)) a.ton('kFluegel');                             // Flügelschläge
    if (!e.vorn && f >= 0.5) { e.vorn = true; a.stopp = Math.max(a.stopp, 0.08); a._ruck = { x: Math.cos(w), y: Math.sin(w), t: 0.09, k: 0.3 }; blitzlicht(a, 0.3); a.ton('donner'); }   // genau vor dir: Trefferstopp
    return;
  }
  const o = e.t - e.flug, k = Math.min(1, o / 0.22);
  if (e.ende == null) e.ende = [e.bx, e.by, e.ang];
  const hx = cx - Math.cos(w) * 1.9, hy = cy - Math.sin(w) * 1.5, d = ((w - e.ende[2] + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  e.bx = e.ende[0] + (hx - e.ende[0]) * k; e.by = e.ende[1] + (hy - e.ende[1]) * k;   // steigt hinter dir auf und dreht sich nach vorn
  e.kx = e.bx; e.ky = e.by - 1.3 - 0.9 * k; e.ang = e.ende[2] + d * k;
  if (o < 0.2) return;
  const [zx, zy] = odemZiel(e);
  if (!e.odemLos) {                                                      // der Feuerstrom bricht los
    e.odemLos = true; a.ton('kFeuer'); a.ton('kDrache'); blitzlicht(a, 0.5);
    a.stopp = Math.max(a.stopp, 0.1); a.wackeln = Math.max(a.wackeln, 0.6); a._ruck = { x: Math.cos(w), y: Math.sin(w), t: 0.09, k: 0.4 };
  }
  e.odemTick -= dt;
  if (e.odemTick <= 0 && (e.odemN ?? 0) < 4) {                           // viermal: alles im Feuerkegel vor dir brennt
    e.odemTick = 0.17; e.odemN = (e.odemN ?? 0) + 1;
    for (const g of a.gegner) {
      const [gx, gy] = a._mitte(g), dx = gx - cx, dy = gy - cy, l = Math.hypot(dx, dy);
      const dw = Math.abs(((Math.atan2(dy, dx) - w + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (l > 4.8 + (g.boss ? 0.6 : 0) || (l > 0.8 && dw > 0.6)) continue;
      treffe(a, world, g, Math.max(1, Math.round((e.basis * (e.werte.odem ?? 0.6)) / 4)), dx, dy, { meister: true, ohneStopp: true, sanft: e.odemN > 1, element: 'feuer', farbe: e.farben[1] });
    }
    a.effekte.push({ art: 'glut', x: zx + (a.zufall() - 0.5) * 1.2, y: zy + (a.zufall() - 0.5) * 0.8, t: 0, dauer: 1.8, r: 0.8, tick: 0.3 });
    a.wackeln = Math.max(a.wackeln, 0.3);
  }
  if (o < 0.2 + e.odem && takt(e, dt, 40)) {                             // Flammen fliegen den Kegel entlang
    const q = (a.zufall() - 0.5) * 0.9, mx = cx + Math.cos(w) * 0.6, my = cy + Math.sin(w) * 0.5;
    const tx = zx + Math.cos(w + Math.PI / 2) * q * 2.4, ty = zy + Math.sin(w + Math.PI / 2) * q * 1.9;
    a.teilchen.push({ x: mx, y: my - 0.6, vx: (tx - mx) * 2.4, vy: (ty - my + 0.6) * 2.4, farbe: a.zufall() < 0.4 ? '#ffffff' : a.zufall() < 0.5 ? e.farben[1] : '#ff6a20', t: 0, dauer: 0.42, fall: 0, form: 'flamme', dreh: 0, gross: 1.5, hell: true });
  }
}

/** Die Linien eines Strahl-Bausteins (in Feldern): [x0, y0, x1, y1]. */
export function strahlLinien(e) {
  const k = Math.min(1, e.t / e.dauer);
  if (e.ding === 'laser') {                                               // vom Auge am Himmel, wandert quer über das Ziel
    const [qx, qy] = laserRichtung(e.winkel), s = (k - 0.5) * 2 * e.r;
    return [[e.x, e.y - 6, e.x + qx * s, e.y + qy * s * 0.8]];
  }
  if (e.ding === 'himmel') return [[e.x, e.y - 8, e.x, e.y]];
  const n = e.n ?? 6, linien = [];
  const [ox, oy] = e.ding === 'stern' ? [e.px, e.py] : [e.x, e.y];
  for (let i = 0; i < n; i++) {
    const w = (e.w0 ?? 0) + (i / n) * Math.PI * 2 + (e.ding === 'prisma' ? k * 1.4 : 0);
    linien.push([ox, oy, ox + Math.cos(w) * e.r, oy + Math.sin(w) * e.r * 0.8]);
  }
  return linien;
}

// =====================================================================
// Stab-Bausteine (Magier): Vorahnung (sog), Höhepunkt mit Nachglühen (ausbruch), Faulnebel (nebel),
// Totenkopf (totenkopf) und die eigene Flugbahn des Phönix. Bilder: waffenkunstbild.js (unten).
// =====================================================================

Object.assign(ELEMENT, { vulkan: 'feuer', frost: 'eis', sturm: 'blitz', nova: 'stern', faul: 'gift', donner: 'blitz', phoenix: 'feuer', diamant: 'eis', hoelle: 'feuer', urknall: 'stern', schaedel: 'wucht' });
const SOG_FORM = { kristall: 'splitter', glut: 'flamme', frost: 'flocke', sterne: 'stern', sumpf: 'blase', gold: 'muenze', flamme: 'flamme', krone: 'flocke', tor: 'seele', gruft: 'seele' };
const SOG_TON = { kristall: 'blink', glut: 'rumms', frost: 'wirbel', wind: 'wirbel', sterne: 'bereit', gruft: 'boss', schwarm: 'wirbel', gold: 'fund', flamme: 'meteor', krone: 'blink', wolke: 'donner', tor: 'boss' };
const KNALL_TON = { kristall: 'blink', vulkan: 'rumms', frost: 'block', sturm: 'wirbel', nova: 'meteor', faul: 'rumms', blut: 'kombo', gold: 'fund', donner: 'donner', phoenix: 'meteor', diamant: 'block', seelen: 'boss', hoelle: 'rumms', urknall: 'meteor' };
const GLUT_FORM = { kristall: 'splitter', vulkan: 'flamme', frost: 'flocke', nova: 'stern', faul: 'blase', blut: 'tropfen', gold: 'muenze', phoenix: 'feder', diamant: 'flocke', seelen: 'seele', hoelle: 'flamme', urknall: 'stern' };
const BRENNT = new Set(['vulkan', 'phoenix', 'hoelle', 'donner', 'urknall']);   // hinterlassen einen Brandfleck
// Höhepunkt je Unterart: eigene Säule [Farbe, Breite], eigene Stoßwellen, Rauch und Kern-Blitz nur, wo es passt
// (früher bekam jeder Ausbruch dieselbe weiße Säule, dieselben sechs Ringe und dieselbe orange Glut)
const KNALL = {
  kristall: { ringe: ['#ff4a6a', '#ffe040', '#40b0ff'] },                  // Regenbogenringe
  vulkan: { saeule: ['#ff5a10', 1.5], ringe: ['#ff4a10', '#ffd060'], rauch: 10, kern: true, brocken: 9 },   // Lavafontäne, Lavabomben
  frost: { ringe: ['#ffffff', '#a0e8ff'], frieren: 1.1 },                  // alles erstarrt zu Eis und zerspringt
  sturm: { ringe: ['#fff070', '#ffffff'], blitze: 10 },                    // Blitz-Nova
  nova: { ringe: ['#ff80e0', '#ffffff', '#ffd8ff'], kern: true },
  faul: { saeule: ['#40e040', 1.1], ringe: ['#40e040'], rauch: 8 },        // grüne Stichflamme
  blut: { ringe: ['#c01030'] },
  gold: { ringe: ['#ffd040', '#fff8c0'] },
  donner: { ringe: ['#e0f060', '#ffffff'] },                               // die Säule kommt schon vom Himmelsblitz
  phoenix: { saeule: ['#ff7a20', 0.9], ringe: ['#ff7a20', '#fff0a0'] },
  diamant: { ringe: ['#ffffff', '#b0f0ff'] },
  seelen: { saeule: ['#c070ff', 1.1], ringe: ['#c070ff'] },
  hoelle: { ringe: ['#ff3020', '#ffd0a0'], rauch: 8, kern: true },
  urknall: { ringe: ['#ffffff', '#ffe0ff', '#a0b0ff'], kern: true },
};

/** Höllenblick: der Blick wandert quer über das Land (immer seitlich, damit die Brandspur nicht hinter dem Strahl verschwindet). */
export function laserRichtung(winkel) { return [Math.cos(winkel) >= 0 ? 0.96 : -0.96, 0.28]; }

/** Flugbahn des Phönix (u von 0 bis 1): steigt hinter dir auf, zieht einen hohen Bogen über das Ziel und stürzt sich hinein. */
export function phoenixBahn(e, u, aus) {
  const x0 = e.px, y0 = e.py - 0.6, x3 = e.x, y3 = e.y, x1 = x0 - e.qx * 1.5, y1 = y0 - 6, x2 = x3 + e.qx * 3, y2 = y3 - 6.5, v = 1 - u;
  aus[0] = v * v * v * x0 + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u * u * u * x3;
  aus[1] = v * v * v * y0 + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u * u * u * y3;
  return aus;
}
function phoenixStart(p) {
  const dx = p.x - p.px, dy = p.y - p.py, d = Math.hypot(dx, dy);
  return { qx: d > 0.5 ? dx / d : Math.cos(p.winkel), flug: 1.2, dauer: 1.22, ort: [p.px, p.py], spur: Array.from({ length: 8 }, () => [p.px, p.py - 0.6]), si: 0 };
}
function phoenixTick(a, world, e, dt) {
  const f = Math.pow(Math.min(1, e.t / e.flug), 1.35);                  // wird zum Sturzflug hin immer schneller
  const [x, y] = phoenixBahn(e, f, e.ort);
  if (takt(e, dt, 30)) { e.si = (e.si + 1) % e.spur.length; e.spur[e.si][0] = x; e.spur[e.si][1] = y; }   // Feuerschleier: die letzten Orte
  if (!e.ruf) { e.ruf = true; a.ton('meteor'); }
  if (!e.sturz && f > 0.7) { e.sturz = true; a.ton('wurf'); }
  if (f > 0.8) einmal(a, world, e, x, y, 1.3, dmg(e), {});                 // erst im Sturzflug nah am Boden
  if (takt(e, dt, 24)) spurTeilchen(a, x, y, [takt(e, dt, 12) ? 'feder' : 'flamme', e.farben[0], e.farben[1]], 1, { tempo: 0.8, streu: 0.7 });
}

Object.assign(START, {
  sog(a, p, v) { return { dauer: v.dauer ?? 0.5, ...(v.amSpieler ? { x: p.px, y: p.py } : {}) }; },
  ausbruch(a, p, v) { return { fall: v.fall ?? 0, dauer: (v.fall ?? 0) + (v.dauer ?? 1.1), knall: false, w0: a.zufall() * 6, quellen: [], brocken: [] }; },
  nebel(a, p, v) {
    const wolken = [];
    for (let i = 0; i < 9; i++) wolken.push({ w: (i / 9) * Math.PI * 2 + a.zufall() * 0.5, d: 0.25 + a.zufall() * 0.65, g: 0.7 + a.zufall() * 0.5 });
    return { wolken, dauer: v.dauer ?? 1.5, tick: 0 };
  },
  totenkopf(a, p, v) { return { dauer: 1.5 }; },
});

Object.assign(TICK, {
  k_sog(a, world, e, dt) {                                                // Vorahnung: alles wird ins Ziel gesogen, die Erde grollt
    if (!e.ruf) { e.ruf = true; a.ton(SOG_TON[e.ding] ?? 'zauber'); }
    a.wackeln = Math.max(a.wackeln, 0.04 + (e.t / e.dauer) * 0.14);
    if (!takt(e, dt, 45)) return;
    const w = a.zufall() * Math.PI * 2, d = e.r * (0.9 + a.zufall() * 0.5), z = 0.4;
    a.teilchen.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.8, vx: (-Math.cos(w) * d) / z, vy: (-Math.sin(w) * d * 0.8) / z, farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: z, fall: 0, form: SOG_FORM[e.ding], dreh: w, hell: true });
  },
  k_ausbruch(a, world, e, dt) {                                           // Höhepunkt: Kern-Blitz, Stoßwellen, Ruck – dann Nachglühen
    if (e.t < e.fall) { if (!e.ruf) { e.ruf = true; a.ton('wurf'); } return; }   // erst fällt etwas vom Himmel (Riesenmünze, Nova-Stern)
    if (a._spieler) [e.zx, e.zy] = a._mitte(a._spieler);                 // wohin das Blut fließt
    const form = GLUT_FORM[e.ding];
    if (!e.knall) {
      e.knall = true;
      const r = e.r;
      const kn = KNALL[e.ding] ?? { ringe: [e.farben[0]] };
      for (const g of nahe(a, e.x, e.y, r)) if (e.quellen.length < 6) e.quellen.push(a._mitte(g));
      einmal(a, world, e, e.x, e.y, r, dmg(e), {});
      if (kn.frieren) for (const g of nahe(a, e.x, e.y, r)) { g.benommen = Math.max(g.benommen ?? 0, kn.frieren); g.vx = 0; g.vy = 0; }   // eingefroren: kein Rückstoß, bleibt im Eisblock stehen
      if (kn.kern) a.effekte.push({ art: 'kern', x: e.x, y: e.y, t: 0, dauer: 0.3, r: Math.max(1, r * 0.6), farbe: e.farben[0] });   // Kern-Blitz
      if (kn.saeule) saeule(a, e.x, e.y, kn.saeule[0], kn.saeule[1], 0.55);
      kn.ringe.forEach((farbe, i) => a.ringe.push({ x: e.x, y: e.y, t: -i * 0.09, dauer: 0.5 + i * 0.1, gross: r * (0.8 + i * 0.3), farbe }));
      if (e.ding === 'urknall') for (let i = 0; i < 3; i++) a.ringe.push({ x: e.x, y: e.y, t: 0.2 + i * 0.15, dauer: 0.7, gross: r * (1.4 + i * 0.3), farbe: i === 1 ? '#ffe0ff' : '#a0b0ff' });   // Nachbeben des Urknalls
      for (let i = 0; i < (kn.rauch ?? 0); i++) { const w = a.zufall() * Math.PI * 2, d = a.zufall() * r * 0.4; a.teilchen.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.6, vx: (a.zufall() - 0.5) * 0.8, vy: -0.8 - a.zufall() * 0.6, farbe: i % 2 ? '#2a2238' : '#3a3048', t: 0, dauer: 1 + a.zufall() * 0.4, fall: -0.05, gross: 2 + Math.floor(a.zufall() * 2), alpha: 0.5 }); }
      if (BRENNT.has(e.ding)) a.effekte.push({ art: 'brand', x: e.x, y: e.y, t: 0, dauer: 2.4, r: r * 0.6 });
      if (e.ding === 'vulkan' || e.ding === 'urknall') a.effekte.push({ art: 'krater', x: e.x, y: e.y, t: 0, dauer: 1.8, r: 1.1 });
      for (let i = 0; i < (kn.blitze ?? 0); i++) { const w = e.w0 + (i / kn.blitze) * Math.PI * 2, d = r * (0.8 + a.zufall() * 0.5); a.blitze.push({ x1: e.x, y1: e.y, x2: e.x + Math.cos(w) * d, y2: e.y + Math.sin(w) * d * 0.8, t: 0 }); }
      if (kn.brocken) {                                                    // Lavabomben: die Hälfte zielt auf Gegner in der Nähe
        for (const g of nahe(a, e.x, e.y, r + 2)) if (e.brocken.length < Math.ceil(kn.brocken / 2)) { const [gx, gy] = a._mitte(g); e.brocken.push({ x: gx, y: gy }); }
        while (e.brocken.length < kn.brocken) { const w = a.zufall() * Math.PI * 2, d = 1.4 + a.zufall() * 2; e.brocken.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.8 }); }
        e.brocken.forEach((b, i) => { b.t0 = 0.05 + i * 0.06; b.flug = 0.45 + (i % 3) * 0.08; b.los = false; });
      }
      if (e.werte.gold) for (let i = 0; i < 4; i++) { const w = a.zufall() * Math.PI * 2, d = 0.6 + a.zufall() * 1.4; a.funde.push({ x: e.x + Math.cos(w) * d - 0.5, y: e.y + Math.sin(w) * d * 0.8 - 0.5, art: 'muenze', wert: Math.max(1, Math.round(4 * (a._muenzFaktor ?? 1))), t: 0 }); }
      if (e.werte.heilt) heilen(a, e.werte.heilt);
      spurTeilchen(a, e.x, e.y, [form ?? 'funke', e.farben[0], e.farben[1]], e.ding === 'urknall' ? 24 : 14, { tempo: 5, streu: 0.6, dauer: 0.6 });
      blitzlicht(a, e.ding === 'urknall' ? 1 : 0.6);
      a.wackeln = Math.max(a.wackeln, e.ding === 'urknall' ? 1 : 0.7); a.stopp = Math.max(a.stopp, e.ding === 'urknall' ? 0.18 : 0.12); a.zoom = Math.max(a.zoom ?? 0, e.ding === 'urknall' ? 0.12 : 0.06);
      a.ton('krach'); a.ton(KNALL_TON[e.ding] ?? 'donner');
      return;
    }
    const nach = e.t - e.fall;
    for (const b of e.brocken) {                                          // Lavabombe schlägt ein
      if (b.los || nach < b.t0 + b.flug) continue;
      b.los = true;
      for (const g of nahe(a, b.x, b.y, 0.85)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 2.2), gx - b.x, gy - b.y, { meister: true, ohneStopp: true, element: 'feuer', farbe: e.farben[1] }); }
      a.ringe.push({ x: b.x, y: b.y, t: 0, dauer: 0.3, gross: 0.9, farbe: '#ff8a30' });
      spurTeilchen(a, b.x, b.y, ['flamme', e.farben[0], e.farben[1]], 3, { tempo: 2, vy: -1.5 });
      a.wackeln = Math.max(a.wackeln, 0.25);
      if (takt(e, dt, 8)) a.ton('krach');
    }
    if (KNALL[e.ding]?.frieren && !e.zersprungen && nach > (e.dauer - e.fall) * 0.62) {   // das Eis um die Gegner zerspringt
      e.zersprungen = true; a.ton('block'); a.ton('krach'); blitzlicht(a, 0.3); a.stopp = Math.max(a.stopp, 0.08); a.wackeln = Math.max(a.wackeln, 0.5);
      for (const g of nahe(a, e.x, e.y, e.r)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 2), gx - e.x, gy - e.y, { meister: true, ohneStopp: true, element: 'eis', farbe: e.farben[1] }); }   // jeder nur einmal (der Sturm hat sie oft eng zusammengezogen)
      for (const [qx, qy] of e.quellen) spurTeilchen(a, qx, qy - 0.3, ['splitter', e.farben[0], '#ffffff'], 4, { tempo: 3.5, vy: -2, dauer: 0.6 });
    }
    if (e.t < e.dauer - 0.3 && takt(e, dt, 18)) {                         // Nachglühen: Glut, Sternenstaub, Seelen steigen auf
      const w = a.zufall() * Math.PI * 2, d = a.zufall() * e.r * 0.7;
      a.teilchen.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.6, vx: (a.zufall() - 0.5) * 0.6, vy: -1 - a.zufall(), farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.8, fall: -0.05, form, dreh: w, hell: true });
    }
    if (e.ding === 'blut' && nach < 0.8 && e.zx != null && takt(e, dt, 30)) for (const [qx, qy] of e.quellen) {   // Blutströme zu dir
      a.teilchen.push({ x: qx, y: qy, vx: (e.zx - qx) / 0.45, vy: (e.zy - qy) / 0.45 - 2, farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.45, fall: 0.45, form: 'tropfen', hell: false });
    }
  },
  k_nebel(a, world, e, dt) {                                              // Faulnebel: quillt auf, vergiftet und bremst
    if (!e.ruf) { e.ruf = true; a.ton('wirbel'); }
    const r = e.r * Math.min(1, 0.4 + e.t / 0.5);
    e.tick -= dt;
    if (e.tick <= 0) {
      e.tick = 0.3;
      for (const g of nahe(a, e.x, e.y, r)) { g.langsam = Math.max(g.langsam ?? 0, 1.5); const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 4), gx - e.x, gy - e.y, { meister: true, sanft: true, ohneStopp: true, element: 'gift', farbe: e.farben[1] }); }
    }
    if (takt(e, dt, 14)) { const w = a.zufall() * Math.PI * 2, d = a.zufall() * r; a.teilchen.push({ x: e.x + Math.cos(w) * d, y: e.y + Math.sin(w) * d * 0.7, vx: 0, vy: -0.8, farbe: a.zufall() < 0.5 ? e.farben[0] : e.farben[1], t: 0, dauer: 0.6, fall: -0.05, form: 'blase', hell: true }); }
  },
  k_totenkopf(a, world, e) {                                              // Riesenschädel: bricht aus der Erde, schreit, beißt zu, zerfällt
    if (!e.ruf) { e.ruf = true; a.ton('krach'); a.wackeln = Math.max(a.wackeln, 0.45); spurTeilchen(a, e.x, e.y, ['knochen', '#8a7a62', e.farben[0]], 10, { tempo: 3, vy: -2.5, streu: 1.4 }); }
    if (!e.schrei && e.t > 0.45) {
      e.schrei = true; a.ton('boss'); blitzlicht(a, 0.25); a.wackeln = Math.max(a.wackeln, 0.55);
      for (let i = 0; i < 3; i++) a.ringe.push({ x: e.x, y: e.y - 1.1, t: -i * 0.12, dauer: 0.5, gross: e.r * (0.6 + i * 0.3), farbe: i % 2 ? '#ffffff' : e.farben[1] });
      for (const g of nahe(a, e.x, e.y, e.r)) { const [gx, gy] = a._mitte(g); treffe(a, world, g, dmg(e, 2), gx - e.x, gy - e.y, { meister: true, ohneStopp: true, sanft: true, farbe: e.farben[1] }); g.benommen = Math.max(g.benommen ?? 0, 0.9); }   // der Schrei lähmt (nur ein kleines Stück zurück, damit der Biss noch trifft)
    }
    if (!e.biss && e.t > 0.95) {
      e.biss = true; a.ton('schlag3'); a.stopp = Math.max(a.stopp, 0.12); a.wackeln = Math.max(a.wackeln, 0.7); blitzlicht(a, 0.4);
      einmal(a, world, e, e.x, e.y, e.r * 0.7, dmg(e), {});
      explosion(a, e.x, e.y - 0.3, 1.3, e.farben, 18, true);
    }
    if (!e.zerfall && e.t > 1.15) { e.zerfall = true; a.ton('krach'); spurTeilchen(a, e.x, e.y - 1, ['knochen', e.farben[0], '#ffffff'], 14, { tempo: 3.5, vy: -2, streu: 1.2, dauer: 0.7 }); }
  },
});
