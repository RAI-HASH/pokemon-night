// Pause-Menü (Start-Knopf). Mit dem Steuerkreuz auswählen, mit A bestätigen.
// B oder nochmal Start = zurück ins Spiel (in Team/Beutel: zurück ins Menü).

import { drawFrame, drawListBox } from './list-box.js';
import { drawPartyList } from './party-list.js';
import { C, text, pill, heading, cursor, selectBar } from './theme.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';
import { DexView } from './dex-menu.js';
import { isUsable, useItemOn } from '../systems/items/use-item.js';
import { swapParty } from '../systems/team/team.js';
import { drawMonsterReport, BERICHT_SEITEN } from './monster-report.js';
import { nameOf } from '../monsters/monster.js';
import { WorldMapView } from './world-map.js';


export class PauseMenu {
  /**
   * @param {object} opts
   * @param {() => boolean} opts.onSave       speichert, gibt true zurück wenn es geklappt hat
   * @param {() => void} opts.onNeuBetreten   „Raum neu betreten“: zurück an die Stelle, an der man den Raum zuletzt betreten hat (falls man feststeckt)
   * @param {() => number}  opts.getPlaytime  Spielzeit in Sekunden
   * @param {() => object[]} opts.getParty    dein Team
   * @param {() => Object<string,number>} opts.getItems  deine Gegenstände
   * @param {() => number}  opts.getMoney     deine Münzen
   * @param {() => boolean} opts.mitMonstern  Spielmodus: false = Menü ohne Team und Monsterdex
   */
  constructor({ onSave, getPlaytime, getParty, getItems, getMoney, getBadges = () => 0, badgeTotal = 10, getAbilities = () => [], getFlyTargets = () => [], onFly = () => {}, getFlags = () => ({}), getQuests = () => [], onEvolve = () => {}, getHere = () => 'startdorf', mitMonstern = () => true, onNeuBetreten = () => {}, onHeim = () => {}, onZusammen = () => {}, onFoto = () => {}, onHerzen = null, onAusruestung = () => {}, getPartner = () => null }) {
    this.onHeim = onHeim;
    this.onHerzen = onHerzen;          // Abenteuer: Heiltränke füllen Herzen auf (gibt zurück, ob es geklappt hat)
    this.onFoto = onFoto;              // „Foto machen“ (src/ui/foto.js)
    this.onAusruestung = onAusruestung; // Abenteuer: Rüstung anlegen (src/abenteuer/ausruestung.js)
    this.onZusammen = onZusammen;      // „Zusammen spielen“: Anmeldung und gemeinsame Welt (src/online/online.js)              // „Nach Hause“: ins eigene Heimatdorf
    this.teamIndex = 0;              // Auswahl in der Team-Liste
    this.teamAct = 0;                // Auswahl im Kleinmenü (Bericht / Tauschen / Zurück)
    this.swapFrom = -1;              // Platz, der gerade getauscht wird
    this.getQuests = getQuests;      // Auftragsbuch: [{ quest, done, progress }]
    this.questIndex = 0;
    this.onEvolve = onEvolve;        // (monster, zielArt) -> startet die Entwicklungs-Szene (Stein benutzt)
    this.dex = new DexView({ getFlags });
    this.mitMonstern = mitMonstern;         // ohne Monster (data/spielmodus.js): kein Team, kein Monsterdex
    this.worldMap = new WorldMapView({           // Weltkarte: besuchte Orte, mit Flügelpass auch zum Hinfliegen
      getVisited: () => getFlags().visited ?? {},
      getFlags,
      getHere,
      getFlyTargets: () => this.getFlyTargets(),
      onFly: (t) => { this.close(); this.onFly(t); },
      getPartner,
    });
    this.getAbilities = getAbilities;
    this.getFlyTargets = getFlyTargets;     // [{ id, name }] besuchte Städte (nur mit Flügelpass)
    this.onFly = onFly;
    this.flyIndex = 0;
    this.skillIndex = 0;
    this.bagIndex = 0;        // Auswahl im Beutel
    this.targetIndex = 0;     // Auswahl des Monsters beim Benutzen
    this.bagItem = null;      // Gegenstand, der gerade benutzt wird
    this.onSave = onSave;
    this.onNeuBetreten = onNeuBetreten;
    this.getPlaytime = getPlaytime;
    this.getParty = getParty;
    this.getItems = getItems;
    this.getMoney = getMoney;
    this.getBadges = getBadges;
    this.badgeTotal = badgeTotal;
    this.active = false;
    this.view = 'menu';       // 'menu' | 'team' | 'bag' | 'target' | 'skills' | 'fly' | 'dex' | 'map'
    this.index = 0;
    this.message = '';
    this.time = 0;
  }

  /** Menüpunkte: "Reisen" gibt es erst mit dem Flügelpass. */
  labels() {
    const l = this.mitMonstern()
      ? ['Weiter', 'Team', 'Monsterdex', 'Beutel', 'Fähigkeiten', 'Aufträge', 'Karte']
      : ['Weiter', 'Beutel', 'Ausrüstung', 'Aufträge', 'Karte', 'Nach Hause', 'Zusammen spielen', 'Foto machen'];
    if (this.getFlyTargets().length) l.push('Reisen');
    l.push('Speichern', 'Raum neu betreten');   // Raum neu betreten: Rettung, falls man irgendwo feststeckt
    return l;
  }

  open() {
    this.active = true;
    this.view = 'menu';
    this.index = 0;
    this.message = '';
  }

  close() {
    this.active = false;
  }

  update(input) {
    this.time += 1 / 60;
    const d = input.consumeDirPress();

    if (this.view === 'fly') {
      const list = this.getFlyTargets();
      if (d === 'up') this.flyIndex = (this.flyIndex + list.length - 1) % list.length;
      if (d === 'down') this.flyIndex = (this.flyIndex + 1) % list.length;
      if (input.consume('a')) { this.close(); this.onFly(list[this.flyIndex]); return; }
      if (input.consume('b') || input.consume('start')) this.view = 'menu';
      return;
    }

    if (this.view === 'dex') {
      if (this.dex.update(input, d)) this.view = 'menu';
      return;
    }

    if (this.view === 'map') {
      if (this.worldMap.update(input, d)) this.view = 'menu';
      return;
    }

    if (['team', 'teamact', 'swap', 'report'].includes(this.view)) { this._updateTeam(input, d); return; }

    if (this.view === 'skills') {                                   // Liste scrollen (es gibt viele Fähigkeiten)
      const n = this.getAbilities().length;
      if (n && d === 'up') this.skillIndex = (this.skillIndex + n - 1) % n;
      if (n && d === 'down') this.skillIndex = (this.skillIndex + 1) % n;
    }
    if (this.view === 'quests') {
      const n = this.getQuests().length;
      if (n && d === 'up') this.questIndex = (this.questIndex + n - 1) % n;
      if (n && d === 'down') this.questIndex = (this.questIndex + 1) % n;
    }
    if (this.view === 'bag') { this._updateBag(input, d); return; }
    if (this.view === 'target') { this._updateTarget(input, d); return; }
    if (this.view !== 'menu') {
      if (input.consume('b') || input.consume('a') || input.consume('start')) this.view = 'menu';
      return;
    }

    const labels = this.labels();
    if (d === 'up') this.index = (this.index + labels.length - 1) % labels.length;
    if (d === 'down') this.index = (this.index + 1) % labels.length;

    if (input.consume('b') || input.consume('start')) {
      this.close();
      return;
    }
    if (input.consume('a')) {
      const choice = labels[this.index];
      if (choice === 'Weiter') this.close();
      if (choice === 'Team') { this.view = 'team'; this.teamIndex = 0; this.message = ''; }
      if (choice === 'Monsterdex') { this.view = 'dex'; this.dex.open(); }
      if (choice === 'Beutel') { this.view = 'bag'; this.bagIndex = 0; this.message = ''; }
      if (choice === 'Fähigkeiten') { this.view = 'skills'; this.skillIndex = 0; }
      if (choice === 'Aufträge') { this.view = 'quests'; this.questIndex = 0; }
      if (choice === 'Karte') { this.view = 'map'; this.worldMap.open(); }
      if (choice === 'Reisen') { this.view = 'map'; this.worldMap.open({ reisen: true }); }   // Reisen als Karte: besuchte Orte antippen
      if (choice === 'Speichern') {
        this.message = this.onSave() ? 'Gespeichert!' : 'Speichern fehlgeschlagen!';
      }
      if (choice === 'Raum neu betreten') { this.close(); this.onNeuBetreten(); }
      if (choice === 'Nach Hause') { this.close(); this.onHeim(); }
      if (choice === 'Zusammen spielen') { this.close(); this.onZusammen(); }
      if (choice === 'Foto machen') { this.close(); setTimeout(() => this.onFoto(), 60); }
      if (choice === 'Ausrüstung') { this.close(); this.onAusruestung(); }
    }
  }

  /** Angetippt (Bildschirmpixel): auf der Karte einen Ort wählen oder hinreisen. */
  tippen(px, py, T) {
    if (!this.active || this.view !== 'map') return false;
    if (this.worldMap.tippen(px, py, T)) { this.view = 'menu'; return true; }
    return true;
  }

  render(ctx, W, H, T) {
    if (!this.active) return;

    // Spiel abdunkeln
    ctx.fillStyle = 'rgba(8, 8, 20, 0.6)';
    ctx.fillRect(0, 0, W, H);

    if (this.view === 'team' || this.view === 'teamact' || this.view === 'swap') {
      const party = this.getParty();
      const swapping = this.view === 'swap';
      drawPartyList(ctx, W, H, T, {
        party,
        index: party.length ? this.teamIndex : -1,
        title: swapping ? 'TAUSCHEN' : 'TEAM',
        footer: swapping ? `${nameOf(party[this.swapFrom])}: A = hierher, B = abbrechen` : (this.message || 'A = wählen   B = zurück'),
        time: this.time,
      });
      if (this.view === 'teamact') this._renderTeamAct(ctx, W, H, T);
    } else if (this.view === 'report') {
      const party = this.getParty();
      if (party[this.teamIndex]) drawMonsterReport(ctx, W, H, T, { mon: party[this.teamIndex], time: this.time, seite: this.berichtSeite ?? 0 });
    } else if (this.view === 'target') {
      drawPartyList(ctx, W, H, T, {
        party: this.getParty(), index: this.targetIndex, title: `${ITEMS[this.bagItem].name} BENUTZEN`,
        footer: this.message || 'A = benutzen   B = zurück', time: this.time,
      });
    } else if (this.view === 'bag') this._renderBag(ctx, W, H, T);
    else if (this.view === 'skills') this._renderSkills(ctx, W, H, T);
    else if (this.view === 'quests') this._renderQuests(ctx, W, H, T);
    else if (this.view === 'fly') this._renderFly(ctx, W, H, T);
    else if (this.view === 'dex') this.dex.render(ctx, W, H, T);
    else if (this.view === 'map') this.worldMap.render(ctx, W, H, T);
    else this._renderMenu(ctx, W, H, T);
  }

  _renderTeamAct(ctx, W, H, T) {
    const rows = [{ label: 'Bericht' }, { label: 'Tauschen' }, { label: 'Zurück' }];
    drawListBox(ctx, W, H, T, { title: nameOf(this.getParty()[this.teamIndex]).toUpperCase(), rows, index: this.teamAct });
  }

  _renderFly(ctx, W, H, T) {
    const rows = this.getFlyTargets().map((t) => ({ label: t.name }));
    drawListBox(ctx, W, H, T, { title: 'REISEN', rows, index: this.flyIndex, footer: 'A = fliegen   B = zurück' });
  }

  _renderQuests(ctx, W, H, T) {
    const log = this.getQuests();
    this.questIndex = Math.min(this.questIndex, Math.max(0, log.length - 1));
    const rows = log.length
      ? log.map((r) => ({ label: r.quest.title, right: r.done ? '✔' : r.progress.text }))
      : [{ label: 'Noch keine Aufträge.', disabled: true }, { label: 'Sprich mit Leuten in den Städten!', disabled: true }];
    const cur = log[this.questIndex];
    drawListBox(ctx, W, H, T, {
      title: 'AUFTRÄGE',
      rows,
      index: log.length ? this.questIndex : -1,
      footer: cur ? `${cur.quest.hint}${cur.done ? '  ✔' : ''}` : 'B = zurück',
    });
  }

  _renderSkills(ctx, W, H, T) {
    const owned = this.getAbilities();
    const rows = owned.length
      ? owned.map((a) => ({ label: a.name, right: "✔" }))
      : [{ label: 'Noch keine Fähigkeiten.', disabled: true }, { label: 'Besiege Arenaleiter!', disabled: true }];
    drawListBox(ctx, W, H, T, { title: 'FÄHIGKEITEN', rows, index: owned.length ? this.skillIndex : -1, footer: 'Hoch/Runter = blättern   B = zurück' });
  }

  ownedItems() {
    const items = this.getItems();
    return Object.keys(ITEMS).filter((id) => (items[id] ?? 0) > 0);
  }

  /** Team-Ansicht: Monster wählen, dann Bericht ansehen oder Plätze tauschen. */
  _updateTeam(input, d) {
    const party = this.getParty();
    const n = party.length;
    if (n === 0) { if (input.consume('b') || input.consume('a') || input.consume('start')) this.view = 'menu'; return; }
    this.teamIndex = Math.min(this.teamIndex, n - 1);
    const ACTS = ['Bericht', 'Tauschen', 'Zurück'];
    if (this.view === 'team') {
      if (d === 'up') this.teamIndex = (this.teamIndex + n - 1) % n;
      if (d === 'down') this.teamIndex = (this.teamIndex + 1) % n;
      if (input.consume('b') || input.consume('start')) { this.view = 'menu'; this.message = ''; return; }
      if (input.consume('a')) { this.view = 'teamact'; this.teamAct = 0; }
    } else if (this.view === 'teamact') {
      if (d === 'up') this.teamAct = (this.teamAct + ACTS.length - 1) % ACTS.length;
      if (d === 'down') this.teamAct = (this.teamAct + 1) % ACTS.length;
      if (input.consume('b') || input.consume('start')) { this.view = 'team'; return; }
      if (input.consume('a')) {
        const act = ACTS[this.teamAct];
        if (act === 'Bericht') this.view = 'report';
        else if (act === 'Tauschen' && n > 1) { this.view = 'swap'; this.swapFrom = this.teamIndex; this.message = ''; }
        else this.view = 'team';
      }
    } else if (this.view === 'swap') {
      if (d === 'up') this.teamIndex = (this.teamIndex + n - 1) % n;
      if (d === 'down') this.teamIndex = (this.teamIndex + 1) % n;
      if (input.consume('b') || input.consume('start')) { this.view = 'team'; this.teamIndex = this.swapFrom; return; }
      if (input.consume('a')) {
        if (swapParty(party, this.swapFrom, this.teamIndex)) this.message = `${nameOf(party[this.teamIndex])} steht jetzt auf Platz ${this.teamIndex + 1}.`;
        this.view = 'team';
      }
    } else if (this.view === 'report') {
      if (d === 'left') this.teamIndex = (this.teamIndex + n - 1) % n;     // mit links/rechts durchblättern
      if (d === 'right') this.teamIndex = (this.teamIndex + 1) % n;
      if (input.consume('a') || d === 'up' || d === 'down') this.berichtSeite = ((this.berichtSeite ?? 0) + 1) % BERICHT_SEITEN.length;   // Werte ↔ Attacken
      else if (input.consume('b') || input.consume('start')) { this.view = 'team'; this.berichtSeite = 0; }
    }
  }

  _updateBag(input, d) {
    const owned = this.ownedItems();
    this.bagIndex = Math.min(this.bagIndex, Math.max(0, owned.length - 1));
    if (owned.length && d === 'up') this.bagIndex = (this.bagIndex + owned.length - 1) % owned.length;
    if (owned.length && d === 'down') this.bagIndex = (this.bagIndex + 1) % owned.length;
    if (input.consume('b') || input.consume('start')) { this.view = 'menu'; this.message = ''; return; }
    if (input.consume('a') && owned.length) {
      const id = owned[this.bagIndex];
      if (this.onHerzen && ITEMS[id]?.kind === 'heal') {             // Abenteuer: kein Monster-Ziel, der Trank heilt dich selbst
        const n = ITEMS[id].heal >= 200 ? 99 : ITEMS[id].heal >= 60 ? 4 : 2;
        if (this.onHerzen(n)) { this.getItems()[id]--; this.message = n >= 99 ? 'Alle Herzen sind wieder voll!' : `+${n} Herzen!`; }
        else this.message = 'Deine Herzen sind schon voll.';
        return;
      }
      if (this.onHerzen && ITEMS[id]?.herzen) {                     // Proviant aus dem Dorf: essen füllt Herzen auf
        const n = ITEMS[id].herzen;
        if (this.onHerzen(n >= 99 ? 99 : n * 2)) { this.getItems()[id]--; this.message = `Lecker, ${ITEMS[id].name}! ${n >= 99 ? 'Alle Herzen voll!' : `+${n} ${n === 1 ? 'Herz' : 'Herzen'}!`}`; }
        else this.message = 'Du bist satt. Deine Herzen sind schon voll.';
        return;
      }
      if (isUsable(id)) { this.bagItem = id; this.targetIndex = 0; this.message = ''; this.view = 'target'; }
      else this.message = 'Das kann man hier nicht benutzen.';
    }
  }

  _updateTarget(input, d) {
    const party = this.getParty();
    if (party.length && d === 'up') this.targetIndex = (this.targetIndex + party.length - 1) % party.length;
    if (party.length && d === 'down') this.targetIndex = (this.targetIndex + 1) % party.length;
    if (input.consume('b') || input.consume('start')) { this.view = 'bag'; this.message = ''; return; }
    if (input.consume('a') && party.length) {
      const r = useItemOn(this.bagItem, party[this.targetIndex]);
      this.message = r.message;
      if (r.ok) {
        const items = this.getItems();
        items[this.bagItem]--;
        if (r.evolveTo) {                                        // Stein: Menü zu, Entwicklungs-Szene
          this.view = 'bag';
          this.close();
          this.onEvolve(party[this.targetIndex], r.evolveTo);
          return;
        }
        if (!(items[this.bagItem] > 0)) this.view = 'bag';       // aufgebraucht: zurück in den Beutel
      }
    }
  }

  _renderBag(ctx, W, H, T) {
    const items = this.getItems();
    const owned = this.ownedItems();
    const rows = owned.length
      ? owned.map((id) => ({ label: ITEMS[id].name, right: `×${items[id]}` }))
      : [{ label: 'Nichts im Beutel.', disabled: true }];
    const cur = owned[Math.min(this.bagIndex, owned.length - 1)];
    drawListBox(ctx, W, H, T, {
      title: 'BEUTEL',
      rows,
      index: owned.length ? Math.min(this.bagIndex, owned.length - 1) : -1,
      footer: this.message || (cur ? `${ITEMS[cur].desc}${isUsable(cur) ? '  A = benutzen' : ''}` : `${this.getMoney()} ${MONEY_NAME}      B = zurück`),
    });
  }

  _renderMenu(ctx, W, H, T) {
    const labels = this.labels();
    const { boxW, boxH, x, y, fontSize, rowH, pad, headH } = menuLayout(labels.length, W, H, T);

    drawFrame(ctx, x, y, boxW, boxH, T);
    heading(ctx, 'PAUSE', x + pad, y + pad * 0.8, boxW - pad * 2, fontSize);

    labels.forEach((label, i) => {
      const ly = y + pad + headH + i * rowH;
      if (i === this.index) {
        selectBar(ctx, x + pad * 0.6, ly - rowH * 0.12, boxW - pad * 1.2, rowH * 0.95);
        cursor(ctx, x + pad * 0.9, ly + rowH * 0.36, fontSize * 0.6);
      }
      text(ctx, label, x + pad + fontSize * 1.2, ly, { size: fontSize, color: C.ink });
    });

    // Spielzeit, Geld, Orden als Plaketten, darunter die Rückmeldung
    const small = Math.round(fontSize * 0.72);
    const py = y + boxH - pad - small * 1.5 * 2 - small * 0.4;
    let px = x + pad;
    px += pill(ctx, px, py, `⏱ ${formatTime(this.getPlaytime())}`, { size: small, bg: C.night2 }) + small * 0.5;
    px += pill(ctx, px, py, `${this.getMoney()} ${MONEY_NAME}`, { size: small, bg: C.goldDark }) + small * 0.5;
    if (this.mitMonstern()) pill(ctx, px, py, `Orden ${this.getBadges()}/${this.badgeTotal}`, { size: small, bg: C.blue });   // Orden gibt es nur mit Monster-Kämpfen
    if (this.message) text(ctx, this.message, x + pad, y + boxH - pad - small * 1.3, { size: small, color: '#2f7d32' });
  }
}

/**
 * Größe und Platz des Pause-Menüs. Ist der Bildschirm zu niedrig (Querformat: nur 9 Felder hoch), schrumpfen
 * Schrift und Zeilen gleichmäßig, damit alle Einträge und die Plaketten unten hineinpassen.
 */
export function menuLayout(count, W, H, T) {
  const nominal = (k) => {
    const fontSize = Math.round(T * 0.5 * k);
    const rowH = Math.round(fontSize * 1.6);
    const pad = Math.round(T * 0.4 * k);
    const headH = Math.round(fontSize * 1.8);
    const footH = Math.round(T * 1.5 * k);
    return { fontSize, rowH, pad, headH, footH, boxH: pad * 2 + headH + count * rowH + footH };
  };
  let k = 1;
  let l = nominal(k);
  const free = H - T * 0.3;
  if (l.boxH > free) { k = Math.max(0.5, (free / l.boxH) * 0.99); l = nominal(k); }
  while (l.boxH > free && k > 0.4) { k -= 0.02; l = nominal(k); }
  const boxW = Math.min(W - T, T * 7);
  return { ...l, boxW, x: Math.round((W - boxW) / 2), y: Math.max(0, Math.round((H - l.boxH) / 2)) };
}

function formatTime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}:${String(m).padStart(2, '0')}`;
}
