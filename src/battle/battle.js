// Der Kampf-Bildschirm: rundenbasiert, mit Kampf / Fangen / Flucht.
//
// So funktioniert der Ablauf: Jede Aktion ist ein "Drehbuch" (Generator-Funktion mit function*).
// Jedes "yield" ist ein Schritt: eine Textzeile, die man mit A weiterklickt. Wenn ein Schritt
// angezeigt wird, läuft sein "apply" (z. B. Schaden abziehen). Weil das Drehbuch Schritt für
// Schritt abläuft, passt es sich von selbst an (z. B. wenn ein Monster mittendrin besiegt wird).

import { drawMonster } from '../monsters/sprite.js';
import { wrap } from '../ui/dialog.js';
import { TYPES } from '../../data/types/types.js';
import {
  nameOf, typeOf, maxHp, statsOf, movesOf, isAlive, gainXp, xpProgress,
} from '../monsters/monster.js';
import { calcDamage, xpReward, catchChance, fleeSucceeds, pickEnemyMove } from './battle-logic.js';

const CHARS_PER_SECOND = 45;
const MENU = ['Kampf', 'Fangen', 'Flucht'];

export class Battle {
  /**
   * @param {object} o
   * @param {object[]} o.party   dein Team (wird direkt verändert: KP, Erfahrung)
   * @param {{stone:number}} o.items  deine Gegenstände (Fangsteine)
   * @param {object} o.enemy     das wilde Monster
   * @param {(m:object)=>'party'|'box'} o.addCaught  nimmt ein gefangenes Monster auf
   * @param {(result:string)=>void} o.onEnd  'win' | 'lose' | 'caught' | 'flee'
   */
  constructor({ party, items, enemy, addCaught, onEnd }) {
    this.party = party;
    this.items = items;
    this.enemy = enemy;
    this.addCaught = addCaught;
    this.onEnd = onEnd;

    this.active = party.find(isAlive);
    this.barP = this.active.hp;      // angezeigte KP (laufen den echten Werten hinterher)
    this.barE = enemy.hp;
    this.enemyHidden = false;
    this.result = null;
    this.fainted = false;
    this.time = 0;

    this.phase = 'text';             // 'text' | 'menu' | 'moves'
    this.menuIndex = 0;
    this.moveIndex = 0;
    this.text = '';
    this.shown = 0;
    this.script = this.intro();
    this._nextStep();
  }

  // ---------------- Drehbücher ----------------

  *intro() {
    yield { text: `Ein wildes ${nameOf(this.enemy)} erscheint!` };
    yield { text: `Los, ${nameOf(this.active)}!` };
  }

  *turn(playerMove) {
    this.fainted = false;
    const enemyMove = pickEnemyMove(this.enemy);
    const pSpd = statsOf(this.active).spd;
    const eSpd = statsOf(this.enemy).spd;
    const playerFirst = pSpd > eSpd || (pSpd === eSpd && Math.random() < 0.5);
    const order = playerFirst
      ? [['player', playerMove], ['enemy', enemyMove]]
      : [['enemy', enemyMove], ['player', playerMove]];
    for (const [side, move] of order) {
      yield* this.attack(side, move);
      if (this.fainted || this.result) return;   // nach einem K.o. endet die Runde
    }
  }

  *attack(side, move) {
    const atk = side === 'player' ? this.active : this.enemy;
    const def = side === 'player' ? this.enemy : this.active;
    if (!isAlive(atk)) return;

    const who = side === 'enemy' ? `Das wilde ${nameOf(atk)}` : nameOf(atk);
    const r = calcDamage(atk, def, move);
    yield {
      text: `${who} setzt ${move.name} ein!`,
      apply: () => { def.hp = Math.max(0, def.hp - r.damage); },
    };
    if (r.crit) yield { text: 'Volltreffer!' };
    if (r.factor > 1) yield { text: 'Das war sehr effektiv!' };
    else if (r.factor < 1) yield { text: 'Das war nicht sehr effektiv ...' };

    if (def.hp > 0) return;
    yield* (side === 'player' ? this.enemyFainted() : this.playerFainted());
  }

  *enemyFainted() {
    this.fainted = true;
    const p = this.active;
    const xp = xpReward(this.enemy);
    let gained;
    yield { text: `Das wilde ${nameOf(this.enemy)} wurde besiegt!` };
    yield { text: `${nameOf(p)} erhält ${xp} Erfahrung!`, apply: () => { gained = gainXp(p, xp); } };
    if (gained.levelsGained) yield { text: `${nameOf(p)} erreicht Level ${p.level}!` };
    this.result = 'win';
  }

  *playerFainted() {
    this.fainted = true;
    yield { text: `${nameOf(this.active)} wurde besiegt!` };
    const next = this.party.find(isAlive);
    if (!next) {
      yield { text: 'Du hast keine einsatzfähigen Monster mehr!' };
      this.result = 'lose';
      return;
    }
    yield {
      text: `Los, ${nameOf(next)}!`,
      apply: () => { this.active = next; this.barP = next.hp; },
    };
  }

  *catching() {
    const e = this.enemy;
    const success = Math.random() < catchChance(e);
    yield { text: 'Du wirfst einen Fangstein!', apply: () => { this.items.stone--; } };
    yield { text: 'Wackel ... wackel ...' };
    if (success) {
      let where;
      yield {
        text: `Gefangen! ${nameOf(e)} ist jetzt dein Freund!`,
        apply: () => { this.enemyHidden = true; where = this.addCaught(e); },
      };
      if (where === 'box') yield { text: 'Dein Team ist voll. Das Monster kommt in die Box.' };
      this.result = 'caught';
      return;
    }
    yield { text: 'Mist! Es hat sich befreit!' };
    yield* this.attack('enemy', pickEnemyMove(e));
  }

  *fleeing() {
    if (fleeSucceeds(this.active, this.enemy)) {
      yield { text: 'Du bist geflohen!' };
      this.result = 'flee';
      return;
    }
    yield { text: 'Du kommst nicht weg!' };
    yield* this.attack('enemy', pickEnemyMove(this.enemy));
  }

  *message(text) {
    yield { text };
  }

  // ---------------- Ablauf ----------------

  _run(script) {
    this.script = script;
    this._nextStep();
  }

  _nextStep() {
    if (!this.script) return;       // Kampf ist schon zu Ende
    for (;;) {
      const { value, done } = this.script.next();
      if (done) {
        this.script = null;
        if (this.result) this.onEnd(this.result);
        else this.phase = 'menu';
        return;
      }
      value.apply?.();
      if (value.text) {
        this.text = value.text;
        this.shown = 0;
        this.phase = 'text';
        return;
      }
    }
  }

  update(dt, input) {
    this.time += dt;
    this.barP = approach(this.barP, this.active.hp, maxHp(this.active) * 1.2 * dt);
    this.barE = approach(this.barE, this.enemy.hp, maxHp(this.enemy) * 1.2 * dt);

    if (this.phase === 'text') {
      this.shown = Math.min(this.text.length, this.shown + dt * CHARS_PER_SECOND);
      const advance = input.consume('a') | input.consume('b');
      if (advance) {
        if (this.shown < this.text.length) this.shown = this.text.length;
        else this._nextStep();
      }
      return;
    }

    const d = input.consumeDirPress();
    if (this.phase === 'menu') {
      if (d === 'left' || d === 'up') this.menuIndex = (this.menuIndex + MENU.length - 1) % MENU.length;
      if (d === 'right' || d === 'down') this.menuIndex = (this.menuIndex + 1) % MENU.length;
      if (input.consume('a')) this._chooseMenu();
    } else if (this.phase === 'moves') {
      const n = movesOf(this.active).length;
      let i = this.moveIndex;
      if (d === 'left' && i % 2 === 1) i--;
      if (d === 'right' && i % 2 === 0 && i + 1 < n) i++;
      if (d === 'up' && i >= 2) i -= 2;
      if (d === 'down' && i + 2 < n) i += 2;
      this.moveIndex = i;
      if (input.consume('b')) this.phase = 'menu';
      else if (input.consume('a')) this._run(this.turn(movesOf(this.active)[this.moveIndex]));
    }
  }

  _chooseMenu() {
    if (this.menuIndex === 0) {
      this.phase = 'moves';
      this.moveIndex = 0;
    } else if (this.menuIndex === 1) {
      if (this.items.stone > 0) this._run(this.catching());
      else this._run(this.message('Du hast keine Fangsteine mehr!'));
    } else {
      this._run(this.fleeing());
    }
  }

  // ---------------- Zeichnen ----------------

  render(ctx, W, H, T) {
    const panelH = Math.round(T * 3.6);
    const areaH = H - panelH;
    const cx = W / 2;

    // Himmel, Boden, Plattformen
    ctx.fillStyle = '#a8dcf0';
    ctx.fillRect(0, 0, W, areaH);
    ctx.fillStyle = '#8fd16a';
    ctx.fillRect(0, areaH * 0.45, W, H - areaH * 0.45);
    ctx.fillStyle = '#7cbf58';
    ctx.fillRect(0, areaH * 0.72, W, H - areaH * 0.72);
    const ellipse = (x, y, rx, ry, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    const ex = cx + T * 2.6;
    const ey = areaH * 0.42;
    const px = cx - T * 2.6;
    const py = areaH * 0.78;
    ellipse(ex, ey, T * 2.4, T * 0.6, '#6aa84a');
    ellipse(px, py, T * 3, T * 0.75, '#6aa84a');

    // Monster
    const es = Math.min(T * 3.8, areaH * 0.42);    // im Querformat ist weniger Höhe da -> kleiner
    const ps = Math.min(T * 4.4, areaH * 0.5);
    if (!this.enemyHidden && (this.enemy.hp > 0 || this.barE > 0.5)) {
      drawMonster(ctx, this.enemy.species, ex - es / 2, ey - es * 0.85, es, { t: this.time });
    }
    if (this.active.hp > 0 || this.barP > 0.5) {
      drawMonster(ctx, this.active.species, px - ps / 2, py - ps * 0.85, ps, { back: true, t: this.time + 1 });
    }

    // Info-Kästen
    const boxW = T * 5.2;
    const left = Math.max(T * 0.4, cx - T * 5.4);
    const right = Math.min(W - T * 0.4, cx + T * 5.4);
    infoBox(ctx, T, left, T * 0.4, boxW, T * 1.7, this.enemy, this.barE, false);
    infoBox(ctx, T, right - boxW, areaH - T * 2.6, boxW, T * 2.3, this.active, this.barP, true);

    this._renderPanel(ctx, W, H, T, panelH);
  }

  _renderPanel(ctx, W, H, T, panelH) {
    const side = W > H ? Math.round(T * 3.6) : Math.round(T * 0.3);   // Querformat: Platz für die Knöpfe
    const x = side;
    const y = H - panelH + Math.round(T * 0.1);
    const w = W - side * 2;
    const h = panelH - Math.round(T * 0.3);
    const pad = Math.round(T * 0.4);
    const font = Math.round(T * 0.5);

    ctx.fillStyle = '#f8f4e8';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2b2b4a';
    ctx.lineWidth = Math.max(2, Math.round(T * 0.12));
    ctx.strokeRect(x, y, w, h);
    ctx.textBaseline = 'top';
    ctx.font = `bold ${font}px "Courier New", monospace`;
    ctx.fillStyle = '#1b1b2e';

    if (this.phase === 'text') {
      const lines = wrap(ctx, this.text, w - pad * 2);
      let left = Math.floor(this.shown);
      lines.forEach((line, i) => {
        if (left <= 0) return;
        ctx.fillText(line.slice(0, left), x + pad, y + pad + i * font * 1.4);
        left -= line.length + 1;
      });
      if (this.shown >= this.text.length && Math.floor(this.time * 2) % 2 === 0) {
        ctx.fillStyle = '#d94a4a';
        const s = Math.round(T * 0.25);
        ctx.beginPath();
        ctx.moveTo(x + w - pad - s, y + h - pad - s);
        ctx.lineTo(x + w - pad, y + h - pad - s);
        ctx.lineTo(x + w - pad - s / 2, y + h - pad);
        ctx.fill();
      }
    } else if (this.phase === 'menu') {
      ctx.fillText(`Was soll ${nameOf(this.active)} tun?`, x + pad, y + pad);
      const cell = (w - pad * 2) / MENU.length;
      MENU.forEach((label, i) => {
        const text = i === 1 ? `Fangen ×${this.items.stone}` : label;
        const lx = x + pad + cell * i;
        const ly = y + pad + font * 1.9;
        if (i === this.menuIndex) {
          ctx.fillStyle = '#d94a4a';
          ctx.fillText('▶', lx, ly);
        }
        ctx.fillStyle = '#1b1b2e';
        ctx.fillText(text, lx + font * 1.1, ly);
      });
    } else if (this.phase === 'moves') {
      const moves = movesOf(this.active);
      const cell = (w - pad * 2) / 2;
      moves.forEach((mv, i) => {
        const lx = x + pad + cell * (i % 2);
        const ly = y + pad + Math.floor(i / 2) * font * 2.0;
        if (i === this.moveIndex) {
          ctx.fillStyle = '#d94a4a';
          ctx.fillText('▶', lx, ly);
        }
        ctx.fillStyle = '#1b1b2e';
        ctx.fillText(mv.name, lx + font * 1.1, ly);
        ctx.font = `bold ${Math.round(font * 0.7)}px "Courier New", monospace`;
        ctx.fillStyle = TYPES[mv.type].color;
        ctx.fillText(TYPES[mv.type].name, lx + font * 1.1, ly + font * 1.05);
        ctx.font = `bold ${font}px "Courier New", monospace`;
      });
    }
  }
}

// ---------------- Hilfsfunktionen ----------------

function approach(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  return Math.max(target, value - step);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#44445a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, frac))), h);
}

function infoBox(ctx, T, x, y, w, h, mon, shownHp, own) {
  const pad = T * 0.3;
  const font = Math.round(T * 0.45);
  ctx.fillStyle = '#f8f4e8';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2b2b4a';
  ctx.lineWidth = Math.max(2, Math.round(T * 0.1));
  ctx.strokeRect(x, y, w, h);

  ctx.textBaseline = 'top';
  ctx.font = `bold ${font}px "Courier New", monospace`;
  ctx.fillStyle = '#1b1b2e';
  ctx.fillText(nameOf(mon), x + pad, y + pad * 0.8);
  ctx.textAlign = 'right';
  ctx.fillText(`Lv${mon.level}`, x + w - pad, y + pad * 0.8);
  ctx.textAlign = 'left';

  const max = maxHp(mon);
  const frac = shownHp / max;
  const barY = y + pad * 0.8 + font * 1.3;
  const kpW = font * 1.6;
  ctx.font = `bold ${Math.round(font * 0.75)}px "Courier New", monospace`;
  ctx.fillText('KP', x + pad, barY - 1);
  bar(ctx, x + pad + kpW, barY, w - pad * 2 - kpW, Math.round(T * 0.22), frac,
    frac > 0.5 ? '#3fbf4f' : frac > 0.2 ? '#e8c030' : '#d94a4a');

  if (own) {
    ctx.fillStyle = '#1b1b2e';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.ceil(shownHp)} / ${max}`, x + w - pad, barY + T * 0.35);
    ctx.textAlign = 'left';
    ctx.fillText('EP', x + pad, y + h - pad - T * 0.2);
    bar(ctx, x + pad + kpW, y + h - pad - T * 0.17, w - pad * 2 - kpW, Math.round(T * 0.16), xpProgress(mon), '#4a90e2');
  } else {
    ctx.fillStyle = TYPES[typeOf(mon)].color;
    ctx.fillText(TYPES[typeOf(mon)].name, x + pad, barY + T * 0.35);
  }
}
