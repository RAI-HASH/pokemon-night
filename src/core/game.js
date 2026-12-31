// Das Herzstück: Spielschleife, Zeichenfläche, Auto-Speichern, Begegnungen und Kämpfe.
//
// Auto-Speichern passiert:
//  - sobald die App in den Hintergrund geht oder geschlossen wird (visibilitychange / pagehide)
//  - zusätzlich alle 5 Sekunden, falls etwas dazwischenkommt (z. B. Akku leer, App wird vom System beendet)
// Beim nächsten Start wird der gespeicherte Stand geladen: gleicher Ort, gleiches Team.

import { kraftUmstellen, rang, FAEHIGKEITEN } from '../../data/abenteuer/faehigkeiten.js';
import { AufwertSzene } from '../ui/aufwertszene.js';
import { kopfgeldZaehlen, pechVorbei } from '../abenteuer/kopfgeld.js';
import { splitterPech, istMaterial, regionVon } from '../abenteuer/material.js';
import { ORTE } from '../../data/maps/orte.js';
import { outfitVon } from '../../data/abenteuer/outfits.js';
import { zyklus, truheBeute, teilen, TRUHEN_TAKT_MIN } from '../abenteuer/beute.js';
import { waffeFinden, zufallsWaffe } from '../abenteuer/waffenwahl.js';
import { loadGame, saveGame, requestPersistentStorage, umrechnen } from './save.js';
import { World } from '../world/world.js';
import { Dialog } from '../ui/dialog.js';
import { pill } from '../ui/theme.js';
import { PauseMenu } from '../ui/pause.js';
import { Shop } from '../ui/shop.js';
import { FusionMenu } from '../ui/fusion-menu.js';
import { BoxMenu } from '../ui/box-menu.js';
import { MAX_PARTY } from '../systems/box/box.js';
import { beep, jingle, klang, rumms } from './audio.js';
import { Film } from '../world/film.js';
import { FILME } from '../../data/story/filme.js';
import { sceneFor } from '../battle/battle-scene.js';
import { Battle } from '../battle/battle.js';
import { pickEncounter } from '../battle/battle-logic.js';
import { syncDex, markSeen, markCaught } from '../systems/dex/dex.js';
import { EvolutionScene } from '../ui/evolution-scene.js';
import { weatherFor, isOutdoor, weltZeit } from '../systems/zeit/zeit.js';
import { pickBerry, berryReady, minutesLeft } from '../systems/beeren/beeren.js';
import { talkToGiver, questLog } from '../systems/quests/quests.js';
import { SAFARI_FEE, SAFARI_STEPS, SAFARI_BALLS, SAFARI_MAP, SAFARI_GATE, SAFARI_BALL_ID, startSafari, safariStep, endSafari } from '../systems/safari/safari.js';
import { TOWER_ROUNDS, TOWER_CHAMPION_FLAG, towerLevel, towerTrainer, towerPrize, ensureTower } from '../systems/kampfturm/kampfturm.js';
import { createMonster, nameOf, typeOf, isAlive, healAll, ensurePP, ensureAnlagen, maxHp } from '../monsters/monster.js';
import { TYPES } from '../../data/types/types.js';
import { ITEMS, MONEY_NAME } from '../../data/items/items.js';
import startdorf from '../../data/maps/startdorf.js';
import { TRAINERS, BADGE_TOTAL } from '../../data/trainers/trainers.js';
import { RASTFEUER, STORY_BOSSE, MAPS } from '../../data/maps/index.js';
import { ABILITIES } from '../../data/world/abilities.js';
import { meets, meetsOhneKampf } from '../world/gates.js';
import { MIT_MONSTERN, ABENTEUER_SPERREN, OHNE_LEUTE } from '../../data/spielmodus.js';
import { ODA_ABSCHIED } from '../../data/story/geschichte.js';
import { WAECHTER, trophaeId } from '../../data/abenteuer/gegner.js';
import { aktVon } from '../abenteuer/balance.js';
import { istKampf } from '../abenteuer/welt.js';
import { Abenteuer } from '../abenteuer/abenteuer.js';
import { Dungeon } from '../abenteuer/dungeon.js';
import { DUNGEON_KARTEN } from '../../data/maps/dungeon.js';
import { zeichneNachtlichter } from '../world/nachtlicht.js';
import { zeichneLicht, dunkelheit, lichtRadius } from '../world/licht.js';
import { zeichneWeltuhr } from '../ui/weltuhr.js';
import { ruestungAnwenden } from '../abenteuer/ruestung.js';
import { ausruestungMenue } from '../abenteuer/ausruestung.js';
import { istKartenOrt, bannerFuer } from '../systems/weltkarte/weltkarte.js';
import { sprichUndBuche } from '../systems/chronik/chronik.js';
import { OrtsBanner } from '../ui/ortsbanner.js';
import { Auswahl } from '../ui/auswahl.js';
import { zeigeProfil, profilAnwenden } from '../ui/profil.js';
import { DorfSpiel } from '../dorf/dorf-spiel.js';
import { dorfKarte, neuesDorf, schwertBonus, truheAnzahl, DORF_TUER } from '../dorf/dorf.js';
import { hausKarte } from '../dorf/haus.js';
import { zeichneStimmung } from '../world/stimmung.js';
import { bossBeute, istSchatzFund, schatzFinden } from '../dorf/schaetze.js';
import { BOSS_BEUTE } from '../../data/dorf/schaetze.js';
import { Online } from '../online/online.js';
import { fotoMachen } from '../ui/foto.js';

const FADE_SECONDS = 0.18;          // Überblendung beim Betreten von Türen
const HEAL_BALL_SECONDS = 0.18;     // so lange dauert es, bis ein Ball im Heilgerät liegt
const HEAL_BEEPS = [1.3, 1.9, 2.5]; // Piep, Piep, Piep
const HEAL_SECONDS = 3.0;           // nach so vielen Sekunden sind alle Monster fit
const AUTOSAVE_SECONDS = 5;
const GLOCKE_ABSTAND = 25 * 60;   // so viele Sekunden Wildnis bis zum nächsten Glockenschlag
const TILES_ACROSS_PORTRAIT = 11;   // Maßstab für Menüs, Kampf und Texte: so viele Felder breit im Hochformat
const TILES_HIGH_LANDSCAPE = 9;     // und so viele hoch im Querformat
const WELT_FELDER_HOCH = 15;        // Welt in feinerer Pixeloptik: so viele Felder sieht man im Hochformat nebeneinander
const WELT_FELDER_QUER = 12;        // und so viele übereinander im Querformat
const KUNSTPIXEL = 16;              // ein Feld ist 16 Kunstpixel breit
/** Kurzer Text für geteilte Beute: „20 Münzen, 1 Rubin“. */
function beuteText(b) {
  return [b.muenzen ? `${b.muenzen} ${MONEY_NAME}` : null, ...Object.entries(b.items ?? {}).map(([id, n]) => `${n} ${ITEMS[id]?.name ?? id}`), b.waffe ? 'eine Kopie der Waffe' : null].filter(Boolean).join(', ') || 'nichts';
}

const ABENTEUER_TOENE = {          // kurze Geräusche für Schwert und Co.
  schlag: () => beep(520, 0.05),
  gras: () => beep(300, 0.05),
  treffer: () => { beep(220, 0.05); rumms(0.09, 1400, 0.16); },
  rumms: () => { beep(160, 0.06); rumms(0.16, 1100, 0.26); },                // dicker Treffer (dritter Kombo-Schlag, Wirbel)
  schlag3: () => { klang(900, 300, 0.12, { typ: 'square', volume: 0.06 }); },
  zauber: (st = 1) => {                                                     // Arkankugel: höher und voller je Stufe
    const h = 2 ** (st / 36);
    klang(1400 * h, 500 * h, 0.12, { typ: 'triangle', volume: 0.1 }); beep(1800 * h, 0.03, 0, 0.05);
    if (st >= 10) klang(700 * h, 250 * h, 0.12, { typ: 'triangle', volume: 0.06 });
    if (st >= 15) klang(2800, 1400, 0.1, { typ: 'sine', volume: 0.04 });
  },
  blink: () => { klang(260, 2600, 0.09, { typ: 'sine', volume: 0.1 }); beep(1760, 0.05, 0.09, 0.06); },   // Arkansprung: Wusch-Ping
  laden: (f = 0) => beep(220 + f * 880, 0.035, 0, 0.035),                  // Felswurf lädt: Ton steigt
  meisterLaden: () => klang(80, 320, 1.45, { typ: 'sawtooth', volume: 0.05 }),
  meteor: (i = 0) => rumms(0.3, 700 - i * 80, 0.26),                       // jeder Meteor etwas tiefer
  // düsterer Wald (leise, ab und zu)
  waldBrummen: () => klang(55, 48, 2.2, { typ: 'sine', volume: 0.05 }),
  ast: () => { rumms(0.06, 3200, 0.12); rumms(0.05, 2400, 0.08, 0.07); },
  kraehe: () => { klang(900, 520, 0.16, { typ: 'sawtooth', volume: 0.035 }); klang(860, 480, 0.18, { typ: 'sawtooth', volume: 0.03, delay: 0.24 }); },
  eule: () => { klang(420, 380, 0.28, { typ: 'sine', volume: 0.06 }); klang(400, 340, 0.5, { typ: 'sine', volume: 0.06, delay: 0.42 }); },
  wurf: () => klang(200, 600, 0.25, { typ: 'triangle', volume: 0.1 }),
  block: () => { beep(1400, 0.04, 0, 0.12); beep(2100, 0.05, 0.03, 0.08); },   // etwas prallt am Schild ab
  schild: () => { beep(520, 0.05); beep(780, 0.08, 0.04); },               // Schild hoch
  krach: () => { rumms(0.38, 700, 0.34); beep(90, 0.18, 0.02, 0.1); },      // Felsbrocken schlägt ein
  weg: () => { beep(660, 0.06); beep(880, 0.08, 0.06); },
  aua: () => { beep(150, 0.12); beep(110, 0.12, 0.08); },
  fund: () => { beep(988, 0.06); beep(1319, 0.1, 0.06); },
  ansturm: () => beep(120, 0.2),
  wirbel: () => { beep(700, 0.05); beep(900, 0.05, 0.05); beep(1100, 0.08, 0.1); },
  bereit: () => beep(1568, 0.06),
  schuss: () => beep(240, 0.08),
  boss: () => { beep(330, 0.15); beep(494, 0.15, 0.15); beep(659, 0.3, 0.3); },
  kombo: () => { beep(1047, 0.06); beep(1319, 0.06, 0.06); beep(1568, 0.12, 0.12); },
  meister: () => { klang(70, 440, 0.7, { typ: 'sawtooth', volume: 0.06 }); beep(523, 0.18, 0.08); beep(659, 0.18, 0.18); beep(784, 0.25, 0.28); beep(1047, 0.5, 0.4); },   // Meister-Angriff baut sich auf
  donner: () => { rumms(0.8, 420, 0.5); klang(90, 30, 0.9, { typ: 'sine', volume: 0.22 }); beep(60, 0.5, 0.04, 0.14); },   // gottgleicher Einschlag
  // Meisterkünste der Krieger-Waffen: jede klingt anders
  kAusholen: () => { klang(140, 900, 0.22, { typ: 'sawtooth', volume: 0.05, tief: 1800 }); rumms(0.22, 3200, 0.07); },   // Luft wird angesogen
  kHieb: () => { klang(2200, 140, 0.3, { typ: 'sawtooth', volume: 0.07 }); rumms(0.35, 2600, 0.3); beep(70, 0.3, 0.02, 0.12); },   // Riesenhieb
  kStahl: () => { beep(1760, 0.3, 0, 0.05); beep(2349, 0.4, 0.03, 0.04); beep(2637, 0.6, 0.06, 0.03); rumms(0.2, 4000, 0.12); },   // Stahl klirrt
  kFeuer: () => { rumms(0.6, 900, 0.3); klang(300, 70, 0.6, { typ: 'sawtooth', volume: 0.06, tief: 700 }); },   // Fauchen
  kEis: () => { beep(3136, 0.08, 0, 0.05); beep(2637, 0.1, 0.05, 0.05); beep(3520, 0.18, 0.1, 0.04); rumms(0.3, 5000, 0.12); },   // Eis knackt
  kDrache: () => { klang(220, 70, 1.1, { typ: 'sawtooth', volume: 0.09, tief: 900 }); klang(330, 100, 0.9, { typ: 'square', volume: 0.04, tief: 700, delay: 0.05 }); rumms(0.9, 600, 0.2); },   // Gebrüll
  kGruft: () => { klang(110, 55, 1.2, { typ: 'sine', volume: 0.14 }); klang(165, 80, 1.2, { typ: 'triangle', volume: 0.05, delay: 0.1 }); rumms(0.5, 400, 0.25); },   // Grabesglocke
  kZisch: () => { rumms(0.5, 7000, 0.07); rumms(0.4, 6000, 0.06, 0.3); klang(500, 300, 0.4, { typ: 'sawtooth', volume: 0.02, tief: 2000 }); },   // Schlangen zischen
  kBlut: () => { beep(55, 0.12, 0, 0.18); beep(50, 0.16, 0.18, 0.16); klang(400, 200, 0.9, { typ: 'sine', volume: 0.05, delay: 0.2 }); },   // Herzschlag
  kGold: () => { for (let i = 0; i < 6; i++) beep(1568 + i * 220, 0.06, i * 0.05, 0.05); beep(2093, 0.3, 0.32, 0.05); },   // Münzen klimpern
  kSturm: () => { rumms(0.7, 5000, 0.12); klang(80, 1200, 0.5, { typ: 'square', volume: 0.04 }); },   // Sturm lädt sich auf
  kLava: () => { rumms(1.1, 300, 0.35); klang(60, 35, 1.2, { typ: 'sawtooth', volume: 0.07, tief: 300 }); },   // Erde reißt, Lava grollt
  kSeele: () => { klang(880, 440, 0.9, { typ: 'sine', volume: 0.07 }); klang(1320, 660, 0.9, { typ: 'sine', volume: 0.04, delay: 0.12 }); rumms(0.4, 2500, 0.1); },   // Seelen heulen
  kDaemon: () => { klang(70, 40, 1.3, { typ: 'sawtooth', volume: 0.1, tief: 500 }); klang(105, 55, 1.2, { typ: 'square', volume: 0.04, tief: 400, delay: 0.08 }); rumms(0.8, 500, 0.25); },   // Dämonengrollen
  kFluegel: () => { rumms(0.28, 700, 0.16); rumms(0.22, 1100, 0.08, 0.12); },   // schwerer Flügelschlag
  kKosmos: () => { klang(1200, 2400, 0.4, { typ: 'sine', volume: 0.05 }); klang(60, 40, 1, { typ: 'sine', volume: 0.15 }); beep(2637, 0.2, 0.1, 0.03); beep(3136, 0.3, 0.2, 0.03); },   // der Himmel reißt
};
const GEMEINSAM_GLUECK = 0.5;       // zu zweit: der andere bekommt die Hälfte deiner Münzen obendrauf (dir wird nichts abgezogen)
const ENCOUNTER_CHANCE = 0.12;      // Wahrscheinlichkeit pro Schritt im hohen Gras
const SAFE_STEPS_AFTER_BATTLE = 4;  // nach einem Kampf ein paar Schritte Ruhe
const START_GIFT = { fangstein: 5, heiltrank: 2 };   // Geschenk zum Start-Monster
const START_MONEY = 300;

/**
 * Sicherheitsnetz: ein negativer Radius bei arc/ellipse/createRadialGradient wirft im Browser einen Fehler
 * (so war der Felswurf eingefroren). Hier wird er auf 0 gesetzt; NaN bleibt NaN (malt einfach nichts).
 */
function kreiseAbsichern(ctx) {
  if (!ctx || typeof ctx.arc !== 'function' || ctx._abgesichert) return ctx;
  const arc = ctx.arc, ellipse = ctx.ellipse, radial = ctx.createRadialGradient;
  ctx.arc = function (x, y, r, a0, a1, gegen) { return arc.call(this, x, y, r < 0 ? 0 : r, a0, a1, gegen); };
  if (typeof ellipse === 'function') ctx.ellipse = function (x, y, rx, ry, d, a0, a1, gegen) { return ellipse.call(this, x, y, rx < 0 ? 0 : rx, ry < 0 ? 0 : ry, d, a0, a1, gegen); };
  if (typeof radial === 'function') ctx.createRadialGradient = function (x0, y0, r0, x1, y1, r1) { return radial.call(this, x0, y0, r0 < 0 ? 0 : r0, x1, y1, r1 < 0 ? 0 : r1); };
  ctx._abgesichert = true;
  return ctx;
}

export class Game {
  constructor(canvas, screenEl, input) {
    this.canvas = canvas;
    this.screenEl = screenEl;
    this.ctx = kreiseAbsichern(canvas.getContext('2d'));
    this.input = input;
    this.mitMonstern = MIT_MONSTERN;   // Spielmodus (data/spielmodus.js): Monster-Kämpfe an oder aus
    if (!this.mitMonstern) {                                     // Abenteuer: Leute nur in Städten und Dörfern, sonst nur Monster
      const doerfer = new Set(ORTE.filter((o) => o.typ === 'dorf').map((o) => o.id));
      for (const m of Object.values(MAPS)) if (OHNE_LEUTE(m, doerfer) || istKampf(m.id)) m.npcs = [];   // Weltbuch: verlassene Orte sind Wildnis
    }
    this.playtime = 0;
    this.sinceSave = 0;
    this.T = 32;            // Maßstab für Menüs, Kampf und Texte (Bildschirm-Pixel)
    this.weltT = 32;        // Feldgröße der Welt (kleiner und schärfer als T)
    this.lastFrame = 0;
    this.battle = null;
    this.safeSteps = 0;
    this.fade = null;       // Überblendung beim Kartenwechsel
    this.heal = null;       // läuft gerade die Heil-Animation im Pflegehaus?
    this.beepAge = 99;      // Sekunden seit dem letzten Piep (für die "Piep!"-Anzeige)
  }

  start() {
    const saved = loadGame();
    for (const m of DUNGEON_KARTEN) MAPS[m.id] = m;                     // Dungeon der zehn Kammern (nur über das Dungeonportal im Heimatdorf)
    MAPS.heimatdorf = dorfKarte(saved?.flags?.dorf ?? neuesDorf(), saved?.flags?.profil);   // Heimatdorf (src/dorf/): Karte aus dem gespeicherten Dorf
    MAPS.hausinnen = hausKarte(saved?.flags?.dorf ?? neuesDorf(), saved?.flags?.profil);   // dein Haus von innen (src/dorf/haus.js)
    const map = MAPS[saved?.player?.map] ?? (['freundesdorf', 'freundeshaus'].includes(saved?.player?.map) || !saved ? MAPS.heimatdorf : MAPS.startdorf);
    const player = umrechnen(saved?.player, map) ?? map.spawn;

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
    this.flags.defeated ??= {};     // besiegte Trainer: { id: true }
    this.flags.badges ??= [];       // Orden
    this.flags.abilities ??= {};    // Fähigkeiten: { sichel: true, ... } (data/world/abilities.js)
    this.flags.taken ??= {};        // aufgehobene Fundstücke: { id: true }
    this.flags.visited ??= {};      // besuchte Orte (Städte, Dörfer, Routen; Weltkarte und Schnellreise): { voltburg: true }
    this.flags.berries ??= {};      // Beerenbüsche: Zeitpunkt des letzten Pflückens (systems/beeren)
    this.flags.set ??= {};          // Merker, z. B. von Einbahn-Türen: { abkuerzung1: true }
    kraftUmstellen(this.flags);     // alte Fähigkeiten-Stufen 1–3 auf das neue System 1–20
    this.flags.schluessel ??= {};   // kleine Schlüssel je Dungeon: { wurzeltempel: 1 }
    this.dorf = new DorfSpiel(this);   // Heimatdorf: bauen, Farm, Tiere, Erz (src/dorf/)
    this.dorf.vorbereiten();
    if (this.flags.profil) profilAnwenden(this.flags.profil);   // Aussehen der eigenen Figur
    this.auswahl = new Auswahl();
    this.ton = (art, n) => ABENTEUER_TOENE[art]?.(n);
    this.jingle = jingle;
    this.warp = (t) => this._warp(t);
    this.online = new Online(this);  // Zusammen spielen über Supabase (src/online/online.js)
    this.abenteuer = this.mitMonstern ? null : new Abenteuer({   // Spielmodus ohne Monster: Herzen, Schwert, Gegner
      flags: this.flags,
      onGeld: (n) => { this.money += n; this._teilen({ muenzen: n }, true); },   // zu zweit: der andere bekommt die Hälfte dazu
      onTod: () => this._zusammenbruch(),
      ton: (art, n) => ABENTEUER_TOENE[art]?.(n),
    });
    this.dungeon = new Dungeon(this);  // Dungeon der zehn Kammern (src/abenteuer/dungeon.js)
    this.dungeon.sicherstellen();      // die gewürfelten Kammern des laufenden Laufs (vor dem Laden der Karte)
    if (this.abenteuer) {
      ruestungAnwenden(this.flags);                              // Herzen der Rüstung (data/abenteuer/ruestung.js)
      this.abenteuer.dgLeer = (m) => this.dungeon.leer(m);
      this.abenteuer.onDgTruhe = (f, eigen) => this.dungeon.truhe(f, eigen);
      this.abenteuer.nacht = () => (this.zeit?.phase === 'nacht' ? 1 : weltZeit(Date.now()).nacht);
      this.abenteuer.netz = {                                    // zu zweit am selben Ort: einer lenkt die Gegner, Treffer zählen für beide
        rolle: () => this.online?.gegnerRolle?.() ?? null,
        partner: () => this.online?.partnerMitte?.() ?? null,
        senden: (art, daten) => this.online?.kampfSenden?.(art, daten),
      };
      this.abenteuer.onBoss = (x, y, art) => {                  // Boss besiegt: Ausgang auf, beim ersten Mal Beute fürs Heimatdorf
        if (this.world.map.dg) { this.dungeon.bossBesiegt(art); this.save(); return; }
        const flag = this.world.map.boss?.flag;
        const story = STORY_BOSSE[flag];
        if (story) {                                                        // Boss der Geschichte: eigener Text und Lohn
          this._geschichteLohn(story);
          const legende = story.waffe?.[this.flags.klasse === 'magier' ? 1 : 0];   // legendäre Waffe für deine Klasse
          jingle();
          this.dialog.open([...story.text, ...(story.muenzen ? [`+${story.muenzen} ${MONEY_NAME}`] : []), ...(legende ? waffeFinden(this.flags, legende, this.items) : [])]);
          this.save();
          return;
        }
        const beute = flag ? bossBeute(this.flags.dorf ??= neuesDorf(), flag) : null;
        if (beute) for (const [id, n] of Object.entries(beute.steine)) this.items[id] = (this.items[id] ?? 0) + n;   // gleich in den Beutel: Funde am Boden verfallen
        const gold = beute ? 150 : 0;
        this.money += gold;
        const waffe = beute ? zufallsWaffe(this.flags, Math.random, flag === 'schlafkammer_boss' ? 3 : 2) : null;   // der Schlafende gibt die besten Waffen
        const geteilt = beute ? this._teilen({ muenzen: gold, items: beute.steine, waffe }) : null;
        this.dialog.open(['Der große Schatten zerfällt zu Staub!', ...(flag === 'wurzel_boss' ? ['Oben im Raum öffnet sich ein Ausgang.'] : [MIT_MONSTERN ? 'Die Kammer wird still. Der Schlafende ruht jetzt für immer.' : 'Die Gießgrube wird still. Das Erz der Glocke glüht nicht mehr.']),
          ...(beute ? ['Er hinterlässt funkelnde Edelsteine!', ...beute.zeilen, `+${gold} ${MONEY_NAME}`] : []),
          ...(waffe ? waffeFinden(this.flags, waffe, this.items) : []),
          ...(geteilt ? [`Gemeinsam-Glück: ${this.online.freund()?.name ?? 'Dein Mitspieler'} bekommt ${beuteText(geteilt)}.`] : [])]);
        this.save();
      };
      this.abenteuer.onEdelstein = (id) => {                    // Edelstein aufgehoben: fürs Heimatdorf
        this.items[id] = (this.items[id] ?? 0) + 1;
        this.dorf.meldung(`+1 ${ITEMS[id]?.name ?? id}`);
        const t = this._teilen({ items: { [id]: 1 } });
        if (t?.items[id]) this.dorf.meldung(`${ITEMS[id]?.name ?? id} geht an ${this.online.freund()?.name ?? 'deinen Mitspieler'} (fair geteilt)`);
        if (istMaterial(id) && !this.flags.materialInfo) {
          this.flags.materialInfo = true;
          this.dialog.open([`${ITEMS[id]?.name ?? 'Material'}!`, 'Gegner lassen Material fallen. Du brauchst es für Waffen, Rüstung und Tränke. Wofür genau, steht im Beutel.']);
        } else if (!istMaterial(id) && !this.flags.edelsteinInfo) {
          this.flags.edelsteinInfo = true;
          this.dialog.open([`Ein ${ITEMS[id]?.name ?? 'Edelstein'}!`, 'Edelsteine brauchst du im Heimatdorf: für bessere Schwerter und das Herzamulett in der Schmiede, für seltene Baupläne und besondere Möbel.']);
        }
      };
      this.abenteuer.onHerzteil = (ganz, teile) => {
        jingle();
        this.dialog.open(ganz ? ['Ein Herzteil!', `Vier Teile ergeben ein neues Herz! Du hast jetzt ${this.flags.herzen.max / 2} Herzen.`] : `Ein Herzteil! (${teile} von 4)`);
        this.save();
      };
      this.abenteuer.staerke = () => schwertBonus(this.flags.dorf);   // besseres Schwert aus der Schmiede
      for (const flag of Object.keys(BOSS_BEUTE)) {                // Boss schon früher besiegt: Beute nachliefern (Edelsteine gleich in den Beutel)
        if (!this.flags.set?.[flag] || !this.flags.dorf) continue;
        const b = bossBeute(this.flags.dorf, flag);
        if (b) for (const [id, n] of Object.entries(b.steine)) this.items[id] = (this.items[id] ?? 0) + n;
      }
      this.abenteuer.zyklus = () => zyklus();                     // gleiche Truhen und Gegner für beide Spieler (alle 20 Minuten neu)
      this.abenteuer.onGegnerWeg = (id) => this.online?.gegnerWeg?.(id);
      this.abenteuer.onBesiegt = (gg) => {                          // Kopfgelder zählen, Pech-Schutz für Sternsplitter
        if (this.abenteuer.prologNacht(this.world.map.id)) setTimeout(() => this._prologPruefen(), 0);   // letztes Skelett der Nacht der Knochen?
        this.kopfgeldLohn(kopfgeldZaehlen(this.flags, 'gegner'));
        if (gg.elite) this.kopfgeldLohn(kopfgeldZaehlen(this.flags, 'elite'));
        if (!this.world.map.dorf && splitterPech(this.flags, gg.elite)) {   // Weltbuch 10b: nach 120 Punkten (Elite 5)
          this.items.edel_sternsplitter = (this.items.edel_sternsplitter ?? 0) + 1;
          this.dorf.meldung('Glück nach Pech: +1 Sternsplitter!');
        }
      };
      this.abenteuer.onKombo = (n) => this.kopfgeldLohn(kopfgeldZaehlen(this.flags, 'kombo', n));
      this.abenteuer.zuZweit = () => !!this.online?.zusammenHier?.() && !this.world.map.dorf;   // zu zweit: umfallen, statt gleich heimzumüssen
      this.abenteuer.onBeleben = () => { this.online?.belebenSenden?.(); this.dorf.meldung('Du hilfst deinem Freund auf!'); };
      this.abenteuer.onTruhe = (stufe, sorte = 'holz') => {       // Welt-Truhe geöffnet: Beute (zu zweit 50/50)
        const b = truheBeute(stufe, this.flags, Math.random, sorte, regionVon(this.world.map.id));   // Gebietstopf und Gebietsmaterial (Weltbuch 10b)
        if (b.items.edel_sternsplitter) pechVorbei(this.flags);
        setTimeout(() => this.kopfgeldLohn(kopfgeldZaehlen(this.flags, 'truhe')), 0);
        this.money += b.muenzen;
        for (const [id, n] of Object.entries(b.items)) this.items[id] = (this.items[id] ?? 0) + n;
        const zeilen = [`${sorte === 'gold' ? 'Eine GOLDTRUHE!' : sorte === 'silber' ? 'Eine Silbertruhe!' : 'Eine Truhe!'} +${b.muenzen} ${MONEY_NAME}`, ...Object.entries(b.items).map(([id, n]) => `+${n} ${ITEMS[id]?.name ?? id}`)];
        if (b.waffe) zeilen.push(...waffeFinden(this.flags, b.waffe, this.items));
        const geteilt = this._teilen({ muenzen: b.muenzen, items: b.items, waffe: b.waffe });
        if (geteilt) zeilen.push(`Gemeinsam-Glück für ${this.online.freund()?.name ?? 'deinen Mitspieler'}: ${beuteText(geteilt)}.`);
        if (b.waffe || sorte !== 'holz') { jingle(); this.dialog.open(zeilen); } else this.dorf.meldung(zeilen.join('  '));
        this.save();
      };
      this.abenteuer.onWaechterDa = (wa) => {                     // Warnung: Hier haust ein Wächter (Weltbuch 6c)
        const akt = aktVon(this.flags);
        this.dorf.meldung(`Kratzspuren und Knochen … Hier haust ${wa.name}. ${akt < wa.akt ? `Kehr um! Erst ab Akt ${wa.akt}.` : 'Du bist stark genug.'}`);
      };
      this.abenteuer.onWaechter = (id) => {                         // Wächter besiegt: Goldtruhe, Trophäe, viele Münzen
        const wa = WAECHTER.find((w) => w.id === id);
        if (!wa) return;
        const b = truheBeute(Math.ceil(wa.ws / 2), this.flags, Math.random, 'gold', regionVon(this.world.map.id));
        const gold = b.muenzen + 100 * wa.ws;
        this.money += gold;
        b.items[trophaeId(wa)] = 1;
        for (const [iid, n] of Object.entries(b.items)) this.items[iid] = (this.items[iid] ?? 0) + n;
        jingle();
        this.dialog.open([`${wa.name} ist besiegt!`, `${wa.name} hat ${wa.bewacht} bewacht. Der Weg dorthin ist jetzt frei.`, `+${gold} ${MONEY_NAME}`, ...Object.entries(b.items).map(([iid, n]) => `+${n} ${ITEMS[iid]?.name ?? iid}`), ...(b.waffe ? waffeFinden(this.flags, b.waffe, this.items) : [])]);
        this.save();
      };
      this.abenteuer.onContainer = () => { jingle(); this.dialog.open(`Ein Herzcontainer! Du hast jetzt ${this.flags.herzen.max / 2} Herzen.`); this.save(); };
    }
    syncDex(this.flags, [...this.party, ...this.box]);   // Monsterdex: alles im Team/in der Box zählt als gefangen
    [...this.party, ...this.box].forEach(ensurePP);    // alte Monster bekommen ihre PP nachgetragen
    [...this.party, ...this.box].forEach((m) => { const vorher = maxHp(m); ensureAnlagen(m); if (m.hp > 0) m.hp = Math.min(maxHp(m), m.hp + maxHp(m) - vorher); });   // ... und ihre Anlagen

    this.film = this.film ?? new Film();                              // Zwischenszenen mit Kinobalken (src/world/film.js)
    this.world = new World(MAPS[map.id] ?? map, player);              // MAPS[...]: das Dorf kann sich beim Laden noch geändert haben (neue Portale)
    this._hookWorld();
    this.letzterOrt = istKartenOrt(this.world.map.id) ? this.world.map.id : null;   // beim Start kein Banner
    // Falls der gespeicherte Platz ungültig ist (z. B. nach einer Kartenänderung): zurück zum Start
    if (this.world.isBlocked(player.x, player.y)) { this.world = new World(MAPS.startdorf, startdorf.spawn); this._hookWorld(); }

    this.playtime = saved?.playtime ?? 0;
    this.dialog = new Dialog();
    this.banner = this.banner ?? new OrtsBanner();
    this.aufwertBild = this.aufwertBild ?? new AufwertSzene();
    this.aufwertSzene = (name, st, klasse) => {                       // Fähigkeit aufgewertet: Strahlenkranz und „STUFE n“
      const f = Object.values(FAEHIGKEITEN).find((x) => x.name === name && x.klasse === klasse);
      this.aufwertBild.start(name, st, rang(st), f?.meister ?? '');
      ABENTEUER_TOENE[st >= 20 ? 'meister' : 'kombo']?.();
    };
    this.shop = new Shop({
      getItems: () => this.items,
      getMoney: () => this.money,
      setMoney: (n) => { this.money = n; },
    });
    this.evolution = new EvolutionScene();
    this.fusionMenu = new FusionMenu({ getParty: () => this.party });
    this.boxMenu = new BoxMenu({ getParty: () => this.party, getBox: () => this.box });
    this.pause = new PauseMenu({
      onSave: () => this.save(),
      onNeuBetreten: () => this._neuBetreten(),
      onHeim: () => this._warp({ map: 'heimatdorf', x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' }),
      onZusammen: () => this.online.menue(),
      onFoto: () => fotoMachen(this),
      onAusruestung: () => ausruestungMenue(this),
      getPartner: () => this.online?.partnerOrt?.() ?? null,
      onHerzen: MIT_MONSTERN ? null : (n) => {                         // Heiltrank im Abenteuer: Herzen auffüllen
        const h = this.abenteuer?.herzen;
        if (!h || h.hp >= h.max) return false;
        h.hp = Math.min(h.max, h.hp + n);
        jingle();
        this.save();
        return true;
      },
      getPlaytime: () => this.playtime,
      getParty: () => this.party,
      getItems: () => this.items,
      getMoney: () => this.money,
      getBadges: () => this.flags.badges.length,
      badgeTotal: BADGE_TOTAL,
      getHere: () => this.world.map.id,
      mitMonstern: () => this.mitMonstern,
      getFlags: () => { syncDex(this.flags, [...this.party, ...this.box]); return this.flags; },
      getQuests: () => questLog({ flags: this.flags, party: this.party, box: this.box, items: this.items }),
      onEvolve: (mon, to) => this.evolution.startForced(mon, to, { onEvolved: () => syncDex(this.flags, this.party), onDone: () => this.save() }),
      getFlyTargets: () => (!this.mitMonstern || this.flags.abilities.fluegelpass          // Abenteuer: Schnellreise in besuchte Städte ohne Pass
        ? Object.values(MAPS).filter((m) => m.fly && this.flags.visited[m.id] && m.id !== this.world.map.id).map((m) => ({ id: m.id, name: m.name }))
        : []),
      onFly: (t) => { const m = MAPS[t.id]; this._warp({ map: m.id, ...m.fly }); },
      getAbilities: () => Object.keys(ABILITIES).filter((id) => this.flags.abilities[id]).map((id) => ({ id, ...ABILITIES[id] })),
    });

    this._bindLifecycle();
    this.canvas.addEventListener('pointerdown', (e) => this._tippen(e));   // Heimatdorf: Tiere und Leute antippen
    new ResizeObserver(() => this._resize()).observe(this.screenEl);
    this._resize();
    requestPersistentStorage();
    if (!this.flags.profil) this._profilNeu(!saved);      // noch keine Figur: erst erstellen
    this.online.start();                                 // schon angemeldet? Dann im Hintergrund verbinden

    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this._frame(t));
  }

  /** Verbindet die Welt mit dem Spiel: Ereignisse, Fähigkeiten, Bedingungen. */
  _hookWorld() {
    const w = this.world;
    const setMap = w.setMap.bind(w);                  // besuchte Städte merken (für die Schnellreise)
    w.setMap = (map, pos) => {
      const vorher = !!this.flags.visited[map.id];
      setMap(map, pos);
      if (map.fly || istKartenOrt(map.id)) this.flags.visited[map.id] = true;
      const b = bannerFuer(map.id, vorher, this.letzterOrt);        // Ortsname einblenden
      if (b) { this.letzterOrt = b.id; this.banner.show(map.name, b.neu); }
    };
    if (w.map?.fly || istKartenOrt(w.map?.id)) this.flags.visited[w.map.id] = true;
    w.onInteract = (entry) => this._interact(entry);
    w.abenteuer = this.abenteuer;
    w.film = this.film;
    this.abenteuer?.neueKarte(w);
    w.onStep = (x, y) => this._onStep(x, y);
    w.can = (id) => (this.mitMonstern ? !!this.flags.abilities[id] : !ABENTEUER_SPERREN[id]);   // ohne Monster: Fähigkeiten gelten als vorhanden, außer den Abenteuer-Sperren (Büsche: Schwert)
    w.check = (req) => this._bedingung(req);
    w.checkFrom = (req) => (this.mitMonstern ? meets(this.flags, req) : meetsOhneKampf(this.flags, req, true));
    w.taken = this.flags.taken;
    w.fx.abilities = new Proxy({}, { get: (_, id) => (typeof id === 'string' ? w.can(id) : undefined) });   // Zeichnen: Sperre sieht offen aus, wenn sie gerade wirklich offen ist (auch im Abenteuer)
    w.fx.laterne = (this.items.laterne ?? 0) > 0;            // Laterne: Höhlen sind heller
    w.fx.berryReady = (x, y) => berryReady(this.flags, w.map.id, x, y, Date.now());   // Busch trägt Beeren?
    w.fx.feld = (x, y) => this.dorf.feldAn(w.map.id, x, y);   // Heimatdorf: was auf dem Acker wächst
    w.fx.stil = (x, y) => w.map.stil?.[`${x},${y}`];   // Heimatdorf: umgefärbte Wände, Zäune, Fahnen ...
    w.fx.mittelalter = !MIT_MONSTERN;                       // Abenteuer: Fachwerkhäuser mit Schindel- und Strohdach (draw.js)
    w.fx.outfit = () => outfitVon(this.flags);   // Magier- oder Krieger-Outfit (Runenstein)
    w.fx.klasse = () => (this.flags.klasse === 'magier' ? 'magier' : 'krieger');   // Runenstein leuchtet in der Farbe deiner Klasse
    w.fx.innen = () => w.map.innen;                       // Haus von innen: Tapete, Boden, Regal, Fische
    w.fx.truhe = () => (w.map.dorf ? truheAnzahl(w.map.besuch ? this.dorf.besuchDorf?.dorf : this.flags.dorf) : 0);   // Farmtruhe: schaut Ernte raus?
    w.fx.schmiedekiste = () => (w.map.dorf ? (w.map.besuch ? this.dorf.besuchDorf?.dorf : this.flags.dorf)?.schmiedekiste ?? null : null);   // Erz und Eisen schauen raus
    w.onHaltA = () => this.dorf.angelA();                     // Angeln: A holt ein
    w.onHaltEnde = () => this.dorf.angelEnde('Du hörst auf zu angeln.');
    w.zusatz = (ctx, camX, camY, T) => [...this.dorf.leben.figuren(ctx, camX, camY, T), ...this.online.figuren(ctx, camX, camY, T)];   // Dorfleben und der Mitspieler
    const setMap2 = w.setMap;
    w.setMap = (map, pos) => {
      const from = w.map?.id;
      setMap2(map, pos);
      this.flags.raumEingang = { map: map.id, x: w.p.x, y: w.p.y, dir: w.p.dir };   // für „Raum neu betreten“
      this._refreshEnv();
      this.abenteuer?.neueKarte(w);
      this.dungeon?.neueKarte(w);
      if (this.flags.safari && map.id !== SAFARI_MAP && (map.id !== SAFARI_GATE || from === SAFARI_MAP)) endSafari(this);   // die Safari endet beim Verlassen der Zone (auch zurück ins Tor-Gebäude)
    };
    this._refreshEnv();
    w.onHazard = () => { beep(160, 0.25); beep(110, 0.25, 0.1); this.abenteuer?.schaden(1); };   // Flammen kosten im Abenteuer ein halbes Herz
    w.onBlocked = (tile) => this.dialog.open((!this.mitMonstern && ABENTEUER_SPERREN[tile.requires]?.hint) || ABILITIES[tile.requires]?.hint || 'Hier kommst du noch nicht durch.');
  }

  /** Tageszeit und Wetter jetzt. Zum Testen am Laptop überschreibbar: window.__game.zeit = { phase: 'nacht', weather: 'regen' }. */
  env() {
    const now = Date.now();
    const wz = weltZeit(now);                                         // eine Uhr für die ganze Welt: 20 Minuten = ein Tag
    const p = this.zeit?.phase;
    return {
      phase: p ?? wz.phase,
      weather: this.zeit?.weather ?? weatherFor(this.world.map, now),
      nacht: this.mitMonstern ? null : p ? (p === 'nacht' ? 1 : p === 'tag' ? 0 : 0.5) : wz.nacht,
      rot: this.mitMonstern ? 0 : p ? (p === 'abend' || p === 'morgen' ? 1 : 0) : wz.rot,
    };
  }

  _refreshEnv() {
    this.world.env = this.env();
    this.world.fx.phase = this.world.env.phase;   // z. B. Laternen leuchten abends
  }

  /** Für den Kampf: im Freien gelten Tageszeit und Wetter, drinnen nicht. */
  _battleEnv() {
    const outdoor = isOutdoor(this.world.map);
    const e = this.env();
    return { weather: outdoor ? e.weather : 'klar', scene: sceneFor(this.world.map.id, outdoor ? e.phase : 'tag') };
  }

  /** Spielstand speichern. */
  save() {
    this.sinceSave = 0;
    if (this.nichtSpeichern) return false;          // gerade wird ein Online-Spielstand geladen
    return saveGame(this.spielstand());
  }

  /** Alles, was gespeichert wird (auch für die Online-Sicherung). */
  spielstand() {
    return {
      player: this.world.snapshot(),
      playtime: Math.floor(this.playtime),
      party: this.party,
      box: this.box,
      items: this.items,
      money: this.money,
      flags: this.flags,
    };
  }

  // ---------------- Spielereignisse ----------------

  /** A vor einem Feld mit Eintrag in map.interact: Text oder Aktion. */
  /** Bedingung (gates.js) im aktuellen Spielmodus: ohne Monster gilt alles Kampfabhängige als erfüllt. */
  /** Dungeonportal im Heimatdorf: in den Vorraum. */
  dungeonBetreten() { if (this.abenteuer) this.dungeon.betreten(); else this.dialog.open('Das Portal bleibt dunkel.'); }

  _bedingung(req) {
    if (req?.dgKlar) return this.dungeon.klar(req.dgKlar);                // Dämonentor: Kammer leer gekämpft
    if (req?.not?.dgKlar) return !this.dungeon.klar(req.not.dgKlar);
    return this.mitMonstern ? meets(this.flags, req) : meetsOhneKampf(this.flags, req);
  }

  _interact(entry) {
    if (typeof entry === 'string' || Array.isArray(entry)) {
      this.dialog.open(entry);
      return;
    }
    if (entry.npcAktion) { this.dorf.leben.aktion(entry.npcAktion); return; }   // Heimatdorf: Tier oder Arbeiter angesprochen
    if (entry.dorf || entry.portal) { this.dorf.interact(entry); return; }   // Heimatdorf und Portale
    if (entry.dg) { this.dungeon.interact(entry.dg); return; }           // Vorraum des Dungeons: Lagertruhe, Heilbrunnen, Portal
    if (entry.berry) this._pickBerryAt(entry.berry.x, entry.berry.y);
    if (entry.tower) this._towerTalk();
    if (entry.safari) this._safariTalk();
    if (entry.secret) this.dialog.open(['Der Baum ist hohl!', 'Du schlüpfst durch einen Spalt ...'], () => this._warp(entry.secret));
    if (entry.heal) this.dialog.open(['Ein altes, aber treues Heilgerät.'], () => { healAll(this.party); this.abenteuer?.heilen(); beep(880, 0.12); beep(1175, 0.2, 0.12); this.dialog.open(this.mitMonstern ? 'Deine Monster sind wieder fit!' : 'Du bist wieder voll bei Kräften!'); this.save(); });
    if (entry.give) this._giveStarter(entry.give);
    if (entry.item) this._pickUp(entry);
    if (entry.trainerNpc) this._talkTrainer(entry.trainerNpc);
    if (entry.questNpc) this._talkQuest(entry.questNpc.quest);
    if (entry.questGroup) this._talkQuestGroup(entry.questGroup);
    if (entry.chronikNpc) this._talkChronik(entry.chronikNpc.chronik);
    if (entry.nurse) this._talkToNurse();
    if (entry.gasthof) {                                             // Gasthof: ausruhen heilt das Team (ohne Pflegehaus-Maschine)
      this.dialog.open(entry.text ?? ['Ein Zimmer für die Nacht? Für Reisende ist es heute umsonst.', 'Du ruhst dich mit deinen Monstern aus ...'], () => {
        healAll(this.party); this.abenteuer?.heilen(); jingle();
        this.dialog.open(this.mitMonstern ? 'Gut geschlafen! Deine Monster sind wieder fit.' : 'Gut geschlafen! Du bist wieder voll bei Kräften.');
        this.save();
      });
    }
    if (entry.rastfeuer) this._rasten();
    if (entry.lesen) this._lesen(entry.lesen);
    if (entry.truhe) this._truhe(entry.truhe);
    if (entry.tuer) this._tuer(entry.tuer);
    if (entry.fusion) this._useAltar();
    if (entry.box) this._usePc();
    if (entry.shop) {
      this.dialog.open(['Willkommen im Laden! Was darf es sein?'], () => this.shop.open(entry.shop, () => {
        this.dialog.open('Vielen Dank! Komm bald wieder!');
        this.save();
      }));
    }
  }

  /**
   * Runenstein, Altar und Ähnliches: { text, sets?, requires?, sonst? }. Setzt den Merker beim Lesen.
   * Öffnet das Lesen ein Tor auf der Karte (gates), gibt es einen Hinweis.
   */
  _lesen(l) {
    const offen = () => Object.values(this.world.map.gates ?? {}).filter((g) => this._bedingung(g.requires)).length;
    const vorher = offen();
    const ok = this._bedingung(l.requires);
    if (ok && l.sets) this.flags.set[l.sets] = true;
    const lines = [].concat(ok ? l.text : (l.sonst ?? l.text));
    if (offen() > vorher) { lines.push('Irgendwo knirscht Eis. Ein Durchgang hat sich geöffnet!'); jingle(); }
    this.dialog.open(lines);
    this.save();
  }

  /** Nebenquest-Figur (data/story/quests.js): nimmt Aufgaben an, prüft sie und zahlt die Belohnung aus. */
  _talkQuestGroup(npc) {
    syncDex(this.flags, [...this.party, ...this.box]);
    const r = talkToGiver({ quests: npc.questIds }, this);
    this.dialog.open(r.lines);
    if (r.finished) jingle();
    this.save();
  }

  /** Chronist eines neuen Ortes: erzählt das nächste freigeschaltete Kapitel; das letzte gibt ein Geschenk. */
  _talkChronik(id) {
    const r = sprichUndBuche(id, this);              // this hat flags, items und money
    this.dialog.open(r.lines);
    if (r.geschenk) jingle();
    this.save();
  }

  itemName(id) { return ITEMS[id]?.name ?? id; }

  /** Auftrags-Figur: fragt nach einem Gegenstand; hat man ihn, nimmt sie ihn und setzt einen Merker (flags.set). */
  _talkQuest(q) {
    if (this.flags.set[q.sets]) { this.dialog.open(q.after); return; }
    if ((this.items[q.needs] ?? 0) > 0) {
      this.items[q.needs]--;
      this.flags.set[q.sets] = true;
      const lines = [`Du gibst 1× ${this.itemName(q.needs)} ab.`, ...[].concat(q.done)];
      if (q.reward?.item) {                                          // Sammler-Haus: Belohnung (src/world/hausbau.js)
        this.items[q.reward.item] = (this.items[q.reward.item] ?? 0) + (q.reward.n ?? 1);
        lines.push(`Du bekommst ${q.reward.n ?? 1}× ${this.itemName(q.reward.item)}.`);
      }
      if (q.reward?.money) { this.money += q.reward.money; lines.push(`Du bekommst ${q.reward.money} ${MONEY_NAME}.`); }
      this.dialog.open(q.reward ? lines : q.done);
      jingle();
      this.save();
      return;
    }
    this.dialog.open(q.ask);
  }

  // ---------------- Safari-Zone ----------------

  _safariTalk() {
    if (!this.mitMonstern) { this.dialog.open(['Die Safari ist zurzeit geschlossen.']); return; }
    if (this.flags.safari) {
      this.dialog.open([`Deine Safari läuft noch: ${this.flags.safari.steps} Schritte übrig.`, 'Durch das Tor im Norden geht es in die Zone.']);
      return;
    }
    if (this.money < SAFARI_FEE) {
      this.dialog.open([`Eine Safari kostet ${SAFARI_FEE} ${MONEY_NAME}. Komm wieder, wenn du genug hast.`]);
      return;
    }
    this.dialog.open([
      `Eine Safari kostet ${SAFARI_FEE} ${MONEY_NAME}. Dafür gibt es ${SAFARI_BALLS} Safari-Steine und ${SAFARI_STEPS} Schritte Zeit.`,
      'Abgemacht! Das Tor im Norden ist offen. Viel Glück!',
    ], () => { if (startSafari(this)) this.save(); });
  }

  /** Ein Schritt in der Safari-Zone: Die Zeit läuft. */
  _safariTick() {
    if (this.world.map.id !== SAFARI_MAP) return false;
    if (!this.flags.safari) {                                  // Spielstand liegt in der Zone, aber ohne Safari: zurück zum Tor
      this._warp({ map: SAFARI_GATE, x: 4, y: 6, dir: 'up' });
      return true;
    }
    if (safariStep(this.flags) > 0) return false;
    this.dialog.open(['Piiiiep! Die Safari-Zeit ist abgelaufen.', 'Ein Ranger bringt dich zum Tor zurück.'], () => this._warp({ map: SAFARI_GATE, x: 4, y: 6, dir: 'up' }));
    return true;
  }

  // ---------------- Kampfturm (Endgame) ----------------

  _towerTalk() {
    if (!this.mitMonstern) { this.dialog.open(['Der Kampfturm ist zurzeit geschlossen.']); return; }
    const t = ensureTower(this.flags);
    if (!this.flags.defeated[TOWER_CHAMPION_FLAG]) {
      this.dialog.open(['Der Kampfturm ist nur für Champions.', 'Besiege erst den Champion in der Liga, dann darfst du dein Glück versuchen.']);
      return;
    }
    const record = t.best ? `Deine beste Serie: ${t.best} von ${TOWER_ROUNDS} Kämpfen. Serien gewonnen: ${t.wins}.` : 'Du hast noch keine Serie gespielt.';
    this.dialog.open([
      `Bereit für ${TOWER_ROUNDS} Kämpfe am Stück? ${record}`,
      'Dein Team wird jetzt gesund gepflegt. Zwischen den Kämpfen gibt es keine Pause!',
    ], () => this._towerBegin());
  }

  _towerBegin() {
    healAll(this.party);
    this.tower = { round: 1 };
    this._towerBattle();
  }

  _towerBattle() {
    const round = this.tower.round;
    const level = towerLevel(this.party, round);
    const t = towerTrainer(round, level);
    const [first, ...queue] = t.team.map((m) => createMonster(m.species, m.level));
    this.battle = new Battle({
      onEvolve: (mon, to, weiter) => this._battleEvolve(mon, to, weiter),
      party: this.party,
      items: this.items,
      enemy: first,
      onSeen: (m) => markSeen(this.flags, m),
      ...this._battleEnv(),
      trainer: { name: t.name, queue, reward: t.reward },
      addCaught: () => 'party',
      addMoney: (n) => { this.money += n; },
      onEnd: (result) => this._towerEnd(result),
    });
  }

  _towerEnd(result) {
    this._endBattle(result);                                     // Niederlage: zurück ins Pflegehaus; Sieg: Entwicklungen prüfen
    const t = ensureTower(this.flags);
    const round = this.tower?.round ?? 0;
    if (result !== 'win' || !round) { this.tower = null; return; }
    t.best = Math.max(t.best, round);
    if (round < TOWER_ROUNDS) {
      this.tower.round++;
      this.dialog.open([`Runde ${round} von ${TOWER_ROUNDS} geschafft!`, 'Der nächste Gegner betritt die Halle ...'], () => { this.towerNext = true; });
      return;
    }
    const prize = towerPrize(towerLevel(this.party, TOWER_ROUNDS));
    t.wins++;
    this.money += prize.money;
    const lines = [`Alle ${TOWER_ROUNDS} Kämpfe gewonnen! Das ist eine Serie für die Ruhmeshalle!`, `Du erhältst ${prize.money} ${MONEY_NAME}.`];
    for (const [id, n] of Object.entries(prize.items)) {
      this.items[id] = (this.items[id] ?? 0) + n;
      lines.push(`Du bekommst ${n}× ${ITEMS[id].name}.`);
    }
    this.tower = null;
    this.dialog.open(lines);
    this.save();
  }

  /** Beerenbusch: pflücken, wenn Beeren dran sind. */
  _pickBerryAt(x, y) {
    const id = this.world.map.id;
    const got = pickBerry(this.flags, id, x, y, Date.now());
    if (!got) {
      const m = minutesLeft(this.flags, id, x, y, Date.now());
      this.dialog.open(`Der Busch trägt gerade keine Beeren. Komm in etwa ${m} Minute${m === 1 ? '' : 'n'} wieder.`);
      return;
    }
    this.items[got.id] = (this.items[got.id] ?? 0) + got.n;
    this.dialog.open(`Du pflückst ${got.n}× ${ITEMS[got.id].name}!`);
    jingle();
    this.save();
  }

  /** Fundstück am Boden aufheben: landet im Beutel und verschwindet von der Karte. */
  _pickUp(e) {
    if (this.flags.taken[e.id]) return;
    this.flags.taken[e.id] = true;
    const lines = [];
    if (e.item && istSchatzFund(e.item)) {                           // Bauplan oder Möbel aus der Abenteuer-Welt: gleich ins Dorf
      lines.push(...schatzFinden(this.flags.dorf ??= neuesDorf(), e.item));
      this.dorf.karteNeu();
    } else if (e.item) {                                             // Eintrag ohne item: nur eine Fähigkeit (z. B. Kletterhaken)
      this.items[e.item] = (this.items[e.item] ?? 0) + (e.n ?? 1);
      lines.push(`Du findest ${e.n ?? 1}× ${ITEMS[e.item].name}!`);
    }
    if (e.ability && !this.flags.abilities[e.ability]) {
      this.flags.abilities[e.ability] = true;
      lines.push(`Du erhältst: ${ABILITIES[e.ability].name}! ${ABILITIES[e.ability].desc}`);
    }
    this.dialog.open(lines);
    jingle();
    this.save();
  }

  // ---------------- Trainer ----------------

  /** Abenteuer: Arena gemeistert. Beim ersten Mal ein Herzteil (jede zweite Arena) oder zwei Edelsteine, fair geteilt. */
  _arenaPreis(id, t) {
    const merk = `arena_${id}_preis`;
    this.flags.set ??= {};
    if (this.flags.set[merk]) { this.dialog.open(['Du hast meine Arena gemeistert!', 'Komm gern wieder, wenn du trainieren willst.']); return; }
    this.flags.set[merk] = true;
    const nr = Object.keys(this.flags.set).filter((k) => /^arena_.*_preis$/.test(k)).length;
    const zeilen = ['Du hast meine Arena gemeistert! Alle Rätsel gelöst!', 'Das hier hast du dir verdient:'];
    if (nr % 2 === 1 && this.abenteuer) {
      const cb = this.abenteuer.onHerzteil;
      this.abenteuer.onHerzteil = (ganz, teile) => zeilen.push(ganz ? `Ein Herzteil! Vier Teile: du hast jetzt ${this.flags.herzen.max / 2} Herzen.` : `Ein Herzteil! (${teile} von 4)`);
      this.abenteuer._herzteil(`arena_herz_${id}`);
      this.abenteuer.onHerzteil = cb;
    } else {
      const steine = ['edel_topas', 'edel_rubin', 'edel_smaragd', 'edel_saphir', 'edel_amethyst'];
      const stein = steine[nr % steine.length];
      this.items[stein] = (this.items[stein] ?? 0) + 2;
      zeilen.push(`2× ${ITEMS[stein]?.name ?? stein}!`);
    }
    this.money += 100;
    zeilen.push(`+100 ${MONEY_NAME}`);
    const geteilt = this._teilen({ muenzen: 100 });
    if (geteilt) zeilen.push(`Fair geteilt: ${this.online.freund()?.name ?? 'Dein Mitspieler'} bekommt ${beuteText(geteilt)}.`);
    jingle();
    this.dialog.open(zeilen);
    this.save();
  }

  /** Trainer spricht dich an (A gedrückt oder dich gesehen). */
  _talkTrainer(npc) {
    const t = TRAINERS[npc.trainer];
    if (!this.mitMonstern) {                                         // ohne Monster: nur reden, kein Kampf
      if (t.badge) return this._arenaPreis(npc.trainer, t);          // Arenaleiter: einmal eine Belohnung fürs gemeisterte Rätsel
      this.dialog.open(t.after ?? t.intro); return;
    }
    if (this.flags.defeated[npc.trainer]) {
      this.dialog.open(t.after);
      return;
    }
    if (!this.party.some(isAlive)) {
      this.dialog.open('Deine Monster sind erschöpft. Heile sie erst im Pflegehaus!');
      return;
    }
    this.dialog.open(t.intro, () => this._startTrainerBattle(npc.trainer));
  }

  _startTrainerBattle(id) {
    const t = TRAINERS[id];
    const list = (t.teamBy && t.teamBy[this.flags.starter]) || t.team;      // Rivale wählt je nach deinem Start-Monster
    const [first, ...queue] = list.map((m) => createMonster(m.species, m.level));
    this.battle = new Battle({
      onEvolve: (mon, to, weiter) => this._battleEvolve(mon, to, weiter),
      party: this.party,
      items: this.items,
      enemy: first,
      onSeen: (m) => markSeen(this.flags, m),
      ...this._battleEnv(),
      trainer: { name: t.name, queue, reward: t.reward },
      addCaught: () => 'party',
      addMoney: (n) => { this.money += n; },
      onEnd: (result) => this._endTrainerBattle(id, result),
    });
  }

  _endTrainerBattle(id, result) {
    const t = TRAINERS[id];
    this._endBattle(result);
    if (result !== 'win') return;
    const firstWin = !this.flags.defeated[id];
    this.flags.defeated[id] = true;
    for (const f of [t.sets ?? []].flat()) this.flags.set[f] = true;           // Story-Merker (z. B. 'vael_besiegt')
    const lines = [...(t.win ?? [])];
    if (t.badge && !this.flags.badges.includes(t.badge)) {
      this.flags.badges.push(t.badge);
      lines.push(`Du erhältst das ${t.badge}! (${this.flags.badges.length}/${BADGE_TOTAL} Orden)`);
      for (const [item, n] of Object.entries(t.gift ?? {})) {
        this.items[item] = (this.items[item] ?? 0) + n;
        lines.push(`Du bekommst ${n}× ${ITEMS[item].name}.`);
      }
    } else if (!t.badge && firstWin) {                  // Geschenk eines Story-Gegners (ohne Orden): einmalig beim ersten Sieg
      for (const [item, n] of Object.entries(t.gift ?? {})) {
        this.items[item] = (this.items[item] ?? 0) + n;
        lines.push(`Du bekommst ${n}× ${ITEMS[item].name}.`);
      }
    }
    if (t.ability && !this.flags.abilities[t.ability]) {
      this.flags.abilities[t.ability] = true;
      lines.push(`Du erhältst: ${ABILITIES[t.ability].name}! ${ABILITIES[t.ability].desc}`);
    }
    if (lines.length) this.dialog.open(lines);
    this.save();
  }

  /**
   * Story-Szenen: Betritt man das Gebiet (area) eines Ereignisses, spielt der Text einmal ab.
   * Ereignis: { id, area: {x,y,w,h}, requires?, lines: [...], sets?: 'merker', battle?: 'trainerId' }
   * Der Merker "ev_<id>" wird gesetzt, damit die Szene nur einmal läuft (und andere Figuren darauf reagieren können).
   */
  _checkEvents(x, y) {
    for (const ev of this.world.map.events ?? []) {
      const key = `ev_${ev.id}`;
      if (this.flags.set[key]) continue;
      const a = ev.area;
      if (x < a.x || y < a.y || x >= a.x + a.w || y >= a.y + a.h) continue;
      if (ev.battle && this.flags.defeated[ev.battle]) continue;
      if (ev.battle && !this.mitMonstern) continue;                  // ohne Monster: keine Kampf-Szenen
      if (!this._bedingung(ev.requires)) continue;
      this._eventStarten(ev);
      this.online?.szeneSenden?.(ev.id);                                 // zu zweit: der andere schaut mit
      return true;
    }
    return false;
  }

  /** Spielt eine Story-Szene ab: Merker setzen, Lohn geben, Film oder Text, danach Kampf oder neue Gegner. */
  _eventStarten(ev, zweiter = false) {
    this.flags.set[`ev_${ev.id}`] = true;
    for (const f of [ev.sets ?? []].flat()) this.flags.set[f] = true;
    this._geschichteLohn(ev);                                          // neue Geschichte: Akt, Gegenstände
    const danach = () => {
      if (ev.battle && !this.flags.defeated[ev.battle]) this._startTrainerBattle(ev.battle);
      else { if (ev.danach === 'gegner') this.abenteuer?.neueKarte(this.world); this.save(); }
    };
    const film = this.mitMonstern ? null : ev.film ?? FILME[ev.id];   // Abenteuer: kleine Filmsequenz statt nur Text
    if (film) this.spieleFilm(film, danach, zweiter);
    else this.dialog.open(ev.lines, danach);
    this.save();
  }

  /**
   * Zu zweit: Der Mitspieler hat hier gerade eine Story-Szene ausgelöst. Wer sie noch nicht kennt und so weit ist,
   * erlebt sie mit (gleicher Merker, gleicher Lohn). Ist gerade etwas anderes offen, wartet die Szene kurz.
   */
  szeneVomFreund(id) {
    const ev = (this.world.map.events ?? []).find((e) => e.id === id);
    if (!ev || this.flags.set[`ev_${id}`] || !this._bedingung(ev.requires) || ev.battle) return false;
    if (this.battle || this.fade || this.dialog.active || this.film.aktiv || this.auswahl.active || this.shop.active) { this._szeneWartet = { id, t: 8 }; return false; }
    this._eventStarten(ev, true);
    return true;
  }

  /** Spielt eine Zwischenszene (src/world/film.js). fertig läuft danach. */
  spieleFilm(schritte, fertig = null, zweiter = false) {
    this.film.start(schritte, {
      dialog: this.dialog,
      welt: this.world,
      zweiter,                                                         // zu zweit mitschauen: du stehst ein Feld neben dem anderen
      ton: (n) => this._filmTon(n),
      beben: (s) => { if (this.abenteuer) this.abenteuer.wackeln = Math.max(this.abenteuer.wackeln, s); },
      fertig: () => { this.world.p.emote = null; fertig?.(); },
    });
  }

  _filmTon(n) {
    if (n === 'glocke') { klang(196, 190, 2.6, { typ: 'sine', volume: 0.14 }); klang(392, 380, 1.8, { typ: 'sine', volume: 0.05 }); rumms(0.6, 300, 0.4); }
    else if (n === 'boss') { rumms(0.5, 500, 0.6); klang(110, 55, 0.9, { typ: 'sawtooth', volume: 0.06 }); }
    else if (n === 'rumms') rumms(0.35, 700, 0.35);
    else if (n === 'emote') beep(1320, 0.05, 0, 0.05);
    else if (n === 'jingle') jingle();
  }

  /** Dunkelheit malen: Lichtkreis um dich (Laterne: größer), Rastfeuer und nach einem Glockenschlag kurz pechschwarz. */
  _licht(ctx, W, H, T) {
    const map = this.world.map, laterne = (this.items.laterne ?? 0) > 0;
    let st = dunkelheit(map, this.world.env?.nacht ?? 0, this.flags.glocke ?? 0, laterne);
    if (this.glockeDunkel > 0) st = Math.max(st, 0.8 * Math.min(1, this.glockeDunkel / 2));
    if (st <= 0.02) return;
    const k = this.world.kamera ?? { camX: 0, camY: 0, T };
    const p = this.world.p;
    const [px, py] = this.abenteuer._mitte?.(p) ?? [p.x + 0.5, p.y + 0.5];
    const lichter = [{ x: px * T - k.camX, y: py * T - k.camY, r: lichtRadius(laterne) * T }];
    const f = RASTFEUER[map.id];
    if (f) lichter.push({ x: (f[0] + 0.5) * T - k.camX, y: (f[1] + 0.5) * T - k.camY, r: 3.4 * T, warm: true });
    for (const [x, y] of this.world.fackeln ?? []) lichter.push({ x: (x + 0.5) * T - k.camX, y: (y + 0.9) * T - k.camY, r: 2.6 * T, warm: true });   // Wandfackeln
    const pm = this.online?.partnerMitte?.();                          // zu zweit: der andere trägt auch Licht
    if (pm) lichter.push({ x: pm[0] * T - k.camX, y: pm[1] * T - k.camY, r: lichtRadius(false) * T });
    zeichneLicht(ctx, W, H, st, lichter, this.world.time);
  }

  /** Rastfeuer: Herzen voll, Spiel gespeichert, die Gegner der Gegend kehren zurück (Weltbuch 6b). */
  _rasten() {
    const nah = this.abenteuer?.gegner.some((g) => !g.tot && Math.hypot(g.fx - this.world.p.x, g.fy - this.world.p.y) < 3);
    if (nah) return;                                                    // Gegner in der Nähe: A bleibt der Schlag
    this.auswahl.open({
      title: 'Am Rastfeuer rasten?',
      rows: [{ label: 'Rasten', rasten: true }, { label: 'Weitergehen' }],
      footer: 'Herzen voll und gespeichert, aber die Gegner kehren zurück.',
      onWahl: (row) => { if (row.rasten) this._rastenJa(); },
    });
  }

  _rastenJa() {
    this.dialog.open(['Ein Rastfeuer. Du setzt dich, wärmst die Hände und schläfst kurz ein.', 'Herzen voll, Spiel gespeichert. Aber die Wildnis schläft nicht: Die Gegner der Gegend sind zurück.'], () => {
      const a = this.abenteuer;
      const bleibt = (a?.funde ?? []).filter((f) => f.art !== 'herzteil' && !(f.art === 'truhe' && f.z != null));   // Beute am Boden (Boss-Container, Elite-Truhen) bleibt liegen
      a?.heilen();
      a?.neueKarte(this.world);
      a?.funde.push(...bleibt);
      const wa = this.abenteuer?.gegner.find((g) => g.waechter);           // auch der Wächter erholt sich am Feuer
      if (wa) wa.kp = Math.min(wa.kpMax, Math.round(wa.kp + wa.kpMax * 0.25));
      jingle();
      this.save();
    });
  }

  /** Glockenschlag (Weltbuch, Phase 3): alle 25 Minuten Spielzeit in der Wildnis schlägt die Glocke. Tote stehen auf, es wird kurz finster. */
  _glockeZaehlen(dt) {
    if (this.glockeDunkel > 0) this.glockeDunkel -= dt;
    if (!this.abenteuer || !this.flags.set?.prolog_ende || this.battle || this.dialog.active || this.fade || this.pause.active || this.shop.active || this.heal || this.auswahl.active || this.profilOffen || !istKampf(this.world.map.id) || this.world.map.dg) return;
    if (this.abenteuer.gegner.some((g) => g.boss)) { this.flags.glockeT = Math.min(this.flags.glockeT ?? 0, GLOCKE_ABSTAND - 30); return; }   // nicht mitten im Bosskampf
    const vorher = this.flags.glockeT ?? 0;
    this.flags.glockeT = vorher + dt;
    if (vorher < GLOCKE_ABSTAND - 10 && this.flags.glockeT >= GLOCKE_ABSTAND - 10) this.banner?.show?.('Die Erde zittert …');   // 10 Sekunden Vorwarnung
    if (this.flags.glockeT < GLOCKE_ABSTAND) return;
    this.flags.glockeT = 0;
    this.flags.glocke = (this.flags.glocke ?? 0) + 1;
    this.glockeDunkel = 8;
    const n = this.abenteuer.glockenschlag?.(this.world) ?? 0;
    rumms(0.5, 500, 0.7);                                            // tiefer, langer Glockenton
    this.dialog.open(['Fern im Norden schlägt die Glocke. Ein tiefer Ton, die Erde bebt, alle Lichter flackern.', n ? `Um dich herum brechen ${n} Tote aus dem Boden!` : 'Irgendwo stehen Tote auf.', `Das war der ${this.flags.glocke}. Glockenschlag. Die Nächte werden dunkler.`]);
  }

  /** Prolog: Ist das letzte Skelett gefallen, verabschiedet sich Oda (data/story/geschichte.js). */
  _prologPruefen() {
    if (!this.abenteuer?.prologNacht(this.world.map.id) || this.abenteuer.gegner.length) return;
    this.flags.set[ODA_ABSCHIED.sets] = true;
    this._geschichteLohn(ODA_ABSCHIED);
    jingle();
    this.dialog.open(ODA_ABSCHIED.lines, () => this.save());
    this.save();
  }

  /** Lohn einer Szene oder eines Story-Bosses (data/story/geschichte.js): Akt, Gegenstände, Münzen, Strophe. */
  _geschichteLohn(l) {
    if (l.akt) this.flags.akt = Math.max(this.flags.akt ?? 0, l.akt);
    for (const [id, n] of Object.entries(l.gibt ?? {})) this.items[id] = Math.max(this.items[id] ?? 0, n);
    if (l.gibt?.laterne && this.world) this.world.fx.laterne = true;
    if (l.muenzen) this.money += l.muenzen;
    if (l.strophe) { this.flags.strophen = Math.max(this.flags.strophen ?? 0, l.strophe); this.flags.set[`strophe_${l.strophe}`] = true; }
  }

  /** Prüft nach jedem Schritt, ob dich ein Trainer sieht. true = Kampf-Dialog beginnt. */
  _checkSight(x, y) {
    if (!this.mitMonstern) return false;
    const vec = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    for (const npc of this.world.visibleNpcs()) {
      if (!npc.trainer || !npc.sight || this.flags.defeated[npc.trainer]) continue;
      const [dx, dy] = vec[npc.dir];
      for (let i = 1; i <= npc.sight; i++) {
        const tx = npc.x + dx * i;
        const ty = npc.y + dy * i;
        if (this.world.tileAt(tx, ty)?.solid ?? true) break;       // Wand versperrt die Sicht
        if (tx === x && ty === y) {
          this.world.p.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[npc.dir];
          this._talkTrainer(npc);
          return true;
        }
      }
    }
    return false;
  }

  // ---------------- PC / Box ----------------

  /**
   * Zu zweit am selben Ort: die Hälfte der Beute geht an den anderen (src/abenteuer/beute.js teilen).
   * Ich habe schon alles bekommen, hier wird seine Hälfte wieder abgezogen und geschickt. Münzen sammeln sich kurz (puffer = true).
   * Gibt seine Hälfte zurück (für den Text) oder null, wenn niemand da ist.
   */
  _teilen(beute, puffer = false) {
    if (!this.online?.zusammenHier?.() || this.world.map.dorf || this.world.map.dg) return null;   // im Dungeon hat jeder eigene Truhen und Münzen
    const { seins } = teilen({ ...beute, muenzen: 0 }, this.flags);  // Gegenstände: fair 50/50
    seins.muenzen = Math.round((beute.muenzen ?? 0) * GEMEINSAM_GLUECK);   // Münzen: du behältst alles, der andere bekommt die Hälfte dazu
    for (const [id, n] of Object.entries(seins.items)) this.items[id] -= n;
    if (puffer) {                                                    // einzelne Münzen: gesammelt alle 2 Sekunden schicken
      this._teilPuffer ??= { muenzen: 0, items: {} };
      this._teilPuffer.muenzen += seins.muenzen;
      return seins;
    }
    if (!this.online.beuteSenden(seins)) for (const [id, n] of Object.entries(seins.items)) this.items[id] += n;   // nicht angekommen: zurück
    return seins;
  }

  _usePc() {
    if (!this.mitMonstern) { this.dialog.open(['Der alte PC summt leise.', 'Hier ist nichts gespeichert.']); return; }   // Abenteuer: keine Monster-Box
    this.dialog.open('Du schaltest den PC an ...', () => this.boxMenu.open((changed) => {
      if (changed) this.save();
    }));
  }

  // ---------------- Fusions-Altar ----------------

  _useAltar() {
    if (this.party.length < 2) {
      this.dialog.open(['Ein uralter Kristall-Altar. Er summt leise ...', 'Du brauchst mindestens zwei Monster im Team, um sie zu verschmelzen.']);
      return;
    }
    this.dialog.open(
      ['Ein uralter Kristall-Altar. Er summt leise ...', 'Hier können zwei Monster für immer zu einem neuen Wesen verschmelzen.'],
      () => this.fusionMenu.open((child) => {
        if (!child) return;
        const { parents, level } = child.custom.fusion;
        this.dialog.open([
          `${parents[0]} und ${parents[1]} sind verschmolzen!`,
          `Neu: ${nameOf(child)} (Fusions-Stufe ${level}${level >= 3 ? ', Endstufe' : ''}).`,
        ]);
        beep(523, 0.15); beep(659, 0.15, 0.15); beep(784, 0.15, 0.3); beep(1047, 0.3, 0.45);
        this.save();
      }),
    );
  }

  // ---------------- Pflegehaus ----------------

  _talkToNurse() {
    if (!this.mitMonstern) {                                           // Abenteuer: Herzen auffüllen und hier wieder aufwachen
      this.dialog.open(['Willkommen im Pflegehaus!', 'Komm, ich verbinde deine Wunden ...'], () => {
        this.abenteuer?.heilen();
        jingle();
        if (this.world.map.respawn) this.flags.respawn = this.world.map.respawn;
        this.dialog.open(['Du bist wieder voll bei Kräften!', 'Wenn du umfällst, wachst du jetzt hier auf.']);
        this.save();
      });
      return;
    }
    if (this.party.length === 0) {
      this.dialog.open(['Willkommen im Pflegehaus!', 'Du hast noch kein Monster. Hol dir erst eins im Dorf!']);
      return;
    }
    this.dialog.open(
      ['Willkommen im Pflegehaus!', 'Gib mir deine Monster, ich päppele sie wieder auf.'],
      () => {
        this.heal = { t: 0 };
        if (this.world.map.respawn) this.flags.respawn = this.world.map.respawn;     // hier wachst du nach einer Niederlage auf
      },
    );
  }

  /** Läuft jeden Frame, solange die Heil-Animation läuft: Bälle rein, Piep Piep Piep, fertig. */
  _updateHeal(dt) {
    const h = this.heal;
    const before = h.t;
    h.t += dt;
    const balls = Math.min(this.party.length, 6);
    const placed = Math.min(balls, Math.floor(h.t / HEAL_BALL_SECONDS) + 1);
    const glow = h.t > balls * HEAL_BALL_SECONDS + 0.1;
    this.world.fx.heal = { balls: placed, glow };
    for (const at of HEAL_BEEPS) {
      if (before < at && h.t >= at) {
        beep(988, 0.2);
        this.beepAge = 0;
      }
    }
    if (h.t >= HEAL_SECONDS) {
      healAll(this.party); this.abenteuer?.heilen();   // KP voll UND alle Attacken (PP) wieder aufgeladen
      this.world.fx.heal = null;
      this.heal = null;
      jingle();
      this.dialog.open(['Fertig! Deine Monster sind wieder topfit.', 'Auf bald!']);
      this.save();
    }
  }

  // ---------------- Kartenwechsel ----------------

  /** Blendet aus, wechselt die Karte und blendet wieder ein. */
  _warp(target) {
    this.fade = { t: 0, phase: 'out', target };
  }

  _updateFade(dt) {
    const f = this.fade;
    f.t += dt;
    if (f.phase === 'out' && f.t >= FADE_SECONDS) {
      const { map, x, y, dir } = f.target;
      this.world.setMap(MAPS[map], { x, y, dir });
      if (this.dorf) this.dorf.platz = null;                             // Bauen/Einrichten endet beim Ortswechsel
      this.safeSteps = Math.max(this.safeSteps, 1);
      f.phase = 'in';
      f.t = 0;
    } else if (f.phase === 'in' && f.t >= FADE_SECONDS) {
      this.fade = null;
      this.save();
    }
  }

  _giveStarter(species) {
    if (!this.mitMonstern) { this.dialog.open(['Eine leere Kugel auf dem Tisch.', 'Im Moment gibt es hier keine Monster.']); return; }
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
    if (this._safariTick()) return true;
    const warp = this.world.map.warps?.[`${x},${y}`];
    if (warp) {
      if (!this._bedingung(warp.requires)) {            // verschlossene Tür (z. B. Einbahn-Tür von der falschen Seite)
        const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.world.p.dir];
        this.world.teleport({ x: x - dx, y: y - dy, dir: this.world.p.dir });
        this.dialog.open(warp.lockedText ?? 'Verschlossen.');
        return true;
      }
      if (warp.setsFlag) this.flags.set[warp.setsFlag] = true;
      if (warp.dgFertig) this.dungeon.fertig();                          // oben aus der 10. Kammer: Lauf geschafft
      this._warp(warp);
      return true;
    }
    const plate = this.world.map.plates?.[`${x},${y}`];       // Bodenschalter (Arena-Dreher)
    if (plate && !this.flags.set[plate.flag]) {
      this.flags.set[plate.flag] = true;
      jingle();
      this.dialog.open(plate.text ?? 'Klick! Irgendwo bewegt sich etwas.');
      this.save();
      return true;
    }
    if (this._checkEvents(x, y)) return true;
    if (this._checkSight(x, y)) return true;
    const tile = this.world.tileAt(x, y);
    // Verlängerte Routen haben eigene Wildmonster in den neuen Abschnitten (map.zonen, src/world/strecken.js)
    const zone = this.world.map.zonen?.find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    const table = zone?.encounters ?? this.world.map.encounters;
    if (!this.mitMonstern || !tile?.encounter || !table || this.safeSteps > 0) return false;   // ohne Monster: keine wilden Monster
    if (!this.party.some(isAlive) || Math.random() >= ENCOUNTER_CHANCE) return false;

    const { species, level } = pickEncounter(table, Math.random, this.env().phase);
    this.startBattle(createMonster(species, level));
    return true;
  }

  startBattle(enemy) {
    this.battle = new Battle({
      onEvolve: (mon, to, weiter) => this._battleEvolve(mon, to, weiter),
      party: this.party,
      items: this.items,
      enemy,
      onSeen: (m) => markSeen(this.flags, m),
      ...this._battleEnv(),
      safari: !!this.flags.safari && this.world.map.id === SAFARI_MAP,
      addCaught: (m) => this._addCaught(m),
      addMoney: (n) => { this.money += n; },
      onEnd: (result) => this._endBattle(result),
    });
  }

  _addCaught(monster) {
    markCaught(this.flags, monster);
    if (this.party.length < MAX_PARTY) {
      this.party.push(monster);
      return 'party';
    }
    this.box.push(monster);
    return 'box';
  }

  /** Entwicklung mitten im Kampf: erst die Szene mit Animation, danach geht der Kampf weiter. */
  _battleEvolve(mon, to, weiter) {
    this.evolution.startOne(mon, to, { onEvolved: () => syncDex(this.flags, this.party), onDone: () => { this.save(); weiter(); } });
  }

  /** Truhe im Dungeon öffnen. */
  _truhe(t) {
    if (this.flags.taken[t.id]) { this.dialog.open('Die Truhe ist leer.'); return; }
    this.flags.taken[t.id] = true;
    jingle();
    if (t.inhalt === 'schluessel') {
      this.flags.schluessel[t.dungeon] = (this.flags.schluessel[t.dungeon] ?? 0) + 1;
      this.dialog.open(['Du findest einen kleinen Schlüssel!', 'Er öffnet eine verschlossene Tür in diesem Dungeon.']);
    } else if (t.inhalt === 'laterne') {
      this.items.laterne = 1;
      this.world.fx.laterne = true;
      this.dialog.open(['Du findest die LATERNE!', 'Ihr Licht erlischt nie. Dunkle Höhlen sind jetzt viel heller.']);
    } else if (t.inhalt === 'muenzen') {
      this.money += t.n ?? 20;
      this.dialog.open(`In der Truhe liegen ${t.n ?? 20} Münzen!`);
    }
    this.save();
  }

  /** Verschlossene Tür: ein kleiner Schlüssel dieses Dungeons öffnet sie (die Tür ist ein Gitter mit Merker). */
  _tuer(t) {
    if (this.flags.set[t.flag]) return;
    const n = this.flags.schluessel[t.dungeon] ?? 0;
    if (n <= 0) { this.dialog.open(['Die Tür ist verschlossen.', 'Ein kleiner Schlüssel würde passen.']); return; }
    this.flags.schluessel[t.dungeon] = n - 1;
    this.flags.set[t.flag] = true;
    beep(660, 0.06); beep(440, 0.1, 0.06);
    this.dialog.open('Klack! Der Schlüssel passt, die Tür schwingt auf.');
    this.save();
  }

  /**
   * Menü „Raum neu betreten“: zurück an die Stelle, an der man diesen Raum zuletzt betreten hat,
   * als käme man gerade herein (Gegner und Rätsel-Blöcke von vorn). Rettung, falls man feststeckt.
   */
  raumEingang() {
    const hier = this.world.map;
    const e = this.flags.raumEingang;
    if (e?.map === hier.id) return { map: hier.id, x: e.x, y: e.y, dir: e.dir ?? 'down' };
    if (hier.wiederbeginn) return { map: hier.id, ...hier.wiederbeginn };
    for (const m of Object.values(MAPS)) {                           // ältere Spielstände: eine Tür, die hierher führt
      for (const z of Object.values(m.warps ?? {})) {
        if (z.map === hier.id) return { map: hier.id, x: z.x, y: z.y, dir: z.dir ?? 'down' };
      }
    }
    const r = this.flags.respawn ?? { map: 'startdorf', ...startdorf.respawn };   // nichts gefunden: Pflegehaus
    return { map: r.map, x: r.x, y: r.y, dir: r.dir ?? 'down' };
  }

  _neuBetreten() {
    this._warp(this.raumEingang());                                  // nach dem Überblenden wird automatisch gespeichert
  }

  /** Abenteuer: alle Herzen weg. Aufwachen im zuletzt besuchten Pflegehaus. */
  /** Neue Figur erstellen (beim ersten Start oder bei alten Spielständen ohne Figur). */
  _profilNeu(neuesSpiel) {
    this.profilOffen = true;
    zeigeProfil(null, (p) => {
      this.profilOffen = false;
      this.flags.profil = p;
      profilAnwenden(p);
      this.dorf.startpaket();
      this.dorf.karteNeu();
      if (neuesSpiel) this.world.setMap(MAPS.heimatdorf, { x: DORF_TUER.x, y: DORF_TUER.y + 1, dir: 'down' });
      this.dialog.open(neuesSpiel || this.world.map.id === 'heimatdorf'
        ? [`Willkommen in ${p.dorfname}, ${p.name}!`, 'Das ist dein eigenes Dorf. Noch ist es ziemlich leer ...',
          'An der Bautafel baust du Äcker, Ställe, eine Bäckerei, eine Schmiede und viel Deko.',
          'In der Marktkiste verkaufst du deine Ernte und kaufst Saat. Vor deinem Haus liegen schon vier Äcker.',
          'Im Steinbruch unten rechts baust du mit A Erz ab.', 'Das Portal bringt dich in die Spielwelt. Dort warten Abenteuer!',
          'Kurz zur Steuerung: Stell dich vor etwas und drück A. B halten = rennen.', 'START öffnet das Menü: Karte, Beutel, Speichern und „Nach Hause“.']
        : [`Hallo ${p.name}! Neu: Du hast ein eigenes Heimatdorf, ${p.dorfname}!`, 'Das Portal unten rechts in Startdorf bringt dich hin.', 'Oder im Pause-Menü: „Nach Hause“.']);
      this.save();
    });
  }

  /** Figur und Dorf ändern (im eigenen Haus). */
  profilAendern() {
    this.profilOffen = true;
    zeigeProfil(this.flags.profil, (p) => {
      this.profilOffen = false;
      this.flags.profil = p;
      profilAnwenden(p);
      this.dorf.karteNeu();
      this.save();
      this.dialog.open('Gespeichert! So siehst du jetzt aus.');
    });
  }

  _zusammenbruch() {
    const hier = this.world.map;
    if (hier.wiederbeginn) {                                           // im Dungeon: zurück zum Eingang (Boss und Türen bleiben, wie sie sind)
      if (hier.dg) this.dungeon.tod();                                 // Dungeon der zehn Kammern: Lauf von vorn, Aufwachen im Vorraum
      this.world.setMap(MAPS[hier.wiederbeginnKarte] ?? hier, hier.wiederbeginn);
      this.dialog.open(hier.dg ? ['Dir wird schwarz vor Augen ...', 'Du erwachst im Vorraum. Die Kammern haben sich wieder gefüllt.'] : ['Dir wird schwarz vor Augen ...', 'Du kommst am Eingang wieder zu dir.']);
      this.save();
      return;
    }
    const r = this.flags.respawn ?? { map: 'startdorf', ...startdorf.respawn };
    this.world.setMap(MAPS[r.map] ?? MAPS.startdorf, r);
    this.dialog.open(['Dir wird schwarz vor Augen ...', 'Du kommst vor dem Pflegehaus wieder zu dir.']);
    this.save();
  }

  _endBattle(result) {
    this.battle = null;
    this.safeSteps = SAFE_STEPS_AFTER_BATTLE;
    if (result === 'lose') {
      healAll(this.party);
      const r = this.flags.respawn ?? { map: 'startdorf', ...startdorf.respawn };      // zuletzt besuchtes Pflegehaus
      this.world.setMap(MAPS[r.map] ?? MAPS.startdorf, r);
      this.dialog.open(['Du wurdest ohnmächtig ...', 'Deine Monster wurden im Pflegehaus gesund gepflegt.']);
    } else {
      // Hat ein Monster das Entwicklungs-Level erreicht? Dann folgt die Entwicklungs-Szene.
      this.evolution.start(this.party, { onEvolved: () => syncDex(this.flags, this.party), onDone: () => this.save() });
    }
    this.save();
  }

  // ---------------- Technik ----------------

  /** Antippen auf dem Spielbild: im Heimatdorf reagieren Tiere (Muh, Gack) und Leute. Nur, wenn gerade kein Menü offen ist. */
  _tippen(e) {
    if (this.pause.active && !this.battle) {                                // Reisekarte: Orte antippen
      const r = this.canvas.getBoundingClientRect();
      if (this.pause.tippen((e.clientX - r.left) * (this.canvas.width / r.width), (e.clientY - r.top) * (this.canvas.height / r.height), this.T)) e.preventDefault();
      return;
    }
    if (this.dialog.active && !this.battle && !this.fade && !this.auswahl.active) { this.input.presses.add('a'); e.preventDefault(); return; }   // Text antippen blättert weiter
    if (this.battle || this.fade || this.dialog.active || this.auswahl.active || this.pause.active || this.profilOffen || this.shop.active || this.dorf.platz) return;
    if (!this.world?.map?.dorf) return;
    const r = this.canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) * (this.canvas.width / r.width);
    const py = (e.clientY - r.top) * (this.canvas.height / r.height);
    if (this.dorf.leben.antippen(px, py)) e.preventDefault();
  }

  _bindLifecycle() {
    // App in den Hintergrund / Tab gewechselt / Handy gesperrt -> sofort speichern
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.save();
        this.online.hochladen().catch(() => {});      // auch online sichern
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
    const weltTile = (portrait ? cssW / WELT_FELDER_HOCH : cssH / WELT_FELDER_QUER) * dpr;
    this.weltT = Math.max(KUNSTPIXEL, Math.round(weltTile / KUNSTPIXEL) * KUNSTPIXEL);   // ganze Bildschirmpixel je Kunstpixel: gestochen scharf
  }

  _frame(now) {
    requestAnimationFrame((t) => this._frame(t));                    // zuerst das nächste Bild bestellen: ein Fehler unten friert das Spiel nicht mehr ein
    const roh = (now - this.lastFrame) / 1000;
    const dt = roh > 0 ? Math.min(roh, 0.1) : 0;                       // nie negativ oder NaN (rAF-Zeit kann vor performance.now() liegen) – sonst laufen Effektzeiten rückwärts
    this.lastFrame = now;
    try {
      if (!document.hidden) { this.input.tick?.(dt); this._update(dt); }
      this._teilT = (this._teilT ?? 0) + dt;
      if (this._teilT > 2 && this._teilPuffer?.muenzen) { this.online?.beuteSenden(this._teilPuffer); this._teilPuffer = null; this._teilT = 0; }
    } catch (e) { this._fehler(e); }
    try { this._render(); } catch (e) {
      this._fehler(e);
      const c = this.ctx;                                              // Zeichenzustand zurücksetzen (offene save()-Ebenen, Transparenz, Mischmodus)
      try {
        for (let i = 0; i < 32; i++) c.restore?.();                    // restore() ohne offene Ebene tut nichts
        c.setTransform?.(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        if ('filter' in c) c.filter = 'none';
        c.beginPath?.();                                               // halbfertigen Pfad verwerfen
      } catch { /* Zeichenfläche weg: nichts zu tun */ }
    }
    try { this.input.endFrame(); } catch (e) { this._fehler(e); }
  }

  /** Fehler in einem Bild: melden (einmal je Fehlerart, höchstens 20 verschiedene), das Spiel läuft weiter. */
  _fehler(e) {
    const text = String(e?.message ?? e).replace(/-?\d+(\.\d+)?(e[-+]?\d+)?/gi, '#');   // Zahlen raus: "radius (-3.2) is negative" zählt als eine Fehlerart
    this._fehlerGesehen ??= new Set();
    if (this._fehlerGesehen.has(text) || this._fehlerGesehen.size >= 20) return;
    this._fehlerGesehen.add(text);
    console.error(e);
  }

  _update(dt) {
    this.playtime += dt;
    this._glockeZaehlen(dt);
    this.sinceSave += dt;
    if (this.sinceSave >= AUTOSAVE_SECONDS) this.save();

    this.beepAge += dt;
    this.banner.update(dt);
    this.film.update(dt);                                              // Zwischenszene: wartet selbst, solange Text offen ist
    if (this._szeneWartet && (this._szeneWartet.t -= dt) > 0) { if (this.szeneVomFreund(this._szeneWartet.id)) this._szeneWartet = null; }
    else this._szeneWartet = null;
    if (this.film.aktiv) {                                             // Welt läuft weiter (Feuer flackert, Leute bewegen sich), aber ohne Steuerung
      if (this.dialog.active || this.fade) this.world.time += dt;
      if (this.abenteuer) { this.abenteuer.time += dt; this.abenteuer.wackeln = Math.max(0, this.abenteuer.wackeln - dt); }
    }
    this.envTimer = (this.envTimer ?? 0) + dt;
    if (this.envTimer >= 0.25) { this.envTimer = 0; this._refreshEnv(); }    // Uhr und Wetter regelmäßig ansehen (Dämmerung blendet weich)
    if (this.towerNext && !this.battle && !this.fade && !this.evolution.active && !this.dialog.active) {   // nächster Turm-Kampf
      this.towerNext = false;
      if (this.tower) this._towerBattle();
    }
    if (this.battle && this.evolution.active) {              // Entwicklung mitten im Kampf: erst die Szene, dann geht der Kampf weiter
      this.evolution.update(dt, this.input);
    } else if (this.battle) {
      this.battle.update(dt, this.input);
    } else if (this.fade) {
      this._updateFade(dt);
    } else if (this.evolution.active) {
      this.evolution.update(dt, this.input);
    } else if (this.heal) {
      this._updateHeal(dt);
    } else if (this.fusionMenu.active) {
      this.fusionMenu.update(dt, this.input);
    } else if (this.boxMenu.active) {
      this.boxMenu.update(dt, this.input);
    } else if (this.shop.active) {
      this.shop.update(this.input);
    } else if (this.profilOffen) {
      // Figur wird gerade erstellt (HTML-Fenster)
    } else if (this.auswahl.active) {
      this.auswahl.update(this.input);
    } else if (this.pause.active) {
      this.pause.update(this.input);
    } else if (this.dialog.active) {
      this.dialog.update(dt, this.input);
    } else if (this.film.aktiv) {
      this.world.time += dt;
      this.world._updateNpcs(dt);
    } else if (this.dorf.platz) {
      this.dorf.updatePlatz(dt, this.input);                // Bauen im Heimatdorf: Vorschau vor dir
    } else if (this.input.consume('start')) {
      this.pause.open();
    } else {
      this.world.update(dt, this.input);
    }
    this.dorf.update(dt);
    this.dungeon?.update(dt);
    if (this.abenteuer) this.abenteuer.partnerLiegt = this.online?.partnerLiegt?.() ?? null;
    this._knoepfe(dt);
    if (this.world.fx?.duester) {                                      // düsterer Wald: ab und zu ein Geräusch aus dem Dunkel
      this._waldT = (this._waldT ?? 6) - dt;
      if (this._waldT <= 0) {
        const nacht = this.world.fx?.phase === 'nacht' || this.world.fx?.phase === 'abend';
        const liste = nacht ? ['eule', 'ast', 'waldBrummen', 'eule'] : ['kraehe', 'ast', 'waldBrummen', 'kraehe'];
        ABENTEUER_TOENE[liste[Math.floor(Math.random() * liste.length)]]?.();
        this._waldT = 6 + Math.random() * 9;
      }
    }
    this.online.update(dt);
  }

  /** Touch-Knöpfe: Beschriftung je nach Klasse und Ort, Ladering um A beim Aufladen. */
  _knoepfe(dt) {
    if (typeof document === 'undefined') return;
    this._knopfA ??= document.getElementById('btn-a');
    this._knopfB ??= document.getElementById('btn-b');
    const A = this._knopfA, B = this._knopfB;
    if (!A || !B) return;
    const a = this.abenteuer, l = a?.laden;
    const lz = l ? a._ladeZeit(a.klasse() === 'magier') : 1;
    const f = l ? Math.min(1, l.t / lz) : 0;
    if (Math.abs((this._ladeAnz ?? -1) - f) > 0.02 || !!l !== !!this._ladeWar) {
      A.style.setProperty('--laden', f.toFixed(3));
      A.style.setProperty('--laden-an', l ? '1' : '0');
      A.style.setProperty('--lade-farbe', l?.meister ? '#ffffff' : f >= 1 ? '#ffe27a' : '#b89aff');
      this._ladeAnz = f; this._ladeWar = !!l;
    }
    this._knopfT = (this._knopfT ?? 1) + dt;
    if (this._knopfT < 0.5) return;
    this._knopfT = 0;
    const kampf = a && !this.world.map.dorf && !this.world.map.indoor;
    const magier = a?.klasse() === 'magier';
    const la = !a ? 'Aktion' : kampf ? (magier ? 'Zauber' : 'Schlag') : 'Reden';       // halten: Fels / Wirbel (zeigt der Ladering)
    const lb = !a ? 'Rennen' : kampf ? (magier ? 'Rennen' : 'Schild') : 'Rennen';
    if (A.dataset.label !== la) A.dataset.label = la;
    if (B.dataset.label !== lb) B.dataset.label = lb;
  }

  /** Erledigte Kopfgelder: Lohn auszahlen und melden. */
  kopfgeldLohn(fertig) {
    for (const k of fertig ?? []) {
      this.money += k.lohn;
      if (k.splitter) this.items.edel_sternsplitter = (this.items.edel_sternsplitter ?? 0) + 1;
      this.dorf.meldung(`Kopfgeld erledigt! ${k.text}: +${k.lohn} ${MONEY_NAME}${k.splitter ? ' +1 Sternsplitter' : ''}`);
      ABENTEUER_TOENE.kombo?.();
    }
    if (fertig?.length) this.save();
  }

  /** Münzen im Abenteuer: kleines Münzsymbol und Zahl unter der Uhr; zählt hoch und pulsiert, wenn Geld dazukommt. */
  _muenzZaehler(ctx, x, y, T) {
    const d = this.money - (this._geldAnz ?? this.money);
    this._geldAnz = d === 0 ? this.money : this._geldAnz + Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) * 0.12));
    if (d > 0) this._geldPuls = 1;
    this._geldPuls = Math.max(0, (this._geldPuls ?? 0) - 0.06);
    const k = 1 + this._geldPuls * 0.15;
    const r = Math.round(T * 0.22 * k), cx = x + Math.round(T * 0.42), cy = y + r;
    ctx.fillStyle = '#1d1a2e';
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b830';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0a0';
    ctx.fillRect(Math.round(cx - r * 0.5), Math.round(cy - r * 0.55), Math.max(2, Math.round(r * 0.45)), Math.max(2, Math.round(r * 0.35)));
    ctx.fillStyle = '#a87810';
    ctx.fillRect(Math.round(cx - r * 0.12), Math.round(cy - r * 0.45), Math.max(1, Math.round(r * 0.24)), Math.round(r * 0.9));
    ctx.font = `bold ${Math.round(T * 0.42 * k)}px "Trebuchet MS", Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    const tx = cx + r + Math.round(T * 0.15), text = String(this._geldAnz);
    ctx.fillStyle = '#1d1a2e';
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) ctx.fillText(text, tx + ox, cy + oy);
    ctx.fillStyle = this._geldPuls > 0.1 ? '#fff6c0' : '#ffd040';
    ctx.fillText(text, tx, cy);
    ctx.textBaseline = 'alphabetic';
  }

  _render() {
    const { ctx, canvas, T } = this;
    if (this.battle && this.evolution.active) { this.evolution.render(ctx, canvas.width, canvas.height, T); return; }
    if (this.battle) {
      this.battle.render(ctx, canvas.width, canvas.height, T);
      return;
    }
    this.world.render(ctx, canvas.width, canvas.height, this.weltT);
    zeichneStimmung(ctx, canvas.width, canvas.height, this.world.map, this.world.time, this.world.fx?.phase, this.world.kamera, this.world);   // Düsterwald-Stimmung (src/world/stimmung.js)
    if (this.abenteuer) this._licht(ctx, canvas.width, canvas.height, this.world.kamera?.T ?? this.weltT);   // Dunkelheit mit Lichtkreisen (src/world/licht.js)
    if (isOutdoor(this.world.map) && this.world.env?.nacht > 0.05) zeichneNachtlichter(ctx, canvas.width, canvas.height, this.world, this.world.env.nacht, this.world.time);   // Wunderwald bei Nacht
    this.world.zeichneOben?.(ctx);                                   // Meister-Moment: Zauber leuchten über Tageszeit und Stimmung
    if (this.evolution.active) { this.evolution.render(ctx, canvas.width, canvas.height, T); return; }
    if (this.beepAge < 0.4) {                      // "Piep!" über dem Bildschirm
      ctx.font = `bold ${Math.round(T * 0.9)}px "Trebuchet MS", "Segoe UI", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#1d1a2e';
      ctx.fillText('Piep!', canvas.width / 2 + 2, T * 1.2 + 2);
      ctx.fillStyle = '#ffe14a';
      ctx.fillText('Piep!', canvas.width / 2, T * 1.2);
      ctx.textAlign = 'left';
    }
    if (this.flags.safari && this.world.map.id === SAFARI_MAP) {          // Zähler oben links
      pill(ctx, T * 0.3, T * 0.3, `Schritte ${this.flags.safari.steps}   Steine ${this.items[SAFARI_BALL_ID] ?? 0}`, { size: Math.round(T * 0.42), bg: '#1e2e22', fg: '#e8d8a0' });
    }
    if (this.abenteuer && !this.film.aktiv) {
      const schl = this.world.map.dungeon && !this.world.map.dg ? (this.flags.schluessel[this.world.map.id] ?? 0) : null;
      this.abenteuer.hud(ctx, canvas.width, canvas.height, T, schl);   // Herzen oben links
      const s = Math.max(1, Math.round(T / 16));
      const wz = weltZeit(Date.now());
      const uhrY = Math.round(T * 0.3 + s * (schl !== null ? 22 : 11));
      zeichneWeltuhr(ctx, Math.round(T * 0.3), uhrY, T, this.zeit?.phase ? { ...wz, phase: this.zeit.phase } : wz);   // Weltuhr (src/ui/weltuhr.js)
      this._muenzZaehler(ctx, Math.round(T * 0.3), uhrY + Math.round(T * 1.05), T);
      if (this.world.map.encounters && !this.world.map.indoor && !this.world.map.dg && !this.world.map.dorf) {   // draußen: wann kommen neue Truhen?
        const rest = Math.max(0, (zyklus() + 1) * TRUHEN_TAKT_MIN * 60 - Date.now() / 1000);
        const tx = `Neue Truhen in ${Math.floor(rest / 60)}:${String(Math.floor(rest % 60)).padStart(2, '0')}`;
        ctx.font = `bold ${Math.round(T * 0.4)}px "Trebuchet MS", Arial, sans-serif`;
        ctx.textBaseline = 'top';
        const ty = uhrY + Math.round(T * 1.65);
        ctx.fillStyle = '#1d1a2e';
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) ctx.fillText(tx, Math.round(T * 0.3) + ox, ty + oy);
        ctx.fillStyle = '#e8dcb0';
        ctx.fillText(tx, Math.round(T * 0.3), ty);
        ctx.textBaseline = 'alphabetic';
      }
    }
    this.film.zeichne(ctx, canvas.width, canvas.height, T);          // Kinobalken, Akt-Titel, Blitz
    if (!this.film.aktiv) this.banner.render(ctx, canvas.width, canvas.height, T);
    this.dorf.render(ctx, canvas.width, canvas.height, T);
    this.aufwertBild?.render(ctx, canvas.width, canvas.height, T);   // Aufwert-Feier (src/ui/aufwertszene.js)
    this.dialog.render(ctx, canvas.width, canvas.height, T);
    this.auswahl.render(ctx, canvas.width, canvas.height, T);
    this.shop.render(ctx, canvas.width, canvas.height, T);
    this.fusionMenu.render(ctx, canvas.width, canvas.height, T);
    this.boxMenu.render(ctx, canvas.width, canvas.height, T);
    this.pause.render(ctx, canvas.width, canvas.height, T);
    if (this.fade) {                               // Überblendung
      const a = Math.min(1, this.fade.t / FADE_SECONDS);
      ctx.fillStyle = `rgba(0,0,0,${this.fade.phase === 'out' ? a : 1 - a})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }
}
