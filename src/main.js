// Einstiegspunkt: verbindet die Elemente aus index.html mit dem Spiel.

import { Input } from './core/input.js';
import { Game } from './core/game.js';
import { registerOffline } from './core/offline.js';

const $ = (id) => document.getElementById(id);

const input = new Input({
  dpad: $('dpad'),
  btnA: $('btn-a'),
  btnB: $('btn-b'),
  btnY: $('btn-y'),
  btnStart: $('btn-start'),
});

const game = new Game($('game'), $('screen'), input);
game.start();

// Nur zum Testen am Laptop: in der Browser-Konsole erreichbar als window.__game
if (location.hostname === 'localhost' || location.hostname.endsWith('.localhost')) window.__game = game;   // nur beim Testen am PC
registerOffline();

// iOS Safari ignoriert user-scalable=no: Zwei Daumen auf Steuerkreuz und A/B sollen die Seite nicht zoomen.
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
