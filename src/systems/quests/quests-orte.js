// Baut die Nebenquests der neuen Orte aus data/story/quests-orte.js und data/maps/orte.js.
// Dorf: Figur mit zwei Aufgaben, Stadt: zwei Figuren mit je drei Aufgaben.
// Jede Aufgabe will Material aus der Wildnis (data/abenteuer/material.js), das Gegner fallen lassen,
// oder dass du ein paar Orte mehr kennenlernst.

import { ORTE } from '../../../data/maps/orte.js';
import { DORF_GEBER, STADT_GEBER } from '../../../data/story/quests-orte.js';
import { MATERIALIEN, FAMILIEN_MATERIAL, GEBIET_MATERIAL } from '../../../data/abenteuer/material.js';
import { WELT } from '../../../data/world/weltbuch.js';

const BELOHNUNG = { niedrig: { heiltrank: 3 }, mittel: { kraftelixier: 2 }, hoch: { lebenssaft: 2 } };
const BELOHNUNG_2 = { niedrig: { kraftelixier: 1, edel_topas: 1 }, mittel: { kraftelixier: 2, edel_smaragd: 1 }, hoch: { lebenssaft: 3, edel_amethyst: 1 } };
const STUFE = { niedrig: [1], mittel: [1, 2], hoch: [2, 3] };          // welches Material je Gegend passt
const FAMILIE = new Set(Object.values(FAMILIEN_MATERIAL).flat());   // lassen Gegner überall fallen
/** Material, das man in dieser Gegend wirklich bekommt: Gegner-Material plus das Gebietsmaterial des Ortes (nie Waffenessenz). */
const STOFF = (t, region) => {
  const ok = (id) => id !== 'waffenessenz' && (FAMILIE.has(id) || id === GEBIET_MATERIAL[region]);
  const liste = Object.keys(MATERIALIEN).filter((id) => ok(id) && STUFE[t].includes(MATERIALIEN[id].stufe));
  return liste.length ? liste : Object.keys(MATERIALIEN).filter((id) => FAMILIE.has(id));
};

const WUENSCHE = ['Bring mir {N} {A}. Die Gegner draußen lassen es fallen.', 'Ich brauche {N} {A} für meine Arbeit. Kannst du welches besorgen?', 'Ohne {N} {A} komme ich nicht weiter. Hilfst du mir?'];
const AGAIN = ['Noch keine {N} {A}? Draußen in der Wildnis findest du es.', 'Es fehlen noch {A}. Besiege ein paar Gegner, dann klappt es.'];
const DANKE = ['Das hast du gut gemacht!', 'Ich wusste, dass ich mich auf dich verlassen kann.', 'Wunderbar, genau das habe ich gebraucht.'];

const hashN = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const stoffName = (id) => MATERIALIEN[id]?.name ?? id;
const tier = (lv) => (lv <= 12 ? 'niedrig' : lv <= 35 ? 'mittel' : 'hoch');
const kurz = (ort, text) => `${ort}: ${text}`.slice(0, 40);

/** Eine Aufgabe zusammenbauen. g = Name des Auftraggebers. */
function aufgabe({ id, g, ort, titel, kind, params, problem, wunsch, again, kurzHint, lv, nr, letzte, nachher }) {
  const t = tier(lv);
  const hash = hashN(id);
  const danke = DANKE[hash % DANKE.length];
  return {
    id, title: titel, kind, ...params,
    hint: kurz(ort, kurzHint),
    ask: [`${g}|${problem}`, `${g}|${wunsch}`],
    again: [`${g}|${again}`],
    done: [`${g}|${danke}`, `${g}|Hier, nimm das als Dank.`],
    reward: { money: lv * 30 * (nr + 1), items: nr === 0 ? BELOHNUNG[t] : BELOHNUNG_2[t] },
    ...(letzte ? { after: [`${g}|${nachher}`] } : {}),
  };
}

/** Eine Folge von Aufgaben für eine Figur. spec: Liste aus Arten ('stoff', 'stoff1', ..., 'orte'). */
function kette(o, g, ersteProblem, nachher, spec, praefix) {
  const quests = [];
  spec.forEach((was, nr) => {
    const id = `${praefix}_${nr + 1}`;
    const basis = { id, g, ort: o.name, lv: o.lv, nr, letzte: nr === spec.length - 1, nachher };
    const hash = hashN(id);
    const problem = nr === 0 ? ersteProblem : [`Gut gemacht! Aber in ${o.name} gibt es noch mehr zu tun.`, 'Du hast mir schon geholfen, und ich habe noch eine Bitte.'][hash % 2];
    let q;
    if (was === 'orte') {                                              // die Gegend erkunden
      const n = 6 + Math.round(o.lv / 3);
      q = { ...basis, titel: 'Weit gereist', kind: 'visited', params: { n }, problem,
        wunsch: `Erzähl mir von der Welt da draußen! Besuch erst ${n} Orte, dann reden wir.`, again: `Du kennst noch keine ${n} Orte. Reise weiter!`, kurzHint: `${n} Orte besuchen` };
    } else {                                                           // Material bringen
      const region = WELT[o.id]?.region;
      const liste = STOFF(tier(o.lv), region);
      const stoff = liste[(hash + Number(was.slice(5) || 0)) % liste.length];
      const gebiet = stoff === GEBIET_MATERIAL[region];
      const n = 2 + (nr % 2) + (tier(o.lv) === 'niedrig' ? 1 : 0);
      const ein = (t) => t.replace('{N}', n).replace('{A}', stoffName(stoff));
      q = { ...basis, titel: `${stoffName(stoff)} für ${g.split(' ').at(-1)}`, kind: 'item', params: { item: stoff, n }, problem,
        wunsch: ein(WUENSCHE[hash % WUENSCHE.length]), again: gebiet ? ein('Noch keine {N} {A}? Das findest du in Truhen hier in der Gegend.') : ein(AGAIN[hash % AGAIN.length]), kurzHint: `${n} ${stoffName(stoff)} bringen` };
    }
    quests.push(aufgabe(q));
  });
  return quests;
}

const FOLGE_DORF = [['stoff', 'orte'], ['stoff', 'stoff1'], ['stoff1', 'orte'], ['stoff2', 'stoff']];
const FOLGE_STADT_A = ['stoff1', 'orte', 'stoff2'];
const FOLGE_STADT_B = ['stoff', 'stoff3', 'orte'];

function baue() {
  const quests = [];
  const givers = [];
  const ort = (id) => ORTE.find((o) => o.id === id);
  DORF_GEBER.forEach(([id, name, look, problem, nachher], n) => {
    const o = ort(id);
    const q = kette(o, name, problem, nachher, FOLGE_DORF[n % FOLGE_DORF.length], `o_${id}`);
    quests.push(...q);
    givers.push({ ort: id, look, name, quests: q.map((x) => x.id), rang: 0 });
  });
  STADT_GEBER.forEach(([id, a, b]) => {
    const o = ort(id);
    [[a, FOLGE_STADT_A, 'a'], [b, FOLGE_STADT_B, 'b']].forEach(([[name, look, problem, nachher], folge, tag], i) => {
      const q = kette(o, name, problem, nachher, folge, `o_${id}_${tag}`);
      quests.push(...q);
      givers.push({ ort: id, look, name, quests: q.map((x) => x.id), rang: i });
    });
  });
  return { quests, givers };
}

const fertig = baue();
export const ORT_QUESTS = fertig.quests;
export const ORT_GEBER = fertig.givers;
