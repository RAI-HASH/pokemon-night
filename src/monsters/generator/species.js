// Aus Linien-Beschreibungen (data/monsters/lines.js) werden fertige Monster-Arten und Aussehen.
// Eine Linie ist eine Entwicklungsreihe: Basis-Form (Stufe 2) und eine oder mehrere Entwicklungen (Stufe 3).

import { makeLook, signature } from './looks.js';

// Verteilung der Grundwerte je Wesensart (Summe wird auf TOTAL verteilt)
const WEIGHTS = {
  A: { hp: 1.2, atk: 0.95, def: 1.3, spd: 0.55 },     // stabil: zäh, langsam
  B: { hp: 0.85, atk: 1.15, def: 0.8, spd: 1.2 },     // schnell: flink, angriffsstark
  C: { hp: 0.9, atk: 1.25, def: 0.75, spd: 1.1 },     // unstet: zerbrechlich, aber gefährlich
};
const TOTAL = { 2: 210, 3: 330 };                     // Summe der vier Grundwerte je Stufe
const LEARN_LEVELS = [1, 8, 13, 19, 27, 35, 45];

// Attacken je Typ: vier Stärke-Stufen (siehe data/moves/moves.js)
export const TYPE_MOVES = {
  normal: ['kratzer', 'biss', 'wuchtschlag', 'schmetterschlag'],
  feuer: ['funken', 'glutball', 'flammenwurf', 'infernostoss'],
  wasser: ['spritzer', 'wasserstrahl', 'flutwelle', 'tsunami'],
  pflanze: ['blattwurf', 'rankenhieb', 'blattsturm', 'sonnenstrahl'],
  elektro: ['stromstoss', 'blitzschlag', 'donnerkeil', 'gewitter'],
  gestein: ['steinwurf', 'felsbrocken', 'geroellhagel', 'bergsturz'],
  flug: ['fluegelschlag', 'windstoss', 'sturzflug', 'orkan'],
  geist: ['schreck', 'spukball', 'schattenhieb', 'fluchwelle'],
  eis: ['frostatem', 'eisspeer', 'blizzard', 'gletschersturz'],
  nacht: ['dunkelhieb', 'nachtschlag', 'duesterwelle', 'schwarzesloch'],
};

export function statsFor(temperament, stage) {
  const w = WEIGHTS[temperament];
  const sum = w.hp + w.atk + w.def + w.spd;
  const total = TOTAL[stage >= 3 ? 3 : 2];
  const v = (x) => Math.round((total * x) / sum);
  return { hp: v(w.hp), atk: v(w.atk), def: v(w.def), spd: v(w.spd) };
}

export function learnsetFor(type) {
  const m = TYPE_MOVES[type];
  return [
    [1, 'rempler'], [1, m[0]], [8, 'kratzer'], [13, m[1]], [19, 'biss'], [27, m[2]], [35, 'wuchtschlag'], [45, m[3]],
  ].filter(([lv]) => LEARN_LEVELS.includes(lv));
}

/**
 * @param {object[]} lines  Linien aus data/monsters/lines.js
 * @returns {{ monsters: object, looks: object, specs: object }}  Arten, Aussehen, Beschreibungen (für Tests)
 */
export function buildLines(lines) {
  const monsters = {};
  const looks = {};
  const specs = {};
  for (const line of lines) {
    line.forms.forEach((form, i) => {
      const spec = {
        plan: form.plan ?? line.plan,
        temperament: line.temperament,
        type: form.type ?? line.type,
        stage: form.stage ?? 2,
        ears: form.ears ?? 'none',
        tail: form.tail ?? 'none',
        crest: form.crest ?? 'none',
        seed: form.seed ?? line.seed * 97 + i * 31 + 7,
        colors: form.colors,
      };
      specs[form.id] = spec;
      looks[form.id] = makeLook(spec);
      const stage3 = spec.stage >= 3;
      monsters[form.id] = {
        name: form.name,
        title: form.title ?? null,
        type: spec.type,
        base: statsFor(line.temperament, spec.stage),
        learnset: learnsetFor(spec.type),
        xpYield: stage3 ? 140 : 62,
        catchRate: stage3 ? 45 : 120,
        line: line.id,
        temperament: line.temperament,
        evolvesFrom: form.from ? { id: form.from, level: form.level ?? 32 } : null,
        evolvesTo: [],
        unplaced: form.wild ? false : true,        // noch in keiner Karte als wildes Monster eingetragen
      };
    });
  }
  for (const [id, m] of Object.entries(monsters)) {        // Rückverweis: wohin entwickelt sich eine Art?
    if (m.evolvesFrom) monsters[m.evolvesFrom.id].evolvesTo.push(id);
  }
  return { monsters, looks, specs };
}

export { signature };
