// Das Herzstück: Spielschleife, Zeichenfläche, Auto-Speichern, Begegnungen und Kämpfe.
//
// Auto-Speichern passiert:
//  - sobald die App in den Hintergrund geht oder geschlossen wird (visibilitychange / pagehide)
//  - zusätzlich alle 5 Sekunden, falls etwas dazwischenkommt (z. B. Akku leer, App wird vom System beendet)
// Beim nächsten Start wird der gespeicherte Stand geladen: gleicher Ort, gleiches Team.

import { loadGame, saveGame, requestPersistentStorage } from './save.js';
import { World } from '../world/world.js';
import { Dialog } from '../ui/dialog.js';
import { PauseMenu } from '../ui/pause.js';
import { Battle } from '../battle/battle.js';
import { pickEncounter } from '../battle/battle-logic.js';
import { createMonster, nameOf, typeOf, isAlive, healAll, ensurePP } from '../monsters/monster.js';
import { TYPES } from '../../data/types/types.js';
import startdorf from '../../data/maps/startdorf.js';

const MAPS = { [startdorf.id]: startdorf };
const AUTOSAVE_SECONDS = 5;
const TILES_ACROSS_PORTRAIT = 11;   // so viele Felder sieht man im Hochformat nebeneinander
const TILES_HIGH_LANDSCAPE = 9;     // und so viele übereinander im Querformat
const ENCOUNTER_CHANCE = 0.12;      // Wahrscheinlichkeit pro Schritt im hohen Gras
const SAFE_STEPS_AFTER_BATTLE = 4;  // nach einem Kampf ein paar Schritte Ruhe
const MAX_PARTY = 6;
const START_GIFT = { fangstein: 5, heiltrank: 2 };   // Geschenk zum Start-Monster
const START_MONEY = 300;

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
    this.battle = null;
    this.safeSteps = 0;
  }

  start() {
    const saved = loadGame();
    const map = MAPS[saved?.player?.map] ?? startdorf;
    const player = saved?.player ?? map.spawn;

    // Team, Box, Gegenstände und Story-Merker (ältere Spielstände ohne diese Felder starten leer)
    this.party = saved?.party ?? [];
    this.box = saved?.box ?? [];
    this.items = saved?.items ?? {};
    if ('stone' in this.items) {                       // alter Spielstand: "stone" heißt jetzt "fangstein"
      this.items.fangstein = (this.items.fangstein ?? 0) + this.items.stone;
      delete this.items.stone;
    }
    this.money = saved?.money ?? 0;
    this.flags = saved?.flags ?? {};
    [...this.party, ...this.box].forEach(ensurePP);    // alte Monster bekommen ihre PP nachgetragen

    this.world = new World(map, player);
    // Falls der gespeicherte Platz ungültig ist (z. B. nach einer Kartenänderung): zurück zum Start
    if (this.world.isBlocked(player.x, player.y)) this.world = new World(map, map.spawn);
    this.world.onInteract = (entry) => this._interact(entry);
    this.world.onStep = (x, y) => this._onStep(x, y);

    this.playtime = saved?.playtime ?? 0;
    this.dialog = new Dialog();
    this.pause = new PauseMenu({
      onSave: () => this.save(),
      getPlaytime: () => this.playtime,
      getParty: () => this.party,
      getItems: () => this.items,
      getMoney: () => this.money,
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
    return saveGame({
      player: this.world.snapshot(),
      playtime: Math.floor(this.playtime),
      party: this.party,
      box: this.box,
      items: this.items,
      money: this.money,
      flags: this.flags,
    });
  }

  // ---------------- Spielereignisse ----------------

  /** A vor einem Feld mit Eintrag in map.interact: Text oder Aktion. */
  _interact(entry) {
    if (typeof entry === 'string' || Array.isArray(entry)) {
      this.dialog.open(entry);
      return;
    }
    if (entry.give) this._giveStarter(entry.give);
    if (entry.heal) {
      healAll(this.party);
      this.dialog.open(entry.text);
      this.save();
    }
  }

  _giveStarter(species) {
    if (this.flags.starter) {
      this.dialog.open('Du hast schon dein Monster. Pass gut auf es auf!');
      return;
    }
    const m = createMonster(species, 5);
    this.party.push(m);
    this.flags.starter = species;
    for (const [id, n] of Object.entries(START_GIFT)) this.items[id] = (this.items[id] ?? 0) + n;
    this.money += START_MONEY;
    this.dialog.open([
      `Du nimmst ${nameOf(m)} mit! Es ist ein ${TYPES[typeOf(m)].name}-Monster.`,
      `Du bekommst außerdem 5 Fangsteine, 2 Heiltränke und ${START_MONEY} Münzen.`,
      'Im hohen Gras warten wilde Monster. Viel Glück!',
    ]);
    this.save();
  }

  /** Nach jedem Schritt. true = ein Kampf beginnt, die Figur bleibt stehen. */
  _onStep(x, y) {
    if (this.safeSteps > 0) this.safeSteps--;
    const tile = this.world.tileAt(x, y);
    const table = this.world.map.encounters;
    if (!tile?.encounter || !table || this.safeSteps > 0) return false;
    if (!this.party.some(isAlive) || Math.random() >= ENCOUNTER_CHANCE) return false;

    const { species, level } = pickEncounter(table);
    this.startBattle(createMonster(species, level));
    return true;
  }

  startBattle(enemy) {
    this.battle = new Battle({
      party: this.party,
      items: this.items,
      enemy,
      addCaught: (m) => this._addCaught(m),
      addMoney: (n) => { this.money += n; },
      onEnd: (result) => this._endBattle(result),
    });
  }

  _addCaught(monster) {
    if (this.party.length < MAX_PARTY) {
      this.party.push(monster);
      return 'party';
    }
    this.box.push(monster);
    return 'box';
  }

  _endBattle(result) {
    this.battle = null;
    this.safeSteps = SAFE_STEPS_AFTER_BATTLE;
    if (result === 'lose') {
      healAll(this.party);
      this.world.teleport(this.world.map.spawn);
      this.dialog.open(['Du wurdest ohnmächtig ...', 'Deine Monster wurden im Dorf gesund gepflegt.']);
    }
    this.save();
  }

  // ---------------- Technik ----------------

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

    if (this.battle) {
      this.battle.update(dt, this.input);
    } else if (this.pause.active) {
      this.pause.update(this.input);
    } else if (this.dialog.active) {
      this.dialog.update(dt, this.input);
    } else if (this.input.consume('start')) {
      this.pause.open();
    } else {
      this.world.update(dt, this.input);
    }
  }

  _render() {
    const { ctx, canvas, T } = this;
    if (this.battle) {
      this.battle.render(ctx, canvas.width, canvas.height, T);
      return;
    }
    this.world.render(ctx, canvas.width, canvas.height, T);
    this.dialog.render(ctx, canvas.width, canvas.height, T);
    this.pause.render(ctx, canvas.width, canvas.height, T);
  }
}
