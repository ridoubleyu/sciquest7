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
function makeLessonBookPages(lesson, coverUrl = '') {
  const blocks = Array.isArray(lesson?.contentBlocks) ? [...lesson.contentBlocks] : [];

  if (!blocks.length && lesson?.intro) {
    blocks.push({ type: 'opening', content: { title: 'Pengantar', body: lesson.intro } });
  }
  if (!blocks.length && lesson?.content) {
    blocks.push({ type: 'text', content: { body: lesson.content } });
  }
  if (coverUrl && !blocks.some((block) => block?.type === 'image')) {
    blocks.unshift({
      type: 'image',
      content: { src: coverUrl, alt: lesson?.coverAlt || lesson?.title || 'Ilustrasi materi' }
    });
  }

  const splitText = (value, maxLength = 620) => {
    const paragraphs = String(value || '').split(/\n\s*\n/).filter(Boolean);
    const chunks = [];
    let current = '';

    for (const paragraph of paragraphs) {
      if (paragraph.length <= maxLength) {
        if (current && current.length + paragraph.length + 2 > maxLength) {
          chunks.push(current);
          current = '';
        }
        current = current ? current + '\n\n' + paragraph : paragraph;
        continue;
      }

      const sentences = paragraph.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [paragraph];
      for (const sentence of sentences) {
        const part = sentence.trim();
        if (current && current.length + part.length + 1 > maxLength) {
          chunks.push(current);
          current = '';
        }
        if (part.length <= maxLength) {
          current = current ? current + ' ' + part : part;
          continue;
        }
        const words = part.split(/\s+/);
        let wordChunk = '';
        for (const word of words) {
          if (wordChunk && wordChunk.length + word.length + 1 > maxLength) {
            chunks.push(wordChunk);
            wordChunk = '';
          }
          wordChunk = wordChunk ? wordChunk + ' ' + word : word;
        }
        if (wordChunk) {
          if (current) chunks.push(current);
          current = wordChunk;
        }
      }
    }

    if (current) chunks.push(current);
    return chunks.length ? chunks : [''];
  };

  const expandedBlocks = [];
  for (const block of blocks) {
    const content = block?.content && typeof block.content === 'object' ? block.content : {};
    const body = String(content.body || content.text || content.description || '');
    const canSplit = ['opening', 'text', 'note', 'example', 'summary', 'simulation'].includes(block?.type);
    const parts = canSplit && body.length > 720 ? splitText(body) : [body];

    if (parts.length === 1) {
      expandedBlocks.push(block);
      continue;
    }

    parts.forEach((part, index) => {
      expandedBlocks.push({
        ...block,
        content: {
          ...content,
          body: part,
          title: index === 0 ? content.title : '',
          objective: index === 0 ? content.objective : ''
        }
      });
    });
  }

  const pages = [];
  let currentPage = [];
  let currentLength = 0;
  const flushPage = () => {
    if (currentPage.length) pages.push(currentPage);
    currentPage = [];
    currentLength = 0;
  };

  for (const block of expandedBlocks) {
    const content = block?.content && typeof block.content === 'object' ? block.content : {};
    const body = String(content.body || content.text || content.description || '');
    const blockLength = body.length + String(content.title || '').length + 100;
    const isMedia = block?.type === 'image' || block?.type === 'video';

    if (currentPage.length && (
      currentPage.length >= 2 ||
      currentLength + blockLength > 880 ||
      isMedia
    )) {
      flushPage();
    }

    currentPage.push(block);
    currentLength += blockLength;
    if (isMedia || currentLength >= 820) flushPage();
  }
  flushPage();

  return pages.length ? pages : [[{
    type: 'text',
    content: { body: 'Catatan pembelajaran belum tersedia di server.' }
  }]];
}

function isCompactBookLayout() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(max-width: 620px)').matches;
}

function getBookStepCount(lesson) {
  const coverUrl = lesson?.coverUrl ? resolveMaterialMediaUrl(lesson.coverUrl) : '';
  const pageCount = makeLessonBookPages(lesson, coverUrl).length;
  const needsClosingPage = pageCount % 2 === 0;
  const endpaperIndex = pageCount + (needsClosingPage ? 1 : 0);
  const totalPages = endpaperIndex + 1;
  return isCompactBookLayout()
    ? totalPages
    : Math.max(1, Math.ceil(totalPages / 2));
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
        <div class="sq-world-loading" role="status" aria-busy="true">
          <span>${esc(world.companion)}</span><i></i><i></i><i></i>
          <p>Menyiapkan catatan ${esc(world.title)} dari SciQuest7…</p>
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
    const needsClosingPage = bookPages.length % 2 === 0;
    const closingPageIndex = needsClosingPage ? bookPages.length : -1;
    const endpaperIndex = bookPages.length + (needsClosingPage ? 1 : 0);
    const totalBookPages = endpaperIndex + 1;
    const totalSpreads = compactBook
      ? totalBookPages
      : Math.max(1, Math.ceil(totalBookPages / 2));
    bookSpread = Math.min(bookSpread, totalSpreads - 1);

    const noteDialog = `<dialog class="sq-world-note-dialog" id="sq-world-note-dialog" data-world-note-dialog aria-labelledby="sq-world-note-title">
      <div class="sq-world-note-dialog-inner">
        <div class="sq-world-note-dialog-top">
          <span class="sq-world-eyebrow">FIELD NOTE · SCIQUEST 7</span>
          <button type="button" class="sq-world-note-close" data-world-note-close aria-label="Tutup catatan">×</button>
        </div>
        <h2 id="sq-world-note-title">${esc(world.companion)}</h2>
        <p class="sq-world-note-role">${esc(world.companionRole)}.</p>
        <div class="sq-world-note-details">
          <p><strong>Suasana</strong><span>${esc(world.atmosphere)}</span></p>
          <p><strong>Format materi</strong><span>${esc(world.format)}</span></p>
          <p><strong>Komposisi</strong><span>${esc(world.layout)}</span></p>
          <p><strong>Lingkungan</strong><span>${esc(world.environment)}</span></p>
        </div>
        <p class="sq-world-note-foot">Amati · Pelajari · Temukan</p>
      </div>
    </dialog>`;

    const renderExplorerNoteEndpaper = () => `<div class="sq-book-endpaper sq-book-endpaper--interactive">
      <button type="button" class="sq-world-note-button sq-world-note-button--book" data-world-note-open aria-haspopup="dialog" aria-controls="sq-world-note-dialog">
        <span class="sq-world-note-button-icon" aria-hidden="true">✦</span>
        <span class="sq-world-note-button-kicker">CATATAN PENJELAJAH</span>
        <strong class="sq-world-note-button-title">${esc(world.companion)}</strong>
        <span class="sq-world-note-button-copy">${esc(world.companionRole)}.</span>
        <span class="sq-world-note-button-message">Semua halaman materi sudah dibaca.</span>
        <span class="sq-world-note-button-hint"><span>Ketuk untuk membuka catatan</span><strong aria-hidden="true">↗</strong></span>
      </button>
      ${noteDialog}
    </div>`;

    const renderClosingPage = () => `<div class="sq-book-closing-page">
      <span class="sq-book-closing-mark" aria-hidden="true">✧</span>
      <span class="sq-book-closing-kicker">FIELD STUDY · ${String(subchapterId).padStart(2, '0')}</span>
      <strong>Rangkuman Pengamatan</strong>
      <p>${esc(lesson.summary || 'Setiap pengamatan membantu kita memahami konsep sains dengan lebih dekat.')}</p>
      <span class="sq-book-closing-foot">TERUS AMATI · TERUS TEMUKAN</span>
    </div>`;

    const renderBookPage = (index, side) => {
      const blocks = bookPages[index];
      const body = blocks
        ? renderStructuredContent(blocks, '')
        : index === closingPageIndex
          ? renderClosingPage()
          : renderExplorerNoteEndpaper();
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
    const learningContent = `<section class="sq-world-content" id="sq-world-content" aria-label="Buku dan video pembelajaran">
      <div class="sq-world-media-row">
        <div class="sq-world-bookcase ${bookOpened ? 'is-open' : 'is-closed'}">${markup}</div>
        <div class="sq-world-video-slot" data-sq-learning-video aria-label="Video pembelajaran subbab ${subchapterId}"></div>
      </div>
    </section>`;
    const navigation = `<nav class="sq-world-subnav" aria-label="Navigasi antar submateri"><a href="${chapterHref}" data-world-route>← Kembali ke bab</a>${previous ? `<a href="/materi/pengalaman?subchapterId=${previous.id}" data-world-route>← ${esc(previous.title)}</a>` : '<span>Awal bab</span>'}${next ? `<a class="is-next" href="/materi/pengalaman?subchapterId=${next.id}" data-world-route>Submateri berikutnya: ${esc(next.title)} →</a>` : `<a class="is-next" href="/materi" data-world-route>Jelajahi bab lainnya →</a>`}</nav>`;
    setPageHTML(`<main class="sq-learning-world" data-world="${subchapterId}" style="--world-bg:url('${escAttr(world.background)}');--world-a:${world.colors[0]};--world-b:${world.colors[1]};--world-c:${world.colors[2]}">
      <div class="sq-world-shell">
        ${intro}
        <div class="sq-world-main-grid">
          ${learningContent}
        </div>
        ${navigation}
      </div>
    </main>`);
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
        const noteDialog = root.querySelector('[data-world-note-dialog]');
        if (event.target.closest('[data-world-note-open]')) {
          if (noteDialog && !noteDialog.open) {
            if (typeof noteDialog.showModal === 'function') noteDialog.showModal();
            else noteDialog.setAttribute('open', '');
          }
          return;
        }
        if (event.target.closest('[data-world-note-close]')) {
          if (noteDialog?.open && typeof noteDialog.close === 'function') noteDialog.close();
          else noteDialog?.removeAttribute('open');
          return;
        }
        if (event.target === noteDialog) {
          if (noteDialog.open && typeof noteDialog.close === 'function') noteDialog.close();
          else noteDialog.removeAttribute('open');
          return;
        }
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
