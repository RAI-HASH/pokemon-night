// Der Schmücker: stellt in jede Außenkarte Zierde, die zum Volk und zum Ort passt (Daten: data/maps/zierde.js).
// Zufluchten bekommen einen Brunnen in der Mitte und ein eigenes Thema, die Wildnis weniger und Wilderes.
// Ein Stück steht nur dort, wo alle acht Felder ringsum frei sind und kein anderes Stück direkt daneben steht:
// so kann man immer außen herum laufen, und kein Weg wird zugebaut. Gleiche Karte = gleiche Zierde (fester Zufall).

import { MITTE, ORT_THEMEN, WILD, HOEHLE, DICHTE, BOEDEN, HOEHLEN_BODEN } from '../../data/maps/zierde.js';
import { freiePlaetze, verteile } from './platz.js';
import { volkVon, istVerlassen } from './kartenstil.js';
import { weltVon } from '../abenteuer/welt.js';
import { hash01 } from '../systems/zeit/zeit.js';
import { PROLOG_NACHT } from '../../data/story/geschichte.js';

/** Felder, an denen nichts stehen soll: Figuren (mit Abstand 2), Szenen, Bosse, Ankunftspunkte. */
function sperren(map) {
  const b = new Set();
  const um = (x, y, r) => { for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) b.add(`${x + dx},${y + dy}`); };
  for (const n of map.npcs ?? []) um(n.x, n.y, 2);
  for (const k of [...Object.keys(map.interact ?? {}), ...Object.keys(map.hidden ?? {})]) { const [x, y] = k.split(',').map(Number); um(x, y, 1); }
  for (const w of Object.values(map.warps ?? {})) if (w.map === map.id) um(w.x, w.y, 1);
  for (const e of map.events ?? []) {
    const a = e.area ?? e.at;
    if (Array.isArray(a)) a.forEach(([x, y]) => um(x, y, 1));
    else if (a && typeof a === 'object' && 'x' in a && (a.w ?? 1) * (a.h ?? 1) <= 60) for (let dx = 0; dx < (a.w ?? 1); dx++) for (let dy = 0; dy < (a.h ?? 1); dy++) b.add(`${a.x + dx},${a.y + dy}`);
  }
  if (map.boss) um(map.boss.x, map.boss.y, 3);
  for (const g of map.gegner ?? []) if (Number.isFinite(g?.x)) um(g.x, g.y, 1);   // Dungeons: Gegner an festen Plätzen
  if (PROLOG_NACHT.karte === map.id) for (const [, x, y] of PROLOG_NACHT.gegner) um(x, y, 1);   // Skelette der Prolog-Nacht
  for (const p of [map.spawn, map.fly, map.ankunft && { x: map.ankunft[0], y: map.ankunft[1] }].filter(Boolean)) um(p.x, p.y, 1);
  return b;
}

/** Wählt nach Anteilen aus einer Liste [[Zeichen, Anteil], ...]. */
const ziehe = (liste, z) => {
  const summe = liste.reduce((a, [, n]) => a + n, 0);
  let t = z * summe;
  for (const [c, n] of liste) { t -= n; if (t < 0) return c; }
  return liste[0][0];
};

/** Schmückt eine Außenkarte. Gibt { map, thema, gestellt } zurück (gestellt = Anzahl der neuen Stücke). */
export function schmuecke(map, nr = null) {
  const w = weltVon(map.id);
  if (!w || map.indoor && !map.cave || map.dg || map.dorf || map.dungeon || /^arena|^liga/.test(map.id)) return { map, thema: null, gestellt: 0 };
  const hoehle = !!map.cave;
  const volk = volkVon(map.id) ?? 'mensch';
  const ort = !hoehle && (w.art === 'zuflucht' || w.art === 'aussenposten');
  const verlassen = istVerlassen(map.id);
  const breite = map.rows[0].length, hoehe = map.rows.length;
  const z = (n) => hash01(`zierde:${map.id}`, n);

  let thema = null, liste;
  if (ort) {
    const themen = ORT_THEMEN[volk] ?? ORT_THEMEN.mensch;
    thema = themen[(nr ?? Math.floor(z(1) * themen.length)) % themen.length];   // nr: reihum, damit Nachbarorte verschieden sind
    liste = thema.zierde;
  } else if (hoehle) liste = verlassen ? HOEHLE.verlassen : (HOEHLE[volk] ?? HOEHLE.mensch);
  else liste = verlassen ? WILD.verlassen : (WILD[volk] ?? WILD.mensch);

  const boeden = hoehle ? HOEHLEN_BODEN : BOEDEN;
  const gesperrt = sperren(map);                                    // einmal rechnen, zweimal nutzen
  const plaetze = freiePlaetze(map, gesperrt, { rand: 7, begegnungOk: hoehle || ort }).filter(([x, y]) => boeden.includes(map.rows[y][x]));
  const dorfig = !ort && !hoehle && map.rows.some((r) => /[YyRBNG]/.test(r));   // Kampfkarte mit Häusern: wie ein Ort schmücken
  const anzahl = Math.floor(breite * hoehe / (ort || dorfig ? DICHTE.ort : hoehle ? DICHTE.hoehle : DICHTE.wild));
  const gewaehlt = [];
  // Mitte: der Platz, der der Kartenmitte am nächsten liegt, bekommt den Brunnen (groß: 3x3, wenn ringsum Platz ist)
  if (ort && MITTE[volk] && plaetze.length) {
    const [mx, my] = [breite / 2, hoehe / 2];
    const nah = (a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my);
    const [gross, klein] = MITTE[volk];
    if (gross === 'Φ') {
      const frei = new Set(freiePlaetze(map, gesperrt, { wegOk: true }).map(([x, y]) => `${x},${y}`));
      const block = (x, y) => [-1, 0, 1].every((dx) => [-1, 0, 1].every((dy) => frei.has(`${x + dx},${y + dy}`)));
      const mitte = [...frei].map((k) => k.split(',').map(Number)).filter(([x, y]) => block(x, y)).sort(nah)[0];
      if (mitte) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) gewaehlt.push([mitte[0] + dx, mitte[1] + dy, 'Φ']);
    }
    if (!gewaehlt.length) gewaehlt.push([...[...plaetze].sort(nah)[0], gross === 'Φ' ? klein : gross]);
  }
  const rest = verteile(plaetze.filter(([x, y]) => !gewaehlt.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3)), anzahl, 3)
    .filter(([x, y]) => gewaehlt.every(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) >= 2));
  const zeichen = { ork: 'ω', elben: 'λ', zwerge: 'β' }[volk];       // das erste Stück zeigt sofort, wer hier wohnt
  rest.forEach(([x, y], i) => gewaehlt.push([x, y, i === 0 && dorfig && zeichen ? zeichen : ziehe(liste, z(10 + i))]));
  if (!gewaehlt.length) return { map, thema: thema?.name ?? null, gestellt: 0 };

  const rows = map.rows.map((r) => [...r]);
  for (const [x, y, c] of gewaehlt) rows[y][x] = c;
  return { map: { ...map, rows: rows.map((r) => r.join('')), zierde: thema?.name ?? null }, thema: thema?.name ?? null, gestellt: gewaehlt.length };
}

/** Schmückt alle Außenkarten. Gibt { id: Thema } für die Orte zurück (für Tests und Bericht). */
export function schmueckeAlle(MAPS) {
  const themen = {};
  const zaehler = {};
  for (const id of Object.keys(MAPS).sort()) {
    const w = weltVon(id);
    const istOrt = w && (w.art === 'zuflucht' || w.art === 'aussenposten');
    const volk = volkVon(id) ?? 'mensch';
    const nr = istOrt ? (zaehler[volk] = (zaehler[volk] ?? -1) + 1) : null;
    const { map, thema, gestellt } = schmuecke(MAPS[id], nr);
    if (gestellt) MAPS[id] = map;
    if (thema) themen[id] = thema;
  }
  return themen;
}
