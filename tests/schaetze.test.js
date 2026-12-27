// Abenteuer-Welt ↔ Heimatdorf: Edelsteine, Boss-Beute, versteckte Baupläne und Möbel.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EDELSTEINE, BEUTE, BOSS_BEUTE, SCHATZ_FUNDE, HERZAMULETT } from '../data/dorf/schaetze.js';
import { BAUPLAENE, DORF_ITEMS, SCHWERTER } from '../data/dorf/bauplaene.js';
import { MOEBEL } from '../data/dorf/moebel.js';
import { MAPS } from '../data/maps/index.js';
import { TILE_INFO } from '../data/maps/tiles.js';
import { DEKO_BILDER } from '../src/dorf/dekobild.js';
import { MOEBEL_BILDER } from '../src/dorf/moebelbild.js';
import { neuesDorf } from '../src/dorf/dorf.js';
import { innenAnlegen } from '../src/dorf/haus.js';
import { offenePlaene } from '../src/dorf/auftraege.js';
import { edelsteinWurf, bossBeute, schatzFinden, istSchatzFund, hatMoebel } from '../src/dorf/schaetze.js';

const reihe = (...z) => { let i = 0; return () => z[i++ % z.length]; };

test('Edelsteine: Gegner und Gras lassen manchmal einen fallen', () => {
  assert.equal(edelsteinWurf('schatten', reihe(0.99)), null);              // Pech
  assert.equal(edelsteinWurf('schatten', reihe(0.01, 0.5, 0.9)), 'edel_rubin');
  assert.equal(edelsteinWurf('spucker', reihe(0.01, 0.01)), 'edel_sternsplitter');
  assert.notEqual(edelsteinWurf('gras', reihe(0.001, 0.01, 0.1)), 'edel_sternsplitter');   // Gras gibt nie Sternsplitter
  assert.equal(edelsteinWurf('boss', reihe(0)), null);                     // der Boss hat eigene Beute
  for (const b of Object.values(BEUTE)) for (const s of b.steine) assert.ok(EDELSTEINE[s], s);
  for (const id of Object.keys(EDELSTEINE)) {
    assert.equal(DORF_ITEMS[id].kind, 'dorf');
    assert.ok(DORF_ITEMS[id].wert > 0, `${id} lässt sich verkaufen und ins Sammelregal legen`);
  }
});

test('Boss-Beute: Bauplan und Möbel kommen nur beim ersten Sieg', () => {
  const dorf = neuesDorf();
  const ruhm = dorf.ruhm ?? 0;
  const b = bossBeute(dorf, 'wurzel_boss');
  assert.ok(b.steine.edel_rubin >= 1);
  assert.ok(dorf.plaene.includes('ritterstatue'));
  assert.equal(dorf.innen.lager.ritterruestung, 1);
  assert.equal(dorf.innen.lager.knochenhelm, 1);
  assert.ok(dorf.ruhm > ruhm);
  assert.equal(bossBeute(dorf, 'wurzel_boss'), null);                      // zweites Mal: nichts mehr
  assert.equal(dorf.innen.lager.ritterruestung, 1);
  assert.equal(bossBeute(dorf, 'gibtsnicht'), null);
  for (const [flag, bb] of Object.entries(BOSS_BEUTE)) {
    assert.ok(Object.values(MAPS).some((m) => m.boss?.flag === flag), `Boss ${flag} gibt es`);
    for (const p of bb.plaene) assert.ok(BAUPLAENE[p]?.plan, p);
    for (const m of bb.moebel) assert.ok(MOEBEL[m]?.fund, m);
  }
});

test('Versteckte Schätze: Bauplan oder Möbel landen im Dorf, doppelt gibt es nichts', () => {
  const dorf = neuesDorf();
  assert.ok(istSchatzFund('plan_edelbrunnen'));
  assert.ok(!istSchatzFund('heiltrank'));
  assert.equal(schatzFinden(dorf, 'plan_edelbrunnen').length, 1);
  assert.ok(dorf.plaene.includes('edelbrunnen'));
  schatzFinden(dorf, 'moebel_drachenei');
  assert.ok(hatMoebel(innenAnlegen(dorf), 'drachenei'));
  assert.deepEqual(schatzFinden(dorf, 'moebel_drachenei'), ['Das hast du schon.']);
  assert.equal(dorf.innen.lager.drachenei, 1);
  for (const f of Object.values(SCHATZ_FUNDE)) {
    if (f.plan) assert.ok(BAUPLAENE[f.plan]?.abenteuer, f.plan);
    if (f.moebel) assert.ok(MOEBEL[f.moebel]?.fund, f.moebel);
  }
});

test('Jeder Schatz liegt irgendwo in der Welt', () => {
  const verteilt = new Set(Object.values(MAPS).flatMap((m) => Object.values(m.hidden ?? {}).map((h) => h.item)));
  for (const id of Object.keys(SCHATZ_FUNDE)) assert.ok(verteilt.has(id), `${id} ist versteckt`);
  assert.ok(verteilt.has('edel_sternsplitter'));
  const imBoss = new Set(Object.values(BOSS_BEUTE).flatMap((b) => b.moebel));
  for (const [art, m] of Object.entries(MOEBEL)) if (m.fund) assert.ok(imBoss.has(art) || Object.values(SCHATZ_FUNDE).some((f) => f.moebel === art), `${art} kann man finden`);
});

test('Abenteuer-Pläne kommen nicht von der Auftragstafel, alle Kosten gibt es wirklich', () => {
  const dorf = neuesDorf();
  const offen = offenePlaene(dorf);
  for (const art of Object.keys(BAUPLAENE)) if (BAUPLAENE[art].abenteuer) assert.ok(!offen.includes(art), art);
  const kosten = [
    ...Object.values(BAUPLAENE).map((b) => b.kosten), ...Object.values(MOEBEL).map((m) => m.kosten),
    ...SCHWERTER.map((s) => s.kosten), HERZAMULETT.kosten,
  ];
  for (const k of kosten) for (const id of Object.keys(k ?? {})) assert.ok(DORF_ITEMS[id], `${id} gibt es`);
  assert.ok(SCHWERTER.some((s) => s.kosten?.edel_saphir), 'ein Schwert braucht Edelsteine');
});

test('Neue Schätze haben Feld und Bild', () => {
  for (const [art, b] of Object.entries(BAUPLAENE)) {
    if (!b.abenteuer) continue;
    assert.equal(TILE_INFO[b.feld]?.name, art, `${art} hat ein Feld`);
    assert.ok(DEKO_BILDER.has(art), `${art} hat ein Bild`);
  }
  for (const [art, m] of Object.entries(MOEBEL)) if (m.gruppe === 'Schätze') assert.ok(MOEBEL_BILDER.has(m.bild), `${art} hat ein Bild`);
});
