// Nebenquests: Reine Funktionen ohne Bildschirm (testbar). Die Daten stehen in data/story/quests.js.
// Stand im Spielstand: flags.quests = { quest_id: 'open' | 'done' }  ('open' = angenommen, 'done' = erledigt).
//
// Arten von Aufgaben (kind):
//   item     { item, n }        bring n Gegenstände (werden abgegeben)
//   catch    { species: [ids] } mindestens eine dieser Arten schon gefangen (Monsterdex)
//   dexcount { n | all }        so viele Arten gefangen
//   level    { level }          ein Monster in Team oder Box hat dieses Level
//   fusion                      ein Fusions-Monster in Team oder Box
//   tower    { wins }           so viele Kampfturm-Serien gewonnen
//   have     { species, all? }  eine (oder mit all: jede) dieser Arten ist gerade in Team oder Box
//   party    { n, level }       mindestens n Monster im Team haben mindestens dieses Level
//   power    { power }          ein Monster in Team oder Box kennt eine Attacke mit mindestens dieser Stärke
//   badges   { n }              so viele Orden
//   defeat   { trainers }       alle diese Trainer besiegt
//   typecaught { type, n }      n verschiedene Arten dieses Typs gefangen (Monsterdex)
//   visited  { n }             so viele Orte der Weltkarte besucht (flags.visited)
//   evolved  { n, how }         n Monster in Team/Box sind entwickelt (how: 'stone' = per Stein, 'level' = per Level)

import { dexCounts } from '../dex/dex.js';
import { MONSTERS } from '../../monsters/registry.js';
import { movesOf } from '../../monsters/monster.js';
import { QUESTS as QUESTS_BASIS, QUEST_GIVERS } from '../../../data/story/quests.js';
import { ORT_QUESTS } from './quests-orte.js';

/** Alle Aufgaben: die von Hand geschriebenen und die der neuen Dörfer und Städte. */
export const QUESTS = [...QUESTS_BASIS, ...ORT_QUESTS];

export const questById = (id) => QUESTS.find((q) => q.id === id);
export const stateOf = (flags, id) => flags.quests?.[id] ?? null;

/** Wie weit ist die Aufgabe? ctx = { flags, party, box, items }. Gibt { have, need, met, text } zurück. */
export function progressOf(q, { flags, party = [], box = [], items = {} }) {
  const mons = [...party, ...box];
  let have = 0;
  let need = 1;
  let text = '';
  if (q.kind === 'item') {
    have = items[q.item] ?? 0; need = q.n;
    text = `${Math.min(have, need)}/${need}`;
  } else if (q.kind === 'catch') {
    have = q.species.some((id) => flags.dex?.caught?.[id]) ? 1 : 0;
    text = have ? 'gefangen' : 'offen';
  } else if (q.kind === 'dexcount') {
    const c = dexCounts(flags);
    have = c.caught; need = q.all ? c.total : q.n;
    text = `${Math.min(have, need)}/${need}`;
  } else if (q.kind === 'level') {
    have = Math.max(0, ...mons.map((m) => m.level ?? 0)); need = q.level;
    text = `Lv ${have}/${need}`;
  } else if (q.kind === 'fusion') {
    have = mons.some((m) => m.custom) ? 1 : 0;
    text = have ? 'vorhanden' : 'offen';
  } else if (q.kind === 'tower') {
    have = flags.tower?.wins ?? 0; need = q.wins;
    text = `${Math.min(have, need)}/${need}`;
  }
  else if (q.kind === 'have') {
    const owned = q.species.filter((id) => mons.some((m) => m.species === id && !m.custom));
    have = q.all ? owned.length : Math.min(1, owned.length); need = q.all ? q.species.length : 1;
    text = q.all ? `${have}/${need}` : have ? 'vorhanden' : 'offen';
  } else if (q.kind === 'party') {
    have = party.filter((m) => (m.level ?? 0) >= q.level).length; need = q.n;
    text = `${Math.min(have, need)}/${need} ab Lv ${q.level}`;
  } else if (q.kind === 'power') {
    have = Math.max(0, ...mons.flatMap((m) => movesOf(m).map((mv) => mv.power ?? 0))); need = q.power;
    text = `Stärke ${have}/${need}`;
  } else if (q.kind === 'badges') {
    have = flags.badges?.length ?? 0; need = q.n;
    text = `${Math.min(have, need)}/${need}`;
  } else if (q.kind === 'defeat') {
    have = q.trainers.filter((id) => flags.defeated?.[id]).length; need = q.trainers.length;
    text = `${have}/${need}`;
  } else if (q.kind === 'typecaught') {
    have = Object.keys(flags.dex?.caught ?? {}).filter((id) => MONSTERS[id]?.type === q.type).length; need = q.n;
    text = `${Math.min(have, need)}/${need}`;
  } else if (q.kind === 'visited') {
    have = Object.values(flags.visited ?? {}).filter(Boolean).length; need = q.n;
    text = `${Math.min(have, need)}/${need}`;
  } else if (q.kind === 'evolved') {
    have = mons.filter((m) => !m.custom && MONSTERS[m.species]?.evolvesFrom && (q.how === 'stone' ? MONSTERS[m.species].evolvesFrom.stone : !MONSTERS[m.species].evolvesFrom.stone)).length; need = q.n;
    text = `${Math.min(have, need)}/${need}`;
  }
  return { have, need, met: have >= need, text };
}

/** Die erste noch nicht erledigte Aufgabe einer Figur (oder null, wenn alle erledigt sind). */
export function currentQuest(flags, giver) {
  const id = giver.quests.find((qid) => stateOf(flags, qid) !== 'done');
  return id ? questById(id) : null;
}

/** Gibt die Belohnung aus und zieht bei "item" die Gegenstände ab. Liefert Textzeilen zur Belohnung. */
export function payOut(q, game) {
  const lines = [];
  if (q.kind === 'item') game.items[q.item] -= q.n;
  const r = q.reward ?? {};
  if (r.money) { game.money += r.money; lines.push(`Du erhältst ${r.money} Münzen!`); }
  for (const [item, n] of Object.entries(r.items ?? {})) {
    game.items[item] = (game.items[item] ?? 0) + n;
    lines.push(`Du erhältst ${n}× ${game.itemName(item)}.`);
  }
  return lines;
}

/**
 * Sprechen mit einer Auftrags-Figur. Gibt { lines, finished } zurück und verändert flags.quests (und bei Erfolg Geld/Beutel).
 * game: { flags, party, box, items, money, itemName(id) }
 */
export function talkToGiver(giver, game) {
  game.flags.quests ??= {};
  const q = currentQuest(game.flags, giver);
  if (!q) {
    const last = questById(giver.quests[giver.quests.length - 1]);
    return { lines: last.after, finished: false };
  }
  const prog = progressOf(q, game);
  if (prog.met) {
    game.flags.quests[q.id] = 'done';
    const lines = [...q.done, ...payOut(q, game)];
    const next = currentQuest(game.flags, giver);
    if (next) lines.push(...next.ask);                 // gleich die nächste Aufgabe der Kette ansagen
    if (next) game.flags.quests[next.id] = 'open';
    return { lines, finished: true };
  }
  if (stateOf(game.flags, q.id) !== 'open') {
    game.flags.quests[q.id] = 'open';
    return { lines: q.ask, finished: false };
  }
  return { lines: [...q.again, `(${prog.text})`], finished: false };
}

/** Alle angenommenen Aufgaben fürs Auftragsbuch: offene zuerst, dann erledigte. */
export function questLog(ctx) {
  const rows = QUESTS.filter((q) => stateOf(ctx.flags, q.id)).map((q) => {
    const done = stateOf(ctx.flags, q.id) === 'done';
    return { quest: q, done, progress: done ? null : progressOf(q, ctx) };
  });
  return [...rows.filter((r) => !r.done), ...rows.filter((r) => r.done)];
}

/** Die Figuren als Karten-Figuren: { karte: [npc, ...] } (werden in data/maps/index.js angehängt). */
export function questNpcs() {
  const out = {};
  for (const g of QUEST_GIVERS) {
    const { map, quests, ...npc } = g;
    (out[map] ??= []).push({ ...npc, questIds: quests });
  }
  return out;
}
