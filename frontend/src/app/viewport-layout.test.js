import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const style = await readFile(new URL('../style.css', import.meta.url), 'utf8');
const layout = await readFile(new URL('../styles/layout.css', import.meta.url), 'utf8');
const app = await readFile(new URL('./app.js', import.meta.url), 'utf8');

test('fixed notification overlay is excluded from shell flex children', () => {
  assert.match(style, /\.sq-shell\s*>\s*:not\(\.sq-ambient-layer\):not\(\.sq-notification-region\):not\(\[data-sq-announcements\]\)\s*\{/);
  assert.match(layout, /\.sq-notification-region\s*\{[\s\S]*?position:\s*fixed\s*;/);
});

test('all routed pages have a dedicated 200ms entry preset', () => {
  const expectedRoutes = [
    'home', 'register', 'login', 'dashboard', 'dashboard-siswa', 'tantangan',
    'expedition', 'tantangan-world', 'progres', 'dashboard-admin',
    'admin-users', 'admin-users-create', 'admin-user-detail', 'admin-user-edit',
    'admin-materials', 'admin-material-create', 'admin-material-detail',
    'admin-material-edit', 'admin-submaterial-create', 'admin-submaterial-edit',
    'admin-submaterial-editor', 'admin-quizzes', 'admin-quiz-create',
    'admin-challenges', 'admin-challenge-create', 'admin-challenge-edit',
    'admin-challenge-detail', 'admin-challenge-preview', 'admin-monitoring',
    'admin-monitoring-detail', 'materi', 'zat', 'klasifikasi', 'ekologi',
    'materi-pengalaman-subbab', 'quiz', 'profil', 'pengaturan', 'tentang',
    'not-found', 'access-denied', 'route-error'
  ];
  for (const routeId of expectedRoutes) {
    const key = routeId.includes('-') ? "'" + routeId + "':" : routeId + ':';
    assert.ok(app.includes(key), 'Missing transition preset: ' + routeId);
  }
  assert.match(app, /\{ duration:\s*200,\s*easing:\s*preset\.easing,\s*fill:\s*'both' \}/);
  assert.doesNotMatch(app, /document\.documentElement\.dataset\.sqMotion\s*===\s*'off'\s*\|\|/);
});
