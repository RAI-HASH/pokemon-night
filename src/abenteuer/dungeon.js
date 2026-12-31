// Dungeon der zehn Kammern: Ablauf eines Laufs (Karten: data/maps/dungeon.js, Beute: src/abenteuer/dungeonbeute.js).
//
//   Lauf     beginnt am Dungeonportal im Heimatdorf. Gemerkt in flags.dgLauf: welche Kammern leer sind, welche Truhen offen.
//            Fallen alle Herzen, wacht man im Vorraum auf und der Lauf beginnt von vorn (die Gegner sind wieder da).
//   Kammer   alle Gegner besiegt = das Dämonentor oben öffnet sich, daneben stehen zwei Schatztruhen, je Spieler eine.
//            Zu zweit: wer den letzten Gegner besiegt, schickt es dem anderen (online.js), die Truhen sieht jeder offen.
//   Vorraum  Lagertruhe (Sachen aus dem Beutel ablegen und wieder holen), Heilbrunnen, Portal nach Hause.
//   Neu      Jeder Lauf würfelt neue Kammern (src/abenteuer/dungeongen.js, Zahl in flags.dgLauf.seed). Zu zweit gilt die Zahl
//            dessen, der schon drin ist, sonst die des Lenkers (kleinere Nummer).
//   Platten  Zwei Druckplatten zugleich gedrückt (zu zweit je einer, allein in 5 Sekunden nacheinander): Geheimtruhe.

import { MAPS } from '../../data/maps/index.js';
import { VORRAUM, VORRAUM_ANKUNFT, ANZAHL_KAMMERN, kammerId, torVon, KAMMERN, baueKammer } from '../../data/maps/dungeon.js';
import { wuerfleKammern } from './dungeongen.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';
import { DORF_ITEMS } from '../../data/dorf/bauplaene.js';
import { GEGNER_ARTEN } from './abenteuer.js';
import { kammerBeute } from './dungeonbeute.js';
import { waffeFinden } from './waffenwahl.js';
import { nebenAusKammer, nebenFinden } from './nebenwaffen.js';
import { ruestungFinden } from './ruestung.js';
import { jingle } from '../core/audio.js';
import { kopfgeldZaehlen } from './kopfgeld.js';

const fanfare = () => { if (typeof window !== 'undefined') jingle(); };   // in Tests (ohne Browser) still

const name = (id) => ITEMS[id]?.name ?? DORF_ITEMS[id]?.name ?? id;

/** Ab dieser Kammer darf man starten, wenn man den Boss davor einmal besiegt hat. */
export const ABKUERZUNG_KAMMER = 6;

/** Sekunden als „m:ss“. */
export function zeitText(s) { const m = Math.floor(s / 60); return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }

export class Dungeon {
  constructor(g) {
    this.g = g;
    this.hatteGegner = false;
  }

  get lauf() { return (this.g.flags.dgLauf ??= { klar: {}, offen: {}, fremdOffen: {}, start: Date.now() }); }
  neuerLauf(abkuerzung = false, seed = null) {
    this.g.flags.dgLauf = { klar: {}, offen: {}, fremdOffen: {}, start: Date.now(), abk: abkuerzung, seed: seed ?? 1 + Math.floor(Math.random() * 2e9) };
    this.sicherstellen();
  }

  /** Die Kammern dieses Laufs in die Karten schreiben (gewürfelt nach flags.dgLauf.seed; ohne Zahl: die festen). */
  sicherstellen() {
    const seed = this.g.flags?.dgLauf?.seed ?? 0;
    if (this._gebaut === seed) return false;
    const liste = wuerfleKammern(seed);
    liste.forEach((k, i) => {
      const alt = MAPS[kammerId(i + 1)];
      if (!alt) return;
      for (const key of Object.keys(alt)) delete alt[key];
      Object.assign(alt, baueKammer(k, i, liste));                     // dasselbe Objekt: alle, die die Karte kennen, sehen die neue
    });
    this._gebaut = seed;
    this.platten = null;
    return true;
  }

  /**
   * Zu zweit: die Zahl des anderen (kommt mit seiner Position). Stehe ich im Vorraum oder komme gerade an, übernehme ich sie,
   * wenn der andere schon länger drin ist (er sendet sie) und ich der Gast bin, damit beide dieselben Kammern haben.
   */
  fernSeed(seed, gast) {
    if (!seed || seed === this.lauf.seed || !this.imDungeon()) return false;
    if (!this.g.world.map.dg?.vorraum || !gast) return false;
    this.neuerLauf(this.lauf.abk, seed);
    this.g.dorf?.meldung?.('Die Kammern ordnen sich neu: ihr seid im selben Dungeon.');
    return true;
  }
  get rekord() { return (this.g.flags.dgRekord ??= { kammer: 0, zeit: 0, solo: 0, zuZweit: 0 }); }
  imDungeon(map = this.g.world?.map) { return !!map?.dg; }
  klar(n) { return !!this.lauf.klar[n]; }

  /** Ist diese Kammer in diesem Lauf schon leer gekämpft? (Für das Aufstellen der Gegner.) */
  leer(map) { return !!map?.dg?.kammer && this.klar(map.dg.kammer); }

  /** Durch das Dungeonportal im Heimatdorf: neuer Lauf, ab in den Vorraum. */
  betreten() {
    const p = this.g.world.p;
    this.g.flags.dgHeim = { map: this.g.world.map.id, x: p.x, y: p.y, dir: 'down' };
    const a = this.g.online?.andere;                                    // ist der andere schon drin? Dann seine Kammern
    this.neuerLauf(false, a?.g && String(a.m ?? '').startsWith('dg_') && performance.now() - a.t < 8000 ? a.g : null);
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
    const l = this.lauf, r = this.rekord;
    const zeit = Math.round((Date.now() - (l.start ?? Date.now())) / 1000);
    const zuZweit = !!this.g.online?.zusammenHier?.();
    if (zuZweit) r.zuZweit++; else r.solo++;
    r.kammer = ANZAHL_KAMMERN;
    const neu = !l.abk && zeit > 0 && (!r.zeit || zeit < r.zeit);       // Bestzeit zählt nur für ganze Läufe ab Kammer 1
    if (neu) r.zeit = zeit;
    this.neuerLauf();
    this.g.flags.dgSiege = (this.g.flags.dgSiege ?? 0) + 1;
    fanfare();
    this.g.dialog.open(['Du hast alle zehn Kammern bezwungen!', `Das ist dein ${this.g.flags.dgSiege}. Sieg${l.abk ? ' (ab Kammer 6)' : ` in ${zeitText(zeit)}`}.${neu ? ' NEUE BESTZEIT!' : ''}`, 'Die Kammern füllen sich wieder mit Gegnern ... Bereit für den nächsten Lauf?']);
  }

  /** Nach jedem Kartenwechsel (nachdem die Gegner aufgestellt sind). */
  neueKarte(world) {
    const n = world.map.dg?.kammer;
    this.hatteGegner = !!n && (this.g.abenteuer?.gegner.length ?? 0) > 0;
    if (n && this.klar(n)) this._truhen(world, n);
    const d = world.map.dg;                                              // Geheimtruhe schon gefunden, aber noch zu: steht wieder da
    if (n && d?.geheim && this.lauf.geheim?.[n] && this.g.abenteuer && !this.g.abenteuer.funde.some((f) => f.dg?.geheim)) {
      this.g.abenteuer.funde.push({ x: d.geheim.x, y: d.geheim.y, art: this.lauf.offen[`g${n}`] ? 'truheLeer' : 'truhe', sorte: 'gold', dg: { kammer: n, geheim: true, name: this.g.flags.profil?.name || 'Du' }, t: 0 });
    }
  }

  /** Jedes Bild: sind alle Gegner der Kammer besiegt? Stehen beide auf den Druckplatten? */
  update(dt = 1 / 60) {
    const a = this.g.abenteuer;
    const n = this.g.world?.map?.dg?.kammer;
    this._platten(dt);
    if (!a || !n || this.klar(n) || !this.hatteGegner || a.gegner.length) return;
    this._geschafft(n, true);
  }

  /**
   * Druckplatten: Wer auf einer steht, lässt sie leuchten. Allein bleibt eine Platte 5 Sekunden an, so kann man zur anderen
   * laufen. Zu zweit zählt auch, wo der andere steht. Beide an = die Geheimtruhe erscheint (je Spieler eine, einmal je Lauf).
   */
  _platten(dt) {
    const w = this.g.world, m = w?.map, d = m?.dg;
    if (!d?.platten || !d.geheim) { this.platten = null; return; }
    const n = d.kammer, schluessel = `g${n}`;
    if (!this.platten || this.platten.n !== n) this.platten = { n, an: d.platten.map(() => 0), fertig: !!this.lauf.offen[schluessel] || !!this.lauf.geheim?.[n] };
    const P = this.platten;
    const zuZweit = !!this.g.online?.zusammenHier?.();
    const p = w.p, pm = this.g.online?.partnerMitte?.();
    const auf = (pl, x, y) => Math.floor(x + 0.5) === pl.x && Math.floor(y + 0.5) === pl.y;
    d.platten.forEach((pl, i) => {
      const da = auf(pl, p.fx, p.fy) || (pm && auf(pl, pm[0] - 0.5, pm[1] - 0.6));
      if (da) { if (P.an[i] <= 0 && !P.fertig) this.g.abenteuer?.ton?.('treffer'); P.an[i] = zuZweit ? 0.25 : 5; }
      else P.an[i] = Math.max(0, P.an[i] - dt);
    });
    if (!P.fertig && P.an.every((t) => t > 0)) {
      P.fertig = true;
      (this.lauf.geheim ??= {})[n] = true;
      const a = this.g.abenteuer;
      if (a) {
        a.funde.push({ x: d.geheim.x, y: d.geheim.y, art: 'truhe', sorte: 'gold', dg: { kammer: n, geheim: true, name: this.g.flags.profil?.name || 'Du' }, t: 0 });
        a.wackeln = Math.max(a.wackeln, 0.4);
        for (let i = 0; i < 3; i++) a.ringe.push({ x: d.geheim.x + 0.5, y: d.geheim.y + 0.6, t: -i * 0.15, dauer: 0.5, gross: 1.2 + i * 0.5, farbe: i % 2 ? '#ffe080' : '#c060ff' });
        a.ton?.('boss');
      }
      this.g.dorf?.meldung?.(zuZweit ? 'Gemeinsam gedrückt! Eine Geheimtruhe erscheint.' : 'Beide Platten leuchten! Eine Geheimtruhe erscheint.');
      this.g.save();
    }
    w.fx.platteAn = (x, y) => d.platten.some((pl, i) => pl.x === x && pl.y === y && (P.an[i] > 0 || P.fertig));
  }

  /** Kammer leer: Tor auf, Truhen erscheinen. selbst = hier besiegt (sonst kam es vom Mitspieler). */
  _geschafft(n, selbst) {
    this.lauf.klar[n] = true;
    if (n > this.rekord.kammer) this.rekord.kammer = n;                 // Rekordtafel: tiefste Kammer
    if (selbst) this.g.kopfgeldLohn?.(kopfgeldZaehlen(this.g.flags, 'kammer', n));
    if (n === ABKUERZUNG_KAMMER - 1 && !this.g.flags.dgAbkuerzung) {    // Flammenschädel besiegt: Abkürzung frei
      this.g.flags.dgAbkuerzung = true;
      this.g.dorf.meldung('Die linke Dämonenstatue im Vorraum erwacht: Abkürzung zu Kammer 6!');
    }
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
    const n = f.dg.kammer, key = f.dg.geheim ? `g${n}` : n;
    if (this.lauf.offen[key]) return;
    this.lauf.offen[key] = true;
    this.g.abenteuer?.funde.push({ x: f.x, y: f.y, art: 'truheLeer', sorte: f.sorte, dg: { kammer: n, geheim: f.dg.geheim }, t: 0 });
    const b = kammerBeute(f.dg.geheim ? Math.min(ANZAHL_KAMMERN, n + 2) : n, this.g.flags, Math.random, this.g.world.map.dgBoss?.art ?? null);   // Geheimtruhe: Beute wie zwei Kammern tiefer
    this.g.money += b.muenzen;
    for (const [id, k] of Object.entries(b.items)) this.g.items[id] = (this.g.items[id] ?? 0) + k;
    const zeilen = [f.dg.geheim ? `Geheimtruhe der ${n}. Kammer!` : `Schatztruhe der ${n}. Kammer!`, `+${b.muenzen} ${MONEY_NAME}${Object.keys(b.items).length ? '   ' + Object.entries(b.items).map(([id, k]) => `+${k} ${name(id)}`).join('  ') : ''}`];
    if (b.waffe) zeilen.push(...waffeFinden(this.g.flags, b.waffe, this.g.items));
    const neben = nebenAusKammer(n, this.g.flags, Math.random, this.g.world.map.dgBoss?.art ?? null);   // seltene Bumerangs und Bannrunen
    if (neben) zeilen.push(...nebenFinden(this.g.flags, neben, this.g.items));
    if (b.ruestung) zeilen.push(...ruestungFinden(this.g.flags, b.ruestung));
    if (!f.dg.geheim) this.g.online?.dgTruhe?.(n);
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
    if (was === 'abkuerzung') this._abkuerzung();
    if (was === 'rekorde') this._rekorde();
  }

  /** Linke Statue: nach dem Sieg über den Flammenschädel direkt in Kammer 6 (die Truhen 1–5 gibt es dann nicht). */
  _abkuerzung() {
    const g = this.g;
    if (!g.flags.dgAbkuerzung) { g.dialog.open(['Eine Dämonenstatue. In den Sockel ist geritzt:', '„Wer den Flammenschädel in Kammer 5 bezwingt, dem öffne ich den Weg in die Tiefe.“']); return; }
    g.auswahl.open({
      title: 'Die Statue flüstert: Wohin?',
      rows: [{ label: 'Kammer 1 (ganzer Lauf, Bestzeit zählt)', n: 1 }, { label: `Kammer ${ABKUERZUNG_KAMMER} (Abkürzung)`, n: ABKUERZUNG_KAMMER }, { label: 'Hierbleiben', zurueck: true }],
      footer: 'Mit der Abkürzung fehlen die Truhen der Kammern 1 bis 5.',
      onWahl: (row) => {
        if (row.zurueck || row.n === 1) return;
        this.neuerLauf(true);
        const z = torVon(KAMMERN[ABKUERZUNG_KAMMER - 1]);
        g.ton?.('wirbel');
        g._warp({ map: kammerId(ABKUERZUNG_KAMMER), x: z.unten.x, y: z.unten.y - 2, dir: 'up' });
      },
    });
  }

  /** Rechte Statue: Rekordtafel. */
  _rekorde() {
    const r = this.rekord;
    this.g.dialog.open(['Die Augen der Statue glühen. Auf dem Sockel erscheinen Zahlen:',
      `Tiefste Kammer: ${r.kammer || '–'} von ${ANZAHL_KAMMERN}   Bestzeit: ${r.zeit ? zeitText(r.zeit) : '–'}`,
      `Siege allein: ${r.solo}   Siege zu zweit: ${r.zuZweit}`]);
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
