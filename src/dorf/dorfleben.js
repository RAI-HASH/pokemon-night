// Leben im Heimatdorf: der Bauer läuft zu den reifen Feldern, erntet in seinen Korb und bringt alles in die Farmtruhe;
// der Zwergenschmied hämmert am Amboss (Funken, Klong) und geht ab und zu in seine Schmiede; Hühner picken, Kühe kauen;
// antippen oder mit A ansprechen: Tiere machen Muh oder Gack (einmal am Tag streicheln gibt ein Extra-Stück),
// Leute erzählen etwas. Dazu Rauch aus den Schornsteinen, Herzchen und Sprechblasen.
//
// Die Regeln (Ernten, Säen, Truhe, Wege) stehen in dorf.js; hier wird nur entschieden, wer wann wohin geht, und gezeichnet.

import { OUTFITS } from '../../data/abenteuer/outfits.js';
import { stufe, ernte, pflanze, inTruhe, truheAnzahl, wegSuchen, rundum, anbauOrt, tuerVon, streicheln, wachsTempo, erzFelsen, erzDa, bauAb, lagerStopps, lagerAbholen, insLager, kisteOrt, schmiedekiste, kistePlatz, kisteAbholbar, verfuegbar, reservieren, freigeben } from './dorf.js';
import { SAATEN, KORB_VOLL, SPRUECHE, TIER_LAUTE, ARBEITER, BAUPLAENE, DORF_ITEMS, TIERE } from '../../data/dorf/bauplaene.js';
import { drawPerson } from '../world/draw.js';
import { GEBAEUDE_BILDER } from './gebaeudebild.js';
import { zeichneTier, zeichneHaustier } from './tierbild.js';
import { HAUSTIERE, SAISONS } from '../../data/dorf/natur.js';
import {
  zeichneZwerg, zeichneSchmiede, zeichneMuehle, zeichneGewaechshaus, zeichneBienen, zeichneKorb, zeichneKarren, WARENFARBE, zeichneGlut, zeichneTruheOffen, zeichneBlase, zeichneHerz,
} from './dorfbilder.js';
import { beep, muh, gack, maeh, grunz, wuff, miau } from '../core/audio.js';

const zufall = (a, b) => a + Math.random() * (b - a);
const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)];
const name = (id) => DORF_ITEMS[id]?.name ?? id;
const summe = (o) => Object.values(o ?? {}).reduce((s, n) => s + n, 0);
const nebenan = (n, z) => Math.abs(n.x - z.x) + Math.abs(n.y - z.y) === 1;
/** Am Lagerhaus angekommen: an der Tür, auf dem Feld davor oder gleich neben diesem Feld (dorthin führt auch der Weg). */
const amLager = (n, tuer) => nebenan(n, tuer) || Math.abs(n.x - tuer.x) + Math.abs(n.y - tuer.y - 1) <= 1;
const abstand = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
/** Heutiges Datum (für "einmal am Tag streicheln"). */
export const heute = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function schau(n, z) {
  n.dir = z.x > n.x ? 'right' : z.x < n.x ? 'left' : z.y > n.y ? 'down' : 'up';
}

/** Wo eine Figur gerade gezeichnet wird (mitten im Schritt zwischen zwei Feldern). */
function gezeichnet(n) {
  return n.moving ? { x: n.fromX + (n.x - n.fromX) * n.wp, y: n.fromY + (n.y - n.fromY) * n.wp } : { x: n.x, y: n.y };
}

const TIER_NAME = { huhn: 'Die Hühner', kuh: 'Die Kühe', schaf: 'Die Schafe', schwein: 'Die Schweine' };
const DRAUSSEN = new Set(['schnee', 'blatt', 'bluete', 'rauch', 'funke', 'krume', 'tropfen']);   // gibt es nur im Freien
const TIER_TON = { huhn: gack, kuh: muh, schaf: maeh, schwein: grunz };
const RICHTUNG = { d: 'down', u: 'up', l: 'left', r: 'right' };
/** So lange nach der letzten Nachricht vom Besitzer richten sich die Figuren noch nach ihm (Sekunden). */
const FERN_DAUER = 2.5;

export class DorfLeben {
  constructor(spiel) {
    this.s = spiel;                 // DorfSpiel
    this.g = spiel.g;
    this.teile = [];                // Funken, Rauch, Herzchen, schwebende Texte: { art, x, y, vx, vy, t, dauer, text?, farbe? }
    this.blasen = [];               // Sprechblasen: { n, text, t }
    this.bauer = { phase: 'suchen', t: 1, feld: null, sperre: {} };
    this.zwerg = { phase: 'hin', t: 0.5, schlagT: 0 };
    this.knecht = { phase: 'suchen', t: 1.5, last: 0 };
    this.lagerist = { phase: 'suchen', t: 2, sperre: {} };
    this.rauchT = 0;
    this.truheOffen = 0;            // Sekunden, die der Deckel der Farmtruhe noch offen steht
    this._karte = null;
  }

  get w() { return this.g.world; }

  /** Das Dorf der aktuellen Karte (eigenes oder das des Freundes) oder null. */
  hier() {
    const m = this.w?.map;
    if (!m?.dorf) return null;
    return m.besuch ? this.s.besuchDorf?.dorf ?? null : this.s.dorf;
  }

  npc(rolle) { return this.w?.npcs?.find((n) => n.rolle === rolle) ?? null; }

  /** Läuft der Bauer gerade sichtbar herum? Dann erntet er selbst (sonst rechnet dorf.js die Arbeit im Hintergrund aus). */
  bauerSichtbar() { return this.w?.map?.id === 'heimatdorf' && !!this.npc('bauer') && !!this.s.dorf?.arbeiter?.bauer; }

  // ---------------- jedes Bild ----------------

  update(dt) {
    if (this.w?.map?.hausInnen) {                                      // im Haus: nur Haustier, Herzen und Sprechblasen
      if (this.teile.some((t) => DRAUSSEN.has(t.art))) this.teile = this.teile.filter((t) => !DRAUSSEN.has(t.art));   // kein Schnee im Zimmer
      this._haustierTick(dt);
      this._teile(dt);
      for (const b of this.blasen) b.t += dt;
      this.blasen = this.blasen.filter((b) => b.t < 1.6);
      return;
    }
    const d = this.hier();
    if (!d) { this.teile.length = 0; this.blasen.length = 0; return; }
    const w = this.w;
    if (w.map !== this._karte) {                                        // neu im Dorf (oder Karte umgebaut): neu überlegen
      this._karte = w.map;
      Object.assign(this.bauer, { phase: 'suchen', t: 0.6 });
      if (this.zwerg.phase !== 'drin') Object.assign(this.zwerg, { phase: 'hin', t: 0.3 });
    }
    for (const n of w.npcs) this._bildFuer(n);
    for (const n of w.npcs) {                                          // kleine Bewegungen der Tiere
      if (!n.tier) continue;
      if (n.freude > 0) n.freude -= dt;
      if (n.pick > 0) n.pick -= dt;
      n.pickT = (n.pickT ?? zufall(0.5, 4)) - dt;
      if (n.pickT <= 0) {
        n.pick = n.tier === 'huhn' ? 0.5 : n.tier === 'schwein' ? 1.4 : 0;    // Hühner picken, Schweine wühlen
        n.pickT = zufall(1.2, 4.5);
        if (n.tier === 'schwein' && !n.moving) { const pos = gezeichnet(n); for (let i = 0; i < 3; i++) this.teile.push({ art: 'krume', x: pos.x + (n.dir === 'right' ? 0.9 : 0.1), y: pos.y + 0.8, vx: zufall(-0.8, 0.8), vy: zufall(-2, -1), t: -i * 0.3, dauer: 0.4 }); }
      }
    }
    this._haustierTick(dt);
    this._saisonTeilchen(dt);
    this._teile(dt);
    this._rauch(dt, d);
    this.truheOffen = Math.max(0, this.truheOffen - dt);
    for (const b of this.blasen) b.t += dt;
    this.blasen = this.blasen.filter((b) => b.t < 1.6);
    if (!w.map.besuch) { this._bauerTick(dt, d); this._zwergTick(dt, d); this._knechtTick(dt, d); this._lageristTick(dt, d); return; }
    // Im Dorf des Freundes: ist er selbst da, bewegt sich alles genau wie bei ihm (fernFiguren); sonst laufen sie hier allein
    if (this.fernAktiv()) { this._zwergFunken(dt, d); return; }
    if (w.npcs.some((n) => n.fern)) {                                  // der Besitzer ist gegangen
      for (const n of w.npcs) if (n.fern) Object.assign(n, { fern: false, wander: n.wander0 ?? n.wander, drin: false, arbeit: false, barren: false });
      Object.assign(this.zwerg, { phase: 'hin', t: 0.3 });
    }
    this._zwergTick(dt, d);
  }

  // ---------------- Eine Welt: das Dorf des anderen, während er selbst darin ist ----------------

  /** Kommen gerade Figuren vom Besitzer dieses Dorfs an? */
  fernAktiv() {
    return !!this.w?.map?.besuch && performance.now() - (this.fernT ?? -1e9) < FERN_DAUER * 1000;
  }

  /** Figuren vom Besitzer: [[key, x, y, Richtung, Zeichen]] (Zeichen: 2 arbeitet, 4 im Haus, 8 trägt glühendes Eisen). */
  fernFiguren(liste) {
    if (!this.w?.map?.besuch) return;
    this.fernT = performance.now();
    const nach = new Map(this.w.npcs.filter((n) => n.key).map((n) => [n.key, n]));
    for (const [key, x, y, d, f] of liste) {
      const n = nach.get(key);
      if (!n) continue;
      if (!n.fern) { n.wander0 = n.wander; n.fern = true; }
      n.wander = 0;
      n.pfad = null;
      if (n.x !== x || n.y !== y) {                                    // ein Feld weiter: hinlaufen; weiter weg (oder aus dem Haus): hinsetzen
        const springen = Math.abs(n.x - x) + Math.abs(n.y - y) > 1 || n.drin || (f & 4);
        Object.assign(n, { fromX: springen ? x : n.x, fromY: springen ? y : n.y, x, y, moving: !springen, wp: 0 });
      }
      n.dir = RICHTUNG[d] ?? n.dir;
      n.arbeit = !!(f & 2);
      n.drin = !!(f & 4);
      n.barren = !!(f & 8);
    }
  }

  /** Etwas, das beim anderen im selben Dorf passiert ist: Tier angetippt, Ernte-Text, Truhe auf. */
  fernEreignis(e) {
    if (e.art === 'tier') {
      const n = this.w.npcs.find((m) => m.key === e.key);
      if (n) this._tier(n, { fern: true, text: e.text });
    }
    if (e.art === 'text') this._text(e.x, e.y, e.text, e.farbe, true);
    if (e.art === 'truhe') {
      this.truheOffen = 1.2;
      const t = this.hier() && this._truhe(this.hier());
      if (t) for (let i = 0; i < 5; i++) this.teile.push({ art: 'glitzer', x: t.x + zufall(0.1, 0.9), y: t.y + zufall(0, 0.5), vx: 0, vy: -zufall(0.4, 0.9), t: 0, dauer: zufall(0.5, 0.9) });
    }
  }

  /** Funken beim Hämmern, wenn sich der Zwerg nach dem Besitzer richtet. */
  _zwergFunken(dt, d) {
    const n = this.npc('schmied');
    const o = d.objekte.find((x) => x.art === 'schmiede');
    if (!n?.arbeit || !o) return;
    const st = this.zwerg;
    const takt = 0.62;
    const vorher = (st.schlagT % takt) / takt;
    st.schlagT += dt;
    n.schlag = (st.schlagT % takt) / takt;
    if (vorher < 0.5 && n.schlag >= 0.5) this._schlag(anbauOrt(d, o) ?? tuerVon(o));
  }

  /** Fähigkeit aufgewertet: Funken und Ringe um die Figur (violett beim Zauberer, golden beim Schmied). */
  aufwertFunkeln(klasse) {
    const p = this.w.p;
    const farben = klasse === 'magier' ? ['#c89aff', '#ffffff', '#8a5ae8'] : ['#ffe070', '#ffffff', '#ff9a30'];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      this.teile.push({ art: 'glitzer', x: p.x + 0.5 + Math.cos(a) * 0.3, y: p.y + 0.4 + Math.sin(a) * 0.3, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 1.6 - 0.8, t: -(i % 4) * 0.08, dauer: 0.9, farbe: farben[i % 3] });
    }
    this._text(p.x + 0.5, p.y - 0.4, 'Stufe hoch!', farben[0]);
  }

  // ---------------- Wege ----------------

  _frei(x, y, n, streng = false) {
    const t = this.w.tileAt(x, y);
    if (!t || t.solid || t.requires || t.hazard) return false;
    if (this.w.map.warps?.[`${x},${y}`]) return false;
    if (streng) {                                                      // nach einem Stau: auch um stehende Figuren herum
      if (this.w.npcs.some((o) => o !== n && !o.drin && !n.durch && !(n.rolle && o.rolle) && o.x === x && o.y === y)) return false;   // Arbeiter weichen nur Tieren aus
      const p = this.w.p;
      if (Math.round(p.fx ?? p.x) === x && Math.round(p.fy ?? p.y) === y) return false;
    }
    return true;
  }

  /** Weg zu einem der Ziel-Felder suchen und losgehen. Gibt den Weg zurück oder null. */
  _geh(n, ziele, streng = false) {
    const weg = wegSuchen((x, y) => this._frei(x, y, n, streng), { x: n.x, y: n.y }, ziele);
    if (weg) { n.pfad = weg; n.wartet = 0; }
    return weg;
  }

  _truhe(d) {
    const sch = d.objekte.find((o) => o.art === 'scheune');
    return sch ? anbauOrt(d, sch) : null;
  }

  // ---------------- Bauer ----------------

  _bauerTick(dt, d) {
    const n = this.npc('bauer');
    const a = d.arbeiter?.bauer;
    if (!n || !a) return;
    a.korb ??= {};
    const st = this.bauer;
    if (n.halt > 0) return;
    if (n.pfad?.length && n.wartet > 1.2) { n.pfad = null; n.wartet = 0; st.streng = true; st.phase = 'suchen'; st.t = 0; }   // jemand steht im Weg
    if (n.moving || n.pfad?.length) return;
    st.t -= dt;
    if (st.t > 0) return;
    const now = Date.now();

    if (st.phase === 'zumFeld') {
      const o = d.objekte.find((f) => f.id === st.feld);
      if (o && nebenan(n, o)) { schau(n, o); n.arbeit = true; st.phase = 'arbeit'; st.t = 1.1; return; }
      st.phase = 'suchen';
    }
    if (st.phase === 'arbeit') { n.arbeit = false; this._feldArbeit(d, a, st.feld); st.phase = 'suchen'; st.t = 0.35; return; }
    if (st.phase === 'zurTruhe') {
      const t = this._truhe(d);
      if (t && nebenan(n, t)) { schau(n, t); n.arbeit = true; this.truheOffen = 1.3; st.phase = 'ablegen'; st.t = 0.9; return; }
      st.phase = 'suchen';
    }
    if (st.phase === 'ablegen') { n.arbeit = false; this._ablegen(d, a); st.phase = 'suchen'; st.t = 1.2; return; }

    // suchen: Korb voll -> Truhe; sonst reife Felder, dann leere Felder (wenn Saat da ist)
    const streng = st.streng;
    st.streng = false;
    const items = this.g.items;
    const korb = summe(a.korb);
    const felder = d.objekte.filter((o) => o.art === 'feld' && !(st.sperre[o.id] > now));
    const reif = felder.filter((o) => stufe(o, now) === 3);
    const saatDa = Object.keys(SAATEN).some((s) => (items[s] ?? 0) > 0);
    const leer = saatDa ? felder.filter((o) => !o.saat) : [];
    const truhe = this._truhe(d);
    if (korb > 0 && (korb >= KORB_VOLL || !reif.length)) {
      if (!truhe) { this._ablegen(d, a); return; }                    // alter Spielstand ohne Platz für die Truhe: gleich ablegen
      if (this._geh(n, rundum(truhe.x, truhe.y), streng)) { st.phase = 'zurTruhe'; return; }
    }
    for (const liste of [reif, leer]) {
      if (!liste.length) continue;
      const weg = this._geh(n, liste.flatMap((o) => rundum(o.x, o.y)), streng);
      if (weg) {
        const [ex, ey] = weg.length ? weg[weg.length - 1] : [n.x, n.y];
        st.feld = liste.find((o) => Math.abs(o.x - ex) + Math.abs(o.y - ey) === 1)?.id;
        st.phase = 'zumFeld';
        return;
      }
      for (const o of liste) st.sperre[o.id] = now + 20000;           // gerade nicht erreichbar: später nochmal
    }
    st.t = zufall(2.5, 6);                                             // nichts zu tun: bei der Scheune herumschlendern
    const sch = d.objekte.find((o) => o.art === 'scheune');
    if (!sch) return;
    const t = tuerVon(sch);
    const ziel = [t.x + Math.round(zufall(-2, 2)), t.y + 1 + Math.round(zufall(0, 2))];
    if (this._frei(ziel[0], ziel[1], n)) this._geh(n, [ziel]);
  }

  _feldArbeit(d, a, id) {
    const o = d.objekte.find((f) => f.id === id);
    if (!o) return;
    const items = this.g.items;
    const vorher = o.saat;
    if (stufe(o) === 3) {
      const e = ernte(o);
      a.korb[e.item] = (a.korb[e.item] ?? 0) + e.menge;
      this._text(o.x + 0.5, o.y, `+${e.menge} ${name(e.item)}`, '#2f7d32');
      this._leise(o, () => this.g.ton?.('gras'));
    }
    if (!o.saat) {
      const saat = vorher && (items[vorher] ?? 0) > 0 ? vorher : Object.keys(SAATEN).filter((s) => (items[s] ?? 0) > 0).sort((x, y) => items[y] - items[x])[0];
      if (saat) {
        items[saat] -= 1;
        pflanze(o, saat, Date.now(), wachsTempo(d, o));
        for (let i = 0; i < 4; i++) this.teile.push({ art: 'krume', x: o.x + 0.5, y: o.y + 0.6, vx: zufall(-1.2, 1.2), vy: zufall(-2.2, -1), t: 0, dauer: 0.45 });
      }
    }
  }

  _ablegen(d, a) {
    const korb = Object.entries(a.korb ?? {}).filter(([, n]) => n > 0);
    if (!korb.length) return;
    for (const [id, n] of korb) inTruhe(d, id, n);
    a.korb = {};
    this.truheOffen = 1.3;
    this.g.online?.dorfEreignis({ art: 'truhe' });
    const t = this._truhe(d);
    if (t) for (let i = 0; i < 6; i++) this.teile.push({ art: 'glitzer', x: t.x + zufall(0.1, 0.9), y: t.y + zufall(0, 0.5), vx: 0, vy: -zufall(0.4, 0.9), t: 0, dauer: zufall(0.5, 0.9) });
    this.s.meldung(`Bauer: ${korb.map(([id, n]) => `+${n} ${name(id)}`).join('  ')} in die Farmtruhe`);
  }

  // ---------------- Schmiedknecht: Erz von den Felsen holen ----------------

  _knechtTick(dt, d) {
    const n = this.npc('knecht');
    const a = d.arbeiter?.knecht;
    if (!n || !a || a.pause) return;
    const st = this.knecht;
    a.sack ??= {};                                                     // was er trägt (steht im Spielstand: geht beim Schließen nicht verloren)
    const imSack = a.sack.erz ?? 0;
    n.traegt = imSack > 0;
    const abbrechen = () => { freigeben(d, 'knecht'); st.phase = 'suchen'; st.t = 0; };
    if (n.halt > 0) { n.arbeit = false; return; }
    if (st.phase === 'hacken') {                                       // Spitzhacke schwingen: Funken am Felsen
      st.t -= dt;
      const vorher = st.hieb ?? 0;
      st.hieb = (vorher + dt) % 0.5;
      if (st.hieb < vorher) { for (let i = 0; i < 4; i++) this.teile.push({ art: 'funke', x: st.fels[0] + 0.5, y: st.fels[1] + 0.5, vx: zufall(-2, 2), vy: zufall(-3, -1), t: 0, dauer: 0.35 }); this._leise({ x: st.fels[0], y: st.fels[1] }, () => this.g.ton?.('treffer')); }
      if (st.t > 0) return;
      n.arbeit = false;
      const e = bauAb(d, st.fels[0], st.fels[1]);
      if (e) { a.sack[e.item] = (a.sack[e.item] ?? 0) + e.menge; this._text(st.fels[0] + 0.5, st.fels[1], `+${e.menge} Erz`, '#8a8a98'); }
      st.phase = 'suchen'; st.t = 0.3;
      this.s.karteNeu();                                               // der Fels ist jetzt leer
      return;
    }
    if (n.pfad?.length && n.wartet > 1.2) { n.pfad = null; n.wartet = 0; abbrechen(); }
    if (n.moving || n.pfad?.length) return;
    st.t -= dt;
    if (st.t > 0) return;
    if (st.phase === 'zumFels') {
      if (nebenan(n, { x: st.fels[0], y: st.fels[1] }) && erzDa(d, st.fels[0], st.fels[1])) { schau(n, { x: st.fels[0], y: st.fels[1] }); n.arbeit = true; st.phase = 'hacken'; st.t = 1.6; return; }
      st.phase = 'suchen';
    }
    if (st.phase === 'zumLager') {                                     // 1 Erz aus dem Lager holen (eingeplant, also für andere reserviert)
      if (st.ziel && amLager(n, st.ziel)) { schau(n, st.ziel); n.arbeit = true; st.phase = 'holen'; st.t = 0.6; return; }
      abbrechen();
    }
    if (st.phase === 'holen') {
      n.arbeit = false;
      const nimm = Math.min(1, verfuegbar(d, 'lager', 'erz', 'knecht'), kistePlatz(d, imSack));
      freigeben(d, 'knecht');
      if (nimm > 0) { d.lager.erz -= nimm; a.sack.erz = imSack + nimm; this._text(n.x + 0.5, n.y - 0.3, '+1 Erz aus dem Lager', '#8a8a98'); }
      st.phase = 'suchen'; st.t = 0.3;
      return;
    }
    if (st.phase === 'zurKiste') {
      if (st.ziel && nebenan(n, st.ziel)) { schau(n, st.ziel); n.arbeit = true; st.phase = 'ablegen'; st.t = 0.7; return; }
      st.phase = 'suchen';
    }
    if (st.phase === 'ablegen') {
      n.arbeit = false; n.traegt = false;
      const k = schmiedekiste(d);
      const sack = Object.entries(a.sack).filter(([, m]) => m > 0);
      for (const [id, m] of sack) k[id] = (k[id] ?? 0) + m;
      a.sack = {};
      if (sack.length) { this.s.meldung(`Schmiedknecht: ${sack.map(([id, m]) => `+${m} ${name(id)}`).join('  ')} in die Schmiedekiste`); this.s.karteNeu(); this.g.save?.(); }
      st.phase = 'suchen'; st.t = 1.2;
      return;
    }
    const felsen = erzFelsen(d).filter(([x, y]) => erzDa(d, x, y));
    const schmiede = d.objekte.find((o) => o.art === 'schmiede');
    const kiste = schmiede ? kisteOrt(d, schmiede) ?? anbauOrt(d, schmiede) ?? tuerVon(schmiede) : null;
    if (imSack > 0 && (imSack >= 4 || !felsen.length || st.ausLager) && kiste) {   // Sack voll, kein Fels mehr oder Erz aus dem Lager: zur Kiste
      st.ziel = kiste;
      if (this._geh(n, rundum(kiste.x, kiste.y))) { st.phase = 'zurKiste'; st.ausLager = false; return; }
    }
    if (felsen.length) {                                               // zuerst Erz von den Felsen
      const weg = this._geh(n, felsen.flatMap(([x, y]) => rundum(x, y)));
      if (weg) {
        const [ex, ey] = weg.length ? weg[weg.length - 1] : [n.x, n.y];
        st.fels = felsen.find(([x, y]) => Math.abs(x - ex) + Math.abs(y - ey) === 1);
        if (st.fels) { st.phase = 'zumFels'; return; }
      }
    }
    const lagerhaus = d.objekte.find((o) => o.art === 'lagerhaus');   // nichts an den Felsen: 1 Erz aus dem Lager, solange die Kiste Platz hat
    if (schmiede && lagerhaus && imSack === 0 && kistePlatz(d) > 0 && verfuegbar(d, 'lager', 'erz', 'knecht') >= 1) {
      const tuer = tuerVon(lagerhaus);
      if (this._geh(n, [[tuer.x, tuer.y + 1], ...rundum(tuer.x, tuer.y + 1)])) {
        reservieren(d, 'knecht', 'lager', 'erz', 1);
        st.ziel = tuer; st.phase = 'zumLager'; st.ausLager = true;
        return;
      }
    }
    st.t = zufall(3, 6);                                               // nichts zu tun: bei der Schmiede warten
    if (schmiede) { const t = tuerVon(schmiede); const z = [t.x + Math.round(zufall(-2, 2)), t.y + 1 + Math.round(zufall(0, 1))]; if (this._frei(z[0], z[1], n)) this._geh(n, [z]); }
  }

  // ---------------- Lagerist mit Karren ----------------

  _lageristTick(dt, d) {
    const n = this.npc('lagerist');
    const a = d.arbeiter?.lagerist;
    const haus = d.objekte.find((o) => o.art === 'lagerhaus');
    if (!n || !a || !haus || a.pause) return;
    n.durch = true;                                                    // mit dem Karren geht er durch die Leute durch
    a.karren ??= {};
    const st = this.lagerist;
    if (n.halt > 0) { n.arbeit = false; return; }
    if (n.pfad?.length && n.wartet > 1.2) { n.pfad = null; n.wartet = 0; freigeben(d, 'lagerist'); st.phase = 'suchen'; st.t = 0; }
    if (n.moving || n.pfad?.length) return;
    st.t -= dt;
    if (st.t > 0) return;
    const now = Date.now();
    const tuer = tuerVon(haus);
    if (st.phase === 'hin') {
      if (st.ziel && nebenan(n, st.ziel)) { schau(n, st.ziel); n.arbeit = true; st.phase = 'laden'; st.t = 0.9; return; }
      freigeben(d, 'lagerist');
      st.phase = 'suchen';
    }
    if (st.phase === 'laden') {
      n.arbeit = false;
      const o = d.objekte.find((x) => x.id === st.stopp?.id);
      const waren = o ? lagerAbholen(d, { art: st.stopp.art, o }, now, 'lagerist') : {};
      freigeben(d, 'lagerist');
      if (st.stopp?.art === 'kiste') this.s.karteNeu();
      for (const [id, k] of Object.entries(waren)) a.karren[id] = (a.karren[id] ?? 0) + k;
      const text = Object.entries(waren).map(([id, k]) => `+${k} ${name(id)}`).join(' ');
      if (text) { this._text(n.x + 0.5, n.y - 0.3, text, '#2f7d32'); this._leise(n, () => this.g.ton?.('fund')); if (st.stopp.art === 'truhe') this.truheOffen = 1.2; }
      st.sperre[st.stopp?.id + st.stopp?.art] = now + 15000;
      st.phase = 'suchen'; st.t = 0.4;
      return;
    }
    if (st.phase === 'heim') {
      if (amLager(n, tuer)) { schau(n, tuer); n.arbeit = true; st.phase = 'abladen'; st.t = 1; return; }
      st.phase = 'suchen';
    }
    if (st.phase === 'abladen') {
      n.arbeit = false;
      const geladen = Object.entries(a.karren).filter(([, k]) => k > 0);
      insLager(d, a.karren);
      a.karren = {};
      if (geladen.length) {
        this.s.meldung(`Lagerist: ${geladen.map(([id, k]) => `+${k} ${name(id)}`).join('  ')} ins Lagerhaus`);
        for (let i = 0; i < 8; i++) this.teile.push({ art: 'glitzer', x: tuer.x + zufall(0, 1), y: tuer.y + zufall(0, 0.6), vx: 0, vy: -zufall(0.4, 0.9), t: 0, dauer: zufall(0.5, 0.9) });
        this.g.save?.();
      }
      st.phase = 'suchen'; st.t = 1.5;
      return;
    }
    // suchen: Karren voll oder nichts mehr zu holen -> Lagerhaus; sonst zum nächsten Gebäude mit Waren
    const geladen = Object.values(a.karren).reduce((s, k) => s + k, 0);
    const stopps = lagerStopps(d, now).filter((s) => !(st.sperre[s.o.id + s.art] > now));
    if (geladen > 0 && (geladen >= 20 || !stopps.length)) {
      if (this._geh(n, [[tuer.x, tuer.y + 1], ...rundum(tuer.x, tuer.y + 1)])) { st.phase = 'heim'; return; }
    }
    for (const s of stopps) {
      const ziel = s.art === 'truhe' ? this._truhe(d) ?? tuerVon(s.o) : s.art === 'kiste' ? kisteOrt(d, s.o) ?? tuerVon(s.o) : tuerVon(s.o);
      if (!ziel) continue;
      if (this._geh(n, rundum(ziel.x, ziel.y))) {
        st.ziel = ziel; st.stopp = { id: s.o.id, art: s.art }; st.phase = 'hin';
        if (s.art === 'kiste') { const { eisen, erz } = kisteAbholbar(d, 'lagerist'); reservieren(d, 'lagerist', 'kiste', 'eisen', eisen); reservieren(d, 'lagerist', 'kiste', 'erz', erz); }   // für Schmied und Knecht gesperrt
        return;
      }
      st.sperre[s.o.id + s.art] = now + 20000;                         // gerade nicht erreichbar
    }
    st.t = zufall(3, 6);                                               // alles abgeholt: vor dem Lagerhaus warten
    const z = [tuer.x + Math.round(zufall(-2, 2)), tuer.y + 1 + Math.round(zufall(0, 2))];
    if (this._frei(z[0], z[1], n)) this._geh(n, [z]);
  }

  // ---------------- Zwergenschmied ----------------

  _zwergTick(dt, d) {
    const n = this.npc('schmied');
    const o = d.objekte.find((x) => x.art === 'schmiede');
    if (!n || !o) return;
    const st = this.zwerg;
    const amb = anbauOrt(d, o);
    const t = tuerVon(o);
    const vor = [t.x, t.y + 1];
    const platz = amb ? rundum(amb.x, amb.y).filter(([x, y]) => this._frei(x, y, n)).sort((p, q) => abstand(p, vor) - abstand(q, vor))[0] : vor;
    if (n.halt > 0) { n.arbeit = false; return; }
    if (n.pfad?.length && n.wartet > 1.2) { n.pfad = null; n.wartet = 0; st.streng = true; st.t = 0; }
    if (n.moving || n.pfad?.length) return;

    if (st.phase === 'hammer') {
      n.arbeit = true;
      st.t -= dt;
      const takt = 0.62;
      const vorher = (st.schlagT % takt) / takt;
      st.schlagT += dt;
      n.schlag = (st.schlagT % takt) / takt;
      if (vorher < 0.5 && n.schlag >= 0.5) this._schlag(amb ?? { x: t.x, y: t.y });   // Hammer trifft
      if (st.t <= 0) { n.arbeit = false; n.barren = false; st.phase = 'zurTuer'; st.t = 0.3; }
      return;
    }
    if (st.phase === 'drin') {
      st.t -= dt;
      if (st.t > 0) return;
      if (!this._frei(vor[0], vor[1], n, true)) { st.t = 0.5; return; }   // jemand steht vor der Tür: kurz warten
      Object.assign(n, { drin: false, x: vor[0], y: vor[1], fromX: vor[0], fromY: vor[1], dir: 'down', barren: true });
      st.phase = 'hin';
      st.t = 0.5;
      return;
    }
    st.t -= dt;
    if (st.t > 0) return;
    if (st.phase === 'zurTuer') {
      if (n.x === vor[0] && n.y === vor[1]) { n.dir = 'up'; n.drin = true; st.phase = 'drin'; st.t = zufall(3, 6); return; }
      if (!this._geh(n, [vor], st.streng)) { st.phase = 'hin'; st.t = 1; }
      st.streng = false;
      return;
    }
    // hin: zum Amboss
    if (platz && n.x === platz[0] && n.y === platz[1]) {
      schau(n, amb ?? { x: t.x, y: t.y });
      st.phase = 'hammer';
      st.t = zufall(10, 20);
      st.schlagT = 0;
      return;
    }
    if (!platz || !this._geh(n, [platz], st.streng)) st.t = 1.5;
    st.streng = false;
  }

  _schlag(amb) {
    for (let i = 0; i < 7; i++) {
      this.teile.push({ art: 'funke', x: amb.x + 0.5 + zufall(-0.1, 0.1), y: amb.y + 0.3, vx: zufall(-2.6, 2.6), vy: zufall(-3.4, -1.2), t: 0, dauer: zufall(0.25, 0.55) });
    }
    this._leise(amb, (laut) => { beep(1900, 0.035, 0, 0.035 * laut); beep(2700, 0.05, 0.012, 0.02 * laut); });
  }

  /** Geräusch nur, wenn man in der Nähe ist (leiser, je weiter weg). */
  _leise(ort, ton) {
    const p = this.w.p;
    const weit = Math.hypot((p.fx ?? p.x) - ort.x, (p.fy ?? p.y) - ort.y);
    if (weit < 6) ton(1 - weit / 7);
  }

  // ---------------- Antippen / Ansprechen ----------------

  /** A vor einer Figur oder auf sie getippt. */
  aktion(n) {
    if (n.tier) { this._tier(n); return; }
    const g = this.g;
    n.halt = 2.5;
    const zeilen = [wahl(SPRUECHE[n.rolle] ?? ['Hallo!'])];
    if (this.w.map.besuch) zeilen.push(`Ich arbeite hier für ${this.s.besuchDorf?.profil?.name ?? 'deinen Freund'}.`);
    else zeilen.push(...this._status(n.rolle));
    g.dialog.open(zeilen);
  }

  _status(rolle) {
    const d = this.s.dorf;
    const zeilen = [];
    if (rolle === 'bauer') {
      const korb = Object.entries(d.arbeiter.bauer?.korb ?? {}).filter(([, n]) => n > 0);
      if (korb.length) zeilen.push(`Im Korb habe ich gerade ${korb.map(([id, n]) => `${n} ${name(id)}`).join(', ')}.`);
      const inDer = truheAnzahl(d);
      zeilen.push(inDer ? `In der Farmtruhe liegen ${inDer} Sachen für dich. Hol sie dir!` : 'Die Farmtruhe ist noch leer. Ich bring bald was!');
      if (!Object.keys(SAATEN).some((s) => (this.g.items[s] ?? 0) > 0)) zeilen.push('Mir ist die Saat ausgegangen. Kauf neue an der Marktkiste!');
    } else if (ARBEITER[rolle]) zeilen.push(ARBEITER[rolle].text);
    return zeilen;
  }

  _tier(n, { fern = false, text = null } = {}) {
    const g = this.g;
    n.freude = 1;
    n.cool = 2.5;
    n.pick = 0;
    const laut = text ?? wahl(TIER_LAUTE[n.tier] ?? ['?']);
    if (!fern) g.online?.dorfEreignis({ art: 'tier', key: n.key, text: laut });   // der andere sieht und hört es auch
    this.blasen = this.blasen.filter((b) => b.n !== n);
    this.blasen.push({ n, text: laut, t: 0 });
    (TIER_TON[n.tier] ?? gack)();
    const pos = gezeichnet(n);
    for (let i = 0; i < 3; i++) this.teile.push({ art: 'herz', x: pos.x + 0.5 + zufall(-0.35, 0.35), y: pos.y + 0.1, vx: zufall(-0.3, 0.3), vy: -zufall(0.8, 1.3), t: -i * 0.15, dauer: 1.1 });
    if (fern) return;
    if (this.w.map.besuch) {                                           // im Dorf des Freundes: Streicheln ist Hilfe, er bekommt das Extra-Stück
      const fremd = this.s.besuchDorf?.dorf?.objekte.find((o) => o.id === n.stall);
      if (!fremd || !g.online?.partner || !streicheln(fremd, heute())) return;
      g.online.hilfe({ art: 'streicheln', id: fremd.id, tag: heute() });
      g.jingle?.();
      for (let i = 0; i < 5; i++) this.teile.push({ art: 'herz', x: pos.x + 0.5 + zufall(-0.6, 0.6), y: pos.y, vx: zufall(-0.5, 0.5), vy: -zufall(1, 1.6), t: -0.3 - i * 0.12, dauer: 1.3 });
      this.s.meldung(`Gestreichelt! ${this.s.besuchDorf?.profil?.name ?? 'Dein Freund'} bekommt 1 ${name(TIERE[fremd.art].ware)} extra.`);
      return;
    }
    const stall = this.s.dorf.objekte.find((o) => o.id === n.stall);
    if (stall && streicheln(stall, heute())) {                        // einmal am Tag: Extra-Stück beim nächsten Abholen
      g.jingle?.();
      for (let i = 0; i < 5; i++) this.teile.push({ art: 'herz', x: pos.x + 0.5 + zufall(-0.6, 0.6), y: pos.y, vx: zufall(-0.5, 0.5), vy: -zufall(1, 1.6), t: -0.3 - i * 0.12, dauer: 1.3 });
      this.s.meldung(`${TIER_NAME[n.tier] ?? 'Die Tiere'} haben dich lieb!`);
      this.s.meldung(`+1 ${name(TIERE[stall.art].ware)} beim nächsten Abholen`);
    }
  }

  /** Antippen auf dem Bildschirm (Canvas-Pixel). Gibt true zurück, wenn eine Figur getroffen wurde. */
  antippen(px, py) {
    const k = this.w?.kamera;
    if (!k || !this.hier()) return false;
    const x = (px + k.camX) / k.T, y = (py + k.camY) / k.T;
    const h = this.haustier;
    if (h?.da && Math.hypot(h.x + 0.5 - x, h.y + 0.6 - y) < 0.7) { this.haustierLaut(); return true; }
    let beste = null, bestAbstand = 0.85;
    for (const n of this.w.visibleNpcs()) {
      if (!n.aktion) continue;
      const pos = gezeichnet(n);
      const a = Math.hypot(pos.x + 0.5 - x, pos.y + 0.55 - y);
      if (a < bestAbstand) { beste = n; bestAbstand = a; }
    }
    if (!beste) return false;
    if (beste.tier) {
      const p = this.w.p;
      schau(beste, { x: Math.round(p.fx ?? p.x), y: Math.round(p.fy ?? p.y) });
    }
    this.aktion(beste);
    return true;
  }

  // ---------------- Teilchen ----------------

  _text(x, y, text, farbe, fern = false) {
    this.teile.push({ art: 'text', x, y, vx: 0, vy: -0.7, t: 0, dauer: 1.3, text, farbe });
    if (!fern) this.g.online?.dorfEreignis({ art: 'text', x, y, text, farbe });
  }

  _rauch(dt, d) {
    this.rauchT += dt;
    if (this.rauchT < 0.32) return;
    this.rauchT = 0;
    if (this.teile.length > 160) return;
    const zwergDrin = this.npc('schmied')?.drin;
    for (const o of d.objekte) {
      if (o.art === 'schmiede') this.teile.push({ art: 'rauch', x: o.x + 3.22 + zufall(-0.1, 0.1), y: o.y - 0.95, vx: zufall(0.15, 0.35), vy: -zufall(0.45, 0.7), t: 0, dauer: zufall(2.2, 3), dunkel: !!zwergDrin });
      if (o.art === 'baeckerei' && d.arbeiter?.baecker && Math.random() < 0.6) this.teile.push({ art: 'rauch', x: o.x + 3.31, y: o.y - 0.9, vx: zufall(0.1, 0.3), vy: -zufall(0.35, 0.55), t: 0, dauer: zufall(1.8, 2.6) });
    }
  }

  _teile(dt) {
    for (const t of this.teile) {
      t.t += dt;
      if (t.t < 0) continue;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      if (t.art === 'funke' || t.art === 'krume' || t.art === 'tropfen') t.vy += 9 * dt;
      if (t.art === 'konfetti') { t.vy += 3 * dt; t.vx *= 0.98; }
      if (t.art === 'herz') t.vx *= 0.97;
      if (t.art === 'blatt' || t.art === 'bluete') t.vx = t.wind + Math.sin(t.t * 2.5 + t.phase) * 0.8;   // schaukeln im Wind
      if (t.art === 'schnee') t.vx = Math.sin(t.t * 1.5 + t.phase) * 0.35;
    }
    this.teile = this.teile.filter((t) => t.t < t.dauer);
  }

  // ---------------- Haustier ----------------

  /** Dein Haustier (aus dem eigenen Dorf): läuft hinter dir her, auch im Dorf des Freundes; "bleibt" = sitzt im Tierkorb. */
  _haustierTick(dt) {
    const eigen = this.s.dorf;
    const info = eigen?.haustier;
    const korb = eigen?.objekte.find((o) => o.art === 'tierkorb');
    if (!info || !korb || (info.bleibt && this.w.map.id !== 'heimatdorf')) { if (this.haustier) this.haustier.da = false; return; }
    const p = this.w.p;
    const px = p.fx ?? p.x, py = p.fy ?? p.y;
    let h = this.haustier;
    if (!h || h.karte !== this.w.map || !h.da) {
      h = this.haustier = { x: info.bleibt ? korb.x : px, y: info.bleibt ? korb.y : py + 0.6, dir: 'down', spur: [], karte: this.w.map, sitzT: 0, freude: 0 };
    }
    Object.assign(h, { da: true, art: info.art, farbe: HAUSTIERE[info.art].farben[info.farbe] ?? '#a0683a' });
    h.freude = Math.max(0, h.freude - dt);
    if (info.bleibt) { Object.assign(h, { x: korb.x, y: korb.y - 0.1, moving: false, sitzt: true, dir: 'down' }); return; }
    const letzte = h.spur[h.spur.length - 1];
    if (!letzte || letzte[0] !== p.x || letzte[1] !== p.y) { h.spur.push([p.x, p.y]); if (h.spur.length > 3) h.spur.shift(); }
    const ziel = h.spur.length >= 2 ? h.spur[h.spur.length - 2] : [px, py];   // das Feld, auf dem du gerade warst
    const dx = ziel[0] - h.x, dy = ziel[1] - h.y;
    const weit = Math.hypot(dx, dy);
    if (weit > 5) { Object.assign(h, { x: ziel[0], y: ziel[1] }); return; }   // zu weit weg (z. B. Portal): gleich hinterher
    if (weit > 0.05) {
      const schritt = Math.min(weit, dt * (weit > 1.5 ? 6 : 4));
      h.x += (dx / weit) * schritt;
      h.y += (dy / weit) * schritt;
      h.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      h.moving = true;
      h.sitzT = 0;
    } else {
      h.moving = false;
      h.sitzT += dt;
    }
    h.sitzt = h.sitzT > 2.5;
  }

  /** Haustier angetippt: es freut sich. */
  haustierLaut() {
    const h = this.haustier;
    const info = this.s.dorf?.haustier;
    if (!h || !info) return;
    h.freude = 1.5;
    (info.art === 'katze' ? miau : wuff)();
    this.blasen = this.blasen.filter((b) => b.n !== h);
    this.blasen.push({ n: h, text: wahl(HAUSTIERE[info.art].laute), t: 0 });
    for (let i = 0; i < 3; i++) this.teile.push({ art: 'herz', x: h.x + 0.5 + zufall(-0.3, 0.3), y: h.y + 0.2, vx: zufall(-0.3, 0.3), vy: -zufall(0.8, 1.3), t: -i * 0.15, dauer: 1.1 });
  }

  /** Für den Mitspieler: wo dein Haustier gerade ist. */
  haustierPos() {
    const h = this.haustier;
    if (!h?.da) return null;
    return [+h.x.toFixed(2), +h.y.toFixed(2), h.dir, h.art, h.farbe, h.moving ? 1 : 0, h.sitzt ? 1 : 0];
  }

  // ---------------- Jahreszeiten und Angeln ----------------

  /** Blüten im Frühling, Blätter im Herbst, Schnee im Winter: rund um dich in der Luft. */
  _saisonTeilchen(dt) {
    const art = SAISONS[this.s.saison?.()]?.teilchen;
    if (!art) return;
    this.saisonT = (this.saisonT ?? 0) + dt;
    const takt = art === 'schnee' ? 0.07 : 0.25;
    if (this.saisonT < takt) return;
    this.saisonT = 0;
    if (this.teile.filter((t) => t.art === art).length > (art === 'schnee' ? 70 : 24)) return;
    const p = this.w.p;
    const farben = art === 'blatt' ? ['#e07a30', '#c8502a', '#e8b040', '#a8602a'] : ['#ffc0dc', '#ffe0ec', '#ff90b8'];
    this.teile.push({
      art, x: (p.fx ?? p.x) + zufall(-7, 8), y: (p.fy ?? p.y) - zufall(5, 8), vx: 0, vy: art === 'schnee' ? zufall(0.7, 1.3) : zufall(0.6, 1),
      t: 0, dauer: zufall(8, 12), phase: zufall(0, 6), wind: zufall(-0.4, 0.6), farbe: wahl(farben), gross: Math.random() < 0.3,
    });
  }

  /** Angelschnur von der Figur zum Schwimmer; beim Biss taucht er unter und ein Ausrufezeichen erscheint. */
  _angelMalen(ctx, a, sx, sy, T, zeit) {
    const u = T / 16;
    const p = this.w.p;
    const hx = sx(p.fx ?? p.x) + T * (p.dir === 'left' ? 0.1 : p.dir === 'right' ? 0.9 : 0.75), hy = sy(p.fy ?? p.y) + T * 0.45;
    const flug = Math.min(1, a.t / 0.45);                               // der Schwimmer fliegt erst hin
    const bx = hx + (sx(a.x) + T / 2 - hx) * flug, by = hy + (sy(a.y) + T / 2 - hy) * flug - Math.sin(flug * Math.PI) * T * 0.8;
    const zucken = a.phase === 'biss' ? Math.round(Math.abs(Math.sin(zeit * 30)) * 2 * u) : Math.round(Math.sin(zeit * 3) * u * 0.6);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = Math.max(1, u * 0.5);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo((hx + bx) / 2, Math.max(hy, by) + T * 0.3, bx, by + zucken);
    ctx.stroke();
    if (flug >= 1) {                                                    // Wellenringe
      const ring = ((zeit * 0.8) % 1) * T * 0.45;
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - ring / (T * 0.45))})`;
      ctx.strokeRect(Math.round(bx - ring), Math.round(by + u - ring * 0.4), Math.round(ring * 2), Math.round(ring * 0.8));
    }
    ctx.fillStyle = '#1d1a2e';
    ctx.fillRect(Math.round(bx - 2 * u), Math.round(by - 2 * u + zucken), Math.ceil(4 * u), Math.ceil(4 * u));
    ctx.fillStyle = '#e0394a';
    ctx.fillRect(Math.round(bx - 1.5 * u), Math.round(by - 1.5 * u + zucken), Math.ceil(3 * u), Math.ceil(1.5 * u));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(bx - 1.5 * u), Math.round(by + zucken), Math.ceil(3 * u), Math.ceil(1.5 * u));
    if (a.phase === 'biss') zeichneBlase(ctx, bx - T * 0.3, by - T * 1.1, T, '!');
  }

  /** Gießen im Dorf des Freundes: Wassertropfen über dem Acker. */
  giessenFx(o) {
    for (let i = 0; i < 14; i++) this.teile.push({ art: 'tropfen', x: o.x + zufall(0.1, 0.9), y: o.y - zufall(0.2, 0.6), vx: zufall(-0.2, 0.2), vy: zufall(0, 1), t: -i * 0.05, dauer: 0.55 });
  }

  /** Kleines Fest (neue Dorfstufe, Land gekauft): bunte Schnipsel rund um die Figur. */
  konfetti() {
    const p = this.w?.p;
    if (!p) return;
    const farben = ['#ff6a6a', '#ffd84a', '#6ae06a', '#6ab0ff', '#e080ff', '#ffffff'];
    for (let i = 0; i < 60; i++) this.teile.push({ art: 'konfetti', x: p.x + 0.5 + zufall(-0.3, 0.3), y: p.y + zufall(-0.2, 0.3), vx: zufall(-3.5, 3.5), vy: zufall(-5.5, -2), t: -zufall(0, 0.4), dauer: zufall(1.6, 2.6), farbe: farben[i % farben.length] });
  }

  // ---------------- Zeichnen ----------------

  _bildFuer(n) {
    if (n.bild) return;
    if (n.tier) {
      n.bild = (ctx, bx, by, T, m, zeit) => {
        const hop = m.freude > 0 ? Math.abs(Math.sin(m.freude * 9)) * T * 0.2 : 0;
        zeichneTier(ctx, bx, by - hop, T, m.tier, m.dir, Math.floor(zeit * (m.tier === 'huhn' ? 9 : 4)), !!m.moving,
          { pick: m.pick > 0, kauen: m.tier === 'kuh' || m.tier === 'schaf', zeit: zeit + (m.hx ?? 0) * 0.7, flattern: m.freude > 0 && m.tier === 'huhn' });
      };
    } else if (n.rolle === 'schmied') {
      n.bild = (ctx, bx, by, T, m, zeit) => zeichneZwerg(ctx, bx, by, T, m.dir, Math.floor(zeit * 7), !!m.moving, { arbeit: m.arbeit, schlag: m.schlag, barren: m.barren });
    } else if (n.rolle === 'knecht') {                                 // Schmiedknecht: Spitzhacke, trägt Erzbrocken
      n.bild = (ctx, bx, by, T, m, zeit) => {
        const u = T / 16;
        const hieb = m.arbeit ? Math.sin(zeit * 12.5) : 0;
        drawPerson(ctx, bx, by + (m.arbeit ? Math.round(Math.max(0, hieb)) * u : 0), T, m.dir, 'knecht', Math.floor(zeit * 6), !!m.moving);
        const q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(bx + x * u), Math.round(by + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
        if (m.arbeit) {                                                // Spitzhacke
          const rechts = m.dir !== 'left';
          const hx = rechts ? 12 : 1, hy = 4 + Math.round(hieb * 3);
          q(hx, hy, 1, 7, '#6a4a2a'); q(rechts ? hx - 1 : hx - 2, hy - 1, 4, 1, '#9aa4b4'); q(rechts ? hx + 2 : hx - 2, hy, 1, 1, '#9aa4b4');
        } else if (m.traegt && m.dir !== 'up') {                       // Erzbrocken vor dem Bauch
          q(5, 7, 6, 4, '#1d1a2e'); q(6, 8, 4, 2, '#8a7a6a'); q(7, 8, 1, 1, '#d8a040'); q(9, 9, 1, 1, '#d8a040');
        }
      };
    } else if (n.rolle === 'lagerist') {                               // Lagerist zieht seinen Karren hinter sich her
      n.bild = (ctx, bx, by, T, m, zeit) => {
        const v = { down: [0, -1], up: [0, 1], left: [1, 0], right: [-1, 0] }[m.dir] ?? [0, -1];
        const karren = this.hier()?.arbeiter?.lagerist?.karren ?? {};
        const kx = bx + v[0] * T * 0.85, ky = by + v[1] * T * 0.7;
        const malKarren = () => zeichneKarren(ctx, kx, ky, T, m.dir, karren, zeit, !!m.moving);
        if (m.dir !== 'up') malKarren();                                // hinter ihm (oben) zuerst
        drawPerson(ctx, bx, by + (m.arbeit ? Math.round(Math.abs(Math.sin(zeit * 8)) * T / 16) : 0), T, m.dir, 'lagerist', Math.floor(zeit * 6), !!m.moving);
        if (m.dir === 'up') malKarren();
      };
    } else if (n.rolle === 'zauberer') {                               // der Zauberer im Sternenmantel, mit leuchtender Kugel
      n.bild = (ctx, bx, by, T, m, zeit) => {
        drawPerson(ctx, bx, by, T, m.dir, 'magister', Math.floor(zeit * 5), !!m.moving, OUTFITS.magier[1]);
        const k = Math.sin(zeit * 3) * T * 0.06;
        ctx.globalAlpha = 0.35; ctx.fillStyle = '#c89aff'; ctx.beginPath(); ctx.arc(bx + T * 0.95, by + T * 0.25 + k, T * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = '#e8d8ff'; ctx.beginPath(); ctx.arc(bx + T * 0.95, by + T * 0.25 + k, T * 0.09, 0, Math.PI * 2); ctx.fill();
      };
    } else if (n.rolle === 'bauer') {
      n.bild = (ctx, bx, by, T, m, zeit) => {
        const buck = m.arbeit ? Math.round(Math.abs(Math.sin(zeit * 9)) * T / 16) * 2 : 0;   // bückt sich beim Ernten
        drawPerson(ctx, bx, by + buck, T, m.dir, m.look ?? 'bauer', Math.floor(zeit * 6), !!m.moving);
        const korb = this.hier()?.arbeiter?.bauer?.korb ?? {};   // auch im Dorf des Freundes (kommt über die Online-Verbindung)
        const farben = Object.entries(korb).filter(([, k]) => k > 0).map(([id]) => WARENFARBE[id] ?? '#e8c040');
        if (farben.length) zeichneKorb(ctx, bx, by + buck, T, m.dir, farben);
      };
    }
  }

  /** Für die Welt (world.zusatz): Schmiede, Schornsteine, Glut, offene Truhe, Teilchen und Sprechblasen. */
  figuren(ctx, camX, camY, T) {
    const d = this.hier() ?? (this.w?.map?.hausInnen ? { objekte: [] } : null);   // im Haus: keine Dorf-Gebäude
    if (!d) return [];
    const out = [];
    const zeit = this.w.time;
    const sx = (x) => Math.round(x * T - camX), sy = (y) => Math.round(y * T - camY);
    const zwerg = this.npc('schmied');
    for (const o of d.objekte) {
      if (o.art === 'schmiede') out.push({ y: o.y + 2, draw: () => zeichneSchmiede(ctx, sx(o.x), sy(o.y), T, zeit, { glut: zwerg?.drin ? 1 : zwerg?.arbeit ? 0.6 : 0.35 }) });
      if (o.art === 'muehle') out.push({ y: o.y + 2, draw: () => zeichneMuehle(ctx, sx(o.x), sy(o.y), T, zeit) });
      if (o.art === 'gewaechshaus') out.push({ y: o.y + 2, draw: () => zeichneGewaechshaus(ctx, sx(o.x), sy(o.y), T, zeit) });
      if (o.art === 'imkerei') out.push({ y: o.y + 3.5, draw: () => zeichneBienen(ctx, sx(o.x + 3.4), sy(o.y + 2.4), T, zeit, 3) });   // bei den Körben
      const sichtbar = sx(o.x) < ctx.canvas.width && sx(o.x) + 5 * T > 0 && sy(o.y) - 2 * T < ctx.canvas.height && sy(o.y) + 4 * T > 0;
      if (GEBAEUDE_BILDER[o.art] && sichtbar) {                         // eigene Gebäudebilder (src/dorf/gebaeudebild.js), nur wenn im Bild
        const b = BAUPLAENE[o.art];
        const ofen = o.art === 'baeckerei' && d.arbeiter?.baecker ? 0.8 : 0.35;
        out.push({ y: o.y + 2, draw: () => GEBAEUDE_BILDER[o.art](ctx, sx(o.x), sy(o.y), T, zeit, { dach: o.dach ?? b.haus.dach, wand: o.wand ?? b.wandStandard ?? 'creme', ofen }) });
      }
      if (o.art === 'schmiede' && zwerg?.arbeit) {
        const amb = anbauOrt(d, o);
        if (amb) out.push({ y: amb.y + 0.01, draw: () => zeichneGlut(ctx, sx(amb.x), sy(amb.y), T, zeit) });
      }
    }
    const fremd = this.w.map.besuch && d.haustier && !this.g.online?.zusammenHier?.() && d.objekte.find((o) => o.art === 'tierkorb');
    if (fremd && HAUSTIERE[d.haustier.art]) {                           // im Dorf des Freundes: sein Haustier schläft im Korb, solange er nicht da ist
      const farbe = HAUSTIERE[d.haustier.art].farben[d.haustier.farbe] ?? '#a0683a';
      out.push({ y: fremd.y + 0.01, draw: () => zeichneHaustier(ctx, sx(fremd.x), sy(fremd.y - 0.1), T, d.haustier.art, farbe, 'down', 0, false, { sitzt: true, zeit }) });
    }
    const tier = this.haustier;                                         // dein Haustier
    if (tier?.da) out.push({ y: tier.y + 0.02, draw: () => zeichneHaustier(ctx, sx(tier.x), sy(tier.y), T, tier.art, tier.farbe, tier.dir, Math.floor(zeit * 8), tier.moving, { sitzt: tier.sitzt, wedeln: tier.freude > 0 || !tier.moving, zeit }) });
    const angel = this.s.angel;                                         // Angeln: Schnur und Schwimmer
    if (angel) out.push({ y: 1e5, draw: () => this._angelMalen(ctx, angel, sx, sy, T, zeit) });
    const truhe = this.truheOffen > 0 && this._truhe(d);
    if (truhe) out.push({ y: truhe.y + 0.01, draw: () => zeichneTruheOffen(ctx, sx(truhe.x), sy(truhe.y), T) });
    out.push({
      y: 1e6,
      draw: () => {
        const u = T / 16;
        for (const t of this.teile) {
          if (t.t < 0) continue;
          const a = Math.max(0, 1 - t.t / t.dauer);
          const x = t.x * T - camX, y = t.y * T - camY;
          if (t.art === 'funke') { ctx.fillStyle = a > 0.5 ? '#ffe070' : '#ff8a30'; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u), Math.ceil(u)); }
          if (t.art === 'schnee') { ctx.globalAlpha = Math.min(1, a * 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u * (t.gross ? 2 : 1)), Math.ceil(u * (t.gross ? 2 : 1))); ctx.globalAlpha = 1; }
          if (t.art === 'blatt' || t.art === 'bluete') { ctx.globalAlpha = Math.min(1, a * 3); ctx.fillStyle = t.farbe; const k = Math.sin(t.t * 4 + t.phase) > 0; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u * (k ? 2 : 1)), Math.ceil(u * (k ? 1 : 2))); ctx.globalAlpha = 1; }
          if (t.art === 'tropfen') { ctx.fillStyle = '#6ab8f0'; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u), Math.ceil(u * 2)); }
          if (t.art === 'krume') { ctx.fillStyle = '#7a5232'; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u), Math.ceil(u)); }
          if (t.art === 'glitzer') { ctx.globalAlpha = a; ctx.fillStyle = t.farbe ?? '#fff6b0'; ctx.fillRect(Math.round(x), Math.round(y - u), Math.ceil(u), Math.ceil(u * 3)); ctx.fillRect(Math.round(x - u), Math.round(y), Math.ceil(u * 3), Math.ceil(u)); ctx.globalAlpha = 1; }
          if (t.art === 'rauch') {
            const g = (2 + t.t * 2.2) * u;
            ctx.globalAlpha = a * 0.55;
            ctx.fillStyle = t.dunkel ? '#6a6670' : '#d8d6e0';
            ctx.fillRect(Math.round(x - g / 2), Math.round(y - g / 2), Math.ceil(g), Math.ceil(g));
            ctx.globalAlpha = 1;
          }
          if (t.art === 'herz') zeichneHerz(ctx, x, y, T, Math.min(1, a * 1.6));
          if (t.art === 'konfetti') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = t.farbe; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(u * (1 + (Math.sin(t.t * 12 + t.vx) > 0))), Math.ceil(u)); ctx.globalAlpha = 1; }
          if (t.art === 'text') {
            ctx.globalAlpha = Math.min(1, a * 2);
            ctx.font = `bold ${Math.round(T * 0.46)}px "Trebuchet MS", Arial, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#1d1a2e';
            ctx.fillText(t.text, x + 1, y + 1);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(t.text, x, y);
            ctx.textAlign = 'left';
            ctx.globalAlpha = 1;
          }
        }
        for (const b of this.blasen) {
          const istHaustier = b.n === this.haustier;                     // auch das Haustier sagt was
          if (!istHaustier && !this.w.npcs.includes(b.n)) continue;
          const pos = istHaustier ? { x: b.n.x, y: b.n.y + 0.2 } : gezeichnet(b.n);
          zeichneBlase(ctx, pos.x * T - camX + T / 2, pos.y * T - camY, T, b.text, Math.min(1, (1.6 - b.t) * 3));
        }
      },
    });
    return out;
  }
}
