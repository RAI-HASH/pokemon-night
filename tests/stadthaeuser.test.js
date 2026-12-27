// Volle Städte: zusätzliche Häuser mit Rollen (data/maps/stadthaeuser.js, src/world/verdichten.js, src/world/hausbau.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, STADTHAEUSER_FEHLEND } from '../data/maps/index.js';
import { STADTHAEUSER } from '../data/maps/stadthaeuser.js';
import { BUECHER } from '../data/story/buecher.js';
import { ITEMS } from '../data/items/items.js';
import { baueHaus } from '../src/world/hausbau.js';

const neu = Object.values(MAPS).filter((m) => /_(wohn|sammler|bibliothek|gasthof)\d+$/.test(m.id));

test('Die meisten geplanten Häuser passen in die Städte, jede Stadt mit Bauplatz bekommt welche', () => {
  const geplant = Object.values(STADTHAEUSER).flat().length;
  assert.ok(neu.length >= 28, `nur ${neu.length} von ${geplant} Häusern gebaut`);
  const mitHaus = new Set(neu.map((m) => m.id.replace(/_(wohn|sammler|bibliothek|gasthof)\d+$/, '')));
  assert.ok(mitHaus.size >= 12, `nur ${mitHaus.size} Städte bekommen neue Häuser`);
  for (const [id, rest] of Object.entries(STADTHAEUSER_FEHLEND)) assert.ok(MAPS[id], `${id} gibt es nicht`), assert.ok(rest.length <= STADTHAEUSER[id].length);
});

test('Jedes neue Haus hat draußen eine Tür, und die Tür drinnen führt genau dorthin zurück', () => {
  for (const raum of neu) {
    const stadt = Object.values(MAPS).find((m) => Object.values(m.warps ?? {}).some((w) => w.map === raum.id));
    assert.ok(stadt, `${raum.id}: keine Tür von draußen`);
    const [tuer] = Object.entries(stadt.warps).find(([, w]) => w.map === raum.id);
    const [tx, ty] = tuer.split(',').map(Number);
    assert.equal(stadt.rows[ty][tx], 'D', `${raum.id}: Tür draußen ist kein Türfeld`);
    for (const w of Object.values(raum.warps)) assert.deepEqual([w.map, w.x, w.y], [stadt.id, tx, ty + 1], `${raum.id}: Rückweg`);
  }
});

test('Bibliotheken: man kann Bücher lesen, und jedes Buch steht in mindestens einer Bibliothek', () => {
  const bib = neu.filter((m) => m.id.includes('_bibliothek'));
  assert.ok(bib.length >= 3, `nur ${bib.length} Bibliotheken`);
  const gelesen = new Set();
  for (const m of bib) {
    const buecher = Object.values(m.interact).filter((t) => Array.isArray(t) && t[0].startsWith('Ein Buch:'));
    assert.ok(buecher.length >= 10, `${m.id}: nur ${buecher.length} Bücher`);
    for (const t of buecher) gelesen.add(t[0]);
  }
  for (const b of BUECHER) {
    assert.ok(gelesen.has(`Ein Buch: ${b.titel}`), `Buch ${b.id} steht in keiner Bibliothek`);
    for (const s of b.seiten) assert.ok(s.length <= 96, `Buch ${b.id}: Zeile zu lang (${s.length})`);
  }
});

test('Gasthof: am Tresen kann man sich ausruhen, der Wirt steht dahinter', () => {
  const gh = neu.filter((m) => m.id.includes('_gasthof'));
  assert.ok(gh.length >= 5, `nur ${gh.length} Gasthöfe`);
  for (const m of gh) {
    const wirt = m.npcs.find((n) => n.theke);
    assert.ok(wirt, `${m.id}: kein Wirt`);
    assert.ok(m.interact[`${wirt.x},${wirt.y + 1}`]?.gasthof, `${m.id}: Tresen vor dem Wirt ruht nicht aus`);
  }
});

test('Sammler: Auftrag mit Gegenstand, den es gibt, und Belohnung', () => {
  const sa = neu.filter((m) => m.id.includes('_sammler'));
  assert.ok(sa.length >= 8, `nur ${sa.length} Sammler`);
  const merker = new Set();
  for (const m of sa) {
    const q = m.npcs.find((n) => n.quest)?.quest;
    assert.ok(q, `${m.id}: kein Auftrag`);
    assert.ok(ITEMS[q.needs], `${m.id}: ${q.needs} gibt es nicht`);
    assert.ok(ITEMS[q.reward.item], `${m.id}: Belohnung ${q.reward.item} gibt es nicht`);
    assert.ok(!merker.has(q.sets), `${m.id}: Merker doppelt`);
    merker.add(q.sets);
  }
});

test('Grundrisse: Ankunft liegt frei über der Fußmatte, alle Zeilen gleich lang', () => {
  for (const rolle of ['wohn', 'bibliothek', 'gasthof', 'sammler']) for (let nr = 0; nr < 3; nr++) {
    const r = baueHaus(rolle, { id: `probe_${rolle}${nr}`, ort: 'Probe', back: { map: 'startdorf', x: 1, y: 1, dir: 'down' }, nr });
    assert.ok(r.rows.every((z) => z.length === r.rows[0].length), `${rolle}: Zeilen ungleich`);
    assert.ok(['_', 'x'].includes(r.rows[r.eingang.y][r.eingang.x]), `${rolle} ${nr}: Ankunft nicht auf Boden`);
    for (const n of r.npcs) assert.ok(['_', 'x'].includes(r.rows[n.y][n.x]), `${rolle} ${nr}: Figur ${n.x},${n.y} steht auf ${r.rows[n.y][n.x]}`);
  }
});

test('Routen: Rasthäuser mit Bett zum Ausruhen, versteckte Funde auf den Wildnis-Wegen', async () => {
  const { ROUTENHAEUSER_FEHLEND } = await import('../data/maps/index.js');
  const rast = Object.values(MAPS).filter((m) => /_rast\d+$/.test(m.id));
  assert.ok(rast.length >= 6, `nur ${rast.length} Rasthäuser`);
  for (const m of rast) assert.ok(Object.values(m.interact).some((e) => e?.gasthof), `${m.id}: kein Bett zum Ausruhen`);
  assert.ok(Object.keys(ROUTENHAEUSER_FEHLEND).length <= 5);
  const ids = new Set();
  for (const w of ['moosweg', 'klippenpfad', 'geroellsteig', 'schilfpfad', 'glutsteig', 'eiswindweg', 'sternenpfad']) {
    const h = Object.values(MAPS[w].hidden ?? {});
    assert.ok(h.length >= 1, `${w}: nichts versteckt`);
    for (const f of h) { assert.ok(ITEMS[f.item], `${w}: ${f.item} gibt es nicht`); assert.ok(!ids.has(f.id)); ids.add(f.id); }
  }
});

test('Hinterhaus: Hintertür führt in einen Garten mit Fundstück, und vom Garten zurück ins Haus', () => {
  const hh = Object.values(MAPS).filter((m) => /_hinterhaus\d+$/.test(m.id));
  assert.ok(hh.length >= 2, `nur ${hh.length} Hinterhäuser`);
  for (const h of hh) {
    const hinten = Object.entries(h.warps).find(([, w]) => w.map.endsWith('_garten'));
    assert.ok(hinten, `${h.id}: keine Hintertür`);
    const garten = MAPS[hinten[1].map];
    assert.ok(garten, `${h.id}: Garten fehlt`);
    const zurueck = Object.values(garten.warps).find((w) => w.map === h.id);
    assert.ok(zurueck && h.rows[zurueck.y][zurueck.x] !== 'X', `${garten.id}: Rückweg landet nicht vor der Hintertür`);
    const fund = Object.values(garten.interact).find((e) => e.item);
    assert.ok(fund && ITEMS[fund.item], `${garten.id}: kein Fundstück`);
  }
});

test('Dörfer: fast jedes Dorf bekommt mindestens ein neues Haus', async () => {
  const { DORFHAEUSER } = await import('../data/maps/stadthaeuser.js');
  const doerfer = Object.keys(DORFHAEUSER);
  const mit = doerfer.filter((d) => Object.keys(MAPS).some((k) => k.startsWith(`${d}_`) && /_(wohn|sammler)\d+$/.test(k)));
  assert.ok(mit.length >= doerfer.length - 3, `nur ${mit.length} von ${doerfer.length} Dörfern`);
});
