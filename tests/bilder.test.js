import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BILDER } from '../data/monsters/bilder.js';
import { MONSTERS } from '../src/monsters/registry.js';

test('Jedes Monster-Bild gehört zu einer Art und die PNG-Datei existiert', () => {
  for (const id of BILDER) {
    assert.ok(MONSTERS[id], `Bild für unbekannte Art: ${id}`);
    assert.ok(existsSync(new URL(`../assets/sprites/monsters/${id}.png`, import.meta.url)), `Datei fehlt: ${id}.png`);
  }
});
