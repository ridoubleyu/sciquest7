import '../../styles/pengalaman-subbab.css';
import { getLearningWorld } from '../../data/learning-worlds.js';
import { renderCompanionArt } from '../../features/pembelajaran/companion-art.js';
import { getSubchapterById, getChapterWithSubchapters, resolveMaterialMediaUrl } from '../../services/materi-service.js';
import { renderStructuredContent } from '../../features/pembelajaran/integrasi-backend.js';
import { getAllQuizzes } from '../../services/kuis-service.js';
import { getMyProgress, markSubchapterCompleted } from '../../services/progres-service.js';
import { getChallengeBySubchapterId, getChallengeQuestions, getChallengeAttempts, submitChallengeAttempt } from '../../services/tantangan-service.js';
import { isAuthenticated } from '../../services/auth-service.js';
import { getAdventureProgress } from '../../services/progres-service.js';
import { gameDefinition } from '../../features/game-engine/registry.js';
import { mountLearningVideo } from '../../features/pembelajaran/video-pembelajaran.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const escAttr = (value) => esc(value).replace(/`/g, '&#96;');
const chapterPath = (chapter) => {
  const title = String(chapter?.title || '').toLowerCase();
  if (title.includes('zat')) return '/materi/zat-dan-perubahannya';
  if (title.includes('klasifikasi')) return '/materi/klasifikasi-makhluk-hidup';
  if (title.includes('ekologi')) return '/materi/ekologi-dan-keanekaragaman-hayati';
  return '/materi';
};
const inputKind = (question) => ['multi_select', 'multiple', 'multiple_select'].includes(String(question.questionType || '').toLowerCase()) ? 'checkbox' : 'radio';
const questionOptions = (question) => {
  if (Array.isArray(question.options)) return question.options.map((option, index) => typeof option === 'object' ? { value: String(option.value ?? option.id ?? option.key ?? option.label ?? index), label: String(option.label ?? option.text ?? option.value ?? option.key ?? '') } : { value: String(option), label: String(option) });
  return Object.entries(question.options || {}).map(([value, label]) => ({ value: String(value), label: String(label) }));
};


function splitLessonTextForBook(value, limit = 620) {
  const paragraphs = String(value || '').split(/\n\s*\n/).filter(Boolean);
  const pieces = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= limit) { pieces.push(paragraph); continue; }
    const sentences = paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [paragraph];
    let chunk = '';
    for (const sentence of sentences) {
      const part = sentence.trim();
      if (chunk && chunk.length + part.length + 1 > limit) { pieces.push(chunk); chunk = ''; }
      chunk = chunk ? chunk + ' ' + part : part;
    }
    if (chunk) pieces.push(chunk);
  }
  const chunks = [];
  let current = '';
  for (const piece of pieces) {
    if (current && current.length + piece.length + 2 > limit) { chunks.push(current); current = ''; }
    current = current ? current + '\n\n' + piece : piece;
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [''];
}

function makeLessonBookPages(lesson, coverUrl) {
  const blocks = Array.isArray(lesson?.contentBlocks) ? [...lesson.contentBlocks] : [];
  if (lesson?.intro && !blocks.some((item) => item?.type === 'opening')) {
    blocks.unshift({ type: 'opening', content: { title: 'Pengantar', body: lesson.intro } });
  }
  if (!blocks.length && lesson?.content) blocks.push({ type: 'text', content: { body: lesson.content } });
  if (coverUrl && !blocks.some((item) => item?.type === 'image')) {
    blocks.unshift({ type: 'image', content: { src: coverUrl, alt: lesson?.coverAlt || lesson?.title || 'Ilustrasi materi' } });
  }
  const splitBlocks = [];
  for (const block of blocks) {
    const content = block?.content || {};
    const body = String(content.body || content.text || content.description || '');
    const split = ['opening', 'text', 'note', 'example', 'summary', 'simulation'].includes(block?.type) && body.length > 720
      ? splitLessonTextForBook(body) : [body];
    split.forEach((part, index) => splitBlocks.push(split.length === 1 ? block : {
      ...block,
      content: { ...content, body: part, title: index === 0 ? content.title : '', objective: index === 0 ? content.objective : '' }
    }));
  }
  const pages = [];
  let current = [];
  let size = 0;
  const flush = () => { if (current.length) pages.push(current); current = []; size = 0; };
  for (const block of splitBlocks) {
    const content = block?.content || {};
    const amount = String(content.body || content.text || content.description || '').length + String(content.title || '').length + 80;
    const media = ['image', 'video'].includes(block?.type);
    if (current.length && (current.length >= 2 || size + amount > 900 || media)) flush();
    current.push(block);
    size += amount;
    if (media || size >= 880) flush();
  }
  flush();
  return pages.length ? pages : [[{ type: 'text', content: { body: 'Catatan pembelajaran belum tersedia.' } }]];
}


function isCompactBookLayout() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(max-width: 620px)').matches;
}

function getBookStepCount(lesson) {
  const count = makeLessonBookPages(lesson, lesson?.coverUrl ? resolveMaterialMediaUrl(lesson.coverUrl) : '').length;
  return isCompactBookLayout() ? count : Math.max(1, Math.ceil(count / 2));
}

function renderActivity(world, activityValues, feedback) {
  const activity = world.activity;
  const optionList = (name = 'answer', input = 'radio') => activity.options.map((option, index) => { const current = activityValues[name]; const selected = Array.isArray(current) ? current.includes(option.value) : current === option.value; return `<label class="sq-world-option sq-world-option--${index + 1}"><input type="${input}" name="${name}" value="${escAttr(option.value)}" ${selected ? 'checked' : ''}><span class="sq-world-option-mark" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span>${esc(option.label)}</span></label>`; }).join('');
  const select = (name, label, options = activity.options) => `<label class="sq-world-match"><span>${label}</span><select name="${name}" required><option value="">Pilih jawaban</option>${options.map((option) => `<option value="${escAttr(option.value)}" ${activityValues[name] === option.value ? 'selected' : ''}>${esc(option.label)}</option>`).join('')}</select></label>`;
  let interaction = '';
  if (activity.type === 'particles') interaction = `<div class="sq-world-options sq-world-particle-cards">${optionList()}</div>`;
  else if (activity.type === 'phase') interaction = `<div class="sq-world-phase-path"><span class="sq-world-phase-node">ES</span><span aria-hidden="true">→</span><span class="sq-world-phase-node">?</span></div><div class="sq-world-options sq-world-phase-options">${optionList()}</div>`;
  else if (activity.type === 'heat') interaction = `<div class="sq-world-heat-diagram"><span class="sq-world-heat-node">A · lebih hangat</span><span class="sq-world-heat-arrow">↔</span><span class="sq-world-heat-node">B · lebih sejuk</span></div><div class="sq-world-options sq-world-heat-options">${optionList()}</div>`;
  else if (activity.type === 'life-signs') interaction = `<div class="sq-world-options sq-world-life-options">${optionList('selected', 'checkbox')}</div>`;
  else if (activity.type === 'compare') interaction = `<div class="sq-world-compare-board"><span class="sq-world-specimen-stamp">ORGANISME A</span><span class="sq-world-compare-mark">↔</span><span class="sq-world-specimen-stamp">ORGANISME B</span></div>${select('answer', 'Pilih petunjuk yang dapat dibandingkan')}`;
  else if (activity.type === 'kingdom') interaction = `<div class="sq-world-kingdom-card"><span aria-hidden="true">✳</span><strong>FUNGI</strong><small>catatan nutrisi spesimen</small></div>${select('answer', 'Cara memperoleh nutrisi')}`;
  else if (activity.type === 'ecosystem') interaction = `<div class="sq-world-habitat-map"><div><span class="sq-world-habitat-token">☼</span>${select('sunlight', 'Cahaya matahari', activity.options)} </div><div><span class="sq-world-habitat-token">♧</span>${select('plant', 'Tumbuhan hijau', activity.options)}</div></div>`;
  else if (activity.type === 'reciprocity') interaction = `<div class="sq-world-benefit-map"><label><input type="checkbox" name="selected" value="bee"><span class="sq-world-benefit-node">LEBAH</span><small>Mendapat nektar</small></label><b aria-hidden="true">↔</b><label><input type="checkbox" name="selected" value="flower"><span class="sq-world-benefit-node">BUNGA</span><small>Terbantu penyerbukannya</small></label></div>`;
  else if (activity.type === 'diversity-map') interaction = `<div class="sq-world-diversity-matching">${select('rice', 'Berbagai varietas padi')}${select('species', 'Harimau, gajah, orangutan')}${select('habitat', 'Hutan hujan, savana, terumbu karang')}</div>`;
  else interaction = `<div class="sq-world-options">${optionList()}</div>`;
  return `<section class="sq-world-activity sq-world-activity--${escAttr(activity.type)}" aria-labelledby="sq-world-activity-title">
    <div class="sq-world-activity-heading"><span class="sq-world-step">FIELD TASK · ${String(Number(world.id)).padStart(2, '0')}</span><h2 id="sq-world-activity-title">${esc(activity.title)}</h2><p>${esc(activity.prompt)}</p></div>
    <form data-world-activity-form><fieldset><legend class="sq-world-sr-only">Lengkapi aktivitas belajar</legend>${interaction}<button class="sq-world-button" type="submit">Periksa temuan <span aria-hidden="true">↗</span></button></fieldset></form>
    ${feedback ? `<div class="sq-world-discovery ${feedback === 'correct' ? 'is-found' : 'needs-another-look'}" role="status"><span>${feedback === 'correct' ? '✦ DISCOVERY FOUND' : 'Coba amati lagi'}</span><p>${feedback === 'correct' ? esc(activity.discovery) : 'Pilih jawaban lain setelah membaca catatan subbab.'}</p></div>` : '<p class="sq-world-reflection">Catatan refleksi ini hanya berada di halaman saat ini dan tidak disimpan sebagai progres.</p>'}
  </section>`;
}
function renderChallenge(challenge, questions, attempts, challengeState, challengeError, savedProgress) {
  if (challengeState === 'loading') return '<section class="sq-world-challenge"><p role="status">Memuat evaluasi tantangan dari server…</p></section>';
  if (challengeState === 'error') return `<section class="sq-world-challenge"><p role="alert">${esc(challengeError || 'Tantangan belum dapat dimuat.')}</p><button type="button" data-world-retry>Periksa lagi</button></section>`;
  if (!challenge) return '<section class="sq-world-challenge"><h2>Tantangan belum tersedia</h2><p>Belum ada evaluasi server untuk subbab ini, jadi progres tidak dapat ditandai selesai.</p></section>';
  if (!questions.length) return `<section class="sq-world-challenge"><h2>${esc(challenge.title || 'Tantangan')}</h2><p>Evaluasi ini belum memiliki soal aktif di server, jadi subbab belum dapat ditandai selesai.</p></section>`;
  const questionsMarkup = questions.map((question, index) => {
    const type = inputKind(question);
    return `<fieldset class="sq-world-question"><legend>${index + 1}. ${esc(question.question)}</legend>${questionOptions(question).map((option) => `<label><input type="${type}" name="server-question-${escAttr(question.id)}" value="${escAttr(option.value)}"><span>${esc(option.label)}</span></label>`).join('')}</fieldset>`;
  }).join('');
  return `<section class="sq-world-challenge" aria-labelledby="sq-world-challenge-title"><div class="sq-world-challenge-heading"><span class="sq-world-step">EVALUASI DARI SERVER</span><h2 id="sq-world-challenge-title">${esc(challenge.title)}</h2><p>Nilai kelulusan ${Number(challenge.passingScore ?? 70)}%. Reward ${Number(challenge.xpReward ?? 0)} XP ditentukan backend.</p></div>
    ${attempts.length ? `<p class="sq-world-attempt-note">Riwayat server: ${attempts.length} percobaan · terakhir ${Number(attempts[0].score || 0)} (${attempts[0].passed ? 'lulus' : 'belum lulus'}).</p>` : ''}
    ${savedProgress ? '<p class="sq-world-success" role="status">Subbab ini sudah tercatat selesai di progres akunmu.</p>' : ''}
    ${isAuthenticated() ? `<form data-world-challenge-form>${questionsMarkup}<button class="sq-world-button" type="submit">Kirim untuk dinilai server <span aria-hidden="true">↗</span></button></form>` : '<p class="sq-world-login-note">Masuk untuk mengerjakan evaluasi, melihat riwayat, dan menyimpan progres.</p>'}
  </section>`;
}

function renderAdventureMissions(missions, state, selectedId, subchapterId, chapterId) {
  if (state === 'loading') return '<section class="sq-lesson-missions"><p role="status">Memeriksa misi petualangan…</p></section>';
  if (state === 'auth' || state === 'error') return `<section class="sq-lesson-missions"><p class="sq-world-eyebrow">SCIENCE ADVENTURE</p><h2>READY FOR A CHALLENGE?</h2><p>${state === 'auth' ? 'Masuk sebagai siswa untuk melihat status misi dan progresmu.' : 'Status misi belum dapat dimuat dari server.'}</p></section>`;
  if (!missions.length) return '<section class="sq-lesson-missions"><p class="sq-world-eyebrow">SCIENCE ADVENTURE</p><h2>READY FOR A CHALLENGE?</h2><p>Alurnya sederhana: pelajari subbab, pilih misi, baca briefing, selesaikan ronde permainan, lalu kirim jawaban. Nilai dan kelulusan dihitung server; XP serta bintang tercatat jika misi lulus.</p><div class="sq-lesson-mission-empty"><strong>No Mission Available Yet</strong><span>Misi petualangan untuk materi ini belum tersedia. Kamu tetap dapat melanjutkan pembelajaran.</span></div></section>';
  const selected = missions.find((mission) => Number(mission.id) === Number(selectedId));
  return `<section class="sq-lesson-missions" aria-labelledby="sq-lesson-missions-title"><p class="sq-world-eyebrow">SCIENCE ADVENTURE · ${esc(missions[0].worldTitle)}</p><h2 id="sq-lesson-missions-title">READY FOR A CHALLENGE?</h2><p>Sudah memahami materi? Sekarang saatnya menguji pengetahuanmu melalui misi petualangan sains!</p><div class="sq-lesson-mission-grid">${missions.map((mission, index) => { const game = gameDefinition(mission.type); const status = mission.status; const label = status === 'completed' ? 'Completed' : status === 'locked' ? 'Locked' : status === 'in_progress' ? 'In Progress' : status === 'available' ? 'Available' : 'Unavailable'; return `<article class="sq-lesson-mission-card sq-lesson-mission-card--${esc(status)}"><span class="sq-world-step">MISSION ${String(mission.order || index + 1).padStart(2, '0')} · ${esc(mission.worldTitle)}</span><h3>${esc(mission.title)}</h3><p>${esc(game.title)} · ${esc(game.instruction)}</p><div class="sq-lesson-mission-meta"><span>${label}</span><span>${Number(mission.xpReward)} XP</span><span>${Number(mission.bestStars || 0)} ★</span></div>${mission.status === 'completed' ? `<p>Best score ${Number(mission.bestScore)}% · ${Number(mission.attemptCount)} attempt</p>` : ''}${mission.requirement ? `<p class="sq-lesson-prerequisite">${esc(mission.requirement.message)}</p>` : ''}<button type="button" class="sq-world-button" data-mission-preview="${mission.id}">${status === 'completed' ? 'Lihat hasil' : 'Lihat misi'}</button></article>`; }).join('')}</div>${selected ? `<div class="sq-lesson-mission-preview" role="region" aria-label="Preview ${esc(selected.title)}"><span class="sq-world-step">MISSION PREVIEW · ${esc(gameDefinition(selected.type).title)}</span><h3>${esc(selected.title)}</h3><p>${esc(gameDefinition(selected.type).instruction)} Jumlah ronde atau stage: ${Number(selected.questionCount)}. Reward: ${Number(selected.xpReward)} XP.</p>${selected.status === 'completed' ? `<p>Best score ${Number(selected.bestScore)}% · ${Number(selected.attemptCount)} attempt · ${Number(selected.bestStars || 0)} stars.</p>` : ''}${selected.status === 'in_progress' ? '<p>Sesi sebelumnya belum dikirim. Memulai ulang akan menutup sesi aktif tersebut.</p>' : ''}${selected.requirement ? `<p>${esc(selected.requirement.message)}</p>` : ''}${['available','in_progress','completed'].includes(selected.status) ? `<a class="sq-world-button" data-world-route href="/tantangan/dunia/${Number(chapterId)}?missionId=${Number(selected.id)}&returnTo=${encodeURIComponent(`/materi/pengalaman?subchapterId=${subchapterId}`)}">${selected.status === 'completed' ? 'Mainkan lagi' : selected.status === 'in_progress' ? 'Mulai sesi baru' : 'START MISSION'} →</a>` : `<button class="sq-world-button" type="button" disabled>${selected.status === 'locked' ? 'Selesaikan prasyarat' : 'Misi belum tersedia'}</button>`}</div>` : ''}</section>`;
}

export function renderPage({ navigate } = {}) {
  const params = new URLSearchParams(window.location.search);
  const subchapterId = Number(params.get('subchapterId'));
  let world = getLearningWorld(subchapterId);
  let root;
  let active = true;
  let learningVideoContainer = null;
  let learningVideoCleanup = null;
  let lesson = null;
  let chapter = null;
  let siblings = [];
  let challenge = null;
  let questions = [];
  let attempts = [];
  let progress = null;
  let progressError = '';
  let quiz = null;
  let activityValues = {};
  let activityFeedback = '';
  let loading = true;
  let pageError = '';
  let challengeState = 'loading';
  let challengeError = '';
  let notice = '';
  let busy = false;
  let serverPassed = false;
  let adventureMissions = [];
  let adventureState = isAuthenticated() ? 'loading' : 'auth';
  let selectedMissionId = null;
  let bookOpened = false;
  let bookSpread = 0;
  let bookTurnDirection = '';

  const setPageHTML = (html) => {
    if (!root) return;
    const mountedVideo = learningVideoContainer;
    root.innerHTML = html;
    const videoSlot = root.querySelector('[data-sq-learning-video]');
    if (videoSlot) {
      if (mountedVideo && learningVideoCleanup) {
        videoSlot.replaceWith(mountedVideo);
      } else {
        learningVideoContainer = videoSlot;
        learningVideoCleanup = mountLearningVideo({ container: videoSlot, subchapterId });
      }
    } else if (mountedVideo) {
      learningVideoCleanup?.();
      learningVideoCleanup = null;
      learningVideoContainer = null;
    }
  };

  const render = () => {
    if (!root || !active) return;
    if (!world) {
      setPageHTML('<main class="sq-world-error"><h1>Dunia belajar tidak ditemukan</h1><p>ID subbab tidak terdaftar dalam materi yang tersedia.</p><a href="/materi" data-world-route>Kembali ke materi</a></main>');
      return;
    }
    if (loading) {
      setPageHTML(`<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}"><div class="sq-world-loading" role="status" aria-busy="true"><span>${esc(world.companion)}</span><i></i><i></i><i></i><p>Menyiapkan ${esc(world.title)} dari materi SciQuest7…</p></div></main>`);
      return;
    }
    if (pageError) {
      setPageHTML(`<main class="sq-world-error"><h1>Materi belum dapat dimuat</h1><p>${esc(pageError)}</p><button type="button" data-world-retry>Periksa lagi</button><a href="/materi" data-world-route>Kembali ke materi</a></main>`);
      return;
    }
    const currentIndex = siblings.findIndex((item) => Number(item.id) === subchapterId);
    const previous = currentIndex > 0 ? siblings[currentIndex - 1] : null;
    const next = currentIndex >= 0 ? siblings[currentIndex + 1] : null;
    const chapterHref = chapterPath(chapter);
    const quizHref = quiz?.id ? `/quiz?quizId=${encodeURIComponent(quiz.id)}` : '/quiz';
    const savedProgress = progress?.materials?.flatMap((item) => item.subchapters || []).find((item) => Number(item.subchapterId) === subchapterId)?.isCompleted === true;
    const intro = `<header class="sq-world-opening sq-world-opening--${world.activity.type}"><div class="sq-world-opening-copy"><nav class="sq-world-breadcrumb" aria-label="Navigasi halaman"><a href="/dashboard" data-world-route>Dashboard</a><span>/</span><a href="/materi" data-world-route>Materi</a><span>/</span><a href="${chapterHref}" data-world-route>${esc(chapter.title)}</a><span>/</span><span aria-current="page">Subbab ${subchapterId}</span></nav><span class="sq-world-eyebrow">UNIQUE LEARNING WORLD · ${esc(world.format)}</span><p class="sq-world-kicker">${esc(world.environment)}</p><h1>${esc(lesson.title)}</h1><p class="sq-world-story">${esc(world.story)}</p><p class="sq-world-objective"><strong>Tujuan eksplorasi</strong> ${esc(world.objective)}</p><div class="sq-world-guide-line"><span class="sq-world-companion" aria-hidden="true"><i>${esc(world.companionMark)}</i></span><span><strong>${esc(world.companion)}</strong><small>${esc(world.companionRole)} · karakter fiksi pendamping</small></span></div><a class="sq-world-button sq-world-start" href="#sq-world-content">Mulai eksplorasi <span aria-hidden="true">↔</span></a></div><aside class="sq-world-opening-art" aria-label="${escAttr(world.companion)} berada di ${escAttr(world.environment)}"><div class="sq-world-art-orbit"></div><div class="sq-world-art-orbit sq-world-art-orbit--two"></div><div class="sq-world-art-specimen">${renderCompanionArt(subchapterId)}</div><span class="sq-world-art-caption">${esc(world.atmosphere)}</span><span class="sq-world-index">${String(subchapterId).padStart(2, '0')} / 09</span></aside><span class="sq-world-paper-label">SCIQUEST7 · FIELD NOTES</span></header>`;
    const lessonCover = lesson.coverUrl ? resolveMaterialMediaUrl(lesson.coverUrl) : '';
    const bookPages = makeLessonBookPages(lesson, lessonCover);
    const compactBook = isCompactBookLayout();
    const totalSpreads = compactBook ? bookPages.length : Math.max(1, Math.ceil(bookPages.length / 2));
    bookSpread = Math.min(bookSpread, totalSpreads - 1);
    const renderBookPage = (index, side) => {
      const blocks = bookPages[index];
      const body = blocks ? renderStructuredContent(blocks, '') : '<div class="sq-book-endpaper"><span>✦</span><strong>Catatan Penjelajah</strong><p>Semua halaman materi sudah dibaca.</p></div>';
      return `<article class="sq-book-leaf sq-book-leaf--${side}" aria-label="Halaman ${index + 1}">
        <div class="sq-book-leaf-top"><span>SCIQUEST 7</span><span>FIELD NOTES · ${String(subchapterId).padStart(2, '0')}</span></div>
        <div class="sq-book-leaf-content">${body}</div>
        <footer class="sq-book-leaf-footer"><span>JURNAL EKSPLORASI</span><span>${index + 1}</span></footer>
      </article>`;
    };
    const leftPage = compactBook ? -1 : bookSpread * 2;
    const rightPage = compactBook ? bookSpread : leftPage + 1;
    const markup = bookOpened
      ? `<div class="sq-book-open-view">
          <div class="sq-book-spread" data-book-turn="${bookTurnDirection}" aria-label="Buku materi terbuka">
            ${compactBook ? '' : renderBookPage(leftPage, 'left')}
            ${renderBookPage(rightPage, 'right')}
            <span class="sq-book-center-spine" aria-hidden="true"></span>
          </div>
          <nav class="sq-book-controls" aria-label="Kontrol halaman buku">
            <button type="button" class="sq-book-control sq-book-close" data-book-close>Tutup buku <span aria-hidden="true">×</span></button>
            <div class="sq-book-paging">
              <button type="button" class="sq-book-control" data-book-prev ${bookSpread === 0 ? 'disabled' : ''} aria-label="Halaman sebelumnya">←</button>
              <span class="sq-book-count" aria-live="polite">${compactBook ? `PAGE ${bookSpread + 1} / ${totalSpreads}` : `SPREAD ${bookSpread + 1} / ${totalSpreads}`}</span>
              <button type="button" class="sq-book-control" data-book-next ${bookSpread >= totalSpreads - 1 ? 'disabled' : ''} aria-label="Halaman berikutnya">→</button>
            </div>
          </nav>
        </div>`
      : `<button type="button" class="sq-book-closed" data-book-open aria-expanded="false">
          <span class="sq-book-cover-stamp">SCIQUEST 7 <i>✳</i> POCKET FIELD BOOK</span>
          <span class="sq-book-cover-title">${esc(lesson.title)}</span>
          <span class="sq-book-cover-summary">${esc(lesson.summary || 'Buka jurnal untuk membaca catatan ilmiah dari server.')}</span>
          <span class="sq-book-cover-art" aria-hidden="true">${renderCompanionArt(subchapterId)}</span>
          <span class="sq-book-cover-bottom"><span>SUBBAB ${String(subchapterId).padStart(2, '0')} · JURNAL EKSPLORASI</span><strong>Buka buku <i aria-hidden="true">↗</i></strong></span>
        </button>`;
    bookTurnDirection = '';
    const learningContent = `<section class="sq-world-content" id="sq-world-content" aria-label="Buku materi">
      <div class="sq-world-bookcase ${bookOpened ? 'is-open' : 'is-closed'}">${markup}</div>
      <div data-sq-learning-video></div>
    </section>`;
    const navigation = `<nav class="sq-world-subnav" aria-label="Navigasi antar subbab"><a href="${chapterHref}" data-world-route>← Kembali ke bab</a>${previous ? `<a href="/materi/pengalaman?subchapterId=${previous.id}" data-world-route>← ${esc(previous.title)}</a>` : '<span>Awal bab</span>'}${next ? `<a class="is-next" href="/materi/pengalaman?subchapterId=${next.id}" data-world-route>Subbab berikutnya: ${esc(next.title)} →</a>` : `<a class="is-next" href="${quizHref}" data-world-route>${quiz?.id ? 'Buka evaluasi bab' : 'Katalog kuis'} →</a>`}<a href="/dashboard/siswa" data-world-route>Dashboard</a></nav>`;
    setPageHTML(`<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}"><div class="sq-world-shell">${intro}<div class="sq-world-main-grid">${learningContent}<aside class="sq-world-side-note"><span class="sq-world-eyebrow">TEMAN EKSPEDISI</span><h2>${esc(world.companion)}</h2><p>${esc(world.companionRole)}.</p><p><strong>Suasana:</strong> ${esc(world.atmosphere)}</p><p><strong>Format:</strong> ${esc(world.format)}</p><p><strong>Komposisi:</strong> ${esc(world.layout)}</p><p><strong>Kepribadian:</strong> ${esc(world.personality)}</p></aside></div>${progressError ? `<p class="sq-world-notice" role="alert">Status progres akun belum dapat dimuat. ${esc(progressError)} <button type="button" data-world-retry>Coba lagi</button></p>` : ''}${renderActivity(world, activityValues, activityFeedback)}${notice ? `<p class="sq-world-notice" role="status">${esc(notice)}</p>` : ''}${serverPassed && !savedProgress ? `<section class="sq-world-completion"><span>✦</span><h2>Discovery unlocked</h2><p>Tantangan dinilai lulus oleh server. Simpan penyelesaian subbab ini ke progres akunmu.</p><button type="button" class="sq-world-button" data-world-complete ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan…' : 'Catat subbab selesai'}</button></section>` : ''}${renderChallenge(challenge, questions, attempts, challengeState, challengeError, savedProgress)}${renderAdventureMissions(adventureMissions, adventureState, selectedMissionId, subchapterId, lesson.chapterId)}<section class="sq-world-reflection-panel"><span class="sq-world-eyebrow">JURNAL REFLEKSI · TIDAK DISIMPAN</span><label for="sq-world-reflection">Apa satu hal yang baru kamu temukan di dunia ini?</label><textarea id="sq-world-reflection" rows="3" placeholder="Catatan ini hanya untuk refleksimu di halaman ini."></textarea></section>${navigation}</div></main>`);
  };

  const load = async () => {
    loading = true; pageError = ''; progressError = ''; render();
    try {
      if (!world || !Number.isInteger(subchapterId) || subchapterId < 1) throw new Error('ID subbab tidak valid.');
      lesson = await getSubchapterById(subchapterId);
      if (!active) return;
      const opening = lesson.contentBlocks?.find((block) => block.type === 'opening');
      if (opening && world) world = { ...world, story: opening.content?.body || world.story, objective: opening.content?.objective || world.objective };
      chapter = await getChapterWithSubchapters(lesson.chapterId);
      if (!active) return;
      siblings = chapter.subchapters || [];
      if (!siblings.some((item) => Number(item.id) === subchapterId)) throw new Error('Subbab tidak cocok dengan urutan bab dari server.');
      if (isAuthenticated()) {
        try { progress = await getMyProgress(); } catch (error) { progress = null; progressError = error?.message || 'Progres belum dapat dibaca.'; }
        if (!active) return;
        try {
          const adventure = await getAdventureProgress();
          adventureMissions = (adventure.missions || []).filter((mission) => Number(mission.subchapterId) === subchapterId);
          adventureState = 'ready';
        } catch { adventureState = 'error'; }
      } else {
        adventureState = 'auth';
      }
      try {
        const quizzes = await getAllQuizzes();
        if (!active) return;
        quiz = quizzes.find((item) => Number(item.chapterId) === Number(lesson.chapterId)) || null;
      } catch { quiz = null; }
      if (!active) return;
      const existing = progress?.materials?.flatMap((item) => item.subchapters || []).find((item) => Number(item.subchapterId) === subchapterId);
      try {
        challenge = await getChallengeBySubchapterId(subchapterId);
        if (!active) return;
        if (challenge) {
          questions = await getChallengeQuestions(challenge.id);
          if (!active) return;
          if (isAuthenticated()) attempts = await getChallengeAttempts(challenge.id).catch(() => []);
          if (!active) return;
        }
        challengeState = 'ready';
      } catch (error) { challengeState = 'error'; challengeError = error?.message || 'Tantangan dari server gagal dimuat.'; }
      if (!existing?.isCompleted) progress = progress || null;
      loading = false; render();
    } catch (error) {
      if (!active) return;
      pageError = error?.message || 'Materi dari server gagal dimuat.'; loading = false; render();
    }
  };

  return {
    html: '<div data-sq-learning-world></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-learning-world]');
      if (!root) return;
      const onClick = async (event) => {
        if (event.target.closest('[data-book-open]')) { bookOpened = true; bookSpread = 0; bookTurnDirection = 'open'; render(); return; }
        if (event.target.closest('[data-book-close]')) { bookOpened = false; bookSpread = 0; bookTurnDirection = 'close'; render(); return; }
        if (event.target.closest('[data-book-prev]') && bookSpread > 0) { bookSpread -= 1; bookTurnDirection = 'backward'; render(); return; }
        if (event.target.closest('[data-book-next]')) {
          const spreads = lesson ? getBookStepCount(lesson) : 1;
          if (bookSpread < spreads - 1) { bookSpread += 1; bookTurnDirection = 'forward'; render(); }
          return;
        }
        const link = event.target.closest('[data-world-route]');
        if (link && navigate && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(link.getAttribute('href')); return; }
        const missionPreview = event.target.closest('[data-mission-preview]');
        if (missionPreview) { selectedMissionId = Number(missionPreview.dataset.missionPreview); render(); root.querySelector('.sq-lesson-mission-preview')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
        if (event.target.closest('[data-world-retry]')) { load(); return; }
        if (event.target.closest('[data-world-complete]')) {
          if (!isAuthenticated()) { notice = 'Masuk terlebih dahulu untuk menyimpan progres.'; render(); return; }
          busy = true; notice = ''; render();
          try { await markSubchapterCompleted(subchapterId); progress = await getMyProgress(); notice = 'Penyelesaian subbab tersimpan melalui backend.'; }
          catch (error) { notice = error?.message || 'Progres belum berhasil disimpan.'; }
          finally { busy = false; render(); }
        }
      };
      const onSubmit = async (event) => {
        if (event.target.matches('[data-world-activity-form]')) {
          event.preventDefault();
          activityValues = {};
          new FormData(event.target).forEach((value, key) => {
            if (Object.hasOwn(activityValues, key)) activityValues[key] = Array.isArray(activityValues[key]) ? [...activityValues[key], String(value)] : [activityValues[key], String(value)];
            else activityValues[key] = String(value);
          });
          const expected = world.activity.answer;
          const actual = activityValues.answer ?? activityValues.selected ?? null;
          let correct = false;
          if (Array.isArray(expected)) {
            const values = Array.isArray(actual) ? actual : actual === null ? [] : [actual];
            correct = values.slice().sort().join('|') === expected.slice().sort().join('|');
          } else if (expected && typeof expected === 'object') {
            correct = Object.entries(expected).every(([key, value]) => activityValues[key] === value);
          } else correct = actual === expected;
          activityFeedback = correct ? 'correct' : 'incorrect';
          render();
          root.querySelector('.sq-world-activity')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        if (!event.target.matches('[data-world-challenge-form]')) return;
        event.preventDefault();
        if (!isAuthenticated()) { notice = 'Masuk terlebih dahulu untuk mengirim evaluasi.'; render(); return; }
        if (activityFeedback !== 'correct') { notice = 'Selesaikan dulu aktivitas eksplorasi pada halaman ini.'; render(); return; }
        const answers = questions.map((question) => {
          const checked = Array.from(event.target.querySelectorAll(`[name="server-question-${Number(question.id)}"]:checked`)).map((input) => input.value);
          return { questionId: question.id, questionType: question.questionType, answer: inputKind(question) === 'checkbox' ? checked : (checked[0] || '') };
        });
        busy = true; notice = 'Jawaban sedang dinilai server…'; render();
        try {
          const result = await submitChallengeAttempt(challenge.id, answers);
          serverPassed = result.passed === true;
          notice = `Hasil server: nilai ${Number(result.score || 0)} · ${serverPassed ? 'lulus' : 'belum lulus'}${result.xpAwarded ? ` · ${Number(result.xpEarned || 0)} XP diberikan backend` : ''}.`;
          attempts = await getChallengeAttempts(challenge.id).catch(() => attempts);
        } catch (error) { notice = error?.message || 'Jawaban belum dapat dinilai.'; }
        finally { busy = false; render(); }
      };
      const onKeyDown = (event) => {
        if (!bookOpened || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
        const spreads = lesson ? getBookStepCount(lesson) : 1;
        if (event.key === 'ArrowLeft' && bookSpread > 0) { event.preventDefault(); bookSpread -= 1; bookTurnDirection = 'backward'; render(); }
        else if (event.key === 'ArrowRight' && bookSpread < spreads - 1) { event.preventDefault(); bookSpread += 1; bookTurnDirection = 'forward'; render(); }
      };
      const onChange = (event) => {
        if (!event.target.closest('[data-world-activity-form]')) return;
        activityValues = {};
        new FormData(event.target.closest('[data-world-activity-form]')).forEach((value, key) => {
          if (Object.hasOwn(activityValues, key)) activityValues[key] = Array.isArray(activityValues[key]) ? [...activityValues[key], String(value)] : [activityValues[key], String(value)];
          else activityValues[key] = String(value);
        });
        if (activityFeedback === 'correct') { activityFeedback = ''; render(); }
      };
      root.addEventListener('click', onClick);
      root.addEventListener('submit', onSubmit);
      root.addEventListener('change', onChange);
      root.addEventListener('keydown', onKeyDown);
      load();
      return () => { active = false; learningVideoCleanup?.(); learningVideoCleanup = null; learningVideoContainer = null; root?.removeEventListener('click', onClick); root?.removeEventListener('submit', onSubmit); root?.removeEventListener('change', onChange); root?.removeEventListener('keydown', onKeyDown); };
    }
  };
}
