import test from 'node:test';
import assert from 'node:assert/strict';
import { adventureAssets } from './assets.js';
import { GAME_TYPES } from './registry.js';

test('every requested game uses a distinct resolvable SVG icon', () => {
  const icons = Object.entries(GAME_TYPES).filter(([name]) => name in adventureAssets.games).map(([, game]) => game.icon);
  assert.equal(icons.length, 8);
  assert.equal(new Set(icons).size, 8);
  assert.ok(icons.every((icon) => icon.includes('.svg')));
});
