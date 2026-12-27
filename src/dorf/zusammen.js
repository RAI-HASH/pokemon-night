// Zusammen spielen im Dorf (reine Logik, ohne Bildschirm): gemeinsame Projekte, Gießen und Streicheln
// im Dorf des anderen, Geschenke, zusammen sitzen. Daten: data/dorf/zusammen.js.
//
// Sicherheit: Jeder ändert nur sein eigenes Dorf. Hilfe und Geschenke reisen als Nachricht (Tabelle "nachrichten")
// und werden erst beim Empfänger angewendet, sobald er online ist.

import { PROJEKTE, SITZE, GIESSEN_ANTEIL, ZUSAMMEN_ABSTAND } from '../../data/dorf/zusammen.js';
import { SAATEN, TIERE } from '../../data/dorf/bauplaene.js';
import { stufe, streicheln } from './dorf.js';

const MIN = 60000;

/** Wie weit ein Projekt ist: was beide zusammen schon gegeben haben. eigen/fremd = dorf.projekt der beiden. */
export function projektStand(id, eigen = {}, fremd = {}) {
  const p = PROJEKTE.find((q) => q.id === id);
  const hat = {};
  let fehlt = 0;
  for (const [item, n] of Object.entries(p.braucht)) {
    hat[item] = Math.min(n, (eigen[id]?.[item] ?? 0) + (fremd[id]?.[item] ?? 0));
    fehlt += n - hat[item];
  }
  return { projekt: p, hat, fertig: fehlt === 0 };
}

/** Das Projekt, an dem ihr gerade baut (oder null, wenn alle fertig sind). */
export function aktuellesProjekt(eigen = {}, fremd = {}) {
  return PROJEKTE.find((p) => !projektStand(p.id, eigen, fremd).fertig) ?? null;
}

/** Legt Waren zum Projekt dazu (höchstens so viele, wie noch fehlen). Gibt die gegebene Menge zurück. */
export function beitragen(dorf, items, id, item, n, fremd = {}) {
  const st = projektStand(id, dorf.projekt, fremd);
  const noch = (st.projekt.braucht[item] ?? 0) - (st.hat[item] ?? 0);
  const menge = Math.max(0, Math.min(n, noch, items[item] ?? 0));
  if (!menge) return 0;
  items[item] -= menge;
  dorf.projekt ??= {};
  dorf.projekt[id] ??= {};
  dorf.projekt[id][item] = (dorf.projekt[id][item] ?? 0) + menge;
  return menge;
}

/** Fertige Projekte: der Bauplan kommt ins eigene Dorf (bei beiden). Gibt die neu freigeschalteten Projekte zurück. */
export function projekteFreischalten(dorf, fremd = {}) {
  dorf.plaene ??= [];
  dorf.projekteFertig ??= [];
  const schon = (p) => dorf.projekteFertig.includes(p.id) || (p.plan !== false && dorf.plaene.includes(p.id));
  const neu = PROJEKTE.filter((p) => projektStand(p.id, dorf.projekt, fremd).fertig && !schon(p));
  for (const p of neu) { dorf.projekteFertig.push(p.id); if (p.plan !== false) dorf.plaene.push(p.id); }
  return neu;
}

// ---------- Hilfe im Dorf des anderen ----------

/** Kann man diesen Acker gießen? Nur, wenn etwas wächst, es noch nicht reif ist und noch nicht gegossen wurde. */
export function kannGiessen(o, now = Date.now()) {
  if (o?.art !== 'feld' || !o.saat || o.gegossen) return false;
  const s = stufe(o, now);
  return s >= 0 && s < 3;
}

/** Gießen: ein Teil der Wachszeit fällt weg. */
export function giessen(o, now = Date.now()) {
  if (!kannGiessen(o, now)) return false;
  o.seit -= SAATEN[o.saat].dauer * MIN * (o.tempo ?? 1) * GIESSEN_ANTEIL;
  o.gegossen = true;
  return true;
}

/** Was der Besucher als Hilfe verschickt (damit der Besitzer prüfen kann, ob es noch dieselbe Aussaat ist). */
export function hilfeGiessen(o) {
  return { art: 'giessen', id: o.id, saat: o.saat, seit: o.seit };
}

/**
 * Der Besitzer wendet die Hilfe seines Freundes an. hilfe: [{ art: 'giessen', id, saat, seit } | { art: 'streicheln', id, tag }].
 * Gibt zurück, was wirklich passiert ist: { gegossen, gestreichelt }.
 */
export function hilfeAnwenden(dorf, hilfe, now = Date.now()) {
  const r = { gegossen: 0, gestreichelt: 0 };
  for (const h of hilfe ?? []) {
    const o = dorf.objekte.find((x) => x.id === h?.id);
    if (!o) continue;
    if (h.art === 'giessen' && o.saat === h.saat && o.seit === h.seit && giessen(o, now)) r.gegossen++;
    if (h.art === 'streicheln' && TIERE[o.art] && typeof h.tag === 'string' && streicheln(o, h.tag)) r.gestreichelt++;
  }
  return r;
}

// ---------- Geschenke ----------

/** Geschenk annehmen: { item: menge, muenzen? }. Gibt die Liste [{ id, n }] zurück (ohne Münzen). */
export function geschenkAnnehmen(g, geschenk) {
  const liste = [];
  for (const [id, n] of Object.entries(geschenk ?? {})) {
    const menge = Math.floor(Number(n));
    if (!(menge > 0) || menge > 9999) continue;
    if (id === 'muenzen') { g.money += menge; continue; }
    g.items[id] = (g.items[id] ?? 0) + menge;
    liste.push({ id, n: menge });
  }
  return liste;
}

// ---------- Zusammen sitzen ----------

/** Wo sitzt man auf diesem Objekt? (Lagerfeuer: dort, wo man steht, mit Blick zum Feuer.) */
export function sitzPlatz(o, spieler) {
  if (!SITZE[o?.art]) return null;
  if (SITZE[o.art].daneben) return { x: spieler.x, y: spieler.y, dir: spieler.dir, am: o.id };
  return { x: o.x, y: o.y, dir: 'down', auf: o.id };
}

/** Sitzt ihr beide nah beieinander am selben Ort? ich/freund: { m, sitz: {x, y} }. */
export function zusammenSitzen(ich, freund) {
  if (!ich?.sitz || !freund?.sitz || ich.m !== freund.m) return false;
  return Math.hypot(ich.sitz.x - freund.sitz.x, ich.sitz.y - freund.sitz.y) <= ZUSAMMEN_ABSTAND;
}
