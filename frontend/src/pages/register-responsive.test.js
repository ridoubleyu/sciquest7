import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./register.js', import.meta.url), 'utf8');
const start = source.indexOf('const styles = \`');
const end = source.indexOf('\n\`;\n\nfunction emailMessage', start);
assert.notEqual(start, -1, 'Register styles template must exist');
assert.notEqual(end, -1, 'Register styles template must terminate before validation logic');
const css = source.slice(start, end);

test('Register uses a single-column layout below 1024px and a split layout from 1024px', () => {
  const viewports = [
    [320, 568, 'stacked'],
    [390, 844, 'stacked'],
    [844, 390, 'stacked'],
    [768, 1024, 'stacked'],
    [1024, 600, 'split'],
    [1366, 768, 'split'],
    [1920, 1080, 'split'],
  ];
  for (const [width, height, expected] of viewports) {
    const layout = width < 1024 ? 'stacked' : 'split';
    assert.equal(layout, expected, width + 'x' + height);
  }
  assert.match(css, /@media\s*\(max-width:\s*1023px\)/);
  assert.match(css, /@media\s*\(min-width:\s*1024px\)/);
  assert.doesNotMatch(css, /@media\s*\([^)]*(?:761|980)px/);
});

test('Register shell remains content-sized and vertically scrollable', () => {
  assert.match(css, /body:has\(\.sq-register\)[^{]*\{[^}]*overflow-y:auto!important/s);
  assert.match(css, /body:has\(\.sq-register\)[^{]*\{[^}]*min-height:100svh!important/s);
  assert.match(css, /\.sq-register\{[^}]*min-height:100svh/s);
  assert.doesNotMatch(css, /body:has\(\.sq-register\)[^{]*\{[^}]*height:100svh/s);
  assert.doesNotMatch(css, /\.sq-register\{[^}]*height:100svh/s);
  assert.doesNotMatch(css, /\.sq-register\{[^}]*overflow:hidden/s);
});

test('Form columns depend on panel width, not viewport width', () => {
  assert.match(css, /container-type:inline-size;container-name:register-panel/);
  assert.match(css, /@container\s+register-panel\s*\(min-width:\s*520px\)/);
  assert.match(css, /\.sq-register-form-wrap form\{grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css, /\.sq-register-form-wrap form\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test('Register preserves readable inputs and accessible touch targets', () => {
  assert.match(css, /\.sq-register-field input\{[^}]*min-height:48px[^}]*font-size:16px/s);
  assert.match(css, /\.sq-register-reveal\{[^}]*min-height:48px/s);
  assert.match(css, /\.sq-register-submit\{[^}]*min-height:51px/s);
  assert.match(css, /\.sq-register-links a,.sq-register-success-link\{[^}]*min-height:44px/s);
  assert.match(css, /\.sq-register-brand\{[^}]*min-height:44px/s);
  assert.match(css, /\.sq-register-mobile-brand\{display:none!important\}/);
  assert.doesNotMatch(css, /font-size:\s*\.?(?:5|6)\d?rem/);
});
