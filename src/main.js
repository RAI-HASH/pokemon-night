// Einstiegspunkt: verbindet die Elemente aus index.html mit dem Spiel.

import { Input } from './core/input.js';
import { Game } from './core/game.js';

const $ = (id) => document.getElementById(id);

const input = new Input({
  dpad: $('dpad'),
  btnA: $('btn-a'),
  btnB: $('btn-b'),
  btnStart: $('btn-start'),
});

const game = new Game($('game'), $('screen'), input);
game.start();
