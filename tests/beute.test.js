// Beute im Abenteuer: Truhen alle 20 Minuten, gerechtes Teilen zu zweit, Waffen finden, Klassen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zyklus, gesaet, truheBeute, teilen, TRUHEN_TAKT_MIN } from '../src/abenteuer/beute.js';
import { waffeFinden, zufallsWaffe, ausgeruestet } from '../src/abenteuer/waffenwahl.js';
import { WAFFEN, FUNDWAFFEN } from '../data/abenteuer/waffen.js';
import { Abenteuer, richtung8, richtung4 } from '../src/abenteuer/abenteuer.js';
import { World } from '../src/world/world.js';

test('Alle 20 Minuten ein neuer Abschnitt, gesäte Zufallszahlen sind auf beiden Handys gleich', () => {
  const t = 1_800_000_000_000;
  assert.equal(zyklus(t), zyklus(t + 1000));
  assert.equal(zyklus(t + TRUHEN_TAKT_MIN * 60000) - zyklus(t), 1);
  const a = gesaet('route2:7'), b = gesaet('route2:7'), c = gesaet('route2:8');
  const x = [a(), a(), a()];
  assert.deepEqual(x, [b(), b(), b()]);
  assert.notDeepEqual(x, [c(), c(), c()]);
});

test('Truhen: weiter draußen mehr Münzen', () => {
  const r = gesaet('x');
  const nah = Array.from({ length: 200 }, () => truheBeute(1, {}, r).muenzen);
  const fern = Array.from({ length: 200 }, () => truheBeute(5, {}, r).muenzen);
  const schnitt = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  assert.ok(schnitt(fern) > schnitt(nah) * 3);
  assert.ok(Math.max(...fern) <= 1000);
});

test('Teilen 50/50: gerade Mengen halb-halb, ungerade wechseln sich ab, Waffen bekommen beide', () => {
  const flags = {};
  const { meins, seins } = teilen({ muenzen: 40, items: { edel_rubin: 2 }, waffe: 'glutstab' }, flags);
  assert.equal(meins.muenzen, 20); assert.equal(seins.muenzen, 20);
  assert.equal(meins.items.edel_rubin, 1); assert.equal(seins.items.edel_rubin, 1);
  assert.equal(seins.waffe, 'glutstab');
  let ich = 0, du = 0;
  for (let i = 0; i < 10; i++) { const t = teilen({ items: { edel_topas: 1 } }, flags); ich += t.meins.items.edel_topas ?? 0; du += t.seins.items.edel_topas ?? 0; }
  assert.equal(ich, 5); assert.equal(du, 5);
});

test('Acht Waffen zum Finden, drei Klingen und fünf Stäbe (Donnerhammer und Drachenzahn sind jetzt legendär); bessere werden gleich ausgerüstet', () => {
  assert.equal(FUNDWAFFEN.length, 8);
  assert.equal(FUNDWAFFEN.filter((id) => WAFFEN[id].klasse === 'magier').length, 5);
  const flags = {};
  waffeFinden(flags, 'eisenklinge');
  assert.equal(ausgeruestet(flags, 'krieger'), 'eisenklinge');
  waffeFinden(flags, 'kristallstab');
  assert.equal(ausgeruestet(flags, 'magier'), 'kristallstab');
  assert.match(waffeFinden(flags, 'eisenklinge')[0], /schon/);
  const id = zufallsWaffe(flags, () => 0.5, 2);
  assert.ok(WAFFEN[id].selten <= 2);
  assert.ok(!flags.waffen[id], 'bevorzugt noch nicht gefundene');
});

test('Acht Blickrichtungen aus dem Winkel', () => {
  assert.equal(richtung8(0), 'right');
  assert.equal(richtung8(Math.PI / 4), 'down-right');
  assert.equal(richtung8(-3 * Math.PI / 4), 'up-left');
  assert.equal(richtung4(Math.PI * 0.9), 'left');
});

function feld() {
  const map = { id: 'testwiese', rows: Array(7).fill('.........'), warps: {}, npcs: [] };
  const w = new World(map, { x: 2, y: 3, dir: 'right' });
  const a = new Abenteuer({ flags: {} });
  w.abenteuer = a;
  w.teleport({ x: 2, y: 3, dir: 'right' });
  return { w, a };
}
const druck = (a = true) => { let f = a; return { dir: null, vec: { x: 0, y: 0 }, consume: (k) => (k === 'a' && f ? !(f = false) : false), consumeDirPress: () => null, isDown: () => false }; };
const ruhe = druck(false);
const g = (x, y) => ({ art: 'schatten', fx: x, fy: y, vx: 0, vy: 0, kp: 9, kpMax: 9, aua: 0, benommen: 99, cool: 99, dir: 'left', hoch: 0, zustand: 'ruhe', t: 0, id: `g${x}` });

test('Krieger: schnell zweimal A = zwei Schläge direkt hintereinander, Auto-Aim dreht zum Gegner', () => {
  const { w, a } = feld();
  const ziel = g(2.2, 4.2);                                             // schräg unten, nicht genau vorn
  a.gegner = [ziel];
  a.unverwundbar = 99;
  w.update(0.02, druck());
  w.update(0.02, druck());                                              // zweiter Druck während des ersten Schlags
  for (let i = 0; i < 25; i++) w.update(0.02, ruhe);
  assert.equal(ziel.kp, 7, 'zwei Treffer');
  assert.ok(['down', 'right'].includes(w.p.dir));
});

test('Magier: Arkankugel fliegt zum Gegner, A halten schleudert einen Felsbrocken', () => {
  const { w, a } = feld();
  a.flags.klasse = 'magier';
  const ziel = g(6, 3);
  a.gegner = [ziel];
  a.unverwundbar = 99;
  w.update(0.02, druck());
  assert.equal(a.geschosse.length, 1);
  for (let i = 0; i < 30; i++) w.update(0.02, ruhe);
  assert.equal(ziel.kp, 8, 'Kugel hat getroffen');
  const halten = { ...ruhe, isDown: (k) => k === 'a' };
  for (let i = 0; i < 60; i++) w.update(0.02, halten);
  assert.ok(a.laden?.bereit, 'Fels aufgeladen');
  for (let i = 0; i < 40; i++) w.update(0.02, ruhe);
  assert.ok(ziel.kp <= 5, `Fels trifft hart (kp ${ziel.kp})`);
});

test('Welt-Truhe: liegt draußen, öffnet sich beim Anfassen und kommt erst im nächsten Abschnitt wieder', () => {
  const map = { id: 'testroute', rows: Array(12).fill('..............'), warps: {}, npcs: [], encounters: [{ max: 20 }] };
  const w = new World(map, { x: 1, y: 1, dir: 'down' });
  const a = new Abenteuer({ flags: {} });
  w.abenteuer = a;
  let z = 5, offen = 0;
  a.zyklus = () => z;
  a.onTruhe = () => offen++;
  w.teleport({ x: 1, y: 1, dir: 'down' });
  a.neueKarte(w);
  const t = a.funde.find((f) => f.art === 'truhe');
  assert.ok(t, 'Truhe liegt da');
  a.gegner = [];
  w.p.fx = t.x; w.p.fy = t.y;
  a.update(0.02, w, ruhe);
  assert.equal(offen, 1);
  a.neueKarte(w);
  assert.ok(!a.funde.some((f) => f.art === 'truhe'), 'im selben Abschnitt keine neue');
  z = 6;
  a.neueKarte(w);
  assert.ok(a.funde.some((f) => f.art === 'truhe'), '20 Minuten später: neue Truhe');
});

test('Gold- und Silbertruhen: deutlich mehr drin, Fundstücke zum Verkaufen, weiter draußen öfter', async () => {
  const { truheSorte } = await import('../src/abenteuer/beute.js');
  const { FUNDSTUECKE } = await import('../data/dorf/schaetze.js');
  const r = gesaet('sorten');
  const wert = (b) => b.muenzen + Object.entries(b.items).reduce((s, [id, n]) => s + (FUNDSTUECKE[id]?.wert ?? 0) * n, 0);
  const schnitt = (sorte) => Array.from({ length: 300 }, () => wert(truheBeute(3, {}, r, sorte))).reduce((a, b) => a + b, 0) / 300;
  assert.ok(schnitt('gold') > schnitt('silber') && schnitt('silber') > schnitt('holz') * 1.5);
  const gold = Array.from({ length: 300 }, () => truheBeute(3, {}, r, 'gold'));
  assert.ok(gold.every((b) => Object.keys(b.items).some((id) => id.startsWith('fund_'))), 'Goldtruhe hat immer ein Fundstück');
  const anteil = (st) => Array.from({ length: 2000 }, () => truheSorte(st, r)).filter((s) => s !== 'holz').length;
  assert.ok(anteil(5) > anteil(1));
});

test('Outfit in Teilen: Kopf ist am Anfang aus (Gesicht bleibt), jedes Teil einzeln, der Mitspieler sieht dasselbe', async () => {
  const { outfitVon, outfitKey, outfitAusKey } = await import('../data/abenteuer/outfits.js');
  const flags = { klasse: 'krieger', outfit: { krieger: 2 } };
  assert.deepEqual(outfitVon(flags).teile, { kopf: false, koerper: true, umhang: true });
  assert.equal(outfitKey(flags), 'krieger:2:011');
  flags.outfitTeile = { krieger: { kopf: true, koerper: false, umhang: false } };
  assert.equal(outfitKey(flags), 'krieger:2:100');
  assert.deepEqual(outfitAusKey('krieger:2:100').teile, { kopf: true, koerper: false, umhang: false });
  assert.equal(outfitAusKey('magier:1').teile, undefined, 'alte Kurzform: alles an');
  flags.outfitTeile.krieger.kopf = false;
  assert.equal(outfitVon(flags), null, 'alles aus: wie im Profil');
  const { zeichneOutfit } = await import('../src/world/outfitbild.js');
  const ctx = { fillRect() {}, set fillStyle(v) {}, globalAlpha: 1 };
  for (const teile of [{ kopf: true, koerper: false, umhang: true }, { kopf: false, koerper: true, umhang: false }])
    for (const kl of ['krieger', 'magier']) for (const dir of ['down', 'up', 'left', 'right'])
      zeichneOutfit(ctx, 0, 0, 16, dir, null, { ...(await import('../data/abenteuer/outfits.js')).OUTFITS[kl][4], teile }, 3, 3, 1);
});

test('Doppelte Waffen machen sie stärker (bis +5), danach werden sie zu Edelsteinen', () => {
  const flags = {}, items = {};
  waffeFinden(flags, 'eisenklinge', items);
  for (let i = 1; i <= 5; i++) {
    assert.match(waffeFinden(flags, 'eisenklinge', items)[1], new RegExp(`\\+${i}`));
    assert.equal(flags.waffenPlus.eisenklinge, i);
  }
  waffeFinden(flags, 'eisenklinge', items, () => 0);
  assert.equal(flags.waffenPlus.eisenklinge, 5);
  assert.equal(items.edel_topas, 2, 'eingeschmolzen: zwei Edelsteine');
  const a = new Abenteuer({ flags: { ...flags, klasse: 'krieger', waffe: { krieger: 'eisenklinge' } }, herzen: { max: 6, hp: 6 } });
  assert.equal(a.waffe().bonus, WAFFEN.eisenklinge.bonus + 5, 'die Waffe ist stärker');
});

test('Zu zweit: wer umfällt, bleibt liegen; der andere hilft mit 2 Sekunden A halten', () => {
  const opfer = new Abenteuer({ flags: { herzen: { max: 6, hp: 1 } }, onTod: () => { opfer.tot = true; } });
  opfer.zuZweit = () => true;
  opfer._spieler = { fx: 5, fy: 5 };
  opfer.unverwundbar = 0;
  opfer.schaden(1);
  assert.ok(opfer.ohnmacht, 'liegt am Boden statt heimzumüssen');
  assert.equal(opfer.tot, undefined);
  assert.equal(opfer.schaden(1), false, 'am Boden kein weiterer Schaden');
  opfer.beleben();
  assert.equal(opfer.ohnmacht, null);
  assert.equal(opfer.herzen.hp, 4);
  const allein = new Abenteuer({ flags: { herzen: { max: 6, hp: 1 } }, onTod: () => { allein.tot = true; } });
  allein.unverwundbar = 0; allein._spieler = { fx: 5, fy: 5 };
  allein.schaden(1);
  assert.equal(allein.tot, true, 'allein: wie bisher heim');
  const helfer = new Abenteuer({ flags: {} });
  helfer.partnerLiegt = [5.5, 5.6];
  let geholfen = 0;
  helfer.onBeleben = () => geholfen++;
  const p = { fx: 5, fy: 5, x: 5, y: 5, dir: 'down' };
  assert.equal(helfer._belebeNah({ p }), true);
});
