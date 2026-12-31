// Baut aus den Akten II–IX (data/story/akte.js) Szenen, Story-Bosse und Akt-Fortschritt für data/maps/index.js.
// Jeder Schritt wartet auf den vorigen (Merker ev_<id>), der Boss auf den letzten Schritt, das Akt-Ende auf den Boss.

import { AKTE } from '../../data/story/akte.js';
import { ROEMISCH, SPRECHER } from '../../data/story/filme.js';

const GANZE_KARTE = { x: -9999, y: -9999, w: 99999, h: 99999 };   // bleibt die ganze Karte, auch wenn verlängerte Routen alles verschieben

/**
 * Kleine Filmsequenz zu einem Schritt: Der erste Schritt eines Akts zeigt den Akt-Titel (Kinobalken, goldene Schrift),
 * vor dem Boss bebt die Erde und ein Ausrufezeichen springt dir über den Kopf. Sonst nur Text (null).
 */
export function filmFuerSchritt(a, i, bossHier) {
  const titel = i === 0 ? [{ titel: `Akt ${ROEMISCH[a.akt] ?? a.akt}`, unter: a.name, dauer: 3.2 }] : [];
  const boss = bossHier ? [                                               // der Boss steigt vor dir aus dem Boden, dann beginnt der Kampf
    { erscheine: 'boss', art: 'boss', bei: [0, -3], dir: 'down', dauer: 1.4, zugleich: true }, { beben: 0.9, zugleich: true }, { ton: 'boss' },
    { emote: 'ich', zeichen: '!' }, { warte: 0.6 }, { weg: 'boss', rauch: true }] : [];
  const wer = s(a, i).map((l) => l.split('|')).find((t) => t.length > 1)?.[0];
  const look = SPRECHER[wer];                                              // wer spricht, kommt zu dir gelaufen
  const kommt = look ? [{ figur: 'sp', look, bei: [3, 0], dir: 'left' }, { geh: 'sp', bei: [1, 0], tempo: 2.6 }, { dreh: 'sp', zu: 'ich' }, { emote: 'sp', zeichen: wer === 'Hallmar' ? '…' : '!' }] : [];
  const geht = look ? [{ geh: 'sp', bei: [4, 0], tempo: 3 }, { weg: 'sp' }] : [];
  if (!titel.length && !boss.length && !look) return null;
  return [...titel, ...kommt, { sag: s(a, i) }, ...geht, ...boss];
}
const s = (a, i) => a.schritte[i].lines;

export function akteBauen(akte = AKTE) {
  const events = {}, bossOrte = {}, bosse = {};
  const dazu = (karte, ev) => (events[karte] ??= []).push(ev);
  for (const a of akte) {
    let vorher = a.start;
    a.schritte.forEach((s, i) => {
      const bossHier = i === a.schritte.length - 1 && s.karte === a.boss.karte;   // Boss auf derselben Karte: gleich nach der Szene erscheinen lassen
      dazu(s.karte, { id: s.id, area: GANZE_KARTE, requires: { flag: vorher }, lines: s.lines, ...(i === 0 ? { akt: a.akt } : {}), ...(bossHier ? { danach: 'gegner' } : {}), film: filmFuerSchritt(a, i, bossHier) });
      vorher = `ev_${s.id}`;
    });
    const b = a.boss;
    bossOrte[b.karte] = { flag: b.flag, name: b.name, nach: vorher, ...(b.treffer ? { treffer: b.treffer } : {}) };   // ohne x/y: steht am Platz, der am weitesten von den Türen weg ist
    bosse[b.flag] = { strophe: b.strophe, muenzen: b.muenzen, gibt: b.gibt, waffe: b.waffe, text: b.text };
    dazu(a.ende.karte, { id: a.ende.id, area: GANZE_KARTE, requires: { flag: b.flag }, lines: a.ende.lines, akt: a.akt + 1 });
  }
  return { events, bossOrte, bosse };
}
