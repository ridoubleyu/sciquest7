import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-public-pages.css', import.meta.url), 'utf8');

test('public pages use the shared 1024px laptop boundary', () => {
  assert.match(css, /@media\s*\(min-width:\s*600px\)\s*and\s*\(max-width:\s*1023\.98px\)/);
  assert.match(css, /@media\s*\(max-width:\s*599\.98px\)/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*\.94fr\)\s+minmax\(0,\s*1\.06fr\)/);
});

test('landing card grids use fluid auto-fit sizing with a 260px minimum', () => {
  assert.match(css, /repeat\(auto-fit,\s*minmax\(min\(100%,\s*260px\),\s*1fr\)\)/);
});

test('About and Login shells can grow and use natural vertical scrolling', () => {
  assert.match(css, /body:has\(\.sq-about\) \.sq-app[\s\S]*?height:\s*auto !important[\s\S]*?overflow-y:\s*visible !important/);
  assert.match(css, /body:has\(\.sq-login\) \.sq-login[\s\S]*?height:\s*auto !important[\s\S]*?overflow-y:\s*visible !important/);
  assert.match(css, /\.sq-login-mobile-brand\s*\{[^}]*display:\s*flex !important/s);
});

test('login and register inputs keep a 16px font and 44px touch controls', () => {
  assert.match(css, /\.sq-login :is\(input, select, textarea\)[^{]*\{[^}]*font-size:\s*16px !important/s);
  assert.match(css, /\.sq-login :is\(button, \.sq-login-reveal, \.sq-login-submit, a\)[^{]*\{[^}]*min-height:\s*44px !important/s);
  assert.match(css, /\.sq-register :is\(input, select, textarea\)[^{]*\{[^}]*font-size:\s*16px/s);
});

test('public pages support safe-area and reduced-motion preferences', () => {
  assert.match(css, /env\(safe-area-inset-/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
