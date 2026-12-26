// Gegenstände außerhalb des Kampfs benutzen (Pausemenü): Heil- und Zustands-Gegenstände auf ein Team-Monster.
// Reine Funktion: ändert nur das Monster. Der Aufrufer zieht den Gegenstand ab, wenn ok = true.

import { ITEMS } from '../../../data/items/items.js';
import { STATUS } from '../../../data/moves/status.js';
import { nameOf, maxHp, healBy } from '../../monsters/monster.js';
import { clearStatus } from '../../battle/battle-logic.js';

/** Kann dieser Gegenstand im Beutel benutzt werden (also auf ein Monster)? */
export const isUsable = (id) => ['heal', 'cure'].includes(ITEMS[id]?.kind);

/** Wendet den Gegenstand an. Gibt { ok, message } zurück (ok = hat gewirkt, Gegenstand ist verbraucht). */
export function useItemOn(id, m) {
  const item = ITEMS[id];
  const name = nameOf(m);
  if (!isUsable(id)) return { ok: false, message: 'Das kann man hier nicht benutzen.' };
  if (m.hp <= 0) return { ok: false, message: `${name} ist besiegt. Nur das Pflegehaus hilft.` };
  if (item.kind === 'heal') {
    if (m.hp >= maxHp(m)) return { ok: false, message: `${name} hat schon volle KP.` };
    const got = healBy(m, item.heal);
    return { ok: true, message: `${name} erhält ${got} KP zurück.` };
  }
  const works = m.status && (item.cures === 'all' || item.cures.includes(m.status));
  if (!works) return { ok: false, message: m.status ? `${item.name} hilft gegen ${STATUS[m.status].name} nicht.` : `${name} fehlt nichts.` };
  const was = m.status;
  clearStatus(m);
  return { ok: true, message: `${name} ${STATUS[was].cure}` };
}
