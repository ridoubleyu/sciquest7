import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-dashboard-pages.css', import.meta.url), 'utf8');

test('authenticated student, progress, profile and settings shells can grow and scroll', () => {
  for (const page of ['sq-student-layout', 'sq-progress-app', 'sq-profile-page', 'sq-settings']) {
    assert.ok(css.includes(`:has(.${page})`), `missing responsive shell for ${page}`);
  }
  assert.match(css, /min-height:\s*100dvh/);
  assert.match(css, /height:\s*auto !important/);
  assert.match(css, /overflow-y:\s*visible !important/);
});

test('student, progress and profile card grids use responsive auto-fit sizing', () => {
  assert.match(css, /\.sq-student-material-grid[\s\S]*?repeat\(auto-fit, minmax\(min\(100%, 260px\), 1fr\)\)/);
  assert.match(css, /\.sq-progress-overview[\s\S]*?repeat\(auto-fit, minmax\(min\(100%, 260px\), 1fr\)\)/);
  assert.match(css, /\.sq-profile-feature-grid[\s\S]*?repeat\(auto-fit, minmax\(min\(100%, 260px\), 1fr\)\)/);
});

test('tablet and phone layouts reflow dashboard panels and controls', () => {
  assert.match(css, /@media\s*\(min-width:\s*600px\)\s*and\s*\(max-width:\s*1023\.98px\)/);
  assert.match(css, /@media\s*\(max-width:\s*599\.98px\)/);
  assert.match(css, /\.sq-student-search[^{]*\{[^}]*width:\s*100% !important/s);
  assert.match(css, /\.sq-progress-journey-stage[^{]*\{[^}]*max-width:\s*100%/s);
});

test('forms keep 16px inputs and controls keep 44px touch targets', () => {
  assert.match(css, /font-size:\s*16px !important/);
  assert.match(css, /min-width:\s*44px !important/);
  assert.match(css, /min-height:\s*44px !important/);
  assert.match(css, /env\(safe-area-inset-/);
});

test('reduced motion and coarse-pointer interaction are supported', () => {
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /pointer:\s*coarse/);
});
