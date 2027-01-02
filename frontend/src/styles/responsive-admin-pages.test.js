import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-admin-pages.css', import.meta.url), 'utf8');

test('Admin modules are covered by shared responsive shell rules', () => {
  for (const page of ['sq-admin-shell', 'sq-material-page', 'sq-quiz-admin-page', 'sq-challenge-admin', 'sq-monitor', 'sq-users-page']) {
    assert.ok(css.includes('.' + page), 'missing Admin page ' + page);
  }
  assert.match(css, /min-width:\s*0/);
  assert.match(css, /height:\s*auto !important/);
});

test('Admin data tables scroll inside their own wrappers', () => {
  for (const wrapper of ['sq-quiz-admin-table-wrap', 'sq-challenge-table-wrap', 'sq-monitor-table-wrap', 'sq-user-table-scroll']) {
    assert.ok(css.includes(wrapper), 'missing table wrapper ' + wrapper);
  }
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /overscroll-behavior-inline:\s*contain/);
});

test('phone Admin forms become single column', () => {
  assert.match(css, /@media\s*\(max-width:\s*599\.98px\)/);
  assert.match(css, /\.sq-quiz-admin-form, \.sq-quiz-admin-question-form,[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\) !important/);
  assert.match(css, /\.sq-form-grid/);
  assert.match(css, /\.sq-user-form-card form/);
});

test('Admin controls and metadata meet readability and touch sizes', () => {
  assert.match(css, /font-size:\s*16px !important/);
  assert.match(css, /min-width:\s*44px/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /font-size:\s*max\(12px, 1em\)/);
  assert.match(css, /env\(safe-area-inset-/);
});

test('Admin supports tablet layouts, touch and reduced motion', () => {
  assert.match(css, /@media\s*\(min-width:\s*600px\)\s*and\s*\(max-width:\s*1023\.98px\)/);
  assert.match(css, /pointer:\s*coarse/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
