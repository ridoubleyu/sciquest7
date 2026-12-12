import test from 'node:test';
import assert from 'node:assert/strict';
import { pairMemoryCards } from './memory.js';

test('memory pair selection replaces old counterparts without leaving duplicates', () => {
  const first = pairMemoryCards({}, 'a', 'b');
  assert.deepEqual(first, { a: 'b', b: 'a' });
  const reassigned = pairMemoryCards(first, 'a', 'c');
  assert.deepEqual(reassigned, { a: 'c', c: 'a' });
});
