// Nebenwaffen auf Y antippen: Bumerang (Krieger) und Bannrune (Magier). Daten: data/abenteuer/nebenwaffen.js.
// Finden, Ausrüsten und Texte stehen oben (ohne Zeichnen, damit es Tests leicht haben), der Kampf darunter.
// Laufende Bumerangs, Runen und Glutflecken liegen in a.neben und laufen in nebenTick() weiter; nebenBilder() malt sie.
// Die Fähigkeit dazu ('bumerang' beim Schmied, 'bann' beim Zauberer) hat 20 Stufen, Stufe 20 entfesselt die Meisterkunst der Nebenwaffe.

import { NEBENWAFFEN, START_NEBEN, NEBEN_PLUS_MAX, NEBEN_WERTE, SAMMEL_NEBEN } from '../../data/abenteuer/nebenwaffen.js';
import { SELTENHEIT } from '../../data/abenteuer/waffen.js';
import { stufenSchaden, wachstum, explosion, blitzlicht, meisterBereit, meisterNutzen } from './stufen.js';
import { zeichneBumerang } from './nebenbild.js';
import { zeichneRunenkreis } from './runenbild.js';

const ELEMENT_TEXT = { feuer: 'brennt', eis: 'bremst', blitz: 'Blitz springt über', stern: 'Sternenkraft', wucht: 'stößt weit weg', gift: 'vergiftet', seele: 'Besiegte explodieren' };
const BESONDERS = {
  weite: 'fliegt weiter', kreisen: 'kreist am Wendepunkt', doppel: 'zwei auf einmal', splitter: 'splittert beim Umkehren', teilen: 'teilt sich beim Treffer',
  suchen: 'sucht Gegner', zieh: 'zieht Gegner mit', spur: 'Glutspur', raub: 'heilt dich manchmal',
  wurzel: 'hält Gegner fest', heil: 'heilt dich', blitze: 'Blitze zucken', sterne: 'kreisende Sterne', brand: 'brennender Boden',
};

// ---------------- Finden und Ausrüsten ----------------

/** Ausgerüstete Nebenwaffe einer Klasse (Id). */
export function nebenAusgeruestet(flags, klasse) {
  const id = flags?.neben?.[klasse];
  return NEBENWAFFEN[id]?.klasse === klasse ? id : START_NEBEN[klasse];
}

/** Kurzer Text für Menüs: „selten · +1 Schaden · bremst · kreist am Wendepunkt“. */
export function nebenText(w, plus = 0) {
  const extra = Object.keys(BESONDERS).filter((k) => w[k]).map((k) => BESONDERS[k]);
  return [SELTENHEIT[w.selten]?.name ?? 'Start', `+${w.bonus + Math.floor(plus / 2)} Schaden${plus ? ` (+${plus})` : ''}`, ELEMENT_TEXT[w.element], ...extra, `Meisterkunst: ${w.meister}`].filter(Boolean).join(' · ');
}

/** Eine Nebenwaffe finden: neu = Meldung (und anlegen, wenn sie besser ist), doppelt = stärker bis +5, danach ein Edelstein. */
export function nebenFinden(flags, id, items = null, zufall = Math.random) {
  const w = NEBENWAFFEN[id];
  if (!w) return [];
  const art = w.klasse === 'magier' ? 'Bannrune' : 'Bumerang';
  flags.nebenwaffen ??= {};
  if (flags.nebenwaffen[id]) {
    flags.nebenPlus ??= {};
    const plus = flags.nebenPlus[id] ?? 0;
    if (plus < NEBEN_PLUS_MAX) { flags.nebenPlus[id] = plus + 1; return [`${w.name} – den hast du schon!`, `Zusammengeschmiedet: ${w.name} +${plus + 1}.`]; }
    const steine = ['edel_topas', 'edel_rubin', 'edel_smaragd', 'edel_saphir', 'edel_amethyst'];
    const s = steine[Math.floor(zufall() * steine.length)];
    if (items) items[s] = (items[s] ?? 0) + 1;
    return [`${w.name} +${NEBEN_PLUS_MAX} ist schon am stärksten.`, 'Du schmilzt die Kopie zu einem Edelstein ein.'];
  }
  flags.nebenwaffen[id] = true;
  const zeilen = [`Neue Nebenwaffe (${art}): ${w.name}!`, nebenText(w)];
  const jetzt = NEBENWAFFEN[nebenAusgeruestet(flags, w.klasse)];
  if (w.selten > (jetzt?.selten ?? 0)) {
    flags.neben ??= {};
    flags.neben[w.klasse] = id;
    zeilen.push((flags.klasse === 'magier' ? 'magier' : 'krieger') === w.klasse ? 'Du legst sie gleich an (Y antippen).' : 'Sie liegt für deine andere Klasse bereit.');
  } else zeilen.push('Wechseln kannst du im Waffenhaus.');
  return zeilen;
}

/** Zufällige Nebenwaffe zwischen minSelten und maxSelten, am liebsten eine neue der eigenen Klasse. */
export function zufallsNeben(flags, zufall = Math.random, maxSelten = 3, klasse = null, minSelten = 1) {
  const gewicht = (id) => ({ 1: 6, 2: 3, 3: 1 })[NEBENWAFFEN[id].selten] ?? 1;
  let topf = SAMMEL_NEBEN.filter((id) => NEBENWAFFEN[id].selten >= minSelten && NEBENWAFFEN[id].selten <= maxSelten);
  const offen = topf.filter((id) => !flags.nebenwaffen?.[id]);
  if (offen.length) topf = offen;
  if (klasse) { const mein = topf.filter((id) => NEBENWAFFEN[id].klasse === klasse); if (mein.length && zufall() < 0.8) topf = mein; }
  const summe = topf.reduce((s, id) => s + gewicht(id), 0);
  let r = zufall() * summe;
  for (const id of topf) { r -= gewicht(id); if (r < 0) return id; }
  return topf[topf.length - 1] ?? null;
}

/** Liegt in dieser Truhe draußen eine Nebenwaffe? Gibt die Id oder null zurück. */
export function nebenAusTruhe(sorte, stufe, flags, zufall = Math.random) {
  if (zufall() >= (NEBEN_WERTE.truhe[sorte] ?? 0) + stufe * 0.01) return null;
  return zufallsNeben(flags, zufall, sorte === 'gold' || stufe >= 4 ? 3 : sorte === 'silber' || stufe >= 2 ? 2 : 1, flags.klasse ?? null);
}

/** Dungeon-Kammer n: seltene Nebenwaffen (episch bis exotisch). Bosse geben öfter eine. */
export function nebenAusKammer(n, flags, zufall = Math.random, boss = null) {
  if (zufall() >= (boss ? 0.35 : NEBEN_WERTE.dungeon + n * 0.01)) return null;
  const r = zufall();
  const s = boss === 'daemonenfuerst' ? (r < 0.4 ? 6 : 5) : r < (n >= 8 ? 0.05 : 0.01) ? 6 : r < 0.3 + n * 0.02 ? 5 : 4;
  return zufallsNeben(flags, zufall, s, flags.klasse ?? null, s);
}

// ---------------- Kampf ----------------

/** Ausgerüstete Nebenwaffe der eigenen Klasse, mit Stufe (+) aus Doppelfunden. */
export function nebenwaffe(a) {
  const id = nebenAusgeruestet(a.flags, a.klasse());
  return { id, ...NEBENWAFFEN[id], plus: a.flags?.nebenPlus?.[id] ?? 0 };
}

/** Schaden: klein. Wächst mit der Fähigkeit, dem Bonus und den Doppelfunden. */
function schadenVon(a, w, fid) { return NEBEN_WERTE[fid === 'bann' ? 'rune' : 'bumerang'].schaden + w.bonus + Math.floor(w.plus / 2) + stufenSchaden(a.kraft(fid)); }

/** Lebende Gegner nach Abstand. */
function naechste(a, x, y, weite) {
  return a.gegner.filter((g) => g.kp > 0).map((g) => { const [gx, gy] = a._mitte(g); return [g, Math.hypot(gx - x, gy - y)]; })
    .filter(([, d]) => d <= weite).sort((p, q) => p[1] - q[1]).map(([g]) => g);
}
function imKreis(a, x, y, r) { return a.gegner.filter((g) => { const [gx, gy] = a._mitte(g); return Math.hypot(gx - x, gy - y) <= r + (g.boss ? 0.6 : 0); }); }
function betaeube(g, s) { const t = g.boss ? s * 0.3 : s; g.benommen = Math.max(g.benommen ?? 0, t); g.ko = Math.max(g.ko ?? 0, t); }

/** Ein Treffer. Große Bosse verlieren durch eine Nebenwaffe höchstens NEBEN_WERTE.boss ihres Lebens je Wurf. */
function treff(a, world, e, g, schaden, vonX, vonY, o = {}) {
  if (!a.gegner.includes(g)) return;
  if (g.boss && (g.kpMax ?? 0) >= 30) {
    const schon = e.wurf.boss.get(g) ?? 0, rest = Math.ceil(g.kpMax * (e.meister ? NEBEN_WERTE.boss * 3 : NEBEN_WERTE.boss)) - schon;
    if (rest <= 0) return;
    schaden = Math.min(schaden, rest);
    e.wurf.boss.set(g, schon + schaden);
  }
  const [gx, gy] = a._mitte(g);
  a._gegnerGetroffen(world, g, Math.max(1, Math.round(schaden)), gx - vonX, gy - vonY, { element: e.w.element, farbe: e.w.farben[1], sanft: !o.stark, ...o });
  const w = e.w;
  if (w.raub && !e.wurf.geheilt && a.herzen && a.herzen.hp > 0 && a.herzen.hp < a.herzen.max && a.zufall() < w.raub) { a.herzen.hp++; e.wurf.geheilt = true; a._heilFunken?.(a._spieler); }
}

/** Funken in den Farben der Nebenwaffe. */
function funken(a, x, y, w, n, tempo = 2) {
  for (let i = 0; i < n; i++) {
    const r = a.zufall() * Math.PI * 2;
    a.teilchen.push({ x, y, vx: Math.cos(r) * tempo, vy: Math.sin(r) * tempo - 0.5, farbe: i % 3 === 0 ? '#ffffff' : w.farben[i % 2 ? 3 : 0], t: 0, dauer: 0.35 + a.zufall() * 0.2, fall: 0.6, hell: true });
  }
}

/**
 * Y angetippt: Bumerang werfen (Krieger) oder Bannrune legen (Magier).
 * Gibt die Abklingzeit in Sekunden zurück.
 */
export function nebenEinsatz(a, world) {
  const w = nebenwaffe(a);
  a.neben ??= [];
  const p = world.p;
  const [px, py] = a._mitte(p);
  const fid = a.klasse() === 'magier' ? 'bann' : 'bumerang';
  const meister = meisterBereit(a, fid);
  if (meister) meisterNutzen(a, fid, w.meister);
  const wurf = { boss: new Map(), geheilt: false };
  if (fid === 'bumerang') {
    const winkel = a._anvisieren(p, px, py, 7);
    bumerangWurf(a, w, wurf, px, py, winkel, meister);
    a.wurf = { t: 0, winkel, gross: false };
    a.ton('schlag');
    return NEBEN_WERTE.bumerang.pause;
  }
  runeLegen(a, world, w, wurf, px, py, meister, true);
  a.ton('zauber');
  if (w.heil && a.herzen && a.herzen.hp > 0 && a.herzen.hp < a.herzen.max) { a.herzen.hp++; a._heilFunken?.(p); }
  return w.heil ? NEBEN_WERTE.rune.heilPause : NEBEN_WERTE.rune.pause;
}

function bumerangWurf(a, w, wurf, px, py, winkel, meister) {
  const B = NEBEN_WERTE.bumerang, k = a.kraft('bumerang');
  const weite = B.weite + (k >= 3 ? 1 : 0) + wachstum(k) * 1 + (w.weite ?? 0);
  const tempo = B.tempo + (w.tempo ?? 0);
  const schaden = schadenVon(a, w, 'bumerang');
  const hin = new Set(), zurueck = new Set();                           // ein Wurf trifft jeden Gegner hin und zurück je einmal, egal wie viele Bumerangs fliegen
  wurf.takt = new Map();
  const neu = (wk, o = {}) => a.neben.push({ art: 'bumerang', w, wurf, x: px, y: py, winkel: wk, phase: 'hin', strecke: 0, weite, tempo, dreh: 0, t: 0, schaden, gross: B.groesse, hin, zurueck, spurT: 0, verlauf: [], kreisen: w.kreisen || k >= 10, ...o });
  if (meister) { neu(winkel, { phase: 'umlauf', gross: 1.05, meister: true, umlaufT: 0, schaden: schaden + 2, weite: weite + 2, kreisen: true, takt: 0 }); return; }
  const n = Math.min(3, (k >= 15 ? 3 : k >= 5 ? 2 : 1) + (w.doppel ? 1 : 0));
  for (let i = 0; i < n; i++) neu(winkel + (i - (n - 1) / 2) * 0.32);
}

function runeLegen(a, world, w, wurf, x, y, meister, erste) {
  const R = NEBEN_WERTE.rune, k = a.kraft('bann');
  const r = meister ? 3.2 : R.r + (k >= 3 ? 0.3 : 0) + wachstum(k) * 0.6;
  const liegen = meister ? 1 : k >= 5 || w.brand || w.blitze || w.sterne || w.zieh ? R.liegen : 0.45;
  const e = { art: 'rune', w, wurf, x, y, r, t: 0, dauer: liegen, schaden: schadenVon(a, w, 'bann'), takt: 0, pulse: k >= 10 && !meister ? [0.8, 1.6] : [], meister, k };
  a.neben.push(e);
  if (meister) {                                                        // Siegel: alles darin ist gebannt, dann zerbirst es
    for (const g of imKreis(a, x, y, r)) betaeube(g, 1.5);
    blitzlicht(a, 0.3);
  } else puls(a, world, e, 1, true);
  if (erste && k >= 15 && !meister) {                                   // zweite Rune unter dem nächsten Gegner
    const g = naechste(a, x, y, 5).find((q) => { const [gx, gy] = a._mitte(q); return Math.hypot(gx - x, gy - y) > r; });
    if (g) { const [gx, gy] = a._mitte(g); runeLegen(a, world, w, wurf, gx, gy, false, false); }
  }
}

/** Die Rune stößt einmal: Schaden, Rückstoß, beim Dorn festhalten. */
function puls(a, world, e, anteil, stark) {
  for (const g of imKreis(a, e.x, e.y, e.r)) {
    treff(a, world, e, g, Math.ceil(e.schaden * anteil), e.x, e.y, { stark });
    if (e.w.wurzel) betaeube(g, 0.6);
  }
  for (let i = 0; i < 3; i++) a.ringe.push({ x: e.x, y: e.y, t: -i * 0.06, dauer: 0.35, gross: e.r * (0.7 + i * 0.2), farbe: i === 1 ? '#ffffff' : e.w.farben[i ? 3 : 0] });
  funken(a, e.x, e.y, e.w, 10, 3);
}

/** Jeden Takt: Bumerangs fliegen, Runen wirken, Glut brennt. */
export function nebenTick(a, world, dt) {
  if (!a.neben?.length) return;
  const p = a._spieler;
  const [px, py] = p ? a._mitte(p) : [0, 0];
  for (const e of a.neben) {
    e.t += dt;
    if (e.art === 'bumerang') bumerangTick(a, world, e, dt, px, py);
    else if (e.art === 'rune') runeTick(a, world, e, dt);
    else if (e.art === 'glut') {
      for (const g of imKreis(a, e.x, e.y, 0.55)) if (!e.getroffen.has(g)) { e.getroffen.add(g); treff(a, world, e, g, 1, e.x, e.y, { ohneStopp: true }); }
      if (a.zufall() < dt * 8) a.teilchen.push({ x: e.x + (a.zufall() - 0.5) * 0.5, y: e.y, vx: 0, vy: -1.2, farbe: a.zufall() < 0.5 ? '#ffd040' : '#ff6a20', t: 0, dauer: 0.4, fall: -0.2, hell: true });
      if (e.t >= e.dauer) e.weg = true;
    }
  }
  a.neben = a.neben.filter((e) => !e.weg);
}

function bumerangTick(a, world, e, dt, px, py) {
  const w = e.w;
  e.dreh += dt * (e.meister ? 18 : 24);
  e.verlauf.unshift([e.x, e.y]);
  if (e.verlauf.length > 4) e.verlauf.pop();
  if (e.phase === 'umlauf') {                                           // Meisterkunst: kreist zweimal um dich, dann los
    e.umlaufT += dt;
    const wk = e.winkel + e.umlaufT * 9;
    e.x = px + Math.cos(wk) * 2; e.y = py + Math.sin(wk) * 1.5;
    e.takt += dt;
    if (e.takt >= 0.15) { e.takt = 0; for (const g of imKreis(a, e.x, e.y, 1.1)) if (bereitFuer(a, e, g, 0.3)) treff(a, world, e, g, e.schaden, e.x, e.y, { ohneStopp: true }); }
    funken(a, e.x, e.y, w, 2, 1.5);
    if (e.umlaufT >= 1.4) { e.phase = 'hin'; e.x = px; e.y = py; a.wackeln = Math.max(a.wackeln, 0.25); a.ton('wirbel'); }
    return;
  }
  if (e.phase === 'hin') {
    if (w.suchen) {                                                     // Seele: lenkt sanft zum nächsten Gegner
      const g = naechste(a, e.x, e.y, 4)[0];
      if (g) {
        const [gx, gy] = a._mitte(g), soll = Math.atan2(gy - e.y, gx - e.x);
        let d = soll - e.winkel; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        e.winkel += Math.max(-4 * dt, Math.min(4 * dt, d));
      }
    }
    const s = e.tempo * (1 - Math.min(0.55, e.strecke / e.weite * 0.55)) * dt;   // wird zum Wendepunkt hin langsamer
    const nx = e.x + Math.cos(e.winkel) * s, ny = e.y + Math.sin(e.winkel) * s;
    if (world.tileAt?.(Math.floor(nx), Math.floor(ny))?.solid) e.strecke = e.weite;   // Wand oder Baum: sofort umkehren
    else { e.x = nx; e.y = ny; e.strecke += s; }
    treffen(a, world, e, e.hin);
    if (e.strecke >= e.weite) {
      if (w.splitter && !e.mini) splitter(a, world, e);
      e.phase = e.kreisen ? 'kreis' : 'zurueck'; e.kreisT = 0; e.takt = 0;
      e.mx = e.x; e.my = e.y;
    }
  } else if (e.phase === 'kreis') {                                     // dreht am Wendepunkt und trifft alles darum
    e.kreisT += dt;
    const wk = e.kreisT * 14;
    e.x = e.mx + Math.cos(wk) * 0.6; e.y = e.my + Math.sin(wk) * 0.45;
    e.takt += dt;
    if (e.takt >= 0.18) { e.takt = 0; for (const g of imKreis(a, e.mx, e.my, 1.1 * (e.meister ? 1.6 : 1))) if (bereitFuer(a, e, g, 0.18)) treff(a, world, e, g, Math.ceil(e.schaden * 0.5), e.mx, e.my, { ohneStopp: true }); }
    funken(a, e.x, e.y, w, 1, 1.5);
    if (e.kreisT >= (e.meister ? 0.9 : 0.45)) e.phase = 'zurueck';
  } else {                                                              // zurück zur Figur
    const dx = px - e.x, dy = py - e.y, d = Math.hypot(dx, dy);
    const s = e.tempo * 1.15 * dt;
    if (d <= Math.max(0.45, s)) {                                       // gefangen
      e.weg = true; e.phase = 'gefangen';
      a.ringe.push({ x: px, y: py, t: 0, dauer: 0.2, gross: 0.6, farbe: w.farben[1] });
      return;
    }
    e.x += dx / d * s; e.y += dy / d * s;
    const zieh = w.zieh || a.kraft('bumerang') >= 15;
    const neu = treffen(a, world, e, e.zurueck);
    if (zieh) for (const g of neu) if (!g.boss) { g.vx = dx / d * 5; g.vy = dy / d * 5; }
    if (e.t > 6) e.weg = true;                                          // Sicherheit: nie ewig unterwegs
  }
  if (w.spur && (e.spurT += dt) >= 0.22) { e.spurT = 0; a.neben.push({ art: 'glut', w, wurf: e.wurf, x: e.x, y: e.y, t: 0, dauer: 1.4, getroffen: new Set() }); }
  if (a.zufall() < dt * 18) a.teilchen.push({ x: e.x, y: e.y, vx: 0, vy: 0.2, farbe: w.farben[a.zufall() < 0.5 ? 1 : 3], t: 0, dauer: 0.25, fall: 0, hell: true });
}

/** Wirbel-Treffer: derselbe Gegner höchstens alle pause Sekunden, auch wenn mehrere Bumerangs eines Wurfs kreisen. */
function bereitFuer(a, e, g, pause) {
  const m = (e.wurf.takt ??= new Map());
  if (a.time < (m.get(g) ?? -1)) return false;
  m.set(g, a.time + pause);
  return true;
}

/** Trifft jeden Gegner in Reichweite einmal (je Richtung). Gibt die neu getroffenen zurück. */
function treffen(a, world, e, schon) {
  const neu = [];
  for (const g of [...a.gegner]) {
    if (schon.has(g)) continue;
    const [gx, gy] = a._mitte(g);
    if (Math.hypot(gx - e.x, gy - e.y) > e.gross + 0.45 + (g.boss ? 0.5 : 0)) continue;
    schon.add(g);
    treff(a, world, e, g, e.schaden, e.x - Math.cos(e.winkel) * 0.5, e.y - Math.sin(e.winkel) * 0.5);
    funken(a, gx, gy, e.w, 6, 2.5);
    neu.push(g);
    if (e.w.teilen && !e.mini && e.phase === 'hin' && !e.geteilt) {     // Stern: teilt sich in zwei kleine
      e.geteilt = true;
      for (const s of [-0.8, 0.8]) a.neben.push({ ...e, winkel: e.winkel + s, strecke: 0, weite: 1.8, gross: e.gross * 0.6, schaden: Math.ceil(e.schaden / 2), mini: true, verlauf: [], kreisen: false });
    }
  }
  return neu;
}

/** Knochen: drei Splitter fliegen beim Umkehren in die nächsten Gegner. */
function splitter(a, world, e) {
  for (const g of naechste(a, e.x, e.y, 2.8).slice(0, 3)) {
    const [gx, gy] = a._mitte(g);
    treff(a, world, e, g, Math.ceil(e.schaden / 2), e.x, e.y, { ohneStopp: true });
    for (let i = 0; i < 5; i++) { const f = i / 5; a.teilchen.push({ x: e.x + (gx - e.x) * f, y: e.y + (gy - e.y) * f, vx: 0, vy: 0, farbe: e.w.farben[i % 2], t: 0, dauer: 0.2, fall: 0, hell: true }); }
  }
  a.ton('treffer');
}

function runeTick(a, world, e, dt) {
  const w = e.w;
  if (e.meister) {                                                      // Siegel zerbirst
    if (e.t >= 0.9 && !e.geplatzt) {
      e.geplatzt = true;
      for (const g of imKreis(a, e.x, e.y, e.r)) treff(a, world, e, g, e.schaden * 2 + 2, e.x, e.y, { stark: true });
      explosion(a, e.x, e.y, e.r, [w.farben[0], w.farben[1]], 34, false);
      blitzlicht(a, 0.3);
      a.wackeln = Math.max(a.wackeln, 0.4);
      a.ton('boss');
    }
    if (e.t >= e.dauer) e.weg = true;
    return;
  }
  if (e.pulse.length && e.t >= e.pulse[0]) { e.pulse.shift(); puls(a, world, e, 0.6, false); }
  const drin = imKreis(a, e.x, e.y, e.r);
  if (e.k >= 5) for (const g of drin) g.langsam = Math.max(g.langsam ?? 0, 0.3);   // bremst, solange man darin steht
  if (w.zieh) for (const g of drin) if (!g.boss) { const [gx, gy] = a._mitte(g), d = Math.hypot(gx - e.x, gy - e.y); if (d > 0.4) { g.vx = -(gx - e.x) / d * 2.5; g.vy = -(gy - e.y) / d * 2.5; } }
  e.takt += dt;
  if (e.takt >= 0.5) {
    e.takt = 0;
    if (w.brand) for (const g of drin) treff(a, world, e, g, 1, e.x, e.y, { ohneStopp: true });
    if (w.blitze) {
      const g = naechste(a, e.x, e.y, e.r + 1.5)[0];
      if (g) { const [gx, gy] = a._mitte(g); a.blitze.push({ x1: e.x, y1: e.y - 0.3, x2: gx, y2: gy, t: 0 }); treff(a, world, e, g, Math.ceil(e.schaden / 2), e.x, e.y, { ohneStopp: true, kette: true }); a.ton('treffer'); }
    }
  }
  if (w.sterne) {                                                       // drei Sterne kreisen am Rand und treffen, was sie berühren
    e.sternT = (e.sternT ?? 0) + dt;
    if (e.sternT >= 0.3) {
      e.sternT = 0;
      for (let i = 0; i < 3; i++) {
        const wk = e.t * 3 + i * 2.09, sx = e.x + Math.cos(wk) * e.r * 0.8, sy = e.y + Math.sin(wk) * e.r * 0.6;
        for (const g of imKreis(a, sx, sy, 0.5)) treff(a, world, e, g, 1, sx, sy, { ohneStopp: true });
      }
    }
  }
  if (e.t >= e.dauer) e.weg = true;
}

/** Bilder: Runen auf dem Boden (unter allen Figuren), Bumerangs in der Luft. */
export function nebenBilder(a, ctx, camX, camY, T) {
  const out = [];
  for (const e of a.neben ?? []) {
    if (e.art === 'rune') {
      const w = e.w;
      out.push({ y: -1e9 + 1, draw: () => {
        zeichneRunenkreis(ctx, e.x * T - camX, e.y * T - camY, e.r * T, { t: e.t, dauer: Math.max(e.dauer, 0.5), farbe: w.farben[0], time: a.time, runen: w.zeichen ?? 6, hell: e.meister ? 1.6 : 1 });
        if (w.aura) { ctx.globalAlpha = 0.15 + 0.1 * Math.sin(a.time * 6); ctx.fillStyle = w.aura; ctx.beginPath(); ctx.ellipse(e.x * T - camX, e.y * T - camY, e.r * T, e.r * T * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        if (w.sterne) for (let i = 0; i < 3; i++) {
          const wk = e.t * 3 + i * 2.09, sx = (e.x + Math.cos(wk) * e.r * 0.8) * T - camX, sy = (e.y + Math.sin(wk) * e.r * 0.6) * T - camY, u = T / 16;
          ctx.fillStyle = w.farben[1]; ctx.fillRect(Math.round(sx - u), Math.round(sy - 3 * u), Math.ceil(2 * u), Math.ceil(6 * u)); ctx.fillRect(Math.round(sx - 3 * u), Math.round(sy - u), Math.ceil(6 * u), Math.ceil(2 * u));
          ctx.fillStyle = w.farben[3]; ctx.fillRect(Math.round(sx - u), Math.round(sy - u), Math.ceil(2 * u), Math.ceil(2 * u));
        }
      } });
    } else if (e.art === 'glut') {
      out.push({ y: -1e9 + 1, draw: () => {
        const u = T / 16, k = 1 - e.t / e.dauer;
        ctx.globalAlpha = 0.7 * k; ctx.fillStyle = '#ff6a20'; ctx.fillRect(Math.round(e.x * T - camX - 3 * u), Math.round(e.y * T - camY - u), Math.ceil(6 * u), Math.ceil(2 * u));
        ctx.fillStyle = '#ffd040'; ctx.fillRect(Math.round(e.x * T - camX - u), Math.round(e.y * T - camY - u), Math.ceil(2 * u), Math.ceil(u)); ctx.globalAlpha = 1;
      } });
    } else if (e.art === 'bumerang') {
      out.push({ y: e.y + 1, draw: () => {
        e.verlauf.forEach(([vx, vy], i) => zeichneBumerang(ctx, vx * T - camX, vy * T - camY, T, e.w, e.dreh - (i + 1) * 0.5, e.gross, a.time, 0.35 - i * 0.08));   // Schweif
        zeichneBumerang(ctx, e.x * T - camX, e.y * T - camY, T, e.w, e.dreh, e.gross, a.time, 1);
      } });
    }
  }
  return out;
}

/** Name fürs Knopf-Bild. */
export function nebenName(a) { return nebenwaffe(a).name; }
