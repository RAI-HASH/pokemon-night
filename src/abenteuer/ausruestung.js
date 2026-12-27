// Pausemenü „Ausrüstung“: Rüstungsteile (Kopf, Brust, Amulett) anlegen und ablegen, dazu die Waffe ansehen.
// Daten: data/abenteuer/ruestung.js. Wirkung: src/abenteuer/ruestung.js (werte).

import { RUESTUNG, PLAETZE } from '../../data/abenteuer/ruestung.js';
import { WAFFEN, SELTENHEIT } from '../../data/abenteuer/waffen.js';
import { teileFuer, ruestungAnwenden, werte } from './ruestung.js';
import { ausgeruestet, waffenText } from './waffenwahl.js';

const stern = (s) => SELTENHEIT[s]?.name ?? '';

/** Übersicht: Waffe und die drei Plätze. */
export function ausruestungMenue(g, start = 0) {
  const f = g.flags;
  const kl = f.klasse === 'magier' ? 'magier' : 'krieger';
  const w = WAFFEN[ausgeruestet(f, kl)];
  const ws = werte(f);
  const summe = [ws.herzen ? `+${ws.herzen / 2} Herzen` : '', ws.staerke ? `+${ws.staerke} Schaden` : '', ws.schutz ? `${Math.round(ws.schutz * 100)} % Abwehr` : '', ws.tempo ? `+${Math.round(ws.tempo * 100)} % Tempo` : '', ws.gier ? `+${Math.round(ws.gier * 100)} % Münzen` : '', ws.heil ? 'heilt sich' : '', ws.dornen ? 'Dornen' : ''].filter(Boolean).join(' · ');
  const rows = [
    { label: `Waffe: ${w?.name ?? '-'}`, info: true, right: stern(w?.selten), hinweis: `${w ? waffenText(w) : ''}  (wechseln im Waffenhaus)` },
    ...Object.entries(PLAETZE).map(([platz, nam]) => {
      const id = f.ruestung?.[platz];
      const r = RUESTUNG[id];
      return { label: `${nam}: ${r?.name ?? '— leer —'}`, platz, right: r ? stern(r.selten) : `${teileFuer(f, platz).length} da`, hinweis: r?.text ?? 'Rüstung findest du in den Truhen des Dungeons.' };
    }),
  ];
  g.auswahl.open({
    title: 'Ausrüstung',
    rows,
    start,
    footer: summe || 'Noch keine Rüstung angelegt.',
    onWahl: (row, i) => { if (row.info) { ausruestungMenue(g, i); return; } platzMenue(g, row.platz, i); },
  });
}

/** Ein Platz: gefundene Teile anlegen, nochmal tippen = ablegen. */
function platzMenue(g, platz, zurueck) {
  const f = g.flags;
  const teile = teileFuer(f, platz);
  const rows = teile.map((id) => ({ label: `${f.ruestung?.[platz] === id ? '▶ ' : ''}${RUESTUNG[id].name}`, id, right: stern(RUESTUNG[id].selten), hinweis: RUESTUNG[id].text }));
  if (!rows.length) rows.push({ label: 'Noch nichts gefunden.', leer: true, hinweis: 'Rüstung liegt in den Truhen hinter den Dämonentoren.' });
  g.auswahl.open({
    title: PLAETZE[platz],
    rows,
    footer: 'Antippen = anlegen, nochmal = ablegen',
    onWahl: (row) => {
      if (!row.leer) {
        f.ruestung ??= {};
        f.ruestung[platz] = f.ruestung[platz] === row.id ? null : row.id;
        ruestungAnwenden(f);
        g.save();
      }
      ausruestungMenue(g, zurueck);
    },
    onZurueck: () => ausruestungMenue(g, zurueck),
  });
}
