import '../../styles/pengalaman-subbab.css';
import { getLearningWorld } from '../../data/learning-worlds.js';
import { renderCompanionArt } from '../../features/pembelajaran/companion-art.js';
import { getSubchapterById, getChapterWithSubchapters, resolveMaterialMediaUrl } from '../../services/materi-service.js';
import { renderStructuredContent } from '../../features/pembelajaran/integrasi-backend.js';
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
  let loading = true;
  let pageError = '';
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
    setPageHTML(`<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}">
      <div class="sq-world-shell">
        ${intro}
        <div class="sq-world-main-grid">
          ${learningContent}
          <aside class="sq-world-side-note">
            <span class="sq-world-eyebrow">CATATAN PENJELAJAH</span>
            <h2>${esc(world.companion)}</h2>
            <p>${esc(world.companionRole)}.</p>
            <p><strong>Suasana:</strong> ${esc(world.atmosphere)}</p>
            <p><strong>Format materi:</strong> ${esc(world.format)}</p>
            <p><strong>Komposisi:</strong> ${esc(world.layout)}</p>
            <p><strong>Lingkungan:</strong> ${esc(world.environment)}</p>
          </aside>
        </div>
        ${navigation}
      </div>
    </main>`);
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
    const intro = `<header class="sq-world-opening sq-world-opening--${world.visualType || 'field-note'}"><div class="sq-world-opening-copy"><nav class="sq-world-breadcrumb" aria-label="Navigasi halaman"><a href="/dashboard" data-world-route>Dashboard</a><span>/</span><a href="/materi" data-world-route>Materi</a><span>/</span><a href="${chapterHref}" data-world-route>${esc(chapter.title)}</a><span>/</span><span aria-current="page">Subbab ${subchapterId}</span></nav><span class="sq-world-eyebrow">UNIQUE LEARNING WORLD · ${esc(world.format)}</span><p class="sq-world-kicker">${esc(world.environment)}</p><h1>${esc(lesson.title)}</h1><p class="sq-world-story">${esc(world.story)}</p><p class="sq-world-objective"><strong>Tujuan eksplorasi</strong> ${esc(world.objective)}</p><div class="sq-world-guide-line"><span class="sq-world-companion" aria-hidden="true"><i>${esc(world.companionMark)}</i></span><span><strong>${esc(world.companion)}</strong><small>${esc(world.companionRole)} · karakter fiksi pendamping</small></span></div><a class="sq-world-button sq-world-start" href="#sq-world-content">Mulai eksplorasi <span aria-hidden="true">↔</span></a></div><aside class="sq-world-opening-art" aria-label="${escAttr(world.companion)} berada di ${escAttr(world.environment)}"><div class="sq-world-art-orbit"></div><div class="sq-world-art-orbit sq-world-art-orbit--two"></div><div class="sq-world-art-specimen">${renderCompanionArt(subchapterId)}</div><span class="sq-world-art-caption">${esc(world.atmosphere)}</span><span class="sq-world-index">${String(subchapterId).padStart(2, '0')} / 09</span></aside><span class="sq-world-paper-label">SCIQUEST7 · FIELD NOTES</span></header>`;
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
    const navigation = `<nav class="sq-world-subnav" aria-label="Navigasi antar submateri"><a href="${chapterHref}" data-world-route>← Kembali ke bab</a>${previous ? `<a href="/materi/pengalaman?subchapterId=${previous.id}" data-world-route>← ${esc(previous.title)}</a>` : '<span>Awal bab</span>'}${next ? `<a class="is-next" href="/materi/pengalaman?subchapterId=${next.id}" data-world-route>Submateri berikutnya: ${esc(next.title)} →</a>` : `<a class="is-next" href="/materi" data-world-route>Jelajahi bab lainnya →</a>`}</nav>`;
    setPageHTML(`<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}"><div class="sq-world-shell">${intro}<div class="sq-world-main-grid">${learningContent}<aside class="sq-world-side-note"><span class="sq-world-eyebrow">TEMAN EKSPEDISI</span><h2>${esc(world.companion)}</h2><p>${esc(world.companionRole)}.</p><p><strong>Suasana:</strong> ${esc(world.atmosphere)}</p><p><strong>Format:</strong> ${esc(world.format)}</p><p><strong>Komposisi:</strong> ${esc(world.layout)}</p><p><strong>Kepribadian:</strong> ${esc(world.personality)}</p></aside></div>${progressError ? `<p class="sq-world-notice" role="alert">Status progres akun belum dapat dimuat. ${esc(progressError)} <button type="button" data-world-retry>Coba lagi</button></p>` : ''}${renderActivity(world, activityValues, activityFeedback)}${notice ? `<p class="sq-world-notice" role="status">${esc(notice)}</p>` : ''}${serverPassed && !savedProgress ? `<section class="sq-world-completion"><span>✦</span><h2>Discovery unlocked</h2><p>Tantangan dinilai lulus oleh server. Simpan penyelesaian subbab ini ke progres akunmu.</p><button type="button" class="sq-world-button" data-world-complete ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan…' : 'Catat subbab selesai'}</button></section>` : ''}${renderChallenge(challenge, questions, attempts, challengeState, challengeError, savedProgress)}${renderAdventureMissions(adventureMissions, adventureState, selectedMissionId, subchapterId, lesson.chapterId)}<section class="sq-world-reflection-panel"><span class="sq-world-eyebrow">JURNAL REFLEKSI · TIDAK DISIMPAN</span><label for="sq-world-reflection">Apa satu hal yang baru kamu temukan di dunia ini?</label><textarea id="sq-world-reflection" rows="3" placeholder="Catatan ini hanya untuk refleksimu di halaman ini."></textarea></section>${navigation}</div></main>`);
  };

  const load = async () => {
    loading = true;
    pageError = '';
    render();
    try {
      if (!world || !Number.isInteger(subchapterId) || subchapterId < 1) {
        throw new Error('ID subbab tidak valid.');
      }
      lesson = await getSubchapterById(subchapterId);
      if (!active) return;
      const opening = lesson.contentBlocks?.find((block) => block.type === 'opening');
      if (opening && world) {
        world = {
          ...world,
          story: opening.content?.body || world.story,
          objective: opening.content?.objective || world.objective
        };
      }
      chapter = await getChapterWithSubchapters(lesson.chapterId);
      if (!active) return;
      siblings = chapter.subchapters || [];
      if (!siblings.some((item) => Number(item.id) === subchapterId)) {
        throw new Error('Subbab tidak cocok dengan urutan materi dari server.');
      }
      loading = false;
      render();
    } catch (error) {
      if (!active) return;
      pageError = error?.message || 'Materi dari server gagal dimuat.';
      loading = false;
      render();
    }
  };

  return {
    html: '<div data-sq-learning-world></div>',
    mount({ outlet }) {
      root = outlet.querySelector('[data-sq-learning-world]');
      if (!root) return;
      const onClick = (event) => {
        if (event.target.closest('[data-book-open]')) {
          bookOpened = true; bookSpread = 0; bookTurnDirection = 'open'; render(); return;
        }
        if (event.target.closest('[data-book-close]')) {
          bookOpened = false; bookSpread = 0; bookTurnDirection = 'close'; render(); return;
        }
        if (event.target.closest('[data-book-prev]') && bookSpread > 0) {
          bookSpread -= 1; bookTurnDirection = 'backward'; render(); return;
        }
        if (event.target.closest('[data-book-next]')) {
          const steps = lesson ? getBookStepCount(lesson) : 1;
          if (bookSpread < steps - 1) { bookSpread += 1; bookTurnDirection = 'forward'; render(); }
          return;
        }
        const link = event.target.closest('[data-world-route]');
        if (link && navigate && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault(); navigate(link.getAttribute('href')); return;
        }
        if (event.target.closest('[data-world-retry]')) load();
      };
      const onKeyDown = (event) => {
        if (!bookOpened || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
        const spreads = lesson ? getBookStepCount(lesson) : 1;
        if (event.key === 'ArrowLeft' && bookSpread > 0) { event.preventDefault(); bookSpread -= 1; bookTurnDirection = 'backward'; render(); }
        else if (event.key === 'ArrowRight' && bookSpread < spreads - 1) { event.preventDefault(); bookSpread += 1; bookTurnDirection = 'forward'; render(); }
      };
      root.addEventListener('click', onClick);
      root.addEventListener('keydown', onKeyDown);
      load();
      return () => { active = false; learningVideoCleanup?.(); learningVideoCleanup = null; learningVideoContainer = null; root?.removeEventListener('click', onClick); root?.removeEventListener('keydown', onKeyDown); };
    }
  };
}
