import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-device-contract.css', import.meta.url), 'utf8');

test('shared device contract uses the requested viewport tiers', () => {
  assert.match(css, /--sq-breakpoint-phone-max:\s*599\.98px/);
  assert.match(css, /--sq-breakpoint-tablet-min:\s*600px/);
  assert.match(css, /--sq-breakpoint-tablet-max:\s*1023\.98px/);
  assert.match(css, /--sq-breakpoint-laptop-min:\s*1024px/);
  assert.match(css, /--sq-breakpoint-laptop-max:\s*1439\.98px/);
  assert.match(css, /--sq-breakpoint-desktop-min:\s*1440px/);
});

test('authenticated navigation is a desktop rail and a phone/tablet drawer', () => {
  assert.match(css, /@media\s*\(min-width:\s*1024px\)/);
  assert.match(css, /@media\s*\(max-width:\s*1023\.98px\)/);
  assert.match(css, /\.sq-header\.is-authenticated\.is-mobile-open\s*\{[^}]*transform:\s*translateX\(0\)/s);
});

test('normal routes keep natural document scrolling and reserve overflow lock for Expedition', () => {
  assert.match(css, /height:\s*auto;[\s\S]*?max-height:\s*none;[\s\S]*?overflow-y:\s*visible;/);
  assert.match(css, /\.sq-expedition-stage:not\(\[hidden\]\)/);
  assert.doesNotMatch(css, /body:not\(:has\(\.sq-expedition-stage:not\(\[hidden\]\)\)\)[^{]*\{[^}]*overflow:\s*hidden/s);
});

test('shared navigation controls meet touch sizing and safe-area requirements', () => {
  assert.match(css, /min-width:\s*44px/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /env\(safe-area-inset-top/);
  assert.match(css, /env\(safe-area-inset-bottom/);
});

test('reduced-motion and coarse-pointer interaction are handled', () => {
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /pointer:\s*coarse/);
  assert.match(css, /:focus-visible/);
});
