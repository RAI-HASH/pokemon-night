// Abenteuer-Modus: das Kampfsystem (Vorbild: Action-Abenteuer wie „The Minish Cap“, siehe docs/minish-cap-analyse.md).
// Eigener Entwurf, nichts übernommen. Läuft nur im Spielmodus ohne Monster (data/spielmodus.js).
//
//   Laufen      frei in 8 Richtungen (src/abenteuer/lauf.js), B gehalten = rennen
//   Klassen     Krieger (Schwert) oder Magier (Arkankräfte), gewählt am Runenstein im Heimatdorf (flags.klasse)
//   A           Krieger: Schwertschlag im Bogen, schnell drücken = Kombo aus drei Schlägen (der dritte trifft doppelt)
//               Magier:  Arkankugel, fliegt schnell zum nächsten Gegner
//   Auto-Aim    Schlag und Zauber drehen sich zum nächsten Gegner vor dir (man muss nicht genau zielen)
//   A halten    Krieger: Wirbelattacke (Rundumschlag). Magier: Felsbrocken schleudern (trifft alles im Umkreis)
//   Treffer     Gegner blitzen auf, fliegen zurück, Treffer-Stopp, das Bild wackelt, Schadenszahlen und Stoßwellen
//   Waffen      data/abenteuer/waffen.js: Feuer brennt nach, Eis bremst, Blitz springt über, Sterne durchbohren
//   Schaden     Rückstoß weg vom Gegner, kurz unverwundbar (Figur blinkt)
//
// Gegner, siehe GEGNER_ARTEN (Aussehen: src/abenteuer/gegnerbild.js; Nahkämpfer = Skelette, Fernkämpfer = Magier):
//   schatten  Skelettkrieger: läuft umher, verfolgt dich, wenn er dich sieht
//   hopser    Skelettspringer: sammelt sich und springt dann auf dich zu
//   spucker   Magier: hält Abstand, lädt kurz auf (Kugel am Stab glüht) und schießt Zauberkugeln (das Schwert zerschlägt sie)
//   boss      Knochenritter: stürmt los, wenn du in einer Linie mit ihm stehst, prallt an der Wand ab und ist kurz benommen

import { TILE_INFO } from '../../data/maps/tiles.js';
import { ORTE } from '../../data/maps/orte.js';

const DOERFER = new Set(ORTE.filter((o) => o.typ === 'dorf').map((o) => o.id));
import { laufe, bewege, blockiert, fussFeld, LAUF, RENNEN } from './lauf.js';
import { yAngriff, yTick, Y_WERTE } from './waffenangriffe.js';
import { nebenEinsatz, nebenTick, nebenBilder } from './nebenwaffen.js';
import { zeichneGegnerBild, ZERFALL } from './gegnerbild.js';
import { HERZTEILE, HERZTEILE_PRO_HERZ } from '../../data/world/herzteile.js';
import { EDELSTEINE } from '../../data/dorf/schaetze.js';
import { SICHERE_ORTE } from '../../data/spielmodus.js';
import { edelsteinWurf } from '../dorf/schaetze.js';
import { WAFFEN, START_WAFFE } from '../../data/abenteuer/waffen.js';
import { kunstVon } from '../../data/abenteuer/waffenkunst.js';
import { meisterkunst, spurTeilchen } from './waffenkunst.js';
import { teilchenForm } from './waffenkunstbild.js';
import { gesaet, truheSorte } from './beute.js';
import { werte } from './ruestung.js';
import { zeichneRunenkreis } from './runenbild.js';
import { SCHILD_DAUER, SCHILD_PAUSE } from '../../data/abenteuer/faehigkeiten.js';
import { zauberWirken, zauberTick } from './zauberarten.js';
import { weltVon, istSicher, weltstufe } from './welt.js';
import { gegnerLeben, gegnerSchaden, bossLeben } from './balance.js';
import { materialWurf } from './material.js';
import { MATERIALIEN } from '../../data/abenteuer/material.js';
import { PROLOG_NACHT } from '../../data/story/geschichte.js';
import { GEBIET_GEGNER, WORT_GEGNER, RUDEL_WORT, WAECHTER, WAECHTER_TREFFER, SKELETT_TRUPP } from '../../data/abenteuer/gegner.js';

const WAECHTER_AUF = Object.fromEntries(WAECHTER.map((w) => [w.karte, w]));
import { KAMMER_WS, HERZ_BIS_WS, RAUB_PAUSE, GIER_MAX } from '../../data/abenteuer/balance.js';
import { effekteTick, schlagStufe, wirbelStufe, sprintSpur, sprintEnde, sprintBeginn, schildBlock, schildEnde, kugelArt, sternenherz, kugelTreffer, felsArt, weltenbrecher, felsEinschlag, altStufe, rangVon, stufenSchaden, wachstum, meisterBereit, MEISTER_LADEN, blitzlicht, blitzAbklingen } from './stufen.js';
import { zeichneEffekt, zeichneBodenEffekt, zeichneAbdunkeln, zeichneBlitzlicht, zeichneBanner, BODEN_EFFEKTE } from './stufenbild.js';
import { zeichneKlinge, zeichneHieb, zeichneWirbel, zeichneLaden, zeichneStab, zeichneGeschoss, zeichneTreffer, zeichneSchild, zeichneUhr, zeichneSpur, zeichneSterne, zeichneWelle } from './waffenbild.js';

export const START_HERZEN = 6;          // in halben Herzen: 6 = 3 Herzen
export const SCHWERT_DAUER = 0.2;       // Sekunden pro Schlag (der dritte Kombo-Schlag dauert etwas länger)
export const KOMBO_FENSTER = 0.38;      // so lange nach einem Schlag zählt der nächste Druck als Kombo
export const ZIEL_WEITE = 2.8;          // Auto-Aim des Schwerts: so weit sucht es nach Gegnern (in jeder Richtung)
export const ZAUBER_WEITE = 7;          // Auto-Aim der Arkankugel
export const FELS_WEITE = 6;            // Auto-Aim des Felsbrockens
export const ZAUBER_PAUSE = 0.26;        // Magier: so schnell hintereinander fliegen Arkankugeln
export const KUGEL_TEMPO = 11;
export const SUCH_DREHUNG = 3;          // so schnell dreht eine verfolgende Kugel nach (Bogenmaß je Sekunde)
export const HITZE_GRENZE = 5;          // A-Dauerfeuer: ab so vielen Drücken kurz hintereinander wird es langsamer          // Felder pro Sekunde
export const FELS_DAUER = 0.5;          // Flugzeit des Felsbrockens
export const FELS_RADIUS = 1.6;
export const SPRINT_LADEN = 1.0;        // Sprintschlag: so lange lädt er auf (laufen, A tippen, beim zweiten Mal halten)
export const SPRINT_DAUER = 0.3;
export const SPRINT_PAUSE = 0.9;        // Krieger: so oft geht der Sprintangriff (B antippen beim Laufen)
export const BLINK_PAUSE = 0.55;        // Magier: so oft geht der Arkansprung
export const WIRBEL_LADEN = 0.65;       // so lange A halten, bis die Wirbelattacke bereit ist
export const WIRBEL_DAUER = 0.42;
export const UNVERWUNDBAR = 1.0;        // nach einem Treffer kurz unverwundbar (Figur blinkt)
export const GEGNER_KP = 2;
export const BOSS_KP = 10;
export const FUND_DAUER = 10;           // so lange liegt ein Fund, bevor er verschwindet
export const ZAUBER_DAUER = 0.45;       // so lange glüht der Stab des Magiers, bevor die Kugel fliegt (Zeit zum Ausweichen)
const SCHWERT_REICHWEITE = 1.25;        // Felder ab Körpermitte
const SCHWERT_WINKEL = 1.25;            // halber Bogen in Bogenmaß (gut 70° zu jeder Seite)
const WIRBEL_REICHWEITE = 1.55;
const REIBUNG = 10;                     // wie schnell ein Rückstoß abklingt
const SCHNEIDBAR = { G: '.', u: '.' };  // hohes Gras und Büsche werden zu kurzem Gras (bis man die Karte wieder betritt)
const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const WINKEL = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const ACHT = ['right', 'down-right', 'down', 'down-left', 'left', 'up-left', 'up', 'up-right'];

/** Winkel (Bogenmaß) in eine der 8 Blickrichtungen. */
export const richtung8 = (w) => ACHT[((Math.round(w / (Math.PI / 4)) % 8) + 8) % 8];
/** Winkel in eine der 4 Hauptrichtungen (für Türen, Ansprechen und Rätsel). */
export const richtung4 = (w) => ['right', 'down', 'left', 'up'][((Math.round(w / (Math.PI / 2)) % 4) + 4) % 4];
/** Blickwinkel der Figur (8 Richtungen, wenn sie schräg läuft). */
export function blickWinkel(p) {
  const d8 = p.dir8 && p.dir8.includes(p.dir) ? p.dir8 : p.dir;
  return ACHT.indexOf(d8) * (Math.PI / 4);
}

/** Wie gefährlich eine Gegend ist (1..5): aus dem Weltbuch (data/world/weltbuch.js), sonst aus der Stufe der früheren wilden Monster. */
export function gefahr(map) {
  const w = weltVon(map?.id);
  if (w?.gefahr) return w.gefahr;
  const l = Object.values(map?.encounters ?? {}).flat().map((e) => e?.max).filter(Number.isFinite);
  const lv = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 5;
  return Math.max(1, Math.min(5, 1 + Math.floor(lv / 16)));
}

/** Gegnerarten: Werte, die man leicht nachstellen kann. */
export const GEGNER_ARTEN = {
  schatten: { kp: 2, tempo: 1.9, schaden: 1, farbe: '#4a3a6a', augen: '#ffe060', stoss: true },   // stoss: holt aus und springt dich an
  hopser: { kp: 2, tempo: 5.2, schaden: 1, farbe: '#3a5a6a', augen: '#a0ffe0' },
  spucker: { kp: 2, tempo: 1.3, schaden: 1, farbe: '#6a3a4a', augen: '#ff9a60' },
  boss: { kp: BOSS_KP, tempo: 0.9, schaden: 2, farbe: '#4a3a6a', augen: '#ff5050', gross: 2, name: 'Knochenritter' },
  geist: { kp: 3, tempo: 2.2, schaden: 1, farbe: '#5a6aa0', augen: '#a0f0ff' },                // Nachtgeist: schwebt im Bogen auf dich zu (nachts draußen, im Dungeon)
  // Familien aus dem Weltbuch (6a): wie = verhält sich wie diese Art (Bilder: src/abenteuer/tierbild.js)
  spinne: { kp: 2, tempo: 5.8, schaden: 1, wie: 'hopser', name: 'Riesenspinne' },              // springt dich an
  wolf: { kp: 2, tempo: 3.1, schaden: 1, stoss: true, wie: 'schatten', name: 'Schattenwolf' },  // schnell, setzt zum Sprung an
  ork: { kp: 2, tempo: 1.5, schaden: 1, stoss: true, wie: 'schatten', name: 'Ork' },            // langsam, zäh, schlägt hart
  goblin: { kp: 2, tempo: 1.9, schaden: 1, wie: 'spucker', name: 'Goblin' },                    // wirft Speere aus der Ferne
  // Bosse im Dungeon der zehn Kammern (data/maps/dungeon.js)
  flammenschaedel: { kp: 60, tempo: 1.2, schaden: 2, gross: 2, boss: true, name: 'Ignar, der Flammenschädel' },
  daemonenfuerst: { kp: 140, tempo: 1.35, schaden: 3, gross: 2, boss: true, name: 'Vorgrimm, Fürst der Kammern' },
};

/** Zustände der Gegner kurz für die Leitung (Mitspieler sieht dieselben Bewegungen). */
const RICHTUNGEN = ['up', 'down', 'left', 'right'];
const DUNKEL_HUD = '#1d1a2e';
const LEER_WERTE = { herzen: 0, schutz: 0, tempo: 0, gier: 0, heil: 0, dornen: 0, staerke: 0 };

export class Abenteuer {
  /**
   * @param {object} flags            Spielstand-Merker; hier liegen die Herzen (flags.herzen = { max, hp })
   * @param {(n:number)=>void} onGeld Münzen aufgehoben
   * @param {()=>void} onTod          alle Herzen weg
   * @param {(art:string)=>void} ton  Geräusch: 'schlag' | 'wirbel' | 'bereit' | 'treffer' | 'aua' | 'fund' | 'gras' | 'weg' | 'schuss' | 'ansturm' | 'boss'
   * @param {()=>number} zufall       Zufallszahl 0..1 (Tests können sie festlegen)
   */
  constructor({ flags, onGeld = () => {}, onTod = () => {}, ton = () => {}, zufall = Math.random }) {
    this.flags = flags;
    flags.herzen ??= { max: START_HERZEN, hp: START_HERZEN };
    this.onGeld = onGeld;
    this.onTod = onTod;
    this.ton = ton;
    this.zufall = zufall;
    this.onBoss = null;
    this.onTruhe = null;          // (stufe) => void: eine Welt-Truhe geöffnet (game.js verteilt die Beute)
    this.onGegnerWeg = null;      // (id) => void: Gegner besiegt (für den Mitspieler am selben Ort)
    this.zyklus = null;           // () => Nummer des 20-Minuten-Abschnitts: gleiche Truhen und Gegner für beide Spieler
    this.onContainer = null;
    this.onHerzteil = null;       // (ganzesHerz: boolean, teile: number) => void
    this.gegner = [];
    this.kugeln = [];             // Geschosse der Spucker
    this.geschosse = [];          // eigene: Arkankugeln und Felsbrocken des Magiers
    this.zahlen = [];             // Schadenszahlen, die kurz aufsteigen
    this.ringe = [];              // Stoßwellen bei Treffern
    this.blitze = [];             // Blitz springt über: Linie zwischen zwei Gegnern
    this.effekte = [];
    this.yWirk = [];              // laufende Y-Angriffe (src/abenteuer/waffenangriffe.js)
    this.neben = [];              // Bumerangs, Bannrunen (src/abenteuer/nebenwaffen.js)            // große Stufen-Effekte (Himmelsklinge, Feuerwelle, Sternenherz …), siehe stufen.js
    this.blitzlicht = 0;          // weißer Bildblitz (0..1)
    this.dunkel = 0;              // Bild abdunkeln, während sich ein Meister-Angriff aufbaut
    this.combo = null;            // { n, t }: letzter Kombo-Schlag
    this.wurf = null;             // Magier: Arm-Animation beim Zaubern { t, winkel }
    this.zauberPause = 0;
    this.zauberPuffer = false;
    this.aHalt = 0;
    this.funde = [];
    this.teilchen = [];
    this.schlag = null;           // { t, dir, art: 'hieb' | 'wirbel', getroffen: Set }
    this.laden = null;            // A gehalten nach dem Schlag: { t, bereit }
    this.unverwundbar = 0;
    this.schub = { x: 0, y: 0 };  // Rückstoß der Figur (Felder pro Sekunde)
    this.stopp = 0;               // Treffer-Stopp (kurz anhalten, fühlt sich wuchtig an)
    this.wackeln = 0;
    this.time = 0;
    this._spieler = null;
    this.felder = [];             // Runenfelder des Dämonenfürsten: explodieren nach kurzer Zeit
    this.runen = [];              // leuchtende Runenkreise (Meteor-Einschlag, Bosszauber)
    this.nacht = null;            // () => 0..1: wie dunkel es draußen ist (nachts mehr und stärkere Gegner)
    this.dgLeer = null;           // (map) => true: diese Kammer ist in diesem Lauf schon leer gekämpft
    this.onDgTruhe = null;        // (fund, eigene) => void: Schatztruhe hinter dem Dämonentor angefasst
    this.netz = null;             // { rolle(): 'host'|'gast'|null, partner(): [x,y]|null, senden(art, daten) }: zu zweit am selben Ort
    this._w = LEER_WERTE;
    this._lageT = -9;
    this._lageZeit = 0;
    this._rufZahl = 0;
  }

  get herzen() { return this.flags.herzen; }

  /** Gewählte Klasse ('krieger' oder 'magier', Runenstein im Heimatdorf). */
  klasse() { return this.flags.klasse === 'magier' ? 'magier' : 'krieger'; }

  /** Stufe einer Fähigkeit (1..20, aufgewertet beim Schmied oder Zauberer; 20 = Meisterstufe). */
  kraft(id) { return Math.min(20, Math.max(1, this.flags.kraft?.[id] ?? 1)); }

  /** Reichweite von Schlag und Rundumschlag (wächst mit der Stufe). */
  _schlagWeite(wirbel, dritter = false) {
    const ks = this.kraft('schlag'), kw = this.kraft('wirbel');
    return (wirbel ? WIRBEL_REICHWEITE + (kw >= 3 ? 0.35 : 0) + wachstum(kw) * 0.6 : SCHWERT_REICHWEITE + (dritter ? 0.2 : 0) + wachstum(ks) * 0.35) + (this.waffe().reich ?? 0);
  }

  /** Wie weit Sprintschlag oder Arkansprung tragen. */
  _sprintWeite(id) {
    const st = this.kraft(id);
    return id === 'sprung' ? 3 + wachstum(st) * 2 : Math.min(6.5, [0, 3.5, 4.5, 5.5][altStufe(st)] + wachstum(st) * 1);
  }

  /** Wie lange der Schild hält (5 Sekunden, bis 7 auf Stufe 20). */
  _schildDauer() { return SCHILD_DAUER + wachstum(this.kraft('schild')) * 2; }

  /** So lange A halten, bis Rundumschlag (Krieger) oder Felswurf (Magier) bereit ist. */
  _ladeZeit(magier) {
    const st = this.kraft(magier ? 'fels' : 'wirbel');
    return WIRBEL_LADEN * (magier ? 1 : st >= 3 ? 0.65 : 1) * (1 - wachstum(st) * 0.3);
  }

  /** Ausgerüstete Waffe der aktuellen Klasse. */

  waffe() {
    const k = this.klasse();
    const id = this.flags.waffe?.[k];
    const w = WAFFEN[id]?.klasse === k ? { id, ...WAFFEN[id] } : { id: START_WAFFE[k], ...WAFFEN[START_WAFFE[k]] };
    const plus = this.flags.waffenPlus?.[w.id] ?? 0;                     // doppelt gefunden: stärker
    if (plus) w.bonus = (w.bonus ?? 0) + plus;
    const stil = kunstVon(w.id);                                        // eigenes Aussehen, eigene Spur, eigene Kugel (data/abenteuer/waffenkunst.js)
    w.kunstForm = stil.form; w.geschossForm = stil.geschoss; w.spur = stil.spur; w.zauberArt = stil.zauber;   // zauber: Stacheln, Blitz, Strahl, Lache (src/abenteuer/zauberarten.js)
    return w;
  }

  /** Bonus-Schaden: Waffe plus Schwert aus der Schmiede. */
  _bonus() { return (this.waffe().bonus ?? 0) + (this.staerke?.() ?? 0) + (this._w.staerke ?? 0); }

  /** Alle Herzen wieder voll (Pflegehaus, Gasthof, Aufwachen). */
  heilen() { this.herzen.hp = this.herzen.max; }

  /** Zu zweit wiederbelebt: aufstehen mit zwei Herzen, kurz unverwundbar. */
  beleben() {
    if (!this.ohnmacht) return;
    this.ohnmacht = null;
    this.herzen.hp = Math.min(this.herzen.max, 4);
    this.unverwundbar = 2;
    const p = this._spieler;
    if (p) { this._heilFunken(p); for (let i = 0; i < 3; i++) this.ringe.push({ x: p.fx + 0.5, y: p.fy + 0.6, t: -i * 0.1, dauer: 0.45, gross: 1 + i * 0.5, farbe: i % 2 ? '#ffffff' : '#9affc0' }); }
    this.ton('kombo');
  }

  /** Steht man neben dem liegenden Mitspieler? (partnerLiegt = seine Mitte, gesetzt von game.js) */
  _belebeNah(world) {
    const q = this.partnerLiegt;
    if (!q || this.ohnmacht) return false;
    const [px, py] = this._mitte(world.p);
    return Math.hypot(px - q[0], py - q[1]) < 1.6;
  }

  /** Neue Karte betreten: Gegner verteilen, alte Funde weg. */
  neueKarte(world) {
    for (const g of this.gegner ?? []) if (g.waechter && g.kp > 0) (this.flags.waechter ??= {})[g.waechter] = { kp: g.kp, t: Date.now() };   // Wächter merkt sich sein Leben und heilt langsam (10 % je Stunde)
    this._spieler = world.p;
    this._trefferPuffer = [];                                             // Treffer der alten Karte nicht mehr schicken
    this.gegner = [];
    this.kugeln = [];
    this.geschosse = [];
    this.zahlen = [];
    this.ringe = [];
    this.blitze = [];
    this.effekte = [];
    this.yWirk = [];              // laufende Y-Angriffe (src/abenteuer/waffenangriffe.js)
    this.neben = [];              // Bumerangs, Bannrunen (src/abenteuer/nebenwaffen.js)
    this.blitzlicht = 0;
    this.dunkel = 0;
    this.dunkelT = 0; this.grau = 0; this.sterneT = 0; this.himmelRiss = 0;   // Meister-Moment nicht in die neue Karte mitnehmen
    this.kunstHimmel = null; this.banner = null; this.wurf = null;
    this.funde = [];
    this.teilchen = [];
    this.felder = [];
    this.runen = [];
    this.schlag = null;
    this.laden = null;
    this.schub = { x: 0, y: 0 };
    const m = world.map;
    this._stufe = m.dg ? m.dg.stufe ?? 1 : gefahr(m);
    this._ws = m.dg ? KAMMER_WS(m.dg.kammer) : weltstufe(m.id, false, Math.min(6, gefahr(m) + 1));   // Weltstufe (Weltbuch 10c): Leben, Schaden, Münzen
    this._muenzFaktor = m.dg?.kammer ? 1 + m.dg.kammer * 0.5 : 1;        // Dungeon: Münzen sind mehr wert, tiefer noch mehr
    this._lageT = -9;
    this._rufZahl = 0;
    for (const h of HERZTEILE) {                                          // Herzteile liegen, bis man sie aufhebt
      if (h.map === m.id && !this.flags.taken?.[h.id]) this.funde.push({ x: h.x, y: h.y, art: 'herzteil', id: h.id, t: 0 });
    }
    if (m.boss && !this.flags.set?.[m.boss.flag] && (!m.boss.nach || this.flags.set?.[m.boss.nach])) {   // Story-Bosse erst, wenn die Geschichte so weit ist
      const [bx, by] = m.boss.x != null ? [m.boss.x, m.boss.y] : this._fernsterPlatz(world);   // Akt-Bosse: weit weg von den Türen
      const b = this._neu(m.boss.art ?? 'boss', bx, by);
      if (m.boss.name) b.name = m.boss.name;
      if (m.boss.treffer) b.kp = b.kpMax = bossLeben(this._ws, m.boss.treffer);   // z. B. der Glockenherr hält länger durch
      this.gegner.push(b);
    }
    const leer = !!this.dgLeer?.(m);                                     // Dungeon: in diesem Lauf schon besiegt
    if (m.dgBoss && !leer) {
      const b = this._neu(m.dgBoss.art, m.dgBoss.x, m.dgBoss.y, m.gegnerStufe ?? 1);
      b.id = `${m.id}:boss`;
      this.gegner.push(b);
    }
    if (m.gegner) {                                                       // Dungeons: Gegner stehen an festen Plätzen
      if (leer) return;
      m.gegner.forEach((g, i) => {
        const [x, y, art, elite] = Array.isArray(g) ? g : [g.x, g.y, g.art, g.elite];
        if (blockiert(world, x, y, true)) return;
        const e = this._neu(art ?? 'schatten', x, y, m.gegnerStufe ?? 1);
        e.id = `${m.id}:g${i}`;                                           // feste Nummer: beide Spieler meinen denselben Gegner
        if (elite) { e.elite = true; e.kp = e.kpMax = gegnerLeben(e.art, e.ws, true); }
        this.gegner.push(e);
      });
      return;
    }
    const wb = weltVon(m.id);
    if (!m.dg) this._waechter(world);                                    // Wächter (auch auf ruhigen Karten)
    if (this.prologNacht(m.id)) {                                         // Prolog: die Nacht der Knochen in Hollerbrunn
      for (const [art, x, y] of PROLOG_NACHT.gegner) { const g = this._neu(art, x, y, 1, 1); g.id = `${m.id}:p${x}:${y}`; this.gegner.push(g); }
      return;
    }
    if (SICHERE_ORTE.has(m.id) || istSicher(m.id) || (!wb && (m.fly || DOERFER.has(m.id)))) return;   // Zufluchten und Außenposten: keine Gegner (Weltbuch)
    const z = this.zyklus?.();
    const rnd = z != null ? gesaet(`${m.id}:${z}`) : this.zufall;      // gesät: beide Spieler sehen dieselben Gegner und Truhen
    const felder = [];
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) {
        if (!TILE_INFO[world.charAt(x, y)]?.encounter) continue;          // Gegner wohnen dort, wo früher wilde Monster waren
        if (blockiert(world, x, y, true)) continue;
        felder.push([x, y]);
      }
    }
    if (wb && felder.length < 20) {                                       // verlassene Dörfer und Ruinen: Gegner auch auf dem Boden zwischen den Häusern
      for (let y = 1; y < world.h - 1; y++) {
        for (let x = 1; x < world.w - 1; x++) {
          const t = world.tileAt(x, y);
          if (!t || t.solid || t.requires || t.hazard || t.slide || t.push || t.ledge || t.encounter) continue;
          if (m.warps?.[`${x},${y}`] || m.interact?.[`${x},${y}`] || blockiert(world, x, y, true)) continue;
          if ((x + y) % 3) continue;                                     // nicht jedes Feld, sonst stehen sie dicht an dicht
          felder.push([x, y]);
        }
      }
    }
    const nacht = (this.nacht?.() ?? 0) > 0.5 && !m.indoor && !m.cave;   // nachts: mehr Kreaturen, stärker, Nachtgeister
    const stufe = Math.min(6, gefahr(m) + (nacht ? 1 : 0));              // weiter draußen: mehr und stärkere Gegner
    const n0 = Math.min(6 + Math.round(stufe * 1.5), Math.round(felder.length / (34 - stufe * 3)) + (felder.length ? 2 : 0));   // draußen mehr los als früher
    const n = nacht ? Math.round(n0 * 1.6) + 1 : n0;
    const arten = [...this._artenFuer(m, stufe), ...(nacht ? ['geist', 'geist', 'geist'] : [])];   // Weltbuch 6a: Region und Ortstext bestimmen, wer dort lebt
    let eliten = 0;
    for (let i = 0; i < n && felder.length; i++) {
      const [x, y] = felder.splice(Math.floor(rnd() * felder.length), 1)[0];
      const art = arten[Math.floor(rnd() * arten.length)];
      if (Math.abs(x - world.p.x) + Math.abs(y - world.p.y) < 6) continue;   // nicht direkt neben dir
      const g = this._neu(art, x, y, stufe, this._ws + (nacht ? 1 : 0));   // nachts eine Weltstufe mehr
      g.id = `${m.id}:${i}`;
      const eliteFrei = eliten < (nacht ? 2 : 1) && this.flags.eliteWeg?.[g.id] !== z;   // Weltbuch 6b: 1–2 je Karte, besiegt bleibt besiegt bis zum nächsten Abschnitt
      if (eliteFrei && rnd() < (0.06 + stufe * 0.02) * (nacht ? 1.5 : 1)) { eliten++; g.elite = true; g.kp = g.kpMax = gegnerLeben(g.art, g.ws, true); }   // Elite: goldener Schimmer, zäh, lässt eine Silbertruhe fallen
      this.gegner.push(g);
    }
    const T = SKELETT_TRUPP;                                             // Skelett-Trupp: drei Skelette stehen zusammen
    if (felder.length >= T.abFeldern && rnd() < (nacht ? T.nachtChance : T.chance)) {
      const [x0, y0] = felder[Math.floor(rnd() * felder.length)];
      if (Math.abs(x0 - world.p.x) + Math.abs(y0 - world.p.y) >= 8) {
        const nah = felder.filter(([x, y]) => Math.abs(x - x0) + Math.abs(y - y0) <= 2).slice(0, T.arten.length);   // eng beieinander im Gras
        T.arten.forEach((art, j) => {
          if (!nah[j]) return;
          const [x, y] = nah[j];
          const g = this._neu(art, x, y, stufe, this._ws + (nacht ? 1 : 0));
          g.id = `${m.id}:trupp${j}`;
          this.gegner.push(g);
        });
      }
    }
    this._rudel(m);                                                      // Wolfsrudel: einer ist der Alpha
    if (z != null && m.encounters && !m.indoor && !this.flags.truhen?.[m.id]?.includes?.(z)) this._truheSetzen(world, gesaet(`truhe:${m.id}:${z}`), z, stufe);
  }

  /** Alle 20 Minuten liegt draußen eine neue Truhe an einem neuen Platz (für beide Spieler derselbe). */
  _truheSetzen(world, rnd, z, stufe) {
    const plaetze = [];
    for (let y = 2; y < world.h - 2; y++) {
      for (let x = 2; x < world.w - 2; x++) {
        const t = world.tileAt(x, y);
        if (!t || t.solid || t.requires || t.hazard || t.slide || t.push || t.ledge) continue;
        if (world.map.warps?.[`${x},${y}`] || world.map.interact?.[`${x},${y}`] || world.npcAt?.(x, y)) continue;
        if (blockiert(world, x, y, true)) continue;
        if (Math.abs(x - world.p.x) + Math.abs(y - world.p.y) < 5) continue;
        plaetze.push([x, y]);
      }
    }
    if (!plaetze.length) return;
    const [x, y] = plaetze[Math.floor(rnd() * plaetze.length)];
    this.funde.push({ x, y, art: 'truhe', z, stufe, sorte: truheSorte(stufe, rnd), t: 0 });
  }

  /** Der Mitspieler hat einen Gegner besiegt: hier auch verschwinden lassen. Beim Boss gilt er für beide als besiegt (Beute für jeden). */
  entfernen(world, id) {
    const g = this.gegner.find((x) => x.id === id || (x.boss && id === 'boss'));   // Bosse heißen auf der Leitung einfach 'boss'
    if (!g) return;
    if (g.boss) { this._gegnerGetroffen(world, g, 999, 0, 0, { nach: true, fern: true }); return; }
    this.gegner.splice(this.gegner.indexOf(g), 1);
    const [f1, f2] = ZERFALL[g.art] ?? ['#5a4a7a', '#5a4a7a'];
    this._wolke(g.fx, g.fy, f1, 7);
    this._wolke(g.fx, g.fy, f2, 5);
  }

  _neu(art, x, y, stufe = 1, ws = this._ws ?? 1) {
    const a = GEGNER_ARTEN[art];
    const boss = art === 'boss' || !!a.boss;
    const kp = boss ? bossLeben(ws) : gegnerLeben(art, ws);              // Weltbuch 10c: wächst mit der Weltstufe
    return { art, boss, fx: x, fy: y, vx: 0, vy: 0, kp, kpMax: kp, stufe, ws, aua: 0, benommen: 0, cool: 0.6 + this.zufall() * 1.2, dir: 'down', hoch: 0, zustand: 'ruhe', t: 0, id: `${art}${x}_${y}_${Math.floor(this.zufall() * 1e6)}` };
  }

  /** Schaden eines Gegners an dir (halbe Herzen): weiter draußen trifft es härter. */
  /** Welche Arten auf dieser Karte leben: Region (data/abenteuer/gegner.js) plus Wörter aus dem Ortstext. Ohne Weltbuch: die alten Arten. */
  _artenFuer(m, stufe) {
    const wb = weltVon(m.id);
    const alt = stufe >= 3 ? ['schatten', 'schatten', 'hopser', 'spucker', 'spucker'] : ['schatten', 'schatten', 'hopser', 'spucker'];
    if (!wb || m.dg) return alt;
    const l = [...(GEBIET_GEGNER[wb.region] ?? alt)];
    for (const [re, dazu] of WORT_GEGNER) if (re.test(wb.text ?? '')) l.push(...dazu);
    return l;
  }

  /** Rudel (Weltbuch 6a): Auf Karten mit Rudel oder Alpha wird der erste Wolf zum Alpha (Elite, dunkles Fell, rote Augen). */
  _rudel(m) {
    if (!RUDEL_WORT.test(weltVon(m.id)?.text ?? '')) return;
    let w = this.gegner.find((g) => g.art === 'wolf' && !g.boss);
    if (!w) {                                                            // kein Wolf dabei: einer der Gegner wird zum Wolf
      const g = this.gegner.find((x) => !x.boss);
      if (!g) return;
      w = this._neu('wolf', g.fx, g.fy, g.stufe, g.ws);
      w.id = g.id;
      this.gegner.splice(this.gegner.indexOf(g), 1, w);
    }
    w.alpha = true; w.elite = true; w.name = 'Alpha';
    w.kp = w.kpMax = gegnerLeben('wolf', w.ws, true);
  }

  /** Der Alpha ist gefallen: Die anderen Wölfe fliehen (verschwinden in einer Staubwolke). */
  _rudelFlieht() {
    const weg = this.gegner.filter((g) => g.art === 'wolf' && !g.boss);
    for (const g of weg) { this._wolke(g.fx, g.fy, '#5c5c6a', 6); this.gegner.splice(this.gegner.indexOf(g), 1); }
    if (weg.length) { const p = this._spieler; this.zahlen.push({ x: (p?.fx ?? 0) + 0.5, y: (p?.fy ?? 0) - 0.9, n: 'Das Rudel flieht!', t: 0, farbe: '#ffe8a0', vx: 0 }); }
  }

  /** Wächter (Weltbuch 6c): steht am Ort weit weg von allen Eingängen. Heilt nicht, wenn du gehst; besiegt bleibt besiegt. */
  _waechter(world) {
    const wa = WAECHTER_AUF[world.map.id];
    if (!wa || this.flags.waechter?.[wa.id]?.tot) return;
    const [x, y] = this._fernsterPlatz(world);
    if (x == null) return;
    const b = this._neu('boss', x, y, 5, wa.ws);
    b.kp = b.kpMax = bossLeben(wa.lebenWs ?? Math.min(wa.ws, wa.akt + 1), WAECHTER_TREFFER);   // Leben nach der Ausrüstung seines Akts, Schaden nach ws
    const alt = this.flags.waechter?.[wa.id];
    if (alt?.kp > 0) b.kp = Math.min(b.kpMax, Math.round(alt.kp + b.kpMax * 0.1 * Math.max(0, (Date.now() - (alt.t ?? Date.now())) / 3600000)));
    b.name = wa.name; b.waechter = wa.id; b.id = `${world.map.id}:waechter`;
    this.gegner.push(b);
    this.onWaechterDa?.(wa);
  }

  /** Begehbares Feld, das am weitesten von allen Ein- und Ausgängen der Karte weg ist. */
  _fernsterPlatz(world) {
    const tueren = Object.keys(world.map.warps ?? {}).map((k) => k.split(',').map(Number));
    let best = [null, null], weit = -1;
    for (let y = 2; y < world.h - 2; y++) {
      for (let x = 2; x < world.w - 2; x++) {
        const t = world.tileAt(x, y);
        if (!t || t.solid || t.requires || t.hazard || t.slide || t.push || t.ledge || blockiert(world, x, y, true)) continue;
        const d = Math.min(99, ...tueren.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y)));
        if (d > weit) { weit = d; best = [x, y]; }
      }
    }
    return best;
  }

  /** Glockenschlag: Tote brechen um dich herum aus dem Boden (4 bis 7 Felder weit). Gibt die Zahl zurück. */
  glockenschlag(world) {
    const p = world.p, plaetze = [];
    for (let y = p.y - 7; y <= p.y + 7; y++) {
      for (let x = p.x - 7; x <= p.x + 7; x++) {
        const d = Math.abs(x - p.x) + Math.abs(y - p.y);
        const t = world.tileAt(x, y);
        if (d < 4 || d > 7 || !t || t.solid || t.requires || t.hazard || t.ledge || blockiert(world, x, y, true)) continue;
        plaetze.push([x, y]);
      }
    }
    let n = 0;
    for (let i = 0; i < 4 && plaetze.length; i++) {
      const [x, y] = plaetze.splice(Math.floor(this.zufall() * plaetze.length), 1)[0];
      const g = this._neu(i % 2 ? 'hopser' : 'schatten', x, y, this._stufe ?? 1, (this._ws ?? 1) + 1);
      g.id = `${world.map.id}:glocke${this.time.toFixed(1)}:${i}`;
      this.gegner.push(g);
      this._wolke(x, y, '#6a5a4a', 8);
      n++;
    }
    this.wackeln = Math.max(this.wackeln, 0.7);
    this.ton('boss');
    return n;
  }

  /** Läuft gerade die Nacht der Knochen auf dieser Karte? */
  prologNacht(id) { return id === PROLOG_NACHT.karte && !!this.flags.set?.[PROLOG_NACHT.von] && !this.flags.set?.[PROLOG_NACHT.bis]; }

  _gegnerSchaden(g) { return gegnerSchaden(g.art, g.ws ?? this._ws, { elite: g.elite, boss: g.boss }); }

  /** Schaden einer feindlichen Zauberkugel (halbe Herzen), wächst mit der Weltstufe. */
  _kugelSchaden() { return gegnerSchaden('spucker', this._ws); }

  /** A gedrückt und vor dir ist nichts zum Reden: Schwertschlag (Krieger) oder Arkankugel (Magier). */
  schwert(world) {
    if (world.p.sprung || world.p.rutsch || this.sprint || this.schild || this.ohnmacht) return;
    if (this._belebeNah(world)) return;                                  // neben dem liegenden Mitspieler: A = wiederbeleben
    const doppel = this.time - (this._aT ?? -9) < 0.32;
    this._aT = this.time;
    const v = this._v ?? { x: 0, y: 0 };
    if (doppel && Math.hypot(v.x, v.y) > 0.5 && !world.map.dorf && !world.map.indoor && (this.stdPause ?? 0) <= 0) {   // beim Laufen 2× schnell A: Standardangriff der Waffe
      this._aT = -9;
      yAngriff(this, world, false);
      this.stdPause = Y_WERTE.stdPause;
      return;
    }
    if (this.klasse() === 'magier') { this._zauber(world); return; }
    if ((this.hiebPause ?? 0) > 0) return;                                // nach dem dritten Kombo-Schlag kurz durchatmen
    if (this.schlag) { if (this.schlag.art === 'hieb') this.schlag.nochmal = true; return; }   // gepuffert: der nächste Schlag kommt sofort danach
    const weiter = this.combo && this.time - this.combo.t < KOMBO_FENSTER;
    this._hieb(world, weiter ? this.combo.n + 1 : 1);
  }

  /** Ein Kombo-Schlag (1, 2, 3): zielt automatisch auf den nächsten Gegner vor dir und macht einen kleinen Ausfallschritt. */
  _hieb(world, n) {
    n = ((n - 1) % 3) + 1;
    const p = world.p;
    const [px, py] = this._mitte(p);
    const winkel = this._anvisieren(p, px, py, ZIEL_WEITE);              // zum nächsten Gegner drehen (sonst Blickrichtung)
    const ausfall = n === 3 ? 5 : 3;
    this.schub.x += Math.cos(winkel) * ausfall; this.schub.y += Math.sin(winkel) * ausfall;
    this.schlag = { t: 0, dir: p.dir, winkel, art: 'hieb', n, seite: n === 2 ? -1 : 1, getroffen: new Set(), stufe: this.kraft('schlag') };
    this.combo = { n, t: this.time };
    this.laden = null;
    this.aHitze = (this.aHitze ?? 0) + 1;
    if (n === 3) this.hiebPause = 0.16 * this._hitzeFaktor();              // Kombo zu Ende: kurze Pause, bei Dauerfeuer länger
    schlagStufe(this, world, n, winkel, px, py);                         // ab Stufe 5 Schwertwellen, Stufe 20 Himmelsklinge
    this.ton(n === 3 ? 'schlag3' : 'schlag');
  }

  /** A-Dauerfeuer: 1 = normal, bis 1,9 = deutlich langsamer, wenn man ununterbrochen hämmert. */
  _hitzeFaktor() { return 1 + Math.min(0.9, Math.max(0, (this.aHitze ?? 0) - HITZE_GRENZE) * 0.12); }

  /** Auto-Aim: der nächste lebende Gegner in Reichweite, egal in welcher Richtung. Gibt seine Mitte [x, y] zurück oder null. */
  _zielen(px, py, weite) {
    let best = null, nah = Infinity;
    for (const g of this.gegner) {
      if (!(g.kp > 0)) continue;                                          // nur lebende
      const [gx, gy] = this._mitte(g);
      const d = Math.hypot(gx - px, gy - py) - (g.boss ? 0.6 : 0);        // große Bosse: vom Rand aus gemessen
      if (d <= weite && d < nah) { nah = d; best = [gx, gy]; }
    }
    return best;
  }

  /**
   * Bei jedem Tastendruck neu: nächsten Gegner suchen und die Figur zu ihm drehen. Gibt den Winkel der Aktion zurück
   * (zum Gegner, sonst die Blickrichtung). Die Laufrichtung ändert sich nicht: solange die Aktion läuft, dreht laufe() die Figur nicht.
   */
  _anvisieren(p, px, py, weite) {
    const ziel = this._zielen(px, py, weite);
    if (!ziel) return blickWinkel(p);
    const winkel = Math.atan2(ziel[1] - py, ziel[0] - px);
    p.dir = richtung4(winkel); p.dir8 = richtung8(winkel);
    return winkel;
  }

  /** Magier: Arkankugel. Zu schnell gedrückt = gepuffert, sie fliegt, sobald es geht. */
  _zauber(world) {
    if (this.zauberPause > 0) { this.zauberPuffer = true; return; }
    const p = world.p;
    const [px, py] = this._mitte(p);
    const winkel = this._anvisieren(p, px, py, ZAUBER_WEITE);
    const w = this.waffe();
    const hx = px + Math.cos(winkel) * 0.55, hy = py - 0.1 + Math.sin(winkel) * 0.45;
    const st = this.kraft('kugel');
    const art = kugelArt(st);                                              // 1 bis 5 Kugeln, ab 5 verfolgen sie, ab 10 zerplatzen sie, ab 15 Kettenblitze
    if (!sternenherz(this, hx, hy, winkel) && !zauberWirken(this, world, hx, hy, winkel, w, st, art, 1 + stufenSchaden(st) + this._bonus(), 1 + wachstum(st) * 0.4 + (w.reich ?? 0) * 0.6)) {   // Meisterstufe: jeder vierte Zauber ist ein Sternenherz; manche Stäbe zaubern statt Kugeln Stacheln, Blitze, Strahlen oder Lachen
      const breite = art.n === 1 ? 0 : 0.14 + art.n * 0.05;
      const getroffen = new Set();                                         // jeder Gegner nur einmal je Zauber, auch bei mehreren Kugeln
      for (let i = 0; i < art.n; i++) {
        const a = winkel + (art.n === 1 ? 0 : -breite + (2 * breite * i) / (art.n - 1));
        this.geschosse.push({ art: 'kugel', x: hx, y: hy, vx: Math.cos(a) * KUGEL_TEMPO, vy: Math.sin(a) * KUGEL_TEMPO, t: 0, r: 0.3 + wachstum(st) * 0.22 + (w.reich ?? 0) * 0.5, schaden: 1 + stufenSchaden(st) + this._bonus(), element: w.element, farbe: w.farben, getroffen, such: art.such, platzt: art.platzt, kette: art.kette, stufe: st, rang: rangVon(st), spur: [], form: w.geschossForm, spurForm: w.spur });
      }
    }
    this.wurf = { t: 0, winkel };
    this.aHitze = (this.aHitze ?? 0) + 1;
    this.zauberPause = ZAUBER_PAUSE * this._hitzeFaktor();               // Dauerfeuer: langsamer
    this.zauberPuffer = false;
    this.schub.x -= Math.cos(winkel) * 1.5; this.schub.y -= Math.sin(winkel) * 1.5;   // kleiner Rückstoß
    for (let i = 0; i < 5; i++) {                                          // Funken an der Hand
      const a = winkel + (this.zufall() - 0.5) * 1.6;
      this.teilchen.push({ x: hx, y: hy, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, farbe: w.farben[1], t: 0, dauer: 0.16, fall: 0 });
    }
    this.ton('zauber', this.kraft('kugel'));
  }

  /** Magier, A losgelassen nach dem Aufladen: Felsbrocken fliegt im Bogen und schlägt ein. */
  _fels(world, meister = false) {
    const p = world.p;
    const [px, py] = this._mitte(p);
    const ziel = this._zielen(px, py, FELS_WEITE);
    const winkel = this._anvisieren(p, px, py, FELS_WEITE);
    const [zx, zy] = ziel ?? [px + Math.cos(winkel) * 3.5, py + Math.sin(winkel) * 3.5];   // kein Gegner: 3,5 Felder in Blickrichtung
    const st = this.kraft('fels');
    const art = felsArt(st);
    this.wurf = { t: 0, winkel, gross: true };
    if (meisterkunst(this, world, zx, zy, px, py, winkel, meister)) { this.ton('wurf'); return; }   // Meisterkunst der Waffe
    if (weltenbrecher(this, zx, zy, meister)) { this.ton('wurf'); return; }   // Holzstab: Weltenbrecher
    const radius = art.radius;
    const fels = (nx, ny, t0) => this.geschosse.push({ art: 'fels', vonX: art.meteor ? nx + 3.5 : px, vonY: art.meteor ? ny - 0.4 : py - 0.2, x: px, y: py, nachX: nx, nachY: ny, t: t0, radius, schaden: 3 + (st >= 3 ? 1 : 0) + stufenSchaden(st) + this._bonus(), element: this.waffe().element, farbe: this.waffe().farben, gross: altStufe(st), meteor: art.meteor, krater: art.krater, splitter: art.splitter, rang: rangVon(st), stufe: st });
    fels(zx, zy, 0);
    if (art.n >= 3) { fels(zx + Math.cos(winkel + 1.6) * 1.4, zy + Math.sin(winkel + 1.6) * 1.4, -0.12); fels(zx + Math.cos(winkel - 1.6) * 1.4, zy + Math.sin(winkel - 1.6) * 1.4, -0.24); }   // Meteorhagel
    if (art.n >= 5) { fels(zx + Math.cos(winkel) * 2, zy + Math.sin(winkel) * 2, -0.32); fels(zx - Math.cos(winkel) * 1.8, zy - Math.sin(winkel) * 1.8, -0.4); }
    this.ton('wurf');
  }

  /** Krieger: beim Schlag fliegen Teilchen in der Form der Waffe von der Klingenspitze (Flammen, Schneeflocken, Münzen …). */
  _schlagSpur(s, px, py, dt) {
    const spur = this.waffe().spur;
    if (!spur || Math.floor(s.t * 40) === Math.floor((s.t - dt) * 40)) return;
    const a0 = s.winkel ?? 0;
    let w;
    if (s.art === 'wirbel') w = a0 + Math.min(1, s.t / (s.dauer ?? WIRBEL_DAUER)) * Math.PI * 2.1 * (s.dreifach ? 3 : s.doppelt ? 2 : 1);
    else { const b = SCHWERT_WINKEL * (s.n === 3 ? 1.2 : 1), seite = s.seite ?? 1, k = Math.min(1, (s.t / (SCHWERT_DAUER * (s.n === 3 ? 1.3 : 1))) * 1.3); if (k >= 1) return; w = a0 - b * seite + 2 * b * seite * k; }
    const r = 1.05 + (this.waffe().reich ?? 0) * 0.6;
    spurTeilchen(this, px + Math.cos(w) * r, py + Math.sin(w) * r, spur, s.art === 'wirbel' ? 2 : 1, { tempo: 1.4, dauer: 0.35, streu: 0.2 });
  }

  /** Zu zweit: „Hilfe!“ über dem Liegenden, beim anderen ein Ring mit Fortschritt und „A halten“. */
  _belebenBild(ctx, world, T, camX, camY) {
    const schrift = (text, x, y, farbe) => {
      ctx.font = `bold ${Math.round(T * 0.4)}px "Trebuchet MS", Arial, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1d1a2e';
      for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ctx.fillText(text, x + ox, y + oy);
      ctx.fillStyle = farbe; ctx.fillText(text, x, y);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    };
    if (this.ohnmacht) {
      const p = world.p, x = (p.fx + 0.5) * T - camX, y = (p.fy - 0.4) * T - camY;
      schrift(`Hilfe! (${Math.ceil(this.ohnmacht.dauer - this.ohnmacht.t)})`, x, y, Math.floor(this.time * 3) % 2 ? '#ffb0b0' : '#ffffff');
    }
    const q = this.partnerLiegt;
    if (q) {
      const x = q[0] * T - camX, y = q[1] * T - camY, f = Math.min(1, (this.belebenT ?? 0) / 2);
      ctx.strokeStyle = '#9affc0'; ctx.lineWidth = Math.max(2, T * 0.08);
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(this.time * 6);
      ctx.beginPath(); ctx.ellipse(x, y + T * 0.2, T * 0.8, T * 0.4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      if (f > 0) { ctx.lineWidth = Math.max(3, T * 0.12); ctx.beginPath(); ctx.arc(x, y - T * 0.6, T * 0.35, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke(); }
      schrift(this._belebeNah(world) ? 'A halten: aufhelfen' : 'Hilf deinem Freund!', x, y - T * 1.2, '#9affc0');
    }
  }

  /** Farben des Stabs für Lade-Sog, Runenkreis und Einschlag (null = Holzstab, der behält Violett und Glut). */
  _stabFarben() {
    const w = this.waffe();
    return w.klasse === 'magier' && w.id !== 'holzstab' ? w.farben : null;
  }

  /** Magier lädt den Felswurf: Funken werden zur Hand gesogen, der Ton steigt, bereit = schneller Takt. */
  _ladeSog(px, py, dt) {
    const l = this.laden, lz = this._ladeZeit(true), f = Math.min(1, l.t / lz);
    const st = this.kraft('fels');
    const wf = this._stabFarben();                                         // eigene Stäbe laden in ihren Farben, der Holzstab wie bisher
    const farbe = l.meister ? ['#ffe27a', '#ffffff'] : wf ? [wf[0], wf[1]] : st >= 10 ? ['#ff8a30', '#ffd060'] : ['#b040ff', '#e8dcff'];
    l._sog = (l._sog ?? 0) + dt;
    while (l._sog > 1 / 50) {
      l._sog -= 1 / 50;
      const w = this.zufall() * Math.PI * 2, d = 1.6;
      this.teilchen.push({ x: px + Math.cos(w) * d, y: py - 0.5 + Math.sin(w) * d * 0.7, vx: -Math.cos(w) * 6, vy: -Math.sin(w) * 4.2, farbe: farbe[this.zufall() < 0.5 ? 0 : 1], t: 0, dauer: 0.25, fall: 0, hell: true });
    }
    l._takt = (l._takt ?? 0) + dt;
    const takt = l.bereit ? 0.05 : 0.07;
    if (l._takt >= takt) { l._takt = 0; this.ton('laden', l.bereit ? 1 : f); }
  }

  /** Runenkreis am Boden unter dem ladenden Magier (wächst mit der Ladung). */
  _ladeKreis(ctx, x, y, T, l, ladeZeit) {
    const f = Math.min(1, l.t / ladeZeit), st = this.kraft('fels');
    const wf = this._stabFarben();
    zeichneRunenkreis(ctx, x, y, T * (0.8 + 0.6 * f), { t: 0.3 + f, dauer: 99, farbe: l.meister ? '#ffd040' : wf ? wf[3] : st >= 10 ? '#ff6a20' : '#b040ff', time: this.time, runen: Math.min(20, 8 + Math.max(0, st - 5)), gegen: !!l.meister, hell: 0.6 + f * 0.6 });
  }

  /** Treffer-Stopp, höchstens 0,12 Sekunden je 0,3 Sekunden (sonst stocken schnelle Kombos). */
  _stoppen(n) {
    if (this.time - (this._stoppFenster ?? -9) > 0.3) { this._stoppFenster = this.time; this._stoppSumme = 0; }
    const rest = Math.max(0, 0.12 - (this._stoppSumme ?? 0));
    const neu = Math.min(n, rest);
    if (neu > this.stopp) { this._stoppSumme = (this._stoppSumme ?? 0) + neu - Math.max(0, this.stopp); this.stopp = neu; }
  }

  /** Kombo-Zähler: Treffer, die schnell aufeinander folgen. Bei 10, 25 und 50 gibt es eine Belohnung. */
  _kombo() {
    const k = this.kombo && this.time - this.kombo.t < 1.6 ? this.kombo : { n: 0 };
    k.n++; k.t = this.time; k.pop = 0.15;
    this.kombo = k;
    if (k.n >= 10 && k.n % 5 === 0) this.onKombo?.(k.n);
    if (k.n !== 10 && k.n !== 25 && k.n !== 50) return;
    const p = this._spieler;
    if (!p) return;
    const [px, py] = this._mitte(p);
    const st = this._stufe ?? 1, n = k.n === 50 ? 8 : k.n === 25 ? 5 : 3;
    for (let i = 0; i < n; i++) this.funde.push({ x: px - 0.5 + Math.cos(i * 1.3) * 1.2, y: py - 0.4 + Math.sin(i * 1.3) * 0.9, art: 'muenze', wert: Math.max(1, Math.round(st * (k.n / 10))), t: 0 });
    if (k.n >= 25 && (this._ws ?? 1) <= HERZ_BIS_WS) this.funde.push({ x: px - 0.5, y: py - 1.4, art: 'herz', t: 0 });   // später keine Gratis-Herzen
    this.ringe.push({ x: px, y: py, t: 0, dauer: 0.5, gross: 2.2, farbe: '#ffd040' });
    this.zahlen.push({ x: px, y: py - 1.2, n: `Kombo ×${k.n}!`, t: 0, farbe: '#ffd040', stark: true, meister: k.n >= 50, vx: 0, klein: !!this.kunstHimmel || this.ueberDemLicht() });   // in der Meisterkunst klein
    this.ton('kombo');
  }

  /** Serie: Gegner besiegt, ohne selbst getroffen zu werden. Ab 10 gibt es mehr Münzen. */
  serieBonus() { return (this.serie ?? 0) >= 25 ? 2 : (this.serie ?? 0) >= 10 ? 1.5 : 1; }
  _serieMeldung() {
    const p = this._spieler;
    if (!p) return;
    this.zahlen.push({ x: p.fx + 0.5, y: p.fy - 1, n: `Serie ${this.serie}! Münzen ×${String(this.serieBonus()).replace('.', ',')}`, t: 0, farbe: '#9affc0', stark: true, vx: 0 });
    this.ton('kombo');
  }

  /** Spieler blinkt nach einem Treffer. */
  sichtbar() { return this.unverwundbar <= 0 || Math.floor(this.unverwundbar * 14) % 2 === 0; }

  /** Kamera-Wackeln (Boss-Treffer): Versatz in Bildschirmpixeln. */
  wackel(T) {
    const r = this._ruck && this._ruck.t > 0 ? this._ruck : null;
    const rx = r ? r.x * r.k * T * (r.t / 0.09) : 0, ry = r ? r.y * r.k * T * (r.t / 0.09) : 0;
    if (this.wackeln <= 0) return [Math.round(rx), Math.round(ry)];
    const st = T * (this.wackeln * 0.25 + this.wackeln * this.wackeln * 0.8);   // wächst stärker als linear: kleine Treffer zittern, große beben
    return [Math.round(Math.sin(this.time * 90) * st + rx), Math.round(Math.cos(this.time * 70) * st + ry)];
  }

  /** Ein Bild weiter. Die Welt ruft das statt ihres Feld-für-Feld-Laufens auf. true = ein Feldwechsel hat etwas ausgelöst. */
  update(dt, world, input = null) {
    this._spieler = world.p;
    this._spielerWelt = world;
    this.time += dt;
    this._trefferSenden(dt);
    this.wackeln = Math.max(0, this.wackeln - dt);
    this.rotRand = Math.max(0, (this.rotRand ?? 0) - dt);
    if (this.herzPlatzt && (this.herzPlatzt.t += dt) > 0.4) this.herzPlatzt = null;
    if (this.kombo?.pop > 0) this.kombo.pop -= dt;
    if (this.stopp > 0) { this.stopp -= dt; blitzAbklingen(this, dt); return false; }   // der Bildblitz klingt auch im Stopp ab
    if (this._ruck?.t > 0) this._ruck.t -= dt;            // Treffer-Stopp: alles hält kurz an
    this.unverwundbar = Math.max(0, this.unverwundbar - dt);
    const p = world.p;
    if (this.ohnmacht) {                                                 // zu zweit umgefallen: liegen bleiben, bis der andere hilft
      this.ohnmacht.t += dt;
      if (this.ohnmacht.t >= this.ohnmacht.dauer || !this.zuZweit?.()) { this.ohnmacht = null; this.heilen(); this.onTod(); return false; }
      input = null;
    }
    if (this._belebeNah(world) && input?.isDown?.('a')) {                // A halten neben dem Liegenden: nach 2 Sekunden steht er wieder
      this.belebenT = (this.belebenT ?? 0) + dt;
      if (Math.floor(this.belebenT * 8) !== Math.floor((this.belebenT - dt) * 8)) this.teilchen.push({ x: this.partnerLiegt[0] + (this.zufall() - 0.5), y: this.partnerLiegt[1], vx: 0, vy: -1.6, farbe: '#9affc0', t: 0, dauer: 0.5, fall: -0.1, hell: true });
      if (this.belebenT >= 2) { this.belebenT = 0; this.onBeleben?.(); this.ton('kombo'); this.partnerLiegt = null; }
      const echt = input;                                                // nicht gleichzeitig zaubern oder laufen
      input = Object.assign(Object.create(echt), { isDown: (k) => (k === 'a' ? false : echt.isDown(k)), vec: { x: 0, y: 0 } });
    } else this.belebenT = 0;
    this._w = werte(this.flags);                                         // Rüstung und Waffe: Wirkungen für dieses Bild
    if (this._w.heil) {                                                  // Lebensstein: heilt langsam von selbst
      this._heilT = (this._heilT ?? 0) + dt;
      if (this._heilT >= this._w.heil) {
        this._heilT = 0;
        if (this.herzen.hp < this.herzen.max) { this.herzen.hp++; this._heilFunken(p); }
      }
    }
    const aura = this.waffe().aura;                                      // exotische Waffe: schimmernde Aura
    if (aura && Math.floor(this.time * 14) !== Math.floor((this.time - dt) * 14)) {
      const [ax, ay] = this._mitte(p);
      this.teilchen.push({ x: ax + (this.zufall() - 0.5) * 0.9, y: ay + (this.zufall() - 0.3) * 0.7, vx: 0, vy: -1.4, farbe: this.zufall() < 0.5 ? aura : '#ffffff', t: 0, dauer: 0.5, fall: -0.1 });
    }

    // --- Schwert, Wirbelattacke, Zauber ---
    const aGehalten = !!input?.isDown?.('a');
    const bGehalten = !!input?.isDown?.('b');
    const magier = this.klasse() === 'magier';
    const [px0, py0] = this._mitte(p);
    this._v = input?.vec ?? { x: 0, y: 0 };
    const steht = Math.hypot(this._v.x, this._v.y) < 0.2;
    this.aHalt = aGehalten ? this.aHalt + dt : 0;
    for (const g of this.gegner) if (g.ko > 0) g.ko -= dt;
    this.aHitze = Math.max(0, (this.aHitze ?? 0) - dt * 1.6);              // Dauerfeuer kühlt ab
    this.hiebPause = Math.max(0, (this.hiebPause ?? 0) - dt);

    // Schild (Krieger): stehen bleiben und B halten, höchstens 5 Sekunden, dann 1 Sekunde Pause. Laufen + B = rennen.
    this.schildPause = Math.max(0, (this.schildPause ?? 0) - dt);
    if (!bGehalten) this._bFrei = true;
    if (this.schild) {
      this.schild.t += dt;
      if (!bGehalten || !steht || this.schild.t >= this._schildDauer() || magier) {
        if (this.schild.t >= this._schildDauer()) this.ton('bereit');
        if (!magier) schildEnde(this, world, px0, py0);                    // ab 15 Druckwelle, Meisterstufe: Ägis der Götter
        this.schild = null; this.schildPause = SCHILD_PAUSE * (1 - wachstum(this.kraft('schild')) * 0.5);
      }
    } else if (!magier && bGehalten && steht && this._bFrei !== false && this.schildPause <= 0 && !this.schlag && !this.sprint && !this.sprintLaden && !p.sprung && !p.rutsch) {
      this.schild = { t: 0 };
      this._bFrei = false;                                               // nach dem Ende erst B loslassen, dann wieder
      this.laden = null;
      this.ringe.push({ x: px0, y: py0 - 0.1, t: 0, dauer: 0.25, gross: 0.9, farbe: '#a8e0ff' });
      this.ton('schild');
    }

    // B antippen beim Laufen: Magier springt (Arkansprung), Krieger macht den Sprintangriff auf den nächsten Gegner
    const kampfKarte = !world.map.dorf && !world.map.indoor;
    const bFrisch = bGehalten && !this._bWar;
    this._bWar = bGehalten;
    this.sprintPause = Math.max(0, (this.sprintPause ?? 0) - dt);
    if (bFrisch && !steht && kampfKarte && this.sprintPause <= 0 && !this.sprint && !this.schild && !p.sprung && !p.rutsch) {
      const winkel = Math.atan2(this._v.y, this._v.x);
      this.laden = null; this.sprintLaden = null;
      if (magier) this._sprintStart(world, winkel, 'blink'); else this._sprintAngriff(world, winkel);
      this.sprintPause = magier ? BLINK_PAUSE : SPRINT_PAUSE;
    }

    // Y: antippen = Nebenwaffe (Krieger: Bumerang, Magier: Bannrune, src/abenteuer/nebenwaffen.js),
    //    halten = Spezialangriff / Flächenzauber der Waffe (src/abenteuer/waffenangriffe.js)
    const yGehalten = !!input?.isDown?.('y');
    this.yPause = Math.max(0, (this.yPause ?? 0) - dt);
    this.ySpezPause = Math.max(0, (this.ySpezPause ?? 0) - dt);
    this.stdPause = Math.max(0, (this.stdPause ?? 0) - dt);             // Standardangriff (laufen + 2× A)
    if (yGehalten && !this._yWar && kampfKarte) this.yDruck = { t: 0, bereit: false };
    this._yWar = yGehalten;
    if (this.yDruck) {
      const yd = this.yDruck;
      const frei = !this.sprint && !this.schild && !p.sprung && !p.rutsch;
      if (yGehalten) {
        yd.t += dt;
        if (!yd.bereit && yd.t >= Y_WERTE.laden && this.ySpezPause <= 0) { yd.bereit = true; this.ton('bereit'); this.ringe.push({ x: px0, y: py0, t: 0, dauer: 0.3, gross: 1.3, farbe: this.waffe().farben[0] }); }
      } else {
        this.yDruck = null;
        if (frei && yd.bereit) { yAngriff(this, world, true); this.ySpezPause = Y_WERTE.spezPause; this.yPause = Math.max(this.yPause, 0.4); }
        else if (frei && yd.t < Y_WERTE.laden && this.yPause <= 0) this.yPause = nebenEinsatz(this, world);
        else if (frei) this.zahlen.push({ x: px0, y: py0 - 1, n: 'Noch nicht bereit', t: 0, farbe: '#c8c0e0', vx: 0 });
      }
    }

    // Sprintschlag (Krieger): A gehalten lassen = 1 Sekunde aufladen, dann los
    if (this.sprintLaden) {
      const sl = this.sprintLaden;
      if (!aGehalten || magier) this.sprintLaden = null;                  // zu früh losgelassen: kein Sprint
      else {
        sl.t += dt;
        if (!steht) sl.winkel = Math.atan2(this._v.y, this._v.x);
        p.dir = richtung4(sl.winkel); p.dir8 = richtung8(sl.winkel);
        if (Math.floor(sl.t * 20) !== Math.floor((sl.t - dt) * 20)) this.teilchen.push({ x: px0 - Math.cos(sl.winkel) * 0.4, y: py0 + 0.35, vx: -Math.cos(sl.winkel) * 2 + (this.zufall() - 0.5), vy: -1.5, farbe: '#d8c8a8', t: 0, dauer: 0.3, fall: 0.5 });
        if (!sl.bereitTon && sl.t > SPRINT_LADEN * 0.85) { sl.bereitTon = true; this.ton('bereit'); }
        if (sl.t >= SPRINT_LADEN) {                                       // los: auf den nächsten Gegner in Sprintweite, sonst in Laufrichtung
          this.sprintLaden = null;
          const ziel = this._zielen(px0, py0, this._sprintWeite('sprint') + 0.5);
          this._sprintStart(world, ziel ? Math.atan2(ziel[1] - py0, ziel[0] - px0) : sl.winkel, 'sprint');
        }
      }
    }
    if (this.sprint) this._sprintTick(world, dt);
    if (this.schlag) {
      const s = this.schlag;
      s.t += dt;
      this._treffe(world);
      this._schlagSpur(s, px0, py0, dt);
      const dauer = s.art === 'wirbel' ? s.dauer ?? WIRBEL_DAUER : SCHWERT_DAUER * (s.n === 3 ? 1.3 : 1);
      if (s.t >= dauer) {
        this.schlag = null;
        if (s.nochmal) this._hieb(world, s.n + 1);                           // schnell zweimal gedrückt: nahtlos weiter
        else if (s.art === 'hieb' && aGehalten) this.laden = { t: 0, bereit: false };   // A noch gehalten: aufladen
      }
    } else if (this.laden) {
      if (aGehalten) {
        this.laden.t += dt;
        if (magier) this._ladeSog(px0, py0, dt);                          // Aufladen: Sog-Funken, Runenkreis, steigender Ton
        if (!this.laden.bereit && this.laden.t >= this._ladeZeit(magier)) { this.laden.bereit = true; this.ton('bereit'); }
        else if (this.laden.bereit && !this.laden.meister && this.laden.t >= this._ladeZeit(magier) + MEISTER_LADEN && meisterBereit(this, magier ? 'fels' : 'wirbel')) {
          this.laden.meister = true;                                         // Meister-Ladung: goldener Ring, kurzer Blitz
          this.ringe.push({ x: px0, y: py0, t: 0, dauer: 0.5, gross: 1.8, farbe: '#ffe27a' });
          blitzlicht(this, 0.18);
          this.ton('boss');
          if (magier) this.ton('meisterLaden');
        }
      } else {
        if (this.laden.bereit && magier) this._fels(world, !!this.laden.meister);
        else if (this.laden.bereit) {
          const kw = this.kraft('wirbel');
          const doppelt = kw >= 5;
          const winkel = this._anvisieren(p, px0, py0, WIRBEL_REICHWEITE + 1);   // Rundumschlag beginnt beim nächsten Gegner
          this.schlag = { t: 0, dir: p.dir, winkel, art: 'wirbel', dauer: WIRBEL_DAUER * (kw >= 15 ? 2.4 : doppelt ? 1.7 : 1), doppelt, dreifach: kw >= 15, getroffen: new Set(), stufe: kw };
          const kunst = meisterkunst(this, world, px0, py0, px0, py0, winkel, !!this.laden.meister);   // Meisterkunst der Waffe
          wirbelStufe(this, world, px0, py0, !kunst && !!this.laden.meister);   // ab 10 Feuerwelle, Übungsschwert: Klingensturm
          if (doppelt) for (let i = 0; i < 3; i++) this.ringe.push({ x: px0, y: py0, t: -i * 0.12, dauer: 0.35, gross: 1.9 + i * 0.25, farbe: i % 2 ? '#ffd040' : '#ff6a20' });   // Flammenring
          this.ton('wirbel');
        }
        this.laden = null;
      }
    } else if (magier && this.aHalt > 0.22 && !this.zauberPuffer) {
      this.laden = { t: this.aHalt - 0.22, bereit: false };                // Magier hält A: Felsbrocken aufladen
    }
    this.zauberPause = Math.max(0, this.zauberPause - dt);
    if (magier && this.zauberPuffer && this.zauberPause <= 0) this._zauber(world);
    if (this.wurf && (this.wurf.t += dt) > 0.22) this.wurf = null;

    // --- Figur laufen lassen ---
    let stop = false;
    if (input) {
      const v = input.vec ?? { x: 0, y: 0 };
      const schlaegt = !!this.schlag;
      const sp = this.sprint;
      const tempo = (sp ? sp.weite / sp.dauer : this.schild ? 0 : this.sprintLaden ? LAUF * 0.25 : schlaegt ? LAUF * 0.3 : this.laden ? LAUF * 0.55 : (input.isDown?.('b') && (magier || !kampfKarte) && !this.schild ? RENNEN : LAUF)) * (sp ? 1 : 1 + (this._w.tempo ?? 0));
      const richtung = sp ? { x: Math.cos(sp.winkel), y: Math.sin(sp.winkel) } : v;
      stop = laufe(world, dt, { v: richtung, tempo, dreh: !sp && !this.sprintLaden && !this.laden && !this.schlag && !this.wurf, schub: this.schub });
    }
    const abkling = Math.max(0, 1 - REIBUNG * dt);
    this.schub.x *= abkling; this.schub.y *= abkling;

    // --- Gegner ---
    const [px, py] = this._mitte(p);
    const rolle = this.netz?.rolle?.() ?? null;
    if (rolle === 'gast' && this.time - this._lageT < 1.5) {              // zu zweit: der andere lenkt die Gegner, hier laufen sie nur nach
      for (const g of [...this.gegner]) this._gastZug(world, g, dt);
    } else {
      const fremd = rolle ? this.netz.partner?.() : null;                  // Gegner gehen auf den, der näher ist
      for (const g of [...this.gegner]) {
        let zx = px, zy = py;
        if (fremd) { const [gx, gy] = this._mitte(g); if (Math.hypot(fremd[0] - gx, fremd[1] - gy) < Math.hypot(px - gx, py - gy)) [zx, zy] = fremd; }
        this._gegnerZug(world, g, dt, zx, zy);
      }
      if (rolle === 'host') this._lageSenden(world, dt);
    }

    // --- Runenfelder (Dämonenfürst) und Runenkreise ---
    if (this._felder(world, dt, px, py)) return true;

    // --- eigene Geschosse (Magier) ---
    this._geschosse(world, dt);
    effekteTick(this, world, dt);                                        // Stufen-Effekte (stufen.js)
    yTick(this, world, dt);                                              // Y-Angriffe (waffenangriffe.js)
    nebenTick(this, world, dt);                                          // Bumerangs und Bannrunen (nebenwaffen.js)

    // --- Kugeln ---
    for (const k of this.kugeln) {
      k.t += dt; k.fx += k.vx * dt; k.fy += k.vy * dt;
      if (k.t > 3 || world.isBlocked(Math.floor(k.fx + 0.5), Math.floor(k.fy + 0.6))) { k.weg = true; if (k.zurueck) this._knall(k.fx + 0.5, k.fy + 0.6, ['#ffe070', '#ffffff'], 0.6); }
      else if (k.zurueck) {                                               // zurückgeschlagen: trifft jetzt die Gegner
        for (const g of [...this.gegner]) {
          const [gx, gy] = this._mitte(g);
          if (Math.hypot(gx - k.fx - 0.5, gy - k.fy - 0.6) > (g.boss ? 0.95 : 0.6)) continue;
          k.weg = true;
          this._gegnerGetroffen(world, g, 2 + this._bonus(), k.vx, k.vy, { stark: true, farbe: '#ffe070' });
          this._knall(k.fx + 0.5, k.fy + 0.6, ['#ffe070', '#ffffff'], 1.1);
          break;
        }
      } else if (this.schild && Math.hypot(k.fx + 0.5 - px, k.fy + 0.6 - py) < 0.75) {
        this._zurueck(k);                                                 // prallt vom Schild ab
        this._blocken(k.fx + 0.5, k.fy + 0.6);
      } else if (this.unverwundbar <= 0 && !this.sprint && !p.sprung && Math.hypot(k.fx + 0.5 - px, k.fy + 0.6 - py) < 0.45) {
        k.weg = true;
        if (this._autsch(k.fx + 0.5, k.fy + 0.6, this._kugelSchaden())) return true;
      }
    }
    this.kugeln = this.kugeln.filter((k) => !k.weg);

    // --- Berührt ein Gegner die Figur? ---
    if (this.unverwundbar <= 0 && !p.sprung) {
      for (const g of this.gegner) {
        if (g.hoch > 0.4) continue;                                       // ein Hopser in der Luft trifft nicht
        if (g.ko > 0) continue;                                           // betäubt (Sternchen): tut nicht weh
        const [gx, gy] = this._mitte(g);
        const r = g.boss ? 0.95 : 0.62;
        if (Math.abs(gx - px) < r && Math.abs(gy - py) < r * 0.9) {
          if (this.sprint) continue;                                       // im Sprint unverwundbar
          if (this.schild) {                                               // Schild: der Gegner prallt ab
            const l = Math.hypot(gx - px, gy - py) || 1;
            g.vx = ((gx - px) / l) * (g.boss ? 4 : 8); g.vy = ((gy - py) / l) * (g.boss ? 4 : 8);
            g.benommen = Math.max(g.benommen, 0.4);
            if (g.zustand === 'stoss' || g.zustand === 'ansturm') { g.zustand = 'ruhe'; g.cool = 1; }
            this._blocken(gx, gy);
            continue;
          }
          if (this._autsch(gx, gy, this._gegnerSchaden(g))) return true;
          if (this._w.dornen && this.gegner.includes(g)) this._gegnerGetroffen(world, g, this._w.dornen, gx - px, gy - py, { farbe: '#c8ff80' });   // Dornenrüstung
          break;
        }
      }
    }

    // --- Funde einsammeln ---
    for (const f of this.funde) f.t += dt;
    this.funde = this.funde.filter((f) => {
      if (f.art === 'truheAuf') return f.t < 1.2;                         // offene Truhe: kurz stehen lassen, dann weg
      if (f.art === 'truheLeer') return true;                             // Truhe des Mitspielers, schon geöffnet: bleibt offen stehen
      if (f.art === 'truhe' && f.dg?.fremd) {                             // Truhe des Mitspielers: gehört ihm
        if (Math.hypot(f.x + 0.5 - px, f.y + 0.6 - py) < 0.85 && this.time - (this._fremdT ?? -9) > 2.5) { this._fremdT = this.time; this.onDgTruhe?.(f, false); }
        return true;
      }
      if (f.t >= (f.art === 'edelstein' ? FUND_DAUER * 2 : FUND_DAUER) && f.art !== 'container' && f.art !== 'herzteil' && f.art !== 'truhe') return false;   // Herzcontainer, Herzteile und Truhen bleiben liegen, Edelsteine länger
      if (f.art === 'truhe' && Math.hypot(f.x + 0.5 - px, f.y + 0.6 - py) < 0.85) {   // Truhe: anfassen = aufmachen
        if (f.z != null) { this.flags.truhen ??= {}; this.flags.truhen[world.map.id] = [f.z]; }   // Welt-Truhe: erst im nächsten Abschnitt wieder (Elite-Truhen zählen nicht)
        if (f.sorte === 'gold') { this.wackeln = Math.max(this.wackeln, 0.15); for (let i = 0; i < 3; i++) this.ringe.push({ x: f.x + 0.5, y: f.y + 0.5, t: -i * 0.1, dauer: 0.45, gross: 1.4 + i * 0.4, farbe: i % 2 ? '#ffffff' : '#ffd040' }); }
        for (let i = 0; i < 14; i++) {
          const a = -Math.PI / 2 + (this.zufall() - 0.5) * 2.2;
          this.teilchen.push({ x: f.x + 0.5, y: f.y + 0.4, vx: Math.cos(a) * 3.5, vy: Math.sin(a) * 4, farbe: i % 3 ? '#f0c030' : '#ffffff', t: 0, dauer: 0.6, fall: 0.6 });
        }
        this.ringe.push({ x: f.x + 0.5, y: f.y + 0.5, t: 0, dauer: 0.4, gross: 1.2, farbe: '#ffe080' });
        this.funde.push({ x: f.x, y: f.y, art: 'truheAuf', t: 0 });
        this.ton('fund');
        if (f.dg) this.onDgTruhe?.(f, true); else this.onTruhe?.(f.stufe ?? 1, f.sorte ?? 'holz');
        return false;
      }
      if (f.art === 'truhe') return true;
      if (Math.hypot(f.x + 0.5 - px, f.y + 0.6 - py) < 0.62) {
        const [fx, fy] = [f.x + 0.5, f.y + 0.4];
        for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2; this.teilchen.push({ x: fx, y: fy, vx: Math.cos(w) * 3, vy: Math.sin(w) * 3 - 1, farbe: f.art === 'herz' ? '#ff6a80' : f.art === 'edelstein' ? '#c8f0ff' : '#ffe070', t: 0, dauer: 0.3, fall: 0.3 }); }
        if (f.art === 'muenze') this.zahlen.push({ x: fx, y: fy - 0.3, n: `+${f.wert}`, t: 0, farbe: '#ffd040', vx: 0 });
        if (f.art === 'herz') this.herzen.hp = Math.min(this.herzen.max, this.herzen.hp + 2);
        else if (f.art === 'container') { this.herzen.max += 2; this.herzen.hp = this.herzen.max; this.onContainer?.(); }
        else if (f.art === 'herzteil') this._herzteil(f.id);
        else if (f.art === 'edelstein') this.onEdelstein?.(f.id);   // fürs Heimatdorf (game.js)
        else this.onGeld(f.wert);
        this.ton('fund');
        return false;
      }
      return true;
    });

    // --- Teilchen (Grasschnipsel, Rauch, Funken), Zahlen, Stoßwellen, Blitze ---
    for (const t of this.teilchen) { t.t += dt; t.x += t.vx * dt; t.y += t.vy * dt; t.vy += 9 * dt * (t.fall ?? 1); }
    this.teilchen = this.teilchen.filter((t) => t.t < t.dauer);
    for (const z of this.zahlen) z.t += dt;
    this.zahlen = this.zahlen.filter((z) => z.t < 0.9);
    for (const r of this.ringe) r.t += dt;
    this.ringe = this.ringe.filter((r) => r.t < r.dauer);
    for (const b of this.blitze) b.t += dt;
    this.blitze = this.blitze.filter((b) => b.t < 0.18);
    for (const r of this.runen) r.t += dt;
    this.runen = this.runen.filter((r) => r.t < r.dauer);
    return stop;
  }

  /** Körpermitte einer Figur (Spieler oder Gegner) in Feldern. */
  _mitte(k) { return [k.fx + 0.5, k.fy + 0.6]; }

  // ---------------- Gegner ----------------

  _gegnerZug(world, g, dt, px, py) {
    const a = GEGNER_ARTEN[g.art];
    g.t += dt;
    g.aua = Math.max(0, g.aua - dt);
    g.laeuft = Math.max(0, (g.laeuft ?? 0) - dt);
    const abkling = Math.max(0, 1 - REIBUNG * dt);
    if (Math.abs(g.vx) + Math.abs(g.vy) > 0.05) {                         // zurückgestoßen
      bewege(world, g, g.vx * dt, g.vy * dt, { gegner: true });
      g.vx *= abkling; g.vy *= abkling;
    }
    if (g.brennt > 0) {                                                   // Feuer: brennt nach
      g.brennt -= dt;
      if (Math.floor(g.t * 10) % 2) this.teilchen.push({ x: g.fx + 0.3 + this.zufall() * 0.4, y: g.fy + 0.2, vx: 0, vy: -2.5, farbe: this.zufall() < 0.5 ? '#ff8a30' : '#ffd060', t: 0, dauer: 0.3, fall: -0.2 });
      if (g.brennt <= 0 && this.gegner.includes(g)) { const [bx, by] = this._mitte(g); this._gegnerGetroffen(world, g, 1, 0, 0, { nach: true }); this._wolke(bx - 0.5, by - 0.5, '#ff8a30', 6); }
      if (!this.gegner.includes(g)) return;
    }
    if (g.gift > 0) {                                                     // Gift: drei Mal ein Schaden, grüne Bläschen
      g.giftT = (g.giftT ?? 0.5) - dt;
      if (Math.floor(g.t * 8) % 2) this.teilchen.push({ x: g.fx + 0.3 + this.zufall() * 0.4, y: g.fy + 0.3, vx: 0, vy: -1.6, farbe: this.zufall() < 0.5 ? '#7ae060' : '#c8ff90', t: 0, dauer: 0.35, fall: -0.1 });
      if (g.giftT <= 0) { g.giftT = 0.5; g.gift--; this._gegnerGetroffen(world, g, 1, 0, 0, { nach: true, element: 'gift' }); }
      if (!this.gegner.includes(g)) return;
    }
    g.langsam = Math.max(0, (g.langsam ?? 0) - dt);
    if (g.benommen > 0) { g.benommen -= dt; return; }
    const [gx, gy] = this._mitte(g);
    const dx = px - gx, dy = py - gy;
    const dist = Math.hypot(dx, dy) || 0.001;
    const sieht = dist < 6.5 && this._sicht(world, gx, gy, px, py);
    if (a.boss && g.art !== 'boss') { this._bossZug(world, g, dt, dx, dy, dist, a); return; }
    const wie = a.wie ?? g.art;                                           // neue Familien verhalten sich wie eine alte Art
    if (wie === 'geist') {                                                // Nachtgeist: spürt dich von weit her und schwebt im Bogen auf dich zu
      const nah = dist < 9;
      const w = this.time * 2.2 + g.fx * 0.7;
      const zx = nah ? dx / dist + Math.cos(w) * 0.55 : Math.cos(w * 0.4), zy = nah ? dy / dist + Math.sin(w) * 0.55 : Math.sin(w * 0.4);
      const l = Math.hypot(zx, zy) || 1;
      const t = a.tempo * (1 + ((g.stufe ?? 1) - 1) * 0.06) * (g.langsam > 0 ? 0.45 : 1) * (nah ? 1 : 0.35);
      bewege(world, g, (zx / l) * t * dt, (zy / l) * t * dt, { gegner: true });
      g.laeuft = 0.15; g.weg = (g.weg ?? 0) + t * dt;
      g.dir = Math.abs(zx) > Math.abs(zy) ? (zx < 0 ? 'left' : 'right') : (zy < 0 ? 'up' : 'down');
      return;
    }
    let ziel = null;                                                      // { x, y }: Richtung, in die er läuft
    let tempo = a.tempo * (1 + ((g.stufe ?? 1) - 1) * 0.07) * (g.langsam > 0 ? 0.45 : 1);
    if (a.stoss) {                                                        // Skelettkrieger: holt kurz aus (blinkt rot), dann springt er dich an
      if (g.zustand === 'stoss') {
        const st = bewege(world, g, g.sx * 7.5 * dt, g.sy * 7.5 * dt, { gegner: true });
        g.laeuft = 0.15; g.weg = (g.weg ?? 0) + 7.5 * dt;
        if (g.t > 0.24 || st.x || st.y) { g.zustand = 'ruhe'; g.t = 0; g.cool = 1.1 + this.zufall() * 0.6; g.benommen = 0.25; }
        return;
      }
      if (g.zustand === 'ausholen') {
        if (g.t >= 0.38) { g.zustand = 'stoss'; g.t = 0; this.ton('ansturm'); }
        return;
      }
      g.cool -= dt;
      if (sieht && dist < 2.4 && g.cool <= 0) {
        g.zustand = 'ausholen'; g.t = 0; g.sx = dx / dist; g.sy = dy / dist;
        g.dir = richtung4(Math.atan2(dy, dx));
        return;
      }
    }

    if (g.art === 'boss') {
      const wut = g.kp <= g.kpMax / 2 ? 1.3 : 1;                          // halb besiegt: wird schneller
      if (g.zustand === 'ansturm') {
        const [vx, vy] = VEC[g.dir];
        const st = bewege(world, g, vx * 7 * wut * dt, vy * 7 * wut * dt, { gegner: true });
        if (st.x || st.y) {                                              // gegen die Wand: Bild wackelt, Boss ist benommen
          g.zustand = 'ruhe'; g.benommen = 1.2 / wut; g.cool = 0.8 / wut; this.wackeln = 0.25; this.ton('treffer');
          this._wolke(gx + vx * 0.5 - 0.5, gy + vy * 0.5 - 0.5, '#8f897b', 10);
        }
        return;
      }
      if (g.zustand === 'ausholen') {                                    // kurz zittern, dann los
        g.cool -= dt;
        if (g.cool <= 0) { g.zustand = 'ansturm'; this.ton('ansturm'); }
        return;
      }
      g.cool -= dt;
      const inLinie = Math.abs(dx) < 0.5 || Math.abs(dy) < 0.5;
      if (sieht && inLinie && g.cool <= 0) {
        g.dir = Math.abs(dx) < 0.5 ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');
        g.zustand = 'ausholen'; g.cool = 0.45 / wut;
        return;
      }
      if (sieht) { ziel = { x: dx / dist, y: dy / dist }; tempo = a.tempo * wut; }
    } else if (wie === 'hopser') {
      if (g.zustand === 'sprung') {
        g.hoch = Math.sin(Math.min(1, g.t / 0.38) * Math.PI);
        bewege(world, g, g.sx * a.tempo * dt, g.sy * a.tempo * dt, { gegner: true });
        if (g.t >= 0.38) { g.zustand = 'ruhe'; g.t = 0; g.hoch = 0; g.cool = 0.7 + this.zufall() * 0.6; }
        return;
      }
      g.cool -= dt;
      if (g.cool <= 0) {
        const z = sieht ? { x: dx / dist, y: dy / dist } : this._zufallsRichtung();
        g.sx = z.x; g.sy = z.y; g.zustand = 'sprung'; g.t = 0;
        g.dir = Math.abs(z.x) > Math.abs(z.y) ? (z.x < 0 ? 'left' : 'right') : (z.y < 0 ? 'up' : 'down');
      }
      return;
    } else if (wie === 'spucker') {
      if (g.zustand === 'zauber') {                                     // Stab glüht: gleich fliegt die Kugel
        g.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (g.t >= ZAUBER_DAUER) {
          g.zustand = 'ruhe';
          g.cool = 2 + this.zufall() * 0.6;
          this._kugelNeu([{ fx: g.fx, fy: g.fy - 0.1, vx: (dx / dist) * 4.2 * (1 + ((g.stufe ?? 1) - 1) * 0.05), vy: (dy / dist) * 4.2 * (1 + ((g.stufe ?? 1) - 1) * 0.05) }]);
          this.ton('schuss');
        }
        return;
      }
      g.cool -= dt;
      if (sieht && dist < 3) ziel = { x: -dx / dist, y: -dy / dist };   // zu nah: zurückweichen
      if (sieht && g.cool <= 0) { g.zustand = 'zauber'; g.t = 0; return; }
      if (sieht && !ziel) {                                               // in guter Entfernung: stehen und dich ansehen
        g.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        return;
      }
    } else if (sieht) {                                                   // schatten
      ziel = { x: dx / dist, y: dy / dist };
    }

    if (!ziel) {                                                          // umherlaufen, wenn nichts zu tun ist
      g.wanderZeit = (g.wanderZeit ?? 0) - dt;
      if (g.wanderZeit <= 0) { g.wanderZeit = 0.8 + this.zufall() * 1.4; g.wander = this.zufall() < 0.35 ? null : this._zufallsRichtung(); }
      ziel = g.wander;
      tempo = Math.min(tempo, 1);
    }
    if (ziel) {
      const vx = g.fx, vy = g.fy;
      const st = bewege(world, g, ziel.x * tempo * dt, ziel.y * tempo * dt, { gegner: true });
      g.weg = (g.weg ?? 0) + Math.hypot(g.fx - vx, g.fy - vy);
      g.laeuft = 0.15;
      if ((st.x || st.y) && ziel === g.wander) g.wanderZeit = 0;
      g.dir = Math.abs(ziel.x) > Math.abs(ziel.y) ? (ziel.x < 0 ? 'left' : 'right') : (ziel.y < 0 ? 'up' : 'down');
    }
  }

  _zufallsRichtung() {
    const w = this.zufall() * Math.PI * 2;
    return { x: Math.cos(w), y: Math.sin(w) };
  }

  /** Freie Sicht von a nach b (keine Wand dazwischen; über Wasser, Gras und Kanten sieht man hinweg)? */
  _sicht(world, ax, ay, bx, by) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
    for (let i = 1; i < n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
      const t = world.tileAt(Math.floor(x), Math.floor(y));
      if (!t) return false;
      if (t.solid && !t.ledge && t.name !== 'water' && !t.hazard) return false;
    }
    return true;
  }

  // ---------------- Treffer ----------------

  /** Trifft das Schwert gerade etwas? (Gegner, Kugeln, Gras) */
  _treffe(world) {
    const s = this.schlag;
    const p = world.p;
    const [px, py] = this._mitte(p);
    const wirbel = s.art === 'wirbel';
    const dritter = s.n === 3;
    const k = s.t / (wirbel ? s.dauer ?? WIRBEL_DAUER : SCHWERT_DAUER * (dritter ? 1.3 : 1));
    if (!wirbel && k < 0.12) return;                                      // erst ausholen
    if (wirbel && s.doppelt && !s.zweite && k > (s.dreifach ? 0.33 : 0.5)) { s.zweite = true; s.getroffen.clear(); }   // Doppelwirbel: zweite Runde trifft nochmal
    if (wirbel && s.dreifach && !s.dritte && k > 0.66) { s.dritte = true; s.getroffen.clear(); }   // ab Stufe 15: dritte Runde
    const waffe = this.waffe();
    const ks = this.kraft('schlag'), kw = this.kraft('wirbel');
    const reichweite = this._schlagWeite(wirbel, dritter);
    const bogen = SCHWERT_WINKEL * (dritter ? (ks >= 3 ? 1.4 : 1.2) : 1) * (1 + wachstum(ks) * 0.25);
    const mitte = s.winkel ?? WINKEL[s.dir];
    const trifft = (x, y, extra = 0) => {
      const d = Math.hypot(x - px, y - py);
      if (d > reichweite + extra) return false;
      if (wirbel || d < 0.35) return true;
      let w = Math.atan2(y - py, x - px) - mitte;
      w = Math.atan2(Math.sin(w), Math.cos(w));
      return Math.abs(w) <= bogen;
    };
    for (const g of [...this.gegner]) {
      if (s.getroffen.has(g) || g.hoch > 0.6) continue;
      const [gx, gy] = this._mitte(g);
      if (!trifft(gx, gy, g.boss ? 0.5 : 0.25)) continue;
      s.getroffen.add(g);
      const extra = (dritter && ks >= 3 ? 1 : 0) + (wirbel && kw >= 5 ? 1 : 0) + stufenSchaden(wirbel ? kw : ks);
      this._gegnerGetroffen(world, g, (wirbel || dritter ? 2 : 1) + extra + this._bonus(), gx - px, gy - py, { element: waffe.element, farbe: waffe.farben?.[0], stark: wirbel || dritter, sanft: wirbel });
    }
    for (const kg of this.kugeln) {                                       // Zauberkugeln der Gegner: zurückschlagen!
      if (!kg.weg && !kg.zurueck && trifft(kg.fx + 0.5, kg.fy + 0.6, 0.25)) this._zurueck(kg);
    }
    if (s.grasFertig) return;
    s.grasFertig = wirbel ? k > 0.9 : k > 0.6;
    const [tx, ty] = fussFeld(p.fx, p.fy);
    for (let y = ty - 2; y <= ty + 2; y++) {
      for (let x = tx - 2; x <= tx + 2; x++) {
        if (trifft(x + 0.5, y + 0.5, 0.15)) this._schneide(world, x, y);
      }
    }
  }

  /**
   * Ein Gegner wird getroffen. o.element: Feuer/Eis/Blitz/Wucht der Waffe, o.stark: dicker Treffer (Wirbel, dritter Kombo-Schlag, Fels),
   * o.nach: Nachbrennen (kein Rückstoß, keine Kette), o.kette: schon übergesprungener Blitz.
   */
  /** Arkankugeln fliegen und treffen, Felsbrocken fliegen im Bogen und schlagen ein. */
  _geschosse(world, dt) {
    for (const k of this.geschosse) {
      k.t += dt;
      if (zauberTick(this, world, k, dt)) continue;
      if (k.art === 'welle') {                                             // Schwertwelle: fliegt kurz und durchschneidet alles
        k.x += k.vx * dt; k.y += k.vy * dt;
        for (const g of [...this.gegner]) {
          if (k.getroffen.has(g)) continue;
          const [gx, gy] = this._mitte(g);
          if (Math.hypot(gx - k.x, gy - k.y) > k.r + (g.boss ? 0.7 : 0.35)) continue;
          k.getroffen.add(g);
          this._gegnerGetroffen(world, g, k.schaden, k.vx, k.vy, { element: k.element, farbe: k.farbe[1], stark: true });
        }
        for (const kg of this.kugeln) if (!kg.weg && !kg.zurueck && Math.hypot(kg.fx + 0.5 - k.x, kg.fy + 0.6 - k.y) < 0.7) this._zurueck(kg);
        this._schneide(world, Math.floor(k.x), Math.floor(k.y));
        if (k.spur && Math.floor(k.t * 40) !== Math.floor((k.t - dt) * 40)) this.teilchen.push({ x: k.x, y: k.y, vx: 0, vy: -0.6, farbe: k.farbe[1], t: 0, dauer: 0.35, fall: 0 });   // ab Stufe 10: Lichtspur
        if (k.t > (k.dauer ?? 0.42)) k.weg = true;
        continue;
      }
      if (k.art === 'kugel') {
        if (k.such) {                                                      // Stufe 3: die Kugel verfolgt den nächsten Gegner
          const z = this._zielen(k.x, k.y, 4);
          if (z) {
            const soll = Math.atan2(z[1] - k.y, z[0] - k.x), ist = Math.atan2(k.vy, k.vx);
            const d = Math.atan2(Math.sin(soll - ist), Math.cos(soll - ist));
            const a = ist + Math.max(-SUCH_DREHUNG * dt, Math.min(SUCH_DREHUNG * dt, d));   // dreht nur sanft nach: ausweichen geht noch
            k.vx = Math.cos(a) * KUGEL_TEMPO; k.vy = Math.sin(a) * KUGEL_TEMPO;
          }
        }
        k.x += k.vx * dt; k.y += k.vy * dt;
        if (k.spur) { k.spur.push(k.x, k.y); if (k.spur.length > 2 * Math.round(3 + (k.stufe ?? 1) * 0.5)) k.spur.splice(0, 2); }   // Kometenschweif, länger je Stufe
        if (k.spurForm && k.spurForm[0] !== 'funke') {                    // Spur in der Form des Stabs: 30 je Sekunde, bei vielen Kugeln 12 (vorher kam in den Zwischenbildern noch ein Funke dazu: auf 120-Hz-iPhones dreimal so viele)
          const n = this.geschosse.length > 8 ? 12 : 30;
          if (Math.floor(k.t * n) !== Math.floor((k.t - dt) * n)) spurTeilchen(this, k.x, k.y, k.spurForm, 1, { tempo: 0.6, dauer: 0.3, streu: 0.25 });
        } else this.teilchen.push({ x: k.x, y: k.y, vx: (this.zufall() - 0.5) * 1.5, vy: (this.zufall() - 0.5) * 1.5, farbe: this.zufall() < 0.5 ? k.farbe[0] : k.farbe[1], t: 0, dauer: 0.2, fall: 0 });
        for (const kg of this.kugeln) {                                    // gegnerische Zauberkugeln lösen sich auf
          if (!kg.weg && Math.hypot(kg.fx + 0.5 - k.x, kg.fy + 0.6 - k.y) < k.r + 0.3) { kg.weg = true; this._wolke(kg.fx, kg.fy, '#ffb070', 6); }
        }
        for (const g of [...this.gegner]) {
          if (k.getroffen.has(g) || g.hoch > 0.6) continue;
          const [gx, gy] = this._mitte(g);
          if (Math.hypot(gx - k.x, gy - k.y) > k.r + (g.boss ? 0.75 : 0.4)) continue;
          k.getroffen.add(g);
          this._gegnerGetroffen(world, g, k.schaden, k.vx, k.vy, { element: k.element, farbe: k.farbe[0] });
          kugelTreffer(this, world, k, g);                                  // ab 10 zerplatzt sie, ab 15 Kettenblitze
          if (k.element === 'feuer') {                                    // Glutstab: die Kugel explodiert
            for (const h of [...this.gegner]) {
              const [hx, hy] = this._mitte(h);
              if (h !== g && Math.hypot(hx - k.x, hy - k.y) < 1.2) this._gegnerGetroffen(world, h, 1, hx - k.x, hy - k.y, { element: 'feuer', farbe: '#ff8a30' });
            }
          }
          this._knall(k.x, k.y, k.farbe, k.element === 'feuer' ? 1.3 : 0.9, k.spurForm);
          if (k.element !== 'stern' || k.getroffen.size >= 3) { k.weg = true; break; }   // Sternenstab: durchbohrt bis zu drei Gegner
        }
        const t = world.tileAt(Math.floor(k.x), Math.floor(k.y));
        if (!k.weg && (k.t > (k.such ? 0.95 : 0.85) || !t || (t.solid && t.name !== 'water' && !t.ledge && !t.hazard))) {
          k.weg = true;
          this._knall(k.x, k.y, k.farbe, 0.55, k.spurForm);
          this._schneide(world, Math.floor(k.x), Math.floor(k.y));
        }
      } else if (k.art === 'fels') {
        if (k.t < 0) continue;                                             // Meteorhagel: kommt etwas später
        const f = Math.min(1, k.t / FELS_DAUER);
        k.x = k.vonX + (k.nachX - k.vonX) * f; k.y = k.vonY + (k.nachY - k.vonY) * f;
        k.hoch = k.meteor ? (1 - f) * 9 : Math.sin(f * Math.PI) * 1.7;   // ab Stufe 10 stürzt er als Meteor von oben
        k.dreh = f * 8;
        if (f >= 1) { k.weg = true; this._einschlag(world, k); }
      }
    }
    this.geschosse = this.geschosse.filter((k) => !k.weg);
  }

  /** Der Felsbrocken schlägt ein: trifft alles im Umkreis, Staub, Steine fliegen, das Bild bebt. */
  _einschlag(world, k) {
    for (const g of [...this.gegner]) {
      const [gx, gy] = this._mitte(g);
      if (Math.hypot(gx - k.x, gy - k.y) <= (k.radius ?? FELS_RADIUS) + (g.boss ? 0.6 : 0)) this._gegnerGetroffen(world, g, k.schaden, gx - k.x, gy - k.y, { element: k.element ?? 'wucht', stark: true, farbe: '#e8d0a0' });
    }
    this.wackeln = Math.max(this.wackeln, 0.32);
    this.stopp = Math.max(this.stopp, 0.09);
    const rad = k.radius ?? FELS_RADIUS;
    const st = k.stufe ?? 1, wf = this._stabFarben();
    const viele = this.runen.length >= 2;                                  // Meteorhagel: ab dem dritten Kreis gleichzeitig schlichter (je Kreis sonst ~100 Zeichenaufrufe)
    this.runen.push({ x: k.x, y: k.y, t: 0, dauer: 1.5, r: rad * 1.15 + Math.max(0, st - 5) * 0.05, farbe: st >= 20 ? '#ffd040' : wf ? wf[3] : st >= 10 ? '#ff6a20' : '#b040ff', runen: viele ? 8 : Math.min(20, 8 + Math.max(0, st - 5)), gegen: st >= 15 && !viele });   // Runenkreis: mehr Runen je Stufe, in Stabfarbe
    if (k.meteor) this.ton('meteor', this._meteorNr = ((this._meteorNr ?? 0) + 1) % 5);   // jeder Meteor etwas tiefer
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; this.teilchen.push({ x: k.x + Math.cos(a) * rad, y: k.y + Math.sin(a) * rad * 0.6, vx: 0, vy: -2.2, farbe: wf ? wf[i % 2] : i % 2 ? '#d080ff' : '#ff4ad0', t: 0, dauer: 0.8, fall: -0.15 }); }
    if (wf) spurTeilchen(this, k.x, k.y - 0.2, this.waffe().spur, 8, { tempo: 3, vy: -1.5, streu: rad * 0.6, dauer: 0.55 });   // Einschlag sprüht die Spur des Stabs
    this.ringe.push({ x: k.x, y: k.y, t: 0, dauer: 0.4, gross: rad * 1.25, farbe: '#e8d0a0' });
    this.ringe.push({ x: k.x, y: k.y, t: 0, dauer: 0.25, gross: rad * 0.7, farbe: k.farbe?.[0] ?? '#ffffff' });
    if ((k.gross ?? 1) >= 2) this.ringe.push({ x: k.x, y: k.y, t: -0.06, dauer: 0.5, gross: rad * 1.6, farbe: k.farbe?.[1] ?? '#ffffff' });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + this.zufall() * 0.3, v = 2.5 + this.zufall() * 3.5;
      this.teilchen.push({ x: k.x, y: k.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 2, farbe: i % 3 ? '#8a7a62' : '#c8b898', t: 0, dauer: 0.5, fall: 0.8 });
    }
    const [tx, ty] = [Math.floor(k.x), Math.floor(k.y)];
    for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) if (Math.hypot(x + 0.5 - k.x, y + 0.5 - k.y) <= rad) this._schneide(world, x, y);
    felsEinschlag(this, k);                                               // ab 10 glühender Krater, ab 15 Flammensplitter
    if ((k.rang ?? 0) >= 2) { blitzlicht(this, 0.12 + k.rang * 0.04); this.wackeln = Math.max(this.wackeln, 0.32 + k.rang * 0.05); }
    this.ton('krach');
  }

  /** Kleine Explosion (Arkankugel trifft). */
  _knall(x, y, farbe, groesse, spur = null) {
    this.ringe.push({ x, y, t: 0, dauer: 0.22, gross: groesse, farbe: farbe[1] });
    const eigen = spur && spur[0] !== 'funke';
    for (let i = 0; i < (eigen ? 6 : 9); i++) {
      const a = (i / 9) * Math.PI * 2 + this.zufall();
      this.teilchen.push({ x, y, vx: Math.cos(a) * 4.5 * groesse, vy: Math.sin(a) * 4.5 * groesse, farbe: i % 2 ? farbe[0] : farbe[1], t: 0, dauer: 0.25, fall: 0 });
    }
    if (eigen) {                                                          // Stab mit eigener Spur: Einschlag sprüht seine Form (Flammen, Münzen, Fledermäuse …) und ein zweiter Ring in Stabfarbe
      spurTeilchen(this, x, y, spur, this.geschosse.length > 8 ? 3 : 5, { tempo: 2.6 * groesse, dauer: 0.4, streu: 0.2 });   // Kugelhagel: weniger je Treffer
      this.ringe.push({ x, y, t: -0.05, dauer: 0.3, gross: groesse * 1.5, farbe: farbe[0] });
    }
  }

  /** Hohes Gras oder Busch an (x, y) abschneiden (mit Chance auf Herz, Münze oder Edelstein). */
  _schneide(world, x, y) {
    const c = world.charAt(x, y);
    if (!SCHNEIDBAR[c] || world.rows[y]?.[x] !== c) return;
    world.geschnitten.set(`${x},${y}`, SCHNEIDBAR[c]);
    this._wolke(x, y, c === 'u' ? '#3f8a3a' : '#5cb848', 7, 0.6);
    this._fallenLassen(x, y, 0.08, 0.12);
    this._edelstein(x, y, 'gras');
    this.ton('gras');
  }

  _gegnerGetroffen(world, g, schaden, rx, ry, o = {}) {
    const eigen = !o.fern && !o.nach;                                     // eigener, direkter Treffer (nicht Nachbrennen, nicht vom Mitspieler)
    const waffe = eigen ? this.waffe() : null;
    if (waffe?.krit && this.zufall() < waffe.krit) { schaden *= 2; o = { ...o, krit: true, stark: true }; }   // Volltreffer
    g.kp -= schaden;
    g.aua = 0.25;
    g.trefferT = this.time;
    const [gx, gy] = this._mitte(g);
    if (!o.fern && this.netz) (this._trefferPuffer ??= []).push(g.boss ? 'boss' : g.id, schaden);   // der Mitspieler zieht dieselben Lebenspunkte ab (gesammelt, siehe _trefferSenden)
    if (!o.fern) {
      const kunst = !!this.kunstHimmel || this.ueberDemLicht();           // Meisterkunst: eine kleine Summe je Gegner statt vieler großer Zahlen über dem Bild
      const alt = this.zahlen.find((z) => z.g === g && z.t < (kunst ? 0.6 : 0.15) && typeof z.n === 'number');   // Treffer kurz hintereinander: eine Zahl
      if (alt) { alt.n += schaden; alt.t = kunst ? Math.min(alt.t, 0.12) : 0; alt.krit ||= !!o.krit; alt.meister ||= !!o.meister; alt.stark ||= !!o.stark; alt.klein ||= kunst; }
      else this.zahlen.push({ g, x: gx, y: gy - 0.5, n: schaden, t: 0, vx: (this.zufall() - 0.5) * 1.4, stark: !!o.stark, krit: !!o.krit, meister: !!o.meister, klein: kunst, farbe: o.krit ? '#ffd040' : o.element === 'feuer' ? '#ffb050' : o.element === 'eis' ? '#a8e8ff' : o.element === 'blitz' ? '#fff070' : o.element === 'gift' ? '#9aff70' : o.element === 'seele' ? '#e0a0ff' : '#ffffff' });
    }
    if (eigen) this._kombo();
    if (o.krit) { this.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.3, gross: 1.4, farbe: '#ffd040' }); this.wackeln = Math.max(this.wackeln, 0.2); }
    if (waffe?.raub && this.herzen.hp < this.herzen.max && (this.time ?? 0) >= (this._raubT ?? -9) && this.zufall() < waffe.raub) { this.herzen.hp++; this._raubT = (this.time ?? 0) + RAUB_PAUSE; this._heilFunken(this._spieler); }   // Lebensraub, höchstens einmal je Sekunde
    if (!o.nach) {
      const l = Math.hypot(rx, ry) || 1;
      const wucht = (g.boss ? 2.5 : 9) * (o.stark ? 1.4 : 1) * (o.element === 'wucht' ? 1.8 : 1) * (o.sanft ? 0.4 : 1);   // Rundumschlag: nur ein kleines Stück zurück
      g.vx = (rx / l) * wucht; g.vy = (ry / l) * wucht;
      g.benommen = g.boss ? Math.max(g.benommen, GEGNER_ARTEN[g.art].boss ? 0.04 : 0.15) : 0.35;   // Dungeon-Bosse lassen sich vom Dauerfeuer nicht festhalten
      if (g.art === 'boss' && g.zustand !== 'ansturm') g.zustand = 'ruhe';
      if ((GEGNER_ARTEN[g.art].wie ?? g.art) === 'hopser') { g.zustand = 'ruhe'; g.hoch = 0; }
      if (g.zustand === 'zauber' || g.zustand === 'ausholen' || g.zustand === 'stoss') { if (!g.boss) { g.zustand = 'ruhe'; g.cool = 0.8; } }   // Treffer unterbricht Zauber und Ausholen
      if (o.element === 'feuer') g.brennt = 1.1;
      if (o.element === 'gift') { g.gift = 3; g.giftT = 0.5; }
      if (o.element === 'eis') { g.langsam = 2.2; this._wolke(gx - 0.5, gy - 0.5, '#c8f0ff', 5); }
      if (o.element === 'blitz' && !o.kette) {                          // Blitz springt zum nächsten Gegner
        const n = this.gegner.filter((h) => h !== g).map((h) => [h, Math.hypot(this._mitte(h)[0] - gx, this._mitte(h)[1] - gy)]).filter(([, d]) => d < 3).sort((a, b) => a[1] - b[1])[0];
        if (n) {
          const [hx, hy] = this._mitte(n[0]);
          this.blitze.push({ x1: gx, y1: gy, x2: hx, y2: hy, t: 0 });
          this._gegnerGetroffen(world, n[0], Math.max(1, schaden - 1), hx - gx, hy - gy, { element: 'blitz', kette: true });
        }
      }
      if (!o.ohneStopp) this._stoppen(o.krit ? 0.1 : o.stark ? 0.07 : 0.045);   // Treffer-Stopp: macht Wumms (gedeckelt, damit Kombos nicht stocken)
      this.wackeln = Math.max(this.wackeln, o.stark ? 0.16 : 0.07);
      this._ruck = { x: rx / l, y: ry / l, t: 0.09, k: o.stark ? 0.14 : 0.08 };   // Kamera ruckt kurz in Schlagrichtung
      this.ringe.push({ x: gx, y: gy, t: 0, dauer: o.stark ? 0.3 : 0.2, gross: o.stark ? 1.2 : 0.75, farbe: o.farbe ?? '#ffffff' });
    }
    if (!this.gegner.includes(g)) return;
    this._funken(gx, gy);
    if (g.kp > 0) { this.ton(o.stark ? 'rumms' : 'treffer'); if (g.boss) this.wackeln = Math.max(this.wackeln, 0.18); return; }
    this.stopp = Math.max(this.stopp, 0.1);
    this.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.35, gross: 1.5, farbe: '#ffe8a0' });
    if (!o.fern) this.onGegnerWeg?.(g.boss && !g.waechter ? 'boss' : g.id);   // Wächter mit eigener Kennung, sonst trifft es beim Mitspieler den falschen Boss
    if (!o.fern) { this.serie = (this.serie ?? 0) + 1; if (this.serie === 10 || this.serie === 25 || this.serie === 50) this._serieMeldung(); }
    if (!o.fern) this.onBesiegt?.(g);                                     // Kopfgelder, Pech-Schutz (game.js)
    this.gegner.splice(this.gegner.indexOf(g), 1);
    if (o.element === 'seele' && !o.fern && !g.boss) this._seelenKnall(world, gx, gy);   // Seelenwaffe: der Besiegte explodiert
    if (g.waechter) {                                                     // Wächter besiegt: bleibt tot, Lohn in game.js
      (this.flags.waechter ??= {})[g.waechter] = { tot: true };
      this._wolke(g.fx, g.fy - 0.4, '#ece6d6', 26); this._wolke(g.fx, g.fy - 0.4, '#e8c040', 14);
      this.wackeln = 0.5; this.stopp = 0.25; this.ton('boss');
      this.onWaechter?.(g.waechter, Math.round(g.fx), Math.round(g.fy));
      return;
    }
    if (g.boss) {                                                         // Boss besiegt: Merker setzen (öffnet den Ausgang), Herzcontainer
      this.flags.set ??= {};
      if (world.map.boss) this.flags.set[world.map.boss.flag] = true;
      const [f1, f2] = ZERFALL[g.art] ?? ['#ece6d6', '#e8c040'];
      this._wolke(g.fx, g.fy - 0.4, f1, 26);                              // der Boss zerfällt
      this._wolke(g.fx, g.fy - 0.4, f2, 14);
      if (!world.map.dg) this.funde.push({ x: Math.round(g.fx), y: Math.round(g.fy), art: 'container', t: 0 });
      else {                                                              // Dungeon-Boss: Münzregen statt Herzcontainer
        for (let i = 0; i < 14; i++) this.funde.push({ x: g.fx + Math.cos(i * 0.45) * (1 + (i % 3) * 0.5), y: g.fy + Math.sin(i * 0.45) * (1 + (i % 3) * 0.5), art: 'muenze', wert: Math.round((20 + this._stufe * 10) * (1 + (this._w.gier ?? 0))), t: 0 });
        this.runen.push({ x: gx, y: gy + 0.2, t: 0, dauer: 2.2, r: 3, farbe: '#ff3a5a' });
      }
      this.wackeln = 0.5;
      this.stopp = 0.25;
      this.ton('boss');
      this.onBoss?.(Math.round(g.fx), Math.round(g.fy), g.art);
    } else {
      const [f1, f2] = ZERFALL[g.art] ?? ['#5a4a7a', '#5a4a7a'];       // Skelett zerfällt in Knochen, Magier in Funken
      this._wolke(g.fx, g.fy, f1, 7);
      this._wolke(g.fx, g.fy, f2, 5);
      this._fallenLassen(Math.round(g.fx), Math.round(g.fy), 0.3, g.elite ? 1 : 0.3, g.elite ? 10 : 0);   // Weltbuch 10b: 30 % Münzen, Elite sicher
      if (g.elite && g.id && this.zyklus) (this.flags.eliteWeg ??= {})[g.id] = this.zyklus();   // nicht beim Rasten gleich wieder da
      if (g.elite) { this.funde.push({ x: Math.round(g.fx), y: Math.round(g.fy), art: 'truhe', z: null, stufe: this._stufe ?? 1, sorte: this.zufall() < 0.25 ? 'gold' : 'silber', t: 0 }); this.ton('bereit'); }
      this._edelstein(Math.round(g.fx), Math.round(g.fy), g.art, g.elite);
      this._material(Math.round(g.fx), Math.round(g.fy), g, world.map.id);
      if (g.alpha) this._rudelFlieht();
      this.ton('weg');
    }
  }

  // ---------------- Dungeon-Bosse ----------------

  /** Flammenschädel (Kammer 5) und Dämonenfürst (Kammer 10): eigene Angriffe, wütender bei wenig Lebenspunkten, rufen Verstärkung. */
  _bossZug(world, g, dt, dx, dy, dist, a) {
    const f = g.kp / g.kpMax;
    const fuerst = g.art === 'daemonenfuerst';
    const wut = fuerst ? (f < 0.33 ? 1.5 : f < 0.66 ? 1.22 : 1) : (f < 0.5 ? 1.35 : 1);
    if ((!g.ruf1 && f < (fuerst ? 0.66 : 0.5)) || (fuerst && !g.ruf2 && f < 0.33)) {   // Verstärkung rufen
      if (!g.ruf1) g.ruf1 = true; else g.ruf2 = true;
      this._rufen(world, g, fuerst ? ['spucker', 'spucker', 'schatten', 'geist'] : ['schatten', 'schatten', 'hopser']);
      this.wackeln = Math.max(this.wackeln, 0.3);
      this.ton('boss');
      this.runen.push({ x: g.fx + 0.5, y: g.fy + 0.6, t: 0, dauer: 1.2, r: 2.4, farbe: '#ff3a5a' });
    }
    const zu = () => { g.zustand = 'ruhe'; g.t = 0; g.cool = (fuerst ? 1.4 : 1.8) / wut; };
    if (g.zustand === 'ausholen') { if (g.t >= 0.5 / wut) { g.zustand = 'sturz'; g.t = 0; this.ton('ansturm'); } return; }
    if (g.zustand === 'sturz') {                                          // Sturzflug (Schädel) oder Ansturm (Fürst) in deine Richtung
      const v = (fuerst ? 9 : 8) * wut;
      const st = bewege(world, g, g.sx * v * dt, g.sy * v * dt, { gegner: true });
      g.laeuft = 0.15; g.weg = (g.weg ?? 0) + v * dt;
      if (Math.floor(g.t * 30) % 2) this.teilchen.push({ x: g.fx + 0.5, y: g.fy + 0.6, vx: -g.sx * 2, vy: -g.sy * 2, farbe: fuerst ? '#ff3a5a' : '#ff8a20', t: 0, dauer: 0.35, fall: 0 });
      if (st.x || st.y || g.t > 0.6) {
        if (st.x || st.y) { g.benommen = 0.9 / wut; this.wackeln = Math.max(this.wackeln, 0.25); this._wolke(g.fx, g.fy, '#8f897b', 10); this.ton('treffer'); }
        zu();
      }
      return;
    }
    if (g.zustand === 'zauber') {                                         // Feuerring: Kugeln in alle Richtungen
      if (g.t >= 0.7) {
        const n = fuerst ? 14 : 10, d = this.time;
        this._kugelNeu(Array.from({ length: n }, (_, i) => { const w = d + (i / n) * Math.PI * 2; return { fx: g.fx, fy: g.fy - 0.1, vx: Math.cos(w) * 3.6, vy: Math.sin(w) * 3.6, art: 'feuer' }; }));
        this.ringe.push({ x: g.fx + 0.5, y: g.fy + 0.4, t: 0, dauer: 0.35, gross: 2, farbe: '#ff8a20' });
        this.ton('schuss');
        zu();
      }
      return;
    }
    if (g.zustand === 'spirale') {                                        // Dämonenfürst: Feuerspirale
      g.spT = (g.spT ?? 0) - dt;
      if (g.spT <= 0) {
        g.spT = 0.09 / wut;
        const w = g.t * 6.5;
        this._kugelNeu([0, Math.PI].map((o) => ({ fx: g.fx, fy: g.fy - 0.1, vx: Math.cos(w + o) * 3.8, vy: Math.sin(w + o) * 3.8, art: 'feuer' })));
      }
      if (g.t >= 1.8) zu();
      return;
    }
    if (g.zustand === 'runen') {                                          // Dämonenfürst: Runenkreise unter euren Füßen, gleich explodieren sie
      if (g.t >= 0.6) {
        const ziele = [this._mitte(this._spieler), this.netz?.partner?.()].filter(Boolean);
        const liste = [];
        for (const [zx, zy] of ziele) {
          liste.push({ x: zx, y: zy, r: 1.25 });
          for (let i = 0; i < (f < 0.5 ? 3 : 2); i++) { const w = this.zufall() * Math.PI * 2, d = 1.6 + this.zufall() * 1.6; liste.push({ x: zx + Math.cos(w) * d, y: zy + Math.sin(w) * d, r: 1.15 }); }
        }
        this._feldNeu(liste);
        zu();
      }
      return;
    }
    g.cool -= dt;                                                         // Ruhe: schweben (Schädel) oder schreiten (Fürst)
    const w = this.time * 1.7;
    const zx = dx / dist + (fuerst ? 0 : Math.cos(w) * 0.9), zy = dy / dist + (fuerst ? 0 : Math.sin(w) * 0.9);
    const l = Math.hypot(zx, zy) || 1;
    const t = a.tempo * wut * (dist < 1.6 ? 0.2 : 1);
    bewege(world, g, (zx / l) * t * dt, (zy / l) * t * dt, { gegner: true });
    g.laeuft = 0.15; g.weg = (g.weg ?? 0) + t * dt;
    g.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    if (g.cool > 0) return;
    g.zug = (g.zug ?? 0) + 1;
    g.t = 0;
    const plan = fuerst ? ['runen', 'ausholen', 'spirale', 'runen', 'zauber', 'ausholen'] : ['zauber', 'zauber', 'ausholen'];
    g.zustand = plan[g.zug % plan.length];
    if (g.zustand === 'ausholen') { g.sx = dx / dist; g.sy = dy / dist; }
  }

  /** Boss ruft Verstärkung: Gegner erscheinen in roten Wolken um ihn herum. */
  _rufen(world, g, arten) {
    arten.forEach((art, i) => {
      const w = (i / arten.length) * Math.PI * 2 + 0.4;
      for (let d = 2; d <= 4; d++) {
        const x = Math.round(g.fx + Math.cos(w) * d), y = Math.round(g.fy + Math.sin(w) * d);
        if (blockiert(world, x, y, true)) continue;
        const e = this._neu(art, x, y, g.stufe ?? 1);
        e.id = `${world.map.id}:r${++this._rufZahl}`;
        e.cool = 1.2; e.benommen = 0.6;
        this.gegner.push(e);
        this._wolke(x, y, '#ff3a5a', 8);
        break;
      }
    });
  }

  /** Gegnerische Kugeln (Magier, Bosse). Zu zweit schickt der Lenker sie auch zum anderen. */
  _kugelNeu(liste) {
    for (const k of liste) this.kugeln.push({ fx: k.fx, fy: k.fy, vx: k.vx, vy: k.vy, art: k.art, t: 0 });
    if (this.netz?.rolle?.() === 'host') this.netz.senden?.('kugeln', { l: liste.map((k) => [+k.fx.toFixed(2), +k.fy.toFixed(2), +k.vx.toFixed(2), +k.vy.toFixed(2), k.art === 'feuer' ? 1 : 0]) });
  }

  kugelnFern(l) { for (const [fx, fy, vx, vy, f] of l ?? []) this.kugeln.push({ fx, fy, vx, vy, art: f ? 'feuer' : undefined, t: 0 }); }

  /** Runenfelder: erst leuchten sie auf, nach gut einer Sekunde explodieren sie. */
  _feldNeu(liste) {
    for (const f of liste) this.felder.push({ x: f.x, y: f.y, r: f.r, t: 0, dauer: 1.1 });
    this.ton('zauber');
    if (this.netz?.rolle?.() === 'host') this.netz.senden?.('felder', { l: liste.map((f) => [+f.x.toFixed(2), +f.y.toFixed(2), f.r]) });
  }

  felderFern(l) { for (const [x, y, r] of l ?? []) this.felder.push({ x, y, r, t: 0, dauer: 1.1 }); }

  _felder(world, dt, px, py) {
    for (const f of this.felder) {
      f.t += dt;
      if (f.t < f.dauer || f.knall) continue;
      f.knall = true;
      this.wackeln = Math.max(this.wackeln, 0.22);
      this.ringe.push({ x: f.x, y: f.y, t: 0, dauer: 0.35, gross: f.r * 1.4, farbe: '#ff3a5a' }, { x: f.x, y: f.y, t: -0.05, dauer: 0.3, gross: f.r, farbe: '#ffd0e0' });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; this.teilchen.push({ x: f.x, y: f.y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 3 - 2, farbe: i % 2 ? '#ff3a5a' : '#c060ff', t: 0, dauer: 0.45, fall: 0.6 }); }
      this.ton('krach');
      if (!world.p.sprung && !this.sprint && Math.hypot(px - f.x, py - f.y) < f.r && this._autsch(f.x, f.y, gegnerSchaden('boss', this._ws, { boss: true }))) return true;
    }
    this.felder = this.felder.filter((f) => f.t < f.dauer + 0.3);
    return false;
  }

  /** Seelenwaffe: ein besiegter Gegner explodiert in violettem Licht und trifft die um ihn herum. */
  _seelenKnall(world, x, y) {
    this.ringe.push({ x, y, t: 0, dauer: 0.4, gross: 1.8, farbe: '#c060ff' });
    this.runen.push({ x, y, t: 0, dauer: 0.8, r: 1.6, farbe: '#c060ff' });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; this.teilchen.push({ x, y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, farbe: i % 2 ? '#f0d8ff' : '#c060ff', t: 0, dauer: 0.35, fall: 0 }); }
    for (const h of [...this.gegner]) {
      const [hx, hy] = this._mitte(h);
      if (Math.hypot(hx - x, hy - y) < 1.8) this._gegnerGetroffen(world, h, 2 + Math.floor(this._bonus() / 2), hx - x, hy - y, { element: 'seele', farbe: '#c060ff', stark: true });
    }
  }

  /** Grüne Funken und „+♥“ über der Figur (Lebensraub, Lebensstein). */
  _heilFunken(p) {
    if (!p) return;
    const [x, y] = this._mitte(p);
    this.zahlen.push({ x, y: y - 0.7, n: '+♥', t: 0, farbe: '#8aff9a' });
    for (let i = 0; i < 6; i++) this.teilchen.push({ x: x + (this.zufall() - 0.5) * 0.6, y: y + 0.2, vx: 0, vy: -2.4, farbe: i % 2 ? '#8aff9a' : '#ffffff', t: 0, dauer: 0.5, fall: -0.1 });
  }

  // ---------------- Zu zweit: gleiche Gegner, gleiche Treffer ----------------

  /** Mitspieler lenkt die Gegner: hier gleiten sie nur zu den Plätzen, die er schickt. */
  _gastZug(world, g, dt) {
    g.t += dt;
    g.aua = Math.max(0, g.aua - dt);
    g.laeuft = Math.max(0, (g.laeuft ?? 0) - dt);
    g.vx = 0; g.vy = 0;
    const z = g.ziel;
    if (!z) return;
    const k = Math.min(1, dt * 12);
    const ax = g.fx, ay = g.fy;
    if (Math.hypot(z.x - g.fx, z.y - g.fy) > 3) { g.fx = z.x; g.fy = z.y; } else { g.fx += (z.x - g.fx) * k; g.fy += (z.y - g.fy) * k; }
    const d = Math.hypot(g.fx - ax, g.fy - ay);
    if (d > 0.002) { g.laeuft = 0.15; g.weg = (g.weg ?? 0) + d; }
    g.dir = z.dir;
    if (g.zustand !== z.z) { g.zustand = z.z; g.t = 0; }
    g.hoch = z.h;
    g.benommen = z.b;
  }

  /** Der Lenker schickt ungefähr zehn Mal pro Sekunde, wo alle Gegner stehen. */
  _lageSenden(world, dt) {
    this._lageZeit += dt;
    if (this._lageZeit < 0.1) return;
    this._lageZeit = 0;
    if (!this.gegner.length && this._lageLeer) return;
    this._lageLeer = !this.gegner.length;
    const r = (n) => +(+n || 0).toFixed(2);
    this.netz.senden?.('lage', { l: this.gegner.map((g) => [g.id, g.art, r(g.fx), r(g.fy), RICHTUNGEN.indexOf(g.dir), g.zustand, r(g.hoch), g.elite ? 1 : 0, g.kp, r(Math.max(0, g.benommen))]) });
  }

  /** Lage vom Lenker: Gegner nachziehen, neue (vom Boss gerufene) anlegen, fehlende entfernen. */
  lageEmpfangen(world, l) {
    this._lageT = this.time;
    const da = new Set();
    for (const [id, art, x, y, di, z, h, el, kp, b] of l ?? []) {
      da.add(id);
      let g = this.gegner.find((e) => e.id === id);
      if (!g) {
        if (!GEGNER_ARTEN[art]) continue;
        g = this._neu(art, x, y, world.map.gegnerStufe ?? this._stufe ?? 1);
        g.id = id;
        if (el) { g.elite = true; g.kpMax = Math.round(g.kpMax * 2.5); }
        this.gegner.push(g);
        this._wolke(x, y, '#ff3a5a', 6);
      }
      g.ziel = { x, y, dir: RICHTUNGEN[di] ?? 'down', z, h, b };
      g.kp = Math.min(g.kp, kp);
      g.fehlt = 0;
    }
    for (const g of [...this.gegner]) if (!da.has(g.id) && (g.fehlt = (g.fehlt ?? 0) + 1) >= 3) this.entfernen(world, g.id);
  }

  /** Der Mitspieler hat einen Gegner getroffen: dieselben Lebenspunkte abziehen (Boss-Leiste bleibt gleich). */
  /**
   * Treffer für den Mitspieler gesammelt schicken: höchstens 10 Nachrichten je Sekunde.
   * Eine Meisterkunst trifft sonst bis zu 30-mal in 1,2 s, und die Echtzeit-Verbindung lässt nur etwa 10 Nachrichten je Sekunde durch (der Rest ginge verloren).
   */
  _trefferSenden(dt) {
    this._trefferUhr = (this._trefferUhr ?? 0) + dt;
    if (!this._trefferPuffer?.length || this._trefferUhr < 0.1) return;
    this._trefferUhr = 0;
    this.netz?.senden?.('treffer', { l: this._trefferPuffer });             // l: [id, schaden, id, schaden, …]
    this._trefferPuffer = [];
  }

  trefferFern(world, id, s) {
    const g = this.gegner.find((x) => x.id === id || (x.boss && id === 'boss'));
    if (g && s > 0 && s < 999) this._gegnerGetroffen(world, g, s, 0, 0, { fern: true, nach: true });
  }

  /** Schatztruhe des Mitspielers wurde geöffnet: hier auch offen zeigen. */
  dgTruheAuf(n) {
    for (const f of this.funde) if (f.art === 'truhe' && f.dg?.fremd && f.dg.kammer === n) f.art = 'truheLeer';
  }

  /** Ein Herzteil aufgehoben: mitzählen, bei 4 Teilen gibt es ein neues Herz. */
  _herzteil(id) {
    this.flags.taken ??= {};
    this.flags.taken[id] = true;
    this.flags.herzteile = (this.flags.herzteile ?? 0) + 1;
    const ganz = this.flags.herzteile >= HERZTEILE_PRO_HERZ;
    if (ganz) {
      this.flags.herzteile -= HERZTEILE_PRO_HERZ;
      this.herzen.max += 2;
      this.herzen.hp = this.herzen.max;
    } else {
      this.herzen.hp = Math.min(this.herzen.max, this.herzen.hp + 2);   // jedes Herzteil füllt auch ein ganzes Herz auf (höchstens bis voll)
    }
    this.onHerzteil?.(ganz, this.flags.herzteile);
  }

  /** Mit Glück liegt ein Edelstein da (fürs Heimatdorf, data/dorf/schaetze.js). Er rollt ein Stück neben die anderen Funde. */
  _edelstein(x, y, art, elite = false) {
    let id = edelsteinWurf(art, this.zufall, 1 + 0.12 * ((this.flags.dorf?.schwert ?? 1) - 1));   // Schwert-Glück: +12 % pro Stufe
    if (!id && elite) id = ['edel_topas', 'edel_rubin', 'edel_smaragd', 'edel_saphir', 'edel_amethyst'][Math.floor(this.zufall() * 5)];   // Elite: sicher einer
    if (id) this.edelsteinAblegen(x + (this.funde.some((f) => f.x === x && f.y === y) ? 1 : 0), y, id);
  }

  /** Material fällt (Weltbuch 10b): 35 % Familienmaterial, Elite zwei und 25 % Gebietsmaterial. Wird wie ein Edelstein aufgehoben. */
  _material(x, y, g, mapId) {
    this._matMerk ??= { letzte: [] };
    materialWurf(g.art, { elite: g.elite, mapId, zufall: this.zufall, merk: this._matMerk })
      .forEach((id, i) => this.edelsteinAblegen(x + ((i + 1) % 2 ? -1 : 1) * 0.6, y + 0.4 * i, id));
  }

  /** Einen Edelstein auf den Boden legen (auch für die Beute des Bosses). */
  edelsteinAblegen(x, y, id) {
    this.funde.push({ x, y, art: 'edelstein', id, t: 0 });
  }

  /** Mit etwas Glück liegt danach ein Herz oder Münzen da. */
  _fallenLassen(x, y, herzChance, muenzChance, fest = 0) {
    const r = this.zufall();
    const f = this._muenzFaktor ?? 1, gier = Math.min(GIER_MAX, this._w.gier ?? 0);
    if ((this._ws ?? 1) > HERZ_BIS_WS) herzChance = 0;                  // Weltbuch 6b: später heilt man nur an Feuern, mit Tränken und Proviant
    if (fest) {                                                          // Elite: sicher Münzen (10 × Weltstufe)
      this.funde.push({ x, y, art: 'muenze', wert: Math.round(fest * (this._ws ?? 1) * f * (1 + gier) * this.serieBonus()), t: 0 });
      return;
    }
    if (r < herzChance) this.funde.push({ x, y, art: 'herz', t: 0 });
    else if (r < herzChance + Math.min(0.95, muenzChance * (f > 1 ? 1.8 : 1) * (1 + gier))) {
      const st = this._ws ?? this._stufe ?? 1;                           // weiter draußen sind Münzen mehr wert (3 × Weltstufe)
      const wert = Math.round((this.zufall() < 0.2 ? 8 * st : 3 * st + Math.floor(this.zufall() * 3)) * f * (1 + gier) * this.serieBonus());
      if (f > 1) {                                                        // Dungeon: ein kleiner Münzregen (drei Münzen)
        for (let i = 0; i < 3; i++) this.funde.push({ x: x + (i - 1) * 0.45, y: y + (i === 1 ? -0.3 : 0.1), art: 'muenze', wert: Math.max(1, Math.round(wert / 3)), t: 0 });
      } else this.funde.push({ x, y, art: 'muenze', wert, t: 0 });
    }
  }

  /** Schaden in halben Herzen (Gegner, Kugeln, Flammen). true = zusammengebrochen. */
  schaden(n = 1) {
    if (this.ohnmacht) return false;
    if (this.unverwundbar > 0 || this.sprint) return false;
    if (this.schild) { this._blocken(); return false; }
    if (this._w.schutz && this.zufall() < this._w.schutz) {             // Rüstung: der Treffer prallt ab
      this.unverwundbar = UNVERWUNDBAR * 0.5;
      const p = this._spieler;
      if (p) { const [px, py] = this._mitte(p); this.ringe.push({ x: px, y: py, t: 0, dauer: 0.3, gross: 1.1, farbe: '#c8d8ff' }); this.zahlen.push({ x: px, y: py - 0.7, n: 'Abgewehrt', t: 0, farbe: '#c8d8ff' }); }
      this.ton('block');
      return false;
    }
    const vorher = this.herzen.hp;
    this.herzen.hp = Math.max(0, this.herzen.hp - n);
    this.unverwundbar = UNVERWUNDBAR;
    this.laden = null;
    this.ton('aua');
    this.wackeln = Math.max(this.wackeln, 0.18);                         // eigener Treffer: es soll wehtun
    this.stopp = Math.max(this.stopp, 0.06);
    this.rotRand = 0.35;
    this.herzPlatzt = { i: Math.floor((vorher - 1) / 2), t: 0 };
    if (this.serie >= 10) this.zahlen.push({ x: (this._spieler?.fx ?? 0) + 0.5, y: (this._spieler?.fy ?? 0) - 0.9, n: `Serie ${this.serie} vorbei`, t: 0, farbe: '#ffb0b0', vx: 0 });
    this.serie = 0;
    const sp = this._spieler;
    if (sp) this.zahlen.push({ x: sp.fx + 0.5, y: sp.fy - 0.3, n: `-${n}`, t: 0, farbe: '#ff6a6a', stark: true, vx: 0 });
    if (this.herzen.hp <= 0 && this.zuZweit?.()) {                     // zu zweit: liegen bleiben, der andere kann helfen (12 Sekunden)
      this.herzen.hp = 0; this.schub = { x: 0, y: 0 }; this.ohnmacht = { t: 0, dauer: 12 }; this.laden = null; this.schlag = null; this.sprint = null; this.schild = null;
      return true;
    }
    if (this.herzen.hp <= 0) { this.heilen(); this.schub = { x: 0, y: 0 }; this.onTod(); return true; }
    return false;
  }

  /** Getroffen von etwas an (qx, qy): Schaden und Rückstoß weg davon. */
  _autsch(qx, qy, n) {
    if (this.schaden(n)) return true;
    const p = this._spieler;
    if (p) {
      const [px, py] = this._mitte(p);
      const l = Math.hypot(px - qx, py - qy) || 1;
      this.schub = { x: ((px - qx) / l) * 9, y: ((py - qy) / l) * 9 };
    }
    return false;
  }

  /** Zauberkugel zurückschleudern: gleiche Linie, andere Richtung, schneller und golden. */
  _zurueck(kg) {
    kg.vx *= -1.7; kg.vy *= -1.7;
    kg.zurueck = true; kg.t = 0;
    this.ringe.push({ x: kg.fx + 0.5, y: kg.fy + 0.6, t: 0, dauer: 0.22, gross: 0.8, farbe: '#ffe070' });
    for (let i = 0; i < 6; i++) { const a = Math.atan2(kg.vy, kg.vx) + (this.zufall() - 0.5) * 1.4; this.teilchen.push({ x: kg.fx + 0.5, y: kg.fy + 0.6, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, farbe: i % 2 ? '#ffffff' : '#ffe070', t: 0, dauer: 0.2, fall: 0 }); }
    this.stopp = Math.max(this.stopp, 0.05);
    this.ton('schlag3');
  }

  /** Etwas prallt am Schild ab: Funken und ein heller Klang. */
  _blocken(qx, qy) {
    const p = this._spieler;
    if (!p || this.time - (this._blockT ?? -9) < 0.12) return;
    this._blockT = this.time;
    const [px, py] = this._mitte(p);
    const a = qx != null ? Math.atan2(qy - py, qx - px) : -Math.PI / 2;
    const rx = px + Math.cos(a) * 0.6, ry = py - 0.1 + Math.sin(a) * 0.55;
    this.ringe.push({ x: rx, y: ry, t: 0, dauer: 0.2, gross: 0.6, farbe: '#c8ecff' });
    for (let i = 0; i < 7; i++) { const b = a + (this.zufall() - 0.5) * 1.8; this.teilchen.push({ x: rx, y: ry, vx: Math.cos(b) * 4.5, vy: Math.sin(b) * 4.5, farbe: i % 2 ? '#ffffff' : '#a8e0ff', t: 0, dauer: 0.22, fall: 0.3 }); }
    if (this.schild) { this.schild.treffer = 0.18; if (this._spielerWelt) schildBlock(this, this._spielerWelt, qx, qy); }   // Parade, Dornen
    this.ton('block');
  }

  /**
   * Sprintangriff (Krieger, B antippen beim Laufen): sprintet zum nächsten Gegner in Reichweite und bleibt vor ihm stehen,
   * trifft ihn, betäubt ihn 0,5 Sekunden und löst die Sprint-Fähigkeiten aus. Kein Gegner da: kurzer Sprint in Laufrichtung.
   */
  _sprintAngriff(world, winkel) {
    const [px, py] = this._mitte(world.p);
    const weite = this._sprintWeite('sprint');
    let ziel = null, nah = Infinity;
    for (const g of this.gegner) {
      if (!(g.kp > 0)) continue;
      const [gx, gy] = this._mitte(g);
      const d = Math.hypot(gx - px, gy - py) - (g.boss ? 0.6 : 0);
      if (d <= weite + 1 && d < nah) { nah = d; ziel = g; }
    }
    if (ziel) { const [gx, gy] = this._mitte(ziel); winkel = Math.atan2(gy - py, gx - px); }
    this._sprintStart(world, winkel, 'sprint');
    const s = this.sprint;
    if (ziel) {
      const bis = Math.max(0.3, nah - 0.75);                               // Weg bis kurz vor den Gegner
      s.ziel = ziel; s.weite = Math.min(weite + 1, bis); s.dauer = Math.max(0.1, SPRINT_DAUER * (Math.max(s.weite, 1.5) / 4));
    } else { s.weite = Math.min(weite, 3); s.dauer = SPRINT_DAUER * (s.weite / 4); }
  }

  /** Sprintangriff trifft: Schaden, 0,5 Sekunden betäubt (Sternchen), der Krieger bleibt stehen. */
  _sprintTreffer(world, s, g, px, py) {
    const [gx, gy] = this._mitte(g);
    const w = this.waffe();
    this._gegnerGetroffen(world, g, 3 + (s.alt >= 2 ? 1 : 0) + stufenSchaden(s.st) + (s.meister ? 3 : 0) + this._bonus(), (gx - px) * 0.3, (gy - py) * 0.3, { element: w.element, farbe: w.farben?.[1], stark: true, sanft: true });
    if (this.gegner.includes(g)) { g.benommen = Math.max(g.benommen, g.boss ? 0.25 : 0.5); g.ko = 0.5; g.vx *= 0.3; g.vy *= 0.3; }
    this.ringe.push({ x: gx, y: gy, t: 0, dauer: 0.3, gross: 1.4, farbe: '#ffe8a0' });
    s.getroffen.add(g);
    s.t = s.dauer; s.halt = true;                                          // nicht durchrennen
  }

  /** Sprintschlag (Krieger) oder Arkansprung (Magier) beginnt. */
  _sprintStart(world, winkel, art) {
    const p = world.p;
    const id = art === 'blink' ? 'sprung' : 'sprint';
    const st = this.kraft(id);
    const weite = this._sprintWeite(id);
    this.sprint = { art, t: 0, dauer: art === 'blink' ? 0.13 * (weite / 3) : SPRINT_DAUER * (weite / 4), weite, winkel, st, alt: altStufe(st), getroffen: new Set(), spur: [] };
    sprintBeginn(this, this.sprint, ...this._mitte(p));                    // Meister-Komet / Riss der Welten, Arkanriss am Absprung
    p.dir = richtung4(winkel); p.dir8 = richtung8(winkel);
    this.schlag = null; this.laden = null; this.schub = { x: 0, y: 0 };
    const [px, py] = this._mitte(p);
    const f = art === 'blink' ? this.waffe().farben : ['#ffffff', '#ffe8a0'];
    this.ringe.push({ x: px, y: py, t: 0, dauer: 0.25, gross: 1, farbe: f[0] });
    for (let i = 0; i < 10; i++) { const a = winkel + Math.PI + (this.zufall() - 0.5) * 1.6; this.teilchen.push({ x: px, y: py + 0.3, vx: Math.cos(a) * 4, vy: Math.sin(a) * 3 - 1, farbe: art === 'blink' ? f[i % 2] : '#d8c8a8', t: 0, dauer: 0.35, fall: 0.4 }); }
    this.wackeln = Math.max(this.wackeln, 0.08);
    this.ton(art === 'blink' ? 'blink' : 'schlag3');
  }

  /** Während des Sprints: jeden Gegner auf dem Weg umhauen (0,5 Sekunden k. o.), Kugeln zurückwerfen, Gras schneiden. */
  _sprintTick(world, dt) {
    const s = this.sprint;
    const p = world.p;
    s.t += dt;
    const [px, py] = this._mitte(p);
    s.spur.push({ x: px, y: py, t: s.t });
    if (s.spur.length > 9) s.spur.shift();
    if (s.art === 'sprint') {
      if (s.ziel && this.gegner.includes(s.ziel)) {                         // dem Ziel nachlenken, falls es ausweicht
        const [zx, zy] = this._mitte(s.ziel);
        s.winkel = Math.atan2(zy - py, zx - px);
        p.dir = richtung4(s.winkel); p.dir8 = richtung8(s.winkel);
      }
      for (const g of [...this.gegner]) {                                  // der erste Gegner, den er erreicht: Treffer, betäubt, stehen bleiben
        const [gx, gy] = this._mitte(g);
        if (Math.hypot(gx - px, gy - py) > (g.boss ? 1.25 : 0.95)) continue;
        this._sprintTreffer(world, s, g, px, py);
        break;
      }
      for (const kg of this.kugeln) if (!kg.weg && !kg.zurueck && Math.hypot(kg.fx + 0.5 - px, kg.fy + 0.6 - py) < 0.9) this._zurueck(kg);
      const [tx, ty] = fussFeld(p.fx, p.fy);
      this._schneide(world, tx, ty);
      sprintSpur(this, s, px, py);                                         // ab 10: brennende Spur
    }
    if (s.t < s.dauer) return;
    if (s.art === 'sprint' && !s.halt && s.ziel && this.gegner.includes(s.ziel)) {   // am Ziel angekommen: zuschlagen
      const [zx, zy] = this._mitte(s.ziel);
      if (Math.hypot(zx - px, zy - py) <= (s.ziel.boss ? 2 : 1.6)) this._sprintTreffer(world, s, s.ziel, px, py);
    }
    this.sprint = null;
    this.schub = s.halt ? { x: 0, y: 0 } : { x: Math.cos(s.winkel) * 2, y: Math.sin(s.winkel) * 2 };   // am Gegner: stehen bleiben, sonst kleines Ausrutschen
    if (s.art === 'sprint' && s.alt >= 3) this._druckwelle(world, px, py, 1.6 + wachstum(s.st) * 0.8, 2 + stufenSchaden(s.st) + this._bonus(), '#ffe8a0', false);   // ab Stufe 5: Schockwelle
    if (s.art === 'blink' && s.alt >= 2) this._druckwelle(world, px, py, (s.alt >= 3 ? 2.3 : 1.4) + wachstum(s.st) * 0.9, (s.alt >= 3 ? 3 : 2) + stufenSchaden(s.st) + this._bonus(), this.waffe().farben[0], s.alt >= 3);
    sprintEnde(this, world, s, px, py);                                    // Spiegelbilder, Kometensturz, Kettenblitze, Riss der Welten
    if (s.art === 'blink') for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; this.teilchen.push({ x: px, y: py, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, farbe: this.waffe().farben[i % 2], t: 0, dauer: 0.3, fall: 0 }); }
  }

  /** Druckwelle um (x, y): trifft alles im Umkreis. blitze = Arkannova mit Blitzen zu jedem Gegner. */
  _druckwelle(world, x, y, radius, schaden, farbe, blitze) {
    for (const g of [...this.gegner]) {
      const [gx, gy] = this._mitte(g);
      if (Math.hypot(gx - x, gy - y) > radius + (g.boss ? 0.5 : 0)) continue;
      if (blitze) this.blitze.push({ x1: x, y1: y, x2: gx, y2: gy, t: 0 });
      this._gegnerGetroffen(world, g, schaden, gx - x, gy - y, { stark: true, farbe });
    }
    for (let i = 0; i < 3; i++) this.ringe.push({ x, y, t: -i * 0.07, dauer: 0.35, gross: radius * (0.7 + i * 0.3), farbe: i === 1 ? '#ffffff' : farbe });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; this.teilchen.push({ x, y, vx: Math.cos(a) * radius * 3, vy: Math.sin(a) * radius * 2.4, farbe: i % 2 ? '#ffffff' : farbe, t: 0, dauer: 0.35, fall: 0 }); }
    this.wackeln = Math.max(this.wackeln, 0.22);
    this.stopp = Math.max(this.stopp, 0.07);
    this.ton('krach');
  }

  _wolke(x, y, farbe, n, fall = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.zufall();
      this.teilchen.push({ x: x + 0.5, y: y + 0.5, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 1.5 * fall, farbe, t: 0, dauer: 0.45, fall });
    }
  }

  _funken(x, y) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.teilchen.push({ x, y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, farbe: '#ffffff', t: 0, dauer: 0.18, fall: 0 });
    }
  }

  // ---------------- Zeichnen ----------------

  /** Meister-Moment: Abdunkeln und Zauber (alles ab y 998) malt die Welt erst über Tageszeit, Wetter und Stimmung (world.zeichneOben). */
  ueberDemLicht() { return this.dunkel > 0.05 || this.grau > 0.05; }

  /** Was die Welt zwischen ihre Figuren sortiert: [{ y, draw }]. */
  figuren(world, ctx, camX, camY, T) {
    this._spieler = world.p;
    this._kam = { camX, camY, T };                                        // für den Lichtkegel beim Abdunkeln
    const hell = this.ueberDemLicht();                                    // Meister-Moment: eigene Zauber über die Dunkelheit legen
    const out = [];
    const p = world.p;
    for (const f of this.funde) {
      if (!['container', 'herzteil', 'truhe', 'truheAuf', 'truheLeer'].includes(f.art) && f.t > (f.art === 'edelstein' ? FUND_DAUER * 2 : FUND_DAUER) - 3 && Math.floor(f.t * 8) % 2) continue;   // blinkt, kurz bevor er verschwindet
      out.push({ y: f.y - 0.1, draw: () => zeichneFund(ctx, f, f.x * T - camX, f.y * T - camY, T, this.time) });
    }
    out.push(...nebenBilder(this, ctx, camX, camY, T));                  // Bumerangs in der Luft, Bannrunen am Boden
    for (const f of this.felder) out.push({ y: -1e9, draw: () => zeichneRunenkreis(ctx, f.x * T - camX, f.y * T - camY, f.r * T, { t: f.t, dauer: f.dauer, farbe: '#ff2a4a', warnung: true, time: this.time }) });
    for (const r of this.runen) out.push({ y: hell ? 998.3 : -1e9 + 1, draw: () => zeichneRunenkreis(ctx, r.x * T - camX, r.y * T - camY, r.r * T, { t: r.t, dauer: r.dauer, farbe: r.farbe, time: this.time, runen: r.runen ?? 8, gegen: r.gegen, hell: hell ? 1.4 : 1 }) });
    for (const e of this.effekte) {                                       // Stufen-Effekte: Bodenteil unter den Figuren, Leuchtteil ganz oben
      out.push({ y: -1e9 + 2, draw: () => zeichneBodenEffekt(ctx, e, T, camX, camY, this.time) });
      if (!BODEN_EFFEKTE.has(e.art)) out.push({ y: 998.5, draw: () => zeichneEffekt(ctx, e, T, camX, camY, this.time) });
    }
    if (this.dunkel > 0.01 || this.grau > 0.01 || this.sterneT > 0 || this.himmelRiss > 0) out.push({ y: 998, draw: () => zeichneAbdunkeln(ctx, this) });
    for (const g of this.gegner) {
      const zittern = g.zustand === 'ausholen' ? Math.sin(this.time * 80) * T * 0.06 : 0;
      const ansturm = g.zustand === 'ansturm';
      const bild = {
        schritt: ansturm ? Math.floor(this.time * 12) : Math.floor((g.weg ?? 0) / 0.5), laeuft: g.laeuft > 0 || g.zustand === 'sprung' || ansturm,
        aua: g.aua > 0.19 || (g.aua > 0 && Math.floor(g.aua * 30) % 2 === 0), zauber: g.zustand === 'zauber' ? Math.min(1, g.t / ZAUBER_DAUER) : 0, time: this.time, hoch: g.hoch,
        benommen: g.boss && g.benommen > 0 && g.zustand !== 'ausholen', wut: g.zustand === 'ausholen' || ansturm || g.zustand === 'sturz',
        zustand: g.zustand, anteil: g.kp / g.kpMax, alpha: !!g.alpha,
      };
      out.push({ y: g.fy, draw: () => {
        if (g.elite) {                                                    // Elite: goldene Aura
          ctx.globalAlpha = 0.3 + 0.15 * Math.sin(this.time * 5);
          ctx.fillStyle = '#ffd040';
          ctx.beginPath(); ctx.ellipse((g.fx + 0.5) * T - camX, (g.fy + 0.85) * T - camY, T * 0.55, T * 0.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
        zeichneGegnerBild(ctx, g.art, g.fx * T - camX + zittern, g.fy * T - camY - g.hoch * T * 0.45, T, g.dir, bild);
        if (!g.boss && g.kp < g.kpMax && this.time - (g.trefferT ?? -9) < 2) {   // nach einem Treffer: kleiner Lebensbalken für 2 Sekunden
          const bw = Math.round(T * 0.8), bh = Math.max(3, Math.round(T * 0.09)), bx = Math.round((g.fx + 0.1) * T - camX), by = Math.round((g.fy - 0.12 - g.hoch * 0.45) * T - camY);
          ctx.globalAlpha = Math.min(1, (2 - (this.time - g.trefferT)) * 3);
          ctx.fillStyle = '#1d1a2e'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
          ctx.fillStyle = '#4a1420'; ctx.fillRect(bx, by, bw, bh);
          ctx.fillStyle = g.elite ? '#ffd040' : '#ff5a5a'; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, g.kp / g.kpMax)), bh);
          ctx.globalAlpha = 1;
        }
        if (g.elite && Math.sin(this.time * 7 + g.fx) > 0.6) { ctx.fillStyle = '#fff4b0'; ctx.fillRect(Math.round((g.fx + 0.2 + (this.time % 1) * 0.6) * T - camX), Math.round((g.fy + 0.1) * T - camY), Math.max(2, T / 16 * 2), Math.max(2, T / 16 * 2)); }
      } });
    }
    for (const k of this.kugeln) out.push({ y: k.fy, draw: () => zeichneKugel(ctx, k.fx * T - camX, k.fy * T - camY, T, this.time, k.zurueck, k.art) });
    const mx = (p.fx + 0.5) * T - camX, my = (p.fy + 0.55) * T - camY;
    const w = this.waffe();
    const hinten = (a) => Math.sin(a) < -0.35;                            // zeigt nach oben: hinter der Figur
    if (this.schlag) {
      const s = this.schlag;
      const a = s.winkel ?? WINKEL[s.dir];
      out.push({ y: p.fy + (hinten(a) && s.art === 'hieb' ? -0.01 : 0.01), draw: () => (s.art === 'wirbel' ? zeichneWirbel(ctx, mx, my, T, a, s.t / (s.dauer ?? WIRBEL_DAUER), w, this._schlagWeite(true), s) : zeichneHieb(ctx, mx, my, T, a, s.t / (SCHWERT_DAUER * (s.n === 3 ? 1.3 : 1)), w, s, SCHWERT_WINKEL)) });
    } else if (this.sprintLaden) {                                       // Sprintschlag lädt: Klinge zurück, glüht immer heller
      const sl = this.sprintLaden;
      out.push({ y: p.fy + 0.01, draw: () => {
        const k = Math.min(1, sl.t / SPRINT_LADEN);
        ctx.globalAlpha = 0.25 + k * 0.45;
        ctx.fillStyle = w.farben[1];
        ctx.beginPath(); ctx.ellipse(mx, my + T * 0.35, T * (0.3 + k * 0.4), T * (0.12 + k * 0.12), 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        zeichneLaden(ctx, mx, my, T, sl.winkel + Math.PI * 0.85, k >= 0.85, this.time, w);
      } });
    } else if (this.sprint?.art === 'sprint') {
      const sp = this.sprint;
      out.push({ y: p.fy + 0.01, draw: () => zeichneKlinge(ctx, mx + Math.cos(sp.winkel) * T * 0.25, my + Math.sin(sp.winkel) * T * 0.2, T, sp.winkel, w, T * 1.1) });
    } else if (this.laden && this.klasse() === 'krieger') {
      const l = this.laden;
      const a = blickWinkel(p);
      out.push({ y: p.fy + (hinten(a) ? -0.01 : 0.01), draw: () => zeichneLaden(ctx, mx, my, T, a, l.bereit, this.time, w, l.meister) });
    }
    if (this.klasse() === 'magier' && !p.sitz) {                          // Magier: Stab immer in der Hand
      const a = this.wurf?.winkel ?? blickWinkel(p);
      const l = this.laden;
      const rang = rangVon(this.kraft('kugel')), ladeZeit = this._ladeZeit(true);
      out.push({ y: p.fy + (hinten(a) || p.dir === 'up' ? -0.01 : 0.01), draw: () => zeichneStab(ctx, mx, my, T, a, w, { wurf: this.wurf ? this.wurf.t / 0.22 : -1, gross: this.wurf?.gross, laden: l, ladeZeit, rang, time: this.time }) });
      if (l) out.push({ y: -1e9 + 1.5, draw: () => this._ladeKreis(ctx, mx, my + T * 0.42, T, l, ladeZeit) });
    }
    for (const k of this.geschosse) {
      if (k.t < 0) continue;                                              // Meteorhagel: noch nicht geworfen
      out.push({ y: hell ? 998.4 : k.y + 0.4, draw: () => (k.art === 'welle' ? zeichneWelle(ctx, k, T, camX, camY) : zeichneGeschoss(ctx, k, T, camX, camY, this.time, this.geschosse.length > 10)) });
    }
    if (this.sprint) { const sp = this.sprint; out.push({ y: p.fy - 0.02, draw: () => zeichneSpur(ctx, sp, T, camX, camY, sp.art === 'blink' ? w.farben : ['#ffffff', w.farben[1]]) }); }
    if (this.schild) {
      const sch = this.schild;
      out.push({ y: p.fy + 0.02, draw: () => zeichneSchild(ctx, mx, my, T, blickWinkel(p), this.time, sch.treffer > 0 ? (sch.treffer -= 1 / 60) : 0) });
    }
    if (this.ohnmacht || this.partnerLiegt) out.push({ y: 998.6, draw: () => this._belebenBild(ctx, world, T, camX, camY) });
    out.push({ y: 999, draw: () => {
      zeichneTreffer(ctx, T, camX, camY, this);
      for (const g of this.gegner) if (g.ko > 0) zeichneSterne(ctx, (g.fx + 0.5) * T - camX, (g.fy - 0.15 - g.hoch * 0.45) * T - camY, T, this.time);
      if (this.schild) zeichneUhr(ctx, mx, my - T * 1.15, T, Math.min(1, this.schild.t / this._schildDauer()));
      const ts = Math.max(2, Math.round(T * 0.12));
      ctx.lineWidth = ts * 0.8;
      const voll = this.teilchen.length > 200;                          // sehr viele Teilchen (iPhone): verblassende Formteilchen nur noch als Pixel
      const teilchen = (leuchtend) => {
        for (const t of this.teilchen) {
          if (!!t.hell !== leuchtend) continue;
          ctx.globalAlpha = (1 - t.t / t.dauer) * (t.alpha ?? 1);
          const x = t.x * T - camX, y = t.y * T - camY;
          if (t.vx * t.vx + t.vy * t.vy > 16) {                            // schnelle Funken als Striche in Flugrichtung
            ctx.strokeStyle = t.farbe;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - t.vx * T * 0.03, y - t.vy * T * 0.03); ctx.stroke();
          } else if (t.form && !(voll && t.t > t.dauer * 0.55)) teilchenForm(ctx, t, x, y, ts * (t.gross ?? 1));   // Schneeflocke, Münze, Feder … (Spur der Waffe)
          else {
            const g = ts * (t.gross ?? 1) * (t.gross ? 1 + t.t / t.dauer : 1);   // Rauch wird beim Aufsteigen größer
            ctx.fillStyle = t.farbe;
            ctx.fillRect(Math.round(x - g / 2), Math.round(y - g / 2), Math.round(g), Math.round(g));
          }
        }
      };
      teilchen(false);                                                     // Staub, Rauch
      ctx.globalCompositeOperation = 'lighter';
      teilchen(true);                                                      // Funken glühen (ein Wechsel pro Bild)
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      zeichneBlitzlicht(ctx, this);
    } });
    return out;
  }

  /** Herzen oben links, darunter (nur in Dungeons) die kleinen Schlüssel. */
  hud(ctx, W, H, T, schluessel = null) {
    zeichneBanner(ctx, this, W, H, T);                                   // Name des Meister-Angriffs
    const { max, hp } = this.herzen;
    const s = Math.max(1, Math.round(T / 16));            // Pixelgröße eines Herzens (9x8 Pixel)
    const knapp = hp <= 2 && max > 2;
    const rand = Math.max((this.rotRand ?? 0) / 0.35 * 0.38, knapp ? 0.1 + 0.06 * Math.sin(this.time * 10) : 0);
    if (rand > 0.01) {                                                     // roter Rand: getroffen oder fast keine Herzen mehr
      const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
      v.addColorStop(0, 'rgba(200,20,40,0)');
      v.addColorStop(1, `rgba(200,20,40,${rand.toFixed(3)})`);
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < max / 2; i++) {
      const voll = hp - i * 2;
      const letztes = knapp && i === Math.floor((hp - 1) / 2);
      const puls = letztes ? (Math.sin(this.time * 10) > 0.4 ? 1 : 0) : 0;   // das letzte Herz pocht
      zeichneHerz(ctx, Math.round(T * 0.3 + i * s * 10 - puls * s * 0.5), Math.round(T * 0.3 - puls * s * 0.5), s + puls * 0, voll >= 2 ? 1 : voll === 1 ? 0.5 : 0);
      if (this.herzPlatzt?.i === i) {                                      // verlorenes Herz platzt in Splitter
        const k = this.herzPlatzt.t / 0.4, hx = T * 0.3 + i * s * 10 + s * 4.5, hy = T * 0.3 + s * 4;
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#e83048';
        for (let j = 0; j < 4; j++) { const w = j * 1.57 + 0.8; ctx.fillRect(Math.round(hx + Math.cos(w) * k * T * 0.7 - s), Math.round(hy + Math.sin(w) * k * T * 0.7 + k * k * T * 0.4 - s), s * 2, s * 2); }
        ctx.globalAlpha = 1;
      }
    }
    const kombo = this.kombo && this.time - this.kombo.t < 1.6 && this.kombo.n >= 3 ? this.kombo : null;
    if (kombo || (this.serie ?? 0) >= 3) {                                // Kombo und Serie rechts am Rand
      ctx.save();
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      const x = W - T * 0.35, y = H * 0.3;
      const zeile = (text, yy, groesse, farbe, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.font = `bold ${Math.round(groesse)}px "Trebuchet MS", Arial, sans-serif`;
        ctx.fillStyle = DUNKEL_HUD;
        for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) ctx.fillText(text, x + ox, yy + oy);
        ctx.fillStyle = farbe;
        ctx.fillText(text, x, yy);
      };
      if (kombo) {
        const pop = 1 + Math.max(0, kombo.pop) * 2.4;
        const farbe = kombo.n >= 50 ? `hsl(${Math.floor(this.time * 300) % 360},100%,70%)` : kombo.n >= 25 ? '#ff9a40' : kombo.n >= 10 ? '#ffd040' : '#ffffff';
        zeile(`${kombo.n}`, y, T * 0.75 * pop, farbe, Math.min(1, (1.6 - (this.time - kombo.t)) * 2));
        zeile('Kombo', y + T * 0.55, T * 0.32, '#f2e8cc', Math.min(1, (1.6 - (this.time - kombo.t)) * 2));
      }
      if ((this.serie ?? 0) >= 3) zeile(`Serie ${this.serie}${this.serieBonus() > 1 ? `  Münzen ×${String(this.serieBonus()).replace('.', ',')}` : ''}`, y + T * 1.05, T * 0.34, this.serieBonus() > 1 ? '#9affc0' : '#d8e8d0');
      ctx.restore();
    }
    const teile = this.flags.herzteile ?? 0;                          // gesammelte Herzteile: ein Herz, viertelweise gefüllt
    if (teile > 0) zeichneHerz(ctx, Math.round(T * 0.3 + (max / 2) * s * 10 + s * 3), Math.round(T * 0.3), s, 0, teile);
    if (schluessel !== null) zeichneSchluessel(ctx, Math.round(T * 0.3), Math.round(T * 0.3 + s * 11), s, schluessel);
    const boss = this.gegner.find((g) => g.boss && GEGNER_ARTEN[g.art]?.name);   // Lebensleiste des Bosses (unten in der Mitte)
    if (boss) {
      const bw = Math.min(W * 0.56, T * 8), bh = Math.max(6, Math.round(T * 0.28));   // oben rechts: verdeckt weder Figur noch Uhr
      const bx = Math.round(W - bw - T * 0.4), by = Math.round(T * 1.15);
      const rand = Math.max(2, Math.round(T * 0.08));
      ctx.fillStyle = '#1d1a2e';                                          // Rahmen: dunkel, goldene Kante
      ctx.fillRect(bx - rand * 2, by - rand * 2, bw + rand * 4, bh + rand * 4);
      ctx.fillStyle = '#a87a30';
      ctx.fillRect(bx - rand, by - rand, bw + rand * 2, bh + rand * 2);
      ctx.fillStyle = '#2a0a12';
      ctx.fillRect(bx, by, bw, bh);
      const k = Math.max(0, boss.kp / boss.kpMax);
      boss._nachlauf = Math.max(k, (boss._nachlauf ?? k) - 0.004);       // weiße Nachlaufleiste zeigt den letzten Treffer
      ctx.fillStyle = '#ffe8d0';
      ctx.fillRect(bx, by, Math.round(bw * boss._nachlauf), bh);
      ctx.fillStyle = k < 0.33 ? '#ff2a40' : k < 0.66 ? '#ff7a30' : '#d0304a';
      ctx.fillRect(bx, by, Math.round(bw * k), bh);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(bx, by, Math.round(bw * k), Math.max(1, Math.round(bh / 3)));
      ctx.fillStyle = '#1d1a2e';                                          // Kerben bei einem Viertel, der Hälfte und drei Vierteln
      for (const q of [0.25, 0.5, 0.75]) ctx.fillRect(Math.round(bx + bw * q), by, Math.max(1, Math.round(rand / 2)), bh);
      const name = boss.name ?? GEGNER_ARTEN[boss.art].name;              // Name als Plakette über der Leiste
      ctx.font = `bold ${Math.round(T * 0.4)}px "Trebuchet MS", Arial, sans-serif`;
      const nw = ctx.measureText(name).width + T * 0.5, nh = Math.round(T * 0.52);
      const nx = Math.round(bx + bw / 2 - nw / 2), ny = Math.round(by - rand * 2 - nh + 2);
      ctx.fillStyle = '#1d1a2e'; ctx.fillRect(nx - 2, ny - 2, nw + 4, nh + 4);
      ctx.fillStyle = '#4a1420'; ctx.fillRect(nx, ny, nw, nh);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd8e0';
      ctx.fillText(name, bx + bw / 2, ny + nh / 2 + 1);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    }
  }
}

/** Kleiner Schlüssel und Anzahl (nur in Dungeons). */
function zeichneSchluessel(ctx, x, y, s, n) {
  const px = (cx, cy, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x + cx * s, y + cy * s, w * s, h * s); };
  px(0, 0, 5, 5, '#1d1a2e'); px(1, 1, 3, 3, '#f0c030'); px(2, 2, 1, 1, '#1d1a2e');
  px(4, 1, 6, 3, '#1d1a2e'); px(5, 2, 5, 1, '#f0c030'); px(7, 3, 1, 2, '#1d1a2e'); px(9, 3, 1, 2, '#1d1a2e');
  ctx.font = `bold ${s * 8}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d1a2e';
  ctx.fillText(`× ${n}`, x + 12 * s + 1, y - s + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`× ${n}`, x + 12 * s, y - s);
}

const HERZ = [
  '.XX...XX.',
  'XooX.XooX',
  'XoooXoooX',
  'XoooooooX',
  '.XoooooX.',
  '..XoooX..',
  '...XoX...',
  '....X....',
];

/**
 * Ein Herz aus Pixeln; anteil 1 = voll, 0.5 = halb, 0 = leer.
 * viertel = 1..4: so viele Viertel sind gefüllt (Herzteile: oben links, oben rechts, unten links, unten rechts).
 */
export function zeichneHerz(ctx, x, y, s, anteil, viertel = 0) {
  const imViertel = (r, c) => {
    const nr = (r <= 3 ? 0 : 2) + (c <= 4 ? 0 : 1);
    return nr < viertel;
  };
  HERZ.forEach((zeile, r) => {
    for (let c = 0; c < zeile.length; c++) {
      const z = zeile[c];
      if (z === '.') continue;
      let farbe = '#1d1a2e';
      const voll = viertel ? imViertel(r, c) : anteil === 1 || (anteil === 0.5 && c < 4.5);
      if (z === 'o') farbe = voll ? (r === 1 && c % 4 === 2 ? '#ffb0b8' : '#e83048') : '#5a3040';
      ctx.fillStyle = farbe;
      ctx.fillRect(x + c * s, y + r * s, s, s);
    }
  });
}

function zeichneFund(ctx, f, ox, oy, T, time) {
  const u = T / 16;
  const hop = Math.sin(time * 5 + f.x) * u * 0.8;
  ctx.fillStyle = 'rgba(10,20,10,0.25)';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + 12 * u), Math.round(6 * u), Math.round(2 * u));
  if (f.art === 'truhe' || f.art === 'truheAuf') {                       // Welt-Truhe (alle 20 Minuten neu): Holz mit Goldbeschlag
    const auf = f.art === 'truheAuf';
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(ox + x * u), Math.round(oy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
    if (!auf) { ctx.fillStyle = `rgba(255,230,140,${0.18 + 0.12 * Math.sin(time * 3 + f.x)})`; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 9 * u, 9 * u, 0, Math.PI * 2); ctx.fill(); }
    const [holz, holzHell, holzDunkel, band, bandHell, licht] = {
      silber: ['#5a6a8a', '#7a8aaa', '#3a4660', '#d8e0ea', '#ffffff', 'rgba(170,210,255,'],
      gold: ['#c89020', '#f0c040', '#8a5a10', '#fff0a0', '#ffffff', 'rgba(255,220,100,'],
    }[f.sorte] ?? ['#8a5428', '#b07038', '#5a3418', '#e0a830', '#f0c040', 'rgba(255,230,140,'];
    if (!auf && f.sorte === 'gold') {                                   // Goldtruhe: Lichtstrahl nach oben, von weitem zu sehen
      ctx.fillStyle = `${licht}${0.12 + 0.08 * Math.sin(time * 4)})`;
      ctx.fillRect(Math.round(ox + 4 * u), Math.round(oy - 40 * u), Math.ceil(8 * u), Math.ceil(46 * u));
    }
    if (!auf && f.sorte) { ctx.fillStyle = `${licht}${0.22 + 0.12 * Math.sin(time * 3 + f.x)})`; ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 9 * u, 11 * u, 0, Math.PI * 2); ctx.fill(); }
    p(1, 7, 14, 8, '#1d1a2e'); p(2, 8, 12, 6, holz); p(2, 8, 12, 1, holzHell); p(2, 11, 12, 1, holzDunkel);
    p(2, 8, 2, 6, band); p(12, 8, 2, 6, band);
    if (auf) {
      p(1, 2, 14, 6, '#1d1a2e'); p(2, 3, 12, 4, '#6a3a18'); p(3, 6, 10, 2, '#ffe070');   // Deckel offen, Gold leuchtet
      p(5, 6, 2, 1, '#fff8c0'); p(9, 5, 2, 1, '#fff8c0');
    } else {
      p(1, 4, 14, 4, '#1d1a2e'); p(2, 5, 12, 3, holzHell); p(2, 5, 12, 1, bandHell);
      p(2, 5, 2, 3, bandHell); p(12, 5, 2, 3, bandHell);
      p(7, 7, 2, 3, '#1d1a2e'); p(7, 7, 2, 2, '#f8d860');                // Schloss
      if (Math.floor(time * 2 + f.x) % 3 === 0) { p(13, 2, 1, 3, '#ffffff'); p(12, 3, 3, 1, '#ffffff'); }
    }
    return;
  }
  if (f.art === 'container') {                                          // Herzcontainer: großes, leuchtendes Herz
    ctx.fillStyle = `rgba(255,220,120,${0.25 + 0.15 * Math.sin(time * 4)})`;
    ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 7 * u + hop, 9 * u, 0, Math.PI * 2); ctx.fill();
    zeichneHerz(ctx, Math.round(ox + 8 * u - 9 * Math.round(u * 1.6) / 2), Math.round(oy + 1 * u + hop), Math.max(1, Math.round(u * 1.6)), 1);
  } else if (f.art === 'herzteil') {                                  // Herzteil: ein Viertel-Herz, das funkelt
    const s = Math.max(1, Math.round(u * 1.2));
    ctx.fillStyle = `rgba(255,200,220,${0.2 + 0.12 * Math.sin(time * 4)})`;
    ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 7 * u + hop, 7 * u, 0, Math.PI * 2); ctx.fill();
    zeichneHerz(ctx, Math.round(ox + 8 * u - 4.5 * s), Math.round(oy + 3 * u + hop), s, 0, 1);
    if (Math.floor(time * 3 + f.x) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(ox + 12 * u), Math.round(oy + 2 * u + hop), Math.max(1, Math.round(u)), Math.max(1, Math.round(u))); }
  } else if (f.art === 'edelstein') {                                 // Edelstein: geschliffene Raute mit Glanz
    const e = EDELSTEINE[f.id] ?? MATERIALIEN[f.id] ?? EDELSTEINE.edel_topas;
    const cx = ox + 8 * u, cy = oy + 7 * u + hop;
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(cx + x * u), Math.round(cy + y * u), Math.ceil(w * u), Math.ceil(h * u)); };
    ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(time * 5 + f.x)})`;
    ctx.beginPath(); ctx.arc(cx, cy, 6 * u, 0, Math.PI * 2); ctx.fill();
    p(-1, -5, 2, 1, '#1d1a2e'); p(-3, -4, 6, 1, '#1d1a2e'); p(-4, -3, 8, 3, '#1d1a2e'); p(-3, 0, 6, 2, '#1d1a2e'); p(-2, 2, 4, 1, '#1d1a2e'); p(-1, 3, 2, 1, '#1d1a2e');
    p(-2, -4, 4, 1, e.hell); p(-3, -3, 6, 2, e.farbe); p(-2, -1, 4, 2, e.farbe); p(-1, 1, 2, 2, e.farbe);
    p(-2, -3, 2, 1, e.hell); p(1, -1, 1, 2, 'rgba(0,0,0,0.18)');
    if (Math.floor(time * 3 + f.x) % 4 === 0) { p(3, -6, 1, 3, '#ffffff'); p(2, -5, 3, 1, '#ffffff'); }
  } else if (f.art === 'herz') zeichneHerz(ctx, Math.round(ox + 4 * u), Math.round(oy + 3 * u + hop), Math.max(1, Math.round(u * 0.9)), 1);
  else {
    const cx = ox + 8 * u, cy = oy + 7 * u + hop;
    ctx.fillStyle = '#1d1a2e';
    ctx.fillRect(Math.round(cx - 3 * u), Math.round(cy - 4 * u), Math.round(6 * u), Math.round(8 * u));
    ctx.fillStyle = f.wert >= 5 ? '#e8e8f8' : '#f0c030';
    ctx.fillRect(Math.round(cx - 2 * u), Math.round(cy - 3 * u), Math.round(4 * u), Math.round(6 * u));
    ctx.fillStyle = f.wert >= 5 ? '#ffffff' : '#fff0a0';
    ctx.fillRect(Math.round(cx - 1 * u), Math.round(cy - 2 * u), Math.round(1 * u), Math.round(3 * u));
  }
}

function zeichneKugel(ctx, ox, oy, T, time, gold = false, art = null) {
  const u = T / 16;
  const r = (3 + Math.sin(time * 20) * 0.5) * u;
  ctx.fillStyle = 'rgba(10,10,20,0.3)';
  ctx.fillRect(Math.round(ox + 5 * u), Math.round(oy + 13 * u), Math.round(6 * u), Math.round(1.5 * u));
  ctx.fillStyle = '#1d1a2e';
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r + u, 0, Math.PI * 2); ctx.fill();
  const feuer = art === 'feuer' && !gold;                              // Feuerkugel der Bosse: orange mit gelbem Kern
  ctx.fillStyle = gold ? 'rgba(255,224,112,0.45)' : feuer ? 'rgba(255,120,30,0.4)' : 'rgba(255,106,213,0.35)';   // Zauberkugel der Gegner: rosa-violett; zurückgeschlagen: golden
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r + (gold ? 3.5 : 2.5) * u, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = gold ? '#ffd040' : feuer ? '#ff6a20' : '#ff6ad5';
  ctx.beginPath(); ctx.arc(ox + 8 * u, oy + 8 * u, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = feuer ? '#fff0a0' : '#ffd0f4';
  ctx.fillRect(Math.round(ox + 7 * u), Math.round(oy + 6.5 * u), Math.round(1.5 * u), Math.round(1.5 * u));
}
