import wordmark from '../assets/images/brand/sciquest7-wordmark.webp';
import { logout } from '../services/auth-service.js';
import {
  getAdminDashboardActivities,
  getAdminDashboardAnalytics,
  getAdminDashboardSummary
} from '../services/admin-dashboard-service.js';
import '../styles/dashboard-admin.css';

const ICONS = {
  dashboard: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="11" width="7" height="10" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
  quiz: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  challenge: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 1.9Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  empty: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>'
};

const icon = (name, className = '') => `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.activity}</svg>`;
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
const number = (value) => new Intl.NumberFormat('id-ID').format(Number(value || 0));
const periodLabels = { today: 'Hari ini', '7d': '7 hari terakhir', '30d': '30 hari terakhir', all: 'Keseluruhan' };

function jakartaParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, value]));
}

function getBuckets(period, rows) {
  if (period === 'all') {
    const existing = rows.map((row) => row.bucket).filter(Boolean).sort();
    if (!existing.length) return [];
    const [firstYear, firstMonth] = existing[0].split('-').map(Number);
    const now = jakartaParts();
    const lastYear = Number(now.year); const lastMonth = Number(now.month);
    const buckets = [];
    for (let year = firstYear, month = firstMonth; year < lastYear || (year === lastYear && month <= lastMonth);) {
      buckets.push(`${year}-${String(month).padStart(2, '0')}`);
      month += 1;
      if (month > 12) { month = 1; year += 1; }
    }
    return buckets;
  }

  const now = jakartaParts();
  const today = Date.UTC(Number(now.year), Number(now.month) - 1, Number(now.day));
  const days = period === 'today' ? 1 : period === '7d' ? 7 : 30;
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today - (days - index - 1) * 86400000);
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
  });
}

function renderLineChart({ rows, period, series, title }) {
  const buckets = getBuckets(period, rows);
  const lookup = new Map();
  rows.forEach((row) => {
    if (!lookup.has(row.bucket)) lookup.set(row.bucket, {});
    lookup.get(row.bucket)[row.type || 'total'] = Number(row.total || 0);
  });
  const values = series.flatMap((item) => buckets.map((bucket) => lookup.get(bucket)?.[item.key] || 0));
  if (!buckets.length || !values.some((value) => value > 0)) {
    return `<div class="sq-admin-empty">${icon('empty')}<p>Belum ada data untuk ${esc(periodLabels[period].toLowerCase())}.</p></div>`;
  }

  const width = 700; const height = 225; const left = 42; const right = 14; const top = 15; const bottom = 36;
  const plotWidth = width - left - right; const plotHeight = height - top - bottom;
  const maximum = Math.max(1, ...values); const x = (index) => left + (buckets.length < 2 ? plotWidth / 2 : index * plotWidth / (buckets.length - 1));
  const y = (value) => top + plotHeight - (value / maximum) * plotHeight;
  const ticks = [0, Math.ceil(maximum / 2), maximum];
  const axes = ticks.map((tick) => `<g><line x1="${left}" y1="${y(tick)}" x2="${width - right}" y2="${y(tick)}" class="sq-admin-chart-gridline"/><text x="${left - 10}" y="${y(tick) + 4}" text-anchor="end" class="sq-admin-chart-label">${number(tick)}</text></g>`).join('');
  const lines = series.map((item) => {
    const points = buckets.map((bucket, index) => `${x(index)},${y(lookup.get(bucket)?.[item.key] || 0)}`).join(' ');
    const circles = buckets.map((bucket, index) => {
      const value = lookup.get(bucket)?.[item.key] || 0;
      return `<circle cx="${x(index)}" cy="${y(value)}" r="3.5" fill="${item.color}" class="sq-admin-chart-dot"><title>${esc(item.label)} Â· ${esc(bucket)}: ${number(value)}</title></circle>`;
    }).join('');
    return `<polyline points="${points}" fill="none" stroke="${item.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${circles}`;
  }).join('');
  const step = Math.max(1, Math.ceil(buckets.length / 6));
  const labels = buckets.map((bucket, index) => index % step === 0 || index === buckets.length - 1
    ? `<text x="${x(index)}" y="${height - 8}" text-anchor="middle" class="sq-admin-chart-label">${esc(period === 'all' ? bucket : bucket.slice(5))}</text>` : '').join('');
  const legend = series.map((item) => `<span><i style="--legend-color:${item.color}"></i>${esc(item.label)}</span>`).join('');
  return `<div class="sq-admin-chart-wrap"><svg class="sq-admin-line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">${axes}${lines}${labels}</svg><div class="sq-admin-legend">${legend}</div></div>`;
}

function renderBarChart(rows, period) {
  if (!rows.length) return `<div class="sq-admin-empty">${icon('empty')}<p>Katalog materi belum memiliki data.</p></div>`;
  const max = Math.max(1, ...rows.map((row) => Number(row.completedSubchapters || 0)));
  return `<div class="sq-admin-bars">${rows.map((row) => {
    const value = Number(row.completedSubchapters || 0);
    return `<div class="sq-admin-bar-row"><div class="sq-admin-bar-meta"><span title="${esc(row.chapterTitle)}">${esc(row.chapterTitle)}</span><strong>${number(value)}</strong></div><div class="sq-admin-bar-track" role="img" aria-label="${esc(row.chapterTitle)}: ${number(value)} penyelesaian submateri pada ${esc(periodLabels[period])}"><i style="width:${Math.round(value / max * 100)}%"></i></div></div>`;
  }).join('')}</div><p class="sq-admin-chart-note">Jumlah penyelesaian submateri oleh siswa, bukan jumlah materi tuntas.</p>`;
}

function renderSummary(data, period) {
  const registrationComparison = data.studentRegistrations;
  const registrationNote = period === 'all' || registrationComparison?.current === null
    ? 'Akun siswa terdaftar'
    : `${number(registrationComparison?.current)} siswa baru Â· ${registrationComparison?.delta > 0 ? 'naik' : registrationComparison?.delta < 0 ? 'turun' : 'sama'} ${number(Math.abs(registrationComparison?.delta || 0))} dari periode sebelumnya`;
  const cards = [
    { label: 'Total siswa', value: data.students, icon: 'users', tone: 'sage', note: registrationNote },
    { label: 'Total materi', value: data.chapters, icon: 'book', tone: 'terracotta', note: 'Seluruh bab tersedia' },
    { label: 'Total submateri', value: data.subchapters, icon: 'book', tone: 'mustard', note: 'Seluruh subbab tersedia' },
    { label: 'Total quiz', value: data.quizzes, icon: 'quiz', tone: 'sage', note: 'Quiz pada katalog' },
    { label: 'Total tantangan', value: data.challenges, icon: 'challenge', tone: 'terracotta', note: 'Tantangan tersedia' },
    { label: 'Total pengerjaan', value: data.attempts?.total, icon: 'activity', tone: 'espresso', note: `${number(data.attempts?.quizzes)} quiz Â· ${number(data.attempts?.challenges)} tantangan Â· ${periodLabels[period].toLowerCase()}` }
  ];
  return cards.map((card) => `<article class="sq-admin-stat sq-admin-stat--${card.tone}"><div class="sq-admin-stat-top"><span>${esc(card.label)}</span><i>${icon(card.icon)}</i></div><strong>${number(card.value)}</strong><small>${esc(card.note)}</small></article>`).join('');
}

function formatActivityDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Waktu tidak tersedia';
  return new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function renderActivities(items) {
  if (!items.length) return `<div class="sq-admin-empty">${icon('empty')}<p>Belum ada aktivitas siswa pada periode ini.</p></div>`;
  const activityIcons = { registration: 'users', subchapter: 'book', quiz: 'quiz', challenge: 'challenge', xp: 'activity' };
  return `<ol class="sq-admin-activity-list">${items.map((item) => `<li><span class="sq-admin-activity-icon sq-admin-activity-icon--${esc(item.type)}">${icon(activityIcons[item.type] || 'activity')}</span><div class="sq-admin-activity-copy"><p><strong>${esc(item.studentName)}</strong> ${esc(item.description)}${item.relatedTitle ? ` <b>${esc(item.relatedTitle)}</b>` : ''}</p><time datetime="${esc(item.occurredAt)}">${esc(formatActivityDate(item.occurredAt))}</time></div></li>`).join('')}</ol>`;
}

export function renderPage({ state, navigate, route }) {
  let root;
  let currentPeriod = '7d';
  let drawerOpen = false;
  const requestVersions = { summary: 0, analytics: 0, activities: 0 };
  const user = state?.getCurrentUser?.() || state?.getState?.().auth?.user || {};
  const isUsersPage = route?.id?.startsWith('admin-user');
  const isMaterialPage = route?.id?.startsWith('admin-material') || route?.id?.startsWith('admin-submaterial');
  const isQuizPage = route?.id?.startsWith('admin-quiz') || route?.id === 'admin-quizzes';
  const isChallengePage = route?.id?.startsWith('admin-challenge');
  const isMonitoringPage = route?.id?.startsWith('admin-monitoring');
  const isManagementPage = isUsersPage || isMaterialPage || isQuizPage || isChallengePage || isMonitoringPage;

  return {
    html: '<div data-admin-dashboard></div>',
    async mount({ outlet }) {
      root = outlet.querySelector('[data-admin-dashboard]');
      if (!root) return;
      if (user.role !== 'admin') {
        root.innerHTML = '<section class="sq-admin-access-error" role="alert"><h1>Akses admin diperlukan</h1><p>Masuk dengan akun administrator untuk membuka dashboard.</p></section>';
        return;
      }

      const name = user.name || 'Admin SciQuest';
      const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
      root.innerHTML = `
        <button class="sq-admin-backdrop" type="button" data-drawer-backdrop aria-label="Tutup navigasi admin" hidden></button>
        <div class="sq-admin-shell">
          <aside id="admin-navigation-drawer" class="sq-admin-sidebar" data-admin-sidebar aria-label="Navigasi admin">
            <a class="sq-admin-brand" href="/dashboard/admin" data-admin-home><img src="${wordmark}" alt="SciQuest7"><span>ADMIN PANEL</span></a>
            <div class="sq-admin-nav-label">RUANG KERJA</div>
            <nav class="sq-admin-nav">
              <a class="sq-admin-nav-item ${isManagementPage ? '' : 'is-active'}" href="/dashboard/admin" data-admin-home ${isManagementPage ? '' : 'aria-current="page"'}>${icon('dashboard')}<span>Dashboard</span><i></i></a>
              <div class="sq-admin-nav-label">MANAJEMEN</div>
              <a class="sq-admin-nav-item ${isUsersPage ? 'is-active' : ''}" href="/admin/pengguna" data-admin-users-link ${isUsersPage ? 'aria-current="page"' : ''}>${icon('users')}<span>Pengguna</span><i></i></a>
              <a class="sq-admin-nav-item ${isMaterialPage ? 'is-active' : ''}" href="/admin/materi" data-admin-materials-link ${isMaterialPage ? 'aria-current="page"' : ''}>${icon('book')}<span>Materi</span><i></i></a>
              <a class="sq-admin-nav-item ${isQuizPage ? 'is-active' : ''}" href="/admin/kuis" data-admin-quizzes-link ${isQuizPage ? 'aria-current="page"' : ''}>${icon('quiz')}<span>Quiz</span><i></i></a>
              <a class="sq-admin-nav-item ${isChallengePage ? 'is-active' : ''}" href="/admin/tantangan" data-admin-challenges-link ${isChallengePage ? 'aria-current="page"' : ''}>${icon('challenge')}<span>Tantangan</span><i></i></a>
              <div class="sq-admin-nav-label">ANALITIK</div>
              <a class="sq-admin-nav-item ${isMonitoringPage ? 'is-active' : ''}" href="/admin/monitoring" data-admin-monitoring-link ${isMonitoringPage ? 'aria-current="page"' : ''}>${icon('monitor')}<span>Monitoring siswa</span><i></i></a>
              <button class="sq-admin-nav-item" type="button" disabled title="Manajemen media belum tersedia">${icon('image')}<span>Media</span><small>Segera</small></button>
              <button class="sq-admin-nav-item" type="button" disabled title="Pengaturan admin belum tersedia">${icon('settings')}<span>Pengaturan</span><small>Segera</small></button>
            </nav>
            <div class="sq-admin-sidebar-bottom">
              <a class="sq-admin-profile" href="/profil" data-admin-profile><span class="sq-admin-avatar">${esc(initials)}</span><span><strong>${esc(name)}</strong><small>Administrator</small></span><b>â†—</b></a>
              <button class="sq-admin-logout" type="button" data-admin-logout>${icon('logout')}Keluar</button>
            </div>
          </aside>
          <main class="sq-admin-main">
            <header class="sq-admin-topbar">
              <button class="sq-admin-menu-toggle" type="button" data-menu-toggle aria-label="Buka navigasi admin" aria-controls="admin-navigation-drawer" aria-expanded="false">${icon('menu')}</button>
            <div class="sq-admin-breadcrumb"><span>Admin</span><i>/</i><strong>${isUsersPage ? 'Manajemen Pengguna' : isMaterialPage ? 'Manajemen Materi' : isQuizPage ? 'Manajemen Kuis' : isChallengePage ? 'Manajemen Tantangan' : isMonitoringPage ? 'Monitoring Siswa' : 'Dashboard'}</strong></div>
              <div class="sq-admin-topbar-right"><span class="sq-admin-date">${icon('calendar')}<span>${esc(new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'full' }).format(new Date()))}</span></span><span class="sq-admin-top-avatar" aria-label="${esc(name)}">${esc(initials)}</span></div>
            </header>
            <div class="sq-admin-content" ${isUsersPage ? 'data-admin-user-content' : isMaterialPage ? 'data-admin-material-content' : isQuizPage ? 'data-admin-quiz-content' : isChallengePage ? 'data-admin-challenge-content' : isMonitoringPage ? 'data-admin-monitoring-content' : ''}>
              ${isManagementPage ? '' : `
              <section class="sq-admin-welcome"><div><p class="sq-admin-eyebrow">SCIQUEST7 Â· PENGELOLAAN PEMBELAJARAN</p><h1>Selamat datang kembali, ${esc(name.split(' ')[0])}.</h1><p>Berikut ringkasan aktivitas pembelajaran di platform SciQuest7.</p></div><label class="sq-admin-period">${icon('calendar')}<select data-period aria-label="Filter periode">${Object.entries(periodLabels).map(([key, label]) => `<option value="${key}" ${key === currentPeriod ? 'selected' : ''}>${label}</option>`).join('')}</select><span class="sq-admin-select-chevron">âŒ„</span></label></section>
              <section class="sq-admin-stats" aria-label="Statistik utama" data-summary aria-live="polite">${Array.from({ length: 6 }, () => '<div class="sq-admin-stat sq-admin-skeleton"><i></i><b></b><span></span></div>').join('')}</section>
              <div class="sq-admin-dashboard-grid">
                <section class="sq-admin-panel sq-admin-chart-panel"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">PERTUMBUHAN</p><h2>Pendaftaran siswa</h2></div><span class="sq-admin-panel-icon">${icon('users')}</span></div><div data-chart="registrations" aria-live="polite"><div class="sq-admin-chart-skeleton"></div></div></section>
                <section class="sq-admin-panel sq-admin-chart-panel"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">KETERLIBATAN</p><h2>Aktivitas belajar</h2></div><span class="sq-admin-panel-icon">${icon('activity')}</span></div><div data-chart="learning" aria-live="polite"><div class="sq-admin-chart-skeleton"></div></div></section>
                <section class="sq-admin-panel sq-admin-chart-panel"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">PROGRES SISWA</p><h2>Penyelesaian submateri</h2></div><span class="sq-admin-panel-icon">${icon('book')}</span></div><div data-chart="completions" aria-live="polite"><div class="sq-admin-chart-skeleton"></div></div></section>
                <section class="sq-admin-panel sq-admin-chart-panel"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">PENILAIAN</p><h2>Pengerjaan quiz & tantangan</h2></div><span class="sq-admin-panel-icon">${icon('quiz')}</span></div><div data-chart="attempts" aria-live="polite"><div class="sq-admin-chart-skeleton"></div></div></section>
              </div>
              <div class="sq-admin-lower-grid">
                <section class="sq-admin-panel sq-admin-activities"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">TERKINI</p><h2>Aktivitas terbaru</h2></div><span class="sq-admin-activity-period">${icon('clock')}<span data-activity-period>7 hari terakhir</span></span></div><div data-activities aria-live="polite"><div class="sq-admin-activity-skeleton"></div></div></section>
                <section class="sq-admin-panel sq-admin-quick"><div class="sq-admin-panel-heading"><div><p class="sq-admin-eyebrow">AKSES CEPAT</p><h2>Kelola platform</h2></div></div><p class="sq-admin-quick-intro">Pilih modul untuk melanjutkan pekerjaan administratif.</p><div class="sq-admin-quick-list">
                  <a href="/admin/materi/tambah" data-admin-materials-link>${icon('plus')}<span><strong>Tambah materi</strong><small>Kelola bab dan konten</small></span><b>â†—</b></a>
                  <a href="/admin/kuis/tambah" data-admin-quizzes-link>${icon('plus')}<span><strong>Tambah quiz</strong><small>Kelola penilaian siswa</small></span><b>â†—</b></a>
                  <a href="/admin/tantangan/tambah" data-admin-challenges-link>${icon('plus')}<span><strong>Tambah tantangan</strong><small>Kelola aktivitas interaktif</small></span><b>↗</b></a>
                  <a href="/admin/pengguna" data-admin-users-link>${icon('users')}<span><strong>Lihat pengguna</strong><small>Kelola akun siswa</small></span><b>↗</b></a>
                  <a href="/admin/monitoring" data-admin-monitoring-link>${icon('monitor')}<span><strong>Monitoring siswa</strong><small>Pantau progres dan hasil belajar</small></span><b>↗</b></a>
                </div></section>
              </div>
              <footer class="sq-admin-footer"><span>SCIQUEST7 Â· PANEL ADMINISTRASI</span><span>Data diperbarui dari database aplikasi</span></footer>
              `}
            </div>
          </main>
        </div>`;

      const setSectionError = (selector, section, error) => {
        const target = root.querySelector(selector);
        if (!target) return;
        console.error(`[SciQuest7 Admin] Gagal memuat ${section}.`, error);
        target.innerHTML = `<div class="sq-admin-section-error"><p>${section === 'ringkasan' ? 'Ringkasan statistik' : section} gagal dimuat.</p><button type="button" data-retry-section="${section}">Coba lagi</button></div>`;
      };

      const loadSummary = async () => {
        const period = currentPeriod;
        const requestVersion = ++requestVersions.summary;
        const target = root.querySelector('[data-summary]');
        target.innerHTML = Array.from({ length: 6 }, () => '<div class="sq-admin-stat sq-admin-skeleton"><i></i><b></b><span></span></div>').join('');
        try {
          const data = await getAdminDashboardSummary(period);
          if (requestVersion !== requestVersions.summary) return;
          target.innerHTML = renderSummary(data, period);
        } catch (error) {
          if (requestVersion === requestVersions.summary) setSectionError('[data-summary]', 'ringkasan', error);
        }
      };

      const loadAnalytics = async () => {
        const period = currentPeriod;
        const requestVersion = ++requestVersions.analytics;
        root.querySelectorAll('[data-chart]').forEach((target) => { target.innerHTML = '<div class="sq-admin-chart-skeleton"></div>'; });
        try {
          const data = await getAdminDashboardAnalytics(period);
          if (requestVersion !== requestVersions.analytics) return;
          const charts = data.charts || {};
          const showChart = (selector, key, render) => {
            const chart = charts[key];
            if (!chart || chart.status !== 'success') {
              setSectionError(selector, 'grafik', new Error(chart?.message || 'Sumber data grafik belum tersedia.'));
              return;
            }
            root.querySelector(selector).innerHTML = render(chart.data || []);
          };
          showChart('[data-chart="registrations"]', 'registrations', (rows) => renderLineChart({ rows: rows.map((row) => ({ ...row, type: 'total' })), period, series: [{ key: 'total', label: 'Siswa baru', color: '#b66f54' }], title: 'Grafik pendaftaran siswa' }));
          showChart('[data-chart="learning"]', 'learningActivity', (rows) => renderLineChart({ rows, period, series: [{ key: 'quiz', label: 'Quiz', color: '#b66f54' }, { key: 'challenge', label: 'Tantangan', color: '#718b70' }, { key: 'subchapter', label: 'Submateri selesai', color: '#c5a458' }], title: 'Grafik aktivitas belajar' }));
          showChart('[data-chart="completions"]', 'materialCompletions', (rows) => renderBarChart(rows, period));
          showChart('[data-chart="attempts"]', 'assessmentAttempts', (rows) => renderLineChart({ rows, period, series: [{ key: 'quiz', label: 'Quiz', color: '#b66f54' }, { key: 'challenge', label: 'Tantangan', color: '#718b70' }], title: 'Perbandingan pengerjaan quiz dan tantangan' }));
        } catch (error) {
          if (requestVersion === requestVersions.analytics) root.querySelectorAll('[data-chart]').forEach((target) => setSectionError(`[data-chart="${target.dataset.chart}"]`, 'grafik', error));
        }
      };

      const loadActivities = async () => {
        const period = currentPeriod;
        const requestVersion = ++requestVersions.activities;
        root.querySelector('[data-activity-period]').textContent = periodLabels[period];
        root.querySelector('[data-activities]').innerHTML = '<div class="sq-admin-activity-skeleton"></div>';
        try {
          const data = await getAdminDashboardActivities(period);
          if (requestVersion !== requestVersions.activities) return;
          root.querySelector('[data-activities]').innerHTML = renderActivities(data.activities || []);
        } catch (error) {
          if (requestVersion === requestVersions.activities) setSectionError('[data-activities]', 'aktivitas', error);
        }
      };

      const loadAll = () => Promise.all([loadSummary(), loadAnalytics(), loadActivities()]);
      const closeDrawer = () => {
        drawerOpen = false;
        root.querySelector('.sq-admin-shell')?.classList.remove('is-drawer-open');
        root.querySelector('[data-menu-toggle]')?.setAttribute('aria-expanded', 'false');
        const backdrop = root.querySelector('[data-drawer-backdrop]');
        if (backdrop) backdrop.hidden = true;
      };
      const openDrawer = () => {
        drawerOpen = true;
        root.querySelector('.sq-admin-shell')?.classList.add('is-drawer-open');
        root.querySelector('[data-menu-toggle]')?.setAttribute('aria-expanded', 'true');
        const backdrop = root.querySelector('[data-drawer-backdrop]');
        if (backdrop) backdrop.hidden = false;
      };

      const onChange = (event) => {
        if (event.target.matches('[data-period]')) {
          currentPeriod = event.target.value;
          loadAll();
        }
      };
      const onClick = (event) => {
        if (event.target.closest('[data-menu-toggle]')) { drawerOpen ? closeDrawer() : openDrawer(); return; }
        if (event.target.closest('[data-drawer-backdrop]')) { closeDrawer(); return; }
        const retry = event.target.closest('[data-retry-section]');
        if (retry) {
          const section = retry.dataset.retrySection;
          if (section === 'ringkasan') loadSummary();
          else if (section === 'aktivitas') loadActivities();
          else loadAnalytics();
          return;
        }
        const logoutButton = event.target.closest('[data-admin-logout]');
        if (logoutButton) { logout({ state }); if (navigate) navigate('/login', { replace: true }); return; }
        const link = event.target.closest('[data-admin-home], [data-admin-profile], [data-admin-users-link], [data-admin-materials-link], [data-admin-quizzes-link], [data-admin-challenges-link], [data-admin-monitoring-link]');
        if (link && navigate) { event.preventDefault(); closeDrawer(); navigate(link.getAttribute('href')); }
      };
      const onKeydown = (event) => { if (event.key === 'Escape' && drawerOpen) closeDrawer(); };

      root.addEventListener('change', onChange);
      root.addEventListener('click', onClick);
      root.addEventListener('keydown', onKeydown);
      let userPageCleanup = null;
      if (isUsersPage) {
        const module = await import('./admin/pengguna-admin.js');
        userPageCleanup = await module.mountAdminUsersPage({ root: root.querySelector('[data-admin-user-content]'), route, navigate });
      } else if (isMaterialPage) {
        const module = await import('./admin/materi-admin.js');
        userPageCleanup = await module.mountAdminMaterialsPage({ root: root.querySelector('[data-admin-material-content]'), route, navigate });
      } else if (isQuizPage) {
        const quizPageModules = {
          'admin-quiz-create': () => import('./admin/kuis-form-admin.js'),
          'admin-quiz-edit': () => import('./admin/kuis-form-admin.js'),
          'admin-quiz-settings': () => import('./admin/pengaturan-kuis-admin.js'),
          'admin-quiz-questions': () => import('./admin/soal-kuis-admin.js'),
          'admin-quiz-detail': () => import('./admin/kuis-detail-admin.js'),
          'admin-quiz-preview': () => import('./admin/preview-kuis-admin.js'),
          'admin-quiz-results': () => import('./admin/hasil-kuis-admin.js'),
          'admin-quiz-attempt': () => import('./admin/hasil-kuis-admin.js'),
          'admin-quizzes': () => import('./admin/kuis-admin.js')
        };
        const module = await (quizPageModules[route.id] || quizPageModules['admin-quizzes'])();
        userPageCleanup = await module.mountAdminQuizPage({ root: root.querySelector('[data-admin-quiz-content]'), route, navigate });
      } else if (isChallengePage) {
        const module = await import('./admin/tantangan-admin.js');
        userPageCleanup = await module.mountAdminChallengePage({ root: root.querySelector('[data-admin-challenge-content]'), route, navigate });
      } else if (isMonitoringPage) {
        const module = await import('./admin/monitoring-siswa-admin.js');
        userPageCleanup = await module.mountAdminMonitoringPage({ root: root.querySelector('[data-admin-monitoring-content]'), route, navigate });
      } else {
        loadAll();
      }

      return () => {
        userPageCleanup?.();
        root?.removeEventListener('change', onChange);
        root?.removeEventListener('click', onClick);
        root?.removeEventListener('keydown', onKeydown);
      };
    }
  };
}
