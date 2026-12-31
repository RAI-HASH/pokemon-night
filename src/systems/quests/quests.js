// Nebenquests: Reine Funktionen ohne Bildschirm (testbar). Die Daten stehen in data/story/quests.js.
// Stand im Spielstand: flags.quests = { quest_id: 'open' | 'done' }  ('open' = angenommen, 'done' = erledigt).
//
// Arten von Aufgaben (kind):
//   item     { item, n }        bring n Gegenstände (werden abgegeben)
//   visited  { n }              so viele Orte der Weltkarte besucht (flags.visited)
// Aufgaben aus der Monster-Zeit (fangen, Team, Orden ...) gibt es nicht mehr: sie werden hier aussortiert.

import { QUESTS as QUESTS_BASIS, QUEST_GIVERS } from '../../../data/story/quests.js';
import { ORT_QUESTS } from './quests-orte.js';

/** Alle Aufgaben: die von Hand geschriebenen und die der neuen Dörfer und Städte. */
export const QUEST_ARTEN = ['item', 'visited'];
export const QUESTS = [...QUESTS_BASIS, ...ORT_QUESTS].filter((q) => QUEST_ARTEN.includes(q.kind));

export const questById = (id) => QUESTS.find((q) => q.id === id);

// Ist bei einer Figur die letzte Aufgabe aus der Monster-Zeit weggefallen, bekommt die neue letzte deren Schlusstext.
for (const g of QUEST_GIVERS) {
  const bleibt = g.quests.filter((id) => questById(id));
  const alt = QUESTS_BASIS.find((q) => q.id === g.quests.at(-1));
  if (bleibt.length && !questById(bleibt.at(-1)).after && alt?.after) questById(bleibt.at(-1)).after = alt.after;
}
export const stateOf = (flags, id) => flags.quests?.[id] ?? null;

/** Wie weit ist die Aufgabe? ctx = { flags, items }. Gibt { have, need, met, text } zurück. */
export function progressOf(q, { flags, items = {} }) {
  let have = 0;
  let need = 1;
  if (q.kind === 'item') { have = items[q.item] ?? 0; need = q.n; }
  else if (q.kind === 'visited') { have = Object.keys(flags.visited ?? {}).length; need = q.n; }
  const text = `${Math.min(have, need)}/${need}`;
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
 * game: { flags, items, money, itemName(id) }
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
    const ids = quests.filter((id) => questById(id));                  // nur Aufgaben, die es noch gibt
    if (ids.length) (out[map] ??= []).push({ ...npc, questIds: ids });
  }
  return out;
}
