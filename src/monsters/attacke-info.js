// Beschreibung einer Attacke für den Bericht: Stärke, Genauigkeit, PP und was sie bewirkt (aus den Daten berechnet).

import { TYPES, EFFECT } from '../../data/types/types.js';
import { STATUS, TYPE_STATUS } from '../../data/moves/status.js';
import { statusChance } from '../battle/battle-logic.js';

const liste = (ids) => ids.map((t) => TYPES[t].name).join(', ');

/** Kurze Daten einer Attacke: { staerke: 'St. 90' | 'Status', genau: '95 %', wirkung: 'Text …' } */
export function attackeInfo(mv) {
  const genau = `${mv.acc ?? 100} %`;
  if (mv.effect?.heal) return { staerke: 'Status', genau: '–', wirkung: `Heilt ${Math.round(mv.effect.heal * 100)} % der eigenen KP.` };
  if (mv.effect?.status) return { staerke: 'Status', genau, wirkung: `Ziel bekommt ${STATUS[mv.effect.status].name}. Kein Schaden.` };
  const kind = TYPE_STATUS[mv.type];
  const chance = statusChance(mv);
  const zusatz = kind && chance > 0 ? `${Math.round(chance * 100)} % ${STATUS[kind].name}` : '';
  const fx = EFFECT[mv.type] ?? {};
  const stark = Object.keys(fx).filter((t) => fx[t] > 1);
  const schwach = Object.keys(fx).filter((t) => fx[t] < 1);
  const teile = [];
  if (stark.length) teile.push(`stark gegen ${liste(stark)}`);
  if (schwach.length) teile.push(`schwach gegen ${liste(schwach)}`);
  const wirkung = teile.length ? `${teile.join(', ')}.` : 'Schaden, gegen alle Typen normal.';
  return { staerke: `St. ${mv.power}`, genau, zusatz, wirkung: wirkung[0].toUpperCase() + wirkung.slice(1) };
}
