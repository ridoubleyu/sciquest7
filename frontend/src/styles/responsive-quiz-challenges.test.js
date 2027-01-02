import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-quiz-challenges.css', import.meta.url), 'utf8');

test('quiz and challenge shells retain natural page scrolling', () => {
  assert.match(css, /:has\(\.sq-quiz-page\)[\s\S]*?height:\s*auto !important/);
  assert.match(css, /:has\(\.sq-quest-page\)[\s\S]*?overflow-y:\s*visible !important/);
});

test('phone quiz and challenge answer options use one column', () => {
  assert.match(css, /@media\s*\(max-width:\s*599\.98px\)/);
  assert.match(css, /\.sq-quiz-answer-grid,[\s\S]*?\.sq-quest-options\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) !important/s);
});

test('adventure maps and nodes are bounded without clipping their content', () => {
  assert.match(css, /\.sq-adventure-map[\s\S]*?overflow:\s*visible !important/);
  assert.match(css, /\.sq-map-node-pin/);
  assert.match(css, /max-width:\s*100%/);
});

test('interactive controls and inputs meet touch and font sizes', () => {
  assert.match(css, /min-width:\s*44px/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /env\(safe-area-inset-/);
});

test('coarse pointer and reduced-motion preferences are supported', () => {
  assert.match(css, /pointer:\s*coarse/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
