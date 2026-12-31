// Heimatdorf im laufenden Spiel: Menüs (Bautafel, Marktkiste, Haus, Gebäude, Portal), Bauen mit Vorschau,
// kleine Meldungen ("+2 Weizen") und die Arbeit der eingestellten Leute. Die Regeln stehen in dorf.js.

import { OUTFITS, OUTFIT_TEILE, outfitVon, outfitTeile } from '../../data/abenteuer/outfits.js';
import { WAFFEN, KLASSEN, START_WAFFE, FUNDWAFFEN, SAMMELWAFFEN, SELTENHEIT } from '../../data/abenteuer/waffen.js';
import { WAFFEN_KUNST } from '../../data/abenteuer/waffenkunst.js';

/** Meisterkunst einer Waffe für Menüs: „Meisterkunst: Phönixflug – …“. */
const kunstText = (id, lang = false) => { const k = WAFFEN_KUNST[id]?.kunst, z = WAFFEN_KUNST[id]?.zauber; return (z ? `Zauber: ${z.name} · ` : '') + (k ? `Meisterkunst: ${k.name}${lang ? ` – ${k.text}` : ''}` : ''); };   // Stäbe mit eigener Zauberart: Name vorneweg
import { waffenText, ausgeruestet } from '../abenteuer/waffenwahl.js';
import { nebenText, nebenAusgeruestet } from '../abenteuer/nebenwaffen.js';
import { NEBENWAFFEN, START_NEBEN, SAMMEL_NEBEN } from '../../data/abenteuer/nebenwaffen.js';
import { FAEHIGKEITEN, aufwertKosten, stufenText, rang, MAX_STUFE, MEILENSTEINE } from '../../data/abenteuer/faehigkeiten.js';
import { faehigkeitDeckel } from '../abenteuer/balance.js';
import { MAPS } from '../../data/maps/index.js';
import { BAUPLAENE, EINMALIG, SAATEN, DORF_ITEMS, REZEPTE, ARBEITER, TIERE, DORF_START, BAU_GRUPPEN, DORFSTUFEN, SCHMIEDEKISTE_ERZ_MAX } from '../../data/dorf/bauplaene.js';
import { STUFEN_GESCHENK } from '../../data/dorf/schritte.js';
import { naechsterSchritt, schrittPruefen } from './schritte.js';
import { LAND, ROHSTOFFE } from '../../data/dorf/land.js';
import { auftraegeAuffrischen, fehltFuer, liefere, ablehnen } from './auftraege.js';
import {
  neuesDorf, dorfKarte, bauOrt, bauFehler, baue, reisseAb, flaeche, objektAuf, stufe, restMinuten, pflanze, ernte,
  stallBereit, stallAbholen, bauErzAb, erzDa, kannHerstellen, stelleHer, naechstesSchwert, arbeiterTick, arbeitsplatz, DORF_ANKUNFT,
  anbauNachruesten, runensteinSetzen, portaleSetzen, truheAnzahl, truheLeeren, verschiebe, istHaus, farbWahl, faerbe,
  bauAb, ansehen, dorfStufe, stufePruefen, landFehler, kaufeLand, tafelFreiraeumen, wachsTempo, stallTakt,
  schmiedekiste, verfuegbar, HAENDLER,
} from './dorf.js';
import { DorfLeben, heute } from './dorfleben.js';
import { HausSpiel } from './haus-spiel.js';
import { hausKarte, innenAnlegen } from './haus.js';
import { projektStand, aktuellesProjekt, beitragen, projekteFreischalten, kannGiessen, giessen, hilfeGiessen, hilfeAnwenden, sitzPlatz } from './zusammen.js';
import { saisonVon, saatJetzt, wasserOrt, fischFangen, fischGroesse, insSammelbuch, fischHinweis } from './natur.js';
import { SAISONS, FISCHE, HAUSTIERE, FELL_NAMEN, ANGEL_WARTEN, ANGEL_BISS, ANGEL_PREIS } from '../../data/dorf/natur.js';
import { formular } from '../ui/formular.js';
import { GESCHENK_MENGEN, GESCHENK_MUENZEN, ZUSAMMEN_SEKUNDEN, ZUSAMMEN_ANSEHEN, GIESSEN_ANSEHEN, GIESSEN_ANSEHEN_TAG } from '../../data/dorf/zusammen.js';
import { pill } from '../ui/theme.js';
import { MONEY_NAME } from '../../data/items/items.js';
import { HERZAMULETT, EDELSTEINE } from '../../data/dorf/schaetze.js';
import { kopfgelder, tagesbonus, steinTausch } from '../abenteuer/kopfgeld.js';
import { VORGESCHICHTE } from '../../data/story/vorgeschichte.js';

const M = 'M';                                   // kurz für Münzen in Listen
const name = (id) => DORF_ITEMS[id]?.name ?? id;
/** Der Fisch beißt an: kurzer hoher Ton und ein Plätschern. */
function beepBiss(g) { g.ton?.('bereit'); }
const kostenText = (k = {}) => Object.entries(k).map(([id, n]) => `${n} ${name(id)}`).join(', ');

export class DorfSpiel {
  constructor(game) {
    this.g = game;
    this.platz = null;          // Bauen: { art } oder { abriss: true }
    this.meldungen = [];        // [{ text, t }]
    this.takt = 0;
    this.besuchDorf = null;     // Dorf des Freundes, das gerade besucht wird: { dorf, profil }
    this.leben = new DorfLeben(this);   // Bauer, Zwerg, Tiere, Rauch und Funken (dorfleben.js)
    this.haus = new HausSpiel(this);    // Haus von innen (haus-spiel.js)
  }

  get dorf() { return this.g.flags.dorf; }

  /** Dorf anlegen (falls noch keins da ist) und die Karte bauen. */
  vorbereiten() {
    this.g.flags.dorf ??= neuesDorf();
    anbauNachruesten(this.g.flags.dorf);          // alte Spielstände: Farmtruhe und Amboss bekommen ihren Platz
    runensteinSetzen(this.g.flags.dorf);          // Runenstein (Klasse wählen) steht bei jedem neben dem Haus
    portaleSetzen(this.g.flags.dorf);             // Reiseportal und Dungeonportal: verschiebbar, nicht abreißbar
    for (let i = 0; i < 60; i++) {                 // alte Spielstände: Platz für Auftragstafel, Briefkasten, Projektplatz und Marktplatz
      const weg = tafelFreiraeumen(this.g.flags.dorf);
      if (!weg) break;
      this.g.money += weg.geld;
      this.hinweis = weg.geld ? `Für den neuen Marktplatz und die festen Plätze musste ${BAUPLAENE[weg.o.art].name} weichen (+${weg.geld} Münzen).` : `${BAUPLAENE[weg.o.art].name} wurde ein Stück verschoben: Dein Dorf hat jetzt eine Burgmauer und einen Marktplatz.`;
    }
    this.g.flags.dorf.stufe ??= dorfStufe(this.g.flags.dorf);   // bestehende Dörfer starten gleich auf ihrer Stufe
    auftraegeAuffrischen(this.g.flags.dorf, dorfStufe(this.g.flags.dorf));
    innenAnlegen(this.g.flags.dorf);               // alte Spielstände: das Haus bekommt seine Grundeinrichtung
    this.karteNeu();
  }

  /** Startpaket für ein neues Dorf (einmal). */
  startpaket() {
    if (this.g.flags.dorfStart) return;
    this.g.flags.dorfStart = true;
    this.g.money += DORF_START.muenzen;
    for (const [id, n] of Object.entries(DORF_START.items)) this.g.items[id] = (this.g.items[id] ?? 0) + n;
  }

  /** Baut die Dorfkarte neu (nach dem Bauen, Abbauen ...). Steht man im Dorf, wird sie sofort ausgetauscht. */
  karteNeu({ frisch = null } = {}) {
    const now = Date.now();
    MAPS.heimatdorf = dorfKarte(this.dorf, this.g.flags.profil, { now });
    MAPS.hausinnen = hausKarte(this.dorf, this.g.flags.profil);
    if (this.besuchDorf) MAPS.freundesdorf = dorfKarte(this.besuchDorf.dorf, this.besuchDorf.profil, { id: 'freundesdorf', besuch: true, now });
    if (this.besuchDorf) MAPS.freundeshaus = hausKarte(this.besuchDorf.dorf, this.besuchDorf.profil, { id: 'freundeshaus', besuch: true });
    const w = this.g.world;
    if (w && (MAPS[w.map.id]?.dorf || MAPS[w.map.id]?.hausInnen)) {
      const p = { ...w.p };
      const alt = new Map(w.npcs.filter((n) => n.key).map((n) => [n.key, n]));
      w._loadMap(MAPS[w.map.id]);
      Object.assign(w.p, p);
      for (const n of w.npcs) {                                       // Tiere und Leute bleiben, wo sie gerade waren
        const a = alt.get(n.key);
        if (frisch && (n.stall === frisch.id || ARBEITER[n.rolle]?.ort === frisch.art)) continue;   // verschoben: Tiere und Leute kommen mit
        if (a) for (const k of ['x', 'y', 'dir', 'fromX', 'fromY', 'moving', 'wp', 'drin', 'barren', 'pfad', 'wartet', 'arbeit', 'traegt']) n[k] = a[k];
      }
    }
    this._felderIndex();
  }

  /** Eine Welt: das Dorf des Freundes kam neu über die Online-Verbindung (er ist gerade selbst darin). */
  fernDorf(dorf) {
    if (!this.besuchDorf || !dorf?.objekte) return;
    const form = (d) => JSON.stringify([d.objekte.map((o) => [o.id, o.art, o.x, o.y, o.anbau, o.stil, o.dach, o.wand]), Object.keys(d.arbeiter ?? {}).sort(), d.erz, d.haus, d.land, d.innen]);
    const umgebaut = form(this.besuchDorf.dorf) !== form(dorf);
    this.besuchDorf.dorf = dorf;
    if (umgebaut) this.karteNeu();                                    // gebaut, abgerissen, abgebaut, Land gekauft: Karte neu (Figuren bleiben, wo sie sind)
    else this._felderIndex();                                         // nur Felder oder Truhe geändert
  }

  _felderIndex() {
    this.felder = new Map();
    for (const [id, d] of [['heimatdorf', this.dorf], ['freundesdorf', this.besuchDorf?.dorf]]) {
      for (const o of d?.objekte ?? []) if (o.art === 'feld') this.felder.set(`${id}:${o.x},${o.y}`, o);
    }
  }

  /** Für das Zeichnen der Äcker (draw.js): Saat und Wachstum. */
  feldAn(mapId, x, y) {
    const o = this.felder?.get(`${mapId}:${x},${y}`);
    return o ? { saat: o.saat, stufe: stufe(o), gegossen: !!o.gegossen, bild: SAATEN[o.saat]?.bild } : null;
  }

  meldung(text) {
    this.meldungen.push({ text, t: 0 });
    if (this.meldungen.length > 3) this.meldungen.shift();
  }

  /** Läuft jedes Bild: Leben im Dorf; jede Sekunde: Arbeiter arbeiten, nachgewachsenes Erz erscheint. */
  update(dt) {
    this.leben.update(dt);
    this._zusammen(dt);
    this._angelTick(dt);
    for (const m of this.meldungen) m.t += dt;
    this.meldungen = this.meldungen.filter((m) => m.t < 2.6);
    this.takt += dt;
    if (this.takt < 1) return;
    this.takt = 0;
    const neu = arbeiterTick(this.dorf, this.g.items, Date.now(), { laufen: this.g.world.map.id === 'heimatdorf' });
    if (neu.length && this.g.world.map.id === 'heimatdorf') this.meldung(neu.map((e) => `+${e.menge} ${name(e.item)}`).join('  '));
    const w = this.g.world;
    const leer = new Set(Object.values(ROHSTOFFE).map((r) => r.leer));
    if (w.map.dorf) {                                                  // Erz, Holz, Muscheln, Kristalle nachgewachsen?
      const d = w.map.besuch ? this.besuchDorf?.dorf : this.dorf;
      const wieder = Object.keys(d?.erz ?? {}).some((k) => { const [x, y] = k.split(',').map(Number); return leer.has(w.map.rows[y]?.[x]) && erzDa(d, x, y); });
      if (wieder) this.karteNeu();
    }
    if (auftraegeAuffrischen(this.dorf, dorfStufe(this.dorf)) && w.map.id === 'heimatdorf') this.meldung('Neuer Auftrag an der Tafel!');
    const daheim = w.map.id === 'heimatdorf';                          // Heimatdorf betreten / verlassen
    let gegruesst = true;
    if (daheim && !this._warDaheim && this.g.abenteuer) gegruesst = this._begruessung();   // läuft gerade ein Dialog: in einer Sekunde nochmal
    if (!daheim && this._warDaheim) this.g.flags.weg = { t: Date.now(), truhe: truheAnzahl(this.dorf) };
    if (gegruesst) this._warDaheim = daheim;
    const projektNeu = projekteFreischalten(this.dorf, this.g.online?.partner?.dorf?.projekt);   // der andere hat das Projekt fertig gemacht
    if (projektNeu.length) {
      this._projektLohn(projektNeu);
      this.meldung(`Projekt geschafft: ${projektNeu.map((p) => `${p.name}${p.lohn ? ` (+${p.lohn.muenzen} ${M})` : ''}`).join(', ')}!`);
      if (w.map.dorf) this.leben.konfetti?.();
      this.g.save();
    }
    if (w.map.id === 'heimatdorf' && !this.g.dialog.active && !this.g.auswahl.active) {
      const st = stufePruefen(this.dorf);
      if (st) this._aufstieg(st);
      const schritte = st ? [] : schrittPruefen(this.dorf);
      if (schritte.length) this._schrittGeschafft(schritte);
      if (this.hinweis) { this.g.dialog.open(this.hinweis); this.hinweis = null; }
    }
  }

  // ---------------- A vor etwas im Dorf ----------------

  interact(entry) {
    const g = this.g;
    if (entry.portal) return this._portal();
    if (entry.dorf === 'dungeon') return this.g.dungeonBetreten?.();   // Dungeonportal (auch im Dorf des Freundes)
    if (entry.besuch) return this._besuch(entry);
    switch (entry.dorf) {
      case 'haus': return this.haus.betreten(false);
      case 'innen': return this.haus.interact(entry);
      case 'markt': return this._markt();
      case 'haendler': { const h = HAENDLER[entry.i] ?? HAENDLER[0]; return g.dialog.open([`${h.name}|${h.text[0]}`], () => this._markt()); }
      case 'bauen': return this._bauMenue();
      case 'rohstoff': case 'erz': {
        const e = bauAb(this.dorf, entry.x, entry.y);
        if (!e) return;
        g.items[e.item] = (g.items[e.item] ?? 0) + e.menge;
        g.ton?.(e.ton);
        this.meldung(`+${e.menge} ${name(e.item)}`);
        this.karteNeu();
        return;
      }
      case 'auftraege': return this._auftraege();
      case 'land': return this._land(entry.zone);
      case 'post': return this._post();
      case 'angeln': return this._angeln(entry);
      case 'tierkorb': return this._tierkorb();
      case 'runenstein': return this._runenstein();
      case 'projekt': return this._projekt();
      case 'sitz': return this._sitzen(this.dorf.objekte.find((o) => o.id === entry.id));
      case 'feld': return this._feld(this.dorf.objekte.find((o) => o.id === entry.id));
      case 'farmtruhe': return this._truhe();
      case 'schmiedekiste': return entry.besuch ? g.dialog.open('Die Schmiedekiste deines Freundes.') : this._schmiedekiste();
      case 'amboss': {
        g.ton?.('schlag');
        return this._gebaeude(this.dorf.objekte.find((o) => o.id === entry.id));
      }
      case 'gebaeude': return this._gebaeude(this.dorf.objekte.find((o) => o.id === entry.id));
      default:
    }
  }

  /** Farmtruhe vor der Scheune: alles, was der Bauer geerntet hat, in den Beutel. */
  _truhe() {
    const g = this.g;
    if (!truheAnzahl(this.dorf)) {
      g.dialog.open(this.dorf.arbeiter.bauer ? 'Die Farmtruhe ist leer. Der Bauer bringt bald neue Ernte.' : ['Die Farmtruhe ist leer.', 'Stell in der Scheune einen Bauern ein. Er erntet für dich und legt alles hier hinein.']);
      return;
    }
    const raus = truheLeeren(this.dorf, g.items);
    this.leben.truheOffen = 1.2;
    g.online?.dorfEreignis({ art: 'truhe' });
    g.ton?.('fund');
    this.meldung(raus.map((e) => `+${e.menge} ${name(e.item)}`).join('  '));
    g.save();
  }

  /** Schmiedekiste: Eisen (und Erz) herausnehmen oder Erz aus dem Beutel hineinlegen. Eingeplantes der Arbeiter bleibt liegen. */
  _schmiedekiste() {
    const g = this.g;
    const k = schmiedekiste(this.dorf);
    const eisen = verfuegbar(this.dorf, 'kiste', 'eisen');
    const erz = verfuegbar(this.dorf, 'kiste', 'erz');
    const rein = Math.min(g.items.erz ?? 0, Math.max(0, SCHMIEDEKISTE_ERZ_MAX - k.erz));
    const rows = [
      { label: 'Eisen nehmen', right: `${eisen}`, was: 'eisen', disabled: !eisen, grund: 'Noch kein Eisen da.' },
      { label: 'Erz nehmen', right: `${erz}`, was: 'erz', disabled: !erz, grund: 'Kein Erz in der Kiste.' },
      { label: 'Erz hineinlegen', right: `${rein}`, rein: true, disabled: !rein, grund: k.erz >= SCHMIEDEKISTE_ERZ_MAX ? 'Die Kiste ist voll.' : 'Du hast kein Erz dabei.' },
    ];
    this._menue('Schmiedekiste', rows, (row) => {
      if (row.rein) { g.items.erz -= rein; k.erz += rein; this.meldung(`${rein} Erz in die Schmiedekiste`); }
      else { const n = verfuegbar(this.dorf, 'kiste', row.was); k[row.was] -= n; g.items[row.was] = (g.items[row.was] ?? 0) + n; g.ton?.('fund'); this.meldung(`+${n} ${name(row.was)}`); }
      g.save();
      this.karteNeu();
      this._schmiedekiste();
    }, `Erz ${k.erz}/${SCHMIEDEKISTE_ERZ_MAX} · Eisen ${k.eisen}`);
  }

  /** Menü mit Zeile „Zurück“. zurueck = vorheriges Menü (B und „Zurück“ führen dorthin). Die zuletzt gewählte Zeile bleibt markiert. */
  _menue(title, rows, onWahl, footer, zurueck = null) {
    const alle = [...rows, { label: 'Zurück', zurueck: true }];
    this._pos ??= {};
    this.g.auswahl.open({
      title, rows: alle, footer, start: this._pos[title] ?? null, onZurueck: zurueck ?? undefined,
      onWahl: (row, i) => { if (row.zurueck) { zurueck?.(); return; } this._pos[title] = i; onWahl(row); },
    });
  }

  _portal() {
    const g = this.g;
    if (g.tutorial && !g.tutorial.portalOffen()) return;            // erstes Spiel: erst die Klasse wählen
    const hier = g.world.map.id;
    const freund = g.online?.freund?.();
    const rows = [];
    if (hier !== 'startdorf') rows.push({ label: 'Spielwelt (Startdorf)', ziel: { map: 'startdorf', x: 20, y: 18, dir: 'down' } });
    if (hier !== 'heimatdorf') rows.push({ label: `Mein Dorf: ${MAPS.heimatdorf.name}`, ziel: { map: 'heimatdorf', ...(MAPS.heimatdorf.spawn ?? DORF_ANKUNFT) } });
    if (freund) rows.push({ label: `Dorf von ${freund.name}`, freund: true, disabled: hier === 'freundesdorf', grund: 'Hier bist du schon.' });
    else rows.push({ label: 'Dorf deines Freundes', disabled: true, grund: 'Verbinde dich erst: Pause-Menü, „Zusammen spielen“.' });
    this._menue('Portal: Wohin?', rows, (row) => {
      g.ton?.('wirbel');
      if (row.freund) { g.online.besucheFreund(); return; }
      const set = (g.flags.set ??= {});
      if (row.ziel.map === 'startdorf' && !set.vorgeschichte && !set.prolog_nacht && g.spieleFilm) {   // erste Reise: Anfangsfilm
        set.vorgeschichte = true;
        g.save?.();
        g.spieleFilm(VORGESCHICHTE, () => g.warp(row.ziel));
        return;
      }
      g.warp(row.ziel);
    }, 'Das Portal verbindet die Welten.');
  }

  /** Im Dorf des Freundes: ansehen, aber nichts verändern. */
  _besuch(entry) {
    const g = this.g;
    const d = this.besuchDorf?.dorf;
    const wer = this.besuchDorf?.profil?.name ?? 'deinem Freund';
    if (entry.dorf === 'post') return this._post(wer);
    if (entry.dorf === 'angeln') return this._angeln(entry);                 // angeln darf man auch beim Freund
    if (entry.dorf === 'tierkorb') { g.dialog.open(`Der Tierkorb von ${wer}.`); return; }
    if (entry.dorf === 'runenstein') { g.dialog.open(['Der Runenstein summt leise.', 'Deine Klasse wählst du an deinem eigenen Stein.']); return; }
    if (entry.dorf === 'projekt') return this._projekt();
    if (entry.dorf === 'sitz' && d) return this._sitzen(d.objekte.find((o) => o.id === entry.id));
    if (entry.dorf === 'feld' && d) {
      const o = d.objekte.find((f) => f.id === entry.id);
      if (kannGiessen(o) && g.online?.partner) {                       // Hilfe: der Besitzer bekommt sie, sobald er online ist
        const h = hilfeGiessen(o);
        giessen(o);
        g.online.hilfe(h);
        this.leben.giessenFx?.(o);
        g.ton?.('gras');
        this._felderIndex();
        const tag = new Date().toDateString();                        // Lohn fürs Helfen: Ansehen im eigenen Dorf
        const hf = this.dorf.hilfeAnsehen?.tag === tag ? this.dorf.hilfeAnsehen : (this.dorf.hilfeAnsehen = { tag, n: 0 });
        const plus = Math.min(GIESSEN_ANSEHEN, GIESSEN_ANSEHEN_TAG - hf.n);
        if (plus > 0) { hf.n += plus; this.dorf.ruhm = (this.dorf.ruhm ?? 0) + plus; g.save(); }
        g.dialog.open([`Du gießt den Acker von ${wer}. ${name(SAATEN[o.saat].wird)} wächst jetzt schneller!`, `Noch ${restMinuten(o)} Min.${plus > 0 ? ` Fürs Helfen: +${plus} Ansehen für dein Dorf.` : ''}`]);
        return;
      }
      const s = stufe(o);
      g.dialog.open(s < 0 ? `Ein leerer Acker von ${wer}.` : s === 3 ? `Hier ist ${name(SAATEN[o.saat].wird)} reif. ${wer} kann ernten!` : `Hier wächst ${name(SAATEN[o.saat].wird)} (noch ${restMinuten(o)} Min.).${o.gegossen ? ' Schon gegossen.' : ''}`);
      return;
    }
    if (entry.dorf === 'haus') return this.haus.betreten(true);                // Haus des Freundes: reinschauen
    if (entry.dorf === 'innen') return this.haus.interact(entry);
    if (entry.dorf === 'bauen') { g.online?.gaestebuch?.(); return; }
    if (entry.dorf === 'auftraege' && d) {
      const offen = (d.auftraege?.liste ?? []).filter((a) => !a.leer);
      g.dialog.open(offen.length ? [`Die Auftragstafel von ${wer}.`, ...offen.map((a) => `${a.wer}: ${this._wunschText(a.will)}`)] : `Bei ${wer} hängt gerade kein Auftrag.`);
      return;
    }
    if (entry.dorf === 'land') { g.dialog.open(`${LAND[entry.zone].name}: Dieses Land kann ${wer} kaufen.`); return; }
    g.dialog.open(`Das gehört ${wer}.`);
  }

  // ---------------- Jahreszeiten, Angeln, Haustier ----------------

  /** Jahreszeit jetzt (zum Testen: window.__game.zeit = { saison: 'herbst' }). */
  saison() { return this.g.zeit?.saison ?? saisonVon(); }

  _phase() { return this.g.zeit?.phase ?? this.g.world.env?.phase ?? 'tag'; }

  /** Ans Wasser gestellt und A gedrückt: Angel auswerfen. */
  _angeln(entry) {
    const g = this.g;
    if (!(g.items.angel > 0)) { g.dialog.open(['Hier könnte man angeln!', `Eine Angel gibt es in der Marktkiste vor deinem Haus (${ANGEL_PREIS} ${MONEY_NAME}).`]); return; }
    const [lo, hi] = ANGEL_WARTEN;
    const p = g.world.p, rows = g.world.map.rows;
    let { x, y } = entry;                                               // Schwimmer fliegt bis zu 2 Felder weiter ins Wasser
    const dx = Math.sign(entry.x - p.x), dy = Math.sign(entry.y - p.y);
    for (let i = 0; i < 2 && rows[y + dy]?.[x + dx] === '~'; i++) { x += dx; y += dy; }
    this.angel = { x, y, ort: wasserOrt(entry.x, entry.y), phase: 'warten', t: 0, biss: lo + Math.random() * (hi - lo) };
    g.world.p.halt = { art: 'angeln' };
    g.ton?.('gras');
    this.meldung('Zuckt der Schwimmer: schnell A!  Richtung: aufhören');
  }

  _angelTick(dt) {
    const a = this.angel;
    if (!a) return;
    if (!this.g.world.p.halt) { this.angel = null; return; }          // Karte gewechselt
    a.t += dt;
    if (a.phase === 'warten' && a.t >= a.biss) { a.phase = 'biss'; a.bissT = 0; beepBiss(this.g); }
    if (a.phase === 'biss') {
      a.bissT += dt;
      if (a.bissT > ANGEL_BISS) this.angelEnde('Entwischt! Der Fisch war schneller.');
    }
  }

  /** A beim Angeln: zu früh, oder gefangen. */
  angelA() {
    const g = this.g;
    const a = this.angel;
    if (!a) { g.world.p.halt = null; return; }
    if (a.phase !== 'biss') { this.angelEnde(a.t < 0.6 ? 'Du holst die Angel wieder ein.' : 'Zu früh! Der Fisch ist weggeschwommen.'); return; }
    const id = fischFangen(a.ort, this.saison(), this._phase());
    const cm = fischGroesse(id);
    g.items[id] = (g.items[id] ?? 0) + 1;
    const r = insSammelbuch(this.dorf, id, cm);
    this.angelEnde(null);
    g.jingle?.();
    this.leben.giessenFx?.({ x: a.x, y: a.y });
    const f = FISCHE[id];
    g.dialog.open([
      f.muell ? `Oh ... ${f.name === 'Flaschenpost' ? 'eine Flaschenpost!' : `ein ${f.name}!`}` : `Gefangen: ${f.name}, ${cm} cm!`,
      ...(r.neu ? [`Neu im Sammelbuch! (+5 Ansehen fürs Dorf)`] : r.rekord ? [`Dein größter ${f.name} bis jetzt!`] : []),
    ]);
    g.save();
  }

  angelEnde(text) {
    this.angel = null;
    this.g.world.p.halt = null;
    if (text) this.meldung(text);
  }

  _sammelbuch() {
    const buch = this.dorf.fische ?? {};
    const rows = Object.entries(FISCHE).map(([id, f]) => (buch[id]
      ? { label: f.name, right: `${buch[id].cm} cm · ×${buch[id].n}`, hinweis: `Gefunden ${fischHinweis(id)}. Wert: ${f.wert} ${MONEY_NAME}.` }
      : { label: '???', right: '', hinweis: `Noch nicht gefangen. Tipp: ${fischHinweis(id)}.` }));
    this._menue(`Sammelbuch: ${Object.keys(buch).length} von ${Object.keys(FISCHE).length}`, rows, () => this._sammelbuch(), `Jetzt: ${SAISONS[this.saison()].name}. Manche Fische gibt es nur zu bestimmten Zeiten.`);
  }

  /** Tierkorb angetippt: streicheln, mitnehmen oder hierlassen, Namen und Fell ändern. */
  /** Runenstein: Klasse (Krieger oder Magier) und Waffe wählen. */
  _runenstein() {
    const g = this.g;
    const jetzt = g.flags.klasse === 'magier' ? 'magier' : 'krieger';
    const waffe = g.abenteuer?.waffe();
    this._menue('Runenstein', [
      ...Object.entries(KLASSEN).map(([id, k]) => ({ label: `${id === jetzt ? '▶ ' : ''}${k.name}`, klasse: id, right: id === jetzt ? 'gewählt' : '', hinweis: k.text })),
      { label: 'Waffe wählen', waffen: true, right: waffe?.name ?? '', hinweis: 'Gefundene Waffen deiner Klasse ausrüsten.' },
      { label: 'Outfit wählen', outfit: true, right: outfitVon(g.flags)?.name ?? 'keins', hinweis: jetzt === 'magier' ? 'Fünf düstere Roben, Kapuze und Mantel einzeln an oder aus.' : 'Fünf Rüstungen, Helm und Umhang einzeln an oder aus.' },
    ], (row) => {
      if (row.outfit) { this._outfitWahl(); return; }
      if (row.klasse) {
        g.flags.klasse = row.klasse;
        g.ton?.('fund');
        this.leben.funkeln?.();
        this.meldung(`Du bist jetzt ${KLASSEN[row.klasse].name}!`);
        g.save();
        if (g.tutorial?.klasseGewaehlt(row.klasse)) return;          // erstes Spiel: Aldis erklärt jetzt die Fähigkeiten
        this._runenstein();
        return;
      }
      const meine = Object.keys(WAFFEN).filter((id) => WAFFEN[id].klasse === jetzt && (WAFFEN[id].selten === 0 || g.flags.waffen?.[id]));
      this._menue(`Waffen (${KLASSEN[jetzt].name})`, meine.map((id) => ({
        label: `${g.flags.waffe?.[jetzt] === id || (!g.flags.waffe?.[jetzt] && START_WAFFE[jetzt] === id) ? '▶ ' : ''}${WAFFEN[id].name}`,
        id, right: `+${WAFFEN[id].bonus}`, hinweis: waffenText(WAFFEN[id]),
      })), (r) => {
        g.flags.waffe ??= {};
        g.flags.waffe[jetzt] = r.id;
        this.meldung(`${WAFFEN[r.id].name} ausgerüstet`);
        g.save();
      }, `${meine.length} von ${Object.values(WAFFEN).filter((w) => w.klasse === jetzt).length} gefunden`, () => this._runenstein());
    });
  }

  /** Lagerhaus: Bestand ansehen und mitnehmen. */
  _lager(o) {
    const g = this.g;
    const lager = this.dorf.lager ?? {};
    const da = Object.entries(lager).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const zeilen = da.map(([id, n]) => ({ label: name(id), id, right: `${n}`, hinweis: 'Antippen: alles davon in den Beutel.' }));
    if (da.length) zeilen.unshift({ label: 'Alles mitnehmen', alles: true, right: `${da.reduce((s, [, n]) => s + n, 0)}` });
    if (!da.length) zeilen.push({ label: 'Das Lager ist leer.', info: true, hinweis: this.dorf.arbeiter.lagerist ? 'Der Lagerist ist unterwegs und sammelt.' : 'Stell einen Lageristen ein, dann holt er alles aus dem Dorf.' });
    this._menue('Lagerbestand', zeilen, (row) => {
      if (row.info) return;
      const nimm = row.alles ? da : da.filter(([id]) => id === row.id);
      for (const [id, n] of nimm) { g.items[id] = (g.items[id] ?? 0) + n; lager[id] = 0; }
      g.ton?.('fund');
      this.meldung(nimm.map(([id, n]) => `+${n} ${name(id)}`).join('  '));
      g.save();
      this._lager(o);
    }, 'Bäcker, Schmied und Weberin nehmen Zutaten auch aus dem Lager.', () => this._gebaeude(o));
  }

  /** Waffenhaus: Waffen beider Klassen anlegen und ablegen, Fähigkeiten ansehen, Outfit und Klasse. */
  _waffenhaus() {
    const g = this.g;
    const kl = g.flags.klasse === 'magier' ? 'magier' : 'krieger';
    const st = (id) => g.flags.kraft?.[id] ?? 1;
    this._menue('Waffenhaus', [
      { label: 'Waffen', was: 'waffen', right: `${SAMMELWAFFEN.filter((id) => g.flags.waffen?.[id]).length}/${SAMMELWAFFEN.length}`, hinweis: 'Alle gefundenen Waffen: anlegen oder ablegen. Doppelte machen sie stärker (bis +5).' },
      { label: 'Bumerangs & Runen', was: 'neben', right: `${SAMMEL_NEBEN.filter((id) => g.flags.nebenwaffen?.[id]).length}/${SAMMEL_NEBEN.length}`, hinweis: 'Nebenwaffen auf Y antippen: Bumerang (Krieger), Bannrune (Magier). Anlegen oder ablegen.' },
      { label: 'Fähigkeiten', was: 'kraft', right: KLASSEN[kl].name, hinweis: 'Was du kannst und auf welcher Stufe.' },
      { label: 'Sammelbuch', was: 'buch', right: `${SAMMELWAFFEN.filter((id) => g.flags.waffen?.[id]).length}/${SAMMELWAFFEN.length}`, hinweis: 'Alle Waffen des Spiels: gefundene mit Werten, die anderen als ???.' },
      { label: 'Outfit', was: 'outfit', right: outfitVon(g.flags)?.name ?? 'keins', hinweis: 'Fünf Looks pro Klasse.' },
      { label: 'Klasse wechseln', was: 'klasse', right: KLASSEN[kl].name, hinweis: 'Krieger oder Magier (wie am Runenstein).' },
    ], (row) => {
      if (row.was === 'outfit') { this._outfitWahl(() => this._waffenhaus()); return; }
      if (row.was === 'klasse') { this._runenstein(); return; }
      if (row.was === 'neben') { this._nebenListe(); return; }
      if (row.was === 'buch') {                                          // Sammelbuch: nach Seltenheit sortiert
        const liste = [...SAMMELWAFFEN].sort((a, b) => WAFFEN[a].selten - WAFFEN[b].selten);
        const zeilen = liste.map((id) => {
          const w = WAFFEN[id], hat = !!g.flags.waffen?.[id], plus = g.flags.waffenPlus?.[id] ?? 0;
          const wo = w.selten >= 4 ? 'im Dungeon der zehn Kammern' : 'in Truhen draußen und bei Bossen';
          return hat ? { label: `${w.name}${plus ? ` +${plus}` : ''}`, right: w.klasse === 'magier' ? 'Magier' : 'Krieger', hinweis: `${kunstText(id)} · ${waffenText(w, plus)}. ${WAFFEN_KUNST[id]?.kunst?.text ?? ''}`, info: true }   // Name zuerst: der Hinweis hat höchstens 3 Zeilen
            : { label: '???', right: SELTENHEIT[w.selten]?.name ?? ['', 'gewöhnlich', 'selten', 'sehr selten'][w.selten] ?? '', hinweis: `Noch nicht gefunden. Zu finden ${wo}.`, info: true };
        });
        this._menue('Sammelbuch', zeilen, () => {}, `${SAMMELWAFFEN.filter((id) => g.flags.waffen?.[id]).length} von ${SAMMELWAFFEN.length} Waffen gefunden.`, () => this._waffenhaus());
        return;
      }
      if (row.was === 'kraft') {
        const zeilen = Object.entries(FAEHIGKEITEN).filter(([, f]) => f.klasse === kl).map(([id, f]) => {
          const s = Math.min(MAX_STUFE, Math.max(1, st(id)));
          return { label: `${f.name}  ${s}/${MAX_STUFE}${s >= MAX_STUFE ? ' ★' : ''}`, right: rang(s), hinweis: `${f.taste}. ${stufenText(id, s)}`, info: true };
        });
        this._menue(`Fähigkeiten (${KLASSEN[kl].name})`, zeilen, () => {}, kl === 'krieger' ? 'Aufwerten beim Schmied.' : 'Aufwerten beim Zauberer im Magierturm.', () => this._waffenhaus());
        return;
      }
      this._waffenListe();
    });
  }

  /** Alle Waffen: angelegte mit ▶, Antippen = anlegen, nochmal = ablegen (zurück zur Startwaffe). */
  _waffenListe() {
    const g = this.g;
    const zeilen = Object.keys(WAFFEN).filter((id) => WAFFEN[id].selten === 0 || g.flags.waffen?.[id]).map((id) => {
      const w = WAFFEN[id];
      const an = ausgeruestet(g.flags, w.klasse) === id;
      const plus = g.flags.waffenPlus?.[id] ?? 0;
      return { label: `${an ? '▶ ' : ''}${w.name}${plus ? ` +${plus}` : ''}`, id, right: `${w.klasse === 'magier' ? 'Magier' : 'Krieger'} +${w.bonus + plus}`, hinweis: `${kunstText(id)} · ${waffenText(w, plus)}${an && w.selten ? ' · Nochmal tippen = ablegen' : ''}` };
    });
    this._menue('Waffen', zeilen, (row) => {
      const w = WAFFEN[row.id];
      g.flags.waffe ??= {};
      if (ausgeruestet(g.flags, w.klasse) === row.id && w.selten) { g.flags.waffe[w.klasse] = START_WAFFE[w.klasse]; this.meldung(`${w.name} abgelegt`); }
      else { g.flags.waffe[w.klasse] = row.id; g.ton?.('fund'); this.meldung(`${w.name} angelegt`); }
      g.save();
      this._waffenListe();
    }, `${SAMMELWAFFEN.filter((id) => g.flags.waffen?.[id]).length} von ${SAMMELWAFFEN.length} gefunden. Waffen liegen in Truhen, bei Bossen und im Dungeon.`, () => this._waffenhaus());
  }

  /** Nebenwaffen: Bumerangs (Krieger) und Bannrunen (Magier) anlegen und ablegen. */
  _nebenListe() {
    const g = this.g;
    const zeilen = Object.keys(NEBENWAFFEN).filter((id) => NEBENWAFFEN[id].selten === 0 || g.flags.nebenwaffen?.[id])
      .sort((a, b) => NEBENWAFFEN[a].klasse.localeCompare(NEBENWAFFEN[b].klasse) || NEBENWAFFEN[a].selten - NEBENWAFFEN[b].selten).map((id) => {
        const w = NEBENWAFFEN[id];
        const an = nebenAusgeruestet(g.flags, w.klasse) === id;
        const plus = g.flags.nebenPlus?.[id] ?? 0;
        return { label: `${an ? '▶ ' : ''}${w.name}${plus ? ` +${plus}` : ''}`, id, right: w.klasse === 'magier' ? 'Magier' : 'Krieger', hinweis: `${nebenText(w, plus)}${an && w.selten ? ' · Nochmal tippen = ablegen' : ''}` };
      });
    this._menue('Bumerangs & Runen', zeilen, (row) => {
      const w = NEBENWAFFEN[row.id];
      g.flags.neben ??= {};
      if (nebenAusgeruestet(g.flags, w.klasse) === row.id && w.selten) { g.flags.neben[w.klasse] = START_NEBEN[w.klasse]; this.meldung(`${w.name} abgelegt`); }
      else { g.flags.neben[w.klasse] = row.id; g.ton?.('fund'); this.meldung(`${w.name} angelegt`); }
      g.save();
      this._nebenListe();
    }, `${SAMMEL_NEBEN.filter((id) => g.flags.nebenwaffen?.[id]).length} von ${SAMMEL_NEBEN.length} gefunden. Sie liegen in Truhen und im Dungeon.`, () => this._waffenhaus());
  }

  /** Fähigkeiten aufwerten: Krieger beim Schmied, Magier beim Zauberer. Je 3 Stufen. */
  _aufwerten(klasse, wer, zurueck) {
    const g = this.g;
    const st = (id) => Math.min(MAX_STUFE, Math.max(1, g.flags.kraft?.[id] ?? 1));
    const zeilen = Object.entries(FAEHIGKEITEN).filter(([, f]) => f.klasse === klasse).map(([id, f]) => {
      const s = st(id);
      if (s >= MAX_STUFE) return { label: `${f.name}  ★ MEISTER ★`, right: '20/20', info: true, hinweis: f.stufen[20] };
      const deckel = faehigkeitDeckel(g.flags);                           // Weltbuch 10c: nur bis zur Stufe des aktuellen Akts
      if (s >= deckel) return { label: `${f.name}  ${s}/20 ${rang(s)}`, right: 'später', info: true, hinweis: `Mehr lehre ich dich erst, wenn du weiter in der Welt warst. Jetzt geht es bis Stufe ${deckel}.` };
      const k = aufwertKosten(id, s + 1);
      const fehlt = this._fehlt({ preis: k.muenzen, kosten: k.items });
      const neu = f.stufen[s + 1] ? `NEU: ${f.stufen[s + 1]}` : `${f.jede} Nächster Meilenstein: Stufe ${MEILENSTEINE.find((m) => m > s + 1)}.`;
      return { label: `${f.name}  ${s}/20 ${rang(s)}`, id, k, right: `${k.muenzen} ${M}`, disabled: !!fehlt, grund: `Dir fehlt: ${fehlt}`, hinweis: `Stufe ${s + 1}: ${neu} Kostet ${k.muenzen} ${MONEY_NAME} und ${kostenText(k.items)}.` };
    });
    this._menue(wer === 'Zauberer' ? 'Zauberer: Zauber verstärken' : 'Schmied: Kampftechnik', zeilen, (row) => {
      if (!row.id) return;
      g.money -= row.k.muenzen;
      for (const [id, n] of Object.entries(row.k.items)) g.items[id] -= n;
      g.flags.kraft ??= {};
      g.flags.kraft[row.id] = st(row.id) + 1;
      const f = FAEHIGKEITEN[row.id];
      g.jingle?.();
      this.leben.aufwertFunkeln?.(klasse);
      const neuSt = g.flags.kraft[row.id];
      g.aufwertSzene?.(f.name, neuSt, klasse);                              // große Szene mit Strahlenkranz (game.js)
      g.dialog.open([neuSt >= MAX_STUFE ? `${f.name}: MEISTERSTUFE erreicht! ${f.meister} gehört dir.` : `${f.name} ist jetzt auf Stufe ${neuSt} (${rang(neuSt)})!`, stufenText(row.id, neuSt), `So geht's: ${f.taste}.`]);
      g.save();
    }, klasse === 'magier' && g.flags.klasse !== 'magier' ? 'Du bist gerade Krieger. Die Zauber wirken, wenn du Magier bist.' : klasse === 'krieger' && g.flags.klasse === 'magier' ? 'Du bist gerade Magier. Die Technik wirkt als Krieger.' : 'Bis Stufe 20, aber nur so weit, wie du in der Welt schon gekommen bist. Ab Stufe 10 kostet es auch Sternsplitter.', zurueck);
  }

  /** Outfit der Klasse wählen: 5 Looks, und jedes Teil (Helm/Kapuze, Rüstung/Robe, Umhang) einzeln an oder aus. */
  _outfitWahl(zurueck = () => this._runenstein()) {
    const g = this.g;
    const kl = g.flags.klasse === 'magier' ? 'magier' : 'krieger';
    const jetzt = g.flags.outfit?.[kl] ?? 0;
    const teile = outfitTeile(g.flags, kl);
    this._menue(`Outfit (${KLASSEN[kl].name})`, [
      ...OUTFITS[kl].map((o, i) => ({ label: `${i === jetzt ? '▶ ' : ''}${o.name}`, i, hinweis: o.text })),
      ...Object.entries(OUTFIT_TEILE).map(([id, t]) => ({
        label: `${t[kl]}`, teil: id, right: teile[id] ? 'an' : 'aus',
        hinweis: id === 'kopf' ? `Ohne ${t[kl]} sieht man dein Gesicht und deine Haare.` : `${t[kl]} an- oder ablegen.`,
      })),
    ], (row) => {
      if (row.teil) {
        g.flags.outfitTeile ??= {};
        g.flags.outfitTeile[kl] = { ...teile, [row.teil]: !teile[row.teil] };
        g.ton?.('gras');
        this.meldung(`${OUTFIT_TEILE[row.teil][kl]} ${teile[row.teil] ? 'abgelegt' : 'angelegt'}`);
      } else {
        g.flags.outfit ??= {};
        g.flags.outfit[kl] = row.i;
        g.ton?.('fund');
        this.meldung(`${OUTFITS[kl][row.i].name} angelegt!`);
      }
      g.save();
      this._outfitWahl(zurueck);
    }, 'Alles aus: du siehst aus wie in deinem Profil. Das sieht auch dein Mitspieler.', zurueck);
  }

  _tierkorb() {
    const h = this.dorf.haustier;
    if (!h) { this._haustierWaehlen(); return; }
    const art = HAUSTIERE[h.art];
    this._menue(`${h.name} (${art.name})`, [
      { label: 'Streicheln', was: 'streicheln' },
      { label: h.bleibt ? 'Mitkommen lassen' : 'Hier warten lassen', was: 'bleiben', hinweis: h.bleibt ? `${h.name} läuft wieder hinter dir her.` : `${h.name} bleibt im Korb.` },
      { label: 'Neu aussuchen', was: 'neu', hinweis: 'Tier, Fell und Namen ändern.' },
    ], (row) => {
      if (row.was === 'streicheln') this.leben.haustierLaut();
      if (row.was === 'bleiben') { h.bleibt = !h.bleibt; this.g.save(); this.meldung(h.bleibt ? `${h.name} wartet im Korb.` : `${h.name} kommt mit!`); }
      if (row.was === 'neu') this._haustierWaehlen();
    });
  }

  _haustierWaehlen() {
    const g = this.g;
    this._menue('Dein Haustier', Object.entries(HAUSTIERE).map(([id, a]) => ({ label: a.name, id })), (row) => {
      const art = HAUSTIERE[row.id];
      this._menue(`Welches Fell?`, Object.keys(art.farben).map((f) => ({ label: FELL_NAMEN[f], f })), async (fell) => {
        const r = await formular({
          titel: `Wie heißt dein${row.id === 'katze' ? 'e Katze' : ' Hund'}?`, text: 'Den Namen kannst du später am Tierkorb ändern.',
          felder: [{ name: 'name', label: 'Name', max: 12 }], knoepfe: [{ text: 'Fertig', wert: 'ja', haupt: true }],
          pruefen: async (_, w) => (w.name ? null : 'Gib einen Namen ein.'),
        });
        if (!r) return;                                                 // Abbrechen: kein Haustier
        const name = r.werte.name || (row.id === 'katze' ? 'Mieze' : 'Bello');
        this.dorf.haustier = { art: row.id, farbe: fell.f, name, bleibt: false };
        this.leben.haustier = null;
        g.save();
        this.leben.haustierLaut();
        g.dialog.open([`Willkommen, ${name}!`, `${name} läuft jetzt hinter dir her. Tipp es an, dann freut es sich. Am Tierkorb kannst du es warten lassen.`]);
      });
    }, 'Hund oder Katze?');
  }

  // ---------------- Zusammen spielen ----------------

  /** Hinsetzen (Bank, Strohballen, Decke, ans Lagerfeuer). Richtung oder A: wieder aufstehen. */
  _sitzen(o) {
    const w = this.g.world;
    const platz = o && sitzPlatz(o, w.p);
    if (!platz) return;
    w.p.sitz = platz;
    this.zusammenZeit = 0;
    this.meldung('Du setzt dich hin. Zum Aufstehen: Richtung oder A.');
  }

  /** Jedes Bild: sitzt ihr beide nebeneinander? Dann Herzen, Abendrot und einmal am Tag Ansehen. */
  _zusammen(dt) {
    const zus = !!this.g.online?.zusammenSitzen?.();
    this.abendrot = Math.max(0, Math.min(1, (this.abendrot ?? 0) + (zus ? 0.5 : -0.8) * dt));
    if (!zus) { this.zusammenZeit = 0; return; }
    this.zusammenZeit = (this.zusammenZeit ?? 0) + dt;
    this.herzT = (this.herzT ?? 0) + dt;
    const a = this.g.world.p.sitz, b = this.g.online.andere?.s;
    if (this.herzT > 0.7 && a && b) {
      this.herzT = 0;
      this.leben.teile.push({ art: 'herz', x: (a.x + b[0]) / 2 + 0.5 + (Math.random() - 0.5) * 0.6, y: (a.y + b[1]) / 2 - 0.2, vx: (Math.random() - 0.5) * 0.3, vy: -0.9, t: 0, dauer: 1.6 });
    }
    if (this.zusammenZeit >= ZUSAMMEN_SEKUNDEN && this.dorf.zusammenTag !== heute()) {
      this.dorf.zusammenTag = heute();
      this.dorf.ruhm = (this.dorf.ruhm ?? 0) + ZUSAMMEN_ANSEHEN;
      this.g.jingle?.();
      this.meldung(`Schöne Zeit zusammen! +${ZUSAMMEN_ANSEHEN} Ansehen`);
      this.g.save();
    }
  }

  /** Briefkasten: Geschenk schicken, Brief schreiben, Post holen. */
  _post(besuchBei = null) {
    const g = this.g;
    const o = g.online;
    const freund = o?.freund?.();
    if (!freund) { g.dialog.open(['Mit dem Briefkasten schickst du Geschenke und Briefe an deinen Mitspieler.', 'Verbinde dich erst: Pause-Menü, „Zusammen spielen“.']); return; }
    this._menue(besuchBei ? `Briefkasten von ${besuchBei}` : 'Briefkasten', [
      { label: 'Geschenk schicken', was: 'geschenk', hinweis: `${freund.name} bekommt es, sobald das Spiel bei ${freund.name} offen ist.` },
      { label: 'Brief schreiben', was: 'brief', hinweis: 'Landet im Gästebuch.' },
      ...(besuchBei ? [] : [{ label: 'Post holen', was: 'holen', hinweis: 'Schaut nach neuen Briefen und Geschenken.' }]),
    ], (row) => {
      if (row.was === 'geschenk') this._geschenk();
      if (row.was === 'brief') o.gaestebuch();
      if (row.was === 'holen') o.postHolen();
    }, `An: ${freund.name}`);
  }

  _geschenk() {
    const g = this.g;
    const freund = g.online.freund().name;
    const waren = Object.entries(DORF_ITEMS).filter(([id, it]) => it.kind === 'dorf' && (g.items[id] ?? 0) > 0);
    const rows = [
      ...waren.map(([id]) => ({ label: name(id), right: `×${g.items[id]}`, id })),
      { label: MONEY_NAME, right: `${g.money}`, id: 'muenzen', disabled: g.money < GESCHENK_MUENZEN[0], grund: 'Du hast zu wenig Münzen.' },
    ];
    this._menue(`Geschenk für ${freund}`, rows, (row) => {
      const hat = row.id === 'muenzen' ? g.money : g.items[row.id];
      const mengen = row.id === 'muenzen' ? GESCHENK_MUENZEN.filter((n) => n <= hat) : [...GESCHENK_MENGEN.filter((n) => n < hat), hat];
      this._menue(`${row.id === 'muenzen' ? MONEY_NAME : name(row.id)} verschenken`, mengen.map((n) => ({ label: n === hat && row.id !== 'muenzen' ? `Alle (${n})` : `${n}`, n })), async (m) => {
        const ok = await g.online.geschenk({ [row.id]: m.n });
        if (!ok) { g.dialog.open('Das Geschenk konnte nicht abgeschickt werden. Bist du im Internet?'); return; }
        g.jingle?.();
        g.dialog.open([`Dein Geschenk ist unterwegs: ${m.n} ${row.id === 'muenzen' ? MONEY_NAME : name(row.id)}!`, `${freund} bekommt es beim nächsten Öffnen des Spiels (oder gleich, wenn ${freund} gerade spielt).`]);
      }, 'Wie viel?');
    }, 'Was möchtest du verschenken?');
  }

  /** Hilfe vom Freund ist angekommen (gegossen, gestreichelt). Gibt { gegossen, gestreichelt } zurück. */
  hilfeBekommen(hilfe) {
    if (!this.dorf) return { gegossen: 0, gestreichelt: 0 };
    const r = hilfeAnwenden(this.dorf, hilfe);
    if (r.gegossen || r.gestreichelt) { this._felderIndex(); this.g.save(); }
    return r;
  }

  /** Projektplatz: beide legen Waren dazu, bis das Projekt fertig ist. */
  _projekt() {
    const g = this.g;
    const partner = g.online?.partner;
    const fremd = partner?.dorf?.projekt ?? {};
    const mitName = g.online?.freund?.()?.name;
    const p = aktuellesProjekt(this.dorf.projekt, fremd);
    if (!p) { g.dialog.open(['Alle gemeinsamen Projekte sind fertig!', 'Herzbank, Festbaum und Freundschaftsbaum findet ihr auf der Bautafel unter „Besonderes“. Erntefest, Schmiedefeuer und Sternennacht haben euch Lohn gebracht.']); return; }
    const st = projektStand(p.id, this.dorf.projekt, fremd);
    const zaehle = (q) => Object.values(q?.[p.id] ?? {}).reduce((a, b) => a + b, 0);
    const rows = Object.entries(p.braucht).map(([id, n]) => ({
      label: `${name(id)}: ${st.hat[id]}/${n}`, right: st.hat[id] >= n ? '✓' : `du: ${g.items[id] ?? 0}`, id,
      disabled: st.hat[id] >= n || !(g.items[id] > 0), grund: st.hat[id] >= n ? 'Davon ist genug da.' : `Du hast kein ${name(id)}.`,
    }));
    this._menue(`Gemeinsames Projekt: ${p.name}`, rows, (row) => {
      const n = beitragen(this.dorf, g.items, p.id, row.id, Infinity, fremd);
      if (!n) return;
      g.ton?.('fund');
      this.meldung(`-${n} ${name(row.id)} fürs Projekt`);
      g.online?.projektSenden?.();
      const neu = projekteFreischalten(this.dorf, fremd);
      this._projektLohn(neu);
      g.save();
      if (neu.length) {
        this.leben.konfetti?.();
        g.jingle?.();
        const lohn = p.lohn ? `Lohn für jeden: ${p.lohn.muenzen} ${MONEY_NAME}${Object.entries(p.lohn.items ?? {}).map(([id, n]) => `, ${n}× ${name(id)}`).join('')}.` : '';
        g.dialog.open([`Geschafft! Euer Projekt „${p.name}“ ist fertig!`, ...(p.plan === false ? [] : [`Ihr bekommt beide den Bauplan ${p.name}. Ihr findet ihn auf der Bautafel unter „Besonderes“.`]), ...(lohn ? [lohn] : [])]);
        return;
      }
      this._projekt();
    }, `${p.text} Du hast ${zaehle(this.dorf.projekt)} Teile gegeben${mitName ? `, ${mitName} ${zaehle(fremd)}` : ''}.`);
  }

  _markt() {
    const g = this.g;
    const angel = (g.items.angel ?? 0) > 0;
    this._menue('Marktkiste', [
      { label: 'Ernte verkaufen', was: 'verkaufen' },
      { label: 'Saat kaufen', was: 'kaufen' },
      ...(angel ? [] : [{ label: 'Angel kaufen', right: `${ANGEL_PREIS} ${M}`, was: 'angel', disabled: g.money < ANGEL_PREIS, grund: 'Nicht genug Münzen.', hinweis: 'Damit angelst du am Teich, am See und am Meer.' }]),
    ], (row) => {
      if (row.was === 'verkaufen') this._verkaufen();
      if (row.was === 'kaufen') this._saatKaufen();
      if (row.was === 'angel') {
        g.money -= ANGEL_PREIS;
        g.items.angel = 1;
        g.jingle?.();
        g.dialog.open(['Du hast jetzt eine Angel!', 'Stell dich ans Wasser und drück A. Zuckt der Schwimmer, schnell nochmal A!']);
        g.save();
      }
    }, `${g.money} ${MONEY_NAME}`);
  }

  _waren() {
    return Object.entries(DORF_ITEMS).filter(([id, it]) => it.wert && (this.g.items[id] ?? 0) > 0).map(([id, it]) => ({ id, n: this.g.items[id], wert: it.wert }));
  }

  _verkaufen() {
    const g = this.g;
    const waren = this._waren();
    if (!waren.length) { g.dialog.open(['Du hast nichts zum Verkaufen.', 'Ernte Felder, sammle Eier oder bau Erz ab!']); return; }
    const summe = waren.filter((w) => !w.id.startsWith('edel_')).reduce((s, w) => s + w.n * w.wert, 0);
    const rows = [{ label: 'Alles verkaufen', right: `${summe} ${M}`, alles: true, hinweis: 'Edelsteine behältst du (einzeln verkaufbar).' }, ...waren.map((w) => ({ label: `${name(w.id)} ×${w.n}`, right: `${w.n * w.wert} ${M}`, ware: w }))];
    this._menue('Verkaufen', rows, (row) => {
      const liste = row.alles ? waren.filter((w) => !w.id.startsWith('edel_')) : [row.ware];   // Edelsteine nur einzeln verkaufen
      let geld = 0;
      for (const w of liste) { geld += w.n * w.wert; g.items[w.id] = 0; }
      g.money += geld;
      this.dorf.verkauft = (this.dorf.verkauft ?? 0) + geld;
      g.ton?.('fund');
      this.meldung(`+${geld} ${MONEY_NAME}`);
      if (!row.alles && this._waren().length) this._verkaufen();
    }, `${g.money} ${MONEY_NAME}`);
  }

  _saatKaufen() {
    const g = this.g;
    const stufe = dorfStufe(this.dorf);
    const saison = this.saison();
    const rows = Object.keys(SAATEN).map((id) => {
      const preis = DORF_ITEMS[id].price * 5;
      const zuFrueh = (SAATEN[id].stufe ?? 1) > stufe;
      const falsch = !saatJetzt(id, saison);                           // Jahreszeiten-Saat: nur in ihrer Jahreszeit
      return {
        label: `${name(id)} ×5`, right: falsch ? SAISONS[SAATEN[id].saison].name : zuFrueh ? `Stufe ${SAATEN[id].stufe}` : `${preis} ${M}`, id, preis,
        disabled: g.money < preis || zuFrueh || falsch,
        grund: falsch ? `Gibt es nur im ${SAISONS[SAATEN[id].saison].name}.` : zuFrueh ? `Ab Stufe ${SAATEN[id].stufe} (${DORFSTUFEN[SAATEN[id].stufe - 1].name}).` : 'Nicht genug Münzen.', hinweis: DORF_ITEMS[id].desc,
      };
    });
    this._menue('Saat kaufen', rows, (row) => {
      g.money -= row.preis;
      g.items[row.id] = (g.items[row.id] ?? 0) + 5;
      g.ton?.('fund');
      this.meldung(`+5 ${name(row.id)}`);
      this._saatKaufen();
    }, `${g.money} ${MONEY_NAME} · Jetzt ist ${SAISONS[saison].name}.`);
  }

  _wunschText(will) {
    return Object.entries(will).map(([id, n]) => `${n} ${name(id)}`).join(', ');
  }

  /** Edelsteine tauschen beim Schmied: erst welchen abgeben (3 Stück), dann welchen bekommen. */
  _steinTausch(zurueck) {
    const g = this.g;
    const steine = Object.keys(EDELSTEINE).filter((id) => id !== 'edel_sternsplitter');
    this._menue('Welchen Edelstein abgeben?', steine.map((id) => ({ label: name(id), id, right: `${g.items[id] ?? 0}`, disabled: (g.items[id] ?? 0) < 3, grund: 'Du brauchst 3 davon.' })), (von) => {
      this._menue(`3 ${name(von.id)} tauschen gegen …`, steine.filter((id) => id !== von.id).map((id) => ({ label: name(id), id, right: `${g.items[id] ?? 0}` })), (nach) => {
        if (steinTausch(g.items, von.id, nach.id)) { g.ton?.('fund'); this.meldung(`-3 ${name(von.id)}  +1 ${name(nach.id)}`); g.save(); }
        this._steinTausch(zurueck);
      }, 'Der Schmied schleift die Steine um.', () => this._steinTausch(zurueck));
    }, 'Zwerge kennen sich mit Steinen aus.', zurueck);
  }

  /** Beim Betreten des Heimatdorfs: Tagesbonus (Serie) und „Während du weg warst …“. */
  _begruessung() {
    const g = this.g;
    if (g.dialog.active || g.auswahl?.active) return false;
    const zeilen = [];
    const weg = g.flags.weg;
    if (weg && Date.now() - weg.t > 5 * 60000) {
      const neu = truheAnzahl(this.dorf) - (weg.truhe ?? 0);
      const min = Math.round((Date.now() - weg.t) / 60000);
      const teile = [];
      if (neu > 0) teile.push(`Der Bauer hat ${neu} Sachen in die Farmtruhe gelegt.`);
      const auftr = (this.dorf.auftraege?.liste ?? []).filter((a) => !a.leer).length;
      if (auftr) teile.push(`An der Auftragstafel hängen ${auftr} Aufträge.`);
      const kg = kopfgelder(g.flags).filter((k) => !k.fertig).length;
      if (kg) teile.push(`${kg} Kopfgelder von heute warten noch.`);
      if (teile.length) zeilen.push(`Während du weg warst (${min >= 60 ? `${Math.floor(min / 60)} Std.` : `${min} Min.`}) …`, ...teile);
    }
    g.flags.weg = null;
    const b = tagesbonus(g.flags);
    if (b) {
      g.money += b.muenzen;
      if (b.splitter) g.items.edel_sternsplitter = (g.items.edel_sternsplitter ?? 0) + 1;
      zeilen.unshift(`Tagesbonus, Tag ${b.serie} von 7: +${b.muenzen} ${MONEY_NAME}${b.splitter ? ' und ein Sternsplitter!' : '.'}`, b.serie < 7 ? 'Komm morgen wieder, dann gibt es mehr!' : 'Sieben Tage am Stück! Morgen beginnt die Serie von vorn.');
      g.jingle?.();
    }
    if (zeilen.length) { g.dialog.open(zeilen); g.save(); }
    return true;
  }

  /** Auftragstafel: liefern, was die Leute sich wünschen. */
  _auftraege() {
    const g = this.g;
    const d = this.dorf;
    auftraegeAuffrischen(d, dorfStufe(d));
    const kg = kopfgelder(g.flags).map((k) => ({                         // tägliche Kopfgelder (Lohn kommt sofort, wenn erledigt)
      label: `${k.fertig ? '✓ ' : ''}Kopfgeld: ${k.text}`, right: k.fertig ? 'erledigt' : `${k.stand}/${k.ziel}`, kopfgeld: true,
      hinweis: `Lohn: ${k.lohn} ${MONEY_NAME}${k.splitter ? ' und ein Sternsplitter' : ''}. Jeden Tag gibt es drei neue.`,
    }));
    const rows = d.auftraege.liste.map((a, i) => {
      if (a.leer) return { label: 'Noch kein neuer Auftrag', right: `${Math.max(1, Math.ceil((a.ab - Date.now()) / 60000))} Min`, disabled: true, grund: 'Hier hängt bald ein neuer Auftrag.' };
      const fehlt = fehltFuer(a, g.items, d.truhe);
      return {
        label: `${fehlt.length ? '' : '✓ '}${a.wer}${a.plan ? ' ★' : ''}`, right: `${a.muenzen} ${M}`, i,
        disabled: fehlt.length > 0, grund: `Dir fehlt: ${fehlt.map((f) => `${f.n} ${name(f.id)}`).join(', ')}`,
        hinweis: `Wünscht sich: ${this._wunschText(a.will)}. Lohn: +${a.ruhm} Ansehen${a.plan ? ` und Bauplan ${BAUPLAENE[a.plan].name}!` : ''}`,
      };
    });
    const schritt = naechsterSchritt(d);
    rows.unshift(...kg);
    if (schritt) rows.unshift({ label: `Ziel: ${schritt.text}`, ziel: true, right: `+${schritt.muenzen}`, hinweis: 'Erste Schritte: kleine Ziele mit Belohnung.' });
    if (d.auftraege.liste.some((a) => !a.leer)) rows.push({ label: 'Auftrag ablehnen …', ablehnen: true, hinweis: 'Passt dir ein Wunsch nicht? Nimm das Blatt ab, bald hängt ein neues da.' });
    this._menue('Auftragstafel', rows, (row) => {
      if (row.ziel) { g.dialog.open([`Nächstes Ziel: ${schritt.text}.`, `Dafür gibt es ${schritt.muenzen} ${MONEY_NAME}.`]); return; }
      if (row.kopfgeld) { g.dialog.open([row.label, row.hinweis]); return; }
      if (row.ablehnen) {
        const offen = d.auftraege.liste.map((a, i) => ({ a, i })).filter(({ a }) => !a.leer);
        this._menue('Welchen ablehnen?', offen.map(({ a, i }) => ({ label: a.wer, right: `${a.muenzen} ${M}`, i, hinweis: `Wünscht sich: ${this._wunschText(a.will)}` })), (r) => {
          const wer = offen.find((o) => o.i === r.i)?.a.wer;
          if (ablehnen(d, r.i)) { this.meldung(`${wer}: Auftrag abgenommen`); g.save(); }
          this._auftraege();
        }, 'Kein Lohn, keine Strafe.', () => this._auftraege());
        return;
      }
      const a = liefere(d, g.items, row.i);
      if (!a) return;
      g.money += a.muenzen;
      g.jingle?.();
      this.meldung(`+${a.muenzen} ${M}  +${a.ruhm} Ansehen`);
      g.dialog.open([`${a.wer}: „Danke, das ist genau, was ich brauchte!“`, `Du bekommst ${a.muenzen} ${MONEY_NAME} und ${a.ruhm} Ansehen.`, ...(a.plan ? [`Und einen besonderen Bauplan: ${BAUPLAENE[a.plan].name}! Du findest ihn auf der Bautafel unter „Besonderes“.`] : [])]);
      g.save();
    }, `Erledigt: ${d.auftraege.erledigt ?? 0} · Waren nimmst du aus Beutel und Farmtruhe. Jeden Tag gibt es neue Aufträge.`);
  }

  /** Schild an der Grenze: Land kaufen. */
  _land(zone) {
    const g = this.g;
    const l = LAND[zone];
    const fehler = landFehler(this.dorf, zone, g.money);
    this._menue(`${l.name} kaufen?`, [
      { label: `Kaufen für ${l.preis} ${MONEY_NAME}`, kaufen: true, disabled: !!fehler, grund: fehler, hinweis: l.text },
    ], () => {
      g.money -= l.preis;
      kaufeLand(this.dorf, zone);
      g.jingle?.();
      this.karteNeu();
      this.leben.konfetti?.();
      g.dialog.open([`${l.name} gehört jetzt dir!`, l.text]);
      g.save();
    }, l.text);
  }

  /** Neue Dorfstufe erreicht: kleines Fest. */
  _aufstieg(st) {
    const g = this.g;
    g.jingle?.();
    this.leben.konfetti?.();
    const gs = STUFEN_GESCHENK[st.stufe];
    if (gs) { g.money += gs.muenzen; for (const [id, n] of Object.entries(gs.items)) g.items[id] = (g.items[id] ?? 0) + n; }
    g.dialog.open([`Euer Dorf ist gewachsen! Es ist jetzt: ${st.name} (Stufe ${st.stufe}).`, `Neu: ${st.neu}`,
      ...(gs ? [`Geschenk der Dorfleute: ${gs.muenzen} ${MONEY_NAME}${Object.entries(gs.items).map(([id, n]) => `, ${n}× ${name(id)}`).join('')}!`] : [])]);
    g.save();
  }

  /** Lohn für fertige gemeinsame Projekte: beide bekommen ihn, jeder in seinem eigenen Spiel. */
  _projektLohn(liste) {
    for (const p of liste) {
      this.g.money += p.lohn?.muenzen ?? 0;
      for (const [id, n] of Object.entries(p.lohn?.items ?? {})) this.g.items[id] = (this.g.items[id] ?? 0) + n;
    }
  }

  /** Ein Ziel der ersten Schritte geschafft: kleine Belohnung und das nächste Ziel zeigen. */
  _schrittGeschafft(liste) {
    const g = this.g;
    const summe = liste.reduce((n, s) => n + s.muenzen, 0);
    g.money += summe;
    g.jingle?.();
    const weiter = naechsterSchritt(this.dorf);
    const kopf = liste.length === 1 ? `Ziel geschafft: ${liste[0].text}! +${summe} ${MONEY_NAME}` : `${liste.length} Ziele geschafft: ${liste.map((s) => s.text).join(', ')}! Zusammen +${summe} ${MONEY_NAME}`;
    g.dialog.open([kopf, weiter ? `Nächstes Ziel: ${weiter.text}.` : 'Alle ersten Schritte geschafft! Jetzt gehört das Dorf ganz dir.']);
    g.save();
  }

  /** Kurzer Text: Stufe, Ansehen und wie viel bis zur nächsten. */
  _stufeText() {
    const st = DORFSTUFEN[dorfStufe(this.dorf) - 1];
    const naechste = DORFSTUFEN[st.stufe];
    return `${st.name} · Ansehen ${ansehen(this.dorf)}${naechste ? `/${naechste.ab}` : ''}`;
  }

  _bauMenue() {
    const g = this.g;
    const werkzeuge = [
      { label: 'Verschieben', heben: true, hinweis: 'Stell dich vor ein Gebäude oder eine Deko, A hebt es hoch. Kostet nichts.' },
      { label: 'Umfärben', farbe: true, hinweis: 'Dach, Wand, Zaun, Fahne, Beete ... Stell dich davor und drück A. Kostet nichts.' },
      { label: 'Abreißen', abriss: true, hinweis: 'Du bekommst die Hälfte des Preises zurück.' },
      { label: 'Land kaufen', land: true, hinweis: 'Wald, Strand und Bergwiese machen das Dorf größer.' },
      { label: 'Dorfstufe', stufe: true, right: DORFSTUFEN[dorfStufe(this.dorf) - 1].name, hinweis: 'Ansehen bekommst du durchs Bauen, Leute einstellen, Land und Aufträge.' },
    ];
    this._menue('Bautafel', [...BAU_GRUPPEN.map((gr) => ({ label: gr, gruppe: gr, right: `${Object.values(BAUPLAENE).filter((b) => b.gruppe === gr).length}` })), ...werkzeuge], (row) => {
      if (row.abriss) { this.platz = { abriss: true }; return; }
      if (row.heben) { this.platz = { heben: true }; return; }
      if (row.farbe) { this.platz = { farbe: true }; return; }
      if (row.land) {
        this._menue('Land kaufen', Object.entries(LAND).map(([zone, l]) => {
          const f = landFehler(this.dorf, zone, g.money);
          return { label: this.dorf.land?.[zone] ? `${l.name} (gehört dir)` : l.name, right: `${l.preis} ${M}`, zone, disabled: !!f, grund: f, hinweis: l.text };
        }), (r) => this._land(r.zone), 'Gekauftes Land ist sofort begehbar. Die Schilder stehen an der Grenze.');
        return;
      }
      if (row.stufe) {
        const st = dorfStufe(this.dorf);
        g.dialog.open([`Dein Dorf ist ein ${DORFSTUFEN[st - 1].name} (Stufe ${st}) mit ${ansehen(this.dorf)} Ansehen.`, ...(DORFSTUFEN[st] ? [`Ab ${DORFSTUFEN[st].ab} Ansehen wird es ein ${DORFSTUFEN[st].name}. Neu dann: ${DORFSTUFEN[st].neu}`] : ['Höher geht es nicht. Euer Dorf ist eine Königsstadt!']), 'Ansehen gibt es fürs Bauen, für eingestellte Leute, gekauftes Land und erledigte Aufträge.']);
        return;
      }
      const stufe = dorfStufe(this.dorf);
      const rows = Object.entries(BAUPLAENE).filter(([, b]) => b.gruppe === row.gruppe).map(([art, b]) => {
        const fehlt = this._fehlt(b);
        const schon = EINMALIG.has(art) && this.dorf.objekte.some((o) => o.art === art);
        const zuFrueh = (b.stufe ?? 1) > stufe;
        const keinPlan = b.plan && !(this.dorf.plaene ?? []).includes(art);
        return {
          label: keinPlan ? `${b.name} (?)` : b.name, right: zuFrueh ? `Stufe ${b.stufe}` : b.plan ? 'Plan' : `${b.preis} ${M}`, art,
          disabled: !!fehlt || schon || zuFrueh || keinPlan,
          grund: keinPlan ? (b.projekt ? 'Diesen Bauplan bekommt ihr für euer gemeinsames Projekt (Projektplatz oben im Dorf).' : b.abenteuer ? 'Diesen alten Bauplan findest du nur in der Abenteuer-Welt: versteckt unterwegs oder bei einem Boss.' : 'Diesen Bauplan bekommst du als Belohnung an der Auftragstafel.') : zuFrueh ? `Ab Stufe ${b.stufe} (${DORFSTUFEN[b.stufe - 1].name}).` : schon ? `Du hast schon eine ${b.name}.` : `Dir fehlt: ${fehlt}`,
          hinweis: [b.text, b.kosten ? `Braucht auch: ${kostenText(b.kosten)}` : ''].filter(Boolean).join(' ') || undefined,
        };
      });
      this._menue(row.gruppe, rows, (r) => {
        this.platz = { art: r.art };
        if (!g.flags.bauTipp) {                                         // einmal erklären, wie Bauen geht
          g.flags.bauTipp = true;
          g.dialog.open(['So baust du: Das leuchtende Feld vor dir zeigt den Platz.', 'Lauf herum, bis es grün ist, dann A. Rot heißt: geht hier nicht. B = fertig.']);
        }
      }, `${g.money} ${MONEY_NAME}`, () => this._bauMenue());
    }, `${this._stufeText()} · Wähle, was du bauen willst.`);
  }

  /** Umfärben: Menü mit den Farben für das Ding vor dir (eigenes Haus: 'haus'). */
  _farbMenue(ziel) {
    const g = this.g;
    const wahl = farbWahl(this.dorf, ziel, g.flags.profil);
    const titel = ziel === 'haus' ? 'Dein Haus' : BAUPLAENE[ziel.art].name;
    const optionen = (w) => this._menue(`${titel}: ${w.name}`, Object.entries(w.optionen).map(([wert, label]) => ({ label, wert, right: wert === w.jetzt ? '✓' : '' })), (row) => {
      faerbe(this.dorf, ziel, w.was, row.wert, g.flags.profil);
      this.karteNeu();
      g.ton?.('gras');
      this.meldung(`${w.name}: ${row.label}`);
      g.save();
      if (wahl.length > 1) this._farbMenue(ziel);                        // Haus: gleich noch die andere Farbe wählen können
    }, 'Kostet nichts. B: fertig');
    if (wahl.length === 1) optionen(wahl[0]);
    else this._menue(titel, wahl.map((w) => ({ label: w.name, w, right: w.optionen[w.jetzt] })), (row) => optionen(row.w), 'Was willst du umfärben?');
  }

  /** Was fehlt zum Bauen? (null = alles da) */
  _fehlt(b) {
    const g = this.g;
    const fehlt = [];
    if (g.money < b.preis) fehlt.push(`${b.preis - g.money} ${MONEY_NAME}`);
    for (const [id, n] of Object.entries(b.kosten ?? {})) if ((g.items[id] ?? 0) < n) fehlt.push(`${n - (g.items[id] ?? 0)} ${name(id)}`);
    return fehlt.length ? fehlt.join(', ') : null;
  }

  _feld(o) {
    const g = this.g;
    if (!o) return;
    const s = stufe(o);
    if (s === 3) {
      const e = ernte(o);
      g.items[e.item] = (g.items[e.item] ?? 0) + e.menge;
      g.ton?.('fund');
      this.meldung(`+${e.menge} ${name(e.item)}`);
      return;
    }
    if (s >= 0) { g.dialog.open(`${name(SAATEN[o.saat].wird)} wächst noch. Noch etwa ${restMinuten(o)} Minuten.`); return; }
    const saaten = Object.keys(SAATEN).filter((id) => (g.items[id] ?? 0) > 0);
    if (!saaten.length) { g.dialog.open(['Ein leerer Acker.', 'Du hast keine Saat. Kauf welche an der Marktkiste!']); return; }
    this._menue('Was säst du?', saaten.map((id) => ({ label: name(id), right: `×${g.items[id]}`, id })), (row) => {
      g.items[row.id] -= 1;
      pflanze(o, row.id, Date.now(), wachsTempo(this.dorf, o));
      g.ton?.('gras');
      this.meldung(`${name(row.id)} gesät`);
    }, wachsTempo(this.dorf, o) < 1 ? 'Das Gewächshaus nebenan: hier wächst alles doppelt so schnell!' : `Reif nach ${SAATEN[saaten[0]].dauer} Minuten (wächst auch, wenn das Spiel zu ist).`);
  }

  _gebaeude(o) {
    const g = this.g;
    if (!o) return;
    const b = BAUPLAENE[o.art];
    if (o.art === 'waffenhaus') return this._waffenhaus();
    if (o.art === 'magierturm') return this._aufwerten('magier', 'Zauberer', () => {});
    if (TIERE[o.art]) {
      const e = stallAbholen(o, Date.now(), this.dorf);
      const takt = Math.round(stallTakt(o, this.dorf) * 10) / 10;
      if (e.menge) { g.items[e.item] = (g.items[e.item] ?? 0) + e.menge; g.ton?.('fund'); this.meldung(`+${e.menge} ${name(e.item)}${e.extra ? ' (1 fürs Streicheln)' : ''}`); }
      else if (o.art === 'imkerei') g.dialog.open([`Die Bienen summen. Alle ${String(takt).replace('.', ',')} Minuten gibt es Honig.`, 'Pflanz Blumen, Beete oder Bäume in der Nähe, dann sind sie noch fleißiger!']);
      else g.dialog.open(`Noch nichts da. Alle ${takt} Minuten gibt es ${name(TIERE[o.art].ware)}.`);
      return;
    }
    const rows = [];
    for (const [id, r] of Object.entries(REZEPTE)) {
      if (r.ort !== o.art) continue;
      const fehlt = Object.entries(r.aus).filter(([i, n]) => (g.items[i] ?? 0) < n).map(([i, n]) => `${n - (g.items[i] ?? 0)} ${name(i)}`).join(', ');
      rows.push({ label: r.name, rezept: id, disabled: !kannHerstellen(g.items, id), grund: `Dir fehlt: ${fehlt}`, hinweis: `Braucht: ${kostenText(r.aus)}` });
    }
    if (o.art === 'schmiede') {
      const s = naechstesSchwert(this.dorf);
      if (s) {
        const fehlt = this._fehlt({ preis: s.preis, kosten: s.kosten });
        rows.push({ label: s.name, right: `${s.preis} ${M}`, schwert: s, disabled: !!fehlt, grund: `Dir fehlt: ${fehlt}`, hinweis: `Braucht: ${s.preis} ${MONEY_NAME} und ${kostenText(s.kosten)}` });
      }
      if (!this.dorf.amulett) {                                       // Herzamulett aus Edelsteinen: ein Herz mehr im Abenteuer
        const fehlt = this._fehlt(HERZAMULETT);
        rows.push({ label: HERZAMULETT.name, right: `${HERZAMULETT.preis} ${M}`, amulett: true, disabled: !!fehlt, grund: `Dir fehlt: ${fehlt}`, hinweis: `Ein Herz mehr im Abenteuer. Braucht: ${HERZAMULETT.preis} ${MONEY_NAME} und ${kostenText(HERZAMULETT.kosten)}` });
      }
    }
    if (o.art === 'schmiede') rows.push({ label: 'Kampftechnik (Krieger)', technik: true, right: '★', hinweis: 'Der Schmied verbessert Schwerthieb, Rundumschlag, Sprintschlag und Schild (bis Stufe 20).' });
    if (o.art === 'schmiede') rows.push({ label: 'Edelsteine tauschen', tausch: true, right: '3 → 1', hinweis: 'Drei gleiche Edelsteine gegen einen anderen, den du brauchst.' });
    if (o.art === 'lagerhaus') {
      const zahl = Object.values(this.dorf.lager ?? {}).reduce((s, n) => s + n, 0);
      rows.push({ label: 'Lagerbestand', lager: true, right: `${zahl}`, hinweis: 'Alles, was der Lagerist eingesammelt hat.' });
    }
    if (o.art === 'scheune' && truheAnzahl(this.dorf)) rows.push({ label: 'Farmtruhe ausräumen', truhe: true, right: `${truheAnzahl(this.dorf)}` });
    for (const [wer, a] of Object.entries(ARBEITER)) {
      if (a.ort !== o.art) continue;
      if (this.dorf.arbeiter[wer]) rows.push({ label: `${a.name} ${this.dorf.arbeiter[wer].pause ? 'macht Pause' : 'arbeitet'}`, pause: wer, right: this.dorf.arbeiter[wer].pause ? 'weiter' : 'Pause', hinweis: `${a.text} Antippen: Pause an oder aus.` });
      else rows.push({ label: `${a.name} einstellen`, right: `${a.preis} ${M}`, einstellen: wer, disabled: g.money < a.preis, grund: 'Nicht genug Münzen.', hinweis: a.text });
    }
    this._menue(b.name, rows, (row) => {
      if (row.rezept) {
        stelleHer(g.items, row.rezept);
        g.ton?.('fund');
        this.meldung(`+1 ${name(REZEPTE[row.rezept].macht)}`);
        this._gebaeude(o);
      }
      if (row.technik) { this._aufwerten('krieger', 'Schmied', () => this._gebaeude(o)); return; }
      if (row.tausch) { this._steinTausch(() => this._gebaeude(o)); return; }
      if (row.lager) { this._lager(o); return; }
      if (row.pause) {
        const a = this.dorf.arbeiter[row.pause];
        a.pause = !a.pause;
        if (!a.pause) a.seit = Date.now();
        this.meldung(`${ARBEITER[row.pause].name} ${a.pause ? 'macht Pause' : 'arbeitet wieder'}`);
        g.save();
        this._gebaeude(o);
        return;
      }
      if (row.schwert) {
        g.money -= row.schwert.preis;
        for (const [id, n] of Object.entries(row.schwert.kosten)) g.items[id] -= n;
        this.dorf.schwert = row.schwert.stufe;
        g.jingle?.();
        g.dialog.open([`Klong! Klong! Dein ${row.schwert.name} ist fertig!`, `Ein Schlag macht jetzt ${row.schwert.schaden} Schaden statt 1.`]);
        g.save();
      }
      if (row.amulett) {
        g.money -= HERZAMULETT.preis;
        for (const [id, n] of Object.entries(HERZAMULETT.kosten)) g.items[id] -= n;
        this.dorf.amulett = true;
        if (g.flags.herzen) { g.flags.herzen.max += 2; g.flags.herzen.hp = g.flags.herzen.max; }
        g.jingle?.();
        g.dialog.open(['Klong! Das Herzamulett ist fertig!', 'Rubin, Smaragd und Topas leuchten. Im Abenteuer hast du jetzt ein Herz mehr.']);
        g.save();
      }
      if (row.einstellen) {
        const a = ARBEITER[row.einstellen];
        g.money -= a.preis;
        this.dorf.arbeiter[row.einstellen] = { seit: Date.now() };
        this.karteNeu();
        g.jingle?.();
        g.dialog.open([`Du hast einen ${a.name} eingestellt!`, a.text]);
        g.save();
      }
      if (row.info) g.dialog.open(row.info);
      if (row.truhe) this._truhe();
    }, `${g.money} ${MONEY_NAME}`);
  }

  // ---------------- Bauen mit Vorschau ----------------

  /** Ziel der Vorschau: wo käme der Bauplan hin, was würde abgerissen? */
  _ziel() {
    const p = this.g.world.p;
    if (this.platz.heben || this.platz.farbe) {                         // Verschieben (hochheben) oder Umfärben: das Ding vor dir
      const [x, y] = this.g.world.vorne();
      if (this.platz.farbe && istHaus(x, y)) return { o: 'haus', felder: [2, 3, 4, 5].flatMap((hx) => [[hx, 2], [hx, 3], [hx, 4]]), fehler: null };
      const o = objektAuf(this.dorf, x, y);
      const kannNicht = this.platz.farbe && o && !farbWahl(this.dorf, o).length;
      return { o, felder: o ? flaeche(o.art, o.x, o.y) : [[x, y]], fehler: !o ? (this.platz.farbe ? 'Hier gibt es nichts umzufärben.' : 'Hier steht nichts zum Verschieben.') : kannNicht ? 'Das hat nur eine Farbe.' : null };
    }
    if (this.platz.tragen) {                                            // Verschieben: wo käme es hin?
      const o = this.platz.tragen;
      const { x, y } = bauOrt(o.art, p.x, p.y, p.dir);
      const figuren = this.g.world.visibleNpcs().filter((n) => n.stall !== o.id);
      return { x, y, felder: flaeche(o.art, x, y), fehler: bauFehler(this.dorf, o.art, x, y, { spieler: p, figuren, ohne: o }) };
    }
    if (this.platz.abriss) {
      const [x, y] = this.g.world.vorne();
      const o = objektAuf(this.dorf, x, y);
      return { o, felder: o ? flaeche(o.art, o.x, o.y) : [[x, y]], fehler: o ? null : 'Hier steht nichts zum Abreißen.' };
    }
    const { x, y } = bauOrt(this.platz.art, p.x, p.y, p.dir);
    const fehler = bauFehler(this.dorf, this.platz.art, x, y, { spieler: p, figuren: this.g.world.visibleNpcs() }) ?? this._fehlt(BAUPLAENE[this.platz.art]);
    return { x, y, felder: flaeche(this.platz.art, x, y), fehler };
  }

  /** Während des Bauens: Laufen geht weiter, A baut, B hört auf. */
  updatePlatz(dt, input) {
    if (this.platz?.innen) { this.haus.updatePlatz(dt, input); return; }   // Einrichten im Haus
    const g = this.g;
    if (input.consume('b') || input.consume('start')) { this.platz = null; return; }
    if (input.consume('a')) {
      const z = this._ziel();
      if (z.fehler) { this.meldung(z.fehler); g.ton?.('aua'); }
      else if (this.platz.heben) {
        this.platz = { tragen: z.o };
        g.ton?.('gras');
        this.meldung(`${BAUPLAENE[z.o.art].name} hochgehoben`);
      } else if (this.platz.tragen) {
        const o = this.platz.tragen;
        verschiebe(this.dorf, o, z.x, z.y);
        g.ton?.('fund');
        this.meldung(`${BAUPLAENE[o.art].name} verschoben`);
        this.karteNeu({ frisch: o });
        this.platz = { heben: true };
        g.save();
      } else if (this.platz.farbe) {
        this._farbMenue(z.o);
      } else if (this.platz.abriss) {                                   // erst nachfragen: Abreißen lässt sich nicht rückgängig machen
        const b = BAUPLAENE[z.o.art];
        if (b.fest) { this.meldung(`Der ${b.name} bleibt. Verschieben geht aber!`); return; }
        const leute = Object.entries(ARBEITER).filter(([w, a]) => a.ort === z.o.art && this.dorf.arbeiter[w]).map(([, a]) => a.name);
        this._menue(`${b.name} abreißen?`, [{
          label: 'Ja, abreißen', right: `+${Math.floor((b.preis ?? 0) / 2)} ${M}`,
          hinweis: leute.length ? `${leute.join(', ')} verlässt dann das Dorf!` : 'Du bekommst die Hälfte des Preises zurück.',
        }], () => {
          const geld = reisseAb(this.dorf, z.o);
          g.money += geld;
          this.meldung(geld ? `Abgerissen (+${geld} ${M})` : 'Abgerissen');
          this.karteNeu();
          g.save();
        });
      } else {
        const b = BAUPLAENE[this.platz.art];
        g.money -= b.preis;
        for (const [id, n] of Object.entries(b.kosten ?? {})) g.items[id] -= n;
        baue(this.dorf, this.platz.art, z.x, z.y);
        g.ton?.('fund');
        this.meldung(`${b.name} gebaut!`);
        this.karteNeu();
        if (b.haus || this._fehlt(b)) this.platz = null;                // Gebäude: fertig. Kleines: weiterbauen, solange das Geld reicht
        g.save();
        if (b === BAUPLAENE.tierkorb && !this.dorf.haustier) { this.platz = null; this._haustierWaehlen(); }
      }
    }
    g.world.update(dt, input);
  }

  /** Zusammen sitzen: warmes Abendlicht über dem Dorf (auch auf dem Foto). */
  abendrotMalen(ctx, W, H) {
    if (!(this.abendrot > 0) || !this.g.world.map.dorf) return;
    const v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, `rgba(255,120,80,${0.32 * this.abendrot})`);
    v.addColorStop(0.6, `rgba(255,170,110,${0.16 * this.abendrot})`);
    v.addColorStop(1, `rgba(200,80,140,${0.28 * this.abendrot})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  /** Was A vor dir machen würde (kurzer Text für den Hinweis) oder null. */
  _hinweisA() {
    const w = this.g.world;
    const [x, y] = w.vorne();
    const npc = w.npcAt(x, y);
    if (npc?.aktion) return npc.stall || npc.tier ? 'Streicheln' : 'Reden';
    if (npc?.text) return 'Reden';
    const e = w.map.interact?.[`${x},${y}`];
    if (!e) return null;
    const d = w.map.besuch ? this.besuchDorf?.dorf : this.dorf;
    switch (e.dorf) {
      case 'gebaeude': { const o = d?.objekte.find((q) => q.id === e.id); return o ? BAUPLAENE[o.art]?.name ?? 'Ansehen' : 'Ansehen'; }
      case 'feld': return 'Acker';
      case 'haus': return 'Haus betreten';
      case 'rohstoff': case 'erz': return 'Abbauen';
      case 'auftraege': return 'Auftragstafel';
      case 'markt': return 'Marktkiste';
      case 'haendler': return 'Handeln';
      case 'post': return 'Briefkasten';
      case 'projekt': return 'Gemeinsames Projekt';
      case 'runenstein': return 'Runenstein';
      case 'tierkorb': return 'Tierkorb';
      case 'angeln': return 'Angeln';
      case 'sitz': return 'Hinsetzen';
      case 'land': return 'Land kaufen';
      case 'bauen': return 'Bautafel';
      default: return e.portal ? 'Reisen' : 'Ansehen';
    }
  }

  render(ctx, W, H, T) {
    const w = this.g.world;
    const ton = SAISONS[this.saison()]?.ton;                           // Jahreszeit: ganz leichte Färbung über dem Dorf
    if (ton && w.map.dorf) { ctx.fillStyle = ton; ctx.fillRect(0, 0, W, H); }
    this.abendrotMalen(ctx, W, H);
    if (this.platz?.innen) this.haus.renderPlatz(ctx, W, H, T);
    else if (this.platz && w.kamera && w.map.id === 'heimatdorf') {
      const { camX, camY, T: t } = w.kamera;
      const z = this._ziel();
      const puls = 0.35 + 0.15 * Math.sin(performance.now() / 160);
      ctx.fillStyle = z.fehler ? `rgba(230,60,60,${puls})` : this.platz.abriss ? `rgba(240,160,40,${puls})` : this.platz.farbe ? `rgba(200,110,240,${puls})` : this.platz.heben || this.platz.tragen ? `rgba(80,170,250,${puls})` : `rgba(80,230,110,${puls})`;
      if (this.platz.tragen) {                                          // was man gerade trägt: alter Platz leicht markiert
        ctx.fillStyle = 'rgba(80,170,250,0.18)';
        for (const [x, y] of flaeche(this.platz.tragen.art, this.platz.tragen.x, this.platz.tragen.y)) ctx.fillRect(x * t - camX, y * t - camY, t, t);
        ctx.fillStyle = z.fehler ? `rgba(230,60,60,${puls})` : `rgba(80,170,250,${puls})`;
      }
      for (const [x, y] of z.felder) ctx.fillRect(x * t - camX, y * t - camY, t, t);
      ctx.strokeStyle = z.fehler ? '#ffb0b0' : '#ffffff';
      ctx.lineWidth = 2;
      const xs = z.felder.map((f) => f[0]), ys = z.felder.map((f) => f[1]);
      ctx.strokeRect(Math.min(...xs) * t - camX + 1, Math.min(...ys) * t - camY + 1, (Math.max(...xs) - Math.min(...xs) + 1) * t - 2, (Math.max(...ys) - Math.min(...ys) + 1) * t - 2);
      const pl = this.platz;
      const text = pl.abriss ? 'Abreißen · A: weg · B: fertig'
        : pl.heben ? 'Verschieben · A: hochheben · B: fertig'
          : pl.tragen ? `${BAUPLAENE[pl.tragen.art].name} tragen · A: hinstellen · B: abbrechen`
            : pl.farbe ? 'Umfärben · A: Farben · B: fertig'
              : `${BAUPLAENE[pl.art].name} (${BAUPLAENE[pl.art].preis} ${M}) · A: bauen · B: fertig`;
      pill(ctx, T * 0.3, H - T * 1.1, text, { size: Math.round(T * 0.4), bg: '#2a3a2c', maxW: W - T * 0.6 });
    }
    const hinweis = !this.platz && w.map.dorf && !this.g.dialog.active && !this.g.auswahl.active && !w.p.halt && !w.p.moving ? this._hinweisA() : null;
    if (hinweis) {                                                      // "A: …" unten links, wenn man vor etwas steht
      ctx.globalAlpha = 0.9;
      pill(ctx, T * 0.3, H - T * 1.1, `A: ${hinweis}`, { size: Math.round(T * 0.4), bg: '#2a3a2c', maxW: W * 0.6 });
      ctx.globalAlpha = 1;
    }
    let y = T * 1.25;                                                   // Meldungen oben in der Mitte
    for (const m of this.meldungen) {
      const a = Math.min(1, (2.6 - m.t) / 0.4);
      ctx.globalAlpha = a;
      ctx.font = `bold ${Math.round(T * 0.42)}px "Trebuchet MS", Arial, sans-serif`;
      const breite = ctx.measureText(m.text).width;
      pill(ctx, (W - breite) / 2 - T * 0.3, y - m.t * T * 0.15, m.text, { size: Math.round(T * 0.42), bg: '#1e2e22', fg: '#e8d8a0', maxW: W - T * 0.6 });
      ctx.globalAlpha = 1;
      y += T * 0.75;
    }
  }
}

/** Ist dieser Arbeiter schon eingestellt und hat er sein Gebäude? (für Tests und Anzeigen) */
export function arbeitetSchon(dorf, wer) {
  return !!dorf.arbeiter?.[wer] && !!arbeitsplatz(dorf, wer);
}
