// Baut die Nebenquests der neuen Orte aus data/story/quests-orte.js und data/maps/orte.js.
// Dorf: Figur mit zwei Aufgaben (Fangen oder Beeren, dann Trainer, Team oder Level).
// Stadt: zwei Figuren mit je drei Aufgaben.

import { ORTE, trainerId } from '../../../data/maps/orte.js';
import { DORF_GEBER, STADT_GEBER } from '../../../data/story/quests-orte.js';
import { TRAINERS_ORTE } from '../../../data/trainers/trainers-orte.js';
import { MONSTERS } from '../../monsters/registry.js';

const BEERE = { niedrig: ['heilbeere', 'Heilbeeren'], mittel: ['klarbeere', 'Klarbeeren'], hoch: ['saftbeere', 'Saftbeeren'] };
const BELOHNUNG = { niedrig: { heiltrank: 3 }, mittel: { kraftelixier: 2 }, hoch: { lebenssaft: 2 } };
const BELOHNUNG_2 = { niedrig: { kraftelixier: 1 }, mittel: { hyperheiler: 1 }, hoch: { lebenssaft: 3 } };

const WUENSCHE_FANG = ['Fang ein {A}, dann glaube ich dir, dass du es drauf hast.', 'Ich hätte so gern ein {A} gesehen. Fängst du eins?', 'Zeig mir den Beweis: ein {A} in deinem Monsterdex.'];
const AGAIN_FANG = ['Noch kein {A}? Such im hohen Gras in der Nähe.', 'Ein {A} fehlt noch. Auf den Routen rundherum findest du es.'];
const DANKE = ['Das hast du gut gemacht!', 'Ich wusste, dass ich mich auf dich verlassen kann.', 'Wunderbar, genau das habe ich gebraucht.'];

const hashN = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const art = (id) => MONSTERS[id]?.name ?? id;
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

/** Eine Folge von Aufgaben für eine Figur. spec: Liste aus Arten ('fang', 'beere', 'trainer', 'team', 'level', 'trainer2'). */
function kette(o, g, ersteProblem, nachher, spec, praefix) {
  const quests = [];
  spec.forEach((was, nr) => {
    const id = `${praefix}_${nr + 1}`;
    const basis = { id, g, ort: o.name, lv: o.lv, nr, letzte: nr === spec.length - 1, nachher };
    const hash = hashN(id);
    const problem = nr === 0 ? ersteProblem : [`Gut gemacht! Aber in ${o.name} gibt es noch mehr zu tun.`, 'Du hast mir schon geholfen, und ich habe noch eine Bitte.'][hash % 2];
    let q;
    if (was.startsWith('fang')) {
      const a = o.arten[Number(was.slice(4) || 0) % o.arten.length];
      q = { ...basis, titel: `Gesucht: ${art(a)}`, kind: 'catch', params: { species: [a] }, problem,
        wunsch: WUENSCHE_FANG[hash % 3].replace('{A}', art(a)), again: AGAIN_FANG[hash % 2].replace('{A}', art(a)), kurzHint: `${art(a)} fangen` };
    } else if (was === 'beere') {
      const [item, name] = BEERE[tier(o.lv)];
      q = { ...basis, titel: `Beeren für ${g.split(' ').at(-1)}`, kind: 'item', params: { item, n: 2 }, problem,
        wunsch: `Bring mir 2 ${name}. Sie wachsen an den Büschen in der Gegend.`, again: `Noch keine 2 ${name}? Such an den Büschen.`, kurzHint: `2 ${name} bringen` };
    } else if (was === 'trainer' || was === 'trainer2') {
      const ids = was === 'trainer' ? [trainerId(o, 0)] : [trainerId(o, 0), trainerId(o, 1)];
      const namen = ids.map((i) => TRAINERS_ORTE[i].name).join(' und ');
      q = { ...basis, titel: ids.length > 1 ? 'Zwei Herausforderer' : 'Dorfstreit', kind: 'defeat', params: { trainers: ids }, problem,
        wunsch: ids.length > 1 ? `${namen} fordern ständig Fremde heraus. Besiege beide!` : `${namen} fordert ständig Fremde heraus. Besiege ihn, dann herrscht Ruhe.`,
        again: ids.length > 1 ? `${namen} warten noch auf dich. Besiege beide im Kampf.` : `${namen} wartet noch auf dich. Besiege ihn im Kampf.`, kurzHint: ids.length > 1 ? 'Beide Trainer besiegen' : 'Den Trainer besiegen' };
    } else if (was.startsWith('team')) {
      const n = Number(was.slice(4) || 3);
      q = { ...basis, titel: 'Ein starkes Team', kind: 'party', params: { n, level: o.lv }, problem,
        wunsch: `Zeig mir ein starkes Team: ${n} Monster ab Level ${o.lv} bei dir.`, again: `Es müssen ${n} Monster ab Level ${o.lv} in deinem Team sein.`, kurzHint: `${n} Monster ab Lv ${o.lv}` };
    } else {
      q = { ...basis, titel: 'Mehr Kraft', kind: 'level', params: { level: o.lv + 5 }, problem,
        wunsch: `Trainiere ein Monster bis Level ${o.lv + 5}. Dann traue ich dir alles zu.`, again: `Dein stärkstes Monster braucht noch Level ${o.lv + 5}.`, kurzHint: `Ein Monster auf Lv ${o.lv + 5}` };
    }
    quests.push(aufgabe(q));
  });
  return quests;
}

const FOLGE_DORF = [['fang', 'trainer'], ['beere', 'team3'], ['fang1', 'level'], ['beere', 'trainer']];
const FOLGE_STADT_A = ['fang1', 'trainer2', 'team4'];
const FOLGE_STADT_B = ['beere', 'level', 'fang2'];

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
