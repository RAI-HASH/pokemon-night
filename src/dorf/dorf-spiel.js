// Heimatdorf im laufenden Spiel: Menüs (Bautafel, Marktkiste, Haus, Gebäude, Portal), Bauen mit Vorschau,
// kleine Meldungen ("+2 Weizen") und die Arbeit der eingestellten Leute. Die Regeln stehen in dorf.js.

import { MAPS } from '../../data/maps/index.js';
import { BAUPLAENE, EINMALIG, SAATEN, DORF_ITEMS, REZEPTE, ARBEITER, TIERE, DORF_START, BAU_GRUPPEN, DORFSTUFEN } from '../../data/dorf/bauplaene.js';
import { LAND, ROHSTOFFE } from '../../data/dorf/land.js';
import { auftraegeAuffrischen, fehltFuer, liefere } from './auftraege.js';
import {
  neuesDorf, dorfKarte, bauOrt, bauFehler, baue, reisseAb, flaeche, objektAuf, stufe, restMinuten, pflanze, ernte,
  stallBereit, stallAbholen, bauErzAb, erzDa, kannHerstellen, stelleHer, naechstesSchwert, arbeiterTick, arbeitsplatz, DORF_ANKUNFT,
  anbauNachruesten, truheAnzahl, truheLeeren, verschiebe, istHaus, farbWahl, faerbe,
  bauAb, ansehen, dorfStufe, stufePruefen, landFehler, kaufeLand, tafelFreiraeumen, wachsTempo, stallTakt,
} from './dorf.js';
import { DorfLeben } from './dorfleben.js';
import { pill } from '../ui/theme.js';
import { MONEY_NAME } from '../../data/items/items.js';

const M = 'M';                                   // kurz für Münzen in Listen
const name = (id) => DORF_ITEMS[id]?.name ?? id;
const kostenText = (k = {}) => Object.entries(k).map(([id, n]) => `${n} ${name(id)}`).join(', ');

export class DorfSpiel {
  constructor(game) {
    this.g = game;
    this.platz = null;          // Bauen: { art } oder { abriss: true }
    this.meldungen = [];        // [{ text, t }]
    this.takt = 0;
    this.besuchDorf = null;     // Dorf des Freundes, das gerade besucht wird: { dorf, profil }
    this.leben = new DorfLeben(this);   // Bauer, Zwerg, Tiere, Rauch und Funken (dorfleben.js)
  }

  get dorf() { return this.g.flags.dorf; }

  /** Dorf anlegen (falls noch keins da ist) und die Karte bauen. */
  vorbereiten() {
    this.g.flags.dorf ??= neuesDorf();
    anbauNachruesten(this.g.flags.dorf);          // alte Spielstände: Farmtruhe und Amboss bekommen ihren Platz
    const weg = tafelFreiraeumen(this.g.flags.dorf);   // alte Spielstände: Platz für die neue Auftragstafel
    if (weg) {
      this.g.money += weg.geld;
      this.hinweis = weg.geld ? `Für die neue Auftragstafel musste ${BAUPLAENE[weg.o.art].name} weichen (+${weg.geld} Münzen).` : `${BAUPLAENE[weg.o.art].name} wurde ein Stück verschoben, dort steht jetzt die Auftragstafel.`;
    }
    this.g.flags.dorf.stufe ??= dorfStufe(this.g.flags.dorf);   // bestehende Dörfer starten gleich auf ihrer Stufe
    auftraegeAuffrischen(this.g.flags.dorf, dorfStufe(this.g.flags.dorf));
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
    if (this.besuchDorf) MAPS.freundesdorf = dorfKarte(this.besuchDorf.dorf, this.besuchDorf.profil, { id: 'freundesdorf', besuch: true, now });
    const w = this.g.world;
    if (w && MAPS[w.map.id]?.dorf) {
      const p = { ...w.p };
      const alt = new Map(w.npcs.filter((n) => n.key).map((n) => [n.key, n]));
      w._loadMap(MAPS[w.map.id]);
      Object.assign(w.p, p);
      for (const n of w.npcs) {                                       // Tiere und Leute bleiben, wo sie gerade waren
        const a = alt.get(n.key);
        if (frisch && (n.stall === frisch.id || ARBEITER[n.rolle]?.ort === frisch.art)) continue;   // verschoben: Tiere und Leute kommen mit
        if (a) for (const k of ['x', 'y', 'dir', 'fromX', 'fromY', 'moving', 'wp', 'drin', 'barren']) n[k] = a[k];
      }
    }
    this._felderIndex();
  }

  /** Eine Welt: das Dorf des Freundes kam neu über die Online-Verbindung (er ist gerade selbst darin). */
  fernDorf(dorf) {
    if (!this.besuchDorf || !dorf?.objekte) return;
    const form = (d) => JSON.stringify([d.objekte.map((o) => [o.id, o.art, o.x, o.y, o.anbau, o.stil, o.dach, o.wand]), Object.keys(d.arbeiter ?? {}).sort(), d.erz, d.haus, d.land]);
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
    return o ? { saat: o.saat, stufe: stufe(o) } : null;
  }

  meldung(text) {
    this.meldungen.push({ text, t: 0 });
    if (this.meldungen.length > 3) this.meldungen.shift();
  }

  /** Läuft jedes Bild: Leben im Dorf; jede Sekunde: Arbeiter arbeiten, nachgewachsenes Erz erscheint. */
  update(dt) {
    this.leben.update(dt);
    for (const m of this.meldungen) m.t += dt;
    this.meldungen = this.meldungen.filter((m) => m.t < 2.6);
    this.takt += dt;
    if (this.takt < 1) return;
    this.takt = 0;
    const neu = arbeiterTick(this.dorf, this.g.items);
    if (neu.length && this.g.world.map.id === 'heimatdorf') this.meldung(neu.map((e) => `+${e.menge} ${name(e.item)}`).join('  '));
    const w = this.g.world;
    const leer = new Set(Object.values(ROHSTOFFE).map((r) => r.leer));
    if (w.map.dorf) {                                                  // Erz, Holz, Muscheln, Kristalle nachgewachsen?
      const d = w.map.besuch ? this.besuchDorf?.dorf : this.dorf;
      const wieder = Object.keys(d?.erz ?? {}).some((k) => { const [x, y] = k.split(',').map(Number); return leer.has(w.map.rows[y]?.[x]) && erzDa(d, x, y); });
      if (wieder) this.karteNeu();
    }
    if (auftraegeAuffrischen(this.dorf, dorfStufe(this.dorf)) && w.map.id === 'heimatdorf') this.meldung('Neuer Auftrag an der Tafel!');
    if (w.map.id === 'heimatdorf' && !this.g.dialog.active && !this.g.auswahl.active) {
      const st = stufePruefen(this.dorf);
      if (st) this._aufstieg(st);
      if (this.hinweis) { this.g.dialog.open(this.hinweis); this.hinweis = null; }
    }
  }

  // ---------------- A vor etwas im Dorf ----------------

  interact(entry) {
    const g = this.g;
    if (entry.portal) return this._portal();
    if (entry.besuch) return this._besuch(entry);
    switch (entry.dorf) {
      case 'haus': return this._haus();
      case 'markt': return this._markt();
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
      case 'feld': return this._feld(this.dorf.objekte.find((o) => o.id === entry.id));
      case 'farmtruhe': return this._truhe();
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

  _menue(title, rows, onWahl, footer) {
    this.g.auswahl.open({ title, rows: [...rows, { label: 'Zurück', zurueck: true }], footer, onWahl: (row) => { if (!row.zurueck) onWahl(row); } });
  }

  _portal() {
    const g = this.g;
    const hier = g.world.map.id;
    const freund = g.online?.freund?.();
    const rows = [];
    if (hier !== 'startdorf') rows.push({ label: 'Spielwelt (Startdorf)', ziel: { map: 'startdorf', x: 20, y: 18, dir: 'down' } });
    if (hier !== 'heimatdorf') rows.push({ label: `Mein Dorf: ${MAPS.heimatdorf.name}`, ziel: { map: 'heimatdorf', ...DORF_ANKUNFT } });
    if (freund) rows.push({ label: `Dorf von ${freund.name}`, freund: true, disabled: hier === 'freundesdorf', grund: 'Hier bist du schon.' });
    else rows.push({ label: 'Dorf deines Freundes', disabled: true, grund: 'Verbinde dich erst: Pause-Menü, „Zusammen spielen“.' });
    this._menue('Portal: Wohin?', rows, (row) => {
      g.ton?.('wirbel');
      if (row.freund) { g.online.besucheFreund(); return; }
      g.warp(row.ziel);
    }, 'Das Portal verbindet die Welten.');
  }

  /** Im Dorf des Freundes: ansehen, aber nichts verändern. */
  _besuch(entry) {
    const g = this.g;
    const d = this.besuchDorf?.dorf;
    const wer = this.besuchDorf?.profil?.name ?? 'deinem Freund';
    if (entry.dorf === 'feld' && d) {
      const o = d.objekte.find((f) => f.id === entry.id);
      const s = stufe(o);
      g.dialog.open(s < 0 ? `Ein leerer Acker von ${wer}.` : s === 3 ? `Hier ist ${name(SAATEN[o.saat].wird)} reif. ${wer} kann ernten!` : `Hier wächst ${name(SAATEN[o.saat].wird)} (noch ${restMinuten(o)} Min.).`);
      return;
    }
    if (entry.dorf === 'haus') { g.dialog.open(`Das Haus von ${wer}. Die Tür ist zu.`); return; }
    if (entry.dorf === 'bauen') { g.online?.gaestebuch?.(); return; }
    if (entry.dorf === 'auftraege' && d) {
      const offen = (d.auftraege?.liste ?? []).filter((a) => !a.leer);
      g.dialog.open(offen.length ? [`Die Auftragstafel von ${wer}.`, ...offen.map((a) => `${a.wer}: ${this._wunschText(a.will)}`)] : `Bei ${wer} hängt gerade kein Auftrag.`);
      return;
    }
    if (entry.dorf === 'land') { g.dialog.open(`${LAND[entry.zone].name}: Dieses Land kann ${wer} kaufen.`); return; }
    g.dialog.open(`Das gehört ${wer}.`);
  }

  _haus() {
    const g = this.g;
    this._menue('Dein Zuhause', [
      { label: 'Ausruhen', was: 'ruhe' },
      { label: 'Figur und Dorf ändern', was: 'profil' },
    ], (row) => {
      if (row.was === 'ruhe') {
        g.abenteuer?.heilen();
        g.jingle?.();
        g.dialog.open('Du ruhst dich aus. Deine Herzen sind wieder voll!');
        g.save();
      }
      if (row.was === 'profil') g.profilAendern();
    }, `${g.flags.profil?.name ?? ''} · ${g.money} ${MONEY_NAME}`);
  }

  _markt() {
    this._menue('Marktkiste', [
      { label: 'Ernte verkaufen', was: 'verkaufen' },
      { label: 'Saat kaufen', was: 'kaufen' },
    ], (row) => (row.was === 'verkaufen' ? this._verkaufen() : this._saatKaufen()), `${this.g.money} ${MONEY_NAME}`);
  }

  _waren() {
    return Object.entries(DORF_ITEMS).filter(([id, it]) => it.wert && (this.g.items[id] ?? 0) > 0).map(([id, it]) => ({ id, n: this.g.items[id], wert: it.wert }));
  }

  _verkaufen() {
    const g = this.g;
    const waren = this._waren();
    if (!waren.length) { g.dialog.open(['Du hast nichts zum Verkaufen.', 'Ernte Felder, sammle Eier oder bau Erz ab!']); return; }
    const summe = waren.reduce((s, w) => s + w.n * w.wert, 0);
    const rows = [{ label: 'Alles verkaufen', right: `${summe} ${M}`, alles: true }, ...waren.map((w) => ({ label: `${name(w.id)} ×${w.n}`, right: `${w.n * w.wert} ${M}`, ware: w }))];
    this._menue('Verkaufen', rows, (row) => {
      const liste = row.alles ? waren : [row.ware];
      let geld = 0;
      for (const w of liste) { geld += w.n * w.wert; g.items[w.id] = 0; }
      g.money += geld;
      g.ton?.('fund');
      this.meldung(`+${geld} ${MONEY_NAME}`);
      if (!row.alles && this._waren().length) this._verkaufen();
    }, `${g.money} ${MONEY_NAME}`);
  }

  _saatKaufen() {
    const g = this.g;
    const stufe = dorfStufe(this.dorf);
    const rows = Object.keys(SAATEN).map((id) => {
      const preis = DORF_ITEMS[id].price * 5;
      const zuFrueh = (SAATEN[id].stufe ?? 1) > stufe;
      return { label: `${name(id)} ×5`, right: zuFrueh ? `Stufe ${SAATEN[id].stufe}` : `${preis} ${M}`, id, preis, disabled: g.money < preis || zuFrueh, grund: zuFrueh ? `Ab Stufe ${SAATEN[id].stufe} (${DORFSTUFEN[SAATEN[id].stufe - 1].name}).` : 'Nicht genug Münzen.', hinweis: DORF_ITEMS[id].desc };
    });
    this._menue('Saat kaufen', rows, (row) => {
      g.money -= row.preis;
      g.items[row.id] = (g.items[row.id] ?? 0) + 5;
      g.ton?.('fund');
      this.meldung(`+5 ${name(row.id)}`);
      this._saatKaufen();
    }, `${g.money} ${MONEY_NAME} · ${DORF_ITEMS.saat_weizen.desc}`);
  }

  _wunschText(will) {
    return Object.entries(will).map(([id, n]) => `${n} ${name(id)}`).join(', ');
  }

  /** Auftragstafel: liefern, was die Leute sich wünschen. */
  _auftraege() {
    const g = this.g;
    const d = this.dorf;
    auftraegeAuffrischen(d, dorfStufe(d));
    const rows = d.auftraege.liste.map((a, i) => {
      if (a.leer) return { label: 'Noch kein neuer Auftrag', right: `${Math.max(1, Math.ceil((a.ab - Date.now()) / 60000))} Min`, disabled: true, grund: 'Hier hängt bald ein neuer Auftrag.' };
      const fehlt = fehltFuer(a, g.items, d.truhe);
      return {
        label: `${fehlt.length ? '' : '✓ '}${a.wer}${a.plan ? ' ★' : ''}`, right: `${a.muenzen} ${M}`, i,
        disabled: fehlt.length > 0, grund: `Dir fehlt: ${fehlt.map((f) => `${f.n} ${name(f.id)}`).join(', ')}`,
        hinweis: `Wünscht sich: ${this._wunschText(a.will)}. Lohn: +${a.ruhm} Ansehen${a.plan ? ` und Bauplan ${BAUPLAENE[a.plan].name}!` : ''}`,
      };
    });
    this._menue('Auftragstafel', rows, (row) => {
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
    g.dialog.open([`Euer Dorf ist gewachsen! Es ist jetzt: ${st.name} (Stufe ${st.stufe}).`, `Neu: ${st.neu}`]);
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
          grund: keinPlan ? 'Diesen Bauplan bekommst du als Belohnung an der Auftragstafel.' : zuFrueh ? `Ab Stufe ${b.stufe} (${DORFSTUFEN[b.stufe - 1].name}).` : schon ? `Du hast schon eine ${b.name}.` : `Dir fehlt: ${fehlt}`,
          hinweis: [b.text, b.kosten ? `Braucht auch: ${kostenText(b.kosten)}` : ''].filter(Boolean).join(' ') || undefined,
        };
      });
      this._menue(row.gruppe, rows, (r) => { this.platz = { art: r.art }; }, `${g.money} ${MONEY_NAME}`);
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
    }
    if (o.art === 'scheune' && truheAnzahl(this.dorf)) rows.push({ label: 'Farmtruhe ausräumen', truhe: true, right: `${truheAnzahl(this.dorf)}` });
    for (const [wer, a] of Object.entries(ARBEITER)) {
      if (a.ort !== o.art) continue;
      if (this.dorf.arbeiter[wer]) rows.push({ label: `${a.name} arbeitet`, info: a.text, hinweis: a.text });
      else rows.push({ label: `${a.name} einstellen`, right: `${a.preis} ${M}`, einstellen: wer, disabled: g.money < a.preis, grund: 'Nicht genug Münzen.', hinweis: a.text });
    }
    this._menue(b.name, rows, (row) => {
      if (row.rezept) {
        stelleHer(g.items, row.rezept);
        g.ton?.('fund');
        this.meldung(`+1 ${name(REZEPTE[row.rezept].macht)}`);
        this._gebaeude(o);
      }
      if (row.schwert) {
        g.money -= row.schwert.preis;
        for (const [id, n] of Object.entries(row.schwert.kosten)) g.items[id] -= n;
        this.dorf.schwert = row.schwert.stufe;
        g.jingle?.();
        g.dialog.open([`Klong! Klong! Dein ${row.schwert.name} ist fertig!`, `Ein Schlag macht jetzt ${row.schwert.schaden} Schaden statt 1.`]);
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
      } else if (this.platz.abriss) {
        const geld = reisseAb(this.dorf, z.o);
        g.money += geld;
        this.meldung(geld ? `Abgerissen (+${geld} ${M})` : 'Abgerissen');
        this.karteNeu();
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
      }
    }
    g.world.update(dt, input);
  }

  render(ctx, W, H, T) {
    const w = this.g.world;
    if (this.platz && w.kamera && w.map.id === 'heimatdorf') {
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
      pill(ctx, T * 0.3, H - T * 1.1, text, { size: Math.round(T * 0.38), bg: '#2b2f4a' });
    }
    let y = T * 1.25;                                                   // Meldungen oben in der Mitte
    for (const m of this.meldungen) {
      const a = Math.min(1, (2.6 - m.t) / 0.4);
      ctx.globalAlpha = a;
      ctx.font = `bold ${Math.round(T * 0.42)}px "Trebuchet MS", Arial, sans-serif`;
      const breite = ctx.measureText(m.text).width;
      pill(ctx, (W - breite) / 2 - T * 0.3, y - m.t * T * 0.15, m.text, { size: Math.round(T * 0.42), bg: '#2f7d32' });
      ctx.globalAlpha = 1;
      y += T * 0.75;
    }
  }
}

/** Ist dieser Arbeiter schon eingestellt und hat er sein Gebäude? (für Tests und Anzeigen) */
export function arbeitetSchon(dorf, wer) {
  return !!dorf.arbeiter?.[wer] && !!arbeitsplatz(dorf, wer);
}
