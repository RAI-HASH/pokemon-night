// Textbox der Geschichte: Namensschilder. (Die Geschichte selbst prüfen geschichte.test.js und akte.test.js.)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Dialog } from '../src/ui/dialog.js';

test('Textbox: "Name|Text" macht ein Namensschild und entfernt den Namen aus dem Text', () => {
  const d = new Dialog();
  d.open(['Rhea|Hallo!', 'Ohne Namen.']);
  assert.deepEqual(d.speakers, ['Rhea', null]);
  assert.deepEqual(d.pages, ['Hallo!', 'Ohne Namen.']);
});
