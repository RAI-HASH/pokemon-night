// Zusammen spielen: Hilfsfunktionen und die Online-Klasse mit einer nachgebauten Supabase-Verbindung (ohne Internet).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Online, ortKey, fehlerText } from '../src/online/online.js';
import { SUPABASE } from '../data/online.js';

test('Online-Einstellungen: nur der öffentliche Schlüssel steht im Code', () => {
  assert.match(SUPABASE.url, /^https:\/\/[a-z0-9]+\.supabase\.co$/);
  assert.match(SUPABASE.key, /^sb_publishable_/);           // nie ein geheimer Schlüssel (sb_secret_ / service_role)
  assert.match(SUPABASE.bibliothek, /supabase-js@\d+\.\d+\.\d+$/);
});

test('Ort für den Live-Abgleich: beide Dörfer heißen für beide Spieler gleich', () => {
  assert.equal(ortKey('heimatdorf', 'ich', 'du'), 'dorf:ich');
  assert.equal(ortKey('freundesdorf', 'du', 'ich'), 'dorf:ich');   // der andere besucht mein Dorf: gleicher Ort
  assert.equal(ortKey('startdorf', 'ich', 'du'), 'startdorf');
});

test('Fehlermeldungen werden verständliches Deutsch', () => {
  assert.equal(fehlerText({ message: 'Invalid login credentials' }), 'E-Mail oder Passwort stimmt nicht.');
  assert.equal(fehlerText({ message: 'User already registered' }), 'Dieses Konto gibt es schon. Melde dich an.');
  assert.equal(fehlerText(new TypeError('Failed to fetch')), 'Keine Verbindung zum Internet.');
  assert.equal(fehlerText({ message: 'Diese Welt ist schon voll (nur zwei Spieler).' }), 'Diese Welt ist schon voll (nur zwei Spieler).');
});

/** Nachgebaute Supabase-Abfrage: merkt sich, was hochgeladen wurde, und liefert vorgegebene Zeilen. */
function fakeSb(zeilen) {
  const log = [];
  const abfrage = (tabelle) => {
    const q = { filter: {}, tabelle };
    const fertig = () => {
      let r = (zeilen[tabelle] ?? []).filter((z) => Object.entries(q.filter).every(([k, [op, v]]) => (op === 'eq' ? z[k] === v : z[k] !== v)));
      return r;
    };
    Object.assign(q, {
      select: () => q,
      eq: (k, v) => { q.filter[k] = ['eq', v]; return q; },
      neq: (k, v) => { q.filter[k] = ['neq', v]; return q; },
      order: () => q,
      in: () => Promise.resolve({ error: null }),
      maybeSingle: () => Promise.resolve({ data: fertig()[0] ?? null }),
      then: (ok) => ok({ data: fertig() }),
      upsert: (zeile) => { log.push(['upsert', tabelle, zeile]); return Promise.resolve({ error: null }); },
      insert: (zeile) => { log.push(['insert', tabelle, zeile]); return Promise.resolve({ error: null }); },
      update: (zeile) => { log.push(['update', tabelle, zeile]); return q; },
    });
    return q;
  };
  return { from: abfrage, log };
}

function fakeGame() {
  return {
    flags: { profil: { name: 'Mia', dorfname: 'Sonnental', figur: 'maedchen' }, dorf: { objekte: [] } },
    playtime: 100,
    spielstand() { return { playtime: 100, flags: this.flags }; },
    world: { map: { id: 'heimatdorf' }, p: { fx: 3, fy: 4, dir: 'down', moving: false } },
  };
}

test('Hochladen: Spielstand, Dorf und Profil landen in der eigenen Zeile', async () => {
  const o = new Online(fakeGame());
  o.sb = fakeSb({});
  o.ich = 'u1';
  assert.equal(await o.hochladen(), true);
  const [art, tabelle, zeile] = o.sb.log[0];
  assert.equal(art, 'upsert');
  assert.equal(tabelle, 'spieler');
  assert.equal(zeile.user_id, 'u1');
  assert.equal(zeile.name, 'Mia');
  assert.deepEqual(zeile.dorf, { objekte: [] });
  assert.equal(zeile.spielstand.playtime, 100);
  assert.ok(zeile.spielstand.savedAt > 0);
});

test('Nicht angemeldet: nichts wird hochgeladen, update tut nichts', async () => {
  const o = new Online(fakeGame());
  assert.equal(await o.hochladen(), false);
  o.update(100);                                             // darf nicht abstürzen
  assert.equal(o.freund(), null);
});

test('Mitspieler: Name kommt aus seinem Profil; gesehen wird er nur am selben Ort', async () => {
  const g = fakeGame();
  const o = new Online(g);
  o.sb = fakeSb({ spieler: [{ user_id: 'u1', welt_id: 'w1' }, { user_id: 'u2', welt_id: 'w1', name: 'Tom', profil: { name: 'Tom', figur: 'junge' } }] });
  o.ich = 'u1';
  o.welt = { id: 'w1', code: 'ABC123' };
  await o._partnerLaden();
  assert.equal(o.freund().name, 'Tom');

  o.partnerOnline = true;
  const t = globalThis.performance.now();
  o.andere = { m: 'dorf:u1', x: 5, y: 6, d: 'left', w: true, t, sx: 5, sy: 6 };   // Tom besucht mein Dorf
  const ctx = { measureText: () => ({ width: 10 }) };
  assert.equal(o.figuren(ctx, 0, 0, 16).length, 1);
  g.world.map.id = 'startdorf';                                // ich bin woanders: Tom nicht zeichnen
  assert.equal(o.figuren(ctx, 0, 0, 16).length, 0);
  g.world.map.id = 'heimatdorf';
  o.andere.t = t - 10000;                                      // lange nichts gehört: nicht zeichnen
  assert.equal(o.figuren(ctx, 0, 0, 16).length, 0);
});

test('Live-Position: wird gesendet, beim Stillstehen nur selten', () => {
  const o = new Online(fakeGame());
  o.sb = fakeSb({});
  o.ich = 'u1';
  o.seitHoch = -1e9;                                           // Hochladen in diesem Test nicht auslösen
  o.partnerOnline = true;
  const gesendet = [];
  o.kanal = { send: (m) => gesendet.push(m) };
  o.update(0.2);
  assert.equal(gesendet.length, 1);
  assert.deepEqual(gesendet[0].payload, { m: 'dorf:u1', x: 3, y: 4, d: 'down', w: false, o: 'krieger:0:011' });
  for (let i = 0; i < 10; i++) o.update(0.15);                 // 1,5 s still: nichts Neues
  assert.equal(gesendet.length, 1);
  o.g.world.p.fx = 3.5;                                        // bewegt: gleich wieder senden
  o.update(0.15);
  assert.equal(gesendet.length, 2);
});

test('Eine Welt: im eigenen Dorf werden Figuren und Dorf an den Besuch gesendet, sonst nicht', () => {
  const g = fakeGame();
  g.world.npcs = [{ key: 'bauer', x: 5, y: 6, dir: 'left', arbeit: true }, { key: 'o1:0', x: 2, y: 3, dir: 'down' }, { x: 1, y: 1, dir: 'up' }];
  const o = new Online(g);
  o.ich = 'u1';
  o.partner = { user_id: 'u2' };
  o.partnerOnline = true;
  o.seitHoch = -1e9;
  const gesendet = [];
  o.kanal = { send: (m) => gesendet.push(m) };
  o.andere = { m: 'startdorf', t: globalThis.performance.now(), x: 0, y: 0 };
  o._dorfSenden(1);
  assert.equal(gesendet.length, 0);                                    // Freundin ist woanders
  o.andere.m = 'dorf:u1';                                              // jetzt ist sie in meinem Dorf
  o._dorfSenden(1);
  const npc = gesendet.find((m) => m.event === 'dorfnpc');
  assert.deepEqual(npc.payload.n, [['bauer', 5, 6, 'l', 2], ['o1:0', 2, 3, 'd', 0]]);   // nur Figuren mit Schlüssel
  assert.ok(gesendet.some((m) => m.event === 'dorf' && m.payload.dorf === g.flags.dorf));
  const vorher = gesendet.length;
  o._dorfSenden(0.25);                                                 // nichts bewegt, Dorf gleich: nichts Neues
  assert.equal(gesendet.length, vorher);
  g.world.npcs[0].x = 6;
  o._dorfSenden(0.25);
  assert.equal(gesendet.length, vorher + 1);
  g.world.map.id = 'startdorf';                                        // ich gehe weg: Senden hört auf
  o._dorfSenden(5);
  assert.equal(gesendet.length, vorher + 1);
});

test('Eine Welt: Ereignisse (Tier angetippt) gehen nur an den anderen, wenn er am selben Ort ist', () => {
  const g = fakeGame();
  const o = new Online(g);
  o.ich = 'u1';
  o.partner = { user_id: 'u2' };
  o.partnerOnline = true;
  const gesendet = [];
  o.kanal = { send: (m) => gesendet.push(m) };
  o.andere = { m: 'startdorf' };
  o.dorfEreignis({ art: 'tier', key: 'o1:0', text: 'Gack!' });
  assert.equal(gesendet.length, 0);
  o.andere.m = 'dorf:u1';
  o.dorfEreignis({ art: 'tier', key: 'o1:0', text: 'Gack!' });
  assert.deepEqual(gesendet[0].payload, { art: 'tier', key: 'o1:0', text: 'Gack!', m: 'dorf:u1' });
});
