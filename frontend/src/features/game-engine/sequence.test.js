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

test('Sequence Mission does not mutate the configured item list', () => {
  const source = [{ id: 'first' }, { id: 'second' }, { id: 'third' }];
  const original = source.map((item) => ({ ...item }));

  shuffleSequenceIds(source, () => 0.35);

  assert.deepEqual(source, original);
});

test('Sequence Mission preserves normalized IDs for mixed item formats', () => {
  const source = [{ id: 7 }, 'water', { id: 'soil' }];
  const result = shuffleSequenceIds(source, () => 0.42);

  assert.equal(result.length, source.length);
  assert.deepEqual([...result].sort(), ['7', 'soil', 'water']);
});

test('Sequence Mission never reveals the configured order for boundary random values', () => {
  const source = ['first', 'second', 'third'];

  for (const sample of [-1, 0, 1, 2, Number.NaN, Number.POSITIVE_INFINITY]) {
    const result = shuffleSequenceIds(source, () => sample);

    assert.notDeepEqual(result, source, `random sample ${String(sample)}`);
    assert.deepEqual([...result].sort(), [...source].sort());
  }
});
