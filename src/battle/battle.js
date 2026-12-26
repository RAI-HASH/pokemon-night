// Der Kampf-Bildschirm: rundenbasiert mit Kampf / Beutel / Team / Flucht.
//
// So funktioniert der Ablauf: Jede Aktion ist ein "Drehbuch" (Generator-Funktion mit function*).
// Jedes "yield" ist ein Schritt: eine Textzeile, die man mit A weiterklickt. Wenn ein Schritt
// angezeigt wird, läuft sein "apply" (z. B. Schaden abziehen). Weil das Drehbuch Schritt für
// Schritt abläuft, passt es sich von selbst an (z. B. wenn ein Monster mittendrin besiegt wird).
// Ein Schritt { choose: 'party' } hält das Drehbuch an, bis du ein Monster gewählt hast.
// Ein Schritt { choose: 'forget' } fragt, welche Attacke für eine neue vergessen wird.

import { renderBattle, createFx, updateFx } from './battle-view.js';
import { wrap } from '../ui/dialog.js';
import { drawListBox } from '../ui/list-box.js';
import { drawPartyList } from '../ui/party-list.js';
import { TYPES } from '../../data/types/types.js';
import { ITEMS } from '../../data/items/items.js';
import { STRUGGLE, MOVES } from '../../data/moves/moves.js';
import { evolutionFor } from '../monsters/evolution.js';
import {
  nameOf, speciesOf, typeOf, maxHp, statsOf, movesOf, isAlive, gainXp, xpProgress, ensurePP, hasPP, healBy, lookOf, newMovesBetween, MAX_MOVES, MAX_LEVEL,
} from '../monsters/monster.js';
import {
  calcDamage, xpReward, moneyReward, catchChance, fleeSucceeds, pickEnemyMove, statusBlock, contactStatus,
  effSpeed, rollStatus, applyStatus, clearStatus, statusDamage, actCheck,
} from './battle-logic.js';
import { STATUS } from '../../data/moves/status.js';
import { WEATHER_TEXT } from '../systems/zeit/zeit.js';
import { abilityOf } from '../monsters/ability.js';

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
  constructor({ party, items, enemy, trainer = null, scene = 'wiese', addCaught, addMoney, onEnd, onSeen = () => {}, onEvolve = null, weather = 'klar', safari = false, rng = () => Math.random() }) {
    this.safari = safari;            // Safari-Zone: nicht kämpfen, sondern mit Stein, Köder und Werfen fangen
    this.safariMod = 1.6;            // Fang-Faktor (Köder senkt ihn, Wurf hebt ihn)
    this.safariRisk = 0;             // Fluchtneigung (Köder beruhigt, Wurf macht nervös)
    this.weather = weather;          // Wetter im Freien: 'klar' | 'regen' | 'nebel' | 'schnee' (verstärkt/schwächt Attacken-Typen)
    this.onEvolve = onEvolve;        // (mon, to, weiter) => Entwicklungs-Szene mitten im Kampf; ohne sie folgt die Entwicklung erst nach dem Kampf
    this.learner = null;             // Monster, das gerade eine Attacke vergessen soll (aktiv oder von der Bank)
    this.onSeen = onSeen;            // Monsterdex: jedes Monster, das du siehst, wird eingetragen
    this.rng = rng;                  // Zufall (in Tests fest einstellbar)
    this.party = party;
    this.scene = scene;              // Hintergrund: 'wiese' | 'abend' | 'wald' | 'hoehle' | 'arena'
    this.fx = createFx();            // Animations-Zustand (Auftritt, Treffer, Fangstein)
    this.items = items;
    this.enemy = enemy;
    this.trainer = trainer;
    this.addCaught = addCaught;
    this.addMoney = addMoney;
    this.onEnd = onEnd;
    party.forEach(ensurePP);

    this.onSeen(enemy);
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
    if (WEATHER_TEXT[this.weather]) yield { text: WEATHER_TEXT[this.weather] };
    if (!this.safari) yield { text: `Los, ${nameOf(this.active)}!` };
  }

  /** Du greifst an. choice = { move, index } (index -1 = Notwehr, kostet keine PP). */
  *turn(choice) {
    this.fainted = false;
    const enemyMove = pickEnemyMove(this.enemy, this.rng, this.active);
    const pSpd = effSpeed(this.active);
    const eSpd = effSpeed(this.enemy);
    const playerFirst = pSpd > eSpd || (pSpd === eSpd && this.rng() < 0.5);
    const order = playerFirst
      ? [['player', choice], ['enemy', { move: enemyMove, index: -1 }]]
      : [['enemy', { move: enemyMove, index: -1 }], ['player', choice]];
    for (const [side, c] of order) {
      yield* this.attack(side, c.move, c.index);
      if (this.fainted || this.result) return;   // nach einem K.o. endet die Runde
    }
    yield* this.residual();
  }

  /** Rundenende: Gift und Verbrennung tun weh. */
  *residual() {
    for (const side of ['player', 'enemy']) {
      const m = side === 'player' ? this.active : this.enemy;
      if (this.weather === 'regen' && abilityOf(m).id === 'regenfreund' && isAlive(m) && m.hp < maxHp(m)) {
        yield { text: `${this.whoName(side)} genießt den Regen.`, apply: () => healBy(m, Math.max(1, Math.floor(maxHp(m) / 16))) };
      }
      const dmg = isAlive(m) ? statusDamage(m) : 0;
      if (!dmg) continue;
      yield {
        text: `${this.whoName(side)} ${STATUS[m.status].tick}`,
        apply: () => { m.hp = Math.max(0, m.hp - dmg); },
      };
      if (m.hp > 0) continue;
      yield* (side === 'player' ? this.playerFainted() : this.enemyFainted());
      return;
    }
  }

  whoName(side) {
    if (side === 'player') return nameOf(this.active);
    return this.trainer ? `Gegnerisches ${nameOf(this.enemy)}` : `Das wilde ${nameOf(this.enemy)}`;
  }

  *attack(side, move, index = -1) {
    const atk = side === 'player' ? this.active : this.enemy;
    const def = side === 'player' ? this.enemy : this.active;
    if (!isAlive(atk)) return;

    const who = this.whoName(side);
    const other = side === 'player' ? 'enemy' : 'player';

    const act = actCheck(atk, this.rng);                  // Schlaf und Lähmung
    if (act === 'sleeps') { yield { text: `${who} schläft tief und fest.` }; return; }
    if (act === 'wakes') yield { text: `${who} ist aufgewacht!` };
    if (act === 'paralyzed') { yield { text: `${who} ist gelähmt und kann sich nicht bewegen!` }; return; }

    if (move.effect) { yield* this.statusMove(side, move, index); return; }

    const r = calcDamage(atk, def, move, this.rng, this.weather);
    const dodge = abilityOf(def).id === 'schattenhaut' && this.rng() < 0.1;       // Schattenhaut: manchmal ausgewichen
    const hit = !dodge && ((move.acc ?? 100) >= 100 || this.rng() * 100 < move.acc);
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

    if (def.hp > 0) {
      const back = contactStatus(atk, def, move, this.rng);   // Flammenhaut, Giftdorn, Statik
      if (back) {
        yield { text: `${abilityOf(def).name} von ${this.whoName(other)} wirkt!` };
        yield { text: `${who} ${STATUS[back].hit}`, apply: () => applyStatus(atk, back, this.rng) };
      }
      const kind = rollStatus(move, def, this.rng);        // Gift, Brand, Lähmung oder Schlaf?
      if (kind) yield { text: `${this.whoName(other)} ${STATUS[kind].hit}`, apply: () => applyStatus(def, kind, this.rng) };
      return;
    }
    yield* (side === 'player' ? this.enemyFainted() : this.playerFainted());
  }

  /** Status-Attacke: kein Schaden, sondern Zustand beim Gegner oder KP für sich selbst. */
  *statusMove(side, move, index) {
    const atk = side === 'player' ? this.active : this.enemy;
    const def = side === 'player' ? this.enemy : this.active;
    const who = this.whoName(side);
    const other = side === 'player' ? 'enemy' : 'player';
    const hit = (move.acc ?? 100) >= 100 || this.rng() * 100 < move.acc;
    yield {
      text: `${who} setzt ${move.name} ein!`,
      apply: () => { if (side === 'player' && index >= 0) atk.pp[index]--; },
    };
    if (move.effect.heal) {
      const room = maxHp(atk) - atk.hp;
      if (room <= 0) { yield { text: `${who} hat schon alle KP.` }; return; }
      yield { text: `${who} erholt sich!`, apply: () => healBy(atk, Math.ceil(maxHp(atk) * move.effect.heal)) };
      return;
    }
    const kind = move.effect.status;
    const block = statusBlock(move, def);
    if (block === 'schon') { yield { text: `${this.whoName(other)} hat schon einen Zustand. Es passiert nichts.` }; return; }
    if (block === 'immun') { yield { text: `${this.whoName(other)} ist dagegen geschützt.` }; return; }
    if (!hit) { yield { text: 'Die Attacke geht daneben!' }; return; }
    yield { text: `${this.whoName(other)} ${STATUS[kind].hit}`, apply: () => { applyStatus(def, kind, this.rng); if (kind === 'schlaf') def.sleep += 1; } };   // gezielter Schlaf hält länger (2-4 Runden)
  }

  /** Nach einer Aktion ohne Angriff (Wechsel, Gegenstand) ist der Gegner dran. */
  *enemyTurn() {
    this.fainted = false;
    yield* this.attack('enemy', pickEnemyMove(this.enemy, this.rng, this.active));
    if (this.fainted || this.result) return;
    yield* this.residual();
  }

  *enemyFainted() {
    this.fainted = true;
    const p = this.active;
    const xp = Math.round(xpReward(this.enemy) * (this.trainer ? 1.5 : 1));
    let gained;
    let vorher;
    const levelBefore = p.level;
    yield { text: `${this.trainer ? 'Gegnerisches' : 'Das wilde'} ${nameOf(this.enemy)} wurde besiegt!`, apply: () => clearStatus(this.enemy) };
    yield { text: `${nameOf(p)} erhält ${xp} Erfahrung!`, apply: () => { vorher = statsOf(p); gained = gainXp(p, xp); } };
    if (gained.levelsGained) {
      yield { text: `${nameOf(p)} erreicht Level ${p.level}!`, statsUp: { vorher, nachher: statsOf(p) } };
      for (const id of newMovesBetween(p, levelBefore, p.level)) yield* this.learnMove(p, id);
      yield* this.maybeEvolve(p);
    }
    // Der Rest des Teams (nur lebende Monster) bekommt die halbe Erfahrung. Attacken lernen und Entwickeln geht auch von der Bank aus.
    const half = Math.max(1, Math.floor(xp / 2));
    for (const q of this.party) {
      if (q === p || !isAlive(q) || q.level >= MAX_LEVEL) continue;
      const before = q.level;
      let g;
      let vq;
      yield { text: `${nameOf(q)} erhält ${half} Erfahrung!`, apply: () => { vq = statsOf(q); g = gainXp(q, half); } };
      if (!g.levelsGained) continue;
      yield { text: `${nameOf(q)} erreicht Level ${q.level}!`, statsUp: { vorher: vq, nachher: statsOf(q) } };
      for (const id of newMovesBetween(q, before, q.level)) yield* this.learnMove(q, id);
      yield* this.maybeEvolve(q);
    }

    if (this.trainer?.queue.length) {                    // der Trainer hat noch mehr Monster
      const next = this.trainer.queue.shift();
      yield {
        text: `${this.trainer.name} schickt ${nameOf(next)} los!`,
        apply: () => { this.enemy = next; this.barE = next.hp; this.onSeen(next); },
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
  /** Hat das Monster gerade das Entwicklungs-Level erreicht? Dann läuft die Entwicklungs-Szene, danach geht der Kampf weiter. */
  *maybeEvolve(m) {
    const to = this.onEvolve && evolutionFor(m);
    if (to) yield { evolve: { mon: m, to } };
  }

  *learnMove(p, id) {
    const mv = MOVES[id];
    if (p.moves.length < MAX_MOVES) {
      yield { text: `${nameOf(p)} lernt ${mv.name}!`, apply: () => { p.moves.push(id); p.pp.push(mv.pp); } };
      return;
    }
    yield { text: `${nameOf(p)} möchte ${mv.name} lernen, kann aber nur ${MAX_MOVES} Attacken behalten.` };
    const slot = yield { choose: 'forget', moveId: id, mon: p };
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
    yield { text: `${nameOf(this.active)} wurde besiegt!`, apply: () => clearStatus(this.active) };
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
    if (item.kind === 'cure') {                        // Zustand heilen (kostet nur einen Zug, wenn es etwas heilt)
      const works = m.status && (item.cures === 'all' || item.cures.includes(m.status));
      if (!works) {
        yield { text: m.status ? `${item.name} hilft gegen ${STATUS[m.status].name} nicht.` : `${nameOf(m)} fehlt nichts.` };
        return;
      }
      const was = m.status;
      yield { text: `Du setzt ${item.name} bei ${nameOf(m)} ein!`, apply: () => { this.items[id]--; clearStatus(m); } };
      yield { text: `${nameOf(m)} ${STATUS[was].cure}` };
      yield* this.enemyTurn();
      return;
    }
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
    const success = this.rng() < Math.min(0.95, catchChance(e, ITEMS[ballId].catchBonus) * (this.safari ? this.safariMod : 1) * (e.status === 'schlaf' || e.status === 'laehmung' ? 1.5 : 1));
    yield { text: `Du wirfst einen ${ITEMS[ballId].name}!`, apply: () => { this.items[ballId]--; this.fx.ball = 0; } };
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
    yield { text: 'Mist! Es hat sich befreit!', apply: () => { this.fx.ball = null; } };
    yield* (this.safari ? this.safariEnemy() : this.enemyTurn());
  }

  // ---------------- Safari: kein Kampf, nur Fangen ----------------

  /** Du wirfst einen Safari-Stein. Ohne Steine endet die Begegnung. */
  *safariBall() {
    const id = 'safaristein';
    if (!(this.items[id] > 0)) {
      yield { text: 'Du hast keine Safari-Steine mehr!' };
      this.result = 'flee';
      return;
    }
    yield* this.catching(id);
  }

  *safariBait() {
    yield { text: `Du wirfst Köder! ${nameOf(this.enemy)} frisst gierig.` };
    this.safariMod = Math.max(0.5, this.safariMod * 0.7);
    this.safariRisk = Math.max(-3, this.safariRisk - 1);
    yield* this.safariEnemy();
  }

  *safariRock() {
    yield { text: `Du wirfst einen Brocken! ${nameOf(this.enemy)} wird nervös.` };
    this.safariMod = Math.min(3, this.safariMod * 1.5);
    this.safariRisk = Math.min(4, this.safariRisk + 1);
    yield* this.safariEnemy();
  }

  *safariRun() {
    yield { text: 'Du gehst lieber weiter.' };
    this.result = 'flee';
  }

  /** Das wilde Monster beobachtet dich und läuft vielleicht weg. */
  *safariEnemy() {
    const sp = speciesOf(this.enemy);
    const chance = Math.min(0.8, Math.max(0.03, 0.1 + this.safariRisk * 0.1 + sp.base.spd / 500));
    if (this.rng() < chance) {
      yield { text: `${this.whoName('enemy')} ist weggelaufen!`, apply: () => { this.enemyHidden = true; } };
      this.result = 'flee';
      return;
    }
    yield { text: this.safariRisk > 0 ? `${this.whoName('enemy')} sieht dich misstrauisch an.` : this.safariRisk < 0 ? `${this.whoName('enemy')} frisst friedlich.` : `${this.whoName('enemy')} beobachtet dich.` };
    if (!(this.items.safaristein > 0)) {
      yield { text: 'Du hast keine Safari-Steine mehr!' };
      this.result = 'flee';
    }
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
        if (this.result) {
          for (const m of this.party) if (m.status === 'schlaf') clearStatus(m);   // Schlaf endet mit dem Kampf
          this.onEnd(this.result);
        }
        else this.phase = 'menu';
        return;
      }
      if (value.choose === 'forget') {
        this.phase = 'forget';
        this.learning = value.moveId;
        this.learner = value.mon ?? this.active;
        this.forgetIndex = 0;
        return;
      }
      if (value.choose === 'party') {
        this.phase = 'party';
        this.forced = true;
        this.partyIndex = Math.max(0, this.party.findIndex(isAlive));
        return;
      }
      if (value.evolve) {                       // Entwicklungs-Szene; sie ruft am Ende "weiter" auf
        this.phase = 'evolve';
        this.onEvolve(value.evolve.mon, value.evolve.to, () => this._nextStep());
        return;
      }
      value.apply?.();
      if (value.text) {
        this.text = value.text;
        this.statsUp = value.statsUp ?? null;      // Level-Aufstieg: Fenster mit dem Zuwachs (erst +Zahlen, dann neue Werte)
        this.statsSeite = 0;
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
    return Object.keys(ITEMS).filter((id) => ITEMS[id].kind !== 'key' && (this.items[id] ?? 0) > 0);
  }

  update(dt, input) {
    this.time += dt;
    updateFx(this, dt);
    this.hintTime = Math.max(0, this.hintTime - dt);
    this.barP = approach(this.barP, this.active.hp, maxHp(this.active) * 1.2 * dt);
    this.barE = approach(this.barE, this.enemy.hp, maxHp(this.enemy) * 1.2 * dt);

    if (this.phase === 'text') {
      this.shown = Math.min(this.text.length, this.shown + dt * CHARS_PER_SECOND);
      const advance = input.consume('a') | input.consume('b');
      if (advance) {
        if (this.shown < this.text.length) this.shown = this.text.length;
        else if (this.statsUp && this.statsSeite === 0) this.statsSeite = 1;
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

    if (this.safari) {                                 // Safari-Menü: Stein, Köder, Wurf, Flucht
      this._run([this.safariBall, this.safariBait, this.safariRock, this.safariRun][i].call(this));
      return;
    }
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
    renderBattle(this, ctx, W, H, T);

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
    const rows = movesOf(this.learner ?? this.active).map((mv, i) => ({
      label: mv.name,
      right: `${TYPES[mv.type].name} ${mv.effect ? 'Status' : mv.power}`,
    }));
    rows.push({ label: 'Nicht lernen' });
    drawListBox(ctx, W, H, T, {
      title: `NEU: ${nw.name}`,
      rows,
      index: this.forgetIndex,
      footer: `${TYPES[nw.type].name}, ${nw.effect ? 'Status-Attacke' : `Stärke ${nw.power}`}.  A = ersetzen`,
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
}

// ---------------- Hilfsfunktionen ----------------

function approach(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  return Math.max(target, value - step);
}
