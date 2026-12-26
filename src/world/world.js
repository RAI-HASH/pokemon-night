// Die Spielwelt: Karte, Spieler, Bewegung, Kamera.
//
// Der Spieler läuft Feld für Feld (wie bei Pokémon). Während eines Schritts gleitet er
// weich von einem Feld zum nächsten ("progress" geht von 0 bis 1).

import { TILE_INFO } from '../../data/maps/tiles.js';
import { drawTile, drawPlayer } from './draw.js';

const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WALK_SPEED = 4;     // Felder pro Sekunde
const RUN_SPEED = 8;      // mit B gehalten
const TURN_DELAY = 0.1;   // kurz drehen, bevor man losläuft (Antippen = nur drehen)

export class World {
  constructor(map, player) {
    this.map = map;
    this.rows = map.rows;
    this.w = map.rows[0].length;
    this.h = map.rows.length;
    this.time = 0;
    this.onInteract = () => {};   // wird vom Spiel gesetzt: A vor einem Feld mit Eintrag in map.interact
    this.onStep = null;           // wird vom Spiel gesetzt: nach jedem Schritt; true = Schrittfolge stoppen
    this.p = {
      x: player.x, y: player.y, dir: player.dir,
      fromX: player.x, fromY: player.y,
      moving: false, progress: 0, stepCount: 0, turnTimer: 0,
    };
  }

  tileAt(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return TILE_INFO[this.rows[y][x]] ?? null;
  }

  isBlocked(x, y) {
    const t = this.tileAt(x, y);
    return !t || t.solid;
  }

  update(dt, input) {
    const p = this.p;
    this.time += dt;
    if (p.turnTimer > 0) p.turnTimer -= dt;

    // A = mit dem Feld vor dir interagieren
    if (!p.moving && input.consume('a')) {
      const [dx, dy] = VEC[p.dir];
      const entry = this.map.interact?.[`${p.x + dx},${p.y + dy}`];
      if (entry) {
        this.onInteract(entry);
        return;
      }
    }

    // B gehalten = rennen
    let budget = dt * (input.isDown('b') ? RUN_SPEED : WALK_SPEED);
    while (budget > 0) {
      if (!p.moving && !this._tryStartStep(input)) break;
      const need = 1 - p.progress;
      if (budget >= need) {
        budget -= need;
        if (this._finishStep()) break;      // z. B. wildes Monster aufgetaucht
      } else {
        p.progress += budget;
        budget = 0;
      }
    }
  }

  _tryStartStep(input) {
    const p = this.p;
    const d = input.dir;
    if (!d) return false;
    if (d !== p.dir) {            // erst zur Richtung drehen
      p.dir = d;
      p.turnTimer = TURN_DELAY;
      return false;
    }
    if (p.turnTimer > 0) return false;
    const [dx, dy] = VEC[d];
    if (this.isBlocked(p.x + dx, p.y + dy)) return false;   // vor eine Wand laufen = nur drehen
    p.fromX = p.x;
    p.fromY = p.y;
    p.x += dx;
    p.y += dy;
    p.moving = true;
    p.progress = 0;
    return true;
  }

  _finishStep() {
    const p = this.p;
    p.moving = false;
    p.progress = 0;
    p.fromX = p.x;
    p.fromY = p.y;
    p.stepCount++;
    return this.onStep?.(p.x, p.y) ?? false;
  }

  /** Setzt die Figur sofort auf ein Feld (z. B. zurück zum Start nach einer Niederlage). */
  teleport({ x, y, dir }) {
    Object.assign(this.p, { x, y, dir, fromX: x, fromY: y, moving: false, progress: 0, turnTimer: 0 });
  }

  /** Was gespeichert werden muss. */
  snapshot() {
    const { x, y, dir } = this.p;     // bei laufendem Schritt: das Zielfeld
    return { map: this.map.id, x, y, dir };
  }

  render(ctx, W, H, T) {
    const p = this.p;
    const rx = p.moving ? p.fromX + (p.x - p.fromX) * p.progress : p.x;
    const ry = p.moving ? p.fromY + (p.y - p.fromY) * p.progress : p.y;

    // Kamera folgt dem Spieler, bleibt aber innerhalb der Karte
    const mapW = this.w * T;
    const mapH = this.h * T;
    let camX = (rx + 0.5) * T - W / 2;
    let camY = (ry + 0.5) * T - H / 2;
    camX = mapW <= W ? -(W - mapW) / 2 : Math.min(Math.max(camX, 0), mapW - W);
    camY = mapH <= H ? -(H - mapH) / 2 : Math.min(Math.max(camY, 0), mapH - H);
    camX = Math.round(camX);
    camY = Math.round(camY);

    ctx.fillStyle = '#0b0b14';
    ctx.fillRect(0, 0, W, H);

    const x0 = Math.max(0, Math.floor(camX / T));
    const x1 = Math.min(this.w - 1, Math.floor((camX + W) / T));
    const y0 = Math.max(0, Math.floor(camY / T));
    const y1 = Math.min(this.h - 1, Math.floor((camY + H) / T));
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const info = TILE_INFO[this.rows[ty][tx]];
        drawTile(ctx, info?.name, tx * T - camX, ty * T - camY, T, tx, ty, this.time);
      }
    }

    drawPlayer(ctx, Math.round(rx * T - camX), Math.round(ry * T - camY), T, p.dir, p.stepCount, p.moving);
  }
}
