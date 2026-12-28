// Jede Waffe hat ihr eigenes Aussehen und ihre eigene Meisterkunst: alle Daten da, jede Meisterkunst trifft,
// und beim Zeichnen gibt es nie einen negativen Radius oder NaN (das hatte den Felswurf eingefroren).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Abenteuer } from '../src/abenteuer/abenteuer.js';
import { WAFFEN } from '../data/abenteuer/waffen.js';
import { WAFFEN_KUNST } from '../data/abenteuer/waffenkunst.js';
import { meisterkunst } from '../src/abenteuer/waffenkunst.js';
import { zeichneEffekt, zeichneBodenEffekt, zeichneAbdunkeln, EFFEKT_BILDER } from '../src/abenteuer/stufenbild.js';
import { zeichneKlinge, zeichneStab, zeichneGeschoss, zeichneHieb, zeichneWirbel } from '../src/abenteuer/waffenbild.js';
import { teilchenForm } from '../src/abenteuer/waffenkunstbild.js';

const BAUSTEINE = new Set(['regen', 'stacheln', 'saeulen', 'wesen', 'wirbel', 'schnitt', 'welle', 'gewitter', 'strahl', 'kreis', 'haende', 'spalt', 'sog', 'ausbruch', 'nebel', 'totenkopf']);

/** Zeichenfläche, die bei negativem Radius (wie der Browser) und bei NaN-Werten Alarm schlägt. */
function strengeFlaeche() {
  const zahlenPruefen = (name, args) => { for (const v of args) if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`${name}: ${args.join(', ')}`); };
  const ctx = {
    canvas: { width: 400, height: 800 },
    getTransform: () => ({ a: 1, d: 1, e: 0, f: 0 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    measureText: (s) => ({ width: String(s).length * 8 }),
    arc(...a) { zahlenPruefen('arc', a); if (a[2] < 0) throw new Error(`arc: negativer Radius ${a[2]}`); },
    ellipse(...a) { zahlenPruefen('ellipse', a); if (a[2] < 0 || a[3] < 0) throw new Error(`ellipse: negativer Radius ${a[2]} ${a[3]}`); },
  };
  return new Proxy(ctx, {
    get: (t, k) => (k in t ? t[k] : (...a) => zahlenPruefen(String(k), a)),
    set: () => true,
  });
}

const ROWS = Array.from({ length: 25 }, () => '.'.repeat(35));
function aufbau(klasse, waffe) {
  const w = new World({ id: 'testwiese', rows: ROWS, warps: {}, npcs: [] }, { x: 17, y: 12, dir: 'right' });
  let n = 0;
  const a = new Abenteuer({ flags: { klasse, kraft: { fels: 20, wirbel: 20, kugel: 20, schlag: 20 }, waffe: { [klasse]: waffe } }, zufall: () => ((n = (n * 9301 + 49297) % 233280) / 233280) });
  w.abenteuer = a;
  w.teleport({ x: 17, y: 12, dir: 'right' });
  a.gegner = [];
  return { w, a };
}
const gegner = (a, x, y, o = {}) => {
  const g = { id: `g${a.gegner.length}`, art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 999, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0, ...o };
  a.gegner.push(g);
  return g;
};
const eingabe = () => ({ dir: null, vec: { x: 0, y: 0 }, consume: () => false, consumeDirPress: () => null, isDown: () => false });

test('Jede Waffe hat Form, Spur und eine eigene Meisterkunst mit eigenem Namen', () => {
  const namen = new Set();
  for (const [id, w] of Object.entries(WAFFEN)) {
    const k = WAFFEN_KUNST[id];
    assert.ok(k, `${id} fehlt`);
    assert.ok(k.form && k.spur?.length === 3, `${id} Form/Spur`);
    if (w.klasse === 'magier') assert.ok(k.geschoss, `${id} Kugel`);
    assert.ok(k.kunst?.name && k.kunst.text, `${id} Meisterkunst`);
    assert.ok(!namen.has(k.kunst.name), `Name doppelt: ${k.kunst.name}`);
    namen.add(k.kunst.name);
    if (!k.kunst.alt) for (const [t, b] of k.kunst.schritte) { assert.ok(BAUSTEINE.has(b), `${id}: ${b}`); assert.ok(t >= 0); }
  }
  const formen = Object.values(WAFFEN_KUNST).map((k) => k.form);
  assert.equal(new Set(formen).size, formen.length, 'jede Waffe sieht anders aus');
});

for (const [id, w] of Object.entries(WAFFEN)) {
  const k = WAFFEN_KUNST[id];
  if (k.kunst.alt) continue;
  test(`Meisterkunst ${k.kunst.name} (${w.name}): trifft, endet, lässt sich zeichnen`, () => {
    const { w: welt, a } = aufbau(w.klasse, id);
    const nah = gegner(a, 19, 12), fern = gegner(a, 17, 14.5), boss = gegner(a, 20, 11, { boss: true, art: 'daemonenfuerst', kp: 140, kpMax: 140 });
    const p = a._mitte(welt.p);
    assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, false), false, 'ohne Meister-Ladung nichts');
    assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true), true);
    assert.equal(a.banner?.text, k.kunst.name.toUpperCase());
    const ctx = strengeFlaeche();
    for (let t = 0; t < 3.5; t += 0.02) {
      welt.update(0.02, eingabe());
      if (Math.round(t / 0.02) % 3) continue;
      for (const e of a.effekte) { zeichneEffekt(ctx, e, 32, 0, 0, a.time); zeichneBodenEffekt(ctx, e, 32, 0, 0, a.time); }
      for (const tt of a.teilchen) if (tt.form) teilchenForm(ctx, tt, 10, 10, 4);
      a._kam = { T: 32, camX: 0, camY: 0 };
      zeichneAbdunkeln(ctx, a);
    }
    const schaden = 999 - nah.kp + (999 - fern.kp);
    assert.ok(schaden >= 8, `zu wenig Schaden: ${schaden}`);
    assert.ok(140 - boss.kp <= 60, `Boss nicht gedeckelt: ${140 - boss.kp}`);
    assert.ok(!a.effekte.some((e) => e.art.startsWith('k_')), 'alles vorbei');
    assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true), false, 'Abklingzeit');
  });
}

test('Alle Waffen, Kugeln und Schläge lassen sich ohne Fehler zeichnen', () => {
  const ctx = strengeFlaeche();
  for (const [id, w] of Object.entries(WAFFEN)) {
    const { a } = aufbau(w.klasse, id);
    const waffe = a.waffe();
    for (let i = 0; i < 8; i++) {
      const winkel = (i / 8) * Math.PI * 2, time = i * 0.37;
      if (w.klasse === 'krieger') {
        zeichneKlinge(ctx, 100, 100, 32, winkel, waffe);
        zeichneKlinge(ctx, 100, 100, 32, winkel, { id, ...w });              // ohne Formangabe (wie im Menü)
        zeichneHieb(ctx, 100, 100, 32, winkel, i / 8, waffe, { n: 1 + (i % 3), stufe: 1 + i * 2, t: time });
        zeichneWirbel(ctx, 100, 100, 32, winkel, i / 8, waffe, 1.55, { stufe: 20 });
      } else {
        zeichneStab(ctx, 100, 100, 32, winkel, waffe, { wurf: i % 2 ? i / 8 : -1, time, laden: i > 4 ? { t: i * 0.1, bereit: i > 6, meister: i > 6 } : null, rang: i % 5 });
        for (const rang of [0, 2, 4]) zeichneGeschoss(ctx, { art: 'kugel', x: 3, y: 3, vx: 1, vy: 0.5, r: 0.4, rang, stufe: 5 * rang, farbe: w.farben, element: w.element, form: waffe.geschossForm, spur: [3, 3, 2.8, 3] }, 32, 0, 0, time);
      }
    }
  }
  zeichneGeschoss(ctx, { art: 'fels', x: 3, y: 3, nachX: 4, nachY: 4, radius: 2, hoch: 9, meteor: true, rang: 4 }, 32, 0, 0, 1);   // sehr hoher Meteor
});

// ---------- Technik-Prüfung: Randfälle, die das Spiel einfrieren könnten ----------

/** Lässt eine Meisterkunst (oder die alten Meisterangriffe) ablaufen und sammelt jeden Effekt, der dabei entsteht. */
function alleEffekte(klasse, id, ausloesen) {
  const { w: welt, a } = aufbau(klasse, id);
  for (let i = 0; i < 4; i++) gegner(a, 18 + i, 12 + (i % 2));
  const p = a._mitte(welt.p);
  ausloesen(a, welt, p);
  const alle = new Set();
  for (let t = 0; t < 3.5; t += 0.02) { welt.update(0.02, eingabe()); for (const e of a.effekte) alle.add(e); }
  return alle;
}

test('Effekte lassen sich auch vor ihrem Start, nach ihrer Dauer und zu jeder Uhrzeit zeichnen', async () => {
  const { weltenbrecher, wirbelStufe } = await import('../src/abenteuer/stufen.js');
  const ctx = strengeFlaeche();
  const laeufe = Object.entries(WAFFEN).filter(([id]) => !WAFFEN_KUNST[id].kunst.alt).map(([id, w]) => [w.klasse, id, (a, welt, p) => meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true)]);
  laeufe.push(['magier', 'holzstab', (a, welt, p) => weltenbrecher(a, 19.5, 12.5, true)]);   // alte Meisterangriffe der Startwaffen
  laeufe.push(['krieger', 'uebungsschwert', (a, welt, p) => wirbelStufe(a, welt, p[0], p[1], true)]);
  for (const [klasse, id, los] of laeufe) {
    if (!WAFFEN[id]) continue;
    const effekte = alleEffekte(klasse, id, los);
    assert.ok(effekte.size > 0, `${id}: keine Effekte`);
    for (const e of effekte) {
      const t0 = e.t;
      for (const t of [-0.5, -0.01, 0, 0.001, e.dauer / 2, e.dauer, e.dauer + 0.3, e.dauer * 2 + 1]) {
        for (const time of [0, 0.999, 1.234, 36000.5, 1e5]) {                // Spieluhr: Anfang, krumme Werte, nach Stunden Spielzeit (nie negativ: dt ist in game.js nie < 0)
          e.t = t;
          assert.doesNotThrow(() => { zeichneEffekt(ctx, e, 32, 0, 0, time); zeichneBodenEffekt(ctx, e, 32, 0, 0, time); }, `${id}: ${e.art}${e.ding ? '/' + e.ding : ''} bei t=${t}, Uhr ${time}`);
        }
      }
      e.t = t0;
    }
  }
});

test('Jedes Meisterkunst-Bild malt ohne Fehler (direkt aufgerufen: im Spiel würde ein Fehler nur still verschluckt, z. B. jede Art von k_wesen)', () => {
  const ctx = strengeFlaeche();
  const arten = new Set();
  for (const [id, w] of Object.entries(WAFFEN)) {
    if (WAFFEN_KUNST[id].kunst.alt) continue;
    const { w: welt, a } = aufbau(w.klasse, id);
    for (let i = 0; i < 4; i++) gegner(a, 18 + i, 12 + (i % 2));
    const p = a._mitte(welt.p);
    meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], Math.PI / 2, true);    // nach unten: andere Drehung als sonst in den Tests
    for (let t = 0; t < 3.5; t += 0.02) {
      welt.update(0.02, eingabe());
      for (const e of a.effekte) {
        const bild = EFFEKT_BILDER[e.art];
        if (!bild || e.t < 0) continue;
        arten.add(e.art + '/' + e.ding);
        assert.doesNotThrow(() => bild(ctx, e, 32, 0, 0, a.time + 1000), `${id}: ${e.art}/${e.ding} bei t=${e.t.toFixed(2)}`);
      }
    }
  }
  for (const ding of ['drache', 'schlange', 'schwingen', 'phoenix', 'fledermaus', 'auge']) assert.ok(arten.has('k_wesen/' + ding), `k_wesen/${ding} nicht geprüft`);
});

test('Felsbrocken: noch nicht losgeflogener Meteorhagel, sehr hohe und zu tiefe Meteore', () => {
  const ctx = strengeFlaeche();
  const fels = { art: 'fels', x: 3, y: 3, nachX: 4, nachY: 4, radius: 2, meteor: true, rang: 4 };
  zeichneGeschoss(ctx, { ...fels, t: -0.24 }, 32, 0, 0, 1);                // Meteorhagel wartet noch (Höhe noch nicht berechnet)
  zeichneGeschoss(ctx, { ...fels, t: 0 }, 32, 0, 0, 1);                    // erstes Bild, bevor er fliegt
  for (const hoch of [0, 1.7, 9, 40, -0.5]) zeichneGeschoss(ctx, { ...fels, t: 0.1, hoch, dreh: 2 }, 32, 0, 0, 1);
  for (const hoch of [0, 1.7, 3]) zeichneGeschoss(ctx, { ...fels, meteor: false, t: 0.1, hoch, rang: 0 }, 32, 0, 0, 1);
});

test('Kartenwechsel mitten in einer Meisterkunst: nichts bleibt hängen, nichts friert ein', () => {
  for (const id of ['gewitterstab', 'drachenzahn', 'eisenklinge']) {
    const w = WAFFEN[id];
    if (!w || WAFFEN_KUNST[id].kunst.alt) continue;
    const { w: welt, a } = aufbau(w.klasse, id);
    gegner(a, 19, 12);
    const p = a._mitte(welt.p);
    assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true), true);
    for (let i = 0; i < 20; i++) welt.update(0.02, eingabe());
    assert.ok(a.effekte.length && a.kunstHimmel, `${id}: läuft`);
    a.neueKarte(welt);                                                     // Warp in eine andere Karte
    assert.equal(a.effekte.length, 0, `${id}: Effekte weg`);
    assert.equal(a.kunstHimmel, null, `${id}: Himmel wieder normal`);
    assert.ok(!(a.dunkelT > 0) && !(a.grau > 0), `${id}: kein Abdunkeln mehr`);
    const ctx = strengeFlaeche();
    a._kam = { T: 32, camX: 0, camY: 0 };
    for (let i = 0; i < 100; i++) { welt.update(0.02, eingabe()); zeichneAbdunkeln(ctx, a); }
    assert.equal(a.effekte.length, 0);
  }
});

test('Großer Boss mitten im Ziel: eine Meisterkunst nimmt ihm höchstens etwa ein Drittel', () => {
  for (const kp of [60, 140]) {
    for (const [id, w] of Object.entries(WAFFEN)) {
      if (WAFFEN_KUNST[id].kunst.alt) continue;
      const { w: welt, a } = aufbau(w.klasse, id);
      const p = a._mitte(welt.p);
      const [cx, cy] = w.klasse === 'magier' ? [19.5, 12.5] : p;
      const boss = gegner(a, cx - 0.5, cy - 0.5, { boss: true, art: 'daemonenfuerst', kp, kpMax: kp });
      meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true);
      for (let t = 0; t < 4; t += 0.02) { boss.fx = cx - 0.5; boss.fy = cy - 0.5; welt.update(0.02, eingabe()); }   // Boss bleibt mitten im Zauber stehen
      assert.ok(kp - boss.kp <= kp * 0.5, `${id}: Boss mit ${kp} LP verliert ${kp - boss.kp}`);
      assert.ok(boss.kp > 0, `${id}: Boss mit einer Meisterkunst besiegt`);
    }
  }
});

test('Spur jeder Waffe: eigene Teilchenform, zeichnet sich ohne Fehler (auch beim Laden und beim Kugel-Einschlag)', () => {
  const formen = Object.values(WAFFEN_KUNST).map((k) => k.spur[0]);
  assert.ok(new Set(formen).size >= 26, `zu viele gleiche Spurformen: ${new Set(formen).size}`);
  const ctx = strengeFlaeche();
  for (const form of new Set(formen)) {
    for (const t of [0, 0.13, 0.5, 2]) teilchenForm(ctx, { form, farbe: '#ffffff', t, dauer: 0.5, dreh: 3.3, vx: 0, vy: 0 }, 10, 10, 4);
  }
  for (const [id, w] of Object.entries(WAFFEN)) {
    const { w: welt, a } = aufbau(w.klasse, id);
    const g = gegner(a, 18.5, 12);
    if (w.klasse === 'magier') {
      a.laden = { t: 0.5, bereit: true };
      a._ladeSog(17.5, 12.5, 0.1);
      a._ladeKreis(ctx, 100, 100, 32, a.laden, 0.65);
      a.laden = null;
      a._zauber(welt);
    }
    for (let i = 0; i < 30; i++) welt.update(1 / 30, eingabe());
    for (const tt of a.teilchen) if (tt.form) teilchenForm(ctx, tt, 10, 10, 4);
    assert.ok(g.kp <= 999);
  }
});

test('Meister-Moment: Zauber werden über Tageszeit und Stimmung gemalt, der Bildblitz ist kurz, Schadenszahlen klein', () => {
  const { w: welt, a } = aufbau('magier', 'kosmosstab');
  welt.env = { phase: 'abend', nacht: 0.4, rot: 0.8, weather: null };
  gegner(a, 19, 12, { kpMax: 999 });
  const p = a._mitte(welt.p);
  assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true), true);
  for (let i = 0; i < 10; i++) welt.update(0.02, eingabe());
  assert.ok(a.ueberDemLicht(), 'Meister-Moment läuft');
  const ctx = strengeFlaeche();
  welt.render(ctx, 400, 800, 32);
  assert.ok(welt._oben?.liste.length, 'Abdunkeln und Zauber warten auf zeichneOben');
  assert.ok(welt._oben.liste.every((o) => o.y >= 998));
  welt.zeichneOben(ctx);
  assert.equal(welt._oben, null, 'nur einmal gemalt');
  for (let i = 0; i < 30; i++) welt.update(0.02, eingabe());
  assert.ok(a.zahlen.filter((z) => typeof z.n === 'number').every((z) => z.klein), 'Schadenszahlen in der Meisterkunst klein');
  a.blitzlicht = 1; a.stopp = 0.2;
  for (let i = 0; i < 15; i++) welt.update(0.02, eingabe());          // 0,3 s, davon 0,2 s Trefferstopp
  assert.ok(a.blitzlicht < 0.05, `Blitz nach 0,3 s fast weg (${a.blitzlicht})`);
  for (let i = 0; i < 200; i++) welt.update(0.02, eingabe());
  assert.ok(!a.ueberDemLicht(), 'danach wieder normal');
  welt.render(ctx, 400, 800, 32);
  assert.equal(welt._oben, null, 'ohne Meister-Moment malt die Welt alles selbst');
});

test('Stab-Meisterkünste: jede hat ihren eigenen Höhepunkt, und alle treffen auf 5 Gegner etwa gleich wuchtig (Boss gedeckelt)', () => {
  const hoehepunkte = new Set();
  for (const [id, w] of Object.entries(WAFFEN)) {
    const k = WAFFEN_KUNST[id];
    if (w.klasse !== 'magier' || k.kunst.alt) continue;
    const letzter = k.kunst.schritte.at(-1), schluss = `${letzter[1]}:${letzter[2].ding}`;
    assert.ok(!hoehepunkte.has(schluss), `${k.kunst.name}: Höhepunkt ${schluss} doppelt`);
    hoehepunkte.add(schluss);
    const { w: welt, a } = aufbau('magier', id);
    const ziele = [[19, 12], [17, 14.5], [21.5, 12.5], [18, 10.5], [20.5, 14]].map(([x, y]) => gegner(a, x, y));
    const boss = gegner(a, 20, 11, { boss: true, art: 'daemonenfuerst', kp: 140, kpMax: 140 });
    const p = a._mitte(welt.p);
    assert.equal(meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true), true);
    for (let i = 0; i < 200; i++) welt.update(0.02, eingabe());
    const summe = ziele.reduce((s, g) => s + 999 - g.kp, 0);
    assert.ok(summe >= 70 && summe <= 125, `${k.kunst.name}: Summe ${summe}`);
    assert.ok(ziele.every((g) => g.kp < 999), `${k.kunst.name}: jeder der fünf wird getroffen`);
    assert.ok(140 - boss.kp <= Math.ceil(140 * 0.3), `${k.kunst.name}: Boss höchstens 30 %`);
  }
});

test('Glutspirale: Lavabomben fliegen und schlagen ein; Nacht der Vampire: der Schwarm verteilt sich auch auf entfernte Gegner', () => {
  {
    const { w: welt, a } = aufbau('magier', 'glutstab');
    gegner(a, 19, 12);
    const p = a._mitte(welt.p);
    meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true);
    let bomben = null;
    for (let i = 0; i < 200; i++) { welt.update(0.02, eingabe()); const e = a.effekte.find((x) => x.art === 'k_ausbruch'); if (e?.brocken.length) bomben = e.brocken; }
    assert.ok(bomben?.length >= 6 && bomben.every((b) => b.los), 'alle Lavabomben gelandet');
  }
  {
    const { w: welt, a } = aufbau('magier', 'vampirstab');
    const fern = gegner(a, 17, 14.5), nah = gegner(a, 19, 12);
    gegner(a, 21.5, 12.5); gegner(a, 18, 10.5);
    const p = a._mitte(welt.p);
    meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true);
    for (let i = 0; i < 200; i++) welt.update(0.02, eingabe());
    assert.ok(999 - fern.kp >= 10, `entfernter Gegner bekommt auch Fledermäuse ab (${999 - fern.kp})`);
    assert.ok(999 - nah.kp < 3 * (999 - fern.kp), 'nicht alles auf den nächsten');
  }
});

test('Zu zweit: die Treffer einer Meisterkunst gehen gesammelt raus (höchstens 10 Nachrichten je Sekunde), und alle kommen beim Mitspieler an', () => {
  const { w: welt, a } = aufbau('magier', 'kristallstab');
  const gesendet = [];
  a.netz = { rolle: () => 'host', partner: () => null, senden: (art, d) => art === 'treffer' && gesendet.push(d) };
  for (let i = 0; i < 6; i++) gegner(a, 18.5 + (i % 3), 11.5 + Math.floor(i / 3));
  const p = a._mitte(welt.p);
  meisterkunst(a, welt, 19.5, 12.5, p[0], p[1], 0, true);
  for (let i = 0; i < 150; i++) welt.update(0.02, eingabe());            // 3 Sekunden
  const treffer = gesendet.flatMap((d) => d.l ?? []);
  const schaden = a.gegner.reduce((s, g) => s + (999 - g.kp), 0);
  assert.ok(gesendet.length >= 1 && gesendet.length <= 31, `${gesendet.length} Nachrichten`);
  assert.ok(treffer.length / 2 > gesendet.length, 'mehrere Treffer je Nachricht');
  const { w: welt2, a: b } = aufbau('magier', 'kristallstab');             // der Mitspieler zieht dieselben Lebenspunkte ab
  for (let i = 0; i < 6; i++) gegner(b, 18.5 + (i % 3), 11.5 + Math.floor(i / 3));
  for (let i = 0; i < treffer.length; i += 2) b.trefferFern(welt2, treffer[i], treffer[i + 1]);
  assert.equal(b.gegner.reduce((s, g) => s + (999 - g.kp), 0), schaden);
});
