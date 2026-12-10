import '../styles/progres.css';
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

  const renderSidebar = () => `<aside class="sq-progress-sidebar"><a href="/dashboard/siswa" class="sq-progress-brand" data-route><span>S7</span><b>SciQuest<span>7</span></b></a><p>MY LEARNING SPACE</p><nav aria-label="Navigasi siswa"><a href="/dashboard/siswa" data-route>⌂ <span>Dashboard</span></a><a href="/materi" data-route>◈ <span>Materi</span></a><a href="/quiz" data-route>Q <span>Quiz</span></a><a href="/tantangan" data-route>✦ <span>Tantangan</span></a><a href="/progres" class="is-active" aria-current="page" data-route>▤ <span>Progres Belajar</span></a><a href="/profil" data-route>◎ <span>Profil</span></a></nav><div class="sq-progress-sidebar-note">Keep curious.<br><em>Keep discovering.</em></div></aside>`;

  const renderTopbar = () => {
    const avatar = safeAvatar(model.profile.value?.avatarUrl);
    return `<header class="sq-progress-topbar"><div class="sq-progress-crumb"><a href="/dashboard/siswa" data-route>Dashboard</a><span>/</span><b>Progres Belajar</b></div><div class="sq-progress-user">${avatar ? `<img src="${esc(avatar)}" alt="Avatar ${esc(userName())}">` : `<span class="sq-progress-avatar">${esc(userName().trim().charAt(0).toUpperCase() || 'S')}</span>`}<span><b>${esc(userName())}</b><small>Siswa</small></span></div></header>`;
  };

  const renderOverview = () => {
    if (model.progress.status === 'loading' || model.xp.status === 'loading' || model.profile.status === 'loading') return renderLoading(122);
    const { progress, totalXP, quizAttempts, challengeCompleted } = getSummary();
    const materialsDone = progress?.completedLessons;
    const materialsTotal = progress?.totalLessons;
    const percentage = progress?.completionPercentage;
    const cards = [
      { icon: '◈', label: 'SUBBAB SELESAI', value: Number.isFinite(Number(materialsDone)) ? `${num(materialsDone)} / ${num(materialsTotal)}` : '—', note: 'Materi dalam cakupan progres' },
      { icon: '◌', label: 'PROGRES BELAJAR', value: Number.isFinite(Number(percentage)) ? `${num(percentage)}%` : '—', note: 'Selesai dibanding seluruh subbab' },
      { icon: '✦', label: 'TOTAL XP', value: Number.isFinite(Number(totalXP)) ? `${num(totalXP)} XP` : '—', note: 'Total dari akun SciQuest7' },
      { icon: 'Q', label: 'QUIZ DIKERJAKAN', value: Number.isFinite(Number(quizAttempts)) ? num(quizAttempts) : '—', note: Number.isFinite(Number(quizAttempts)) ? `${num(model.profile.value?.statistics?.completedQuizzes)} quiz pernah lulus` : 'Ringkasan attempt belum tersedia' },
      { icon: '⌖', label: 'TANTANGAN LULUS', value: Number.isFinite(Number(challengeCompleted)) ? num(challengeCompleted) : '—', note: Number.isFinite(Number(challengeCompleted)) ? `${num(model.profile.value?.statistics?.challengeAttempts)} percobaan tercatat` : 'Ringkasan attempt belum tersedia' }
    ];
    return `<div class="sq-progress-overview">${cards.map((card) => `<article class="sq-progress-stat"><span class="sq-progress-stat-icon">${card.icon}</span><small>${card.label}</small><b>${esc(card.value)}</b><p>${esc(card.note)}</p></article>`).join('')}</div>`;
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
    return `<div class="sq-progress-xp-summary"><div><small>TOTAL XP DI AKUN</small><b>${num(summary?.totalXP)} <span>XP</span></b><p>${summary?.isConsistent === false ? 'Ringkasan transaksi dan total akun belum cocok.' : 'Jumlah diambil dari ringkasan XP backend.'}</p></div><div class="sq-progress-xp-breakdown"><span>Quiz <b>${num(summary?.breakdown?.quizXP)} XP</b></span><span>Tantangan <b>${num(summary?.breakdown?.challengeXP)} XP</b></span></div></div><div class="sq-progress-list-heading"><h3>Transaksi terbaru</h3><label>Filter sumber<select data-xp-filter aria-label="Filter transaksi XP"><option value="" ${filter === '' ? 'selected' : ''}>Semua sumber</option><option value="quiz" ${filter === 'quiz' ? 'selected' : ''}>Quiz</option><option value="challenge" ${filter === 'challenge' ? 'selected' : ''}>Tantangan</option></select></label></div>${transactions.length ? `<ol class="sq-progress-xp-list">${transactions.map((item) => `<li><span class="sq-progress-activity-icon ${item.sourceType === 'quiz' ? 'is-quiz' : 'is-challenge'}">${item.sourceType === 'quiz' ? 'Q' : '✦'}</span><span class="sq-progress-activity-main"><b>${esc(item.sourceTitle || item.description)}</b><small>${item.sourceType === 'quiz' ? 'Quiz lulus' : item.sourceType === 'challenge' ? 'Tantangan lulus' : 'XP'} · ${esc(formatDate(item.createdAt, { dateStyle: 'medium', timeStyle: 'short' }))}</small></span><strong>+${num(item.xpAmount)} XP</strong></li>`).join('')}</ol>` : `<div class="sq-progress-empty sq-progress-empty--compact"><p>Belum ada transaksi XP untuk filter ini.</p></div>`}<div class="sq-progress-pagination"><span>${data.pagination.total ? `${Math.min(transactions.length, data.pagination.total)} dari ${data.pagination.total} transaksi` : 'Belum ada transaksi XP'}</span>${data.pagination.hasMore ? '<button type="button" data-xp-more>Muat lebih banyak</button>' : ''}</div>`;
  };

  const renderActivities = () => {
    if (model.activity.status === 'loading') return renderLoading(260);
    if (model.activity.status === 'error') return retry('activity', model.activity.error);
    const data = model.activity.value;
    const items = data?.activities ?? [];
    const label = { material: 'Materi selesai', quiz: 'Quiz', challenge: 'Tantangan' };
    const icon = { material: '◈', quiz: 'Q', challenge: '✦' };
    const textStatus = (item) => item.activityType === 'material' ? 'Subbab selesai' : item.status === 'passed' ? 'Lulus' : 'Perlu latihan lagi';
    return items.length ? `<ol class="sq-progress-timeline">${items.map((item) => `<li><span class="sq-progress-activity-icon is-${esc(item.activityType)}">${icon[item.activityType] || '•'}</span><div><small>${label[item.activityType] || 'Aktivitas'} · ${esc(formatDate(item.occurredAt, { dateStyle: 'medium', timeStyle: 'short' }))}</small><h3>${esc(item.title)}</h3><p>${esc(item.relatedTitle || item.materialTitle || '')}${item.score != null ? ` · Nilai ${num(item.score)}%` : ''}</p><span class="sq-progress-activity-status ${item.status === 'passed' || item.status === 'completed' ? 'is-positive' : ''}">${textStatus(item)}</span></div></li>`).join('')}</ol><div class="sq-progress-pagination"><span>${Math.min(items.length, data.pagination.total)} dari ${data.pagination.total} aktivitas</span>${data.pagination.hasMore ? '<button type="button" data-activity-more>Muat lebih banyak</button>' : ''}</div>` : `<div class="sq-progress-empty"><span>⌁</span><h3>Perjalanan belajarmu baru dimulai</h3><p>Aktivitas akan tampil setelah kamu menyelesaikan subbab atau mengerjakan quiz dan tantangan.</p><a href="/materi" data-route class="sq-progress-link-button">Mulai dari materi</a></div>`;
  };

  const renderQuizPerformance = () => {
    if (model.profile.status === 'loading' || model.activity.status === 'loading') return renderLoading(220);
    if (model.profile.status === 'error') return retry('profile', model.profile.error);
    const stats = model.profile.value?.statistics ?? {};
    const quizActivities = (model.activity.value?.activities ?? []).filter((item) => item.activityType === 'quiz' && item.score != null).slice(0, 6).reverse();
    const attempts = num(stats.quizAttempts);
    if (!attempts) return `<div class="sq-progress-empty"><span>Q</span><h3>Belum ada quiz yang dikerjakan</h3><p>Yuk, coba quiz pertamamu!</p><a href="/quiz" data-route class="sq-progress-link-button">Buka quiz</a></div>`;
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
    return `<div class="sq-progress-challenge"><div class="sq-progress-challenge-total"><span>✦</span><div><small>TANTANGAN LULUS</small><b>${num(stats.completedChallenges)}</b><p>${num(stats.challengeAttempts)} percobaan tersimpan</p></div></div>${recent.length ? `<ul>${recent.map((item) => `<li><span><b>${esc(item.title)}</b><small>${esc(item.relatedTitle || item.materialTitle || '')} · ${esc(formatDate(item.occurredAt))}</small></span><strong class="${item.status === 'passed' ? 'is-positive' : ''}">${item.status === 'passed' ? 'Lulus' : `${num(item.score)}%`}</strong></li>`).join('')}</ul>` : `<div class="sq-progress-empty sq-progress-empty--compact"><p>Belum ada percobaan tantangan yang tercatat.</p></div>`}<a href="/tantangan" data-route class="sq-progress-link-button">Jelajahi Tantangan ↗</a></div>`;
  };

  const renderInsights = () => {
    if (model.progress.status === 'loading') return renderLoading(100);
    if (model.progress.status === 'error') return retry('progress', model.progress.error);
    const progress = model.progress.value;
    const nextChapter = (progress?.materials ?? []).find((chapter) => !chapter.isCompleted);
    const nextLesson = nextChapter?.subchapters?.find((lesson) => !lesson.isCompleted);
    return `<div class="sq-progress-insight"><span>✎</span><div><small>BERDASARKAN PROGRES BELAJARMU</small><h3>${nextLesson ? 'Lanjutkan langkah berikutnya' : progress?.totalLessons ? 'Semua subbab sudah selesai' : 'Mulai perjalanan belajarmu'}</h3><p>${nextLesson ? `Kamu masih memiliki subbab yang belum diselesaikan. Lanjutkan “${esc(nextLesson.title)}” di materi ${esc(nextChapter.title)}.` : progress?.totalLessons ? 'Semua subbab dalam cakupan saat ini sudah ditandai selesai.' : 'Katalog materi belum memiliki subbab untuk ditampilkan.'}</p>${nextLesson ? `<a href="/materi/pengalaman?subchapterId=${encodeURIComponent(nextLesson.subchapterId)}" data-route>Lanjutkan materi ↗</a>` : '<a href="/materi" data-route>Lihat materi ↗</a>'}</div></div>`;
  };

  const render = () => {
    if (!root || !active) return;
    root.innerHTML = `${renderSidebar()}<div class="sq-progress-main">${renderTopbar()}<main class="sq-progress-content"><header class="sq-progress-hero"><div><p class="sq-progress-eyebrow">SCIQUEST7 · STUDENT ANALYTICS</p><h1>My Learning Journey</h1><p>Lihat perkembangan perjalanan belajarmu, mulai dari materi yang sudah diselesaikan hingga pencapaian XP yang berhasil kamu kumpulkan.</p><a href="/dashboard/siswa" data-route class="sq-progress-back">← Kembali ke Dashboard</a></div><div class="sq-progress-hero-art" aria-hidden="true"><span>◌</span><i>✦</i><b>◈</b></div></header><section class="sq-progress-section" aria-labelledby="sq-progress-overview"><div class="sq-progress-section-head"><div><small>YOUR SNAPSHOT</small><h2 id="sq-progress-overview">Learning Overview</h2></div></div>${renderOverview()}</section><div class="sq-progress-grid sq-progress-grid--main"><section class="sq-progress-section" aria-labelledby="sq-progress-material-title"><div class="sq-progress-section-head"><div><small>SMALL STEPS, REAL LEARNING</small><h2 id="sq-progress-material-title">Your Learning Progress</h2></div></div>${renderMaterialProgress()}</section><section class="sq-progress-section" aria-labelledby="sq-progress-xp-title"><div class="sq-progress-section-head"><div><small>REWARDS FROM REAL ACTIVITY</small><h2 id="sq-progress-xp-title">Experience Points</h2></div></div>${renderXP()}</section></div><div class="sq-progress-grid sq-progress-grid--secondary"><section class="sq-progress-section" aria-labelledby="sq-progress-activity-title"><div class="sq-progress-section-head"><div><small>A JOURNAL OF WHAT YOU DID</small><h2 id="sq-progress-activity-title">Recent Learning Activities</h2></div></div>${renderActivities()}</section><div class="sq-progress-column"><section class="sq-progress-section" aria-labelledby="sq-progress-quiz-title"><div class="sq-progress-section-head"><div><small>CHECK WHAT YOU KNOW</small><h2 id="sq-progress-quiz-title">Quiz Performance</h2></div></div>${renderQuizPerformance()}</section><section class="sq-progress-section" aria-labelledby="sq-progress-challenge-title"><div class="sq-progress-section-head"><div><small>SCIENCE QUESTS</small><h2 id="sq-progress-challenge-title">Challenge Achievements</h2></div></div>${renderChallengePerformance()}</section></div></div><section class="sq-progress-section sq-progress-insights-section" aria-labelledby="sq-progress-insights-title"><div class="sq-progress-section-head"><div><small>NEXT STEP</small><h2 id="sq-progress-insights-title">Learning Insights</h2></div></div>${renderInsights()}</section><footer class="sq-progress-footer">Data progres dan hasil aktivitas diambil dari akunmu yang sedang login.</footer></main></div>`;
  };

  const load = async (key) => {
    if (!active) return;
    model[key] = { ...model[key], status: 'loading', error: '' }; render();
    try {
      let value;
      if (key === 'profile') value = await getMyProfile();
      if (key === 'progress') value = await getMyProgress();
      if (key === 'xp') value = await getXPTransactions({ limit: 12, offset: model.xp.offset, ...(model.xp.filter ? { sourceType: model.xp.filter } : {}) });
      if (key === 'activity') value = await getLearningActivityHistory({ limit: 20, offset: model.activity.offset });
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
        : await getLearningActivityHistory({ limit: 20, offset: nextOffset });
      if (!active) return;
      if (delta > 0 && previous) value[key === 'xp' ? 'transactions' : 'activities'] = [...previous[key === 'xp' ? 'transactions' : 'activities'], ...value[key === 'xp' ? 'transactions' : 'activities']];
      section.value = value; section.status = 'success'; section.error = '';
    } catch (error) { section.offset = Math.max(0, nextOffset - delta); section.error = error?.message || 'Riwayat belum dapat dimuat.'; }
    render();
  };

  return {
    html: '<div class="sq-progress-app" data-sq-progress></div>',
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
        if (event.target.closest('[data-activity-more]')) { loadMore('activity', 20); return; }
        if (event.target.closest('[data-activity-prev]')) { loadMore('activity', -20); }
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
