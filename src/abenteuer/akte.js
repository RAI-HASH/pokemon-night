// Baut aus den Akten II–IX (data/story/akte.js) Szenen, Story-Bosse und Akt-Fortschritt für data/maps/index.js.
// Jeder Schritt wartet auf den vorigen (Merker ev_<id>), der Boss auf den letzten Schritt, das Akt-Ende auf den Boss.

import { AKTE } from '../../data/story/akte.js';

const GANZE_KARTE = { x: 0, y: 0, w: 99, h: 99 };

export function akteBauen(akte = AKTE) {
  const events = {}, bossOrte = {}, bosse = {};
  const dazu = (karte, ev) => (events[karte] ??= []).push(ev);
  for (const a of akte) {
    let vorher = a.start;
    a.schritte.forEach((s, i) => {
      dazu(s.karte, { id: s.id, area: GANZE_KARTE, requires: { flag: vorher }, lines: s.lines, ...(i === 0 ? { akt: a.akt } : {}) });
      vorher = `ev_${s.id}`;
    });
    const b = a.boss;
    bossOrte[b.karte] = { flag: b.flag, name: b.name, nach: vorher };   // ohne x/y: steht am Platz, der am weitesten von den Türen weg ist
    bosse[b.flag] = { strophe: b.strophe, muenzen: b.muenzen, gibt: b.gibt, text: b.text };
    dazu(a.ende.karte, { id: a.ende.id, area: GANZE_KARTE, requires: { flag: b.flag }, lines: a.ende.lines, akt: a.akt + 1 });
  }
  return { events, bossOrte, bosse };
}
