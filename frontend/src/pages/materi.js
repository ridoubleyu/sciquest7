import '../styles/materi-journal.css';
import heroArt from '../assets/images/brand/sciquest7-hero-art.webp';
import matterCover from '../assets/images/materials/zat-perubahan/cover-zat-perubahannya.jpg';
import biologyCover from '../assets/images/backgrounds/bg-biology-archive.webp';
import ecologyCover from '../assets/images/materials/ekologi/cover-ekologi-keanekaragaman.webp';
import { getAllChapters, getChapterWithSubchapters, resolveMaterialMediaUrl } from '../services/materi-service.js';

const WORLDS = [
  { key: 'zat', no: '01', theme: 'matter', title: 'Zat dan Perubahannya', category: 'FISIKA DASAR', summary: 'Mengenal wujud zat dan perubahan yang terjadi di sekitar kita.', cover: matterCover, match: /zat|materi|perubah/i, path: '/materi/zat-dan-perubahannya', note: 'Catatan laboratorium' },
  { key: 'klasifikasi', no: '02', theme: 'biology', title: 'Klasifikasi Makhluk Hidup', category: 'KEANEKARAGAMAN HAYATI', summary: 'Mengamati ciri kehidupan dan cara organisme dikelompokkan.', cover: biologyCover, match: /klasifikasi|makhluk hidup/i, path: '/materi/klasifikasi-makhluk-hidup', note: 'Arsip spesimen' },
  { key: 'ekologi', no: '03', theme: 'ecology', title: 'Ekologi dan Keanekaragaman Hayati', category: 'LINGKUNGAN & EKOSISTEM', summary: 'Menelusuri hubungan antarorganisme dan keseimbangan ekosistem.', cover: ecologyCover, match: /ekologi|keanekaragaman|ekosistem/i, path: '/materi/ekologi-dan-keanekaragaman-hayati', note: 'Jurnal lapangan' },
];

const esc = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function renderWorldCard(world, chapter, index) {
  const title = chapter?.title || world.title;
  const description = chapter?.description || world.summary;
  const cover = chapter?.coverUrl ? resolveMaterialMediaUrl(chapter.coverUrl) : world.cover;
  const alt = chapter?.coverAlt || `Ilustrasi ${title}`;
  const subchapters = chapter?.subchapters || [];
  const target = world.path;
  return `<article class="journal-world journal-world--${world.theme} ${index % 2 ? 'is-reversed' : ''}" data-journal-reveal>
    <div class="journal-world-art"><span class="journal-tape" aria-hidden="true"></span><div class="journal-photo"><img src="${esc(cover)}" alt="${esc(alt)}" loading="lazy"><span class="journal-photo-caption">${esc(world.note)}</span></div><span class="journal-stamp">COLLECTION<br><strong>${world.no}</strong></span><span class="journal-art-orbit" aria-hidden="true"></span></div>
    <div class="journal-world-copy"><div class="journal-world-meta"><span>${world.no} / COLLECTION</span><span>${esc(world.category)}</span></div><h3>${esc(title)}</h3><p>${esc(description)}</p><div class="journal-count"><strong data-world-count="${world.key}">${subchapters.length}</strong><span>submateri tersedia</span><i></i><span>Jelajahi sesuai ritmemu</span></div><a class="journal-text-link" href="${target}" data-journal-link="${target}">Jelajahi materi <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function render() {
  return `<div class="sq-page sq-materials-page journal-page" data-sq-materials-page>
    <section class="journal-hero" aria-labelledby="journal-title">
      <div class="journal-hero-grid" aria-hidden="true"></div><span class="journal-hero-sun" aria-hidden="true"></span>
      <div class="journal-container journal-hero-layout">
        <div class="journal-hero-copy"><p class="journal-kicker"><span></span> RUANG EKSPLORASI IPA KELAS VII</p><h1 id="journal-title">Temukan Dunia<br><em>Sains.</em></h1><p class="journal-lede">Buka jurnalmu, ikuti rasa ingin tahu, dan temukan cerita sains di balik hal-hal yang dekat dengan kehidupanmu.</p><div class="journal-actions"><a class="journal-button journal-button--gold" href="#koleksi" data-journal-scroll>Jelajahi materi <span>↓</span></a><a class="journal-button journal-button--outline" href="/belajar" data-journal-link="/belajar">Mulai belajar <span>↗</span></a></div><div class="journal-stats"><div><strong data-counter="worlds">—</strong><span>dunia pembelajaran</span></div><i></i><div><strong data-counter="subchapters">—</strong><span>submateri untuk dijelajahi</span></div></div></div>
        <div class="journal-hero-art"><div class="journal-art-backdrop"></div><div class="journal-hero-image"><img src="${heroArt}" alt="Ilustrasi penjelajah muda membuka dunia sains" fetchpriority="high"></div><span class="journal-note journal-note--top">FIELD NOTE<br><b>NO. 07</b></span><span class="journal-note journal-note--side">Amati · Tanyakan<br>Temukan jawabannya</span><span class="journal-hero-orbit" aria-hidden="true"></span><span class="journal-spark journal-spark--one" aria-hidden="true">✳</span><span class="journal-spark journal-spark--two" aria-hidden="true">✦</span><span class="journal-hero-caption">THE SCIENCE EXPLORER JOURNAL <b>✳</b> VOL. 01</span></div>
      </div><a class="journal-scroll-cue" href="#catatan" data-journal-scroll><span></span> GULIR UNTUK MENJELAJAH</a>
    </section>

    <section class="journal-intro" id="catatan" aria-labelledby="journal-intro-title"><div class="journal-container journal-intro-layout"><div class="journal-open-book" aria-hidden="true"><div class="book-page book-page--left"><span>SCIENCE<br>FIELD JOURNAL</span><i>✳</i><small>Catatan penjelajah muda</small></div><div class="book-page book-page--right"><span class="book-doodle">⌁</span><b>Rasa ingin tahu<br>adalah kompas.</b><small>Vol. 01 · IPA Kelas VII</small></div></div><div class="journal-intro-copy"><p class="journal-kicker">CATATAN PEMBUKA <span>✳</span></p><h2 id="journal-intro-title">Setiap Penemuan Dimulai dari Rasa Ingin Tahu.</h2><p>Di balik setiap benda, makhluk hidup, dan lingkungan di sekitar kita, tersimpan pengetahuan yang menarik untuk ditemukan.</p><span class="journal-handnote">mulai dari hal yang paling dekat ↗</span></div></div></section>

    <section class="journal-collections" id="koleksi" aria-labelledby="journal-collections-title"><div class="journal-container"><header class="journal-section-heading"><div><p class="journal-kicker">PETA EKSPLORASI <span>✳</span></p><h2 id="journal-collections-title">Tiga dunia,<br><em>banyak penemuan.</em></h2></div><p>Pilih satu koleksi untuk memulai perjalanan. Setiap bab membawamu ke pertanyaan dan pengamatan yang baru.</p></header><div class="journal-world-list" data-journal-worlds><div class="journal-loading" role="status">Membuka jurnal koleksi…</div></div></div></section>

    <section class="journal-index" aria-labelledby="journal-index-title"><div class="journal-container"><div class="journal-index-heading"><p class="journal-kicker">INSIDE THE JOURNAL <span>✳</span></p><h2 id="journal-index-title">Daftar isi<br><em>perjalananmu.</em></h2><p>Submateri dimuat dari koleksi SciQuest7 yang tersedia.</p></div><div class="journal-index-list" data-journal-index><p class="journal-loading" role="status">Menyusun daftar submateri…</p></div><a class="journal-index-cta" href="#koleksi" data-journal-scroll>Temukan koleksimu <span>↑</span></a></div></section>

    <section class="journal-journey" id="cara-belajar" aria-labelledby="journey-title"><div class="journal-container"><header class="journal-journey-heading"><p class="journal-kicker">A FIELD GUIDE TO LEARNING</p><h2 id="journey-title">Your Science Journey<br><em>Starts Here.</em></h2></header><div class="journal-steps"><article data-journal-reveal><span class="journal-step-no">01</span><div class="journal-step-icon" aria-hidden="true">⌕</div><h3>Explore</h3><p>Pilih dunia pembelajaran yang ingin dijelajahi.</p><span class="journal-step-label">PILIH KOLEKSI</span></article><article data-journal-reveal><span class="journal-step-no">02</span><div class="journal-step-icon" aria-hidden="true">◉</div><h3>Discover</h3><p>Pelajari konsep dan amati contoh sains di sekitarmu.</p><span class="journal-step-label">AMATI & PAHAMI</span></article><article data-journal-reveal><span class="journal-step-no">03</span><div class="journal-step-icon" aria-hidden="true">✳</div><h3>Challenge</h3><p>Uji pemahaman melalui tantangan interaktif dan quiz.</p><span class="journal-step-label">COBA TANTANGAN</span></article></div></div></section>

    <section class="journal-final"><div class="journal-container journal-final-layout"><div><p class="journal-kicker">HALAMAN BERIKUTNYA <span>✳</span></p><h2>Rasa Ingin Tahu adalah Awal dari Penemuan.</h2><p>Mulai perjalananmu mengenal dunia sains dan temukan hal-hal menarik yang ada di sekitar kita.</p><a class="journal-button journal-button--gold" href="/belajar" data-journal-link="/belajar">Mulai eksplorasi <span>↗</span></a></div><div class="journal-final-art" aria-hidden="true"><img src="${heroArt}" alt="" loading="lazy"><span>KEEP<br>WONDERING</span></div></div></section>

    <footer class="journal-footer"><div class="journal-container"><div class="journal-footer-main"><a href="/" class="journal-brand" data-journal-link="/" aria-label="SciQuest7 Beranda"><span class="journal-brand-mark">S<span>7</span></span><span>SCIQUEST<small>THE SCIENCE EXPLORER JOURNAL</small></span></a><p>Ruang eksplorasi IPA untuk mengenal, memahami, dan menemukan fenomena di sekitar kita.</p><div class="journal-footer-links"><a href="/" data-journal-link="/">Beranda</a><a href="/tentang" data-journal-link="/tentang">Tentang</a><a href="/materi" data-journal-link="/materi">Katalog Materi</a><a href="/tantangan" data-journal-link="/tantangan">Science Adventure</a><a href="/expedition" data-journal-link="/expedition">Expedition Game</a><a href="/quiz" data-journal-link="/quiz">Quiz</a></div></div><div class="journal-footer-bottom"><span>© ${new Date().getFullYear()} SciQuest7</span><span>Dibuat untuk para penjelajah sains muda <b>✳</b></span><span>IPA KELAS VII · VOL. 01</span></div></div></footer>
  </div>`;
}

export function renderPage({ state, navigate }) {
  return {
    html: render(),
    async mount({ outlet }) {
      const root = outlet.querySelector('[data-sq-materials-page]');
      const list = root.querySelector('[data-journal-worlds]');
      const index = root.querySelector('[data-journal-index]');
      let disposed = false;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      }), { threshold: 0.12 }) : null;
      root.querySelectorAll('[data-journal-reveal]').forEach((item) => {
        if (observer) observer.observe(item);
        else item.classList.add('is-visible');
      });

      function routeClick(event) {
        const scrollLink = event.target.closest('[data-journal-scroll]');
        if (scrollLink) {
          const selector = scrollLink.getAttribute('href');
          if (selector?.startsWith('#')) {
            const destination = root.querySelector(selector);
            if (destination) { event.preventDefault(); destination.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
          }
          return;
        }
        const link = event.target.closest('[data-journal-link]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(link.dataset.journalLink);
      }

      function parallax(event) {
        if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const rect = root.querySelector('.journal-hero').getBoundingClientRect();
        root.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width - 0.5) * 12}px`);
        root.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height - 0.5) * 10}px`);
      }
      function resetParallax() {
        root.style.setProperty('--pointer-x', '0px');
        root.style.setProperty('--pointer-y', '0px');
      }

      root.addEventListener('click', routeClick);
      root.querySelector('.journal-hero').addEventListener('pointermove', parallax, { passive: true });
      root.querySelector('.journal-hero').addEventListener('pointerleave', resetParallax);
      try {
        const chapters = await getAllChapters();
        const detail = await Promise.all(chapters.map((chapter) => getChapterWithSubchapters(chapter.id)));
        if (disposed) return () => {};
        const assigned = new Map();
        detail.forEach((chapter) => {
          const world = WORLDS.find((item) => item.match.test(chapter.title || ''));
          if (world) assigned.set(world.key, chapter);
        });
        const featured = WORLDS.map((world, i) => ({ world, chapter: assigned.get(world.key) || null, i })).filter(({ chapter }) => chapter);
        list.innerHTML = featured.length
          ? featured.map(({ world, chapter, i }) => renderWorldCard(world, chapter, i)).join('')
          : '<p class="journal-loading" role="status">Koleksi materi belum tersedia saat ini.</p>';
        index.innerHTML = featured.length ? featured.map(({ world, chapter }) => `<section class="journal-index-group"><div class="journal-index-label"><span>COLLECTION ${world.no}</span><h3>${esc(chapter.title)}</h3></div><ol>${(chapter.subchapters || []).map((sub, i) => {
          const id = Number(sub.id);
          const path = `/materi/pengalaman?subchapterId=${encodeURIComponent(id)}`;
          return `<li><a href="${path}" data-journal-link="${path}"><span class="journal-index-number">${String(i + 1).padStart(2, '0')}</span><span>${esc(sub.title || `Submateri ${i + 1}`)}</span><span class="journal-index-arrow" aria-hidden="true">↗</span></a></li>`;
        }).join('')}</ol></section>`).join('') : '<p class="journal-loading" role="status">Daftar submateri belum tersedia.</p>';
        root.querySelectorAll('[data-journal-reveal]').forEach((item) => {
          if (observer) observer.observe(item);
          else item.classList.add('is-visible');
        });
        const totalSubchapters = featured.reduce((sum, { chapter }) => sum + (chapter.subchapters?.length || 0), 0);
        const counters = [[root.querySelector('[data-counter="worlds"]'), featured.length], [root.querySelector('[data-counter="subchapters"]'), totalSubchapters]];
        counters.forEach(([el, target]) => {
          if (!el) return;
          if (reduced || !('IntersectionObserver' in window)) { el.textContent = String(target).padStart(2, '0'); return; }
          const counterObserver = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            const start = performance.now();
            const tick = (now) => {
              if (disposed) return;
              const progress = Math.min((now - start) / 750, 1);
              el.textContent = String(Math.round(target * (1 - (1 - progress) ** 3))).padStart(2, '0');
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick); counterObserver.disconnect();
          }, { threshold: 0.5 });
          counterObserver.observe(el);
        });
      } catch (error) {
        if (!disposed) {
          list.innerHTML = `<div class="journal-loading journal-error" role="alert">${esc(error?.message || 'Koleksi gagal dimuat.') } <button type="button" data-journal-retry>Coba lagi</button></div>`;
        }
      }
      const retry = (event) => { if (event.target.closest('[data-journal-retry]')) navigate('/materi'); };
      root.addEventListener('click', retry);
      state?.setActiveMaterial?.(null);
      return () => {
        disposed = true; observer?.disconnect();
        root.removeEventListener('click', routeClick); root.removeEventListener('click', retry);
        root.querySelector('.journal-hero')?.removeEventListener('pointermove', parallax);
        root.querySelector('.journal-hero')?.removeEventListener('pointerleave', resetParallax);
      };
    },
  };
}

export function getMaterials() { return WORLDS.map((item) => ({ ...item })); }
