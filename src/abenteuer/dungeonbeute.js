// Beute im Dungeon der zehn Kammern: viele Münzen (Hauptsache!), Edelsteine, Waffen und Rüstung.
// Reine Funktionen, damit sie sich testen lassen. Daten: data/abenteuer/waffen.js, data/abenteuer/ruestung.js.

import { WAFFEN, DUNGEON_WAFFEN } from '../../data/abenteuer/waffen.js';
import { RUESTUNG } from '../../data/abenteuer/ruestung.js';

const STEINE = [['edel_topas', 30], ['edel_rubin', 22], ['edel_smaragd', 22], ['edel_saphir', 18], ['edel_amethyst', 12], ['edel_sternsplitter', 2]];

/** Welche Seltenheit (4 episch, 5 legendär, 6 exotisch) für Kammer n? Weiter oben = besser. */
export function seltenheitFuer(n, rnd, boss = null) {
  const r = rnd();
  if (boss === 'daemonenfuerst') return r < 0.45 ? 6 : 5;
  if (boss) return r < 0.08 ? 6 : r < 0.5 ? 5 : 4;
  const exo = n >= 8 ? 0.06 : n >= 6 ? 0.03 : 0;
  const leg = 0.08 + n * 0.035;
  return r < exo ? 6 : r < exo + leg ? 5 : 4;
}

/** Eine Waffe oder ein Rüstungsteil dieser Seltenheit, am liebsten eines, das man noch nicht hat (und für die eigene Klasse). */
function waehle(liste, hat, rnd, eigene = () => true) {
  let topf = liste.filter((id) => !hat(id));
  if (!topf.length) topf = liste;
  const passend = topf.filter(eigene);
  if (passend.length && rnd() < 0.65) topf = passend;
  return topf[Math.floor(rnd() * topf.length)] ?? null;
}

/**
 * Inhalt einer Schatztruhe hinter dem Dämonentor von Kammer n.
 * @returns {{ muenzen:number, items:Object<string,number>, waffe:string|null, ruestung:string|null, selten:number|null }}
 */
export function kammerBeute(n, flags, rnd = Math.random, boss = null) {
  const kl = flags.klasse === 'magier' ? 'magier' : 'krieger';
  const muenzen = boss === 'daemonenfuerst' ? 2500 + Math.round(rnd() * 1000)
    : boss ? 900 + Math.round(rnd() * 400)
      : 80 + n * 45 + Math.round(rnd() * (40 + n * 10));
  const items = {};
  const anzahl = 1 + Math.floor(n / 3) + (boss ? 3 : 0);
  const summe = STEINE.reduce((s, [, w]) => s + w, 0);
  for (let i = 0; i < anzahl; i++) {
    let r = rnd() * summe;
    for (const [id, w] of STEINE) { r -= w; if (r < 0) { items[id] = (items[id] ?? 0) + 1; break; } }
  }
  if (boss === 'daemonenfuerst' || n >= 10) items.edel_sternsplitter = Math.max(1, items.edel_sternsplitter ?? 0);   // letzte Kammer: immer ein Sternsplitter
  const waffeChance = boss ? 1 : 0.12 + n * 0.035;
  const ruestChance = boss === 'daemonenfuerst' ? 0.7 : boss ? 0.45 : 0.06 + n * 0.025;
  let waffe = null, ruestung = null, selten = null;
  if (rnd() < waffeChance) {
    selten = seltenheitFuer(n, rnd, boss);
    waffe = waehle(DUNGEON_WAFFEN.filter((id) => WAFFEN[id].selten === selten), (id) => !!flags.waffen?.[id], rnd, (id) => WAFFEN[id].klasse === kl);
  }
  if (rnd() < ruestChance) {
    const s = seltenheitFuer(n, rnd, boss);
    selten = Math.max(selten ?? 0, s);
    ruestung = waehle(Object.keys(RUESTUNG).filter((id) => RUESTUNG[id].selten === s), (id) => !!flags.ruestungen?.[id], rnd);
  }
  return { muenzen, items, waffe, ruestung, selten };
}
