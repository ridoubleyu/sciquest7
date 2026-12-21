import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffleSequenceIds } from './sequence.js';

test('Sequence Mission starts with a changed order while keeping every item', () => {
  const source = [{ id: 'first' }, { id: 'second' }, { id: 'third' }, { id: 'fourth' }];
  const result = shuffleSequenceIds(source, () => 0);

  assert.notDeepEqual(result, source.map((item) => item.id));
  assert.deepEqual([...result].sort(), source.map((item) => item.id).sort());
});

test('Sequence Mission accepts a one-item list and empty input', () => {
  assert.deepEqual(shuffleSequenceIds([{ id: 1 }], () => 0.5), ['1']);
  assert.deepEqual(shuffleSequenceIds([], () => 0.5), []);
});

test('Sequence Mission can safely handle values returned by an injected random source', () => {
  assert.deepEqual(shuffleSequenceIds(['a', 'b'], () => Number.NaN), ['b', 'a']);
});
