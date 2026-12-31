// Kleine Filmsequenzen (Zwischenszenen): Kinobalken oben und unten, Figuren laufen, drehen sich, zeigen ein „!“,
// steigen aus dem Boden, die Kamera schwenkt, das Bild bebt oder blitzt, dazu Text und große Akt-Titel.
//
// Eine Szene ist eine Liste von Schritten (Daten in data/story/filme.js). Jeder Schritt ist ein Objekt mit einem Schlüssel:
//   { titel: 'Akt II', unter: 'Salz und Verrat', dauer: 3 }   großer Titel auf Schwarz
//   { figur: 'oda', look: 'alte0', x, y, dir, art? }            Figur erscheint (art: Gegnerbild, z. B. 'schatten'; ding: 'feuer' | 'laterne')
//   statt x, y geht überall auch bei: [dx, dy] = so weit neben dir
//   { setze: 'ich', x, y, dir }                                 setzt dich an einen Platz (z. B. hinter einer Schwarzblende)
//   { erscheine: 'sk1', art: 'schatten', x, y, dir }            steigt aus dem Boden (Erde bröckelt)
//   { geh: 'oda', nach: [x, y], tempo? }                        läuft hin (erst waagerecht, dann senkrecht); 'ich' = du selbst
//   { dreh: 'oda', dir: 'left' } / { dreh: 'oda', zu: 'ich' }   schaut in eine Richtung oder zu jemandem
//   { emote: 'oda', zeichen: '!' }                              Sprechblase mit ! ? … ♥ oder ♪
//   { sag: ['Oda|Text', ...] }                                  Textfeld (wartet, bis es zu ist)
//   { warte: 0.6 }
//   { kamera: [x, y] } / { kamera: 'oda' } / { kamera: null }   Kamera schwenkt weich (null: zurück zu dir)
//   { beben: 0.8 }   { blitz: 1 }   { ton: 'glocke' | 'boss' | 'rumms' | 'jingle' }
//   { weg: 'oda' }   (mit rauch: true verpufft sie)
//   { schwarz: 1 } / { schwarz: 0 }                             blendet ins Schwarze und zurück (sofort: true = ohne Blende)
//   { bild: 'glocke' } / { bild: null }                         gemaltes Filmbild über dem ganzen Bild (src/world/filmbild.js)
//   { ohneLeute: true }                                         die Bewohner der Karte treten für die Szene zur Seite
// Alle Schritte mit „zugleich: true“ starten zusammen mit dem nächsten Schritt (z. B. zwei Figuren laufen gleichzeitig).

import { drawPerson } from './draw.js';
import { zeichneGegnerBild } from '../abenteuer/gegnerbild.js';
import { zeichneFilmBild } from './filmbild.js';

const RICHTUNG = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');

export class Film {
  constructor() {
    this.aktiv = false;
    this.balken = 0;          // 0 … 1: Kinobalken fahren ein und aus
    this.figuren = new Map();
    this.laufend = [];
    this.schritte = [];
    this.kamera = null;       // Ziel der Kamera in Feldern { x, y } (null: Spieler)
    this.titel = null;
    this.blitzT = 0;
    this.schwarz = 0; this.schwarzZiel = 0;
    this.zeit = 0;
  }

  /**
   * Startet eine Szene. spiel: { dialog, welt, ton(name), beben(s), fertig() }
   */
  start(schritte, spiel) {
    this.aktiv = true;
    this.spiel = spiel;
    this.schritte = [...schritte];
    this.laufend = [];
    this.figuren.clear();
    this.kamera = null;
    this.titel = null;
    this.bild = null;
    this.schwarz = 0; this.schwarzZiel = 0;
    this.ohneLeute = false;
    this._weiter();
  }

  /** Platz eines Schritts: x, y oder bei: [dx, dy] neben dir. */
  _platz(s) {
    if (s.bei) { const p = this.spiel.welt.p; return [Math.round(p.fx ?? p.x) + s.bei[0], Math.round(p.fy ?? p.y) + s.bei[1]]; }
    return [s.x, s.y];
  }

  _figur(id) {
    if (id === 'ich') return this.spiel.welt.p;
    return this.figuren.get(id);
  }

  /** Nimmt den nächsten Schritt (und alle mit „zugleich“ davor) in Arbeit. */
  _weiter() {
    while (this.schritte.length) {
      const s = this.schritte.shift();
      const job = this._beginne(s);
      if (job) this.laufend.push(job);
      if (!s.zugleich && job) return;                                 // Sofort-Schritte (Figur hinstellen, drehen …) laufen gleich weiter
    }
    if (!this.laufend.length) this._ende();
  }

  _ende() {
    this.aktiv = false;
    this.kamera = null;
    this.bild = null;
    this.figuren.clear();
    const f = this.spiel?.fertig;
    this.spiel = null;
    f?.();
  }

  /** Ein Schritt beginnt. Rückgabe: Aufgabe mit fertig(dt) → true, wenn erledigt (oder null für sofort). */
  _beginne(s) {
    const sp = this.spiel;
    if (s.titel) { this.titel = { text: s.titel, unter: s.unter ?? '', t: 0, dauer: s.dauer ?? 3 }; return { fertig: () => !this.titel }; }
    const [px, py] = this._platz(s);
    if (s.figur) { this.figuren.set(s.figur, { x: px, y: py, dir: s.dir ?? 'down', look: s.look, art: s.art, ding: s.ding, auf: 1, schritt: 0 }); return null; }
    if (s.setze) {
      const w = sp.welt;
      if (s.setze === 'ich') w.teleport({ x: px + (sp.zweiter ? 1 : 0), y: py, dir: s.dir ?? w.p.dir });   // zu zweit: der Zweite steht daneben
      else { const f = this.figuren.get(s.setze); if (f) Object.assign(f, { x: px, y: py, dir: s.dir ?? f.dir }); }
      return null;
    }
    if (s.erscheine) {
      this.figuren.set(s.erscheine, { x: px, y: py, dir: s.dir ?? 'down', look: s.look, art: s.art, auf: 0, schritt: 0, staub: 0 });
      const f = this.figuren.get(s.erscheine);
      return { fertig: (dt) => { f.auf = Math.min(1, f.auf + dt / (s.dauer ?? 1.2)); f.staub += dt; return f.auf >= 1; } };
    }
    if (s.geh) {
      const f = this._figur(s.geh);
      if (!f) return null;
      const ich = s.geh === 'ich';
      const pos = () => (ich ? [f.fx, f.fy] : [f.x, f.y]);
      const setze = (x, y) => { if (ich) { f.fx = x; f.fy = y; f.x = Math.round(x); f.y = Math.round(y); f.fromX = f.x; f.fromY = f.y; } else { f.x = x; f.y = y; } };
      const [zx, zy] = s.nach ?? this._platz(s);
      const tempo = s.tempo ?? 2.6;
      return {
        fertig: (dt) => {
          let [x, y] = pos();
          let weg = tempo * dt;
          const stelle = (a, b) => { f.dir = RICHTUNG(a, b); };
          const schritt = (a, z) => (Math.abs(z - a) <= weg ? z : a + Math.sign(z - a) * weg);   // am Ende genau aufs Ziel
          if (x !== zx) { stelle(zx - x, 0); x = schritt(x, zx); }
          else if (y !== zy) { stelle(0, zy - y); y = schritt(y, zy); }
          setze(x, y);
          const da = x === zx && y === zy;
          f.laeuft = !da;
          if (ich) { f.moving = !da; f.stepCount = Math.floor(this.zeit * 6); }
          return da;
        },
      };
    }
    if ('bild' in s) { this.bild = s.bild ? { name: s.bild, t: 0 } : null; return null; }
    if ('ohneLeute' in s) { this.ohneLeute = s.ohneLeute; return null; }
    if (s.dreh) {
      const f = this._figur(s.dreh), z = s.zu && this._figur(s.zu);
      if (f && z) f.dir = RICHTUNG((z.fx ?? z.x) - (f.fx ?? f.x), (z.fy ?? z.y) - (f.fy ?? f.y));
      else if (f) f.dir = s.dir;
      return null;
    }
    if (s.emote) {
      const f = this._figur(s.emote);
      if (f) f.emote = { zeichen: s.zeichen ?? '!', t: 0 };
      sp.ton?.('emote');
      return { fertig: () => !f || !f.emote || f.emote.t > 0.75 };
    }
    if (s.sag) {
      let zu = false;
      sp.dialog.open(s.sag, () => { zu = true; });
      return { fertig: () => zu };
    }
    if (s.warte != null) { let t = 0; return { fertig: (dt) => (t += dt) >= s.warte }; }
    if ('kamera' in s) {
      const k = s.kamera;
      if (k === null) { this.kamera = null; return null; }
      const ziel = typeof k === 'string' ? this._figur(k) : { x: k[0], y: k[1] };
      if (ziel) this.kamera = { x: (ziel.fx ?? ziel.x) + 0.5, y: (ziel.fy ?? ziel.y) + 0.5 };
      let t = 0;
      return { fertig: (dt) => (t += dt) >= (s.dauer ?? 0.7) };
    }
    if (s.beben) { sp.beben?.(s.beben); return null; }
    if (s.blitz) { this.blitzT = 0.35; return null; }
    if (s.ton) { sp.ton?.(s.ton); return null; }
    if (s.weg) {
      const f = this.figuren.get(s.weg);
      if (f && s.rauch) { f.rauch = 0; return { fertig: (dt) => { f.rauch += dt; if (f.rauch > 0.5) { this.figuren.delete(s.weg); return true; } return false; } }; }
      this.figuren.delete(s.weg);
      return null;
    }
    if ('schwarz' in s) { this.schwarzZiel = s.schwarz; if (s.sofort) this.schwarz = s.schwarz; return { fertig: () => Math.abs(this.schwarz - this.schwarzZiel) < 0.01 }; }
    return null;
  }

  update(dt) {
    if (!this.aktiv) { this.balken = Math.max(0, this.balken - dt * 3); this.schwarz = Math.max(0, this.schwarz - dt * 2.5); return; }
    this.zeit += dt;
    this.balken = Math.min(1, this.balken + dt * 3);
    this.blitzT = Math.max(0, this.blitzT - dt);
    this.schwarz += Math.sign(this.schwarzZiel - this.schwarz) * Math.min(Math.abs(this.schwarzZiel - this.schwarz), dt * 2.5);
    if (this.bild) this.bild.t += dt;
    if (this.titel) { this.titel.t += dt; if (this.titel.t >= this.titel.dauer) this.titel = null; }
    for (const f of this.figuren.values()) { if (f.emote) f.emote.t += dt; if (f.emote?.t > 1.4) f.emote = null; }
    const p = this.spiel?.welt?.p;
    if (p?.emote) { p.emote.t += dt; if (p.emote.t > 1.4) p.emote = null; }
    if (this.spiel?.dialog?.active) return;                          // Text offen: Laufen und Warten halten an
    this.laufend = this.laufend.filter((j) => !j.fertig(dt));
    if (!this.laufend.length) this._weiter();
  }

  /** Figuren der Szene, nach Höhe sortierbar wie die Leute der Welt (world.render). */
  bilder(ctx, camX, camY, T, time) {
    const liste = [];
    for (const f of this.figuren.values()) {
      const bx = Math.round(f.x * T - camX), by = Math.round(f.y * T - camY);
      liste.push({
        y: f.y,
        draw: () => {
          ctx.save();
          if (f.rauch != null) ctx.globalAlpha = Math.max(0, 1 - f.rauch * 2);
          if (f.auf < 1) {                                           // steigt aus dem Boden: nur der Teil über der Erde ist zu sehen
            ctx.beginPath(); ctx.rect(bx - T, by - T * 2, T * 3, T * 2 + T * 0.95); ctx.clip();
          }
          const tief = (1 - f.auf) * T * 0.95;
          if (f.ding) zeichneDing(ctx, f.ding, bx, by, T, time);
          else if (f.art) zeichneGegnerBild(ctx, f.art, bx, by + tief, T, f.dir, { schritt: Math.floor(time * 6), laeuft: !!f.laeuft, time });
          else drawPerson(ctx, bx, by + tief, T, f.dir, f.look, Math.floor(time * 6), !!f.laeuft, null, 7);
          ctx.restore();
          if (f.auf < 1) {                                           // Erdbrocken springen hoch
            for (let i = 0; i < 6; i++) {
              const ph = (f.staub * 2.2 + i / 6) % 1;
              ctx.fillStyle = i % 2 ? '#5a4630' : '#3a2e20';
              ctx.fillRect(bx + T * (0.15 + (i * 0.13) % 0.7), by + T * (0.9 - ph * 0.5 + ph * ph * 0.4), Math.ceil(T / 10), Math.ceil(T / 10));
            }
          }
          if (f.rauch != null) for (let i = 0; i < 8; i++) {          // verpufft in grauem Rauch
            const a = (i / 8) * Math.PI * 2, d = f.rauch * T * 1.4;
            ctx.fillStyle = `rgba(200,200,214,${Math.max(0, 0.6 - f.rauch)})`;
            ctx.fillRect(bx + T / 2 + Math.cos(a) * d - T * 0.12, by + T / 2 + Math.sin(a) * d - T * 0.12, T * 0.24, T * 0.24);
          }
          if (f.emote) zeichneEmote(ctx, bx, by, T, f.emote);
        },
      });
    }
    const p = this.spiel?.welt?.p;
    if (p?.emote) { const e = p.emote; liste.push({ y: 999, draw: () => zeichneEmote(ctx, Math.round(p.fx * T - camX), Math.round(p.fy * T - camY), T, e) }); }
    return liste;
  }

  /** Kinobalken, Titel, Blitz und Schwarzblende über allem (vor dem Textfeld). */
  zeichne(ctx, W, H, T) {
    if (this.bild) zeichneFilmBild(ctx, W, H, this.bild.name, this.bild.t);
    if (this.balken > 0) {
      const b = Math.round(H * 0.1 * easing(this.balken));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, b);
      ctx.fillRect(0, H - b, W, b);
    }
    if (this.schwarz > 0) { ctx.fillStyle = `rgba(0,0,0,${this.schwarz.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
    if (this.blitzT > 0) { ctx.fillStyle = `rgba(255,255,255,${(this.blitzT / 0.35 * 0.85).toFixed(2)})`; ctx.fillRect(0, 0, W, H); }
    if (this.titel) {
      const { t, dauer, text, unter } = this.titel;
      const a = Math.min(1, t / 0.6, (dauer - t) / 0.6);
      ctx.fillStyle = `rgba(0,0,0,${(0.82 * Math.min(1, t / 0.3, (dauer - t) / 0.3)).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const gr = Math.round(Math.min(W / 9, T * 1.5));
      ctx.font = `bold ${gr}px Georgia, "Times New Roman", serif`;
      ctx.fillStyle = '#e8c870';
      ctx.fillText(text, W / 2, H * 0.44);
      if (unter) {
        ctx.font = `italic ${Math.round(gr * 0.45)}px Georgia, "Times New Roman", serif`;
        ctx.fillStyle = '#d8d0c0';
        ctx.fillText(unter, W / 2, H * 0.44 + gr * 0.95);
      }
      const lw = Math.min(W * 0.5, gr * 5) * Math.min(1, t / 1.2);  // goldene Linie wächst
      ctx.fillStyle = '#a8883a';
      ctx.fillRect(W / 2 - lw / 2, H * 0.44 + gr * 0.55, lw, Math.max(1, Math.round(T / 16)));
      ctx.restore();
    }
  }
}

const easing = (x) => 1 - (1 - x) * (1 - x);

/** Dinge in Szenen: Lagerfeuer (flackert, Funken) und Laterne an einem Pfahl. */
function zeichneDing(ctx, ding, bx, by, T, time) {
  const u = T / 16;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(bx + x * u), Math.round(by + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  if (ding === 'feuer') {
    const g = ctx.createRadialGradient(bx + T / 2, by + T * 0.7, 0, bx + T / 2, by + T * 0.7, T * 2.2);
    g.addColorStop(0, 'rgba(255,190,90,0.35)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g; ctx.fillRect(bx - T * 2, by - T * 1.5, T * 5, T * 4.5);
    r(3, 12, 10, 2, '#4a3020'); r(2, 13, 4, 2, '#6a4428'); r(10, 13, 4, 2, '#6a4428'); r(5, 14, 6, 1, '#3a2418');   // Holzscheite
    for (const [x, y] of [[2, 15], [5, 15], [9, 15], [12, 15]]) r(x, y, 2, 1, '#7a7470');
    const f = Math.sin(time * 13) * 0.5 + Math.sin(time * 7.3) * 0.5;
    r(5, 7 - f, 6, 6 + f, '#e8601a'); r(6, 4 - f * 1.5, 4, 9, '#f89a2a'); r(7, 2 - f * 2, 2, 10, '#ffd860'); r(7, 9, 2, 3, '#fff4c0');
    for (let i = 0; i < 3; i++) { const ph = (time * 0.9 + i / 3) % 1; r(7 + Math.sin(ph * 9 + i) * 3, 2 - ph * 14, 1, 1, `rgba(255,200,90,${(1 - ph).toFixed(2)})`); }
  } else if (ding === 'laterne') {
    r(7, 3, 2, 13, '#3a2a1c'); r(7, 3, 1, 13, '#5a4028'); r(4, 15, 8, 1, '#2a1e14');
    r(5, 1, 6, 1, '#2a2a30'); r(5, 2, 6, 5, '#2a2a30'); r(6, 3, 4, 3, '#ffd870'); r(6, 3, 2, 1, '#fff4c0');
    const g = ctx.createRadialGradient(bx + T / 2, by + T * 0.25, 0, bx + T / 2, by + T * 0.25, T * 1.3);
    g.addColorStop(0, `rgba(255,210,120,${(0.3 + Math.sin(time * 5) * 0.04).toFixed(3)})`); g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g; ctx.fillRect(bx - T, by - T, T * 3, T * 2.6);
  }
}

/** Sprechblase mit Zeichen über dem Kopf, springt kurz hoch. */
export function zeichneEmote(ctx, bx, by, T, e) {
  const hop = e.t < 0.2 ? Math.sin((e.t / 0.2) * Math.PI) * T * 0.15 : 0;
  const x = bx + T * 0.55, y = by - T * 0.75 - hop, w = T * 0.62, h = T * 0.56;
  ctx.fillStyle = '#1d1a2e';
  ctx.fillRect(Math.round(x - 1), Math.round(y - 1), Math.round(w + 2), Math.round(h + 2));
  ctx.fillStyle = '#fbf6e8';
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.fillRect(Math.round(x + w * 0.15), Math.round(y + h), Math.round(T * 0.12), Math.round(T * 0.12));
  ctx.fillStyle = { '!': '#d0302a', '?': '#2a5ad0', '♥': '#e0407a', '♪': '#3a8a3a' }[e.zeichen] ?? '#1d1a2e';
  ctx.font = `bold ${Math.round(h * 0.85)}px "Trebuchet MS", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(e.zeichen, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}


