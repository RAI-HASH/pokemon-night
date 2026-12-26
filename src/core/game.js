// Das Herzstück: Spielschleife, Zeichenfläche, Auto-Speichern.
//
// Auto-Speichern passiert:
//  - sobald die App in den Hintergrund geht oder geschlossen wird (visibilitychange / pagehide)
//  - zusätzlich alle 5 Sekunden, falls etwas dazwischenkommt (z. B. Akku leer, App wird vom System beendet)
// Beim nächsten Start wird der gespeicherte Stand geladen: gleicher Ort, gleiche Blickrichtung.

import { loadGame, saveGame, requestPersistentStorage } from './save.js';
import { World } from '../world/world.js';
import { Dialog } from '../ui/dialog.js';
import { PauseMenu } from '../ui/pause.js';
import startdorf from '../../data/maps/startdorf.js';

const MAPS = { [startdorf.id]: startdorf };
const AUTOSAVE_SECONDS = 5;
const TILES_ACROSS_PORTRAIT = 11;   // so viele Felder sieht man im Hochformat nebeneinander
const TILES_HIGH_LANDSCAPE = 9;     // und so viele übereinander im Querformat

export class Game {
  constructor(canvas, screenEl, input) {
    this.canvas = canvas;
    this.screenEl = screenEl;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.playtime = 0;
    this.sinceSave = 0;
    this.T = 32;            // Feldgröße in Bildschirm-Pixeln
    this.lastFrame = 0;
  }

  start() {
    const saved = loadGame();
    const map = MAPS[saved?.player?.map] ?? startdorf;
    let player = saved?.player ?? map.spawn;

    this.world = new World(map, player);
    // Falls der gespeicherte Platz ungültig ist (z. B. nach einer Kartenänderung): zurück zum Start
    if (this.world.isBlocked(player.x, player.y)) this.world = new World(map, map.spawn);

    this.playtime = saved?.playtime ?? 0;
    this.dialog = new Dialog();
    this.pause = new PauseMenu({
      onSave: () => this.save(),
      getPlaytime: () => this.playtime,
    });

    this._bindLifecycle();
    new ResizeObserver(() => this._resize()).observe(this.screenEl);
    this._resize();
    requestPersistentStorage();

    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this._frame(t));
  }

  /** Spielstand speichern. */
  save() {
    this.sinceSave = 0;
    return saveGame({ player: this.world.snapshot(), playtime: Math.floor(this.playtime) });
  }

  _bindLifecycle() {
    // App in den Hintergrund / Tab gewechselt / Handy gesperrt -> sofort speichern
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.save();
        this.input.releaseAll();
      } else {
        this.lastFrame = performance.now();   // keine riesige Zeitlücke
      }
    });
    // App geschlossen
    window.addEventListener('pagehide', () => this.save());
  }

  _resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssW = this.screenEl.clientWidth;
    const cssH = this.screenEl.clientHeight;
    if (!cssW || !cssH) return;

    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.imageSmoothingEnabled = false;

    // Feldgröße als ganze Zahl -> gestochen scharfe Pixel
    const portrait = cssH >= cssW;
    const cssTile = portrait ? cssW / TILES_ACROSS_PORTRAIT : cssH / TILES_HIGH_LANDSCAPE;
    this.T = Math.max(16, Math.round(cssTile * dpr));
  }

  _frame(now) {
    const dt = Math.min((now - this.lastFrame) / 1000, 0.1);
    this.lastFrame = now;
    if (!document.hidden) this._update(dt);
    this._render();
    this.input.endFrame();
    requestAnimationFrame((t) => this._frame(t));
  }

  _update(dt) {
    this.playtime += dt;
    this.sinceSave += dt;
    if (this.sinceSave >= AUTOSAVE_SECONDS) this.save();

    if (this.pause.active) {
      this.pause.update(this.input);
    } else if (this.dialog.active) {
      this.dialog.update(dt, this.input);
    } else if (this.input.consume('start')) {
      this.pause.open();
    } else {
      this.world.update(dt, this.input, this.dialog);
    }
  }

  _render() {
    const { ctx, canvas, T } = this;
    this.world.render(ctx, canvas.width, canvas.height, T);
    this.dialog.render(ctx, canvas.width, canvas.height, T);
    this.pause.render(ctx, canvas.width, canvas.height, T);
  }
}
