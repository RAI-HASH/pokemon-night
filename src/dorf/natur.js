// Mehr Leben im Dorf (reine Logik): Jahreszeiten, Angeln und Sammelbuch. Daten: data/dorf/natur.js.

import { SAISONS, FISCHE, NEUER_FISCH_ANSEHEN } from '../../data/dorf/natur.js';
import { SAATEN } from '../../data/dorf/bauplaene.js';

/** Jahreszeit nach dem Monat: fruehling, sommer, herbst oder winter. */
export function saisonVon(datum = new Date()) {
  const m = datum.getMonth() + 1;
  return Object.keys(SAISONS).find((k) => SAISONS[k].monate.includes(m));
}

/** Darf man diese Saat jetzt kaufen? (Jahreszeiten-Saat nur in ihrer Jahreszeit.) */
export function saatJetzt(id, saison) {
  return !SAATEN[id]?.saison || SAATEN[id].saison === saison;
}

/** Am Strand ist Meer, sonst Teich oder See. */
export function wasserOrt(x, y) {
  return y >= 24 && x < 30 ? 'meer' : 'teich';
}

/** Welche Fische beißen hier und jetzt an? */
export function fischeHier(ort, saison, phase) {
  return Object.entries(FISCHE).filter(([, f]) => f.ort === ort && (!f.saison || f.saison.includes(saison)) && (!f.zeit || f.zeit.includes(phase))).map(([id]) => id);
}

/** Ein Fisch beißt an: nach Häufigkeit gewürfelt. */
export function fischFangen(ort, saison, phase, zufall = Math.random) {
  const ids = fischeHier(ort, saison, phase);
  const summe = ids.reduce((a, id) => a + FISCHE[id].chance, 0);
  let w = zufall() * summe;
  for (const id of ids) { w -= FISCHE[id].chance; if (w < 0) return id; }
  return ids[ids.length - 1];
}

/** Wie groß ist der Fang? (Zentimeter, große sind seltener.) */
export function fischGroesse(id, zufall = Math.random) {
  const [a, b] = FISCHE[id].cm;
  return Math.round(a + (b - a) * zufall() ** 1.6);
}

/** Ins Sammelbuch: zählt mit, merkt den größten. Neue Art: Ansehen fürs Dorf. Gibt { neu, rekord } zurück. */
export function insSammelbuch(dorf, id, cm) {
  dorf.fische ??= {};
  const e = dorf.fische[id];
  if (!e) {
    dorf.fische[id] = { n: 1, cm };
    dorf.ruhm = (dorf.ruhm ?? 0) + NEUER_FISCH_ANSEHEN;
    return { neu: true, rekord: true };
  }
  e.n += 1;
  const rekord = cm > e.cm;
  if (rekord) e.cm = cm;
  return { neu: false, rekord };
}

/** Für das Sammelbuch: wo und wann man einen Fisch findet. */
export function fischHinweis(id) {
  const f = FISCHE[id];
  const teile = [f.ort === 'meer' ? 'am Meer' : 'im Teich'];
  if (f.saison) teile.push(`im ${f.saison.map((s) => SAISONS[s].name).join(' und ')}`);
  if (f.zeit) teile.push(f.zeit.includes('tag') ? 'tagsüber' : f.zeit.length > 1 ? 'abends und nachts' : 'nachts');
  return teile.join(', ');
}
