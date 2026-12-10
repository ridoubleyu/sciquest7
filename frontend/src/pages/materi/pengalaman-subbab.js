import '../../styles/pengalaman-subbab.css';
import { getLearningWorld } from '../../data/learning-worlds.js';
import { renderCompanionArt } from '../../features/pembelajaran/companion-art.js';
import { getSubchapterById, getChapterWithSubchapters } from '../../services/materi-service.js';
import { getAllQuizzes } from '../../services/kuis-service.js';
import { getMyProgress, markSubchapterCompleted } from '../../services/progres-service.js';
import { getChallengeBySubchapterId, getChallengeQuestions, getChallengeAttempts, submitChallengeAttempt } from '../../services/tantangan-service.js';
import { isAuthenticated } from '../../services/auth-service.js';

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

export function renderPage({ navigate } = {}) {
  const params = new URLSearchParams(window.location.search);
  const subchapterId = Number(params.get('subchapterId'));
  const world = getLearningWorld(subchapterId);
  let root;
  let active = true;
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

  const render = () => {
    if (!root || !active) return;
    if (!world) {
      root.innerHTML = '<main class="sq-world-error"><h1>Dunia belajar tidak ditemukan</h1><p>ID subbab tidak terdaftar dalam materi yang tersedia.</p><a href="/materi" data-world-route>Kembali ke materi</a></main>';
      return;
    }
    if (loading) {
      root.innerHTML = `<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}"><div class="sq-world-loading" role="status" aria-busy="true"><span>${esc(world.companion)}</span><i></i><i></i><i></i><p>Menyiapkan ${esc(world.title)} dari materi SciQuest7…</p></div></main>`;
      return;
    }
    if (pageError) {
      root.innerHTML = `<main class="sq-world-error"><h1>Materi belum dapat dimuat</h1><p>${esc(pageError)}</p><button type="button" data-world-retry>Periksa lagi</button><a href="/materi" data-world-route>Kembali ke materi</a></main>`;
      return;
    }
    const currentIndex = siblings.findIndex((item) => Number(item.id) === subchapterId);
    const previous = currentIndex > 0 ? siblings[currentIndex - 1] : null;
    const next = currentIndex >= 0 ? siblings[currentIndex + 1] : null;
    const chapterHref = chapterPath(chapter);
    const quizHref = quiz?.id ? `/quiz?quizId=${encodeURIComponent(quiz.id)}` : '/quiz';
    const savedProgress = progress?.materials?.flatMap((item) => item.subchapters || []).find((item) => Number(item.subchapterId) === subchapterId)?.isCompleted === true;
    const intro = `<header class="sq-world-opening sq-world-opening--${world.activity.type}"><div class="sq-world-opening-copy"><nav class="sq-world-breadcrumb" aria-label="Navigasi halaman"><a href="/dashboard" data-world-route>Dashboard</a><span>/</span><a href="/materi" data-world-route>Materi</a><span>/</span><a href="${chapterHref}" data-world-route>${esc(chapter.title)}</a><span>/</span><span aria-current="page">Subbab ${subchapterId}</span></nav><span class="sq-world-eyebrow">UNIQUE LEARNING WORLD · ${esc(world.format)}</span><p class="sq-world-kicker">${esc(world.environment)}</p><h1>${esc(lesson.title)}</h1><p class="sq-world-story">${esc(world.story)}</p><p class="sq-world-objective"><strong>Tujuan eksplorasi</strong> ${esc(world.objective)}</p><div class="sq-world-guide-line"><span class="sq-world-companion" aria-hidden="true"><i>${esc(world.companionMark)}</i></span><span><strong>${esc(world.companion)}</strong><small>${esc(world.companionRole)} · karakter fiksi pendamping</small></span></div><a class="sq-world-button sq-world-start" href="#sq-world-content">Mulai eksplorasi <span aria-hidden="true">↓</span></a></div><aside class="sq-world-opening-art" aria-label="${escAttr(world.companion)} berada di ${escAttr(world.environment)}"><div class="sq-world-art-orbit"></div><div class="sq-world-art-orbit sq-world-art-orbit--two"></div><div class="sq-world-art-specimen">${renderCompanionArt(subchapterId)}</div><span class="sq-world-art-caption">${esc(world.atmosphere)}</span><span class="sq-world-index">${String(subchapterId).padStart(2, '0')} / 09</span></aside><span class="sq-world-paper-label">SCIQUEST7 · FIELD NOTES</span></header>`;
    const learningContent = `<section class="sq-world-content" id="sq-world-content" aria-labelledby="sq-world-content-title"><div class="sq-world-content-heading"><span class="sq-world-eyebrow">CATATAN ILMIAH · SUMBER SERVER</span><h2 id="sq-world-content-title">${esc(lesson.title)}</h2><p>Isi berikut dimuat dari data subbab yang dipublikasikan.</p></div><article class="sq-world-server-content">${esc(lesson.content || 'Isi subbab belum tersedia.')}</article></section>`;
    const navigation = `<nav class="sq-world-subnav" aria-label="Navigasi antar subbab"><a href="${chapterHref}" data-world-route>← Kembali ke bab</a>${previous ? `<a href="/materi/pengalaman?subchapterId=${previous.id}" data-world-route>← ${esc(previous.title)}</a>` : '<span>Awal bab</span>'}${next ? `<a class="is-next" href="/materi/pengalaman?subchapterId=${next.id}" data-world-route>Subbab berikutnya: ${esc(next.title)} →</a>` : `<a class="is-next" href="${quizHref}" data-world-route>${quiz?.id ? 'Buka evaluasi bab' : 'Katalog kuis'} →</a>`}<a href="/dashboard/siswa" data-world-route>Dashboard</a></nav>`;
    root.innerHTML = `<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}"><div class="sq-world-shell">${intro}<div class="sq-world-main-grid">${learningContent}<aside class="sq-world-side-note"><span class="sq-world-eyebrow">TEMAN EKSPEDISI</span><h2>${esc(world.companion)}</h2><p>${esc(world.companionRole)}.</p><p><strong>Suasana:</strong> ${esc(world.atmosphere)}</p><p><strong>Format:</strong> ${esc(world.format)}</p><p><strong>Komposisi:</strong> ${esc(world.layout)}</p><p><strong>Kepribadian:</strong> ${esc(world.personality)}</p></aside></div>${progressError ? `<p class="sq-world-notice" role="alert">Status progres akun belum dapat dimuat. ${esc(progressError)} <button type="button" data-world-retry>Coba lagi</button></p>` : ''}${renderActivity(world, activityValues, activityFeedback)}${notice ? `<p class="sq-world-notice" role="status">${esc(notice)}</p>` : ''}${serverPassed && !savedProgress ? `<section class="sq-world-completion"><span>✦</span><h2>Discovery unlocked</h2><p>Tantangan dinilai lulus oleh server. Simpan penyelesaian subbab ini ke progres akunmu.</p><button type="button" class="sq-world-button" data-world-complete ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan…' : 'Catat subbab selesai'}</button></section>` : ''}${renderChallenge(challenge, questions, attempts, challengeState, challengeError, savedProgress)}<section class="sq-world-reflection-panel"><span class="sq-world-eyebrow">JURNAL REFLEKSI · TIDAK DISIMPAN</span><label for="sq-world-reflection">Apa satu hal yang baru kamu temukan di dunia ini?</label><textarea id="sq-world-reflection" rows="3" placeholder="Catatan ini hanya untuk refleksimu di halaman ini."></textarea></section>${navigation}</div></main>`;
  };

  const load = async () => {
    loading = true; pageError = ''; progressError = ''; render();
    try {
      if (!world || !Number.isInteger(subchapterId) || subchapterId < 1) throw new Error('ID subbab tidak valid.');
      lesson = await getSubchapterById(subchapterId);
      if (!active) return;
      chapter = await getChapterWithSubchapters(lesson.chapterId);
      if (!active) return;
      siblings = chapter.subchapters || [];
      if (!siblings.some((item) => Number(item.id) === subchapterId)) throw new Error('Subbab tidak cocok dengan urutan bab dari server.');
      if (isAuthenticated()) {
        try { progress = await getMyProgress(); } catch (error) { progress = null; progressError = error?.message || 'Progres belum dapat dibaca.'; }
        if (!active) return;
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
        const link = event.target.closest('[data-world-route]');
        if (link && navigate && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); navigate(link.getAttribute('href')); return; }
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
      load();
      return () => { active = false; root?.removeEventListener('click', onClick); root?.removeEventListener('submit', onSubmit); root?.removeEventListener('change', onChange); };
    }
  };
}
