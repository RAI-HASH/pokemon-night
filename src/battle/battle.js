// Der Kampf-Bildschirm: rundenbasiert mit Kampf / Beutel / Team / Flucht.
//
// So funktioniert der Ablauf: Jede Aktion ist ein "Drehbuch" (Generator-Funktion mit function*).
// Jedes "yield" ist ein Schritt: eine Textzeile, die man mit A weiterklickt. Wenn ein Schritt
// angezeigt wird, läuft sein "apply" (z. B. Schaden abziehen). Weil das Drehbuch Schritt für
// Schritt abläuft, passt es sich von selbst an (z. B. wenn ein Monster mittendrin besiegt wird).
// Ein Schritt { choose: 'party' } hält das Drehbuch an, bis du ein Monster gewählt hast.
// Ein Schritt { choose: 'forget' } fragt, welche Attacke für eine neue vergessen wird.

import { drawMonster } from '../monsters/sprite.js';
import { wrap } from '../ui/dialog.js';
import { drawFrame, drawListBox } from '../ui/list-box.js';
import { drawPartyList } from '../ui/party-list.js';
import { TYPES } from '../../data/types/types.js';
import { ITEMS } from '../../data/items/items.js';
import { STRUGGLE, MOVES } from '../../data/moves/moves.js';
import {
  nameOf, typeOf, maxHp, statsOf, movesOf, isAlive, gainXp, xpProgress, ensurePP, hasPP, healBy, lookOf, newMovesBetween, MAX_MOVES,
} from '../monsters/monster.js';
import {
  calcDamage, xpReward, moneyReward, catchChance, fleeSucceeds, pickEnemyMove,
} from './battle-logic.js';

const CHARS_PER_SECOND = 45;
const MENU = ['Kampf', 'Beutel', 'Team', 'Flucht'];     // 2 x 2 Felder

export class Battle {
  /**
   * @param {object} o
   * @param {object[]} o.party   dein Team (wird direkt verändert: KP, PP, Erfahrung)
   * @param {Object<string,number>} o.items  deine Gegenstände { id: Anzahl }
   * @param {object} o.enemy     das wilde Monster (bei Trainern: das erste Monster des Trainers)
   * @param {{name:string, queue:object[], reward:number}} [o.trainer]  Trainer-Kampf: weitere Monster
   *        (queue), Belohnung. Trainer-Monster kann man nicht fangen, und man kann nicht fliehen.
   * @param {(m:object)=>'party'|'box'} o.addCaught  nimmt ein gefangenes Monster auf
   * @param {(n:number)=>void} o.addMoney  gibt dir Münzen
   * @param {(result:string)=>void} o.onEnd  'win' | 'lose' | 'caught' | 'flee'
   */
  constructor({ party, items, enemy, trainer = null, addCaught, addMoney, onEnd }) {
    this.party = party;
    this.items = items;
    this.enemy = enemy;
    this.trainer = trainer;
    this.addCaught = addCaught;
    this.addMoney = addMoney;
    this.onEnd = onEnd;
    party.forEach(ensurePP);

    this.active = party.find(isAlive);
    this.barP = this.active.hp;      // angezeigte KP (laufen den echten Werten hinterher)
    this.barE = enemy.hp;
    this.enemyHidden = false;
    this.result = null;
    this.fainted = false;
    this.time = 0;

    this.phase = 'text';             // 'text' | 'menu' | 'moves' | 'bag' | 'party' | 'forget'
    this.menuIndex = 0;
    this.moveIndex = 0;
    this.bagIndex = 0;
    this.partyIndex = 0;
    this.forgetIndex = 0;
    this.learning = null;            // Attacke, die gerade gelernt werden soll
    this.forced = false;             // Wechsel erzwungen (Monster besiegt): kein Abbrechen
    this.hint = '';
    this.hintTime = 0;
    this.text = '';
    this.shown = 0;
    this.script = this.intro();
    this._nextStep();
  }

  // ---------------- Drehbücher ----------------

  *intro() {
    if (this.trainer) {
      yield { text: `${this.trainer.name} möchte kämpfen!` };
      yield { text: `${this.trainer.name} schickt ${nameOf(this.enemy)} los!` };
    } else {
      yield { text: `Ein wildes ${nameOf(this.enemy)} erscheint!` };
    }
    yield { text: `Los, ${nameOf(this.active)}!` };
  }

  /** Du greifst an. choice = { move, index } (index -1 = Notwehr, kostet keine PP). */
  *turn(choice) {
    this.fainted = false;
    const enemyMove = pickEnemyMove(this.enemy);
    const pSpd = statsOf(this.active).spd;
    const eSpd = statsOf(this.enemy).spd;
    const playerFirst = pSpd > eSpd || (pSpd === eSpd && Math.random() < 0.5);
    const order = playerFirst
      ? [['player', choice], ['enemy', { move: enemyMove, index: -1 }]]
      : [['enemy', { move: enemyMove, index: -1 }], ['player', choice]];
    for (const [side, c] of order) {
      yield* this.attack(side, c.move, c.index);
      if (this.fainted || this.result) return;   // nach einem K.o. endet die Runde
    }
  }

  *attack(side, move, index = -1) {
    const atk = side === 'player' ? this.active : this.enemy;
    const def = side === 'player' ? this.enemy : this.active;
    if (!isAlive(atk)) return;

    const who = side === 'enemy' ? (this.trainer ? `Gegnerisches ${nameOf(atk)}` : `Das wilde ${nameOf(atk)}`) : nameOf(atk);
    const r = calcDamage(atk, def, move);
    const hit = (move.acc ?? 100) >= 100 || Math.random() * 100 < move.acc;
    yield {
      text: `${who} setzt ${move.name} ein!`,
      apply: () => {
        if (side === 'player' && index >= 0) atk.pp[index]--;
        if (hit) def.hp = Math.max(0, def.hp - r.damage);
      },
    };
    if (!hit) {
      yield { text: 'Die Attacke geht daneben!' };
      return;
    }
    if (r.crit) yield { text: 'Volltreffer!' };
    if (r.factor > 1) yield { text: 'Das war sehr effektiv!' };
    else if (r.factor < 1) yield { text: 'Das war nicht sehr effektiv ...' };

    if (def.hp > 0) return;
    yield* (side === 'player' ? this.enemyFainted() : this.playerFainted());
  }

  /** Nach einer Aktion ohne Angriff (Wechsel, Gegenstand) ist der Gegner dran. */
  *enemyTurn() {
    this.fainted = false;
    yield* this.attack('enemy', pickEnemyMove(this.enemy));
  }

  *enemyFainted() {
    this.fainted = true;
    const p = this.active;
    const xp = Math.round(xpReward(this.enemy) * (this.trainer ? 1.5 : 1));
    let gained;
    const levelBefore = p.level;
    yield { text: `${this.trainer ? 'Gegnerisches' : 'Das wilde'} ${nameOf(this.enemy)} wurde besiegt!` };
    yield { text: `${nameOf(p)} erhält ${xp} Erfahrung!`, apply: () => { gained = gainXp(p, xp); } };
    if (gained.levelsGained) {
      yield { text: `${nameOf(p)} erreicht Level ${p.level}!` };
      for (const id of newMovesBetween(p, levelBefore, p.level)) yield* this.learnMove(p, id);
    }

    if (this.trainer?.queue.length) {                    // der Trainer hat noch mehr Monster
      const next = this.trainer.queue.shift();
      yield {
        text: `${this.trainer.name} schickt ${nameOf(next)} los!`,
        apply: () => { this.enemy = next; this.barE = next.hp; },
      };
      return;
    }
    if (this.trainer) {
      yield { text: `Du hast ${this.trainer.name} besiegt!` };
      yield { text: `Du erhältst ${this.trainer.reward} Münzen!`, apply: () => this.addMoney(this.trainer.reward) };
    } else {
      const coins = moneyReward(this.enemy);
      yield { text: `Du findest ${coins} Münzen!`, apply: () => this.addMoney(coins) };
    }
    this.result = 'win';
  }

  /** Eine neue Attacke lernen. Sind schon 4 da, wählt man, welche vergessen wird (oder keine). */
  *learnMove(p, id) {
    const mv = MOVES[id];
    if (p.moves.length < MAX_MOVES) {
      yield { text: `${nameOf(p)} lernt ${mv.name}!`, apply: () => { p.moves.push(id); p.pp.push(mv.pp); } };
      return;
    }
    yield { text: `${nameOf(p)} möchte ${mv.name} lernen, kann aber nur ${MAX_MOVES} Attacken behalten.` };
    const slot = yield { choose: 'forget', moveId: id };
    if (slot < 0) {
      yield { text: `${nameOf(p)} hat ${mv.name} nicht gelernt.` };
      return;
    }
    const old = MOVES[p.moves[slot]];
    yield {
      text: `${nameOf(p)} vergisst ${old.name} und lernt ${mv.name}!`,
      apply: () => { p.moves[slot] = id; p.pp[slot] = mv.pp; },
    };
  }

  *playerFainted() {
    this.fainted = true;
    yield { text: `${nameOf(this.active)} wurde besiegt!` };
    if (!this.party.some(isAlive)) {
      yield { text: 'Du hast keine einsatzfähigen Monster mehr!' };
      this.result = 'lose';
      return;
    }
    const next = yield { choose: 'party' };           // hier wartet das Drehbuch auf deine Wahl
    yield {
      text: `Los, ${nameOf(next)}!`,
      apply: () => { this.active = next; this.barP = next.hp; },
    };
  }

  *switching(target) {
    yield { text: `Zurück, ${nameOf(this.active)}!` };
    yield {
      text: `Los, ${nameOf(target)}!`,
      apply: () => { this.active = target; this.barP = target.hp; },
    };
    yield* this.enemyTurn();
  }

  *useItem(id) {
    const item = ITEMS[id];
    if (item.kind === 'ball') {
      if (this.trainer) {                                // kostet keinen Zug
        yield { text: 'Das Monster eines Trainers kann man nicht fangen!' };
        return;
      }
      yield* this.catching(id);
      return;
    }
    const m = this.active;
    if (m.hp >= maxHp(m)) {                            // kostet keinen Zug
      yield { text: `${nameOf(m)} hat schon volle KP.` };
      return;
    }
    let healed = 0;
    yield {
      text: `Du setzt ${item.name} bei ${nameOf(m)} ein!`,
      apply: () => { this.items[id]--; healed = healBy(m, item.heal); },
    };
    yield { text: `${nameOf(m)} erhält ${healed} KP zurück.` };
    yield* this.enemyTurn();
  }

  *catching(ballId) {
    const e = this.enemy;
    const success = Math.random() < catchChance(e, ITEMS[ballId].catchBonus);
    yield { text: `Du wirfst einen ${ITEMS[ballId].name}!`, apply: () => { this.items[ballId]--; } };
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
    yield* this.enemyTurn();
  }

  *fleeing() {
    if (this.trainer) {                                  // kostet keinen Zug
      yield { text: 'Du kannst nicht vor einem Trainer fliehen!' };
      return;
    }
    if (fleeSucceeds(this.active, this.enemy)) {
      yield { text: 'Du bist geflohen!' };
      this.result = 'flee';
      return;
    }
    yield { text: 'Du kommst nicht weg!' };
    yield* this.enemyTurn();
  }

  *message(text) {
    yield { text };
  }

  // ---------------- Ablauf ----------------

  _run(script) {
    this.script = script;
    this._nextStep();
  }

  /** Nächster Schritt. "arg" ist die Antwort auf einen { choose }-Schritt. */
  _nextStep(arg) {
    if (!this.script) return;       // Kampf ist schon zu Ende
    for (;;) {
      const { value, done } = this.script.next(arg);
      arg = undefined;
      if (done) {
        this.script = null;
        if (this.result) this.onEnd(this.result);
        else this.phase = 'menu';
        return;
      }
      if (value.choose === 'forget') {
        this.phase = 'forget';
        this.learning = value.moveId;
        this.forgetIndex = 0;
        return;
      }
      if (value.choose === 'party') {
        this.phase = 'party';
        this.forced = true;
        this.partyIndex = Math.max(0, this.party.findIndex(isAlive));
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

  _showHint(text) {
    this.hint = text;
    this.hintTime = 1.4;
  }

  bagList() {
    return Object.keys(ITEMS).filter((id) => (this.items[id] ?? 0) > 0);
  }

  update(dt, input) {
    this.time += dt;
    this.hintTime = Math.max(0, this.hintTime - dt);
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
    if (this.phase === 'menu') this._updateMenu(d, input);
    else if (this.phase === 'moves') this._updateMoves(d, input);
    else if (this.phase === 'bag') this._updateBag(d, input);
    else if (this.phase === 'party') this._updateParty(d, input);
    else if (this.phase === 'forget') this._updateForget(d, input);
  }

  _updateForget(d, input) {
    const n = MAX_MOVES + 1;                              // 4 Attacken + "Nicht lernen"
    if (d === 'up') this.forgetIndex = (this.forgetIndex + n - 1) % n;
    if (d === 'down') this.forgetIndex = (this.forgetIndex + 1) % n;
    if (input.consume('b')) this._nextStep(-1);
    else if (input.consume('a')) this._nextStep(this.forgetIndex >= MAX_MOVES ? -1 : this.forgetIndex);
  }

  _updateMenu(d, input) {
    let i = this.menuIndex;
    if (d === 'left' && i % 2 === 1) i--;
    if (d === 'right' && i % 2 === 0) i++;
    if (d === 'up' && i >= 2) i -= 2;
    if (d === 'down' && i < 2) i += 2;
    this.menuIndex = i;
    if (!input.consume('a')) return;

    if (i === 0) {                                     // Kampf
      if (!hasPP(this.active)) {
        this._run(this.turn({ move: STRUGGLE, index: -1 }));   // alle PP leer: Notwehr
      } else {
        this.phase = 'moves';
        this.moveIndex = Math.max(0, this.active.pp.findIndex((p) => p > 0));
      }
    } else if (i === 1) {                              // Beutel
      if (this.bagList().length === 0) this._showHint('Dein Beutel ist leer.');
      else {
        this.phase = 'bag';
        this.bagIndex = 0;
      }
    } else if (i === 2) {                              // Team
      this.phase = 'party';
      this.forced = false;
      this.partyIndex = Math.max(0, this.party.indexOf(this.active));
    } else {
      this._run(this.fleeing());
    }
  }

  _updateMoves(d, input) {
    const n = movesOf(this.active).length;
    let i = this.moveIndex;
    if (d === 'left' && i % 2 === 1) i--;
    if (d === 'right' && i % 2 === 0 && i + 1 < n) i++;
    if (d === 'up' && i >= 2) i -= 2;
    if (d === 'down' && i + 2 < n) i += 2;
    this.moveIndex = i;
    if (input.consume('b')) {
      this.phase = 'menu';
    } else if (input.consume('a')) {
      if (this.active.pp[i] <= 0) this._showHint('Keine PP mehr!');
      else this._run(this.turn({ move: movesOf(this.active)[i], index: i }));
    }
  }

  _updateBag(d, input) {
    const list = this.bagList();
    if (list.length === 0) { this.phase = 'menu'; return; }
    if (d === 'up') this.bagIndex = (this.bagIndex + list.length - 1) % list.length;
    if (d === 'down') this.bagIndex = (this.bagIndex + 1) % list.length;
    if (input.consume('b')) this.phase = 'menu';
    else if (input.consume('a')) this._run(this.useItem(list[this.bagIndex]));
  }

  _updateParty(d, input) {
    const n = this.party.length;
    if (d === 'up') this.partyIndex = (this.partyIndex + n - 1) % n;
    if (d === 'down') this.partyIndex = (this.partyIndex + 1) % n;
    if (!this.forced && input.consume('b')) {
      this.phase = 'menu';
      return;
    }
    if (!input.consume('a')) return;

    const target = this.party[this.partyIndex];
    if (!isAlive(target)) this._showHint(`${nameOf(target)} ist besiegt!`);
    else if (target === this.active) this._showHint(`${nameOf(target)} kämpft schon!`);
    else if (this.forced) {
      this.forced = false;
      this._nextStep(target);                          // Drehbuch geht mit deiner Wahl weiter
    } else {
      this._run(this.switching(target));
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
      drawMonster(ctx, lookOf(this.enemy), ex - es / 2, ey - es * 0.85, es, { t: this.time });
    }
    if (this.active.hp > 0 || this.barP > 0.5) {
      drawMonster(ctx, lookOf(this.active), px - ps / 2, py - ps * 0.85, ps, { back: true, t: this.time + 1 });
    }

    // Info-Kästen
    const boxW = T * 5.2;
    const left = Math.max(T * 0.4, cx - T * 5.4);
    const right = Math.min(W - T * 0.4, cx + T * 5.4);
    infoBox(ctx, T, left, T * 0.4, boxW, T * 1.7, this.enemy, this.barE, false);
    infoBox(ctx, T, right - boxW, areaH - T * 2.6, boxW, T * 2.3, this.active, this.barP, true);

    this._renderPanel(ctx, W, H, T, panelH);

    if (this.phase === 'bag') this._renderBag(ctx, W, H, T);
    if (this.phase === 'forget') this._renderForget(ctx, W, H, T);
    if (this.phase === 'party') {
      drawPartyList(ctx, W, H, T, {
        party: this.party,
        index: this.partyIndex,
        title: this.forced ? 'WELCHES MONSTER KÄMPFT WEITER?' : 'TEAM',
        footer: this.hintTime > 0 ? this.hint : this.forced ? 'A = wählen' : 'A = wechseln   B = zurück',
        time: this.time,
      });
    }
  }

  _renderForget(ctx, W, H, T) {
    const nw = MOVES[this.learning];
    const rows = movesOf(this.active).map((mv, i) => ({
      label: mv.name,
      right: `${TYPES[mv.type].name} ${mv.power}`,
    }));
    rows.push({ label: 'Nicht lernen' });
    drawListBox(ctx, W, H, T, {
      title: `NEU: ${nw.name}`,
      rows,
      index: this.forgetIndex,
      footer: `${TYPES[nw.type].name}, Stärke ${nw.power}.  A = ersetzen`,
    });
  }

  _renderBag(ctx, W, H, T) {
    const list = this.bagList();
    const id = list[Math.min(this.bagIndex, list.length - 1)];
    drawListBox(ctx, W, H, T, {
      title: 'BEUTEL',
      rows: list.map((k) => ({ label: ITEMS[k].name, right: `×${this.items[k]}` })),
      index: this.bagIndex,
      footer: this.hintTime > 0 ? this.hint : `${ITEMS[id].desc}  (B = zurück)`,
    });
  }

  _renderPanel(ctx, W, H, T, panelH) {
    const side = W > H ? Math.round(Math.min(T * 3.6, W * 0.17)) : Math.round(T * 0.3);   // Querformat: Platz für die Knöpfe
    const x = side;
    const y = H - panelH + Math.round(T * 0.1);
    const w = W - side * 2;
    const h = panelH - Math.round(T * 0.3);
    const pad = Math.round(T * 0.4);
    const font = Math.round(T * 0.5);

    drawFrame(ctx, x, y, w, h, T);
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
    } else if (this.phase === 'moves') {
      this._renderMoves(ctx, x, y, w, pad, font);
    } else if (this.phase === 'forget') {
      const lines = wrap(ctx, `Welche Attacke soll ${nameOf(this.active)} vergessen?`, w - pad * 2);
      lines.forEach((line, i) => ctx.fillText(line, x + pad, y + pad + i * font * 1.4));
    } else {
      // Menü: links die Frage, rechts die vier Felder
      const textW = w * 0.4;
      const lines = wrap(ctx, `Was soll ${nameOf(this.active)} tun?`, textW - pad);
      lines.forEach((line, i) => ctx.fillText(line, x + pad, y + pad + i * font * 1.4));
      const gx = x + textW;
      const cell = (w - textW - pad) / 2;
      MENU.forEach((label, i) => {
        const lx = gx + cell * (i % 2);
        const ly = y + pad + Math.floor(i / 2) * font * 1.9;
        if (this.phase === 'menu' && i === this.menuIndex) {
          ctx.fillStyle = '#d94a4a';
          ctx.fillText('▶', lx, ly);
        }
        ctx.fillStyle = '#1b1b2e';
        ctx.fillText(label, lx + font * 1.1, ly);
      });
      if (this.hintTime > 0 && this.phase === 'menu') {
        ctx.font = `bold ${Math.round(font * 0.75)}px "Courier New", monospace`;
        ctx.fillStyle = '#d94a4a';
        ctx.fillText(this.hint, x + pad, y + h - pad - font * 0.8);
      }
    }
  }

  _renderMoves(ctx, x, y, w, pad, font) {
    const moves = movesOf(this.active);
    const cell = (w - pad * 2) / 2;
    moves.forEach((mv, i) => {
      const lx = x + pad + cell * (i % 2);
      const ly = y + pad * 0.8 + Math.floor(i / 2) * font * 2.0;
      const empty = this.active.pp[i] <= 0;
      if (i === this.moveIndex) {
        ctx.fillStyle = '#d94a4a';
        ctx.fillText('▶', lx, ly);
      }
      ctx.fillStyle = empty ? '#9a9aae' : '#1b1b2e';
      ctx.fillText(mv.name, lx + font * 1.1, ly);
      ctx.font = `bold ${Math.round(font * 0.7)}px "Courier New", monospace`;
      ctx.fillStyle = TYPES[mv.type].color;
      ctx.fillText(TYPES[mv.type].name, lx + font * 1.1, ly + font * 1.05);
      ctx.fillStyle = empty ? '#d94a4a' : '#55556e';
      ctx.fillText(`PP ${this.active.pp[i]}/${mv.pp}`, lx + font * 1.1 + font * 3.6, ly + font * 1.05);
      ctx.font = `bold ${font}px "Courier New", monospace`;
    });
    if (this.hintTime > 0) {
      ctx.font = `bold ${Math.round(font * 0.75)}px "Courier New", monospace`;
      ctx.fillStyle = '#d94a4a';
      ctx.textAlign = 'right';
      ctx.fillText(this.hint, x + w - pad, y + pad * 0.8);
      ctx.textAlign = 'left';
      ctx.font = `bold ${font}px "Courier New", monospace`;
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
  drawFrame(ctx, x, y, w, h, T * 0.85);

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
