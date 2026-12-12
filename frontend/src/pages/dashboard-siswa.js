import '../styles/dashboard-siswa.css';
import { getMyProfile } from '../services/profil-service.js';
import { getMyProgress, getXPTransactions, getLearningActivityHistory } from '../services/progres-service.js';
import { getAllChapters } from '../services/materi-service.js';
import { getAllQuizzes } from '../services/kuis-service.js';
import { getChallengeBySubchapterId, getLatestChallengeAttempt } from '../services/tantangan-service.js';
import { logout } from '../services/auth-service.js';
import mascotImage from '../assets/images/brand/sciquest7-mascot.webp';

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const escapeAttribute = (value) => escapeHTML(value).replace(/`/g, '&#96;');
const safeNumber = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
const materialPath = (title = '') => {
  const normalized = String(title).toLowerCase();
  if (normalized.includes('zat') || normalized.includes('perubahan')) return '/materi/zat-dan-perubahannya';
  if (normalized.includes('klasifikasi')) return '/materi/klasifikasi-makhluk-hidup';
  if (normalized.includes('ekologi') || normalized.includes('keanekaragaman')) return '/materi/ekologi-dan-keanekaragaman-hayati';
  return '/materi';
};
const materialTheme = (title = '') => {
  const normalized = String(title).toLowerCase();
  if (normalized.includes('klasifikasi')) return 'organism';
  if (normalized.includes('ekologi') || normalized.includes('keanekaragaman')) return 'ecosystem';
  return 'molecule';
};
const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
};

function sectionMessage(label, state, key) {
  if (state.status === 'loading') return `<div class="sq-student-skeleton" role="status" aria-busy="true" aria-label="Memuat ${escapeAttribute(label)}"><i></i><i></i><i></i></div>`;
  if (state.status === 'error') return `<div class="sq-student-empty sq-student-empty--error" role="alert"><span aria-hidden="true">!</span><p>${escapeHTML(state.error || `${label} belum dapat dimuat.`)}</p><button type="button" class="sq-student-retry" data-dashboard-retry="${escapeAttribute(key)}">Coba lagi</button></div>`;
  return '';
}

function renderActivity(activities) {
  return (activities || []).slice(0, 5).map((activity) => ({
    id: activity.id,
    kind: activity.activityType === 'material' ? 'Materi selesai' : activity.activityType === 'quiz' ? (activity.status === 'passed' ? 'Kuis lulus' : 'Kuis dikerjakan') : (activity.status === 'passed' ? 'Tantangan lulus' : 'Tantangan dikerjakan'),
    title: activity.title || activity.relatedTitle || 'Aktivitas belajar',
    date: activity.occurredAt,
    xp: null,
    icon: activity.activityType === 'material' ? '✓' : activity.activityType === 'quiz' ? 'Q' : '✦'
  }));
}

function getContinueTarget(chapters, progress) {
  const chaptersById = new Map((chapters || []).map((chapter) => [Number(chapter.id), chapter]));
  const completed = [];
  for (const chapterProgress of progress?.materials || []) {
    for (const lesson of chapterProgress.subchapters || []) {
      if (lesson.isCompleted) completed.push({ chapterProgress, lesson });
    }
  }
  completed.sort((a, b) => (new Date(b.lesson.completedAt || 0).getTime() || 0) - (new Date(a.lesson.completedAt || 0).getTime() || 0));
  if (completed.length) {
    const latest = completed[0];
    const chapter = chaptersById.get(latest.chapterProgress.chapterId);
    return {
      chapter,
      chapterProgress: latest.chapterProgress,
      lesson: latest.lesson,
      label: 'Lanjutkan dari subbab terakhir yang kamu tandai selesai'
    };
  }
  const firstChapter = chapters?.[0];
  const firstProgress = progress?.materials?.find((item) => item.chapterId === Number(firstChapter?.id));
  return firstChapter ? {
    chapter: firstChapter,
    chapterProgress: firstProgress,
    lesson: firstProgress?.subchapters?.[0] || null,
    label: 'Mulai dari materi yang tersedia di katalog'
  } : null;
}

function renderChapterCard(chapter, progress) {
  const completed = safeNumber(progress?.completedLessons);
  const total = safeNumber(progress?.totalLessons);
  const percent = safeNumber(progress?.percentage);
  const progressText = progress
    ? `${completed} dari ${total} subbab selesai`
    : 'Progres belum tersedia';
  const percentMarkup = progress && total > 0
    ? `<div class="sq-student-mini-progress" role="progressbar" aria-label="Progres ${escapeAttribute(chapter.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><span style="width:${Math.min(percent, 100)}%"></span></div>`
    : '';
  const order = Number(chapter.chapterOrder) > 0 ? String(chapter.chapterOrder).padStart(2, '0') : '✧';
  return `<article class="sq-student-material-card" data-search-item data-search-group="materials" data-search-text="${escapeAttribute(`${chapter.title} ${chapter.description || ''}`.toLowerCase())}">
    <a class="sq-student-material-art sq-student-material-art--${materialTheme(chapter.title)}" href="${materialPath(chapter.title)}" data-dashboard-route aria-label="Buka materi ${escapeAttribute(chapter.title)}"><span>${order}</span><i aria-hidden="true"></i><b aria-hidden="true">✦</b></a>
    <div class="sq-student-material-copy"><span class="sq-student-eyebrow">${Number(chapter.chapterOrder) > 0 ? `BAB ${Number(chapter.chapterOrder)}` : 'MATERI IPA'}</span><h3>${escapeHTML(chapter.title)}</h3><p>${escapeHTML(chapter.description || 'Materi ini tersedia di katalog belajar SciQuest7.')}</p>${percentMarkup}<small>${progressText}</small><a class="sq-student-text-link" href="${materialPath(chapter.title)}" data-dashboard-route>Pelajari materi <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function renderQuizCard(quiz) {
  return `<article class="sq-student-quiz-card" data-search-item data-search-group="quizzes" data-search-text="${escapeAttribute(quiz.title.toLowerCase())}"><span class="sq-student-quiz-mark" aria-hidden="true">Q</span><div><span class="sq-student-eyebrow">KUIS TERSEDIA</span><h3>${escapeHTML(quiz.title)}</h3><p>Nilai kelulusan ${safeNumber(quiz.passingScore)}% · Reward ${safeNumber(quiz.xpReward)} XP</p></div><a href="/quiz?quizId=${encodeURIComponent(quiz.id)}" data-dashboard-route aria-label="Mulai kuis ${escapeAttribute(quiz.title)}">Mulai ↗</a></article>`;
}

function renderActivityList(activity) {
  if (!activity.length) return `<div class="sq-student-empty"><span aria-hidden="true">✧</span><h3>Your exploration starts here!</h3><p>Belum ada aktivitas belajar yang tercatat. Mulai dari satu materi untuk membuka jurnal eksplorasimu.</p><a class="sq-student-text-link" href="/materi" data-dashboard-route>Jelajahi materi <span aria-hidden="true">↗</span></a></div>`;
  return `<ol class="sq-student-activity-list">${activity.map((item) => `<li><span class="sq-student-activity-icon" aria-hidden="true">${escapeHTML(item.icon)}</span><div class="sq-student-activity-copy"><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.kind)}${item.date ? ` · ${escapeHTML(formatDate(item.date))}` : ''}</span></div>${item.xp !== null ? `<b>+${item.xp} XP</b>` : ''}</li>`).join('')}</ol>`;
}

export function renderPage({ state, navigate }) {
  let root;
  let active = true;
  let drawerOpen = false;
  let query = '';
  const parts = {
    profile: { status: 'loading', value: null, error: '' },
    progress: { status: 'loading', value: null, error: '' },
    rewards: { status: 'loading', value: null, error: '' },
    materials: { status: 'loading', value: null, error: '' },
    quizzes: { status: 'loading', value: null, error: '' },
    challenge: { status: 'loading', value: null, error: '' },
    activities: { status: 'loading', value: null, error: '' }
  };

  const authUser = () => state?.getState?.().auth?.user || state?.getCurrentUser?.() || {};
  const challengeLoader = async () => {
    const progress = parts.progress.value;
    if (!progress) throw new Error('Progres belajar belum dapat dibaca.');
    const candidates = (progress.materials || [])
      .flatMap((chapter) => (chapter.subchapters || []).map((lesson) => ({ chapter, lesson })))
      .sort((a, b) => Number(a.lesson.isCompleted) - Number(b.lesson.isCompleted));
    let lastFailure = null;
    for (let index = 0; index < candidates.length; index += 4) {
      const batch = candidates.slice(index, index + 4);
      const results = await Promise.allSettled(batch.map(({ lesson }) => getChallengeBySubchapterId(lesson.subchapterId)));
      const found = results.find((result) => result.status === 'fulfilled' && result.value);
      if (found) {
        const challenge = found.value;
        const attempt = await getLatestChallengeAttempt(challenge.id);
        const candidate = candidates.find(({ lesson }) => Number(lesson.subchapterId) === Number(challenge.subchapterId));
        return { challenge, attempt, lesson: candidate?.lesson, chapter: candidate?.chapter };
      }
      const failure = results.find((result) => result.status === 'rejected');
      if (failure) lastFailure = failure.reason;
    }
    if (lastFailure) throw lastFailure;
    return null;
  };

  const loaders = {
    profile: () => getMyProfile(),
    progress: () => getMyProgress(),
    rewards: () => getXPTransactions({ limit: 5 }),
    materials: () => getAllChapters(),
    quizzes: () => getAllQuizzes(),
    challenge: challengeLoader,
    activities: () => getLearningActivityHistory({ limit: 10 })
  };

  const renderSidebarItems = () => `
    <a class="sq-student-nav-link is-active" href="/dashboard/siswa" data-dashboard-route aria-current="page"><span>⌂</span><b>Dashboard</b></a>
    <a class="sq-student-nav-link" href="/materi" data-dashboard-route><span>◈</span><b>Materi Belajar</b></a>
    <a class="sq-student-nav-link" href="/quiz" data-dashboard-route><span>Q</span><b>Kuis</b></a>
    <a class="sq-student-nav-link" href="/tantangan" data-dashboard-route><span>✦</span><b>Peta Tantangan</b></a>
    <a class="sq-student-nav-link" href="/progres" data-dashboard-route><span>▤</span><b>Progres Belajar</b></a>
    <a class="sq-student-nav-link" href="/profil" data-dashboard-route><span>◎</span><b>Profil Saya</b></a>
    <button class="sq-student-nav-link sq-student-logout" type="button" data-dashboard-logout><span>↗</span><b>Logout</b></button>`;

  const render = () => {
    if (!root) return;
    const stateUser = authUser();
    const profileState = parts.profile;
    const profile = profileState.value?.user || profileState.value || null;
    const name = profile?.name || stateUser.name || 'Explorer';
    const email = profile?.email || stateUser.email || '';
    const initial = String(name).trim().charAt(0).toUpperCase() || 'S';
    const progressState = parts.progress;
    const progress = progressState.value;
    const materialsState = parts.materials;
    const materials = materialsState.value || [];
    const progressMap = new Map((progress?.materials || []).map((item) => [Number(item.chapterId), item]));
    const rewardsState = parts.rewards;
    const rewards = rewardsState.value;
    const xp = rewards?.summary;
    const transactions = rewards?.transactions || [];
    const activity = renderActivity(parts.activities.value?.activities);
    const completedLessons = safeNumber(progress?.completedLessons);
    const totalLessons = safeNumber(progress?.totalLessons);
    const percentage = safeNumber(progress?.completionPercentage);
    const completedChapters = safeNumber(progress?.completedMaterials);
    const continueTarget = getContinueTarget(materials, progress);
    const challenge = parts.challenge.value;
    const challengeMarkup = sectionMessage('tantangan', parts.challenge, 'challenge') || (challenge
      ? `<article class="sq-student-challenge-card"><span class="sq-student-challenge-art" aria-hidden="true">✦</span><div><span class="sq-student-eyebrow">TANTANGAN DALAM MATERI</span><h3>${escapeHTML(challenge.challenge.title)}</h3><p>${escapeHTML(challenge.chapter?.title || '')}${challenge.lesson?.title ? ` · ${escapeHTML(challenge.lesson.title)}` : ''}</p><div class="sq-student-challenge-meta"><span>Reward dari sistem · ${safeNumber(challenge.challenge.xpReward)} XP</span><span>${challenge.attempt ? (challenge.attempt.passed ? 'Sudah lulus' : 'Pernah mencoba') : 'Belum dicoba'}</span></div><a class="sq-student-button sq-student-button--light" href="${materialPath(challenge.chapter?.title)}" data-dashboard-route>Buka materi tantangan <span aria-hidden="true">↗</span></a></div></article>`
      : `<div class="sq-student-empty"><span aria-hidden="true">✦</span><h3>Tantangan ada di dalam materi</h3><p>Belum ada tantangan yang dapat ditampilkan dari subbab akunmu. Buka katalog materi untuk melihat tantangan yang tersedia.</p><a class="sq-student-text-link" href="/materi" data-dashboard-route>Buka katalog materi <span aria-hidden="true">↗</span></a></div>`);

    root.innerHTML = `
      <div class="sq-student-layout ${drawerOpen ? 'is-drawer-open' : ''}">
        <button class="sq-student-backdrop" type="button" data-dashboard-close aria-label="Tutup menu"></button>
        <aside class="sq-student-sidebar" aria-label="Menu dashboard siswa">
          <a class="sq-student-brand" href="/dashboard/siswa" data-dashboard-route><span class="sq-student-brand-mark">S7</span><span>SciQuest<span>7</span></span></a>
          <p class="sq-student-nav-caption">MY LEARNING SPACE</p>
          <nav class="sq-student-nav">${renderSidebarItems()}</nav>
          <div class="sq-student-sidebar-note"><span>✧</span><p>Stay curious.<br/><em>Keep discovering.</em></p></div>
          <div class="sq-student-sidebar-user"><span class="sq-student-avatar">${escapeHTML(initial)}</span><div><strong>${escapeHTML(name)}</strong><small>${escapeHTML(email || 'Akun siswa')}</small></div></div>
        </aside>
        <div class="sq-student-main">
          <header class="sq-student-topbar"><button class="sq-student-menu-toggle" type="button" data-dashboard-toggle aria-expanded="${drawerOpen}" aria-label="${drawerOpen ? 'Tutup' : 'Buka'} menu siswa"><span></span><span></span><span></span></button><div class="sq-student-breadcrumb"><span>MY LEARNING SPACE</span><b>/</b><strong>Dashboard</strong></div><label class="sq-student-search"><span aria-hidden="true">⌕</span><input type="search" data-dashboard-search placeholder="Cari materi atau kuis…" value="${escapeAttribute(query)}" aria-label="Cari materi atau kuis"></label><div class="sq-student-top-user"><span class="sq-student-xp-pill">✦ <strong>${rewardsState.status === 'success' ? `${safeNumber(xp?.totalXP)} XP` : rewardsState.status === 'error' ? 'XP —' : 'XP …'}</strong></span><span class="sq-student-avatar">${escapeHTML(initial)}</span><div><strong>${escapeHTML(name)}</strong><small>Siswa</small></div><a href="/profil" data-dashboard-route class="sq-student-profile-chevron" aria-label="Buka profil">⌄</a></div></header>
          <div class="sq-student-content">
            <section class="sq-student-hero" aria-labelledby="sq-student-title"><div class="sq-student-hero-copy"><p class="sq-student-eyebrow">YOUR PERSONAL EXPLORATION HUB</p><h1 id="sq-student-title">Hello, <em>${escapeHTML(name)}</em>!</h1><p>Siap menemukan sesuatu yang baru hari ini? Pilih satu rasa ingin tahu dan mulai jelajahimu.</p>${profileState.status === 'error' ? `<p class="sq-student-profile-alert" role="status">Detail profil belum dapat dimuat. Nama berasal dari sesi terverifikasi. <button type="button" data-dashboard-retry="profile">Coba lagi</button></p>` : ''}<a class="sq-student-button" href="/materi" data-dashboard-route>Mulai eksplorasi <span aria-hidden="true">↗</span></a></div><div class="sq-student-hero-art"><span class="sq-student-orbit sq-student-orbit--one" aria-hidden="true"></span><span class="sq-student-orbit sq-student-orbit--two" aria-hidden="true"></span><img class="sq-student-mascot" src="${mascotImage}" alt="Maskot sains SciQuest7 menyambut ${escapeAttribute(name)} untuk belajar hari ini"><span class="sq-student-bubble sq-student-bubble--one" aria-hidden="true"></span><span class="sq-student-bubble sq-student-bubble--two" aria-hidden="true"></span><span class="sq-student-bubble sq-student-bubble--three" aria-hidden="true"></span><span class="sq-student-star" aria-hidden="true">✦</span><span class="sq-student-hero-tag">FIELD NOTE · ${escapeHTML(String(profile?.role || stateUser.role || 'STUDENT').toUpperCase())}</span></div><span class="sq-student-hero-tape" aria-hidden="true"></span></section>

            <section class="sq-student-overview" aria-label="Ringkasan belajar">
              <article class="sq-student-stat sq-student-stat--xp"><span class="sq-student-stat-icon">✦</span><div><small>TOTAL EXPERIENCE</small>${rewardsState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : rewardsState.status === 'error' ? `<strong class="sq-student-stat-error">XP tidak tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="rewards">Coba lagi</button>` : `<strong>${safeNumber(xp?.totalXP)} <span>XP</span></strong><p>${xp?.level ? `Level ${safeNumber(xp.level)}` : 'Tercatat di akunmu'}</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">✧</span></article>
              <article class="sq-student-stat sq-student-stat--progress"><span class="sq-student-stat-icon">◌</span><div><small>LEARNING PROGRESS</small>${progressState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : progressState.status === 'error' ? `<strong class="sq-student-stat-error">Belum tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="progress">Coba lagi</button>` : `<strong>${totalLessons > 0 ? `${percentage}%` : '—'}</strong><p>${totalLessons > 0 ? `${completedLessons} dari ${totalLessons} subbab selesai` : 'Materi belum tersedia'}</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">◌</span></article>
              <article class="sq-student-stat sq-student-stat--chapters"><span class="sq-student-stat-icon">▤</span><div><small>COMPLETED WORLDS</small>${progressState.status === 'loading' ? '<div class="sq-student-line-skeleton"></div>' : progressState.status === 'error' ? `<strong class="sq-student-stat-error">Belum tersedia</strong><button class="sq-student-inline-retry" data-dashboard-retry="progress">Coba lagi</button>` : `<strong>${completedChapters}<span> / ${safeNumber(progress?.totalMaterials)}</span></strong><p>Bab yang telah diselesaikan</p>`}</div><span class="sq-student-stat-decoration" aria-hidden="true">✧</span></article>
            </section>

            <section class="sq-student-section sq-student-continue-section" aria-labelledby="sq-student-continue-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">PICK UP YOUR JOURNEY</p><h2 id="sq-student-continue-title">Continue Your Exploration</h2></div><a href="/materi" data-dashboard-route class="sq-student-text-link">Semua materi <span aria-hidden="true">↗</span></a></div>
              ${materialsState.status === 'loading' || progressState.status === 'loading' ? '<div class="sq-student-skeleton sq-student-skeleton--feature" role="status" aria-busy="true"><i></i><i></i></div>' : materialsState.status === 'error' ? sectionMessage('materi', materialsState, 'materials') : progressState.status === 'error' ? sectionMessage('progres', progressState, 'progress') : continueTarget ? `<article class="sq-student-continue-card"><div class="sq-student-continue-art sq-student-continue-art--${materialTheme(continueTarget.chapter?.title)}"><span>SCIENCE JOURNEY</span><i aria-hidden="true"></i><b aria-hidden="true">✦</b></div><div class="sq-student-continue-copy"><span class="sq-student-eyebrow">${continueTarget.label === 'Mulai dari materi yang tersedia di katalog' ? 'YOUR FIRST DISCOVERY' : 'LAST COMPLETED SUBCHAPTER'}</span><h3>${escapeHTML(continueTarget.lesson?.title || continueTarget.chapter.title)}</h3><p>${escapeHTML(continueTarget.chapter?.title || '')}</p>${continueTarget.chapterProgress ? `<div class="sq-student-mini-progress" role="progressbar" aria-label="Progres ${escapeAttribute(continueTarget.chapter.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${safeNumber(continueTarget.chapterProgress.percentage)}"><span style="width:${Math.min(100, safeNumber(continueTarget.chapterProgress.percentage))}%"></span></div><small>${safeNumber(continueTarget.chapterProgress.completedLessons)} dari ${safeNumber(continueTarget.chapterProgress.totalLessons)} subbab selesai</small>` : ''}<a class="sq-student-button sq-student-button--dark" href="${materialPath(continueTarget.chapter.title)}" data-dashboard-route>${continueTarget.chapterProgress?.completedLessons ? 'Lanjutkan materi' : 'Mulai belajar'} <span aria-hidden="true">↗</span></a></div><span class="sq-student-paper-pin" aria-hidden="true">✦</span></article>` : `<div class="sq-student-empty"><span>◌</span><h3>Materi belum tersedia</h3><p>Katalog materi belum berisi bab yang dapat ditampilkan.</p></div>`}
            </section>

            <section class="sq-student-section" id="sq-student-progress" aria-labelledby="sq-student-progress-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">SMALL STEPS, REAL LEARNING</p><h2 id="sq-student-progress-title">Your Learning Progress</h2></div><a href="/progres" data-dashboard-route class="sq-student-text-link">Lihat semua progres <span aria-hidden="true">↗</span></a></div>${progressState.status === 'loading' ? '<div class="sq-student-skeleton sq-student-skeleton--feature" role="status" aria-busy="true"><i></i><i></i><i></i></div>' : progressState.status === 'error' ? sectionMessage('progres', progressState, 'progress') : totalLessons > 0 ? `<div class="sq-student-progress-panel"><div class="sq-student-progress-total"><span>PROGRES SEMUA BAB</span><strong>${percentage}%</strong></div><div class="sq-student-progress-track" role="progressbar" aria-label="Progres belajar keseluruhan" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percentage}"><span style="width:${Math.min(100, percentage)}%"></span></div><p>${completedLessons} dari ${totalLessons} subbab telah ditandai selesai di ${safeNumber(progress.totalMaterials)} bab.</p><div class="sq-student-chapter-progress">${progress.materials.map((chapter) => `<div><span>${escapeHTML(chapter.title)}</span><b>${safeNumber(chapter.completedLessons)}/${safeNumber(chapter.totalLessons)}</b><div class="sq-student-mini-progress"><span style="width:${Math.min(100, safeNumber(chapter.percentage))}%"></span></div></div>`).join('')}</div></div>` : '<div class="sq-student-empty"><span>◌</span><h3>Belum ada materi untuk dihitung</h3><p>Progres akan muncul di sini saat materi tersedia.</p></div>'}</section>

            <section class="sq-student-section" aria-labelledby="sq-student-material-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">DISCOVER SOMETHING NEW</p><h2 id="sq-student-material-title">Explore Materials</h2></div><a href="/materi" data-dashboard-route class="sq-student-text-link">Katalog materi <span aria-hidden="true">↗</span></a></div>${materialsState.status === 'loading' ? '<div class="sq-student-material-grid"><div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div><div class="sq-student-skeleton" aria-hidden="true"><i></i><i></i></div><div class="sq-student-skeleton" aria-hidden="true"><i></i><i></i></div></div>' : materialsState.status === 'error' ? sectionMessage('materi', materialsState, 'materials') : materials.length ? `<div class="sq-student-material-grid">${materials.map((chapter) => renderChapterCard(chapter, progressMap.get(Number(chapter.id)))).join('')}</div><p class="sq-student-filter-empty" data-search-empty="materials" hidden>Tidak ada materi yang cocok dengan pencarianmu.</p>` : '<div class="sq-student-empty"><span>✧</span><h3>Katalog masih kosong</h3><p>Materi akan muncul di sini setelah tersedia di katalog SciQuest7.</p></div>'}</section>

            <div class="sq-student-feature-grid"><section class="sq-student-section sq-student-feature-panel" aria-labelledby="sq-student-quiz-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">CHECK WHAT YOU KNOW</p><h2 id="sq-student-quiz-title">Quiz Corner</h2></div><a href="/quiz" data-dashboard-route class="sq-student-text-link">Semua kuis <span aria-hidden="true">↗</span></a></div>${sectionMessage('kuis', parts.quizzes, 'quizzes') || (parts.quizzes.status === 'loading' ? '<div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div>' : parts.quizzes.value?.length ? `<div class="sq-student-quiz-list">${parts.quizzes.value.slice(0, 3).map(renderQuizCard).join('')}</div><p class="sq-student-filter-empty" data-search-empty="quizzes" hidden>Tidak ada kuis yang cocok dengan pencarianmu.</p>` : '<div class="sq-student-empty"><span>Q</span><h3>Belum ada kuis tersedia</h3><p>Kuis akan tampil di sini saat tersedia.</p></div>')}</section>
              <section class="sq-student-section sq-student-feature-panel" aria-labelledby="sq-student-challenge-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">A LITTLE SCIENCE QUEST</p><h2 id="sq-student-challenge-title">Challenge Spot</h2></div><a href="/tantangan" data-dashboard-route class="sq-student-text-link">Semua tantangan <span aria-hidden="true">↗</span></a></div>${progressState.status === 'loading' && parts.challenge.status === 'loading' ? '<div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div>' : challengeMarkup}</section></div>

            <section class="sq-student-section sq-student-activity-section" aria-labelledby="sq-student-activity-title"><div class="sq-student-section-heading"><div><p class="sq-student-eyebrow">A JOURNAL OF WHAT YOU DID</p><h2 id="sq-student-activity-title">Your Recent Activities</h2></div><a href="/progres" data-dashboard-route class="sq-student-text-link">Riwayat lengkap <span aria-hidden="true">↗</span></a></div>${parts.activities.status === 'loading' ? '<div class="sq-student-skeleton" role="status" aria-busy="true"><i></i><i></i></div>' : parts.activities.status === 'error' ? sectionMessage('aktivitas', parts.activities, 'activities') : renderActivityList(activity)}</section>

            <footer class="sq-student-footer"><span>SCIQUEST7 · MY SCIENCE EXPLORATION HUB</span><span>Keep asking good questions. ✧</span></footer>
          </div>
        </div>
      </div>`;

    if (query) applySearch(query);
  };

  const applySearch = (value) => {
    query = String(value || '').trim().toLowerCase();
    const counts = { materials: 0, quizzes: 0 };
    root?.querySelectorAll('[data-search-item]').forEach((item) => {
      const shown = !query || (item.dataset.searchText || '').includes(query);
      item.hidden = !shown;
      if (shown) {
        counts[item.dataset.searchGroup] = (counts[item.dataset.searchGroup] || 0) + 1;
      }
    });
    root?.querySelectorAll('[data-search-empty]').forEach((item) => {
      const group = item.dataset.searchEmpty;
      item.hidden = !query || (counts[group] || 0) > 0;
    });
  };

  const loadPart = async (key) => {
    if (!active || !loaders[key]) return;
    parts[key] = { status: 'loading', value: parts[key].value, error: '' };
    render();
    try {
      const value = await loaders[key]();
      if (!active) return;
      parts[key] = { status: 'success', value, error: '' };
      render();
      if (key === 'progress') loadPart('challenge');
    } catch (error) {
      if (!active) return;
      parts[key] = { status: 'error', value: null, error: error?.message || 'Data belum dapat dimuat. Periksa koneksi lalu coba lagi.' };
      render();
      if (key === 'progress') {
        parts.challenge = { status: 'error', value: null, error: 'Tantangan belum dapat dimuat karena progres subbab belum tersedia.' };
        render();
      }
    }
  };

  return {
    html: '<div data-sq-student-dashboard></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-student-dashboard]');
      if (!root) return;
      const onClick = (event) => {
        const route = event.target.closest('[data-dashboard-route]');
        if (route && typeof navigate === 'function') {
          event.preventDefault();
          drawerOpen = false;
          navigate(route.getAttribute('href'));
          return;
        }
        if (event.target.closest('[data-dashboard-anchor]')) {
          event.preventDefault();
          drawerOpen = false;
          render();
          root.querySelector('#sq-student-progress')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (event.target.closest('[data-dashboard-toggle]')) { drawerOpen = !drawerOpen; render(); return; }
        if (event.target.closest('[data-dashboard-close]')) { drawerOpen = false; render(); return; }
        if (event.target.closest('[data-dashboard-logout]')) {
          logout({ state });
          if (typeof navigate === 'function') navigate('/login', { replace: true });
          return;
        }
        const retry = event.target.closest('[data-dashboard-retry]');
        if (retry) loadPart(retry.dataset.dashboardRetry);
      };
      const onInput = (event) => {
        if (event.target.matches('[data-dashboard-search]')) applySearch(event.target.value);
      };
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
      render();
      ['profile', 'progress', 'rewards', 'materials', 'quizzes', 'activities'].forEach(loadPart);
      return () => {
        active = false;
        root?.removeEventListener('click', onClick);
        root?.removeEventListener('input', onInput);
      };
    }
  };
}
