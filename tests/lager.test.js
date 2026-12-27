// Lagerhaus mit Lagerist und Schmiedknecht: Waren sammeln, ins Lager bringen, Erz holen, Pause.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neuesDorf, baue, arbeiterTick, lagerStopps, lagerAbholen, insLager, erzFelsen, inTruhe, truheAnzahl, runensteinSetzen } from '../src/dorf/dorf.js';

const MIN = 60000;

test('Mit Lagerist: was der Bäcker backt, wartet in der Bäckerei auf den Karren', () => {
  const d = neuesDorf(0);
  baue(d, 'baeckerei', 12, 10, 0);
  baue(d, 'lagerhaus', 20, 10, 0);
  d.arbeiter = { baecker: { seit: 0 }, lagerist: { seit: 0 } };
  const items = { weizen: 30 };
  arbeiterTick(d, items, 30 * MIN, { laufen: true });
  assert.ok(!items.brot, 'nicht direkt in den Beutel');
  assert.ok(d.vorrat.baeckerei.brot > 0);
  const stopp = lagerStopps(d, 30 * MIN).find((s) => s.o.art === 'baeckerei');
  const waren = lagerAbholen(d, stopp, 30 * MIN);
  insLager(d, waren);
  assert.equal(d.lager.brot, waren.brot);
  assert.equal(Object.values(d.vorrat.baeckerei).reduce((a, b) => a + b, 0), 0);
});

test('Ohne sichtbaren Lageristen kommt alles von allein ins Lager, Bäcker nimmt Zutaten auch aus dem Lager', () => {
  const d = neuesDorf(0);
  baue(d, 'baeckerei', 12, 10, 0);
  baue(d, 'lagerhaus', 20, 10, 0);
  d.arbeiter = { baecker: { seit: 0 }, lagerist: { seit: 0 } };
  insLager(d, { weizen: 6 });
  const items = {};
  arbeiterTick(d, items, 30 * MIN);
  assert.ok(d.lager.brot > 0);
  assert.ok((d.lager.weizen ?? 0) < 6, 'Weizen aus dem Lager verbraucht');
});

test('Schmiedknecht holt im Hintergrund Erz in die Schmiedekiste; Pause hält Arbeiter an', () => {
  const d = neuesDorf(0);
  baue(d, 'scheune', 12, 10, 0);
  baue(d, 'schmiede', 20, 10, 0);
  const felsen = erzFelsen(d);
  assert.ok(felsen.length > 0, 'das Dorf hat Erzfelsen');
  d.arbeiter = { knecht: { seit: 0 } };
  arbeiterTick(d, {}, 10 * MIN);
  assert.ok((d.schmiedekiste?.erz ?? 0) > 0);
  assert.equal(d.truhe?.erz ?? 0, 0, 'nicht mehr in die Farmtruhe');
  const vorher = d.schmiedekiste.erz;
  d.arbeiter.knecht.pause = true;
  arbeiterTick(d, {}, 30 * MIN);
  assert.equal(d.schmiedekiste.erz, vorher);
  inTruhe(d, 'weizen', 2);
  assert.ok(lagerStopps(d, 30 * MIN).some((s) => s.art === 'truhe'), 'die Farmtruhe ist auch ein Stopp');
});

test('Der Runenstein steht von Anfang an neben dem Haus und kommt nur einmal', () => {
  const d = neuesDorf(0);
  assert.equal(d.objekte.filter((o) => o.art === 'runenstein').length, 1);
  assert.equal(runensteinSetzen(d), false);
});

test('Erste Schritte: Ziele der Reihe nach, mehrere auf einmal, jedes nur einmal', async () => {
  const { schrittPruefen, naechsterSchritt } = await import('../src/dorf/schritte.js');
  const d = neuesDorf(0);
  assert.equal(naechsterSchritt(d).id, 'saeen');
  assert.deepEqual(schrittPruefen(d), []);
  let n = 0;
  for (const o of d.objekte) if (o.art === 'feld' && n < 4) { o.saat = 'saat_weizen'; n++; }
  d.verkauft = 50;
  assert.deepEqual(schrittPruefen(d).map((s) => s.id), ['saeen', 'verkaufen']);
  assert.deepEqual(schrittPruefen(d), []);
});
