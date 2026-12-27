// Dungeon der zehn Kammern: Ablauf eines Laufs (Karten: data/maps/dungeon.js, Beute: src/abenteuer/dungeonbeute.js).
//
//   Lauf     beginnt am Dungeonportal im Heimatdorf. Gemerkt in flags.dgLauf: welche Kammern leer sind, welche Truhen offen.
//            Fallen alle Herzen, wacht man im Vorraum auf und der Lauf beginnt von vorn (die Gegner sind wieder da).
//   Kammer   alle Gegner besiegt = das Dämonentor oben öffnet sich, daneben stehen zwei Schatztruhen, je Spieler eine.
//            Zu zweit: wer den letzten Gegner besiegt, schickt es dem anderen (online.js), die Truhen sieht jeder offen.
//   Vorraum  Lagertruhe (Sachen aus dem Beutel ablegen und wieder holen), Heilbrunnen, Portal nach Hause.

import { MAPS } from '../../data/maps/index.js';
import { VORRAUM, VORRAUM_ANKUNFT, ANZAHL_KAMMERN } from '../../data/maps/dungeon.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';
import { DORF_ITEMS } from '../../data/dorf/bauplaene.js';
import { GEGNER_ARTEN } from './abenteuer.js';
import { kammerBeute } from './dungeonbeute.js';
import { waffeFinden } from './waffenwahl.js';
import { ruestungFinden } from './ruestung.js';
import { jingle } from '../core/audio.js';

const fanfare = () => { if (typeof window !== 'undefined') jingle(); };   // in Tests (ohne Browser) still

const name = (id) => ITEMS[id]?.name ?? DORF_ITEMS[id]?.name ?? id;

export class Dungeon {
  constructor(g) {
    this.g = g;
    this.hatteGegner = false;
  }

  get lauf() { return (this.g.flags.dgLauf ??= { klar: {}, offen: {}, fremdOffen: {} }); }
  neuerLauf() { this.g.flags.dgLauf = { klar: {}, offen: {}, fremdOffen: {} }; }
  imDungeon(map = this.g.world?.map) { return !!map?.dg; }
  klar(n) { return !!this.lauf.klar[n]; }

  /** Ist diese Kammer in diesem Lauf schon leer gekämpft? (Für das Aufstellen der Gegner.) */
  leer(map) { return !!map?.dg?.kammer && this.klar(map.dg.kammer); }

  /** Durch das Dungeonportal im Heimatdorf: neuer Lauf, ab in den Vorraum. */
  betreten() {
    const p = this.g.world.p;
    this.g.flags.dgHeim = { map: this.g.world.map.id, x: p.x, y: p.y, dir: 'down' };
    this.neuerLauf();
    this.g._warp({ map: VORRAUM, ...VORRAUM_ANKUNFT });
  }

  /** Portal im Vorraum: zurück nach Hause, vor das Dungeonportal. */
  heim() {
    const h = this.g.flags.dgHeim;
    this.neuerLauf();
    this.g._warp(h?.map && MAPS[h.map] ? h : { map: 'heimatdorf', ...(MAPS.heimatdorf?.spawn ?? { x: 19, y: 5, dir: 'down' }) });
  }

  /** Alle Herzen weg: im Vorraum aufwachen, der Lauf beginnt neu. */
  tod() { this.neuerLauf(); }

  /** Oben aus der 10. Kammer hinaus: alle Kammern geschafft. */
  fertig() {
    this.neuerLauf();
    this.g.flags.dgSiege = (this.g.flags.dgSiege ?? 0) + 1;
    fanfare();
    this.g.dialog.open(['Du hast alle zehn Kammern bezwungen!', `Das ist dein ${this.g.flags.dgSiege}. Sieg. Die Kammern füllen sich wieder mit Gegnern ...`, 'Bereit für den nächsten Lauf? Die Truhen sind wieder voll.']);
  }

  /** Nach jedem Kartenwechsel (nachdem die Gegner aufgestellt sind). */
  neueKarte(world) {
    const n = world.map.dg?.kammer;
    this.hatteGegner = !!n && (this.g.abenteuer?.gegner.length ?? 0) > 0;
    if (n && this.klar(n)) this._truhen(world, n);
  }

  /** Jedes Bild: sind alle Gegner der Kammer besiegt? */
  update() {
    const a = this.g.abenteuer;
    const n = this.g.world?.map?.dg?.kammer;
    if (!a || !n || this.klar(n) || !this.hatteGegner || a.gegner.length) return;
    this._geschafft(n, true);
  }

  /** Kammer leer: Tor auf, Truhen erscheinen. selbst = hier besiegt (sonst kam es vom Mitspieler). */
  _geschafft(n, selbst) {
    this.lauf.klar[n] = true;
    const w = this.g.world, a = this.g.abenteuer;
    if (w.map.dg?.kammer === n && a) {
      const t = w.map.dg.tor;
      a.wackeln = Math.max(a.wackeln, 0.5);
      a.runen.push({ x: t.x + 0.5, y: t.y + 1.2, t: 0, dauer: 1.8, r: 1.6, farbe: '#ff3a5a' });
      for (let i = 0; i < 3; i++) a.ringe.push({ x: t.x + 0.5, y: t.y + 0.8, t: -i * 0.15, dauer: 0.5, gross: 1.5 + i * 0.6, farbe: i % 2 ? '#c060ff' : '#ff3a5a' });
      a.ton('boss');
      this._truhen(w, n);
      this.g.dorf.meldung(n === ANZAHL_KAMMERN ? 'Der Fürst ist besiegt! Das letzte Tor öffnet sich.' : 'Das Dämonentor öffnet sich! Daneben warten Schatztruhen.');
    }
    if (selbst) this.g.online?.dgKlar?.(n);
    this.g.save();
  }

  /** Der Mitspieler hat eine Kammer leer gekämpft. */
  fernKlar(n) {
    if (!this.imDungeon() || this.klar(n)) return;
    this._geschafft(n, false);
  }

  /** Zwei Schatztruhen neben dem Tor: links die des Spielers mit der kleineren Nummer, rechts die des anderen. */
  _truhen(world, n) {
    const a = this.g.abenteuer;
    if (!a || a.funde.some((f) => f.dg?.kammer === n)) return;
    const on = this.g.online;
    const freund = on?.partnerOnline ? on.freund?.() : null;
    const ichLinks = !freund || String(on.ich) < String(on.partner?.user_id ?? '');
    const [l, r] = world.map.dg.truhen;
    const eigen = ichLinks ? l : r, fremd = ichLinks ? r : l;
    const sorte = world.map.dgBoss ? 'gold' : n >= 6 ? 'gold' : 'silber';
    a.funde.push({ x: eigen.x, y: eigen.y, art: this.lauf.offen[n] ? 'truheLeer' : 'truhe', sorte, dg: { kammer: n, name: this.g.flags.profil?.name || 'Du' }, t: 0 });
    if (freund) a.funde.push({ x: fremd.x, y: fremd.y, art: this.lauf.fremdOffen[n] ? 'truheLeer' : 'truhe', sorte, dg: { kammer: n, fremd: true, name: freund.name ?? 'Mitspieler' }, t: 0 });
  }

  /** Eine Schatztruhe angefasst (eigen = meine, sonst die des Mitspielers). */
  truhe(f, eigen) {
    if (!eigen) { this.g.dorf.meldung(`Diese Truhe gehört ${f.dg.name}.`); return; }
    const n = f.dg.kammer;
    if (this.lauf.offen[n]) return;
    this.lauf.offen[n] = true;
    this.g.abenteuer?.funde.push({ x: f.x, y: f.y, art: 'truheLeer', sorte: f.sorte, dg: { kammer: n }, t: 0 });
    const b = kammerBeute(n, this.g.flags, Math.random, this.g.world.map.dgBoss?.art ?? null);
    this.g.money += b.muenzen;
    for (const [id, k] of Object.entries(b.items)) this.g.items[id] = (this.g.items[id] ?? 0) + k;
    const zeilen = [`Schatztruhe der ${n}. Kammer!`, `+${b.muenzen} ${MONEY_NAME}${Object.keys(b.items).length ? '   ' + Object.entries(b.items).map(([id, k]) => `+${k} ${name(id)}`).join('  ') : ''}`];
    if (b.waffe) zeilen.push(...waffeFinden(this.g.flags, b.waffe, this.g.items));
    if (b.ruestung) zeilen.push(...ruestungFinden(this.g.flags, b.ruestung));
    this.g.online?.dgTruhe?.(n);
    fanfare();
    this.g.dialog.open(zeilen);
    this.g.save();
  }

  /** Der Mitspieler hat seine Truhe geöffnet. */
  fernTruhe(n) {
    this.lauf.fremdOffen[n] = true;
    this.g.abenteuer?.dgTruheAuf(n);
  }

  /** Ein Dungeon-Boss ist besiegt. */
  bossBesiegt(art) {
    const nam = GEGNER_ARTEN[art]?.name ?? 'Der Boss';
    fanfare();
    this.g.dialog.open([`${nam} ist besiegt!`, 'Ein Regen aus Münzen! Besiegt noch seine Diener, dann öffnet sich das Tor.']);
  }

  // ---------------- Vorraum ----------------

  interact(was) {
    if (was === 'heim') { this.heim(); return; }
    if (was === 'brunnen') {
      const a = this.g.abenteuer;
      a?.heilen();
      if (a) {
        const p = this.g.world.p;
        for (let i = 0; i < 3; i++) a.ringe.push({ x: p.fx + 0.5, y: p.fy + 0.6, t: -i * 0.12, dauer: 0.45, gross: 1 + i * 0.5, farbe: i % 2 ? '#ffffff' : '#2ad0b0' });
        a._heilFunken(p);
      }
      fanfare();
      this.g.dialog.open(['Das Wasser leuchtet türkis ...', 'Deine Herzen sind wieder voll!']);
      return;
    }
    if (was === 'lager') this._lager();
  }

  /** Lagertruhe: Sachen aus dem Beutel einlagern oder herausholen (flags.dgLager). */
  _lager() {
    const g = this.g;
    const lager = (g.flags.dgLager ??= {});
    const imLager = Object.values(lager).reduce((s, n) => s + n, 0);
    g.auswahl.open({
      title: 'Lagertruhe',
      rows: [
        { label: 'Einlagern', was: 'rein', hinweis: 'Etwas aus dem Beutel in die Truhe legen.' },
        { label: 'Herausnehmen', was: 'raus', right: `${imLager}`, hinweis: 'Etwas aus der Truhe in den Beutel nehmen.' },
      ],
      footer: 'Die Truhe bleibt, auch wenn du den Dungeon verlässt.',
      onWahl: (row) => this._lagerListe(row.was),
    });
  }

  _lagerListe(was) {
    const g = this.g;
    const lager = g.flags.dgLager;
    const quelle = was === 'rein' ? g.items : lager;
    const ziel = was === 'rein' ? lager : g.items;
    const da = Object.entries(quelle).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const rows = da.map(([id, n]) => ({ label: name(id), id, right: `${n}`, hinweis: was === 'rein' ? 'Antippen: alles davon einlagern.' : 'Antippen: alles davon mitnehmen.' }));
    if (!rows.length) rows.push({ label: was === 'rein' ? 'Dein Beutel ist leer.' : 'Die Truhe ist leer.', leer: true });
    g.auswahl.open({
      title: was === 'rein' ? 'Einlagern' : 'Herausnehmen',
      rows,
      footer: 'B = zurück',
      onWahl: (row) => {
        if (row.leer) { this._lager(); return; }
        const n = quelle[row.id] ?? 0;
        ziel[row.id] = (ziel[row.id] ?? 0) + n;
        quelle[row.id] = 0;
        g.dorf.meldung(`${was === 'rein' ? 'Eingelagert' : 'Mitgenommen'}: ${n} ${name(row.id)}`);
        g.save();
        this._lagerListe(was);
      },
      onZurueck: () => this._lager(),
    });
  }
}
