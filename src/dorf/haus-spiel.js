// Haus von innen im laufenden Spiel: reingehen, Möbelkiste (kaufen, aufstellen, verschieben, wegräumen, Tapete, Boden),
// Möbel benutzen (Bett, Herd, Klavier, Fernseher, Sammelregal ...) und die Vorschau beim Einrichten.
// Die Regeln stehen in src/dorf/haus.js, die Daten in data/dorf/moebel.js.

import { MOEBEL, MOEBEL_GRUPPEN, TAPETEN, BOEDEN, HERD_REZEPTE, SENDUNGEN, MELODIEN } from '../../data/dorf/moebel.js';
import { DORF_ITEMS } from '../../data/dorf/bauplaene.js';
import { MONEY_NAME } from '../../data/items/items.js';
import {
  innenAnlegen, moebelAuf, moebelFlaeche, moebelOrt, moebelFehler, stelle, verschiebeMoebel, wegraeumen, insLager, ausLager,
  hatMuster, musterWaehlen, schatzErlaubt, regalLegen, regalNehmen, HAUS_ANKUNFT,
} from './haus.js';
import { kannHerstellen, stelleHer } from './dorf.js';
import { beep } from '../core/audio.js';
import { pill } from '../ui/theme.js';

const M = 'M';
const name = (id) => DORF_ITEMS[id]?.name ?? id;
const NEUE_ART_ANSEHEN = 2;                     // jede neue Möbelart macht das Dorf ein bisschen schöner

export class HausSpiel {
  constructor(spiel) {
    this.s = spiel;                             // DorfSpiel
    this.g = spiel.g;
  }

  get innen() { return innenAnlegen(this.s.dorf); }

  /** Durch die Haustür: ins eigene Haus oder ins Haus des Freundes. */
  betreten(besuch = false) {
    const g = this.g;
    if (besuch && !this.s.besuchDorf) return;
    if (!besuch) innenAnlegen(this.s.dorf);
    this.s.karteNeu();
    beep(520, 0.06); beep(700, 0.08, 0.07);
    g.warp({ map: besuch ? 'freundeshaus' : 'hausinnen', ...HAUS_ANKUNFT });
  }

  /** A vor einem Möbel oder der Kiste. */
  interact(entry) {
    const g = this.g;
    const besuch = !!entry.besuch;
    const wer = this.s.besuchDorf?.profil?.name ?? 'deinem Freund';
    if (entry.was === 'kiste') {
      if (besuch) g.dialog.open(`In dieser Kiste liegt der Möbelkatalog von ${wer}.`);
      else this.kiste();
      return;
    }
    const innen = besuch ? this.s.besuchDorf?.dorf?.innen : this.innen;
    const o = innen?.moebel.find((m) => m.id === entry.id);
    if (!o) return;
    const m = MOEBEL[o.art];
    if (m.sitz) { this._sitzen(o); return; }
    switch (o.art) {
      case 'bett': case 'doppelbett':
        if (besuch) g.dialog.open('Ein gemütliches Bett. Hier schläft man bestimmt gut.');
        else this._bett();
        return;
      case 'kleiderschrank':
        if (besuch) g.dialog.open(`Der Kleiderschrank von ${wer}. Reinschauen gehört sich nicht!`);
        else g.profilAendern();
        return;
      case 'herd':
        if (besuch) g.dialog.open('Hier riecht es nach Suppe.');
        else this._herd();
        return;
      case 'sammelregal': case 'vitrine':
        if (besuch) this._regalAnsehen(innen, o, wer);
        else this._regal(o);
        return;
      case 'fernseher': g.dialog.open(SENDUNGEN[Math.floor(Math.random() * SENDUNGEN.length)]); return;
      case 'klavier': this._klavier(o); return;
      case 'aquarium': {
        const n = Object.keys((besuch ? this.s.besuchDorf?.dorf : this.s.dorf)?.fische ?? {}).length;
        g.dialog.open(n ? `Im Aquarium schwimmen Fische aus dem Sammelbuch (${n} Arten gefangen).` : 'Das Aquarium ist noch leer. Fang Fische, dann schwimmen sie hier!');
        return;
      }
      case 'wanduhr': {
        const d = new Date();
        g.dialog.open(`Tick, tack ... Es ist ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} Uhr.`);
        return;
      }
      case 'buecherregal': g.dialog.open('Bücher über Fische, Kochen und alte Abenteuer.'); return;
      case 'kamin': g.dialog.open('Das Feuer knistert. Schön warm!'); return;
      case 'fenster': g.dialog.open({ morgen: 'Draußen geht die Sonne auf.', tag: 'Draußen scheint die Sonne.', abend: 'Draußen wird es schon dunkel.', nacht: 'Draußen funkeln die Sterne.' }[g.world.env?.phase] ?? 'Ein schöner Ausblick.'); return;
      default: g.dialog.open(m.text ?? `${m.name}.`);
    }
  }

  // ---------------- Möbel benutzen ----------------

  _sitzen(o) {
    const w = this.g.world;
    const [x, y] = w.vorne();
    w.p.sitz = { x, y, dir: 'down', auf: o.id };
    this.s.zusammenZeit = 0;
    this.s.meldung('Du setzt dich hin. Zum Aufstehen: Richtung oder A.');
  }

  _bett() {
    const g = this.g;
    this.s._menue('Bett', [{ label: 'Ausruhen', was: 'ruhe' }], () => {
      g.abenteuer?.heilen();
      g.jingle?.();
      g.dialog.open('Du ruhst dich aus. Deine Herzen sind wieder voll!');
      g.save();
    }, `${g.flags.profil?.name ?? ''} · ${g.money} ${MONEY_NAME}`);
  }

  _herd() {
    const g = this.g;
    const rows = Object.entries(HERD_REZEPTE).map(([id, r]) => {
      const fehlt = Object.entries(r.aus).filter(([i, n]) => (g.items[i] ?? 0) < n).map(([i, n]) => `${n - (g.items[i] ?? 0)} ${name(i)}`).join(', ');
      return { label: r.name, rezept: id, disabled: !kannHerstellen(g.items, id), grund: `Dir fehlt: ${fehlt}`, hinweis: `Braucht: ${Object.entries(r.aus).map(([i, n]) => `${n} ${name(i)}`).join(', ')}` };
    });
    this.s._menue('Herd', rows, (row) => {
      stelleHer(g.items, row.rezept);
      g.ton?.('fund');
      this.s.meldung(`+1 ${name(HERD_REZEPTE[row.rezept].macht)}`);
      g.save();
      this._herd();
    }, 'Gekochtes verkaufst du in der Marktkiste oder verschenkst es.');
  }

  _klavier(o) {
    const lied = MELODIEN[Math.floor(Math.random() * MELODIEN.length)];
    let t = 0;
    for (const [f, d] of lied) { beep(f, d * 0.9, t, 0.09); t += d; }
    for (let i = 0; i < 4; i++) this.s.leben.teile.push({ art: 'text', text: '♪', x: o.x + 0.6 + i * 0.3, y: o.y + 0.2, vx: 0.2 + Math.random() * 0.3, vy: -0.8, t: -i * 0.35, dauer: 1.4 });
  }

  _regalAnsehen(innen, o, wer) {
    const drin = (innen.regal?.[o.id] ?? []).filter(Boolean);
    this.g.dialog.open(drin.length ? `Im ${MOEBEL[o.art].name} von ${wer}: ${drin.map(name).join(', ')}.` : `Das ${MOEBEL[o.art].name} von ${wer} ist noch leer.`);
  }

  /** Sammelregal und Vitrine: Schätze hineinstellen oder zurücknehmen. */
  _regal(o) {
    const g = this.g;
    const innen = this.innen;
    const m = MOEBEL[o.art];
    const reihe = innen.regal[o.id] ?? [];
    const rows = Array.from({ length: m.regal }, (_, i) => ({ label: m.regal > 1 ? `Platz ${i + 1}` : 'Schatz', right: reihe[i] ? name(reihe[i]) : 'leer', platz: i }));
    this.s._menue(m.name, rows, (row) => {
      const liegt = reihe[row.platz];
      const schaetze = Object.keys(g.items).filter((id) => schatzErlaubt(id) && g.items[id] > 0).sort((a, b) => DORF_ITEMS[b].wert - DORF_ITEMS[a].wert);
      const wahl = [
        ...(liegt ? [{ label: `${name(liegt)} zurücknehmen`, nehmen: true }] : []),
        ...schaetze.map((id) => ({ label: name(id), right: `×${g.items[id]}`, id, hinweis: DORF_ITEMS[id].desc })),
      ];
      if (!wahl.length) { g.dialog.open('Du hast gerade keine Schätze dabei. Fische, Kristalle, Trüffel, Kuchen ... alles aus dem Dorf passt hinein.'); return; }
      this.s._menue(liegt ? `Platz: ${name(liegt)}` : 'Was soll hinein?', wahl, (w) => {
        if (w.nehmen) { regalNehmen(innen, g.items, o, row.platz); this.s.meldung(`${name(liegt)} wieder im Beutel`); }
        else { regalLegen(innen, g.items, o, row.platz, w.id); g.ton?.('fund'); this.s.meldung(`${name(w.id)} steht jetzt im ${m.name}`); }
        this.s.karteNeu();
        g.save();
        this._regal(o);
      }, 'Der Schatz kommt aus dem Beutel ins Regal. Zurücknehmen geht jederzeit.');
    }, 'Zeig deine schönsten Fänge und Schätze!');
  }

  // ---------------- Möbelkiste ----------------

  kiste() {
    const g = this.g;
    const innen = this.innen;
    const imLager = Object.values(innen.lager).reduce((a, n) => a + n, 0);
    this.s._menue('Möbelkiste', [
      { label: 'Möbel kaufen', was: 'kaufen', hinweis: 'Gekaufte Möbel kommen ins Lager. Aufstellen kostet nichts.' },
      { label: 'Aufstellen', right: imLager ? `${imLager} im Lager` : 'Lager leer', was: 'lager', disabled: !imLager, grund: 'Im Lager ist nichts. Kauf zuerst Möbel.' },
      { label: 'Verschieben', was: 'heben', hinweis: 'Stell dich vor ein Möbel, A hebt es hoch.' },
      { label: 'Wegräumen', was: 'weg', hinweis: 'Das Möbel kommt zurück ins Lager. Du verlierst nichts.' },
      { label: 'Tapete', right: TAPETEN[innen.tapete]?.name, was: 'tapete' },
      { label: 'Boden', right: BOEDEN[innen.boden]?.name, was: 'boden' },
      { label: 'Sammelbuch', was: 'buch', hinweis: 'Alle Fische, die du schon geangelt hast.' },
      { label: 'Figur und Dorf ändern', was: 'profil' },
    ], (row) => {
      if (row.was === 'kaufen') this._kaufen();
      if (row.was === 'lager') this._lager();
      if (row.was === 'heben') this.s.platz = { innen: true, heben: true };
      if (row.was === 'weg') this.s.platz = { innen: true, weg: true };
      if (row.was === 'tapete' || row.was === 'boden') this._muster(row.was);
      if (row.was === 'buch') this.s._sammelbuch();
      if (row.was === 'profil') g.profilAendern();
    }, `${g.money} ${MONEY_NAME} · Richte dein Haus ein!`);
  }

  _kaufen() {
    const g = this.g;
    const innen = this.innen;
    const kaufbar = (gr) => Object.entries(MOEBEL).filter(([, m]) => m.gruppe === gr && !m.fund);   // Fundstücke gibt es nur unterwegs
    this.s._menue('Möbel kaufen', MOEBEL_GRUPPEN.map((gr) => ({ label: gr, gruppe: gr, right: `${kaufbar(gr).length}` })), (gr) => {
      const rows = kaufbar(gr.gruppe).map(([art, m]) => {
        const hast = (innen.lager[art] ?? 0) + innen.moebel.filter((o) => o.art === art).length;
        const fehlt = Object.entries(m.kosten ?? {}).filter(([id, n]) => (g.items[id] ?? 0) < n).map(([id, n]) => `${n - (g.items[id] ?? 0)} ${DORF_ITEMS[id]?.name ?? id}`);
        return {
          label: hast ? `${m.name} (${hast})` : m.name, right: `${m.preis} ${M}`, art, disabled: g.money < m.preis || fehlt.length > 0, grund: fehlt.length ? `Dir fehlt: ${fehlt.join(', ')}` : 'Nicht genug Münzen.',
          hinweis: [m.text, m.kosten ? `Braucht auch: ${Object.entries(m.kosten).map(([id, n]) => `${n} ${DORF_ITEMS[id]?.name ?? id}`).join(', ')}.` : '', `${m.b}×${m.h} Felder`, m.wand ? 'Hängt an der Wand.' : '', m.begehbar ? 'Man kann drüberlaufen.' : ''].filter(Boolean).join(' '),
        };
      });
      this.s._menue(gr.gruppe, rows, (row) => {
        const m = MOEBEL[row.art];
        const neu = !(innen.gekauft ?? []).includes(row.art);
        g.money -= m.preis;
        for (const [id, n] of Object.entries(m.kosten ?? {})) g.items[id] -= n;
        insLager(innen, row.art);
        if (neu) { (innen.gekauft ??= []).push(row.art); this.s.dorf.ruhm = (this.s.dorf.ruhm ?? 0) + NEUE_ART_ANSEHEN; }
        g.ton?.('fund');
        this.s.meldung(neu ? `${m.name} gekauft! +${NEUE_ART_ANSEHEN} Ansehen` : `${m.name} gekauft!`);
        this.s.platz = { innen: true, art: row.art };                   // gleich aufstellen
        g.save();
      }, `${g.money} ${MONEY_NAME}`, () => this._kaufen());
    }, `${g.money} ${MONEY_NAME}`);
  }

  _lager() {
    const innen = this.innen;
    const rows = Object.entries(innen.lager).filter(([, n]) => n > 0).map(([art, n]) => ({ label: MOEBEL[art]?.name ?? art, right: `×${n}`, art, hinweis: MOEBEL[art]?.text }));
    this.s._menue('Lager', rows, (row) => { this.s.platz = { innen: true, art: row.art }; }, 'Wähle, was du aufstellen willst.');
  }

  _muster(was) {
    const g = this.g;
    const innen = this.innen;
    const liste = was === 'tapete' ? TAPETEN : BOEDEN;
    const rows = Object.entries(liste).map(([id, t]) => {
      const hat = hatMuster(innen, was, id);
      return { label: t.name, right: innen[was] === id ? '✓' : hat ? 'gehört dir' : `${t.preis} ${M}`, id, disabled: !hat && g.money < t.preis, grund: 'Nicht genug Münzen.' };
    });
    this.s._menue(was === 'tapete' ? 'Tapete' : 'Boden', rows, (row) => {
      const preis = musterWaehlen(innen, was, row.id, g.money);
      if (preis === null) return;
      g.money -= preis;
      g.ton?.('fund');
      this.s.meldung(preis ? `${liste[row.id].name} gekauft (−${preis} ${M})` : `${liste[row.id].name}`);
      this.s.karteNeu();
      g.save();
      this._muster(was);
    }, 'Einmal gekauft, kannst du jederzeit zurückwechseln.');
  }

  // ---------------- Einrichten mit Vorschau ----------------

  ziel() {
    const p = this.g.world.p;
    const innen = this.innen;
    const pl = this.s.platz;
    if (pl.heben || pl.weg) {
      const [x, y] = this.g.world.vorne();
      const o = moebelAuf(innen, x, y);
      return { o, felder: o ? moebelFlaeche(o.art, o.x, o.y) : [[x, y]], fehler: o ? null : 'Hier steht kein Möbel.' };
    }
    const art = pl.tragen ? pl.tragen.art : pl.art;
    const { x, y } = moebelOrt(art, p.x, p.y, p.dir);
    return { x, y, felder: moebelFlaeche(art, x, y), fehler: moebelFehler(innen, art, x, y, { spieler: p, ohne: pl.tragen ?? null }) };
  }

  updatePlatz(dt, input) {
    const g = this.g;
    const s = this.s;
    const innen = this.innen;
    if (input.consume('b') || input.consume('start')) { s.platz = null; return; }
    if (input.consume('a')) {
      const z = this.ziel();
      const pl = s.platz;
      if (z.fehler) { s.meldung(z.fehler); g.ton?.('aua'); }
      else if (pl.heben) { s.platz = { innen: true, tragen: z.o }; g.ton?.('gras'); s.meldung(`${MOEBEL[z.o.art].name} hochgehoben`); }
      else if (pl.tragen) {
        verschiebeMoebel(innen, pl.tragen, z.x, z.y);
        g.ton?.('fund');
        s.meldung(`${MOEBEL[pl.tragen.art].name} verschoben`);
        s.platz = { innen: true, heben: true };
        s.karteNeu();
        g.save();
      } else if (pl.weg) {
        for (const id of wegraeumen(innen, z.o)) g.items[id] = (g.items[id] ?? 0) + 1;   // Schätze aus dem Regal zurück in den Beutel
        g.ton?.('gras');
        s.meldung(`${MOEBEL[z.o.art].name} ist im Lager`);
        s.karteNeu();
        g.save();
      } else if (ausLager(innen, pl.art)) {
        stelle(innen, pl.art, z.x, z.y);
        g.ton?.('fund');
        s.meldung(`${MOEBEL[pl.art].name} aufgestellt`);
        if (!(innen.lager[pl.art] > 0)) s.platz = null;                 // noch eins im Lager: gleich das nächste
        s.karteNeu();
        g.save();
      } else s.platz = null;
    }
    g.world.update(dt, input);
  }

  renderPlatz(ctx, W, H, T) {
    const w = this.g.world;
    if (!w.kamera || !w.map.hausInnen || w.map.besuch) return;
    const { camX, camY, T: t } = w.kamera;
    const z = this.ziel();
    const pl = this.s.platz;
    const puls = 0.35 + 0.15 * Math.sin(performance.now() / 160);
    if (pl.tragen) {
      ctx.fillStyle = 'rgba(80,170,250,0.18)';
      for (const [x, y] of moebelFlaeche(pl.tragen.art, pl.tragen.x, pl.tragen.y)) ctx.fillRect(x * t - camX, y * t - camY, t, t);
    }
    ctx.fillStyle = z.fehler ? `rgba(230,60,60,${puls})` : pl.weg ? `rgba(240,160,40,${puls})` : pl.heben || pl.tragen ? `rgba(80,170,250,${puls})` : `rgba(80,230,110,${puls})`;
    for (const [x, y] of z.felder) ctx.fillRect(x * t - camX, y * t - camY, t, t);
    ctx.strokeStyle = z.fehler ? '#ffb0b0' : '#ffffff';
    ctx.lineWidth = 2;
    const xs = z.felder.map((f) => f[0]), ys = z.felder.map((f) => f[1]);
    ctx.strokeRect(Math.min(...xs) * t - camX + 1, Math.min(...ys) * t - camY + 1, (Math.max(...xs) - Math.min(...xs) + 1) * t - 2, (Math.max(...ys) - Math.min(...ys) + 1) * t - 2);
    const text = pl.weg ? 'Wegräumen · A: ins Lager · B: fertig'
      : pl.heben ? 'Verschieben · A: hochheben · B: fertig'
        : pl.tragen ? `${MOEBEL[pl.tragen.art].name} tragen · A: hinstellen · B: abbrechen`
          : `${MOEBEL[pl.art].name} (${this.innen.lager[pl.art] ?? 0} im Lager) · A: aufstellen · B: fertig`;
    pill(ctx, T * 0.3, H - T * 1.1, text, { size: Math.round(T * 0.38), bg: '#2a3a2c', maxW: W - T * 0.6 });
  }
}
