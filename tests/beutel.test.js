// Tests: Gegenstände im Pausemenü benutzen (Heiltränke, Beeren, Zustands-Heiler).

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { PauseMenu } from '../src/ui/pause.js';
import { isUsable, useItemOn } from '../src/systems/items/use-item.js';
import { createMonster, maxHp } from '../src/monsters/monster.js';

// Ein Eingabe-Ersatz: Tasten werden in eine Warteschlange gelegt und einzeln "gedrückt".
function pad() {
  let queue = [];
  const input = {
    consume: (k) => { const i = queue.indexOf(k); if (i < 0) return false; queue.splice(i, 1); return true; },
    consumeDirPress: () => { const i = queue.findIndex((k) => ['up', 'down', 'left', 'right'].includes(k)); return i < 0 ? null : queue.splice(i, 1)[0]; },
  };
  return { press(...keys) { for (const k of keys) { queue = [k]; pause.update(input); } } };
}
let pause;
const make = (party, items) => {
  pause = new PauseMenu({ onSave: () => true, getPlaytime: () => 0, getParty: () => party, getItems: () => items, getMoney: () => 0 });
  pause.open();
  return pad();
};

test('isUsable: nur Heil- und Zustands-Gegenstände', () => {
  assert.equal(isUsable('heiltrank'), true);
  assert.equal(isUsable('gegengift'), true);
  assert.equal(isUsable('heilbeere'), true);
  assert.equal(isUsable('fangstein'), false);
  assert.equal(isUsable('kristallkern'), false);
  assert.equal(isUsable('gibtsnicht'), false);
});

test('useItemOn: heilt KP, nie über das Maximum, nicht bei vollen KP, nicht bei besiegten', () => {
  const m = createMonster('fluffo', 20);
  m.hp = 1;
  const r = useItemOn('heiltrank', m);
  assert.equal(r.ok, true);
  assert.equal(m.hp, 21);
  assert.match(r.message, /20 KP/);
  m.hp = maxHp(m) - 3;
  assert.equal(useItemOn('kraftelixier', m).ok, true);
  assert.equal(m.hp, maxHp(m));
  const full = useItemOn('heiltrank', m);
  assert.equal(full.ok, false);
  assert.match(full.message, /volle KP/);
  m.hp = 0;
  assert.match(useItemOn('heiltrank', m).message, /besiegt/);
  assert.equal(m.hp, 0);
  assert.equal(useItemOn('fangstein', m).ok, false);
});

test('useItemOn: Zustände heilen nur das Passende', () => {
  const m = createMonster('fluffo', 20);
  m.status = 'gift';
  assert.equal(useItemOn('brandsalbe', m).ok, false);
  assert.equal(m.status, 'gift');
  assert.equal(useItemOn('gegengift', m).ok, true);
  assert.equal(m.status, null);
  assert.match(useItemOn('gegengift', m).message, /fehlt nichts/);
  m.status = 'schlaf'; m.sleep = 3;
  assert.equal(useItemOn('klarbeere', m).ok, true);
  assert.equal(m.status, null);
});

test('Pausemenü: Beutel → Gegenstand → Monster, Gegenstand wird verbraucht, Beutel schließt bei 0', () => {
  const a = createMonster('fluffo', 20);
  const b = createMonster('glimmo', 20);
  a.hp = 5; b.hp = 5;
  const items = { heiltrank: 2, fangstein: 3 };
  const p = make([a, b], items);
  p.press('down', 'down', 'down', 'a');                          // Weiter, Team, Monsterdex, Beutel
  assert.equal(pause.view, 'bag');
  p.press('a');                                                  // Heiltrank
  assert.equal(pause.view, 'target');
  p.press('down', 'a');                                          // zweites Monster
  assert.equal(b.hp, 25);
  assert.equal(a.hp, 5);
  assert.equal(items.heiltrank, 1);
  assert.equal(pause.view, 'target');
  p.press('up', 'a');
  assert.equal(a.hp, 25);
  assert.equal(items.heiltrank, 0);
  assert.equal(pause.view, 'bag', 'aufgebraucht → zurück in den Beutel');
  p.press('a');                                                  // jetzt steht der Fangstein oben: nicht benutzbar
  assert.equal(pause.view, 'bag');
  assert.match(pause.message, /nicht benutzen/);
  assert.equal(items.fangstein, 3);
});

test('Pausemenü: Wirkungsloser Einsatz verbraucht nichts, B geht zurück', () => {
  const a = createMonster('fluffo', 20);
  const items = { heiltrank: 1 };
  const p = make([a], items);
  p.press('down', 'down', 'down', 'a', 'a', 'a');                // Beutel, Heiltrank, Monster (volle KP)
  assert.equal(items.heiltrank, 1);
  assert.match(pause.message, /volle KP/);
  p.press('b');
  assert.equal(pause.view, 'bag');
  p.press('b');
  assert.equal(pause.view, 'menu');
});

test('Pausemenü zeichnet Beutel und Auswahl ohne Fehler', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: (t, k) => (/Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === 'measureText' ? (s) => ({ width: String(s).length * 8 }) : () => { calls++; }), set: () => true });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };   // Monster-Bilder ohne Browser
  globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
  const a = createMonster('fluffo', 20);
  const p = make([a], { heiltrank: 1 });
  p.press('down', 'down', 'down', 'a');
  pause.render(ctx, 400, 600, 40);
  p.press('a');
  pause.render(ctx, 400, 600, 40);
  assert.ok(calls > 20);
  delete globalThis.document;
  delete globalThis.ImageData;
});
