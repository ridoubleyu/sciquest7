import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-learning-content.css', import.meta.url), 'utf8');

test('learning material routes preserve natural vertical scrolling', () => {
  for (const route of ['sq-zat-page', 'sq-klasifikasi-page', 'sq-ekologi-page', 'sq-learning-world']) {
    assert.ok(css.includes(`:has(.${route})`), `missing responsive shell for ${route}`);
  }
  assert.match(css, /height:\s*auto !important/);
  assert.match(css, /overflow-y:\s*visible !important/);
});

test('material galleries and objectives use fluid card grids', () => {
  assert.match(css, /repeat\(auto-fit, minmax\(min\(100%, 260px\), 1fr\)\)/);
  assert.match(css, /\.sq-materials-grid/);
  assert.match(css, /\.sq-specimen-gallery/);
});

test('simulators, diagrams, maps and media are bounded to their containers', () => {
  for (const feature of ['sq-zat-simulator-container', 'sq-ekologi-map-canvas', 'sq-food-diagram-canvas', 'sq-world-heat-diagram', 'sq-world-compare-board', 'sq-world-habitat-map', 'sq-world-benefit-map']) {
    assert.ok(css.includes(feature), `missing responsive rules for ${feature}`);
  }
  assert.match(css, /max-width:\s*100%/);
  assert.match(css, /aspect-ratio:\s*16 \/ 9/);
});

test('reading controls and form fields are touch and mobile friendly', () => {
  assert.match(css, /min-width:\s*44px/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /@media\s*\(max-width:\s*599\.98px\)/);
});

test('safe-area and reduced-motion preferences are included', () => {
  assert.match(css, /env\(safe-area-inset-/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
