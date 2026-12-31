import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const css = await readFile(new URL('../styles/progres.css', import.meta.url), 'utf8');
const page = await readFile(new URL('./progres.js', import.meta.url), 'utf8');

test('Progress Atlas skin defines its blue expedition palette and paper materials', () => {
  for (const token of ['--night: #0f2747', '--ocean: #1d4e89', '--sky: #5b93c7', '--teal: #2f7f86', '--moss: #5f8f6b', '--parchment: #f3ead2', '--ink: #1c2b3f', '--gold: #d9ae55']) {
    assert.ok(css.includes(token), 'Missing palette token: ' + token);
  }
  assert.ok(css.includes('bg-starry-sky.jpeg'));
  assert.ok(css.includes('bg-paper-texture.jpeg'));
  assert.ok(css.includes("'Cinzel'"));
  assert.ok(css.includes("'Baloo 2'"));
});

test('Progress Atlas includes the scroll banner, compass, potion tube, stamps and landscape', () => {
  for (const selector of ['.sq-progress-scroll-rod', '.sq-progress-compass', '.sq-progress-xp-flask', '.sq-progress-stat', '.sq-progress-landscape']) {
    assert.ok(css.includes(selector), 'Missing Atlas component: ' + selector);
  }
  for (const selector of ['--shadow-card:', '--shadow-lift:', '--shadow-gold:']) assert.ok(css.includes(selector));
  assert.ok(page.includes('Atlas Penjelajah'));
  assert.ok(page.includes('Ringkasan Petualangan'));
  assert.equal((page.match(/<svg viewBox="0 0 48 48"/g) || []).length, 4);
});

test('Progress data services, XP filtering and pagination remain wired to the existing API', () => {
  for (const value of ['getMyProfile', 'getMyProgress', 'getXPTransactions', 'getLearningActivityHistory', 'data-xp-filter', 'data-xp-more', 'data-activity-more', 'Muat lebih banyak']) {
    assert.ok(page.includes(value), 'Missing existing progress behavior: ' + value);
  }
  assert.ok(page.includes("load('xp')"));
  assert.ok(page.includes("loadMore('xp', 12)"));
  assert.ok(page.includes("loadMore('activity', 6)"));
});

test('Progress Atlas has responsive layouts and honors reduced motion without important overrides', () => {
  assert.ok(css.includes('@media (max-width:900px)'));
  assert.ok(css.includes('@media (max-width:620px)'));
  assert.ok(css.includes('@media (prefers-reduced-motion:reduce)'));
  assert.doesNotMatch(css, /!important/i);
  assert.ok(css.includes('overflow-x: clip'));
});