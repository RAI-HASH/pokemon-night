// Zusammen spielen (nur ihr zwei): Anmeldung, gemeinsame Welt mit Code, Spielstand online sichern,
// Dorf des anderen besuchen (auch wenn er nicht online ist), Gästebuch und den anderen live in der Welt sehen.
//
// Datenbank (Supabase, Regeln in der Datenbank): Tabellen spieler, welten, nachrichten; Funktionen welt_erstellen, welt_beitreten.
// Die Supabase-Bibliothek wird erst geladen, wenn man online etwas macht: ohne Internet läuft das Spiel ganz normal.

import { SUPABASE, HOCHLADEN_ALLE, POSITION_ALLE } from '../../data/online.js';
import { formular } from '../ui/formular.js';
import { drawPerson, drawSitzend, LOOKS } from '../world/draw.js';
import { zeichneHaustier } from '../dorf/tierbild.js';
import { geschenkAnnehmen, zusammenSitzen } from '../dorf/zusammen.js';
import { DORF_ITEMS } from '../../data/dorf/bauplaene.js';
import { MONEY_NAME, ITEMS } from '../../data/items/items.js';
import { waffeFinden } from '../abenteuer/waffenwahl.js';
import { nebenFinden } from '../abenteuer/nebenwaffen.js';
import { outfitKey, outfitAusKey } from '../../data/abenteuer/outfits.js';
import { lookAusProfil } from '../ui/profil.js';
import { DORF_ANKUNFT } from '../dorf/dorf.js';
import { MAPS } from '../../data/maps/index.js';
import { ortVon } from '../systems/weltkarte/weltkarte.js';
import { saveGame } from '../core/save.js';
import { pill } from '../ui/theme.js';

const FEHLER = [
  [/Invalid login credentials/i, 'E-Mail oder Passwort stimmt nicht.'],
  [/already registered|already been registered/i, 'Dieses Konto gibt es schon. Melde dich an.'],
  [/at least 6|Password should/i, 'Das Passwort braucht mindestens 6 Zeichen.'],
  [/valid email|invalid format|Unable to validate email/i, 'Das sieht nicht wie eine E-Mail-Adresse aus.'],
  [/rate limit|too many/i, 'Zu viele Versuche. Warte kurz und probier es nochmal.'],
  [/Failed to fetch|NetworkError|Load failed/i, 'Keine Verbindung zum Internet.'],
];

/** Fehlermeldung von Supabase in verständliches Deutsch. */
export function fehlerText(e) {
  const t = e?.message ?? String(e ?? '');
  return FEHLER.find(([re]) => re.test(t))?.[1] ?? t;
}

/** Ort für den Live-Abgleich: das eigene Dorf heißt für beide gleich (dorf:<Besitzer>). */
export function ortKey(mapId, ich, freund) {
  if (mapId === 'heimatdorf') return `dorf:${ich}`;
  if (mapId === 'freundesdorf') return `dorf:${freund}`;
  if (mapId === 'hausinnen') return `haus:${ich}`;                  // im Haus: genauso
  if (mapId === 'freundeshaus') return `haus:${freund}`;
  return mapId;
}

export class Online {
  constructor(game) {
    this.g = game;
    this.sb = null;           // Supabase-Verbindung
    this.ich = null;          // eigene Benutzer-Id
    this.meinPlatz = null;    // eigene Zeile in "spieler"
    this.welt = null;         // { id, code }
    this.partner = null;      // Zeile des anderen Spielers (Name, Profil, Dorf)
    this.kanal = null;
    this.andere = null;       // Live-Position des anderen: { m, x, y, d, w, t, sx, sy }
    this.partnerOnline = false;
    this.seitHoch = 0;
    this.seitPos = 0;
    this.letztePos = '';
    this.seitDorfNpc = 0;     // eigenes Dorf: wie oft die Figuren an den Besuch gesendet werden
    this.seitDorf = 0;
    this.letztesDorf = '';
    this.letzteNpc = '';
  }

  get angemeldet() { return !!this.ich; }

  async _bib() {
    if (this.sb) return this.sb;
    const { createClient } = await import(SUPABASE.bibliothek);
    this.sb = createClient(SUPABASE.url, SUPABASE.key, { auth: { storageKey: 'pokemon-night:anmeldung', persistSession: true, autoRefreshToken: true } });
    return this.sb;
  }

  /** Beim Spielstart: war man schon angemeldet, gleich verbinden (still, ohne Meldung bei Fehlern). */
  async start() {
    if (!localStorage.getItem('pokemon-night:anmeldung')) return;
    try {
      const sb = await this._bib();
      const { data } = await sb.auth.getSession();
      if (data.session) await this._verbinden(data.session.user.id);
    } catch { /* offline: später nochmal */ }
  }

  async _verbinden(uid) {
    this.ich = uid;
    const sb = this.sb;
    const { data: zeile } = await sb.from('spieler').select('*').eq('user_id', uid).maybeSingle();
    this.meinPlatz = zeile;
    if (!zeile) await this.hochladen();
    await this._weltLaden();
  }

  async _weltLaden() {
    const sb = this.sb;
    const { data: mich } = await sb.from('spieler').select('welt_id').eq('user_id', this.ich).maybeSingle();
    if (!mich?.welt_id) { this.welt = null; return; }
    const { data: w } = await sb.from('welten').select('id, code').eq('id', mich.welt_id).maybeSingle();
    this.welt = w;
    await this._partnerLaden();
    this._kanalAuf();
    await this._nachrichtenPruefen();
  }

  async _partnerLaden() {
    const { data } = await this.sb.from('spieler').select('user_id, name, profil, dorf, aktualisiert').eq('welt_id', this.welt.id).neq('user_id', this.ich);
    this.partner = data?.[0] ?? null;
    if (this.partner?.profil) LOOKS.freund = lookAusProfil(this.partner.profil);
  }

  /** Für das Portal: { name } des anderen, sobald er in der Welt ist. */
  freund() {
    return this.partner ? { name: this.partner.profil?.name || this.partner.name || 'Mitspieler' } : null;
  }

  // ---------------- Spielstand ----------------

  /** Lädt Spielstand, Dorf und Profil hoch (still im Hintergrund). */
  async hochladen() {
    if (!this.ich) return false;
    this.seitHoch = 0;
    const st = this.g.spielstand();
    const { error } = await this.sb.from('spieler').upsert({
      user_id: this.ich,
      name: this.g.flags.profil?.name ?? '',
      profil: this.g.flags.profil ?? null,
      dorf: this.g.flags.dorf ?? null,
      spielstand: { ...st, savedAt: Date.now() },
      aktualisiert: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    return !error;
  }

  async _onlineStand() {
    const { data } = await this.sb.from('spieler').select('spielstand, aktualisiert').eq('user_id', this.ich).maybeSingle();
    return data?.spielstand ?? null;
  }

  // ---------------- Menü (Pause → Zusammen spielen) ----------------

  async menue() {
    const g = this.g;
    if (!this.ich) return this._anmeldeFenster();
    if (!this.welt) {
      g.auswahl.open({
        title: 'Zusammen spielen',
        rows: [{ label: 'Neue Welt erstellen', was: 'neu', hinweis: 'Du bekommst einen Code für deinen Mitspieler.' },
          { label: 'Code eingeben', was: 'code', hinweis: 'Dein Mitspieler hat schon eine Welt erstellt.' },
          { label: 'Online-Spielstand laden', was: 'laden', hinweis: 'Holt deinen gesicherten Spielstand auf dieses Gerät.' },
          { label: 'Abmelden', was: 'ab' }, { label: 'Zurück', was: 'zurueck' }],
        footer: 'Eine Welt ist nur für euch zwei.',
        onWahl: (r) => this._wahl(r.was),
      });
      return;
    }
    const name = this.freund()?.name;
    g.auswahl.open({
      title: 'Zusammen spielen',
      rows: [
        { label: `Welt-Code: ${this.welt.code}`, was: 'info', hinweis: name ? 'Ihr seid beide in dieser Welt.' : 'Schick diesen Code deinem Mitspieler.' },
        { label: name ? `${name}: ${this.partnerOnline ? 'spielt gerade' : 'nicht da'}` : 'Noch kein Mitspieler', was: 'info', hinweis: name ? 'Über das Portal kannst du sein Dorf besuchen.' : 'Sobald er den Code eingibt, seid ihr verbunden.' },
        { label: 'Jetzt online sichern', was: 'sichern', hinweis: 'Passiert sonst alle 20 Sekunden von selbst.' },
        { label: 'Online-Spielstand laden', was: 'laden', hinweis: 'Holt deinen gesicherten Spielstand auf dieses Gerät.' },
        { label: 'Abmelden', was: 'ab' }, { label: 'Zurück', was: 'zurueck' },
      ],
      onWahl: (r) => this._wahl(r.was),
    });
  }

  async _wahl(was) {
    const g = this.g;
    try {
      if (was === 'neu') {
        const { data, error } = await this.sb.rpc('welt_erstellen');
        if (error) throw error;
        await this._weltLaden();
        g.dialog.open([`Deine Welt ist bereit! Der Code ist: ${data}`, 'Gib diesen Code deinem Mitspieler. Er gibt ihn unter „Zusammen spielen“ → „Code eingeben“ ein.']);
      }
      if (was === 'code') {
        const r = await formular({
          titel: 'Code eingeben', text: 'Den Code bekommst du von deinem Mitspieler (6 Zeichen).',
          felder: [{ name: 'code', label: 'Welt-Code', max: 8 }],
          knoepfe: [{ text: 'Beitreten', wert: 'ja', haupt: true }],
          pruefen: async (_, w) => { const { error } = await this.sb.rpc('welt_beitreten', { beitritts_code: w.code }); return error ? fehlerText(error) : null; },
        });
        if (!r) return;
        await this._weltLaden();
        g.dialog.open(this.partner ? `Verbunden! Du spielst jetzt mit ${this.freund().name}.` : 'Verbunden!');
      }
      if (was === 'sichern') g.dialog.open((await this.hochladen()) ? 'Online gesichert!' : 'Sichern hat nicht geklappt. Bist du im Internet?');
      if (was === 'laden') await this._ladenFragen();
      if (was === 'ab') {
        await this.hochladen();
        await this.sb.auth.signOut();
        this._kanalZu();
        Object.assign(this, { ich: null, welt: null, partner: null, andere: null, meinPlatz: null });
        g.dialog.open('Abgemeldet. Dein Spiel bleibt auf diesem Gerät gespeichert.');
      }
    } catch (e) {
      g.dialog.open(fehlerText(e));
    }
  }

  async _ladenFragen() {
    const g = this.g;
    const st = await this._onlineStand();
    if (!st) { g.dialog.open('Online ist noch kein Spielstand gesichert.'); return; }
    const wann = st.savedAt ? new Date(st.savedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : 'unbekannt';
    g.auswahl.open({
      title: 'Online-Spielstand laden?',
      rows: [{ label: 'Ja, laden', ja: true, hinweis: 'Der Stand auf diesem Gerät wird ersetzt.' }, { label: 'Nein' }],
      footer: `Gesichert: ${wann}`,
      onWahl: (r) => {
        if (!r.ja) return;
        g.nichtSpeichern = true;                                       // nicht den alten Stand beim Neuladen drüberspeichern
        saveGame(st);
        location.reload();
      },
    });
  }

  async _anmeldeFenster() {
    const g = this.g;
    try { await this._bib(); } catch { g.dialog.open('Keine Verbindung zum Internet.'); return; }
    const r = await formular({
      titel: 'Zusammen spielen',
      text: 'Melde dich an, damit ihr zu zweit in einer Welt spielt. Nur ihr zwei seht eure Dörfer und Spielstände.',
      felder: [{ name: 'email', label: 'E-Mail', type: 'email', auto: 'email' }, { name: 'pw', label: 'Passwort (mindestens 6 Zeichen)', type: 'password', auto: 'current-password' }],
      knoepfe: [{ text: 'Anmelden', wert: 'an', haupt: true }, { text: 'Neues Konto erstellen', wert: 'neu' }],
      pruefen: async (knopf, w) => {
        if (!w.email || !w.pw) return 'Bitte E-Mail und Passwort eingeben.';
        const sb = this.sb;
        if (knopf === 'neu') {
          const { error } = await sb.auth.signUp({ email: w.email, password: w.pw });
          if (error) return fehlerText(error);
        }
        const { data, error } = await sb.auth.signInWithPassword({ email: w.email, password: w.pw });
        if (error) return fehlerText(error);
        await this._verbinden(data.user.id);
        return null;
      },
    });
    if (!r) return;
    const online = await this._onlineStand().catch(() => null);
    if (online && (online.playtime ?? 0) > (this.g.playtime ?? 0) + 60) {   // online ist mehr gespielt: anbieten
      g.dialog.open('Angemeldet! Online liegt ein Spielstand, an dem du länger gespielt hast.', () => this._ladenFragen());
      return;
    }
    await this.hochladen();
    g.dialog.open(this.welt ? `Angemeldet! Du bist in deiner Welt${this.partner ? ` mit ${this.freund().name}` : ''}.` : 'Angemeldet! Jetzt erstellst du eine Welt oder gibst den Code deines Mitspielers ein.', () => this.menue());
  }

  // ---------------- Dorf besuchen und Gästebuch ----------------

  async besucheFreund() {
    const g = this.g;
    try {
      await this._partnerLaden();
      if (!this.partner?.dorf) { g.dialog.open('Dein Mitspieler hat noch kein Dorf gesichert.'); return; }
      g.dorf.besuchDorf = { dorf: this.partner.dorf, profil: this.partner.profil };
      g.dorf.karteNeu();
      g.warp({ map: 'freundesdorf', ...(MAPS.freundesdorf?.spawn ?? DORF_ANKUNFT) });
    } catch (e) {
      g.dialog.open(fehlerText(e));
    }
  }

  async gaestebuch() {
    const g = this.g;
    if (!this.partner) return;
    const name = this.freund().name;
    const r = await formular({
      titel: `Gästebuch von ${name}`, text: `Schreib ${name} eine Nachricht. Sie kommt an, sobald ${name} das Spiel öffnet.`,
      felder: [{ name: 'text', label: 'Deine Nachricht', type: 'textarea', max: 200 }],
      knoepfe: [{ text: 'Senden', wert: 'ja', haupt: true }],
      pruefen: async (_, w) => {
        if (!w.text) return 'Schreib erst etwas.';
        const { error } = await this.sb.from('nachrichten').insert({ welt_id: this.welt.id, von: this.ich, an: this.partner.user_id, text: w.text });
        return error ? fehlerText(error) : null;
      },
    });
    if (!r) return;
    this.kanal?.send({ type: 'broadcast', event: 'post', payload: {} });
    g.dialog.open('Deine Nachricht ist im Gästebuch!');
  }

  /** Hilfe im Dorf des anderen (gegossen, gestreichelt): reist als Nachricht und wird bei ihm angewendet. */
  async hilfe(h) {
    if (!this.partner || !this.welt) return false;
    const { error } = await this.sb.from('nachrichten').insert({ welt_id: this.welt.id, von: this.ich, an: this.partner.user_id, text: 'Hilfe', daten: { hilfe: [h] } });
    if (!error) this.kanal?.send({ type: 'broadcast', event: 'post', payload: {} });
    return !error;
  }

  /** Geschenk schicken ({ item: menge } oder { muenzen: n }): erst abziehen, bei einem Fehler zurückgeben. */
  async geschenk(geschenk) {
    const g = this.g;
    if (!this.partner || !this.welt) return false;
    const [id, n] = Object.entries(geschenk)[0];
    const hat = id === 'muenzen' ? g.money : (g.items[id] ?? 0);
    if (!(n > 0) || n > hat) return false;
    const ab = (m) => { if (id === 'muenzen') g.money -= m; else g.items[id] -= m; };
    ab(n);
    try {
      const { error } = await this.sb.from('nachrichten').insert({ welt_id: this.welt.id, von: this.ich, an: this.partner.user_id, text: 'Geschenk', daten: { geschenk } });
      if (error) throw error;
    } catch {
      ab(-n);
      return false;
    }
    g.save();
    this.hochladen().catch(() => {});
    this.kanal?.send({ type: 'broadcast', event: 'post', payload: {} });
    return true;
  }

  /** Briefkasten: "Post holen". */
  async postHolen() {
    try {
      if (!(await this._nachrichtenPruefen())) this.g.dialog.open('Keine neue Post.');
    } catch (e) { this.g.dialog.open(fehlerText(e)); }
  }

  /**
   * Neue Post: Briefe zeigen, Geschenke in den Beutel, Hilfe im eigenen Dorf anwenden.
   * Erst als gelesen markieren (nur Zeilen, die noch ungelesen waren): so kommt nichts doppelt an, auch nicht auf zwei Geräten.
   */
  async _nachrichtenPruefen() {
    const { data: offen } = await this.sb.from('nachrichten').select('id').eq('an', this.ich).eq('gelesen', false);
    if (!offen?.length) return false;
    const { data } = await this.sb.from('nachrichten').update({ gelesen: true }).in('id', offen.map((n) => n.id)).eq('gelesen', false).select('id, text, daten, erstellt_am');
    if (!data?.length) return false;
    data.sort((a, b) => String(a.erstellt_am).localeCompare(String(b.erstellt_am)));
    const g = this.g;
    const von = this.freund()?.name ?? 'Dein Mitspieler';
    const zeilen = [];
    const briefe = data.filter((n) => !n.daten);
    if (briefe.length) zeilen.push(`Post im Gästebuch von ${von}!`, ...briefe.map((n) => `„${n.text}“`));
    const geschenke = [];
    let muenzen = 0;
    for (const n of data) {
      if (!n.daten?.geschenk) continue;
      const vorher = g.money;
      geschenke.push(...geschenkAnnehmen(g, n.daten.geschenk));
      muenzen += g.money - vorher;
    }
    if (geschenke.length || muenzen) zeilen.push(`Ein Geschenk von ${von}: ${[...geschenke.map((e) => `${e.n} ${DORF_ITEMS[e.id]?.name ?? e.id}`), ...(muenzen ? [`${muenzen} ${MONEY_NAME}`] : [])].join(', ')}!`);
    const hilfe = data.flatMap((n) => n.daten?.hilfe ?? []);
    if (hilfe.length) {
      const r = g.dorf.hilfeBekommen(hilfe);
      const teile = [r.gegossen ? `${r.gegossen} ${r.gegossen === 1 ? 'Acker' : 'Äcker'} gegossen` : '', r.gestreichelt ? `${r.gestreichelt} ${r.gestreichelt === 1 ? 'Stall' : 'Ställe'} gestreichelt (Extra beim Abholen)` : ''].filter(Boolean);
      if (teile.length) zeilen.push(`${von} hat dir im Dorf geholfen: ${teile.join(' und ')}.`);
    }
    g.save();
    if (!zeilen.length) return true;
    const zeigen = () => {
      if (g.dialog.active || g.auswahl.active || g.profilOffen) { setTimeout(zeigen, 1500); return; }
      g.jingle?.();
      g.dialog.open(zeilen);
    };
    zeigen();
    return true;
  }

  /** Gemeinsames Projekt: meine Beiträge sofort an den anderen (und bald auch online gesichert). */
  projektSenden() {
    this.kanal?.send({ type: 'broadcast', event: 'projekt', payload: { projekt: this.g.flags.dorf?.projekt ?? {} } });
    this.seitHoch = Math.max(this.seitHoch, HOCHLADEN_ALLE - 2);
  }

  /** Meine geteilte Beute an den anderen (Abenteuer zu zweit, 50/50). */
  beuteSenden(b) {
    if (!this.kanal || !this.partnerOnline) return false;
    this.kanal.send({ type: 'broadcast', event: 'beute', payload: { muenzen: b.muenzen ?? 0, items: b.items ?? {}, waffe: b.waffe ?? null, neben: b.neben ?? null } });
    return true;
  }

  /** Gegner besiegt: der andere am selben Ort soll ihn auch verschwinden sehen. */
  gegnerWeg(id) {
    if (!this.zusammenHier()) return;
    this.kanal.send({ type: 'broadcast', event: 'gegnerweg', payload: { id, m: ortKey(this.g.world.map.id, this.ich, this.partner?.user_id) } });
  }

  /**
   * Zu zweit am selben Ort: wer lenkt die Gegner? Der mit der kleineren Nummer ist der „Lenker“ (host),
   * der andere sieht dieselben Gegner an denselben Plätzen (gast). Allein: null (jeder für sich).
   */
  gegnerRolle() {
    if (!this.kanal || !this.zusammenHier()) return null;
    return String(this.ich) < String(this.partner?.user_id ?? '') ? 'host' : 'gast';
  }

  /** Wo ist der andere gerade? Für die Karte: { id (Ort auf der Weltkarte), name, text }. */
  partnerOrt() {
    const a = this.andere;
    if (!a || !this.partnerOnline || performance.now() - a.t > 8000) return null;
    const name = this.freund()?.name ?? 'Mitspieler';
    const m = String(a.m ?? '');
    if (m.startsWith('dorf:') || m.startsWith('haus:')) return { id: 'startdorf', name, text: m.endsWith(String(this.ich)) ? 'in deinem Heimatdorf' : 'im eigenen Heimatdorf' };
    if (m.startsWith('dg_')) return { id: 'startdorf', name, text: `im Dungeon (${MAPS[m]?.name ?? 'Vorraum'})` };
    return { id: ortVon(m) ?? 'startdorf', name, text: MAPS[m]?.name ?? m };
  }

  /** Dem liegenden Mitspieler aufhelfen. */
  belebenSenden() {
    if (!this.kanal || !this.zusammenHier()) return;
    this.kanal.send({ type: 'broadcast', event: 'beleben', payload: { m: ortKey(this.g.world.map.id, this.ich, this.partner?.user_id) } });
  }

  /** Liegt der andere gerade am Boden (am selben Ort)? Dann seine Mitte, sonst null. */
  partnerLiegt() { return this.zusammenHier() && this.andere?.k ? this.partnerMitte() : null; }

  /** Körpermitte des anderen in Feldern (damit die Gegner auch auf ihn losgehen). */
  partnerMitte() {
    const a = this.andere;
    return this.zusammenHier() && a ? [a.x + 0.5, a.y + 0.6] : null;
  }

  /** Kampf-Ereignisse sofort schicken: Treffer, Lage der Gegner, Kugeln, Runenfelder. */
  kampfSenden(art, daten) {
    if (!this.kanal || !this.zusammenHier()) return;
    this.kanal.send({ type: 'broadcast', event: 'kampf', payload: { a: art, m: ortKey(this.g.world.map.id, this.ich, this.partner?.user_id), ...daten } });
  }

  /** Story-Szene gestartet: der andere am selben Ort erlebt sie mit (gemeinsame Geschichte). */
  szeneSenden(id) {
    if (!this.kanal || !this.zusammenHier()) return;
    this.kanal.send({ type: 'broadcast', event: 'szene', payload: { id, m: ortKey(this.g.world.map.id, this.ich, this.partner?.user_id) } });
  }

  /** Dungeon: Kammer leer gekämpft / eigene Schatztruhe geöffnet. */
  dgKlar(n) { if (this.kanal && this.partnerOnline) this.kanal.send({ type: 'broadcast', event: 'dg', payload: { a: 'klar', n } }); }
  dgTruhe(n) { if (this.kanal && this.partnerOnline) this.kanal.send({ type: 'broadcast', event: 'dg', payload: { a: 'truhe', n } }); }

  /** Kampf-Ereignis vom anderen (nur am selben Ort). */
  _kampf(p) {
    if (p.m !== ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) return;
    const ab = this.g.abenteuer;
    if (!ab) return;
    if (p.a === 'treffer' && Array.isArray(p.l)) for (let i = 0; i + 1 < Math.min(p.l.length, 400); i += 2) ab.trefferFern(this.g.world, p.l[i], p.l[i + 1]);   // gesammelte Treffer
    else if (p.a === 'treffer') ab.trefferFern(this.g.world, p.id, p.s);   // einzelner Treffer (ältere Fassung)
    else if (p.a === 'lage') ab.lageEmpfangen(this.g.world, p.l);
    else if (p.a === 'kugeln') ab.kugelnFern(p.l);
    else if (p.a === 'felder') ab.felderFern(p.l);
  }

  /** Beute vom anderen bekommen. */
  _beuteBekommen(b) {
    const g = this.g;
    g.money += Math.max(0, Math.round(b.muenzen ?? 0));
    for (const [id, n] of Object.entries(b.items ?? {})) if (n > 0 && n < 100) g.items[id] = (g.items[id] ?? 0) + n;
    const teile = [b.muenzen ? `+${b.muenzen} ${MONEY_NAME}` : null, ...Object.entries(b.items ?? {}).map(([id, n]) => `+${n} ${DORF_ITEMS[id]?.name ?? ITEMS[id]?.name ?? id}`)].filter(Boolean);
    if (b.waffe || b.neben) { const z = [...(b.waffe ? waffeFinden(g.flags, b.waffe, g.items) : []), ...(typeof b.neben === 'string' ? nebenFinden(g.flags, b.neben, g.items) : [])]; if (z.length) g.dialog.open([`${this.freund()?.name ?? 'Dein Mitspieler'} teilt mit dir:`, ...z]); }
    if (teile.length) g.dorf.meldung(`${this.freund()?.name ?? 'Mitspieler'} teilt: ${teile.join('  ')}`);
    g.save();
  }

  /** Ist der andere gerade am selben Ort wie ich (fürs Foto)? */
  zusammenHier() {
    const a = this.andere;
    return !!a && this.partnerOnline && performance.now() - a.t < 6000 && a.m === ortKey(this.g.world.map.id, this.ich, this.partner?.user_id);
  }

  /** Sitzen wir beide nebeneinander (am selben Ort, beide online)? */
  zusammenSitzen() {
    const a = this.andere;
    if (!a?.s || !this.partnerOnline || performance.now() - a.t > 6000) return false;
    const m = ortKey(this.g.world.map.id, this.ich, this.partner?.user_id);
    return zusammenSitzen({ m, sitz: this.g.world.p.sitz }, { m: a.m, sitz: { x: a.s[0], y: a.s[1] } });
  }

  // ---------------- Live: den anderen sehen ----------------

  async _kanalAuf() {
    if (this.kanal || !this.welt) return;
    const sb = this.sb;
    await sb.realtime.setAuth();
    const k = sb.channel(`welt:${this.welt.id}`, { config: { private: true, broadcast: { self: false }, presence: { key: this.ich } } });
    k.on('broadcast', { event: 'pos' }, ({ payload }) => {
      const a = this.andere;
      const gleich = a && a.m === payload.m;
      this.andere = { ...payload, t: performance.now(), sx: gleich ? a.sx : payload.x, sy: gleich ? a.sy : payload.y, hx: gleich ? a.hx : undefined, hy: gleich ? a.hy : undefined };
      if (payload.g) this.g.dungeon?.fernSeed?.(payload.g, String(this.ich) > String(this.partner?.user_id ?? ''));   // Gast übernimmt die Kammern des Lenkers
    });
    k.on('broadcast', { event: 'beute' }, ({ payload }) => this._beuteBekommen(payload));
    k.on('broadcast', { event: 'beleben' }, ({ payload }) => {           // der andere hat mir aufgeholfen
      if (payload.m === ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) { this.g.abenteuer?.beleben(); this.g.dorf?.meldung(`${this.freund()?.name ?? 'Dein Mitspieler'} hilft dir auf!`); }
    });
    k.on('broadcast', { event: 'gegnerweg' }, ({ payload }) => {        // der andere hat am selben Ort einen Gegner besiegt
      if (payload.m === ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) this.g.abenteuer?.entfernen(this.g.world, payload.id);
    });
    k.on('broadcast', { event: 'szene' }, ({ payload }) => {             // der andere erlebt gerade eine Story-Szene hier: mitschauen
      if (payload.m === ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) this.g.szeneVomFreund?.(payload.id);
    });
    k.on('broadcast', { event: 'kampf' }, ({ payload }) => this._kampf(payload));   // gleiche Gegner, gleiche Treffer (src/abenteuer/abenteuer.js)
    k.on('broadcast', { event: 'dg' }, ({ payload }) => {                 // Dungeon: Tor offen, Truhe des anderen offen
      if (payload.a === 'klar') this.g.dungeon?.fernKlar(payload.n);
      if (payload.a === 'truhe') this.g.dungeon?.fernTruhe(payload.n);
    });
    k.on('broadcast', { event: 'post' }, () => this._nachrichtenPruefen().catch(() => {}));
    k.on('broadcast', { event: 'projekt' }, ({ payload }) => { if (this.partner) this.partner.dorf = { ...(this.partner.dorf ?? {}), projekt: payload.projekt ?? {} }; });
    // Eine Welt: im Dorf des anderen sieht man genau dasselbe wie er (Figuren, Felder, Truhe, angetippte Tiere)
    k.on('broadcast', { event: 'dorfnpc' }, ({ payload }) => { if (this.g.world.map.id === 'freundesdorf') this.g.dorf.leben.fernFiguren(payload.n ?? []); });
    k.on('broadcast', { event: 'dorf' }, ({ payload }) => this.g.dorf.fernDorf(payload.dorf));
    k.on('broadcast', { event: 'dorffx' }, ({ payload }) => { if (payload.m === ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) this.g.dorf.leben.fernEreignis(payload); });
    k.on('presence', { event: 'sync' }, () => {
      const da = Object.keys(k.presenceState()).some((id) => id !== this.ich);
      if (da && !this.partnerOnline) { this._partnerLaden().then(() => this.g.dorf.meldung(`${this.freund()?.name ?? 'Dein Mitspieler'} ist jetzt da!`)); }
      if (!da) this.andere = null;
      this.partnerOnline = da;
    });
    k.subscribe((status) => { if (status === 'SUBSCRIBED') k.track({ name: this.g.flags.profil?.name ?? '' }); });
    this.kanal = k;
  }

  _kanalZu() {
    if (this.kanal) this.sb.removeChannel(this.kanal);
    this.kanal = null;
    this.partnerOnline = false;
  }

  /** Jedes Bild: Position senden (wenn sie sich geändert hat), regelmäßig hochladen. */
  update(dt) {
    if (!this.ich) return;
    this.seitHoch += dt;
    if (this.seitHoch >= HOCHLADEN_ALLE) this.hochladen().catch(() => {});
    if (!this.kanal || !this.partnerOnline) return;
    this.seitPos += dt;
    const p = this.g.world.p;
    const pos = { m: ortKey(this.g.world.map.id, this.ich, this.partner?.user_id), x: +p.fx.toFixed(2), y: +p.fy.toFixed(2), d: p.dir8?.includes(p.dir) ? p.dir8 : p.dir, w: !!p.moving };
    if (p.sitz) pos.s = [p.sitz.x, p.sitz.y, p.sitz.dir, p.sitz.auf ? 1 : 0];
    if (this.g.abenteuer?.ohnmacht) pos.k = 1;                          // liegt am Boden: der andere kann helfen
    if (this.g.world.map.dg) pos.g = this.g.flags.dgLauf?.seed ?? 0;   // Dungeon: welche Kammern (gewürfelt, src/abenteuer/dungeongen.js)
    const ok = outfitKey(this.g.flags);
    if (ok) pos.o = ok;                                                             // dein Outfit (Magier/Krieger)   // sitzt gerade (Bank, Lagerfeuer ...)
    const tier = this.g.world.map.dorf ? this.g.dorf.leben.haustierPos?.() : null;
    if (tier) pos.h = tier;                                                       // dein Haustier läuft mit
    const s = JSON.stringify(pos);
    if (this.seitPos >= (s === this.letztePos ? 2 : POSITION_ALLE)) {      // still stehen: nur alle 2 Sekunden
      this.seitPos = 0;
      this.letztePos = s;
      this.kanal.send({ type: 'broadcast', event: 'pos', payload: pos });
    }
    this._dorfSenden(dt);
  }

  /** Ist der andere gerade in meinem Dorf (und ich auch)? Dann bin ich der, nach dem sich alles richtet. */
  gastInMeinemDorf() {
    const a = this.andere;
    return !!a && this.partnerOnline && this.g.world.map.id === 'heimatdorf' && a.m === `dorf:${this.ich}` && performance.now() - a.t < 6000;
  }

  /** Mein Dorf an den Besuch: Figuren 5-mal pro Sekunde (wenn sich was bewegt), das Dorf selbst, wenn es sich geändert hat. */
  _dorfSenden(dt) {
    if (!this.gastInMeinemDorf()) { this.letztesDorf = ''; this.letzteNpc = ''; return; }
    this.seitDorfNpc += dt;
    this.seitDorf += dt;
    const n = this.g.world.npcs.filter((m) => m.key).map((m) => [m.key, m.x, m.y, m.dir[0], (m.arbeit ? 2 : 0) | (m.drin ? 4 : 0) | (m.barren ? 8 : 0)]);
    const s = JSON.stringify(n);
    if (this.seitDorfNpc >= (s === this.letzteNpc ? 2 : 0.2)) {
      this.seitDorfNpc = 0;
      this.letzteNpc = s;
      this.kanal.send({ type: 'broadcast', event: 'dorfnpc', payload: { n } });
    }
    if (this.seitDorf >= 1) {
      this.seitDorf = 0;
      const d = JSON.stringify(this.g.flags.dorf);
      if (d !== this.letztesDorf) {
        this.letztesDorf = d;
        this.kanal.send({ type: 'broadcast', event: 'dorf', payload: { dorf: this.g.flags.dorf } });
      }
    }
  }

  /** Etwas Sichtbares im Dorf (Tier angetippt, Ernte, Truhe auf) auch beim anderen zeigen, wenn er am selben Ort ist. */
  dorfEreignis(e) {
    if (!this.kanal || !this.partnerOnline || !this.andere) return;
    const m = ortKey(this.g.world.map.id, this.ich, this.partner?.user_id);
    if (this.andere.m !== m) return;
    this.kanal.send({ type: 'broadcast', event: 'dorffx', payload: { ...e, m } });
  }

  /** Für die Welt (world.zusatz): den anderen zeichnen, wenn er am selben Ort ist. */
  figuren(ctx, camX, camY, T) {
    const a = this.andere;
    if (!a || !this.partnerOnline || performance.now() - a.t > 6000) return [];
    if (a.m !== ortKey(this.g.world.map.id, this.ich, this.partner?.user_id)) return [];
    a.sx += (a.x - a.sx) * 0.25;                                       // weich hinterhergleiten
    a.sy += (a.y - a.sy) * 0.25;
    if (Math.hypot(a.x - a.sx, a.y - a.sy) > 4) { a.sx = a.x; a.sy = a.y; }
    const sitz = a.s;
    const x = Math.round((sitz ? sitz[0] : a.sx) * T - camX), y = Math.round((sitz ? sitz[1] - (sitz[3] ? 0.3 : 0) : a.sy) * T - camY);
    const name = this.freund()?.name ?? '';
    const look = LOOKS.freund ? 'freund' : 'player';
    const h = a.h;                                                     // sein Haustier
    if (h) {
      a.hx = (a.hx ?? h[0]) + (h[0] - (a.hx ?? h[0])) * 0.25;
      a.hy = (a.hy ?? h[1]) + (h[1] - (a.hy ?? h[1])) * 0.25;
    }
    const tier = h ? [{ y: a.hy + 0.02, draw: () => zeichneHaustier(ctx, Math.round(a.hx * T - camX), Math.round(a.hy * T - camY), T, h[3], h[4], h[2], Math.floor(performance.now() / 125), !!h[5], { sitzt: !!h[6], wedeln: true, zeit: performance.now() / 1000 }) }] : [];
    return [...tier, {
      y: sitz ? sitz[1] + 0.05 : a.sy,
      draw: () => {
        if (sitz) drawSitzend(ctx, x, y, T, sitz[2] ?? 'down', look);
        else drawPerson(ctx, x, y, T, a.d ?? 'down', look, Math.floor(performance.now() / 160), a.w, outfitAusKey(a.o));
        ctx.font = `bold ${Math.round(T * 0.4)}px "Trebuchet MS", Arial, sans-serif`;
        const b = ctx.measureText(name).width + T * 0.3;
        pill(ctx, x + T / 2 - b / 2, y - T * 0.5, name, { size: Math.round(T * 0.4), bg: '#c0407a' });
      },
    }];
  }
}
