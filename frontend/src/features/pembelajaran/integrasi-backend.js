import { isAuthenticated } from '../../services/auth-service.js';
import {
  getAllChapters,
  getChapterWithSubchapters
} from '../../services/materi-service.js';
import {
  getChallengeBySubchapterId,
  getChallengeQuestions,
  getChallengeAttempts,
  submitChallengeAttempt
} from '../../services/tantangan-service.js';
import {
  getMyProgress,
  markSubchapterCompleted
} from '../../services/progres-service.js';

const styles = `
  .sq-api-learning{max-width:1080px;margin:2rem auto;padding:1.25rem;border:1px solid rgba(112,101,165,.18);border-radius:22px;background:rgba(255,255,255,.82);color:inherit}
  .sq-api-learning h2,.sq-api-learning h3{margin-top:0}
  .sq-api-learning-muted{color:var(--sq-text-muted,#667085)}
  .sq-api-learning-status{padding:.85rem 1rem;border-radius:12px;background:rgba(145,130,207,.1)}
  .sq-api-learning-grid{display:grid;grid-template-columns:minmax(180px,260px) minmax(0,1fr);gap:1rem}
  .sq-api-learning select,.sq-api-learning button{font:inherit}
  .sq-api-learning select{width:100%;padding:.7rem;border:1px solid #d9d5e5;border-radius:10px;background:white}
  .sq-api-learning-content{padding:1rem;border-radius:14px;background:#f7f6fa;white-space:pre-wrap;line-height:1.7}
  .sq-api-learning-question{padding:1rem;margin:.75rem 0;border:1px solid #e5e1ed;border-radius:14px}
  .sq-api-learning-option{display:flex;gap:.55rem;align-items:flex-start;margin:.55rem 0}
  .sq-api-learning-action{display:inline-flex;align-items:center;padding:.7rem 1rem;border:0;border-radius:999px;background:#7666b7;color:white;font-weight:700;cursor:pointer}
  .sq-api-learning-action:disabled{opacity:.65;cursor:wait}
  .sq-api-learning-link{color:#6555a4;font-weight:700}
  .sq-api-learning-catalog{margin-top:1.5rem}
  .sq-api-learning-catalog-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.8rem}
  .sq-api-learning-catalog-item{padding:1rem;border:1px solid #e5e1ed;border-radius:14px;background:white}
  .sq-api-learning-catalog-item h3{margin-bottom:.35rem}
  .sq-api-learning-subchapter-list{display:grid;gap:.45rem;margin:.9rem 0 0;padding:0;list-style:none}
  .sq-api-learning-subchapter-link{display:flex;justify-content:space-between;gap:.7rem;padding:.7rem .75rem;border-radius:10px;background:#f7f6fa;color:#344b3c;text-decoration:none}
  .sq-api-learning-subchapter-link:hover,.sq-api-learning-subchapter-link:focus-visible{background:#edf1e8;outline:2px solid #78966b;outline-offset:2px}
  .sq-api-learning-subchapter-link small{flex:none;color:#667085}
  .sq-api-experience-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:.65rem;margin:1rem 0}
  .sq-api-experience-link{display:grid;gap:.3rem;padding:.85rem;border:1px solid rgba(72,98,77,.2);border-radius:12px;background:#fbfaf4;color:#344b3c;text-decoration:none;transition:transform .18s,box-shadow .18s}
  .sq-api-experience-link:hover,.sq-api-experience-link:focus-visible{transform:translateY(-2px);box-shadow:0 8px 18px rgba(38,57,43,.1)}
  .sq-api-experience-link small{color:#748176}
  @media(max-width:640px){.sq-api-learning-grid{grid-template-columns:1fr}}
`;

const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function normalizeTitle(value) {
  return String(value ?? '').trim().toLocaleLowerCase('id').replace(/\s+/g, ' ');
}

function isMultiSelect(question) {
  return ['multi_select', 'multiple', 'multiple_select'].includes(
    String(question.questionType ?? '').toLowerCase()
  );
}

function optionEntries(options) {
  if (Array.isArray(options)) {
    return options.map((option, index) => {
      if (option && typeof option === 'object') {
        const value = option.value ?? option.id ?? option.key ?? option.label ?? index;
        const label = option.label ?? option.text ?? option.value ?? option.key ?? value;
        return { value: String(value), label: String(label) };
      }
      return { value: String(option), label: String(option) };
    });
  }
  if (options && typeof options === 'object') {
    return Object.entries(options).map(([value, label]) => ({
      value: String(value),
      label: String(label)
    }));
  }
  return [];
}

function putMessage(container, message, kind = 'status', action = '') {
  container.innerHTML = `<p class="sq-api-learning-status" role="${kind === 'error' ? 'alert' : 'status'}">${escapeHTML(message)}${action}</p>`;
}

export function mountMaterialsCatalog(container, _localMaterials = [], navigate) {
  if (!container) return () => {};
  let disposed = false;
  const load = async () => {
    putMessage(container, 'Memuat daftar bab dari server…');
    try {
      const chapters = await getAllChapters();
      if (disposed) return;
      if (!chapters.length) {
        putMessage(container, 'Belum ada bab materi yang tersedia di server.');
        return;
      }
      const expandedChapters = await Promise.all(
        chapters.map((chapter) => getChapterWithSubchapters(chapter.id))
      );
      if (disposed) return;
      let completedIds = new Set();
      let progressNotice = '';
      if (isAuthenticated()) {
        try {
          const progress = await getMyProgress();
          completedIds = new Set(
            (progress.materials || [])
              .flatMap((material) => material.subchapters || [])
              .filter((item) => item.isCompleted)
              .map((item) => Number(item.subchapterId))
          );
        } catch (error) {
          progressNotice = `<p class="sq-api-learning-status" role="alert">${escapeHTML(error?.message || 'Status progres belum dapat dimuat.')}</p>`;
        }
      }
      container.innerHTML = `
        ${progressNotice}
        <div class="sq-api-learning-catalog-list">
          ${expandedChapters.map((chapter) => {
            const subchapters = chapter.subchapters || [];
            return `<article class="sq-api-learning-catalog-item">
              <h3>${escapeHTML(chapter.title || 'Bab tanpa judul')}</h3>
              ${chapter.description ? `<p class="sq-api-learning-muted">${escapeHTML(chapter.description)}</p>` : ''}
              <p class="small sq-api-learning-muted">Bab ${Number(chapter.chapterOrder || chapter.chapter_order || 0)} · ${subchapters.length} subbab</p>
              ${subchapters.length ? `<ol class="sq-api-learning-subchapter-list">${subchapters.map((item, index) => {
                const id = Number(item.id);
                const path = `/materi/pengalaman?subchapterId=${encodeURIComponent(id)}`;
                const completeLabel = completedIds.has(id) ? 'Selesai' : 'Belum selesai';
                return `<li><a class="sq-api-learning-subchapter-link" href="${path}" data-api-catalog-link="${path}"><span>${index + 1}. ${escapeHTML(item.title || `Subbab ${index + 1}`)}</span><small>${isAuthenticated() ? completeLabel : 'Buka eksplorasi'} · ↗</small></a></li>`;
              }).join('')}</ol>` : '<p class="sq-api-learning-muted">Bab ini belum memiliki subbab.</p>'}
            </article>`;
          }).join('')}
        </div>`;
    } catch (error) {
      if (disposed) return;
      putMessage(container, error?.message || 'Daftar bab gagal dimuat.', 'error', ' <button class="sq-api-learning-action" type="button" data-api-catalog-retry>Coba lagi</button>');
    }
  };
  const onClick = (event) => {
    if (event.target.closest('[data-api-catalog-retry]')) load();
    const link = event.target.closest('[data-api-catalog-link]');
    if (link && typeof navigate === 'function') {
      event.preventDefault();
      navigate(link.getAttribute('data-api-catalog-link'));
    }
  };
  container.addEventListener('click', onClick);
  load();
  return () => { disposed = true; container.removeEventListener('click', onClick); };
}

export function mountChapterLearning({ container, chapterTitle, navigate }) {
  if (!container) return () => {};
  let disposed = false;
  let chapter = null;
  let subchapters = [];
  let progressById = new Map();
  let selectedSubchapterId = null;
  let questions = [];
  let challenge = null;
  let busy = false;
  let statusText = '';
  let statusKind = 'status';
  let attemptHistory = [];

  const statusMarkup = () => statusText
    ? `<p class="sq-api-learning-status" role="${statusKind === 'error' ? 'alert' : 'status'}">${escapeHTML(statusText)}</p>`
    : '';

  const render = () => {
    if (disposed) return;
    if (!chapter) {
      putMessage(container, 'Memuat materi dan progres dari server…');
      return;
    }
    if (!subchapters.length) {
      container.innerHTML = `<section class="sq-api-learning"><h2>Materi dari server</h2><p class="sq-api-learning-status">Bab “${escapeHTML(chapter.title)}” belum memiliki subbab di server. Aktivitas interaktif pada halaman ini tetap tersedia.</p></section>`;
      return;
    }
    const selected = subchapters.find((item) => item.id === selectedSubchapterId) || subchapters[0];
    const completed = progressById.get(selected.id) === true;
    const challengePassed = attemptHistory.some((attempt) => attempt.passed === true);
    const loggedIn = isAuthenticated();
    container.innerHTML = `
      <section class="sq-api-learning" aria-labelledby="sq-api-learning-title">
        <h2 id="sq-api-learning-title">Materi, tantangan, dan progres</h2>
        <p class="sq-api-learning-muted">Isi bab ini dimuat dari server. Aktivitas interaktif lokal di atas tetap dapat digunakan.</p>
        ${statusMarkup()}
        <nav class="sq-api-experience-list" aria-label="Pilih pengalaman subbab">${subchapters.map((item, index) => `<a class="sq-api-experience-link" href="/materi/pengalaman?subchapterId=${encodeURIComponent(item.id)}" data-api-experience-link><strong>${index + 1}. ${escapeHTML(item.title || `Subbab ${index + 1}`)}</strong><small>Buka dunia belajar khusus subbab →</small></a>`).join('')}</nav>
        <div class="sq-api-learning-grid">
          <div><label for="sq-api-subchapter"><strong>Pilih subbab</strong></label>
            <select id="sq-api-subchapter" data-api-subchapter>
              ${subchapters.map((item, index) => `<option value="${item.id}" ${item.id === selected.id ? 'selected' : ''}>${index + 1}. ${escapeHTML(item.title || `Subbab ${index + 1}`)}${progressById.get(item.id) ? ' · Selesai' : ''}</option>`).join('')}
            </select>
            <p class="sq-api-learning-muted small">Status: ${completed ? 'Selesai' : 'Belum selesai'}</p>
            ${loggedIn
              ? completed
                ? '<button class="sq-api-learning-action" type="button" disabled>Subbab sudah selesai</button>'
                : challengePassed
                  ? `<button class="sq-api-learning-action" type="button" data-api-complete ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan...' : 'Catat subbab selesai'}</button>`
                  : '<p class="sq-api-learning-muted small">Selesaikan tantangan server dan capai nilai lulus sebelum mencatat subbab selesai.</p>'
              : '<p class="sq-api-learning-muted">Masuk untuk menyimpan progres dan mengirim jawaban.</p>'}          </div>
          <div><h3>${escapeHTML(selected.title || 'Subbab')}</h3>
            <div class="sq-api-learning-content">${escapeHTML(selected.content || 'Isi subbab belum tersedia di server.')}</div>
          </div>
        </div>
        <div data-api-challenge-area>
          ${challenge ? renderChallengeMarkup(challenge, questions, loggedIn, busy, attemptHistory) : '<p class="sq-api-learning-status" role="status">Memeriksa tantangan subbab…</p>'}
        </div>
      </section>`;
  };

  const loadProgress = async () => {
    if (!isAuthenticated()) { progressById = new Map(); return; }
    const progress = await getMyProgress();
    const chapterProgress = progress.materials.find((item) => item.chapterId === chapter.id);
    progressById = new Map((chapterProgress?.subchapters || []).map((item) => [item.subchapterId, item.isCompleted]));
  };

  const loadChallenge = async (subchapterId) => {
    challenge = null;
    questions = [];
    attemptHistory = [];
    render();
    try {
      const found = await getChallengeBySubchapterId(subchapterId);
      if (disposed || selectedSubchapterId !== subchapterId) return;
      if (!found) {
        challenge = false;
        render();
        const area = container.querySelector('[data-api-challenge-area]');
        if (area) area.innerHTML = '<p class="sq-api-learning-status">Belum ada tantangan untuk subbab ini.</p>';
        return;
      }
      challenge = found;
      questions = await getChallengeQuestions(found.id);
      if (disposed || selectedSubchapterId !== subchapterId) return;
      if (isAuthenticated()) {
        try { attemptHistory = await getChallengeAttempts(found.id); }
        catch (error) { statusText = error?.message || 'Riwayat tantangan gagal dimuat.'; statusKind = 'error'; }
      }
      render();
    } catch (error) {
      if (disposed || selectedSubchapterId !== subchapterId) return;
      challenge = false;
      render();
      const area = container.querySelector('[data-api-challenge-area]');
      if (area) area.innerHTML = `<p class="sq-api-learning-status" role="alert">${escapeHTML(error?.message || 'Tantangan gagal dimuat.')}</p><button class="sq-api-learning-action" type="button" data-api-challenge-retry>Coba lagi</button>`;
    }
  };

  const onChange = (event) => {
    if (!event.target.matches('[data-api-subchapter]')) return;
    selectedSubchapterId = Number(event.target.value);
    statusText = '';
    render();
    loadChallenge(selectedSubchapterId);
  };

  const onClick = async (event) => {
    const experienceLink = event.target.closest('[data-api-experience-link]');
    if (experienceLink && typeof navigate === 'function' && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      navigate(experienceLink.getAttribute('href'));
      return;
    }
    if (event.target.closest('[data-api-material-retry]')) {
      chapter = null;
      statusText = '';
      init();
      return;
    }
    if (event.target.closest('[data-api-challenge-retry]')) {
      loadChallenge(selectedSubchapterId);
      return;
    }
    if (event.target.closest('[data-api-login]')) {
      if (typeof navigate === 'function') navigate('/login');
      return;
    }
    if (event.target.closest('[data-api-complete]')) {
      if (!isAuthenticated()) { statusText = 'Sesi login tidak tersedia. Silakan masuk kembali.'; statusKind = 'error'; render(); return; }
      if (!attemptHistory.some((attempt) => attempt.passed === true)) { statusText = 'Tantangan subbab harus lulus terlebih dahulu.'; statusKind = 'error'; render(); return; }
      busy = true; statusText = ''; render();
      try {
        const saved = await markSubchapterCompleted(selectedSubchapterId);
        progressById.set(selectedSubchapterId, saved.progress?.isCompleted === true);
        statusText = 'Progres subbab tersimpan di akunmu.'; statusKind = 'status';
      } catch (error) {
        statusText = error?.message || 'Progres gagal disimpan.'; statusKind = 'error';
      } finally { busy = false; render(); }
      return;
    }
    const form = event.target.closest('[data-api-challenge-form]');
    if (!form) return;
    event.preventDefault();
    if (!isAuthenticated()) {
      statusText = 'Masuk terlebih dahulu untuk mengirim jawaban.'; statusKind = 'error'; render(); return;
    }
    const answers = questions.map((question) => {
      const values = Array.from(form.querySelectorAll(`[name="question-${question.id}"]:checked`)).map((input) => input.value);
      return {
        questionId: question.id,
        questionType: question.questionType,
        answer: isMultiSelect(question) ? values : (values[0] ?? '')
      };
    });
    busy = true; statusText = 'Mengirim jawaban untuk dinilai…'; statusKind = 'status'; render();
    try {
      const result = await submitChallengeAttempt(challenge.id, answers);
      statusText = `Hasil dari server: nilai ${Number(result.score ?? 0)}; ${result.passed ? 'lulus' : 'belum lulus'}.${result.xpAwarded ? ` XP bertambah ${Number(result.xpEarned ?? 0)}.` : result.passed ? ' Reward untuk tantangan ini sebelumnya sudah diberikan.' : ''}`;
      statusKind = 'status';
      attemptHistory = await getChallengeAttempts(challenge.id).catch(() => attemptHistory);
    } catch (error) {
      statusText = error?.message || 'Jawaban gagal dikirim.'; statusKind = 'error';
    } finally { busy = false; render(); }
  };

  container.addEventListener('change', onChange);
  container.addEventListener('click', onClick);
  container.addEventListener('submit', onClick);

  const init = async () => {
    try {
      const chapters = await getAllChapters();
      chapter = chapters.find((item) => normalizeTitle(item.title) === normalizeTitle(chapterTitle)) || null;
      if (!chapter) {
        if (!disposed) putMessage(container, `Bab “${chapterTitle}” belum ditemukan di server. Konten interaktif lokal tetap tersedia.`);
        return;
      }
      const completeChapter = await getChapterWithSubchapters(chapter.id);
      if (disposed) return;
      chapter = completeChapter;
      subchapters = completeChapter.subchapters || [];
      selectedSubchapterId = subchapters[0]?.id ?? null;
      if (isAuthenticated()) {
        try { await loadProgress(); }
        catch (error) { statusText = error?.message || 'Progres belum dapat dimuat.'; statusKind = 'error'; }
      }
      render();
      if (selectedSubchapterId) await loadChallenge(selectedSubchapterId);
    } catch (error) {
      if (!disposed) putMessage(container, error?.message || 'Materi dari server gagal dimuat.', 'error', ' <button class="sq-api-learning-action" type="button" data-api-material-retry>Coba lagi</button>');
    }
  };
  init();
  return () => {
    disposed = true;
    container.removeEventListener('change', onChange);
    container.removeEventListener('click', onClick);
    container.removeEventListener('submit', onClick);
  };
}

function renderChallengeMarkup(challenge, questions, loggedIn, busy, attempts) {
  if (challenge === false) return '<p class="sq-api-learning-status">Belum ada tantangan untuk subbab ini.</p>';
  if (!challenge) return '<p class="sq-api-learning-status" role="status">Memuat tantangan…</p>';
  if (!questions.length) return `<h3>${escapeHTML(challenge.title || 'Tantangan')}</h3><p class="sq-api-learning-status">Belum ada soal tantangan.</p>`;
  const questionsMarkup = questions.map((question, index) => {
    const options = optionEntries(question.options);
    const inputType = isMultiSelect(question) ? 'checkbox' : 'radio';
    return `<fieldset class="sq-api-learning-question"><legend><strong>${index + 1}. ${escapeHTML(question.question)}</strong></legend>
      ${options.map((option) => `<label class="sq-api-learning-option"><input type="${inputType}" name="question-${question.id}" value="${escapeHTML(option.value)}"><span>${escapeHTML(option.label)}</span></label>`).join('')}
    </fieldset>`;
  }).join('');
  const historyMarkup = attempts.length
    ? `<p class="sq-api-learning-muted small">Percobaan tercatat: ${attempts.length} · Terakhir: nilai ${Number(attempts[0].score ?? 0)} (${attempts[0].passed ? 'lulus' : 'belum lulus'}).</p>`
    : (loggedIn ? '<p class="sq-api-learning-muted small">Belum ada percobaan yang tercatat.</p>' : '');
  return `<div class="sq-api-learning-catalog"><h3>${escapeHTML(challenge.title || 'Tantangan subbab')}</h3>${challenge.description ? `<p>${escapeHTML(challenge.description)}</p>` : ''}
    <p class="sq-api-learning-muted small">Nilai kelulusan: ${Number(challenge.passingScore ?? 70)} · Reward yang ditentukan server: ${Number(challenge.xpReward ?? 0)} XP</p>
    ${historyMarkup}
    <form data-api-challenge-form>${questionsMarkup}
      ${loggedIn ? `<button class="sq-api-learning-action" type="submit" ${busy ? 'disabled' : ''}>${busy ? 'Mengirim…' : 'Kirim jawaban'}</button>` : '<p class="sq-api-learning-muted">Silakan <button class="sq-api-learning-link" type="button" data-api-login>masuk</button> untuk mengerjakan dan menyimpan tantangan.</p>'}
    </form></div>`;
}

export function renderCatalogContainer() {
  return `<section class="sq-api-learning sq-api-learning-catalog" aria-labelledby="sq-api-catalog-title"><style>${styles}</style><h2 id="sq-api-catalog-title">Daftar bab di server</h2><div data-sq-material-api-catalog><p class="sq-api-learning-status" role="status">Memuat daftar materi…</p></div></section>`;
}

export function renderChapterContainer() {
  return `<section class="sq-api-learning"><style>${styles}</style><div data-sq-chapter-api-learning><p class="sq-api-learning-status" role="status">Memuat materi dari server…</p></div></section>`;
}
