// Die Spielwelt: Karte, Spieler, Bewegung, Kamera.
//
// Der Spieler läuft Feld für Feld (wie bei Pokémon). Während eines Schritts gleitet er
// weich von einem Feld zum nächsten ("progress" geht von 0 bis 1).

import { TILE_INFO } from '../../data/maps/tiles.js';
import { drawTile, drawPlayer, drawPerson, drawSitzend, drawPlate, MIT_KRONE } from './draw.js';
import { jetActive, forcedDir } from './movement.js';
import { drawAtmosphere } from './atmosphere.js';
import { isOutdoor } from '../systems/zeit/zeit.js';
import { WALD_KARTEN } from '../../data/maps/stimmung.js';
import { makeCritters, drawCritters, drawBirds } from './ambient.js';
import { makeTierleben, tierBilder } from './tierleben.js';
import { zeichneTaetigkeit } from './taetigkeit.js';
import { ringOffen } from './platz.js';
import { zeichneTier } from '../dorf/tierbild.js';
import { kartenFx } from './kartenstil.js';
import { lookImAbenteuer, figurSeed } from './leute.js';

const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK_SPEED = 4;     // Felder pro Sekunde
const RUN_SPEED = 8;      // mit B gehalten
const SCHNEE_TEMPO = 0.55; // im Tiefschnee: etwas mehr als halbe Geschwindigkeit (auch beim Rennen)
const TURN_DELAY = 0.1;   // kurz drehen, bevor man losläuft (Antippen = nur drehen)

const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

export class World {
  constructor(map, player) {
    this.time = 0;
    this.env = null;              // Tageszeit und Wetter (setzt das Spiel): { phase, weather }
    this.fx = {};                 // Effekte, die das Spiel setzt (z. B. Heilgerät: { heal: { balls, glow } })
    this._loadMap(map);
    this.onInteract = () => {};   // wird vom Spiel gesetzt: A vor einem Feld mit Eintrag in map.interact
    this.onStep = null;           // wird vom Spiel gesetzt: nach jedem Schritt; true = Schrittfolge stoppen
    this.can = () => false;       // wird vom Spiel gesetzt: hat der Spieler diese Fähigkeit?
    this.check = () => true;      // wird vom Spiel gesetzt: ist diese Bedingung (gates.js) erfüllt?
    this.taken = {};              // aufgehobene Fundstücke: { id: true } (gleiches Objekt wie flags.taken)
    this.onBlocked = null;        // wird vom Spiel gesetzt: man läuft gegen eine Sperre (Hinweis)
    this.hintCooldown = 0;
    this.abenteuer = null;        // wird vom Spiel gesetzt (Spielmodus ohne Monster): Schwert, Gegner, Herzen (src/abenteuer/abenteuer.js)
    this.p = {
      x: player.x, y: player.y, dir: player.dir,
      fromX: player.x, fromY: player.y,
      moving: false, progress: 0, stepCount: 0, turnTimer: 0,
      fx: player.x, fy: player.y,           // frei laufend (Abenteuer): genaue Position mit Kommastellen
    };
  }

  _loadMap(map) {
    this.map = map;
    this.rows = map.rows;
    this.w = map.rows[0].length;
    this.h = map.rows.length;
    this.geschnitten = new Map();   // abgeschnittenes Gras / Büsche: { 'x,y': neues Zeichen } (wächst beim nächsten Betreten nach)
    this.hinweise = new Set();      // frei laufend: welche Sperren-Hinweise auf dieser Karte schon kamen (einmal pro Besuch)
    this.npcs = (map.npcs ?? []).map((n) => ({ ...n, hx: n.x, hy: n.y, cool: 1 + Math.random() * 3, wp: 0 }));   // Kopie: Figuren drehen sich und dürfen umherlaufen (wander)
    this.critters = isOutdoor(map) ? makeCritters(map, (c) => TILE_INFO[c]?.name) : [];
    this.tierleben = (isOutdoor(map) || map.cave) && !map.dg ? makeTierleben(map, (c) => TILE_INFO[c]?.name) : [];   // Tauben, Katzen, Hasen, Enten, Fische, Blätter, Eulen
    if (this.fx) { this.fx.hazard = map.hazard ?? null; this.fx.gateStyle = map.gateStyle ?? null; this.fx.dgFarbe = map.dgFarbe ?? null; this.fx.duester = WALD_KARTEN.has(map.id);
      const { fackeln, ...stil } = kartenFx(map, (x, y) => TILE_INFO[map.rows[y]?.[x]]?.name);   // Aussehen je Gegend (src/world/kartenstil.js)
      Object.assign(this.fx, stil);
      if (stil.elbenwald) this.fx.duester = true;                   // Elben wohnen im Düsterwald
      this.fackeln = fackeln;
    }   // düsterer Wald: dunkle Farben (draw.js)   // Aussehen der Arena-Dreher
  }

  /** Das Zeichen eines Feldes; aufgehobene Fundstücke sind weg (an ihrer Stelle steht "leave" oder Gras). */
  /** Feld auch außerhalb der Karte: Ausgänge (begehbare Randfelder) laufen geradeaus weiter, sonst wächst der Randbewuchs weiter. */
  zeichenAussen(x, y) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) return this.charAt(x, y);
    const cx = Math.min(Math.max(x, 0), this.w - 1);
    const cy = Math.min(Math.max(y, 0), this.h - 1);
    const rand = this.map.randAlt?.[`${cx},${cy}`] ?? this.charAt(cx, cy);   // hinter der Stadtmauer: Landschaft von vorher
    const info = TILE_INFO[rand];
    if (info && !info.solid && !info.requires && (x === cx || y === cy)) return rand;   // Weg aus der Karte hinaus
    if (this.map.randFest) return this.map.randFest;
    if (this._randFuer !== this.map) {                               // häufigstes festes Randfeld der Karte (Wald, Fels ...)
      const zahl = {};
      for (let i = 0; i < this.w; i++) for (const j of [0, this.h - 1]) zahl[this.rows[j]?.[i]] = (zahl[this.rows[j]?.[i]] ?? 0) + 1;
      for (let j = 0; j < this.h; j++) for (const i of [0, this.w - 1]) zahl[this.rows[j]?.[i]] = (zahl[this.rows[j]?.[i]] ?? 0) + 1;
      const fest = Object.entries(zahl).filter(([c]) => TILE_INFO[c]?.solid).sort((a, b) => b[1] - a[1]);
      this._randZeichen = fest[0]?.[0] ?? rand;
      this._randFuer = this.map;
    }
    return this._randZeichen;
  }

  charAt(x, y) {
    const c = this.geschnitten?.get(`${x},${y}`) ?? this.rows[y]?.[x];
    const gate = this.map.gates?.[`${x},${y}`];                       // veränderbares Feld: sobald die Bedingung gilt, steht dort "open"
    if (gate && this.check(gate.requires)) return gate.open;
    if (c === '!') {                                                   // geleerte Truhe bleibt offen stehen
      const e = this.map.interact?.[`${x},${y}`];
      if (e?.truhe && this.taken[e.truhe.id]) return '&';
    }
    if (c === 'T') {
      const e = this.map.interact?.[`${x},${y}`];
      if (e?.item && this.taken[e.id]) return e.leave ?? '.';
    }
    return c;
  }

  /** Figuren, die gerade da sind (Wächter gehen weg, wenn ihre Bedingung "until" erfüllt ist). */
  visibleNpcs() {
    return this.npcs.filter((n) => !n.drin && (!n.until || !this.check(n.until)) && (!n.from || (this.checkFrom ?? this.check)(n.from)));   // checkFrom: Nachspiel-Figuren erst nach dem Nachspiel   // drin: gerade im Haus (Zwerg in der Schmiede)
  }

  /** Wechselt auf eine andere Karte und setzt die Figur dorthin. */
  setMap(map, pos) {
    this._loadMap(map);
    this.teleport(pos);
  }

  npcAt(x, y) {
    return this.visibleNpcs().find((n) => n.x === x && n.y === y) ?? null;
  }

  tileAt(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return TILE_INFO[this.charAt(x, y)] ?? null;
  }

  /** Sperr-Feld (Busch, Fels ...), das mit der richtigen Fähigkeit passierbar ist? */
  gateAt(x, y) {
    const t = this.tileAt(x, y);
    return t?.requires ? t : null;
  }

  isBlocked(x, y) {
    const t = this.tileAt(x, y);
    if (!t) return true;
    if (this.npcAt(x, y)) return true;
    if (t.requires) return !this.can(t.requires);
    return t.solid;
  }

  /** Figuren mit "wander: Radius" laufen langsam um ihren Platz herum. Figuren mit "pfad" gehen Feld für Feld einen Weg ab (Heimatdorf). */
  _updateNpcs(dt) {
    const p = this.p;
    for (const n of this.npcs) {
      if (n.moving) {
        n.wp += dt * (n.tempo ?? 2.4);
        if (n.wp >= 1) { n.moving = false; n.wp = 0; n.fromX = n.x; n.fromY = n.y; }
        continue;
      }
      if (n.halt > 0) { n.halt -= dt; continue; }                       // angesprochen: kurz stehen bleiben
      if (n.pfad?.length) { this._pfadSchritt(n, dt); continue; }
      if (this.abenteuer && !n.trainer && !n.bild && !n.tier && !n.rolle) {
        // Abenteuer: Leute draußen in Orten schlendern umher (Story-Figuren mit from/until bleiben an ihrem Platz)
        if (n.wander === undefined) n.wander = isOutdoor(this.map) && !this.map.dorf && !n.from && !n.until ? 2 : 0;
        const ab = Math.hypot(p.fx - n.x, p.fy - n.y);
        if (ab < 2.2) {                                                   // kommt man nah, dreht sich die Figur zu einem um
          const dx = p.fx - n.x, dy = p.fy - n.y;
          n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          n.cool = Math.max(n.cool, 1.2);
          continue;
        }
      }
      if (!n.wander) continue;
      n.cool -= dt;
      if (n.cool > 0) continue;
      n.cool = 1.4 + Math.random() * 3.6;
      if (Math.random() < 0.35) { n.dir = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)]; continue; }     // manchmal nur umschauen
      const dir = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
      const [dx, dy] = VEC[dir];
      const nx = n.x + dx;
      const ny = n.y + dy;
      n.dir = dir;
      if (!this._npcMayStand(n, nx, ny)) continue;
      n.fromX = n.x; n.fromY = n.y;
      n.x = nx; n.y = ny;
      n.moving = true; n.wp = 0;
    }
  }

  /** Ein Schritt auf dem Weg. Steht jemand im Weg, wartet die Figur (n.wartet zählt mit, damit sie sich einen neuen Weg suchen kann). */
  _pfadSchritt(n, dt) {
    const [nx, ny] = n.pfad[0];
    const p = this.p;
    n.dir = nx > n.x ? 'right' : nx < n.x ? 'left' : ny > n.y ? 'down' : 'up';
    const spieler = this.abenteuer ? Math.abs(p.fx - nx) < 0.95 && Math.abs(p.fy - ny) < 0.95 : (p.x === nx && p.y === ny) || (p.moving && p.fromX === nx && p.fromY === ny);
    // Dorfarbeiter stören sich nicht gegenseitig (sie laufen aneinander vorbei); n.durch (Lagerist mit Karren) läuft durch alle Bewohner
    const vorbei = (o) => n.durch || (n.rolle && o.rolle);
    const andere = this.npcs.some((o) => o !== n && !o.drin && !vorbei(o) && ((o.x === nx && o.y === ny) || (o.moving && o.fromX === nx && o.fromY === ny)));
    if (spieler || andere || Math.abs(nx - n.x) + Math.abs(ny - n.y) !== 1) { n.wartet = (n.wartet ?? 0) + dt; return; }
    n.wartet = 0;
    n.pfad.shift();
    n.fromX = n.x; n.fromY = n.y;
    n.x = nx; n.y = ny;
    n.moving = true; n.wp = 0;
  }

  /** Darf diese Figur auf das Feld? Nicht in Engstellen, nicht auf Türen und Schildern, nicht zu weit von zu Hause, nicht in andere hinein. */
  _npcMayStand(n, x, y) {
    if (Math.abs(x - n.hx) + Math.abs(y - n.hy) > n.wander) return false;
    const t = this.tileAt(x, y);
    if (!t || t.solid || t.requires || t.hazard || t.push || t.slide) return false;
    const key = `${x},${y}`;
    if (this.map.warps?.[key] || this.map.interact?.[key] || this.map.gates?.[key] || this.map.plates?.[key] || this.map.hidden?.[key]) return false;
    const p = this.p;
    if ((p.x === x && p.y === y) || (p.fromX === x && p.fromY === y)) return false;
    if (this.abenteuer && Math.abs(p.fx - x) < 0.95 && Math.abs(p.fy - y) < 0.95) return false;   // frei laufend: auch nicht halb in die Figur
    if (this.npcs.some((o) => o !== n && ((o.x === x && o.y === y) || (o.fromX === x && o.fromY === y && o.moving)))) return false;
    for (const [dx, dy] of Object.values(VEC)) {                       // neben Türen bleiben die Wege frei
      if (this.map.warps?.[`${x + dx},${y + dy}`]) return false;
    }
    return ringOffen((a, b) => { const o = this.tileAt(a, b); return !!o && !o.solid && !o.requires; }, x, y);   // keine Engstelle versperren
  }

  update(dt, input) {
    const p = this.p;
    this.time += dt;
    this._updateNpcs(dt);
    if (p.turnTimer > 0) p.turnTimer -= dt;
    if (this.hintCooldown > 0) this.hintCooldown -= dt;

    if (p.sitz) {                                                      // sitzt: Richtung oder A = aufstehen
      if (input.dir || input.consume('a')) { p.sitz = null; this.onAufstehen?.(); }
      return;
    }
    if (p.halt) {                                                      // angelt: A = einholen, Richtung = aufhören
      if (input.consume('a')) this.onHaltA?.(p.halt);
      else if (input.dir) { const h = p.halt; p.halt = null; this.onHaltEnde?.(h); }
      return;
    }

    // A = mit dem Feld vor dir interagieren (im Abenteuer auch im Laufen)
    if ((this.abenteuer ? !p.sprung && !p.rutsch : !p.moving) && input.consume('a')) {
      const [fx, fy] = this.vorne();
      const dx = fx - p.x, dy = fy - p.y;
      const gate = this.gateAt(p.x + dx, p.y + dy);
      const schlagen = this.abenteuer && gate?.name === 'bush';          // Abenteuer: einen Busch vor dir schlägt man ab
      if (gate && !this.can(gate.requires) && !schlagen) {
        this.onBlocked?.(gate);
        return;
      }
      const npc = this.npcAt(p.x + dx, p.y + dy);
      if (npc?.aktion) {                     // Heimatdorf: Tiere machen Muh oder Gack, Leute erzählen was (src/dorf/dorfleben.js)
        if (!npc.arbeit) npc.dir = OPPOSITE[p.dir];
        npc.cool = 3;
        this.onInteract({ npcAktion: npc });
        return;
      }
      if (npc?.text || npc?.trainer || npc?.quest || npc?.questIds || npc?.chronik) {
        npc.dir = OPPOSITE[p.dir];            // die Figur dreht sich zu dir
        npc.cool = 4;                          // und bleibt kurz stehen
        this.onInteract(npc.trainer ? { trainerNpc: npc } : npc.chronik ? { chronikNpc: npc } : npc.questIds ? { questGroup: npc } : npc.quest ? { questNpc: npc } : (npc.textNacht && this.env?.phase === 'nacht' ? npc.textNacht : npc.text));
        return;
      }
      const entry = this.map.interact?.[`${p.x + dx},${p.y + dy}`];
      if (entry && !(entry.tuer && this.check({ flag: entry.tuer.flag }))) {   // eine schon offene Tür ist nur noch Boden
        this.onInteract(entry);
        return;
      }
      const hid = this.map.hidden?.[`${p.x + dx},${p.y + dy}`];                // verstecktes Fundstück vor dir
      if (hid && !this.taken?.[hid.id]) {
        this.onInteract(hid);
        return;
      }
      if (this.tileAt(p.x + dx, p.y + dy)?.berry) {                      // Beerenbusch
        this.onInteract({ berry: { x: p.x + dx, y: p.y + dy } });
        return;
      }
      if (this.abenteuer) {                                              // sonst: Schwertschlag
        this.abenteuer.schwert(this);
        return;
      }
    }

    if (this.abenteuer) {                                              // Abenteuer: frei laufen und kämpfen (src/abenteuer/)
      this.abenteuer.update(dt, this, input);
      return;
    }

    // B gehalten = rennen
    let budget = dt * (input.isDown('b') ? RUN_SPEED : WALK_SPEED);
    while (budget > 0) {
      if (!p.moving && !this._tryStartStep(input)) break;
      if (p.jump) budget *= 0.65;                 // Sprung: zwei Felder, etwas gemächlicher
      const zaeh = this.tileAt(p.x, p.y)?.slow && !p.jump ? SCHNEE_TEMPO : 1;   // Tiefschnee: Schritte dauern länger
      const need = (1 - p.progress) / zaeh;
      if (budget >= need) {
        budget -= need;
        if (this._finishStep()) break;      // z. B. wildes Monster aufgetaucht
      } else {
        p.progress += budget * zaeh;
        budget = 0;
      }
    }
  }

  _tryStartStep(input) {
    const p = this.p;
    const d = input.dir;
    if (p.forced) {                // Eis oder Windband: man wird weitergeschoben
      const f = p.forced;
      p.forced = null;
      p.dir = f;
      const [fx, fy] = VEC[f];
      if (this.isBlocked(p.x + fx, p.y + fy)) return false;
      this._begin(fx, fy);
      return true;
    }
    if (!d) return false;
    if (d !== p.dir) {            // erst zur Richtung drehen
      p.dir = d;
      p.turnTimer = TURN_DELAY;
      return false;
    }
    if (p.turnTimer > 0) return false;
    const [dx, dy] = VEC[d];
    const kante = this.tileAt(p.x + dx, p.y + dy);
    if (kante?.ledge === d && !this.npcAt(p.x + dx, p.y + dy) && !this.isBlocked(p.x + 2 * dx, p.y + 2 * dy)) {   // Felsvorsprung: hinunterspringen
      this._begin(2 * dx, 2 * dy);
      p.jump = true;
      return true;
    }
    if (this.isBlocked(p.x + dx, p.y + dy)) {                // vor eine Wand laufen = nur drehen
      const gate = this.gateAt(p.x + dx, p.y + dy);
      if (gate && !this.can(gate.requires) && this.hintCooldown <= 0) {   // vor einer Sperre: einmal Hinweis, dann kurz Ruhe
        this.hintCooldown = 2.5;
        this.onBlocked?.(gate);
      }
      return false;
    }
    this._begin(dx, dy);
    return true;
  }

  _begin(dx, dy) {
    const p = this.p;
    p.fromX = p.x;
    p.fromY = p.y;
    p.x += dx;
    p.y += dy;
    p.moving = true;
    p.progress = 0;
  }

  _finishStep() {
    const p = this.p;
    const prev = { x: p.fromX, y: p.fromY };
    p.moving = false;
    p.progress = 0;
    p.jump = false;
    p.fromX = p.x;
    p.fromY = p.y;
    p.stepCount++;
    const tile = this.tileAt(p.x, p.y);
    if (tile?.hazard && jetActive(this.time, p.x, p.y)) {          // Flammenstoß / Steinschlag: zurück aufs Feld davor
      this.teleport({ ...prev, dir: p.dir });
      this.onHazard?.();
      return false;
    }
    const stop = this.onStep?.(p.x, p.y) ?? false;
    const forced = forcedDir(tile, p.dir);                         // Eis: weiterrutschen. Wind: in Pfeilrichtung schieben.
    p.forced = !stop && forced ? forced : null;
    return stop;
  }

  /** Das Feld, auf das du schaust (A spricht es an): das Nachbarfeld des Feldes unter deinen Füßen. */
  vorne() {
    const p = this.p;
    const [dx, dy] = VEC[p.dir];
    return [p.x + dx, p.y + dy];
  }

  /** Setzt die Figur sofort auf ein Feld (z. B. zurück zum Start nach einer Niederlage). */
  teleport({ x, y, dir }) {
    Object.assign(this.p, { x, y, dir, fromX: x, fromY: y, moving: false, progress: 0, turnTimer: 0, forced: null, fx: x, fy: y, sprung: null, rutsch: null, jump: false, sicher: { x, y }, sitz: null, halt: null });
  }

  /** Was gespeichert werden muss. */
  snapshot() {
    const { x, y, dir } = this.p;     // bei laufendem Schritt: das Zielfeld
    return { map: this.map.id, x, y, dir, ...(this.map.layout ? { layout: this.map.layout } : {}) };
  }

  render(ctx, W, H, T) {
    const p = this.p;
    const frei = !!this.abenteuer;                                     // Abenteuer: freie Position statt Feld + Schritt
    const rx = frei ? p.fx : p.moving ? p.fromX + (p.x - p.fromX) * p.progress : p.x;
    const ry = frei ? p.fy : p.moving ? p.fromY + (p.y - p.fromY) * p.progress : p.y;

    // Kamera folgt dem Spieler, bleibt aber innerhalb der Karte
    const mapW = this.w * T;
    const mapH = this.h * T;
    let camX = (rx + 0.5) * T - W / 2;
    let camY = (ry + 0.5) * T - H / 2;
    if (frei) {                                                        // Abenteuer: Kamera zieht weich nach und schaut etwas in Laufrichtung
      const v = this.abenteuer?._v ?? { x: 0, y: 0 };
      const zx = camX + v.x * T * 1.1, zy = camY + v.y * T * 0.8;
      const dtK = Math.min(0.1, Math.max(0, this.time - (this._kamT ?? this.time)));
      this._kamT = this.time;
      const k = this._kamS;
      if (!k || k.map !== this.map.id || Math.hypot(k.x - zx, k.y - zy) > W) this._kamS = { x: zx, y: zy, map: this.map.id };
      else { const f = 1 - Math.exp(-dtK * 7); k.x += (zx - k.x) * f; k.y += (zy - k.y) * f; }
      camX = this._kamS.x; camY = this._kamS.y;
    }
    camX = mapW <= W ? -(W - mapW) / 2 : Math.min(Math.max(camX, 0), mapW - W);
    const ueberMauer = this.map.mauer ? T * 1.5 : 0;                  // Stadtmauer: oben etwas Platz für Turmdächer und Torhaus
    camY = mapH <= H ? -(H - mapH) / 2 : Math.min(Math.max(camY, -ueberMauer), mapH - H);
    if (this.film?.aktiv || this._filmKam) {                          // Zwischenszene: Kamera schwenkt weich zum Ziel und zurück
      const unten = this.film?.aktiv ? T * 2.4 : 0;                    // Szene etwas höher im Bild: unten liegt das Textfeld
      const ziel = this.film?.aktiv && this.film.kamera ? { x: this.film.kamera.x * T - W / 2, y: this.film.kamera.y * T - H / 2 + unten } : { x: camX, y: camY + unten };
      const k = this._filmKam ?? { x: camX, y: camY };
      const dtK = Math.min(0.1, Math.max(0, this.time - (this._filmKamT ?? this.time)));
      this._filmKamT = this.time;
      const f = 1 - Math.exp(-dtK * 3.2);
      k.x += (ziel.x - k.x) * f; k.y += (ziel.y - k.y) * f;
      this._filmKam = !this.film?.aktiv && Math.hypot(ziel.x - k.x, ziel.y - k.y) < 1 ? null : k;
      if (this._filmKam) { camX = k.x; camY = k.y; }                  // darf über den Rand: draußen geht die Landschaft weiter
    }
    const [wx, wy] = this.abenteuer?.wackel(T) ?? [0, 0];              // Boss-Treffer: Bild wackelt
    camX = Math.round(camX) + wx;
    camY = Math.round(camY) + wy;
    this.kamera = { camX, camY, T };                                   // für Anzeigen über der Welt (z. B. Bauvorschau im Dorf)
    const zoom = this.abenteuer?.zoom ?? 0;                            // Meister-Angriff und große Einschläge: kurzer Zoom-Ruck
    if (zoom > 0.002) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + zoom, 1 + zoom); ctx.translate(-W / 2, -H / 2); }

    ctx.fillStyle = '#0b0b14';
    ctx.fillRect(0, 0, W, H);

    // Draußen geht die Landschaft über den Kartenrand weiter (kein schwarzer Rand bei kleinen Karten)
    const weiter = isOutdoor(this.map) && !this.map.cave;
    const zeichen = weiter ? (x, y) => this.zeichenAussen(x, y) : (x, y) => this.charAt(x, y);
    const x0 = weiter ? Math.floor(camX / T) : Math.max(0, Math.floor(camX / T));
    const x1 = weiter ? Math.floor((camX + W) / T) : Math.min(this.w - 1, Math.floor((camX + W) / T));
    const y0 = weiter ? Math.floor(camY / T) : Math.max(0, Math.floor(camY / T));
    const y1 = weiter ? Math.floor((camY + H) / T) : Math.min(this.h - 1, Math.floor((camY + H) / T));
    const fxFeld = { ...this.fx, kronenSpaeter: true };
    const fxKrone = { ...this.fx, nurKrone: true };
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const info = TILE_INFO[zeichen(tx, ty)];
        const nb = (dx, dy) => TILE_INFO[zeichen(tx + dx, ty + dy)]?.name ?? null;   // Nachbarfeld (für Kanten)
        drawTile(ctx, info?.name, tx * T - camX, ty * T - camY, T, tx, ty, this.time, fxFeld, nb);
      }
    }

    for (const [key, plate] of Object.entries(this.map.plates ?? {})) {      // Bodenschalter
      const [px, py] = key.split(',').map(Number);
      if (px >= x0 && px <= x1 && py >= y0 && py <= y1) drawPlate(ctx, px * T - camX, py * T - camY, T, this.check({ flag: plate.flag }), this.time);
    }

    for (const [key, h] of Object.entries(this.map.hidden ?? {})) {            // Glitzern: ein verstecktes Fundstück in der Nähe
      if (this.taken?.[h.id]) continue;
      const [hx, hy] = key.split(',').map(Number);
      const d = Math.hypot(hx - rx, hy - ry);
      if (d > 3.5) continue;
      const a = (1 - d / 3.5) * (0.5 + 0.5 * Math.sin(this.time * 4 + hx * 3 + hy));
      const cx = (hx + 0.5) * T - camX;
      const cy = (hy + 0.5) * T - camY;
      const r = T * 0.22 * (0.6 + a);
      ctx.fillStyle = `rgba(255,248,190,${0.35 + a * 0.6})`;
      ctx.fillRect(cx - r, cy - 1, r * 2, 2);                                   // vierzackiger Stern
      ctx.fillRect(cx - 1, cy - r, 2, r * 2);
      ctx.fillRect(cx - r * 0.45, cy - r * 0.45, 1.5, 1.5);
    }

    // Figuren (hinter dem Spieler, wenn sie weiter oben stehen)
    const people = (this.film?.aktiv && this.film.ohneLeute ? [] : this.visibleNpcs()).map((n) => {
      const nx = n.moving ? n.fromX + (n.x - n.fromX) * n.wp : n.x;
      const ny = n.moving ? n.fromY + (n.y - n.fromY) * n.wp : n.y;
      const bx = Math.round(nx * T - camX), by = Math.round(ny * T - camY);
      if (n.bild) return { y: ny, draw: () => n.bild(ctx, bx, by, T, n, this.time) };   // eigenes Bild (Zwerg, Bauer mit Korb, Tiere mit Bewegung)
      if (n.tier) return { y: ny, draw: () => zeichneTier(ctx, bx, by, T, n.tier, n.dir, Math.floor(this.time * 6), !!n.moving) };   // Tiere im Heimatdorf
      const look = this.fx.mittelalter ? lookImAbenteuer(n, this.fx.volk) : n.look;   // Abenteuer: Leute aus einem alten Dorf (src/world/leute.js)
      if (n.taetigkeit) return { y: ny, draw: () => zeichneTaetigkeit(ctx, bx, by, T, n, this.time, (_, x, y, d, schritt, laeuft) => drawPerson(ctx, Math.round(x), Math.round(y), T, d, look, schritt, laeuft, null, figurSeed(n))) };   // bei der Arbeit (src/world/taetigkeit.js)
      return { y: ny, draw: () => drawPerson(ctx, bx, by, T, n.dir, look, Math.floor(this.time * 6), !!n.moving, null, figurSeed(n)) };
    });
    const hop = p.jump ? Math.sin(Math.PI * p.progress) * T * 0.55 : 0;          // Hüpfer über den Felsvorsprung
    if (hop) { ctx.fillStyle = 'rgba(10,20,10,0.3)'; ctx.fillRect(Math.round(rx * T - camX + T * 0.2), Math.round(ry * T - camY + T * 0.78), Math.round(T * 0.6), Math.round(T * 0.18)); }
    for (let ty = y0; ty <= (weiter ? y1 + 1 : Math.min(this.h - 1, y1 + 1)); ty++) {   // Baumkronen: ragen nach oben, verdecken Figuren dahinter
      for (let tx = x0; tx <= x1; tx++) {
        const name = TILE_INFO[zeichen(tx, ty)]?.name;
        if (!MIT_KRONE.has(name)) continue;
        const nb = (dx, dy) => TILE_INFO[zeichen(tx + dx, ty + dy)]?.name ?? null;
        people.push({ y: ty, draw: () => drawTile(ctx, name, tx * T - camX, ty * T - camY, T, tx, ty, this.time, fxKrone, nb) });
      }
    }
    if (this.tierleben.length && this.env) people.push(...tierBilder(ctx, this.tierleben, { time: this.time, T, camX, camY, W, H, phase: this.env.phase, weather: this.env.weather, spieler: [rx + 0.5, ry + 0.5], schnee: this.map.climate === 'kalt' }));
    if (this.abenteuer) people.push(...this.abenteuer.figuren(this, ctx, camX, camY, T));
    if (this.film?.figuren.size || this.p.emote) people.push(...this.film.bilder(ctx, camX, camY, T, this.time));   // Figuren der Zwischenszene (src/world/film.js)
    if (this.zusatz) people.push(...this.zusatz(ctx, camX, camY, T));   // weitere Figuren (z. B. der Freund, der gerade mitspielt)
    if (p.sitz) people.push({ y: p.sitz.y + 0.05, draw: () => drawSitzend(ctx, Math.round(p.sitz.x * T - camX), Math.round((p.sitz.y - (p.sitz.auf ? 0.3 : 0)) * T - camY), T, p.sitz.dir, 'player') });   // sitzt (Heimatdorf)
    else if (!this.abenteuer || this.abenteuer.sichtbar()) people.push({ y: ry, draw: () => drawPlayer(ctx, Math.round(rx * T - camX), Math.round(ry * T - camY - hop), T, this.abenteuer && p.dir8?.includes(p.dir) ? p.dir8 : p.dir, p.stepCount, p.moving, this.fx.outfit?.()) });   // Abenteuer: 8 Blickrichtungen
    const oben = this.abenteuer?.ueberDemLicht?.() ? people.filter((o) => o.y >= 998) : [];   // Meister-Moment: Abdunkeln und Zauber erst über Tageszeit, Wetter und Stimmung (zeichneOben)
    (oben.length ? people.filter((o) => o.y < 998) : people).sort((a, b) => a.y - b.y).forEach((o) => o.draw());
    this._oben = oben.length ? { liste: oben.sort((a, b) => a.y - b.y), zoom, W, H } : null;

    if (this.env && isOutdoor(this.map)) {
      if (!this.fx.duester) {                                          // im düsteren Wald: Motten und Krähen statt Schmetterlinge und Vögel (stimmung.js)
        drawCritters(ctx, this.critters, { time: this.time, T, camX, camY, W, H, phase: this.env.phase, weather: this.env.weather });   // Schmetterlinge, Glühwürmchen
        drawBirds(ctx, { time: this.time, T, W, H, phase: this.env.phase, weather: this.env.weather });
      }
      drawAtmosphere(ctx, W, H, T, this.time, this.env);   // Tageszeit und Wetter
    }

    // Höhle: dunkel, nur um die Figur ist es hell
    if (this.map.cave) {
      const cx = (rx + 0.5) * T - camX;
      const cy = (ry + 0.5) * T - camY;
      const licht = this.fx.laterne ? 2.2 : 1;                       // mit der Laterne reicht das Licht weiter
      const g = ctx.createRadialGradient(cx, cy, T * 1.5 * licht, cx, cy, T * 6 * licht);
      g.addColorStop(0, 'rgba(6,4,16,0)');
      g.addColorStop(1, 'rgba(6,4,16,0.82)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (zoom > 0.002) ctx.restore();
  }

  /** Meister-Moment: was render() zurückgehalten hat, über Tageszeit, Wetter und Stimmung malen (game.js nach zeichneStimmung). */
  zeichneOben(ctx) {
    const o = this._oben;
    this._oben = null;
    if (!o) return;
    if (o.zoom > 0.002) { ctx.save(); ctx.translate(o.W / 2, o.H / 2); ctx.scale(1 + o.zoom, 1 + o.zoom); ctx.translate(-o.W / 2, -o.H / 2); }
    for (const x of o.liste) x.draw();
    if (o.zoom > 0.002) ctx.restore();
  }
}
