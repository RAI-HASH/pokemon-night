// Abenteuer-Modus: das Kampfsystem (Vorbild: Action-Abenteuer wie „The Minish Cap“, siehe docs/minish-cap-analyse.md).
// Eigener Entwurf, nichts übernommen. Läuft nur im Spielmodus ohne Monster (data/spielmodus.js).
//
//   Laufen      frei in 8 Richtungen (src/abenteuer/lauf.js), B gehalten = rennen
//   A           Schwertschlag im Bogen vor dir (wenn vor dir niemand zum Reden ist)
//   A halten    Wirbelattacke aufladen (man läuft langsamer und behält die Blickrichtung), loslassen = Rundumschlag
//   Treffer     Gegner blitzen auf, werden zurückgestoßen, kurzer Treffer-Stopp, beim Boss wackelt das Bild
//   Schaden     Rückstoß weg vom Gegner, kurz unverwundbar (Figur blinkt)
//
// Gegner, siehe GEGNER_ARTEN (Aussehen: src/abenteuer/gegnerbild.js; Nahkämpfer = Skelette, Fernkämpfer = Magier):
//   schatten  Skelettkrieger: läuft umher, verfolgt dich, wenn er dich sieht
//   hopser    Skelettspringer: sammelt sich und springt dann auf dich zu
//   spucker   Magier: hält Abstand, lädt kurz auf (Kugel am Stab glüht) und schießt Zauberkugeln (das Schwert zerschlägt sie)
//   boss      Knochenritter: stürmt los, wenn du in einer Linie mit ihm stehst, prallt an der Wand ab und ist kurz benommen

import { TILE_INFO } from '../../data/maps/tiles.js';
import { ORTE } from '../../data/maps/orte.js';

const DOERFER = new Set(ORTE.filter((o) => o.typ === 'dorf').map((o) => o.id));
import { laufe, bewege, blockiert, fussFeld, LAUF, RENNEN } from './lauf.js';
import { zeichneGegnerBild, ZERFALL } from './gegnerbild.js';
import { HERZTEILE, HERZTEILE_PRO_HERZ } from '../../data/world/herzteile.js';
import { EDELSTEINE } from '../../data/dorf/schaetze.js';
import { SICHERE_ORTE } from '../../data/spielmodus.js';
import { edelsteinWurf } from '../dorf/schaetze.js';

export const START_HERZEN = 6;          // in halben Herzen: 6 = 3 Herzen
export const SCHWERT_DAUER = 0.24;      // Sekunden pro Schlag
export const WIRBEL_LADEN = 0.65;       // so lange A halten, bis die Wirbelattacke bereit ist
export const WIRBEL_DAUER = 0.42;
export const UNVERWUNDBAR = 1.0;        // nach einem Treffer kurz unverwundbar (Figur blinkt)
export const GEGNER_KP = 2;
export const BOSS_KP = 10;
export const FUND_DAUER = 10;           // so lange liegt ein Fund, bevor er verschwindet
export const ZAUBER_DAUER = 0.45;       // so lange glüht der Stab des Magiers, bevor die Kugel fliegt (Zeit zum Ausweichen)
const SCHWERT_REICHWEITE = 1.25;        // Felder ab Körpermitte
const SCHWERT_WINKEL = 1.25;            // halber Bogen in Bogenmaß (gut 70° zu jeder Seite)
const WIRBEL_REICHWEITE = 1.55;
const REIBUNG = 10;                     // wie schnell ein Rückstoß abklingt
const SCHNEIDBAR = { G: '.', u: '.' };  // hohes Gras und Büsche werden zu kurzem Gras (bis man die Karte wieder betritt)
const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WINKEL = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

/** Gegnerarten: Werte, die man leicht nachstellen kann. */
export const GEGNER_ARTEN = {
  schatten: { kp: 2, tempo: 1.7, schaden: 1, farbe: '#4a3a6a', augen: '#ffe060' },
  hopser: { kp: 2, tempo: 5.2, schaden: 1, farbe: '#3a5a6a', augen: '#a0ffe0' },
  spucker: { kp: 2, tempo: 1.3, schaden: 1, farbe: '#6a3a4a', augen: '#ff9a60' },
  boss: { kp: BOSS_KP, tempo: 0.9, schaden: 2, farbe: '#4a3a6a', augen: '#ff5050', gross: 2 },
};

export class Abenteuer {
  /**
   * @param {object} flags            Spielstand-Merker; hier liegen die Herzen (flags.herzen = { max, hp })
   * @param {(n:number)=>void} onGeld Münzen aufgehoben
   * @param {()=>void} onTod          alle Herzen weg
   * @param {(art:string)=>void} ton  Geräusch: 'schlag' | 'wirbel' | 'bereit' | 'treffer' | 'aua' | 'fund' | 'gras' | 'weg' | 'schuss' | 'ansturm' | 'boss'
   * @param {()=>number} zufall       Zufallszahl 0..1 (Tests können sie festlegen)
   */
  constructor({ flags, onGeld = () => {}, onTod = () => {}, ton = () => {}, zufall = Math.random }) {
    this.flags = flags;
    flags.herzen ??= { max: START_HERZEN, hp: START_HERZEN };
    this.onGeld = onGeld;
    this.onTod = onTod;
    this.ton = ton;
    this.zufall = zufall;
    this.onBoss = null;
    this.onContainer = null;
    this.onHerzteil = null;       // (ganzesHerz: boolean, teile: number) => void
    this.gegner = [];
    this.kugeln = [];             // Geschosse der Spucker
    this.funde = [];
    this.teilchen = [];
    this.schlag = null;           // { t, dir, art: 'hieb' | 'wirbel', getroffen: Set }
    this.laden = null;            // A gehalten nach dem Schlag: { t, bereit }
    this.unverwundbar = 0;
    this.schub = { x: 0, y: 0 };  // Rückstoß der Figur (Felder pro Sekunde)
    this.stopp = 0;               // Treffer-Stopp (kurz anhalten, fühlt sich wuchtig an)
    this.wackeln = 0;
    this.time = 0;
    this._spieler = null;
  }

  get herzen() { return this.flags.herzen; }

  /** Alle Herzen wieder voll (Pflegehaus, Gasthof, Aufwachen). */
  heilen() { this.herzen.hp = this.herzen.max; }

  /** Neue Karte betreten: Gegner verteilen, alte Funde weg. */
  neueKarte(world) {
    this._spieler = world.p;
    this.gegner = [];
    this.kugeln = [];
    this.funde = [];
    this.teilchen = [];
    this.schlag = null;
    this.laden = null;
    this.schub = { x: 0, y: 0 };
    const m = world.map;
    for (const h of HERZTEILE) {                                          // Herzteile liegen, bis man sie aufhebt
      if (h.map === m.id && !this.flags.taken?.[h.id]) this.funde.push({ x: h.x, y: h.y, art: 'herzteil', id: h.id, t: 0 });
    }
    if (m.boss && !this.flags.set?.[m.boss.flag]) this.gegner.push(this._neu('boss', m.boss.x, m.boss.y));
    if (m.gegner) {                                                       // Dungeons: Gegner stehen an festen Plätzen
      for (const g of m.gegner) {
        const [x, y, art] = Array.isArray(g) ? g : [g.x, g.y, g.art];
        if (!blockiert(world, x, y, true)) this.gegner.push(this._neu(art ?? 'schatten', x, y));
      }
      return;
    }
    if (SICHERE_ORTE.has(m.id) || m.fly || DOERFER.has(m.id)) return;   // Startdorf, Städte und Dörfer: keine Gegner zwischen den Leuten
    const felder = [];
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        if (!TILE_INFO[world.charAt(x, y)]?.encounter) continue;          // Gegner wohnen dort, wo früher wilde Monster waren
        if (Math.abs(x - world.p.x) + Math.abs(y - world.p.y) < 6) continue;
        if (blockiert(world, x, y, true)) continue;
        felder.push([x, y]);
      }
    }
    const n = Math.min(5, Math.round(felder.length / 40) + (felder.length ? 1 : 0));
    const arten = ['schatten', 'schatten', 'hopser', 'spucker'];
    for (let i = 0; i < n && felder.length; i++) {
      const [x, y] = felder.splice(Math.floor(this.zufall() * felder.length), 1)[0];
      this.gegner.push(this._neu(arten[Math.floor(this.zufall() * arten.length)], x, y));
    }
  }

  _neu(art, x, y) {
    const a = GEGNER_ARTEN[art];
    return { art, boss: art === 'boss', fx: x, fy: y, vx: 0, vy: 0, kp: a.kp, aua: 0, benommen: 0, cool: 0.6 + this.zufall() * 1.2, dir: 'down', hoch: 0, zustand: 'ruhe', t: 0 };
  }

  /** A gedrückt und vor dir ist nichts zum Reden: Schwertschlag. */
  schwert(world) {
    if (this.schlag || world.p.sprung || world.p.rutsch) return;
    this.schlag = { t: 0, dir: world.p.dir, art: 'hieb', getroffen: new Set() };
    this.laden = null;
    this.ton('schlag');
  }

  /** Spieler blinkt nach einem Treffer. */
  sichtbar() { return this.unverwundbar <= 0 || Math.floor(this.unverwundbar * 14) % 2 === 0; }

  /** Kamera-Wackeln (Boss-Treffer): Versatz in Bildschirmpixeln. */
  wackel(T) {
    if (this.wackeln <= 0) return [0, 0];
    const s = this.wackeln * T * 0.5;
    return [Math.round(Math.sin(this.time * 90) * s), Math.round(Math.cos(this.time * 70) * s)];
  }

  /** Ein Bild weiter. Die Welt ruft das statt ihres Feld-für-Feld-Laufens auf. true = ein Feldwechsel hat etwas ausgelöst. */
  update(dt, world, input = null) {
    this._spieler = world.p;
    this.time += dt;
    this.wackeln = Math.max(0, this.wackeln - dt);
    if (this.stopp > 0) { this.stopp -= dt; return false; }            // Treffer-Stopp: alles hält kurz an
    this.unverwundbar = Math.max(0, this.unverwundbar - dt);
    const p = world.p;

    // --- Schwert und Wirbelattacke ---
    const aGehalten = !!input?.isDown?.('a');
    if (this.schlag) {
      const s = this.schlag;
      s.t += dt;
      this._treffe(world);
      const dauer = s.art === 'wirbel' ? WIRBEL_DAUER : SCHWERT_DAUER;
      if (s.t >= dauer) {
        this.schlag = null;
        if (s.art === 'hieb' && aGehalten) this.laden = { t: 0, bereit: false };   // A noch gehalten: aufladen
      }
    } else if (this.laden) {
      if (aGehalten) {
        this.laden.t += dt;
        if (!this.laden.bereit && this.laden.t >= WIRBEL_LADEN) { this.laden.bereit = true; this.ton('bereit'); }
      } else {
        if (this.laden.bereit) { this.schlag = { t: 0, dir: p.dir, art: 'wirbel', getroffen: new Set() }; this.ton('wirbel'); }
        this.laden = null;
      }
    }

    // --- Figur laufen lassen ---
    let stop = false;
    if (input) {
      const v = input.vec ?? { x: 0, y: 0 };
      const schlaegt = !!this.schlag;
      const tempo = schlaegt ? 0 : this.laden ? LAUF * 0.55 : (input.isDown?.('b') ? RENNEN : LAUF);
      stop = laufe(world, dt, { v, tempo, dreh: !this.laden && !this.schlag, schub: this.schub });
    }
    const abkling = Math.max(0, 1 - REIBUNG * dt);
    this.schub.x *= abkling; this.schub.y *= abkling;

    // --- Gegner ---
    const [px, py] = this._mitte(p);
    for (const g of [...this.gegner]) this._gegnerZug(world, g, dt, px, py);

    // --- Kugeln ---
    for (const k of this.kugeln) {
      k.t += dt; k.fx += k.vx * dt; k.fy += k.vy * dt;
      if (k.t > 3 || world.isBlocked(Math.floor(k.fx + 0.5), Math.floor(k.fy + 0.6))) k.weg = true;
      else if (this.unverwundbar <= 0 && !p.sprung && Math.hypot(k.fx + 0.5 - px, k.fy + 0.6 - py) < 0.45) {
        k.weg = true;
        if (this._autsch(k.fx + 0.5, k.fy + 0.6, 1)) return true;
      }
    }
    this.kugeln = this.kugeln.filter((k) => !k.weg);

    // --- Berührt ein Gegner die Figur? ---
    if (this.unverwundbar <= 0 && !p.sprung) {
      for (const g of this.gegner) {
        if (g.hoch > 0.4) continue;                                       // ein Hopser in der Luft trifft nicht
        const [gx, gy] = this._mitte(g);
        const r = g.boss ? 0.95 : 0.62;
        if (Math.abs(gx - px) < r && Math.abs(gy - py) < r * 0.9) { if (this._autsch(gx, gy, GEGNER_ARTEN[g.art].schaden)) return true; break; }
      }
    }

    // --- Funde einsammeln ---
    for (const f of this.funde) f.t += dt;
    this.funde = this.funde.filter((f) => {
      if (f.t >= (f.art === 'edelstein' ? FUND_DAUER * 2 : FUND_DAUER) && f.art !== 'container' && f.art !== 'herzteil') return false;   // Herzcontainer und Herzteile bleiben liegen, Edelsteine länger
      if (Math.hypot(f.x + 0.5 - px, f.y + 0.6 - py) < 0.62) {
        if (f.art === 'herz') this.herzen.hp = Math.min(this.herzen.max, this.herzen.hp + 2);
        else if (f.art === 'container') { this.herzen.max += 2; this.herzen.hp = this.herzen.max; this.onContainer?.(); }
        else if (f.art === 'herzteil') this._herzteil(f.id);
        else if (f.art === 'edelstein') this.onEdelstein?.(f.id);   // fürs Heimatdorf (game.js)
        else this.onGeld(f.wert);
        this.ton('fund');
        return false;
      }
      return true;
    });

    // --- Teilchen (Grasschnipsel, Rauch, Funken) ---
    for (const t of this.teilchen) { t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vy += 9 * dt * (t.fall ?? 1); }
    this.teilchen = this.teilchen.filter((t) => t.t < t.dauer);
    return stop;
  }

  /** Körpermitte einer Figur (Spieler oder Gegner) in Feldern. */
  _mitte(k) { return [k.fx + 0.5, k.fy + 0.6]; }

  // ---------------- Gegner ----------------

  _gegnerZug(world, g, dt, px, py) {
    const a = GEGNER_ARTEN[g.art];
    g.t += dt;
    g.aua = Math.max(0, g.aua - dt);
    g.laeuft = Math.max(0, (g.laeuft ?? 0) - dt);
    const abkling = Math.max(0, 1 - REIBUNG * dt);
    if (Math.abs(g.vx) + Math.abs(g.vy) > 0.05) {                         // zurückgestoßen
      bewege(world, g, g.vx * dt, g.vy * dt, { gegner: true });
      g.vx *= abkling; g.vy *= abkling;
    }
    if (g.benommen > 0) { g.benommen -= dt; return; }
    const [gx, gy] = this._mitte(g);
    const dx = px - gx, dy = py - gy;
    const dist = Math.hypot(dx, dy) || 0.001;
    const sieht = dist < 6.5 && this._sicht(world, gx, gy, px, py);
    let ziel = null;                                                      // { x, y }: Richtung, in die er läuft
    let tempo = a.tempo;

    if (g.art === 'boss') {
      const wut = g.kp <= BOSS_KP / 2 ? 1.3 : 1;                          // halb besiegt: wird schneller
      if (g.zustand === 'ansturm') {
        const [vx, vy] = VEC[g.dir];
        const st = bewege(world, g, vx * 7 * wut * dt, vy * 7 * wut * dt, { gegner: true });
        if (st.x || st.y) {                                              // gegen die Wand: Bild wackelt, Boss ist benommen
          g.zustand = 'ruhe'; g.benommen = 1.2 / wut; g.cool = 0.8 / wut; this.wackeln = 0.25; this.ton('treffer');
          this._wolke(gx + vx * 0.5 - 0.5, gy + vy * 0.5 - 0.5, '#8f897b', 10);
        }
        return;
      }
      if (g.zustand === 'ausholen') {                                    // kurz zittern, dann los
        g.cool -= dt;
        if (g.cool <= 0) { g.zustand = 'ansturm'; this.ton('ansturm'); }
        return;
      }
      g.cool -= dt;
      const inLinie = Math.abs(dx) < 0.5 || Math.abs(dy) < 0.5;
      if (sieht && inLinie && g.cool <= 0) {
        g.dir = Math.abs(dx) < 0.5 ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');
        g.zustand = 'ausholen'; g.cool = 0.45 / wut;
        return;
      }
      if (sieht) { ziel = { x: dx / dist, y: dy / dist }; tempo = a.tempo * wut; }
    } else if (g.art === 'hopser') {
      if (g.zustand === 'sprung') {
        g.hoch = Math.sin(Math.min(1, g.t / 0.38) * Math.PI);
        bewege(world, g, g.sx * a.tempo * dt, g.sy * a.tempo * dt, { gegner: true });
        if (g.t >= 0.38) { g.zustand = 'ruhe'; g.t = 0; g.hoch = 0; g.cool = 0.7 + this.zufall() * 0.6; }
        return;
      }
      g.cool -= dt;
      if (g.cool <= 0) {
        const z = sieht ? { x: dx / dist, y: dy / dist } : this._zufallsRichtung();
        g.sx = z.x; g.sy = z.y; g.zustand = 'sprung'; g.t = 0;
        g.dir = Math.abs(z.x) > Math.abs(z.y) ? (z.x < 0 ? 'left' : 'right') : (z.y < 0 ? 'up' : 'down');
      }
      return;
    } else if (g.art === 'spucker') {
      if (g.zustand === 'zauber') {                                     // Stab glüht: gleich fliegt die Kugel
        g.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (g.t >= ZAUBER_DAUER) {
          g.zustand = 'ruhe';
          g.cool = 2 + this.zufall() * 0.6;
          this.kugeln.push({ fx: g.fx, fy: g.fy - 0.1, vx: (dx / dist) * 4.2, vy: (dy / dist) * 4.2, t: 0 });
          this.ton('schuss');
        }
        return;
      }
      g.cool -= dt;
      if (sieht && dist < 3) ziel = { x: -dx / dist, y: -dy / dist };   // zu nah: zurückweichen
      if (sieht && g.cool <= 0) { g.zustand = 'zauber'; g.t = 0; return; }
      if (sieht && !ziel) {                                               // in guter Entfernung: stehen und dich ansehen
        g.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        return;
      }
    } else if (sieht) {                                                   // schatten
      ziel = { x: dx / dist, y: dy / dist };
    }

    if (!ziel) {                                                          // umherlaufen, wenn nichts zu tun ist
      g.wanderZeit = (g.wanderZeit ?? 0) - dt;
      if (g.wanderZeit <= 0) { g.wanderZeit = 0.8 + this.zufall() * 1.4; g.wander = this.zufall() < 0.35 ? null : this._zufallsRichtung(); }
      ziel = g.wander;
      tempo = Math.min(tempo, 1);
    }
    if (ziel) {
      const vx = g.fx, vy = g.fy;
      const st = bewege(world, g, ziel.x * tempo * dt, ziel.y * tempo * dt, { gegner: true });
      g.weg = (g.weg ?? 0) + Math.hypot(g.fx - vx, g.fy - vy);
      g.laeuft = 0.15;
      if ((st.x || st.y) && ziel === g.wander) g.wanderZeit = 0;
      g.dir = Math.abs(ziel.x) > Math.abs(ziel.y) ? (ziel.x < 0 ? 'left' : 'right') : (ziel.y < 0 ? 'up' : 'down');
    }
  }

  _zufallsRichtung() {
    const w = this.zufall() * Math.PI * 2;
    return { x: Math.cos(w), y: Math.sin(w) };
  }

  /** Freie Sicht von a nach b (keine Wand dazwischen; über Wasser, Gras und Kanten sieht man hinweg)? */
  _sicht(world, ax, ay, bx, by) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
    for (let i = 1; i < n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      const t = world.tileAt(Math.floor(x), Math.floor(y));
      if (!t) return false;
      if (t.solid && !t.ledge && t.name !== 'water' && !t.hazard) return false;
    }
    return true;
  }

  // ---------------- Treffer ----------------

  /** Trifft das Schwert gerade etwas? (Gegner, Kugeln, Gras) */
  _treffe(world) {
    const s = this.schlag;
    const p = world.p;
    const [px, py] = this._mitte(p);
    const wirbel = s.art === 'wirbel';
    const k = s.t / (wirbel ? WIRBEL_DAUER : SCHWERT_DAUER);
    if (!wirbel && k < 0.15) return;                                      // erst ausholen
    const reichweite = wirbel ? WIRBEL_REICHWEITE : SCHWERT_REICHWEITE;
    const trifft = (x, y, extra = 0) => {
      const d = Math.hypot(x - px, y - py);
      if (d > reichweite + extra) return false;
      if (wirbel || d < 0.35) return true;
      let w = Math.atan2(y - py, x - px) - WINKEL[s.dir];
      w = Math.atan2(Math.sin(w), Math.cos(w));
      return Math.abs(w) <= SCHWERT_WINKEL;
    };
    for (const g of [...this.gegner]) {
      if (s.getroffen.has(g) || g.hoch > 0.6) continue;
      const [gx, gy] = this._mitte(g);
      if (!trifft(gx, gy, g.boss ? 0.5 : 0.25)) continue;
      s.getroffen.add(g);
      this._gegnerGetroffen(world, g, (wirbel ? 2 : 1) + (this.staerke?.() ?? 0), gx - px, gy - py);   // staerke: besseres Schwert aus der Schmiede
    }
    for (const kg of this.kugeln) {
      if (!kg.weg && trifft(kg.fx + 0.5, kg.fy + 0.6, 0.2)) { kg.weg = true; this._wolke(kg.fx, kg.fy, '#ffb070', 6); this.ton('gras'); }
    }
    if (s.grasFertig) return;
    s.grasFertig = wirbel ? k > 0.9 : k > 0.6;
    const [tx, ty] = fussFeld(p.fx, p.fy);
    for (let y = ty - 2; y <= ty + 2; y++) {
      for (let x = tx - 2; x <= tx + 2; x++) {
        const c = world.charAt(x, y);
        if (!SCHNEIDBAR[c] || world.rows[y]?.[x] !== c || !trifft(x + 0.5, y + 0.5, 0.15)) continue;
        world.geschnitten.set(`${x},${y}`, SCHNEIDBAR[c]);
        this._wolke(x, y, c === 'u' ? '#3f8a3a' : '#5cb848', 7, 0.6);
        this._fallenLassen(x, y, 0.08, 0.12);
        this._edelstein(x, y, 'gras');
        this.ton('gras');
      }
    }
  }

  _gegnerGetroffen(world, g, schaden, rx, ry) {
    g.kp -= schaden;
    g.aua = 0.25;
    const l = Math.hypot(rx, ry) || 1;
    const wucht = g.boss ? 2.5 : 8;
    g.vx = (rx / l) * wucht; g.vy = (ry / l) * wucht;
    g.benommen = g.boss ? Math.max(g.benommen, 0.15) : 0.35;
    if (g.boss && g.zustand !== 'ansturm') g.zustand = 'ruhe';
    if (g.art === 'hopser') { g.zustand = 'ruhe'; g.hoch = 0; }
    if (g.art === 'spucker' && g.zustand === 'zauber') { g.zustand = 'ruhe'; g.cool = 0.8; }   // Treffer unterbricht den Zauber
    this.stopp = 0.05;
    const [gx, gy] = this._mitte(g);
    this._funken(gx, gy);
    if (g.kp > 0) { this.ton('treffer'); if (g.boss) this.wackeln = 0.15; return; }
    this.gegner.splice(this.gegner.indexOf(g), 1);
    if (g.boss) {                                                         // Boss besiegt: Merker setzen (öffnet den Ausgang), Herzcontainer
      this.flags.set ??= {};
      this.flags.set[world.map.boss.flag] = true;
      this._wolke(g.fx, g.fy - 0.4, '#ece6d6', 26);                       // der Knochenritter zerfällt
      this._wolke(g.fx, g.fy - 0.4, '#e8c040', 14);
      this.funde.push({ x: Math.round(g.fx), y: Math.round(g.fy), art: 'container', t: 0 });
      this.wackeln = 0.5;
      this.stopp = 0.25;
      this.ton('boss');
      this.onBoss?.(Math.round(g.fx), Math.round(g.fy));
    } else {
      const [f1, f2] = ZERFALL[g.art] ?? ['#5a4a7a', '#5a4a7a'];       // Skelett zerfällt in Knochen, Magier in Funken
      this._wolke(g.fx, g.fy, f1, 7);
      this._wolke(g.fx, g.fy, f2, 5);
      this._fallenLassen(Math.round(g.fx), Math.round(g.fy), 0.3, 0.45);
      this._edelstein(Math.round(g.fx), Math.round(g.fy), g.art);
      this.ton('weg');
    }
  }

  /** Ein Herzteil aufgehoben: mitzählen, bei 4 Teilen gibt es ein neues Herz. */
  _herzteil(id) {
    this.flags.taken ??= {};
    this.flags.taken[id] = true;
    this.flags.herzteile = (this.flags.herzteile ?? 0) + 1;
    const ganz = this.flags.herzteile >= HERZTEILE_PRO_HERZ;
    if (ganz) {
      this.flags.herzteile -= HERZTEILE_PRO_HERZ;
      this.herzen.max += 2;
      this.herzen.hp = this.herzen.max;
    } else {
      this.herzen.hp = Math.min(this.herzen.max, this.herzen.hp + 2);   // jedes Herzteil füllt auch ein ganzes Herz auf (höchstens bis voll)
    }
    this.onHerzteil?.(ganz, this.flags.herzteile);
  }

  /** Mit Glück liegt ein Edelstein da (fürs Heimatdorf, data/dorf/schaetze.js). Er rollt ein Stück neben die anderen Funde. */
  _edelstein(x, y, art) {
    const id = edelsteinWurf(art, this.zufall);
    if (id) this.edelsteinAblegen(x + (this.funde.some((f) => f.x === x && f.y === y) ? 1 : 0), y, id);
  }

  /** Einen Edelstein auf den Boden legen (auch für die Beute des Bosses). */
  edelsteinAblegen(x, y, id) {
    this.funde.push({ x, y, art: 'edelstein', id, t: 0 });
  }

  /** Mit etwas Glück liegt danach ein Herz oder Münzen da. */
  _fallenLassen(x, y, herzChance, muenzChance) {
    const r = this.zufall();
    if (r < herzChance) this.funde.push({ x, y, art: 'herz', t: 0 });
    else if (r < herzChance + muenzChance) this.funde.push({ x, y, art: 'muenze', wert: this.zufall() < 0.2 ? 5 : 1, t: 0 });
  }

  /** Schaden in halben Herzen (Gegner, Kugeln, Flammen). true = zusammengebrochen. */
  schaden(n = 1) {
    if (this.unverwundbar > 0) return false;
    this.herzen.hp = Math.max(0, this.herzen.hp - n);
    this.unverwundbar = UNVERWUNDBAR;
    this.laden = null;
    this.ton('aua');
    if (this.herzen.hp <= 0) { this.heilen(); this.schub = { x: 0, y: 0 }; this.onTod(); return true; }
    return false;
  }

  /** Getroffen von etwas an (qx, qy): Schaden und Rückstoß weg davon. */
  _autsch(qx, qy, n) {
    if (this.schaden(n)) return true;
    const p = this._spieler;
    if (p) {
      const [px, py] = this._mitte(p);
      const l = Math.hypot(px - qx, py - qy) || 1;
      this.schub = { x: ((px - qx) / l) * 9, y: ((py - qy) / l) * 9 };
    }
    return false;
  }

  _wolke(x, y, farbe, n, fall = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.zufall();
      this.teilchen.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 1.5 * fall, farbe, t: 0, dauer: 0.45, fall });
    }
  }

  _funken(x, y) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.teilchen.push({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, farbe: '#ffffff', t: 0, dauer: 0.18, fall: 0 });
    }
  }

  // ---------------- Zeichnen ----------------

  /** Was die Welt zwischen ihre Figuren sortiert: [{ y, draw }]. */
  figuren(world, ctx, camX, camY, T) {
    this._spieler = world.p;
    const out = [];
    const p = world.p;
    for (const f of this.funde) {
      if (f.art !== 'container' && f.t > FUND_DAUER - 3 && Math.floor(f.t * 8) % 2) continue;   // blinkt, kurz bevor er verschwindet
      out.push({ y: f.y - 0.1, draw: () => zeichneFund(ctx, f, f.x * T - camX, f.y * T - camY, T, this.time) });
    }
    for (const g of this.gegner) {
      const zittern = g.zustand === 'ausholen' ? Math.sin(this.time * 80) * T * 0.06 : 0;
      const ansturm = g.zustand === 'ansturm';
      const bild = {
        schritt: ansturm ? Math.floor(this.time * 12) : Math.floor((g.weg ?? 0) / 0.5), laeuft: g.laeuft > 0 || g.zustand === 'sprung' || ansturm,
        aua: g.aua > 0, zauber: g.zustand === 'zauber' ? Math.min(1, g.t / ZAUBER_DAUER) : 0, time: this.time, hoch: g.hoch,
        benommen: g.boss && g.benommen > 0 && g.zustand !== 'ausholen', wut: g.zustand === 'ausholen' || ansturm,
      };
      out.push({ y: g.fy, draw: () => zeichneGegnerBild(ctx, g.art, g.fx * T - camX + zittern, g.fy * T - camY - g.hoch * T * 0.45, T, g.dir, bild) });
    }
    for (const k of this.kugeln) out.push({ y: k.fy, draw: () => zeichneKugel(ctx, k.fx * T - camX, k.fy * T - camY, T, this.time) });
    const mx = (p.fx + 0.5) * T - camX, my = (p.fy + 0.55) * T - camY;
    if (this.schlag) {
      const s = this.schlag;
      out.push({ y: p.fy + (s.dir === 'up' && s.art === 'hieb' ? -0.01 : 0.01), draw: () => (s.art === 'wirbel' ? zeichneWirbel(ctx, mx, my, T, s.dir, s.t / WIRBEL_DAUER) : zeichneHieb(ctx, mx, my, T, s.dir, s.t / SCHWERT_DAUER)) });
    } else if (this.laden) {
      const l = this.laden;
      out.push({ y: p.fy + (p.dir === 'up' ? -0.01 : 0.01), draw: () => zeichneLaden(ctx, mx, my, T, p.dir, l.bereit, this.time) });
    }
    out.push({ y: 999, draw: () => {
      for (const t of this.teilchen) {
        ctx.globalAlpha = 1 - t.t / t.dauer;
        ctx.fillStyle = t.farbe;
        const s = Math.max(2, Math.round(T * 0.12));
        ctx.fillRect(Math.round(t.x * T - camX - s / 2), Math.round(t.y * T - camY - s / 2), s, s);
      }
      ctx.globalAlpha = 1;
    } });
    return out;
  }

  /** Herzen oben links, darunter (nur in Dungeons) die kleinen Schlüssel. */
  hud(ctx, W, H, T, schluessel = null) {
    const { max, hp } = this.herzen;
    const s = Math.max(1, Math.round(T / 16));            // Pixelgröße eines Herzens (9x8 Pixel)
    for (let i = 0; i < max / 2; i++) {
      const voll = hp - i * 2;
      zeichneHerz(ctx, Math.round(T * 0.3 + i * s * 10), Math.round(T * 0.3), s, voll >= 2 ? 1 : voll === 1 ? 0.5 : 0);
    }
    const teile = this.flags.herzteile ?? 0;                          // gesammelte Herzteile: ein Herz, viertelweise gefüllt
    if (teile > 0) zeichneHerz(ctx, Math.round(T * 0.3 + (max / 2) * s * 10 + s * 3), Math.round(T * 0.3), s, 0, teile);
    if (schluessel !== null) zeichneSchluessel(ctx, Math.round(T * 0.3), Math.round(T * 0.3 + s * 11), s, schluessel);
  }
}

/** Kleiner Schlüssel und Anzahl (nur in Dungeons). */
function zeichneSchluessel(ctx, x, y, s, n) {
  const px = (cx, cy, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + cx * s, y + cy * s, w * s, h * s); };
  px(0, 0, 5, 5, '#1d1a2e'); px(1, 1, 3, 3, '#f0c030'); px(2, 2, 1, 1, '#1d1a2e');
  px(4, 1, 6, 3, '#1d1a2e'); px(5, 2, 5, 1, '#f0c030'); px(7, 3, 1, 2, '#1d1a2e'); px(9, 3, 1, 2, '#1d1a2e');
  ctx.font = `bold ${s * 8}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d1a2e';
  ctx.fillText(`× ${n}`, x + 12 * s + 1, y - s + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`× ${n}`, x + 12 * s, y - s);
}

const HERZ = [
  '.XX...XX.',
  'XooX.XooX',
  'XoooXoooX',
  'XoooooooX',
  '.XoooooX.',
  '..XoooX..',
  '...XoX...',
  '....X....',
];

/**
 * Ein Herz aus Pixeln; anteil 1 = voll, 0.5 = halb, 0 = leer.
 * viertel = 1..4: so viele Viertel sind gefüllt (Herzteile: oben links, oben rechts, unten links, unten rechts).
 */
export function zeichneHerz(ctx, x, y, s, anteil, viertel = 0) {
  const imViertel = (r, c) => {
    const nr = (r <= 3 ? 0 : 2) + (c <= 4 ? 0 : 1);
    return nr < viertel;
  };
  HERZ.forEach((zeile, r) => {
    for (let c = 0; c < zeile.length; c++) {
      const z = zeile[c];
      if (z === '.') continue;
      let farbe = '#1d1a2e';
      const voll = viertel ? imViertel(r, c) : anteil === 1 || (anteil === 0.5 && c < 4.5);
      if (z === 'o') farbe = voll ? (r === 1 && c % 4 === 2 ? '#ffb0b8' : '#e83048') : '#5a3040';
      ctx.fillStyle = farbe;
      ctx.fillRect(x + c * s, y + r * s, s, s);
    }
  });
}

function zeichneFund(ctx, f, ox, oy, T, time) {
  const u = T / 16;
  const hop = Math.sin(time * 5 + f.x) * u * 0.8;
  ctx.fillStyle = 'rgba(10,20,10,0.25)';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + 12 * u), Math.round(6 * u), Math.round(2 * u));
  if (f.art === 'container') {                                          // Herzcontainer: großes, leuchtendes Herz
    ctx.fillStyle = `rgba(255,220,120,${0.25 + 0.15 * Math.sin(time * 4)})`;
    ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 7 * u + hop, 9 * u, 0, Math.PI * 2); ctx.fill();
    zeichneHerz(ctx, Math.round(ox + 8 * u - 9 * Math.round(u * 1.6) / 2), Math.round(oy + 1 * u + hop), Math.max(1, Math.round(u * 1.6)), 1);
  } else if (f.art === 'herzteil') {                                  // Herzteil: ein Viertel-Herz, das funkelt
    const s = Math.max(1, Math.round(u * 1.2));
    ctx.fillStyle = `rgba(255,200,220,${0.2 + 0.12 * Math.sin(time * 4)})`;
    ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 7 * u + hop, 7 * u, 0, Math.PI * 2); ctx.fill();
    zeichneHerz(ctx, Math.round(ox + 8 * u - 4.5 * s), Math.round(oy + 3 * u + hop), s, 0, 1);
    if (Math.floor(time * 3 + f.x) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(ox + 12 * u), Math.round(oy + 2 * u + hop), Math.max(1, Math.round(u)), Math.max(1, Math.round(u))); }
  } else if (f.art === 'edelstein') {                                 // Edelstein: geschliffene Raute mit Glanz
    const e = EDELSTEINE[f.id] ?? EDELSTEINE.edel_topas;
    const cx = ox + 8 * u, cy = oy + 7 * u + hop;
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(cx + x * u), Math.round(cy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
    ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(time * 5 + f.x)})`;
    ctx.beginPath(); ctx.arc(cx, cy, 6 * u, 0, Math.PI * 2); ctx.fill();
    p(-1, -5, 2, 1, '#1d1a2e'); p(-3, -4, 6, 1, '#1d1a2e'); p(-4, -3, 8, 3, '#1d1a2e'); p(-3, 0, 6, 2, '#1d1a2e'); p(-2, 2, 4, 1, '#1d1a2e'); p(-1, 3, 2, 1, '#1d1a2e');
    p(-2, -4, 4, 1, e.hell); p(-3, -3, 6, 2, e.farbe); p(-2, -1, 4, 2, e.farbe); p(-1, 1, 2, 2, e.farbe);
    p(-2, -3, 2, 1, e.hell); p(1, -1, 1, 2, 'rgba(0,0,0,0.18)');
    if (Math.floor(time * 3 + f.x) % 4 === 0) { p(3, -6, 1, 3, '#ffffff'); p(2, -5, 3, 1, '#ffffff'); }
  } else if (f.art === 'herz') zeichneHerz(ctx, Math.round(ox + 4 * u), Math.round(oy + 3 * u + hop), Math.max(1, Math.round(u * 0.9)), 1);
  else {
    const cx = ox + 8 * u, cy = oy + 7 * u + hop;
    ctx.fillStyle = '#1d1a2e';
    ctx.fillRect(Math.round(cx - 3 * u), Math.round(cy - 4 * u), Math.round(6 * u), Math.round(8 * u));
    ctx.fillStyle = f.wert >= 5 ? '#e8e8f8' : '#f0c030';
    ctx.fillRect(Math.round(cx - 2 * u), Math.round(cy - 3 * u), Math.round(4 * u), Math.round(6 * u));
    ctx.fillStyle = f.wert >= 5 ? '#ffffff' : '#fff0a0';
    ctx.fillRect(Math.round(cx - 1 * u), Math.round(cy - 2 * u), Math.round(1 * u), Math.round(3 * u));
  }
}

function zeichneKugel(ctx, ox, oy, T, time) {
  const u = T / 16;
  const r = (3 + Math.sin(time * 20) * 0.5) * u;
  ctx.fillStyle = 'rgba(10,10,20,0.3)';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + 13 * u), Math.round(6 * u), Math.round(1.5 * u));
  ctx.fillStyle = '#1d1a2e';
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r + u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,106,213,0.35)';                            // Zauberkugel des Magiers: rosa-violett mit Leuchten
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r + 2.5 * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff6ad5';
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd0f4';
  ctx.fillRect(Math.round(ox + 7 * u), Math.round(oy + 6.5 * u), Math.round(1.5 * u), Math.round(1.5 * u));
}

/** Klinge in einem Winkel a um den Punkt (cx, cy). */
function klinge(ctx, cx, cy, T, a, len = T * 0.95) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  const d = Math.max(2, Math.round(T * 0.13));
  ctx.fillStyle = '#1d1a2e';
  ctx.fillRect(T * 0.15, -d / 2 - 1, len - T * 0.15 + 1, d + 2);            // Umriss
  ctx.fillStyle = '#dfe6f2';
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, d);                         // Klinge
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(T * 0.28, -d / 2, len - T * 0.28, Math.max(1, d / 3));
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(T * 0.12, -d / 2, T * 0.16, d);                               // Griff
  ctx.fillStyle = '#e8c040';
  ctx.fillRect(T * 0.27, -d * 1.2, T * 0.06, d * 2.4);                        // Parierstange
  ctx.restore();
}

/** Schwertschlag: schwingt in einem Bogen vor der Figur. k = 0..1 Fortschritt. */
function zeichneHieb(ctx, cx, cy, T, dir, k) {
  const b = WINKEL[dir];
  const e = Math.min(1, k * 1.35);
  const a = b - SCHWERT_WINKEL + 2 * SCHWERT_WINKEL * (1 - (1 - e) * (1 - e));   // schnell los, weich aus
  ctx.globalAlpha = 0.4 * (1 - k);                                         // Wisch-Spur
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, T * SCHWERT_REICHWEITE * 0.85, b - SCHWERT_WINKEL, a);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  klinge(ctx, cx, cy, T, a);
}

/** Wirbelattacke: eine ganze Drehung mit Leuchtring. */
function zeichneWirbel(ctx, cx, cy, T, dir, k) {
  const a = WINKEL[dir] + k * Math.PI * 2.1;
  ctx.globalAlpha = 0.45 * (1 - k * 0.6);
  ctx.strokeStyle = '#bfe8ff';
  ctx.lineWidth = Math.max(2, T * 0.18);
  ctx.beginPath();
  ctx.arc(cx, cy, T * WIRBEL_REICHWEITE * 0.8, WINKEL[dir], a);
  ctx.stroke();
  ctx.globalAlpha = 1;
  klinge(ctx, cx, cy, T, a, T * 1.05);
}

/** A gehalten: Klinge zeigt nach vorn, glitzert, wenn die Wirbelattacke bereit ist. */
function zeichneLaden(ctx, cx, cy, T, dir, bereit, time) {
  const a = WINKEL[dir];
  klinge(ctx, cx, cy, T, a, T * 0.85);
  if (!bereit) return;
  const sx = cx + Math.cos(a) * T * 0.85, sy = cy + Math.sin(a) * T * 0.85;
  const r = T * (0.18 + 0.08 * Math.sin(time * 30));
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(sx - r), Math.round(sy - 1), Math.round(r * 2), 2);
  ctx.fillRect(Math.round(sx - 1), Math.round(sy - r), 2, Math.round(r * 2));
  ctx.fillStyle = '#bfe8ff';
  ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
}
