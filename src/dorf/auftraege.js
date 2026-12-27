// Auftragstafel: Aufträge ausdenken, jeden Tag neu aufhängen, liefern. Ohne Zeichnen (tests/auftraege.test.js).
//
// dorf.auftraege = { tag: '2026-12-27', n: Zähler, liste: [Auftrag | { leer: true, ab: Zeitpunkt }] }
// Auftrag = { id, wer, text, will: { weizen: 4, ... }, muenzen, ruhm, plan? }

import { DORF_ITEMS, BAUPLAENE, REZEPTE, TIERE } from '../../data/dorf/bauplaene.js';
import { LEUTE, WUENSCHE, AUFTRAEGE_OFFEN, NACHSCHUB_MIN, PLAN_CHANCE } from '../../data/dorf/auftraege.js';

const MIN = 60000;
const LAND_WARE = { holz: 'wald', muschel: 'strand', kristall: 'berg' };

/** Kann das Dorf diese Ware gerade überhaupt herstellen? (Ei nur mit Hühnerstall, Brot nur mit Bäckerei, Holz nur mit Waldstück ...) */
export function machbar(dorf, id, tiefe = 0) {
  const hat = (art) => (dorf.objekte ?? []).some((o) => o.art === art);
  const rezept = REZEPTE[id];
  if (rezept) return tiefe < 4 && hat(rezept.ort) && Object.keys(rezept.aus).every((z) => machbar(dorf, z, tiefe + 1));
  const stall = Object.keys(TIERE).find((art) => TIERE[art].ware === id);
  if (stall) return hat(stall);
  if (LAND_WARE[id]) return !!dorf.land?.[LAND_WARE[id]];
  return true;
}

/** Datum als Text, z. B. '2026-12-27'. */
export function tagVon(now = Date.now()) {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Besondere Baupläne, die man noch nicht hat. */
export function offenePlaene(dorf) {
  const schon = new Set([...(dorf.plaene ?? []), ...(dorf.auftraege?.liste ?? []).map((a) => a.plan).filter(Boolean)]);
  return Object.keys(BAUPLAENE).filter((art) => BAUPLAENE[art].plan && !BAUPLAENE[art].projekt && !BAUPLAENE[art].abenteuer && !schon.has(art));
}

/** Denkt sich einen Auftrag aus, passend zur Dorfstufe. */
export function neuerAuftrag(dorf, stufe, zufall = Math.random) {
  const a = dorf.auftraege;
  const alle = Object.keys(WUENSCHE).filter((id) => WUENSCHE[id] <= stufe);
  const moeglich = alle.filter((id) => machbar(dorf, id));            // keine unmöglichen Wünsche am Anfang
  const pool = moeglich.length >= 2 ? moeglich : alle;
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const sorten = 1 + Math.floor(zufall() * Math.min(3, 1 + stufe / 2));
  const ziel = (60 + stufe * 70) * (0.7 + zufall() * 0.6);          // so viele Münzen sind die Waren etwa wert
  const will = {};
  for (const id of pool.slice(0, sorten)) will[id] = Math.min(20, Math.max(1, Math.round(ziel / sorten / DORF_ITEMS[id].wert)));
  const wert = Object.entries(will).reduce((s, [id, n]) => s + n * DORF_ITEMS[id].wert, 0);
  const leute = LEUTE[Math.floor(zufall() * LEUTE.length)];
  const auftrag = {
    id: `a${(a.n = (a.n ?? 0) + 1)}`,
    wer: leute.name,
    text: leute.text,
    will,
    muenzen: Math.round((wert * (stufe >= 5 ? 1.9 : 1.6)) / 5) * 5,
    ruhm: 4 + Math.round(wert / 30),
  };
  const plaene = offenePlaene(dorf);
  if (plaene.length && zufall() < PLAN_CHANCE) auftrag.plan = plaene[Math.floor(zufall() * plaene.length)];
  return auftrag;
}

/** Hängt neue Aufträge auf: am neuen Tag alle, sonst leere Plätze, deren Wartezeit um ist. true = etwas hat sich geändert. */
export function auftraegeAuffrischen(dorf, stufe, now = Date.now(), zufall = Math.random) {
  dorf.auftraege ??= { liste: [] };
  const a = dorf.auftraege;
  const tag = tagVon(now);
  const anzahl = AUFTRAEGE_OFFEN[Math.min(AUFTRAEGE_OFFEN.length, stufe) - 1];
  let neu = false;
  if (a.tag !== tag) { a.tag = tag; a.liste = []; neu = true; }
  a.liste = a.liste.map((x) => { if (x.leer && now >= x.ab) { neu = true; return neuerAuftrag(dorf, stufe, zufall); } return x; });
  while (a.liste.length < anzahl) { a.liste.push(neuerAuftrag(dorf, stufe, zufall)); neu = true; }
  return neu;
}

/** Was fehlt für diesen Auftrag? (Beutel und Farmtruhe zusammen) [] = alles da. */
export function fehltFuer(auftrag, items, truhe = {}) {
  return Object.entries(auftrag.will).filter(([id, n]) => (items[id] ?? 0) + (truhe[id] ?? 0) < n).map(([id, n]) => ({ id, n: n - (items[id] ?? 0) - (truhe[id] ?? 0) }));
}

/**
 * Liefert Auftrag Nummer i: nimmt die Waren (zuerst aus der Farmtruhe, dann aus dem Beutel), gibt Ansehen und den Bauplan.
 * Die Münzen gibt das Spiel. Gibt den Auftrag zurück oder null, wenn etwas fehlt.
 */
export function liefere(dorf, items, i, now = Date.now()) {
  const auftrag = dorf.auftraege?.liste?.[i];
  if (!auftrag || auftrag.leer) return null;
  const truhe = dorf.truhe ?? {};
  if (fehltFuer(auftrag, items, truhe).length) return null;
  for (const [id, n] of Object.entries(auftrag.will)) {
    const ausTruhe = Math.min(n, truhe[id] ?? 0);
    if (ausTruhe) truhe[id] -= ausTruhe;
    if (n - ausTruhe) items[id] -= n - ausTruhe;
  }
  dorf.ruhm = (dorf.ruhm ?? 0) + auftrag.ruhm;
  if (auftrag.plan && !(dorf.plaene ?? []).includes(auftrag.plan)) dorf.plaene = [...(dorf.plaene ?? []), auftrag.plan];
  dorf.auftraege.liste[i] = { leer: true, ab: now + NACHSCHUB_MIN * MIN };
  dorf.auftraege.erledigt = (dorf.auftraege.erledigt ?? 0) + 1;
  return auftrag;
}

/** Einen Auftrag ablehnen: das Blatt kommt ab, bald hängt dort ein neuer (kein Lohn, keine Strafe). */
export function ablehnen(dorf, i, now = Date.now()) {
  const a = dorf.auftraege?.liste[i];
  if (!a || a.leer) return false;
  dorf.auftraege.liste[i] = { leer: true, ab: now + NACHSCHUB_MIN * MIN };
  return true;
}
