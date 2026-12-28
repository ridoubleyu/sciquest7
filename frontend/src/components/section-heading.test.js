import test from 'node:test';
import assert from 'node:assert/strict';
import { createSectionHeading } from './section-heading.js';

test('Section heading supports a semantic page-level H1', () => {
  const html = createSectionHeading({
    title: 'Ekologi dan Keanekaragaman Hayati',
    level: 1,
    id: 'ekologi-page-title',
    align: 'left'
  });

  assert.match(html, /<h1\b/);
  assert.match(html, /id="ekologi-page-title"/);
  assert.match(html, /Ekologi dan Keanekaragaman Hayati/);
});

test('Section heading keeps H2 as its default level', () => {
  const html = createSectionHeading({ title: 'Tujuan Pembelajaran' });

  assert.match(html, /<h2\b/);
});

test('Section heading rejects unsupported heading levels', () => {
  assert.throws(
    () => createSectionHeading({ title: 'Judul tidak valid', level: 6 }),
    /Heading level "6" tidak didukung/
  );
});

test('Section heading generates unique IDs when configured by the caller', () => {
  const first = createSectionHeading({
    title: 'Peta Ekosistem',
    id: 'ekologi-map-title'
  });
  const second = createSectionHeading({
    title: 'Komponen Ekosistem',
    id: 'ekologi-components-title'
  });

  assert.match(first, /id="ekologi-map-title"/);
  assert.match(second, /id="ekologi-components-title"/);
  assert.notEqual(
    first.match(/id="([^"]+)"/)?.[1],
    second.match(/id="([^"]+)"/)?.[1]
  );
});
