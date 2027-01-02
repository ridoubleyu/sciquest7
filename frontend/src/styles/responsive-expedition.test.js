import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('./responsive-expedition.css', import.meta.url), 'utf8');
const three = readFileSync(new URL('../features/game-engine/expedition-three.js', import.meta.url), 'utf8');
const runtime = readFileSync(new URL('../features/game-engine/expedition-runtime.js', import.meta.url), 'utf8');
const page = readFileSync(new URL('../pages/expedition.js', import.meta.url), 'utf8');

test('active Expedition owns the dynamic viewport and full-size canvas', () => {
  assert.match(css, /\.sq-expedition-app[\s\S]*?height:\s*100dvh !important/);
  assert.match(css, /\.sq-expedition-stage > canvas[\s\S]*?width:\s*100% !important[\s\S]*?height:\s*100% !important/);
});

test('phone and tablet receive touch controls; laptop and desktop remain keyboard-first', () => {
  assert.match(css, /@media\s*\(max-width:\s*1023\.98px\)/);
  assert.match(css, /\.sq-expedition-joystick\s*\{[^}]*display:\s*grid !important/s);
  assert.match(css, /\.sq-expedition-touch\s*\{[^}]*display:\s*flex !important/s);
  assert.match(css, /@media\s*\(min-width:\s*1024px\)/);
  assert.match(page, /\(max-width: 1023\.98px\)/);
});

test('renderer uses ResizeObserver and remeasures the viewport on resize', () => {
  assert.match(runtime, /new ResizeObserver\(resize\)/);
  assert.match(runtime, /observer\?\.observe\(canvas\)/);
  assert.match(runtime, /threeScene\?\.resize\(\)/);
  assert.match(three, /camera\.aspect=width\/height;camera\.updateProjectionMatrix\(\)/);
});

test('2D and WebGL pixel ratios are both capped at or below two', () => {
  assert.match(runtime, /dpr\s*=\s*Math\.min\(1\.5,\s*window\.devicePixelRatio\s*\|\|\s*1\)/);
  assert.match(three, /Math\.min\(window\.devicePixelRatio\s*\|\|\s*1,\s*mobile\s*\?\s*1\.12\s*:\s*1\.4\)/);
  assert.match(three, /Math\.min\(window\.devicePixelRatio\s*\|\|\s*1,\s*ratioCap\)/);
});

test('safe areas, compact landscape controls and reduced motion are covered', () => {
  assert.match(css, /env\(safe-area-inset-/);
  assert.match(css, /orientation:\s*landscape/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
