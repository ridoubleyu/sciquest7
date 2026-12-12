import { isAuthenticated } from '../../services/auth-service.js';
import {
  getAllChapters,
  getChapterWithSubchapters,
  resolveMaterialMediaUrl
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
  .sq-api-learning--journey{max-width:none;margin:0 auto;padding:clamp(1.1rem,3vw,2.3rem);border:0;border-radius:0;background:linear-gradient(145deg,#fffdf8 0%,#f4f0fb 58%,#eef7f8 100%);box-shadow:none;color:#39354d}
  .sq-api-journey-heading{max-width:1120px;margin:0 auto 1.4rem}
  .sq-api-journey-kicker{margin:0 0 .45rem;color:#70649f;font:700 .68rem/1.4 var(--sq-font-mono,monospace);letter-spacing:.14em;text-transform:uppercase}
  .sq-api-journey-heading h2{margin:0;color:#39354d;font:600 clamp(2rem,4vw,3rem)/1.08 var(--sq-font-display,serif)}
  .sq-api-journey-heading p{max-width:650px;margin:.6rem 0 0;color:#6f6c7f;line-height:1.7}
  .sq-api-journey-count{display:inline-flex;margin-top:.85rem;padding:.4rem .7rem;border:1px solid #e3dcef;border-radius:999px;background:rgba(255,255,255,.75);color:#62578f;font-size:.78rem;font-weight:700}
  .sq-api-experience-list{max-width:1120px;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem;margin:1.25rem auto 2rem}
  .sq-api-experience-link{position:relative;overflow:hidden;min-width:0;min-height:270px;grid-template-rows:120px auto 1fr auto;gap:.55rem;padding:0;border:1px solid #e9e4f1;border-radius:20px;background:#fffdfb;color:#39354d;box-shadow:0 12px 28px rgba(72,63,112,.07);transition:transform .22s,box-shadow .22s,border-color .22s}
  .sq-api-experience-link:hover,.sq-api-experience-link:focus-visible{transform:translateY(-5px);border-color:#c8bee3;box-shadow:0 20px 36px rgba(72,63,112,.14)}
  .sq-api-experience-art{position:relative;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#e9e3f7,#e5f2f5)}
  .sq-api-experience-link:nth-child(3n+2) .sq-api-experience-art{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#e0eee2,#e8f2f2)}
  .sq-api-experience-link:nth-child(3n) .sq-api-experience-art{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.7),transparent 52%),linear-gradient(135deg,#f6edcf,#e9e8f4)}
  .sq-api-experience-art::before,.sq-api-experience-art::after{position:absolute;content:"";width:140px;height:54px;border:1px solid rgba(98,87,143,.2);border-radius:50%;transform:rotate(-28deg)}
  .sq-api-experience-art::after{width:110px;height:43px;transform:rotate(42deg);border-color:rgba(74,159,165,.25)}
  .sq-api-experience-art>span:not(.sq-api-experience-number){position:relative;z-index:1;width:17px;height:17px;border:2px solid rgba(98,87,143,.55);border-radius:50%;background:#fff;box-shadow:0 0 0 8px rgba(255,255,255,.35)}
  .sq-api-experience-art>span:not(.sq-api-experience-number):nth-child(2){width:10px;height:10px;transform:translate(-39px,-14px);background:#84c9cf}
  .sq-api-experience-art>span:not(.sq-api-experience-number):nth-child(3){width:13px;height:13px;transform:translate(42px,13px);background:#aa9bdd}
  .sq-api-experience-image{width:100%;height:100%;object-fit:cover}
  .sq-api-experience-number{position:absolute;z-index:2;top:.75rem;left:.85rem;color:#62578f;font:700 .7rem var(--sq-font-mono,monospace);letter-spacing:.1em}
  .sq-api-experience-copy{display:grid;gap:.35rem;padding:0 1rem}
  .sq-api-experience-copy strong{color:#39354d;font-size:1.05rem;line-height:1.3}
  .sq-api-experience-copy small{color:#77748a;line-height:1.55}
  .sq-api-experience-footer{display:flex;align-items:center;justify-content:space-between;gap:.6rem;padding:.75rem 1rem 1rem;color:#62578f;font-size:.77rem;font-weight:700}
  .sq-api-experience-status{padding:.3rem .55rem;border-radius:999px;background:#f0ecfa;color:#62578f}
  .sq-api-journey-details{max-width:1120px;margin:0 auto}
  .sq-api-journey-details summary{width:max-content;max-width:100%;padding:.5rem 0;color:#62578f;font-weight:700;cursor:pointer}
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

export function renderStructuredContent(blocks, legacyContent) {
  const esc = escapeHTML;
  if (!Array.isArray(blocks) || !blocks.length) return esc(legacyContent || 'Isi subbab belum tersedia di server.');
  const safeUrl = (value) => /^(https:\/\/|\/media\/materials\/|\/assets\/)/i.test(String(value || '')) ? esc(value) : '';
  const inline = (text) => esc(text || '')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
  const textMarkup = (value) => String(value || '').split(/\n\s*\n/).map((paragraph) => { const lines=paragraph.split('\n'); if(lines.every(line=>/^\s*[-*]\s+/.test(line)))return `<ul>${lines.map(line=>`<li>${inline(line.replace(/^\s*[-*]\s+/,''))}</li>`).join('')}</ul>`; if(lines.every(line=>/^\s*\d+[.)]\s+/.test(line)))return `<ol>${lines.map(line=>`<li>${inline(line.replace(/^\s*\d+[.)]\s+/,''))}</li>`).join('')}</ol>`; return `<p>${inline(paragraph).replace(/\n/g,'<br>')}</p>`; }).join('');
  return blocks.map(({ type, content = {} }) => {
    const title = esc(content.title || '');
    const body = textMarkup(content.body || content.text || content.description || '');
    if (type === 'opening') return `<header class="sq-content-opening">${title ? `<h3>${title}</h3>` : ''}${body}${content.objective ? `<p><strong>Tujuan pembelajaran:</strong> ${esc(content.objective)}</p>` : ''}</header>`;
    if (type === 'heading') return `<h3>${esc(content.text || content.title || '')}</h3>`;
    if (type === 'text') return `<div class="sq-content-text">${body}</div>`;
    if (type === 'image') { const src=safeUrl(content.src); return src ? `<figure class="sq-content-figure"><img src="${src}" alt="${esc(content.alt||'')}" loading="lazy"><figcaption>${esc(content.caption||'')}</figcaption></figure>` : ''; }
    if (type === 'example') return `<aside class="sq-content-example"><strong>${title || 'Contoh di sekitar kita'}</strong>${body}${content.src && safeUrl(content.src) ? `<img src="${safeUrl(content.src)}" alt="${esc(content.alt||'')}" loading="lazy">` : ''}</aside>`;
    if (type === 'video') { const src=safeUrl(content.src); return src ? `<figure class="sq-content-video"><video controls preload="metadata"${content.poster && safeUrl(content.poster) ? ` poster="${safeUrl(content.poster)}"` : ''}>${content.subtitleUrl && safeUrl(content.subtitleUrl) ? `<track kind="captions" src="${safeUrl(content.subtitleUrl)}" srclang="id" label="Bahasa Indonesia">` : ''}<source src="${src}" type="video/mp4">Browser tidak mendukung pemutar video.</video><figcaption>${esc(content.caption||content.title||'Video pembelajaran')}</figcaption></figure>` : ''; }
    if (type === 'simulation') return `<aside class="sq-content-simulation"><strong>${title || 'Referensi simulasi'}</strong>${body}${content.url && safeUrl(content.url) ? `<a href="${safeUrl(content.url)}" target="_blank" rel="noopener noreferrer">Buka referensi</a>` : ''}</aside>`;
    if (type === 'note') return `<aside class="sq-content-note"><strong>${title || 'Catatan penting'}</strong>${body}</aside>`;
    if (type === 'summary') return `<section class="sq-content-summary"><h3>${title || 'Rangkuman'}</h3>${body}</section>`;
    return '';
  }).join('');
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
            const chapterCover = chapter.coverUrl ? resolveMaterialMediaUrl(chapter.coverUrl) : '';
            return `<article class="sq-api-learning-catalog-item">
              <h3>${escapeHTML(chapter.title || 'Bab tanpa judul')}</h3>
              ${chapterCover ? `<img class="sq-api-material-cover" src="${escapeHTML(chapterCover)}" alt="${escapeHTML(chapter.coverAlt || '')}" loading="lazy">` : ''}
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

export function mountChapterLearning({ container, chapterTitle, navigate, closingCTA }) {
  if (!container) return () => {};
  let disposed = false;
  let chapter = null;
  let subchapters = [];
  let progressById = new Map();
  let progressAvailable = !isAuthenticated();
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
      const continueAction = closingCTA?.querySelector('[data-api-continue-learning]');
      if (continueAction) {
        continueAction.href = isAuthenticated() ? '/materi' : '/login';
        continueAction.textContent = isAuthenticated() ? 'Jelajahi materi lain' : 'Masuk untuk Mulai Belajar';
      }
      putMessage(container, 'Memuat materi dan progres dari server...');
      return;
    }
    if (!subchapters.length) {
      const continueAction = closingCTA?.querySelector('[data-api-continue-learning]');
      if (continueAction) {
        continueAction.href = isAuthenticated() ? '/materi' : '/login';
        continueAction.textContent = isAuthenticated() ? 'Jelajahi materi lain' : 'Masuk untuk Mulai Belajar';
      }
      container.innerHTML = `<section class="sq-api-learning"><h2>Materi dari server</h2><p class="sq-api-learning-status">Bab belum memiliki subbab di server. Aktivitas interaktif pada halaman ini tetap tersedia.</p></section>`;
      return;
    }
    const selected = subchapters.find((item) => item.id === selectedSubchapterId) || subchapters[0];
    const completed = progressById.get(selected.id) === true;
    const challengePassed = attemptHistory.some((attempt) => attempt.passed === true);
    const loggedIn = isAuthenticated();
    const nextIncomplete = subchapters.find((item) => progressById.get(item.id) !== true);
    const continueSubchapter = nextIncomplete || subchapters[0];
    const continuePath = !loggedIn
      ? `/login?returnTo=${encodeURIComponent(`/materi/pengalaman?subchapterId=${continueSubchapter.id}`)}`
      : !progressAvailable
        ? '/progres'
        : nextIncomplete
          ? `/materi/pengalaman?subchapterId=${nextIncomplete.id}`
          : '/progres';
    const continueAction = closingCTA?.querySelector('[data-api-continue-learning]');
    if (continueAction) {
      continueAction.href = continuePath;
      continueAction.textContent = !loggedIn ? 'Masuk dan Mulai Belajar' : progressAvailable && nextIncomplete ? 'Lanjutkan Belajar' : 'Lihat Progres';
    }
    container.innerHTML = `
      <section class="sq-api-learning sq-api-learning--journey" aria-labelledby="sq-api-learning-title">
        <header class="sq-api-journey-heading">
          <p class="sq-api-journey-kicker">SCIQUEST7 &middot; JURNAL EKSPLORASI</p>
          <h2 id="sq-api-learning-title">Jelajahi Materi</h2>
          <p>Temukan berbagai konsep tentang ${escapeHTML(chapter.title || 'materi IPA')} melalui rangkaian pembelajaran yang interaktif.</p>
          <span class="sq-api-journey-count">${subchapters.length} submateri tersedia</span>
        </header>
        ${statusMarkup()}
        <nav class="sq-api-experience-list" id="sq-api-experience-list" aria-label="Learning journey submateri">${subchapters.map((item, index) => {
          const id = Number(item.id);
          const path = `/materi/pengalaman?subchapterId=${encodeURIComponent(id)}`;
          const isCompleted = progressById.get(id) === true;
          const status = !loggedIn ? 'Masuk untuk simpan progres' : !progressAvailable ? 'Status belum tersedia' : isCompleted ? 'Selesai' : 'Belum selesai';
          const number = String(Number(item.subchapterOrder) || index + 1).padStart(2, '0');
          const cover = item.coverUrl ? resolveMaterialMediaUrl(item.coverUrl) : '';
          const duration = Number(item.durationMinutes ?? item.duration);
          return `<a class="sq-api-experience-link" href="${path}" data-api-experience-link aria-label="Buka materi ${escapeHTML(item.title || `Submateri ${number}`)}"><span class="sq-api-experience-art" aria-hidden="true"><span class="sq-api-experience-number">${number}</span>${cover ? `<img class="sq-api-experience-image" src="${escapeHTML(cover)}" alt="" loading="lazy">` : '<span></span><span></span><span></span>'}</span><span class="sq-api-experience-copy"><strong>${escapeHTML(item.title || `Submateri ${number}`)}</strong><small>${escapeHTML(item.summary || 'Buka catatan belajar untuk melihat materi.')}</small></span><span class="sq-api-experience-footer"><span class="sq-api-experience-status">${escapeHTML(status)}</span><span>${Number.isFinite(duration) && duration > 0 ? `${duration} menit &middot; ` : ''}Mulai belajar &rarr;</span></span></a>`;
        }).join('')}</nav>
        <details class="sq-api-journey-details">
          <summary>Materi, tantangan, dan aktivitas bab</summary>
          <p class="sq-api-learning-muted">Pilih subbab untuk melihat catatan dari server, status belajar, serta tantangan yang tersedia.</p>
          <div class="sq-api-learning-grid">
            <div><label for="sq-api-subchapter"><strong>Pilih subbab</strong></label>
              <select id="sq-api-subchapter" data-api-subchapter>
                ${subchapters.map((item, index) => `<option value="${item.id}" ${item.id === selected.id ? 'selected' : ''}>${index + 1}. ${escapeHTML(item.title || `Subbab ${index + 1}`)}${progressById.get(item.id) ? ' &middot; Selesai' : ''}</option>`).join('')}
              </select>
              <p class="sq-api-learning-muted small">Status: ${completed ? 'Selesai' : 'Belum selesai'}</p>
              ${loggedIn
                ? completed
                  ? '<button class="sq-api-learning-action" type="button" disabled>Subbab sudah selesai</button>'
                  : challengePassed
                    ? `<button class="sq-api-learning-action" type="button" data-api-complete ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan...' : 'Catat subbab selesai'}</button>`
                    : '<p class="sq-api-learning-muted small">Selesaikan tantangan server dan capai nilai lulus sebelum mencatat subbab selesai.</p>'
                : '<p class="sq-api-learning-muted">Masuk untuk menyimpan progres dan mengirim jawaban.</p>'}
            </div>
            <div><h3>${escapeHTML(selected.title || 'Subbab')}</h3>
              <div class="sq-api-learning-content">${selected.summary ? `<p class="sq-api-learning-summary"><strong>Ringkasan:</strong> ${escapeHTML(selected.summary)}</p>` : ''}${selected.intro ? `<p class="sq-api-learning-intro">${escapeHTML(selected.intro)}</p>` : ''}${selected.coverUrl ? `<img class="sq-api-material-cover" src="${escapeHTML(resolveMaterialMediaUrl(selected.coverUrl))}" alt="${escapeHTML(selected.coverAlt || '')}" loading="lazy">` : ''}${renderStructuredContent(selected.contentBlocks, selected.content)}</div>
            </div>
          </div>
          <div data-api-challenge-area>
            ${challenge ? renderChallengeMarkup(challenge, questions, loggedIn, busy, attemptHistory) : '<p class="sq-api-learning-status" role="status">Memeriksa tantangan subbab...</p>'}
          </div>
        </details>
      </section>`;
  };

  const loadProgress = async () => {
    if (!isAuthenticated()) { progressById = new Map(); progressAvailable = true; return; }
    const progress = await getMyProgress();
    const chapterProgress = progress.materials.find((item) => item.chapterId === chapter.id);
    progressById = new Map((chapterProgress?.subchapters || []).map((item) => [item.subchapterId, item.isCompleted]));
    progressAvailable = true;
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
        progressAvailable = true;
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

  const onClosingCTAClick = (event) => {
    const link = event.target.closest('[data-api-continue-learning]');
    if (!link || typeof navigate !== 'function' || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.getAttribute('href'));
  };

  container.addEventListener('change', onChange);
  container.addEventListener('click', onClick);
  container.addEventListener('submit', onClick);
  closingCTA?.addEventListener('click', onClosingCTAClick);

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
        catch (error) { progressAvailable = false; statusText = error?.message || 'Progres belum dapat dimuat.'; statusKind = 'error'; }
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
    closingCTA?.removeEventListener('click', onClosingCTAClick);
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
  return `<section id="sq-chapter-learning" class="sq-api-learning sq-api-learning--journey"><style>${styles}</style><div data-sq-chapter-api-learning><p class="sq-api-learning-status" role="status">Memuat materi dari server…</p></div></section>`;
}
