import '../styles/progres.css';
import '../styles/full-width-layout.css';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, getLearningActivityHistory } from '../services/progres-service.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const num = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
const formatDate = (value, { dateStyle = 'medium', timeStyle } = {}) => {
  if (!value) return 'Waktu tidak tersedia';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Waktu tidak tersedia';
  return new Intl.DateTimeFormat('id-ID', { dateStyle, ...(timeStyle ? { timeStyle } : {}) }).format(date);
};
const safeAvatar = (value) => {
  if (typeof value !== 'string' || !value.trim()) return '';
  try { const url = new URL(value, window.location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
  catch { return ''; }
};

export function renderPage({ state, navigate }) {
  let root;
  let active = true;
  const model = {
    profile: { status: 'loading', value: null, error: '' },
    progress: { status: 'loading', value: null, error: '' },
    xp: { status: 'loading', value: null, error: '', offset: 0, filter: '' },
    activity: { status: 'loading', value: null, error: '', offset: 0 }
  };

  const authUser = state?.getState?.().auth?.user ?? {};
  const userName = () => model.profile.value?.name || authUser.name || 'Siswa';
  const renderLoading = (height = 100) => `<div class="sq-progress-skeleton" style="min-height:${height}px" role="status" aria-busy="true"><span></span><span></span></div>`;
  const retry = (key, message) => `<div class="sq-progress-error" role="alert"><p>${esc(message || 'Bagian ini belum dapat dimuat.')}</p><button type="button" data-retry="${key}">Coba lagi</button></div>`;

  const getSummary = () => {
    const stats = model.profile.value?.statistics ?? {};
    const progress = model.progress.value;
    return {
      stats,
      progress,
      totalXP: model.xp.value?.summary?.totalXP ?? model.profile.value?.totalXP,
      quizAttempts: stats.quizAttempts,
      quizCompleted: stats.completedQuizzes,
      challengeAttempts: stats.challengeAttempts,
      challengeCompleted: stats.completedChallenges
    };
  };

  const renderOverview = () => {
    if (model.progress.status === 'loading' || model.xp.status === 'loading' || model.profile.status === 'loading') return renderLoading(112);
    const { progress, totalXP, challengeCompleted } = getSummary();
    const completed = progress?.completedLessons;
    const total = progress?.totalLessons;
    const percentage = progress?.completionPercentage;
    const stats = model.profile.value?.statistics ?? {};
    const icons = {
      book: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 11.5c6.1-2.2 11.5-1.2 16 2.2v25c-4.5-3.4-9.9-4.4-16-2.2z"/><path d="M40 11.5c-6.1-2.2-11.5-1.2-16 2.2v25c4.5-3.4 9.9-4.4 16-2.2z"/><path d="M13 18c3.2-.8 6.1-.3 8.8 1.2M13 24c3.2-.8 6.1-.3 8.8 1.2M35 18c-3.2-.8-6.1-.3-8.8 1.2M35 24c-3.2-.8-6.1-.3-8.8 1.2"/></svg>',
      compass: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="11"/><path d="m30.5 17.5-4.2 9.3-8.8 4 4-8.8z"/><circle cx="24" cy="24" r="2"/></svg>',
      star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m24 5 5.5 11.2L42 18l-9 8.8 2.1 12.5L24 33.4l-11.1 5.9L15 26.8 6 18l12.5-1.8z"/><path d="m24 13 3.2 6.5 7.2 1-5.2 5.1 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5.1 7.2-1z"/></svg>',
      shield: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5 39 11v11c0 9.2-6 16.1-15 21-9-4.9-15-11.8-15-21V11z"/><path d="m16.5 23.5 5 5 10-11"/></svg>'
    };
    const cards = [
      { icon: icons.book, label: 'MATERI SELESAI', value: completed == null || total == null ? '—' : num(completed) + '/' + num(total), note: 'subbab dituntaskan' },
      { icon: icons.compass, label: 'PROGRES BELAJAR', value: percentage == null ? '—' : num(percentage) + '%', note: 'dari seluruh materi' },
      { icon: icons.star, label: 'TOTAL XP', value: totalXP == null ? '—' : num(totalXP) + ' XP', note: 'poin terkumpul', reward: true },
      { icon: icons.shield, label: 'TANTANGAN LULUS', value: challengeCompleted == null ? '—' : num(challengeCompleted), note: num(stats.challengeAttempts) + ' percobaan' }
    ];
    return '<div class="sq-progress-overview">' + cards.map((card) =>
      '<article class="sq-progress-stat' + (card.reward ? ' is-reward' : '') + '">' +
        '<span class="sq-progress-stat-icon" aria-hidden="true">' + card.icon + '</span>' +
        '<small>' + card.label + '</small><b>' + esc(card.value) + '</b><p>' + esc(card.note) + '</p>' +
      '</article>'
    ).join('') + '</div>';
  };

    const renderMaterialProgress = () => {
    if (model.progress.status === 'loading') return renderLoading(220);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const progress = model.progress.value;
    const materials = progress?.materials ?? [];
    if (!materials.length) return `<div class="sq-progress-empty"><span>◈</span><h3>Belum ada materi untuk dihitung</h3><p>Progres akan tampil setelah katalog materi tersedia.</p><a href="/materi" data-route class="sq-progress-link-button">Jelajahi materi</a></div>`;
    return `<div class="sq-progress-materials">${materials.map((chapter) => {
      const pct = Math.max(0, Math.min(100, num(chapter.percentage)));
      const status = chapter.isCompleted ? 'Selesai' : chapter.completedLessons > 0 ? 'Sedang dipelajari' : 'Belum dimulai';
      const target = (chapter.subchapters ?? []).find((lesson) => !lesson.isCompleted) ?? chapter.subchapters?.[0];
      return `<article class="sq-progress-material"><div class="sq-progress-material-head"><span class="sq-progress-material-mark">${String(chapter.chapterId).padStart(2, '0')}</span><div><small>MATERI IPA</small><h3>${esc(chapter.title)}</h3></div><span class="sq-progress-state ${chapter.isCompleted ? 'is-done' : chapter.completedLessons ? 'is-active' : ''}">${status}</span></div><div class="sq-progress-track" role="progressbar" aria-label="Progres ${esc(chapter.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div><div class="sq-progress-material-foot"><span>${num(chapter.completedLessons)} dari ${num(chapter.totalLessons)} subbab selesai</span><b>${pct}%</b></div>${target ? `<a href="/materi/pengalaman?subchapterId=${encodeURIComponent(target.subchapterId)}" data-route>${chapter.isCompleted ? 'Buka kembali materi' : chapter.completedLessons ? 'Lanjutkan materi' : 'Mulai materi'} ↗</a>` : ''}</article>`;
    }).join('')}</div>`;
  };

  const renderXP = () => {
    if (model.xp.status === 'loading') return renderLoading(230);
    if (model.xp.status === 'error') return retry('xp', model.xp.error);
    const data = model.xp.value;
    const transactions = data?.transactions ?? [];
    const summary = data?.summary;
    const filter = model.xp.filter;
    return `<div class="sq-progress-xp-summary"><div><small>XP TERKUMPUL</small><b>${num(summary?.totalXP)} <span>XP</span></b><p>${summary?.isConsistent === false ? 'Ringkasan transaksi dan total akun belum cocok.' : 'Total XP akun saat ini.'}</p></div><div class="sq-progress-xp-breakdown"><span>Quiz <b>${num(summary?.breakdown?.quizXP)} XP</b></span><span>Tantangan <b>${num(summary?.breakdown?.challengeXP)} XP</b></span></div></div><div class="sq-progress-list-heading"><h3>Riwayat XP</h3><label>Sumber<select data-xp-filter aria-label="Filter transaksi XP"><option value="" ${filter === '' ? 'selected' : ''}>Semua sumber</option><option value="quiz" ${filter === 'quiz' ? 'selected' : ''}>Quiz</option><option value="challenge" ${filter === 'challenge' ? 'selected' : ''}>Tantangan</option></select></label></div>${transactions.length ? `<ol class="sq-progress-xp-list">${transactions.map((item) => `<li><span class="sq-progress-activity-icon ${item.sourceType === 'quiz' ? 'is-quiz' : 'is-challenge'}">${item.sourceType === 'quiz' ? 'Q' : '✦'}</span><span class="sq-progress-activity-main"><b>${esc(item.sourceTitle || item.description)}</b><small>${item.sourceType === 'quiz' ? 'Quiz lulus' : item.sourceType === 'challenge' ? 'Tantangan lulus' : 'XP'} · ${esc(formatDate(item.createdAt, { dateStyle: 'medium', timeStyle: 'short' }))}</small></span><strong>+${num(item.xpAmount)} XP</strong></li>`).join('')}</ol>` : `<div class="sq-progress-empty sq-progress-empty--compact"><p>Belum ada transaksi XP untuk filter ini.</p></div>`}<div class="sq-progress-pagination"><span>${data.pagination.total ? `${Math.min(transactions.length, data.pagination.total)} dari ${data.pagination.total} transaksi` : 'Belum ada transaksi XP'}</span>${data.pagination.hasMore ? '<button type="button" data-xp-more>Muat lebih banyak</button>' : ''}</div>`;
  };

  const renderActivities = () => {
    if (model.activity.status === 'loading') return renderLoading(260);
    if (model.activity.status === 'error') return retry('activity', model.activity.error);
    const data = model.activity.value;
    const items = data?.activities ?? [];
    const label = { material: 'Materi selesai', quiz: 'Quiz', challenge: 'Tantangan' };
    const icon = { material: '◈', quiz: 'Q', challenge: '✦' };
    const textStatus = (item) => item.activityType === 'material' ? 'Subbab selesai' : item.status === 'passed' ? 'Lulus' : 'Perlu latihan lagi';
    return items.length ? `<ol class="sq-progress-timeline">${items.map((item) => `<li><span class="sq-progress-activity-icon is-${esc(item.activityType)}">${icon[item.activityType] || '•'}</span><div><small>${label[item.activityType] || 'Aktivitas'} · ${esc(formatDate(item.occurredAt, { dateStyle: 'medium', timeStyle: 'short' }))}</small><h3>${esc(item.title)}</h3><p>${esc(item.relatedTitle || item.materialTitle || '')}${item.score != null ? ` · Nilai ${num(item.score)}%` : ''}</p><span class="sq-progress-activity-status ${item.status === 'passed' || item.status === 'completed' ? 'is-positive' : ''}">${textStatus(item)}</span></div></li>`).join('')}</ol><div class="sq-progress-pagination"><span>${Math.min(items.length, data.pagination.total)} dari ${data.pagination.total} aktivitas</span>${data.pagination.hasMore ? '<button type="button" data-activity-more>Muat lebih banyak</button>' : ''}</div>` : `<div class="sq-progress-empty"><span>⌁</span><h3>Belum ada aktivitas</h3><p>Selesaikan materi, kuis, atau tantangan untuk mulai mengisi riwayat ini.</p><a href="/materi" data-route class="sq-progress-link-button">Mulai dari materi</a></div>`;
  };

  const renderQuizPerformance = () => {
    if (model.profile.status === 'loading' || model.activity.status === 'loading') return renderLoading(220);
    if (model.profile.status === 'error') return retry('profile', model.profile.error);
    const stats = model.profile.value?.statistics ?? {};
    const quizActivities = (model.activity.value?.activities ?? []).filter((item) => item.activityType === 'quiz' && item.score != null).slice(0, 6).reverse();
    const attempts = num(stats.quizAttempts);
    if (!attempts) return `<div class="sq-progress-empty"><span>Q</span><h3>Belum ada quiz yang dikerjakan</h3><p>Kerjakan kuis untuk melihat perkembangan nilaimu.</p><a href="/quiz" data-route class="sq-progress-link-button">Buka quiz</a></div>`;
    const average = Number(stats.averageQuizScore);
    const points = quizActivities.map((item, index) => ({ x: quizActivities.length === 1 ? 50 : 12 + index * (76 / (quizActivities.length - 1)), y: 112 - num(item.score) * 0.88, score: num(item.score), title: item.title }));
    const chart = quizActivities.length ? `<div class="sq-progress-chart-wrap"><svg class="sq-progress-chart" viewBox="0 0 100 125" role="img" aria-label="Skor dari ${quizActivities.length} quiz terakhir, terendah ${Math.min(...points.map((point) => point.score))} persen dan tertinggi ${Math.max(...points.map((point) => point.score))} persen"><path d="M10 24H94M10 68H94M10 112H94" stroke="#e6e9dc" stroke-dasharray="1.4 1.8"/><text x="1" y="26">100</text><text x="4" y="70">50</text><text x="6" y="114">0</text><polyline points="${points.map((point) => `${point.x},${point.y}`).join(' ')}" fill="none" stroke="#52836c" stroke-width="1.6" vector-effect="non-scaling-stroke"/>${points.map((point, i) => `<circle cx="${point.x}" cy="${point.y}" r="2.2" fill="#d19b4d"><title>${esc(point.title)}: ${point.score}%</title></circle><text x="${point.x}" y="123" text-anchor="middle">${i + 1}</text>`).join('')}</svg><div class="sq-progress-chart-caption"><span>Attempt lama</span><span>Quiz terbaru →</span></div></div>` : '<p class="sq-progress-muted">Skor historis belum tersedia pada halaman aktivitas yang dimuat.</p>';
    return `<div class="sq-progress-performance"><div class="sq-progress-performance-metrics"><div><small>QUIZ SELESAI</small><b>${num(stats.completedQuizzes)}</b><span>dari ${attempts} percobaan</span></div><div><small>RATA-RATA SKOR</small><b>${Number.isFinite(average) ? `${average.toFixed(1)}%` : '—'}</b><span>Rata-rata seluruh attempt backend</span></div></div>${chart}<div class="sq-progress-latest-results"><h3>Hasil quiz terbaru</h3>${quizActivities.length ? `<ul>${quizActivities.slice().reverse().slice(0, 3).map((item) => `<li><span><b>${esc(item.title)}</b><small>${esc(item.relatedTitle || '')} · ${esc(formatDate(item.occurredAt))}</small></span><strong>${num(item.score)}%</strong></li>`).join('')}</ul>` : '<p>Belum ada hasil quiz terbaru di riwayat aktivitas.</p>'}</div></div>`;
  };

  const renderChallengePerformance = () => {
    if (model.profile.status === 'loading' || model.activity.status === 'loading') return renderLoading(170);
    if (model.profile.status === 'error') return retry('profile', model.profile.error);
    const stats = model.profile.value?.statistics ?? {};
    const recent = (model.activity.value?.activities ?? []).filter((item) => item.activityType === 'challenge').slice(0, 3);
    return `<div class="sq-progress-challenge"><div class="sq-progress-challenge-total"><span>✦</span><div><small>TANTANGAN LULUS</small><b>${num(stats.completedChallenges)}</b><p>${num(stats.challengeAttempts)} percobaan tersimpan</p></div></div>${recent.length ? `<ul>${recent.map((item) => `<li><span><b>${esc(item.title)}</b><small>${esc(item.relatedTitle || item.materialTitle || '')} · ${esc(formatDate(item.occurredAt))}</small></span><strong class="${item.status === 'passed' ? 'is-positive' : ''}">${item.status === 'passed' ? 'Lulus' : `${num(item.score)}%`}</strong></li>`).join('')}</ul>` : `<div class="sq-progress-empty sq-progress-empty--compact"><p>Belum ada percobaan tantangan yang tercatat.</p></div>`}<a href="/tantangan" data-route class="sq-progress-link-button">Buka tantangan ↗</a></div>`;
  };

  const renderInsights = () => {
    if (model.progress.status === 'loading') return renderLoading(76);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const progress = model.progress.value;
    const nextChapter = (progress?.materials ?? []).find((chapter) => !chapter.isCompleted);
    const nextLesson = nextChapter?.subchapters?.find((lesson) => !lesson.isCompleted);
    const complete = Boolean(progress?.totalLessons) && num(progress?.completedLessons) >= num(progress?.totalLessons);
    const title = nextLesson ? nextLesson.title : complete ? 'Semua materi selesai!' : 'Mulai belajar hari ini';
    const description = nextLesson ? nextChapter.title : complete ? 'Kamu sudah menuntaskan seluruh subbab.' : 'Pilih materi untuk memulai perjalanan belajarmu.';
    const href = nextLesson ? `/materi/pengalaman?subchapterId=${encodeURIComponent(nextLesson.subchapterId)}` : '/materi';
    return `<div class="sq-progress-insight"><span aria-hidden="true">↗</span><div class="sq-progress-insight-copy"><small>LANJUTKAN BELAJAR</small><h3>${esc(title)}</h3><p>${esc(description)}</p></div><a href="${href}" data-route>${nextLesson ? 'Lanjutkan' : 'Pilih materi'} ↗</a></div>`;
  };

  const getJourneyLessons = () => (model.progress.value?.materials ?? []).flatMap((chapter) =>
    (chapter.subchapters ?? []).map((lesson) => ({
      ...lesson,
      chapterTitle: chapter.title,
      chapterId: chapter.chapterId
    }))
  );

  const renderJourneySummary = () => {
    if (model.progress.status === 'loading' || model.xp.status === 'loading') return renderLoading(118);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const progress = model.progress.value ?? {};
    const percentage = Math.max(0, Math.min(100, num(progress.completionPercentage)));
    const completed = num(progress.completedLessons);
    const total = num(progress.totalLessons);
    const remaining = Math.max(0, total - completed);
    const totalXP = model.xp.value?.summary?.totalXP ?? model.profile.value?.totalXP;
    const compassOffset = 226 - (226 * percentage / 100);
    return '<section class="sq-progress-summary-banner" aria-label="Ringkasan progres">' +
      '<span class="sq-progress-scroll-rod is-left" aria-hidden="true"></span>' +
      '<div class="sq-progress-scroll-paper">' +
        '<div class="sq-progress-compass" role="img" aria-label="Kompas progres keseluruhan ' + percentage + ' persen">' +
          '<svg viewBox="0 0 120 120" aria-hidden="true">' +
            '<circle class="sq-progress-compass-track" cx="60" cy="60" r="44"/>' +
            '<circle class="sq-progress-compass-value" cx="60" cy="60" r="44" stroke-dasharray="226" stroke-dashoffset="' + compassOffset.toFixed(2) + '"/>' +
            '<circle class="sq-progress-compass-inner" cx="60" cy="60" r="34"/>' +
            '<path class="sq-progress-compass-ticks" d="M60 7v8M60 105v8M7 60h8M105 60h8M22.5 22.5l5.7 5.7M91.8 91.8l5.7 5.7M97.5 22.5l-5.7 5.7M28.2 91.8l-5.7-5.7"/>' +
            '<path class="sq-progress-compass-needle" d="m60 23 8 39-8 7-8-7z"/><path class="sq-progress-compass-needle-back" d="m60 69 8-7-8 35-8-35z"/><circle class="sq-progress-compass-hub" cx="60" cy="60" r="4"/>' +
          '</svg>' +
          '<div><strong>' + percentage + '%</strong><small>PROGRES</small></div>' +
        '</div>' +
        '<div class="sq-progress-summary-copy">' +
          '<small class="sq-progress-summary-kicker">ATLAS PENJELAJAH · CATATAN LAPANGAN</small>' +
          '<h2>' + completed + '<span> / ' + total + ' subbab</span></h2>' +
          '<p>' + (remaining ? remaining + ' subbab lagi menuju penemuan berikutnya.' : 'Seluruh subbab telah berhasil diselesaikan.') + '</p>' +
          '<div class="sq-progress-summary-track" role="progressbar" aria-label="Persentase penyelesaian materi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percentage + '">' +
            '<span style="width:' + percentage + '%"></span>' +
          '</div>' +
        '</div>' +
        '<div class="sq-progress-summary-xp">' +
          '<div class="sq-progress-xp-flask" aria-hidden="true"><span></span><i></i></div>' +
          '<div><small>XP TERKUMPUL</small><strong>' + (totalXP == null ? '—' : num(totalXP).toLocaleString('id-ID') + ' XP') + '</strong></div>' +
        '</div>' +
      '</div>' +
      '<span class="sq-progress-scroll-rod is-right" aria-hidden="true"></span>' +
    '</section>';
  };

    const renderJourneyPath = () => {
    if (model.progress.status === 'loading') return renderLoading(430);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const progress = model.progress.value ?? {};
    const lessons = getJourneyLessons();
    const percentage = Math.max(0, Math.min(100, num(progress.completionPercentage)));
    const completed = num(progress.completedLessons);
    const total = num(progress.totalLessons);
    if (!lessons.length) {
      return `<div class="sq-progress-journey-empty"><span aria-hidden="true">◈</span><h3>Jalur belajar belum tersedia</h3><p>Daftar subbab akan muncul setelah materi berhasil dimuat.</p><a href="/materi" data-route class="sq-progress-action">Jelajahi materi</a></div>`;
    }
    const nextIndex = lessons.findIndex((lesson) => !lesson.isCompleted);
    const radius = lessons.length > 12 ? 42 : 40;
    const nodes = lessons.map((lesson, index) => {
      const angle = (135 + (index * 360 / lessons.length)) * Math.PI / 180;
      const x = 50 + radius * Math.cos(angle);
      const y = 50 + radius * Math.sin(angle);
      const done = Boolean(lesson.isCompleted);
      const current = index === nextIndex;
      const stateClass = done ? 'is-complete' : current ? 'is-current' : 'is-upcoming';
      const statusLabel = done ? 'Selesai' : current ? 'Sedang dikerjakan berikutnya' : 'Belum dimulai';
      const route = Number.isFinite(Number(lesson.subchapterId))
        ? `/materi/pengalaman?subchapterId=${encodeURIComponent(lesson.subchapterId)}`
        : '/materi';
      return `<a class="sq-progress-journey-node ${stateClass}" style="--node-x:${x.toFixed(2)}%;--node-y:${y.toFixed(2)}%" href="${route}" data-route title="${esc(lesson.title)} · ${statusLabel}" aria-label="Pelajaran ${index + 1}: ${esc(lesson.title)}. ${statusLabel}.">
        <span class="sq-progress-journey-node-number">${done ? '✓' : index + 1}</span>
        <span class="sq-progress-journey-node-mark" aria-hidden="true">${done ? '★' : current ? '●' : '·'}</span>
      </a>`;
    }).join('');
    return `<div class="sq-progress-journey-stage">
      <div class="sq-progress-journey-orbit" aria-hidden="true"></div>
      <div class="sq-progress-journey-orbit-inner" aria-hidden="true"></div>
      ${nodes}
      <div class="sq-progress-journey-center">
        <small>PROGRES KESELURUHAN</small>
        <strong>${percentage}%</strong>
        <span>${completed} dari ${total} subbab</span>
        <div class="sq-progress-journey-center-line"><i style="width:${percentage}%"></i></div>
        <small class="sq-progress-journey-center-note">${nextIndex >= 0 ? `Pelajaran ${nextIndex + 1} menantimu` : 'Semua pelajaran selesai'}</small>
      </div>
    </div>`;
  };

  const renderCurrentLesson = () => {
    if (model.progress.status === 'loading') return renderLoading(104);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const lessons = getJourneyLessons();
    if (!lessons.length) {
      return `<section class="sq-progress-current-lesson"><div class="sq-progress-current-icon" aria-hidden="true">✦</div><div class="sq-progress-current-copy"><small>LANGKAH BERIKUTNYA</small><h3>Mulai perjalanan belajarmu</h3><p>Pilih materi untuk membuka pelajaran pertama.</p></div><a class="sq-progress-action" href="/materi" data-route>Buka materi ↗</a></section>`;
    }
    const nextIndex = lessons.findIndex((lesson) => !lesson.isCompleted);
    const index = nextIndex >= 0 ? nextIndex : lessons.length - 1;
    const lesson = lessons[index];
    const allDone = nextIndex < 0;
    const href = Number.isFinite(Number(lesson.subchapterId))
      ? `/materi/pengalaman?subchapterId=${encodeURIComponent(lesson.subchapterId)}`
      : '/materi';
    return `<section class="sq-progress-current-lesson" aria-label="Pelajaran pilihan">
      <div class="sq-progress-current-icon" aria-hidden="true">✎</div>
      <div class="sq-progress-current-copy">
        <small>${allDone ? 'SEMUA PELAJARAN SELESAI' : `PELAJARAN ${index + 1} · LANJUTKAN BELAJAR`}</small>
        <h3>${esc(lesson.title)}</h3>
        <p>${esc(lesson.chapterTitle || 'Materi IPA Kelas VII')}</p>
      </div>
      <a class="sq-progress-action" href="${href}" data-route>${allDone ? 'Pelajari lagi' : 'Lanjutkan'} ↗</a>
    </section>`;
  };

  const renderAchievements = () => {
    if (model.profile.status === 'loading') return renderLoading(94);
    if (model.profile.status === 'error') return retry('profile', model.profile.error);
    const stats = model.profile.value?.statistics ?? {};
    const quizzes = num(stats.completedQuizzes);
    const attempts = num(stats.quizAttempts);
    const average = stats.averageQuizScore != null && stats.averageQuizScore !== ''
      ? `${num(stats.averageQuizScore).toFixed(1)}%`
      : '—';
    const passed = num(stats.completedChallenges);
    const challengeAttempts = num(stats.challengeAttempts);
    const items = [
      { icon: 'Q', title: 'Quiz Master', value: quizzes, note: `${attempts} percobaan` },
      { icon: '✦', title: 'Akurasi Quiz', value: average, note: 'rata-rata nilai' },
      { icon: '⌖', title: 'Penjelajah Tantangan', value: passed, note: `${challengeAttempts} percobaan` }
    ];
    return `<div class="sq-progress-achievements-grid">${items.map((item) => `<article class="sq-progress-achievement"><span aria-hidden="true">${item.icon}</span><div><small>${item.title}</small><strong>${esc(item.value)}</strong><p>${item.note}</p></div></article>`).join('')}</div>`;
  };

  const render = () => {
    if (!root || !active) return;
    root.innerHTML = `<div class="sq-progress-main">
      <svg class="sq-progress-landscape" viewBox="0 0 1600 280" preserveAspectRatio="none" aria-hidden="true">
        <path class="landscape-mountain-back" d="M0 170 150 102 260 158 420 54 570 160 730 84 900 166 1050 72 1220 164 1390 92 1600 172V280H0Z"/>
        <path class="landscape-mountain-mid" d="M0 196 180 139 330 190 510 113 680 190 850 126 1030 194 1210 118 1390 194 1510 144 1600 176V280H0Z"/>
        <path class="landscape-forest-front" d="M0 213 65 168 93 213 132 150 170 217 222 178 256 224 300 162 340 225 388 180 430 229 485 164 526 226 575 181 622 232 680 173 722 229 780 182 830 235 884 168 934 232 980 183 1032 233 1084 164 1128 230 1180 180 1234 234 1280 164 1325 227 1370 185 1420 235 1475 168 1520 220 1560 175 1600 218V280H0Z"/>
      </svg>
      <main class="sq-progress-content" aria-label="Ringkasan progres belajar">
        <header class="sq-progress-hero">
          <div><p class="sq-progress-eyebrow">SCIQUEST7 · FIELD JOURNAL</p><h1>Atlas Penjelajah</h1><p>Jejak penemuanmu, tercatat dalam perjalanan sains.</p></div>
          <div class="sq-progress-hero-art" aria-hidden="true"><svg viewBox="0 0 160 140"><circle cx="80" cy="70" r="49"/><circle cx="80" cy="70" r="38"/><path d="m80 24 12 46-12 46-12-46z"/><path d="M80 12v12M80 116v12M22 70h12M126 70h12M39 29l9 9M112 102l9 9M121 29l-9 9M48 102l-9 9"/></svg></div>
        </header>
        ${renderJourneySummary()}
        <section class="sq-progress-overview-section" aria-labelledby="sq-progress-overview-title">
          <div class="sq-progress-section-head"><div><small>CATATAN PERJALANAN</small><h2 id="sq-progress-overview-title">Ringkasan Petualangan</h2></div></div>
          ${renderOverview()}
        </section>
        <section class="sq-progress-journey-section" aria-labelledby="sq-progress-journey-title">
          <div class="sq-progress-journey-heading">
            <div><small>LEARNING PATH</small><h2 id="sq-progress-journey-title">Perjalanan Belajar</h2><p>Pilih lingkaran untuk membuka subbab yang ingin dipelajari.</p></div>
            <span class="sq-progress-journey-count">${num(model.progress.value?.completedLessons)} / ${num(model.progress.value?.totalLessons)} selesai</span>
          </div>
          ${renderJourneyPath()}
        </section>
        ${renderCurrentLesson()}
        <section class="sq-progress-achievements" aria-labelledby="sq-progress-achievements-title">
          <div class="sq-progress-section-head"><div><small>PENCAPAIANMU</small><h2 id="sq-progress-achievements-title">Achievements</h2></div></div>
          ${renderAchievements()}
        </section>
        <details class="sq-progress-details">
          <summary><span><small>RINCIAN BELAJAR</small><strong>Riwayat dan detail progres</strong></span><span class="sq-progress-details-toggle" aria-hidden="true">⌄</span></summary>
          <div class="sq-progress-details-grid">
            <section class="sq-progress-section"><div class="sq-progress-section-head"><h2>Progres Materi</h2></div>${renderMaterialProgress()}</section>
            <section class="sq-progress-section"><div class="sq-progress-section-head"><h2>XP dan Riwayat</h2></div>${renderXP()}</section>
            <section class="sq-progress-section"><div class="sq-progress-section-head"><h2>Aktivitas Terakhir</h2></div>${renderActivities()}</section>
            <section class="sq-progress-section"><div class="sq-progress-section-head"><h2>Hasil Kuis</h2></div>${renderQuizPerformance()}</section>
            <section class="sq-progress-section"><div class="sq-progress-section-head"><h2>Tantangan</h2></div>${renderChallengePerformance()}</section>
          </div>
        </details>
        <footer class="sq-progress-footer">Terus belajar, terus bertumbuh.</footer>
      </main>
    </div>`;
  };

  const load = async (key) => {
    if (!active) return;
    model[key] = { ...model[key], status: 'loading', error: '' }; render();
    try {
      let value;
      if (key === 'profile') value = await getMyProfile();
      if (key === 'progress') value = await getMyProgress();
      if (key === 'xp') value = await getXPTransactions({ limit: 12, offset: model.xp.offset, ...(model.xp.filter ? { sourceType: model.xp.filter } : {}) });
      if (key === 'activity') value = await getLearningActivityHistory({ limit: 6, offset: model.activity.offset });
      if (!active) return;
      model[key] = { ...model[key], status: 'success', value, error: '' };
    } catch (error) {
      if (!active) return;
      model[key] = { ...model[key], status: 'error', error: error?.message || 'Data belum dapat dimuat.' };
    }
    render();
  };

  const loadMore = async (key, delta) => {
    const section = model[key];
    const nextOffset = Math.max(0, section.offset + delta);
    const previous = section.value;
    section.offset = nextOffset;
    try {
      const value = key === 'xp'
        ? await getXPTransactions({ limit: 12, offset: nextOffset, ...(section.filter ? { sourceType: section.filter } : {}) })
        : await getLearningActivityHistory({ limit: 6, offset: nextOffset });
      if (!active) return;
      if (delta > 0 && previous) value[key === 'xp' ? 'transactions' : 'activities'] = [...previous[key === 'xp' ? 'transactions' : 'activities'], ...value[key === 'xp' ? 'transactions' : 'activities']];
      section.value = value; section.status = 'success'; section.error = '';
    } catch (error) { section.offset = Math.max(0, nextOffset - delta); section.error = error?.message || 'Riwayat belum dapat dimuat.'; }
    render();
  };

  return {
    html: '<div class="sq-progress-app sq-route-motion-target" data-sq-progress></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-progress]');
      if (!root) return;
      const onClick = (event) => {
        const route = event.target.closest('[data-route]');
        if (route) { event.preventDefault(); navigate?.(route.getAttribute('href')); return; }
        const retryButton = event.target.closest('[data-retry]');
        if (retryButton) { load(retryButton.dataset.retry); return; }
        if (event.target.closest('[data-xp-more]')) { loadMore('xp', 12); return; }
        if (event.target.closest('[data-xp-prev]')) { loadMore('xp', -12); return; }
        if (event.target.closest('[data-activity-more]')) { loadMore('activity', 6); return; }
        if (event.target.closest('[data-activity-prev]')) { loadMore('activity', -6); }
      };
      const onChange = (event) => {
        if (!event.target.matches('[data-xp-filter]')) return;
        model.xp.filter = event.target.value; model.xp.offset = 0; load('xp');
      };
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); render();
      ['profile', 'progress', 'xp', 'activity'].forEach(load);
      return () => { active = false; root?.removeEventListener('click', onClick); root?.removeEventListener('change', onChange); };
    }
  };
}
