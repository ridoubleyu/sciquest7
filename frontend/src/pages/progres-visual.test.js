import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const css = await readFile(new URL('../styles/progres.css', import.meta.url), 'utf8');
const marker = '/* PROGRESS — QUEST HUD VISUAL SKIN';
const skin = css.slice(css.lastIndexOf(marker));

test('Progress quest skin is page-scoped and includes the gamification hierarchy', () => {
  assert.ok(skin.includes('.sq-progress-hero'));
  assert.ok(skin.includes('.sq-progress-summary-banner'));
  assert.ok(skin.includes('.sq-progress-journey-node.is-current'));
  assert.ok(skin.includes('.sq-progress-achievement'));
  assert.ok(skin.includes('.sq-progress-xp-summary'));
  assert.ok(skin.includes('sqProgressCurrentQuestPulse'));
});

test('Progress quest skin does not modify layout dimensions or grid geometry', () => {
  const forbidden = /(?:^|[;{])\s*(?:display|position|width|min-width|max-width|height|min-height|max-height|margin|margin-[a-z-]+|padding|padding-[a-z-]+|grid-template(?:-[a-z-]+)?|grid-column|grid-row|flex(?:-[a-z-]+)?|gap|inset(?:-[a-z-]+)?|top|right|bottom|left)\s*:/m;
  assert.doesNotMatch(skin, forbidden);
  assert.match(skin, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
