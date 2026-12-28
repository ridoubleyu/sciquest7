import '../styles/materi-journal.css';
import '../styles/dashboard-siswa.css';
import heroArt from '../assets/images/brand/sciquest7-hero-art.webp';
import matterCover from '../assets/images/materials/zat-perubahan/cover-zat-perubahannya.jpg';
import biologyCover from '../assets/images/backgrounds/bg-biology-archive.webp';
import ecologyCover from '../assets/images/materials/ekologi/cover-ekologi-keanekaragaman.webp';
import { getAllChapters, getChapterWithSubchapters, resolveMaterialMediaUrl } from '../services/materi-service.js';
import { logout } from '../services/auth-service.js';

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
    <a class="journal-world-hit-area" href="${target}" data-journal-link="${target}" aria-label="Buka materi ${esc(title)}"><span class="journal-sr-only">Buka ${esc(title)}</span></a>
    <div class="journal-world-art"><span class="journal-tape" aria-hidden="true"></span><div class="journal-photo"><img src="${esc(cover)}" alt="${esc(alt)}" loading="lazy"><span class="journal-photo-caption">${esc(world.note)}</span></div><span class="journal-stamp">COLLECTION<br><strong>${world.no}</strong></span><span class="journal-art-orbit" aria-hidden="true"></span></div>
    <div class="journal-world-copy"><div class="journal-world-meta"><span>${world.no} / COLLECTION</span><span>${esc(world.category)}</span></div><h3>${esc(title)}</h3><p>${esc(description)}</p><div class="journal-count"><strong data-world-count="${world.key}">${subchapters.length}</strong><span>submateri tersedia</span><i></i><span>Jelajahi sesuai ritmemu</span></div><a class="journal-text-link" href="${target}" data-journal-link="${target}">Jelajahi materi <span aria-hidden="true">↗</span></a></div>
  </article>`;
}

function renderJournalPage() {
  return `<div class="sq-page sq-materials-page journal-page" data-sq-materials-page>
    <section class="journal-hero" aria-labelledby="journal-title">
      <div class="journal-hero-grid" aria-hidden="true"></div><span class="journal-hero-sun" aria-hidden="true"></span>
      <div class="journal-container journal-hero-layout">
        <div class="journal-hero-copy"><p class="journal-kicker"><span></span> RUANG EKSPLORASI IPA KELAS VII</p><h1 id="journal-title">Temukan Dunia<br><em>Sains.</em></h1><p class="journal-lede">Buka jurnalmu, ikuti rasa ingin tahu, dan temukan cerita sains di balik hal-hal yang dekat dengan kehidupanmu.</p><div class="journal-actions"><a class="journal-button journal-button--gold" href="#koleksi" data-journal-scroll>Jelajahi materi <span>↓</span></a><a class="journal-button journal-button--outline" href="/belajar" data-journal-link="/belajar">Mulai belajar <span>↗</span></a></div><div class="journal-stats"><div><strong data-counter="worlds">—</strong><span>dunia pembelajaran</span></div><i></i><div><strong data-counter="subchapters">—</strong><span>submateri untuk dijelajahi</span></div></div></div>
        <div class="journal-hero-art"><div class="journal-art-backdrop"></div><div class="journal-hero-image"><img src="${heroArt}" alt="Ilustrasi penjelajah muda membuka dunia sains" fetchpriority="high"></div><span class="journal-note journal-note--top">FIELD NOTE<br><b>NO. 07</b></span><span class="journal-note journal-note--side">Amati · Tanyakan<br>Temukan jawabannya</span><span class="journal-hero-orbit" aria-hidden="true"></span><span class="journal-spark journal-spark--one" aria-hidden="true">✳</span><span class="journal-spark journal-spark--two" aria-hidden="true">✦</span><span class="journal-hero-caption">THE SCIENCE EXPLORER JOURNAL <b>✳</b> VOL. 01</span></div>
      </div><a class="journal-scroll-cue" href="#koleksi" data-journal-scroll><span></span> GULIR UNTUK MENJELAJAH</a>
    </section>

    

    <section class="journal-collections" id="koleksi" aria-labelledby="journal-collections-title"><div class="journal-container"><header class="journal-section-heading"><div><p class="journal-kicker">PETA EKSPLORASI <span>✳</span></p><h2 id="journal-collections-title">Tiga dunia,<br><em>banyak penemuan.</em></h2></div><p>Pilih satu koleksi untuk memulai perjalanan. Setiap bab membawamu ke pertanyaan dan pengamatan yang baru.</p></header><div class="journal-world-list" data-journal-worlds><div class="journal-loading" role="status">Membuka jurnal koleksi…</div></div></div></section>

    <section class="journal-index" aria-labelledby="journal-index-title"><div class="journal-container"><div class="journal-index-heading"><p class="journal-kicker">INSIDE THE JOURNAL <span>✳</span></p><h2 id="journal-index-title">Daftar isi<br><em>perjalananmu.</em></h2><p>Submateri dimuat dari koleksi SciQuest7 yang tersedia.</p></div><div class="journal-index-list" data-journal-index><p class="journal-loading" role="status">Menyusun daftar submateri…</p></div><a class="journal-index-cta" href="#koleksi" data-journal-scroll>Temukan koleksimu <span>↑</span></a></div></section>

    

    

    <footer class="journal-footer"><div class="journal-container"><div class="journal-footer-main"><a href="/" class="journal-brand" data-journal-link="/" aria-label="SciQuest7 Beranda"><span class="journal-brand-mark">S<span>7</span></span><span>SCIQUEST<small>THE SCIENCE EXPLORER JOURNAL</small></span></a><p>Ruang eksplorasi IPA untuk mengenal, memahami, dan menemukan fenomena di sekitar kita.</p><div class="journal-footer-links"><a href="/" data-journal-link="/">Beranda</a><a href="/tentang" data-journal-link="/tentang">Tentang</a><a href="/materi" data-journal-link="/materi">Katalog Materi</a><a href="/tantangan" data-journal-link="/tantangan">Science Adventure</a><a href="/expedition" data-journal-link="/expedition">Expedition Game</a><a href="/quiz" data-journal-link="/quiz">Quiz</a></div></div><div class="journal-footer-bottom"><span>© ${new Date().getFullYear()} SciQuest7</span><span>Dibuat untuk para penjelajah sains muda <b>✳</b></span><span>IPA KELAS VII · VOL. 01</span></div></div></footer>
  </div>`;
}


function render(state) {
  const auth = state?.getState?.().auth;
  const authenticated = auth?.status === 'authenticated' && Boolean(auth.user);
  if (!authenticated) {
    return '<div class="sq-public-materials-shell" data-sq-materials-shell>' + renderJournalPage() + '</div>';
  }
  const user = auth.user || {};
  const displayName = String(user.name || 'Penjelajah Sains');
  const email = String(user.email || 'Akun siswa');
  const initial = displayName.trim().charAt(0).toUpperCase() || 'S';

  return '<div class="sq-student-layout sq-materials-layout" data-sq-materials-shell>' +
    '<button class="sq-student-backdrop" type="button" data-dashboard-close aria-label="Tutup menu"></button>' +
    '<aside class="sq-student-sidebar" aria-label="Menu belajar siswa">' +
      '<a class="sq-student-brand" href="/dashboard/siswa" data-journal-link="/dashboard/siswa"><span class="sq-student-brand-mark">S7</span><span>SciQuest<span>7</span></span></a>' +
      '<p class="sq-student-nav-caption">MY LEARNING SPACE</p>' +
      '<nav class="sq-student-nav" aria-label="Navigasi ruang belajar">' +
        '<a class="sq-student-nav-link" href="/dashboard/siswa" data-journal-link="/dashboard/siswa"><span>⌂</span><b>Dashboard</b></a>' +
        '<a class="sq-student-nav-link is-active" href="/materi" data-journal-link="/materi" aria-current="page"><span>◈</span><b>Materi Belajar</b></a>' +
        '<a class="sq-student-nav-link" href="/quiz" data-journal-link="/quiz"><span>Q</span><b>Kuis</b></a>' +
        '<a class="sq-student-nav-link" href="/tantangan" data-journal-link="/tantangan"><span>✦</span><b>Peta Tantangan</b></a>' +
        '<a class="sq-student-nav-link" href="/expedition" data-journal-link="/expedition"><span>✥</span><b>Expedition Game</b></a>' +
        '<a class="sq-student-nav-link" href="/progres" data-journal-link="/progres"><span>▤</span><b>Progres Belajar</b></a>'
        '<a class="sq-student-nav-link" href="/profil" data-journal-link="/profil"><span>◎</span><b>Profil Saya</b></a>' +
        '<button class="sq-student-nav-link sq-student-logout" type="button" data-dashboard-logout><span>↗</span><b>Logout</b></button>' +
      '</nav>' +
      '<div class="sq-student-sidebar-note"><span>✧</span><p>Stay curious.<br/><em>Keep discovering.</em></p></div>' +
      '<div class="sq-student-sidebar-user"><span class="sq-student-avatar">' + esc(initial) + '</span><div><strong>' + esc(displayName) + '</strong><small>' + esc(email) + '</small></div></div>' +
    '</aside>' +
    '<main class="sq-student-main sq-materials-main">' +
      '<header class="sq-student-topbar">' +
        '<button class="sq-student-menu-toggle" type="button" data-dashboard-toggle aria-expanded="false" aria-label="Buka menu siswa"><span></span><span></span><span></span></button>' +
        '<div class="sq-student-breadcrumb"><span>MY LEARNING SPACE</span><b>/</b><strong>Materi Belajar</strong></div>' +
        '<span class="sq-student-xp-pill sq-materials-level">✦ IPA KELAS VII</span>' +
        '<div class="sq-student-top-user"><span class="sq-student-avatar">' + esc(initial) + '</span><div><strong>' + esc(displayName) + '</strong><small>Siswa</small></div><a href="/profil" data-journal-link="/profil" class="sq-student-profile-chevron" aria-label="Buka profil">⌄</a></div>' +
      '</header>' +
      '<div class="sq-student-content sq-materials-content">' + renderJournalPage() + '</div>' +
    '</main>' +
  '</div>';
}

export function renderPage({ state, navigate }) {
  return {
    html: render(state),
    async mount({ outlet }) {
      const shell = outlet.querySelector('[data-sq-materials-shell]');
      const root = shell?.querySelector('[data-sq-materials-page]');
      if (!shell || !root) return;
      const layout = shell.querySelector('.sq-student-layout');
      const menuToggle = shell.querySelector('[data-dashboard-toggle]');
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
        if (event.target.closest('[data-dashboard-toggle]') && layout) {
          const isOpen = !layout.classList.contains('is-drawer-open');
          layout.classList.toggle('is-drawer-open', isOpen);
          menuToggle?.setAttribute('aria-expanded', String(isOpen));
          menuToggle?.setAttribute('aria-label', isOpen ? 'Tutup menu siswa' : 'Buka menu siswa');
          return;
        }
        if (event.target.closest('[data-dashboard-close]') && layout) {
          layout.classList.remove('is-drawer-open');
          menuToggle?.setAttribute('aria-expanded', 'false');
          menuToggle?.setAttribute('aria-label', 'Buka menu siswa');
          return;
        }
        if (event.target.closest('[data-dashboard-logout]')) {
          logout({ state });
          navigate('/login', { replace: true });
          return;
        }
        const scrollLink = event.target.closest('[data-journal-scroll]');
        if (scrollLink && root.contains(scrollLink)) {
          const selector = scrollLink.getAttribute('href');
          if (selector?.startsWith('#')) {
            const destination = root.querySelector(selector);
            if (destination) {
              event.preventDefault();
              destination.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
            }
          }
          return;
        }

        const link = event.target.closest('[data-journal-link]');
        if (!link || !shell.contains(link)) return;
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

        const destination = link.dataset.journalLink || link.getAttribute('href');
        if (!destination || destination.startsWith('#')) return;

        event.preventDefault();
        layout?.classList.remove('is-drawer-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
        navigate(destination);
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

      shell.addEventListener('click', routeClick);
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
        shell.removeEventListener('click', routeClick); root.removeEventListener('click', retry);
        root.querySelector('.journal-hero')?.removeEventListener('pointermove', parallax);
        root.querySelector('.journal-hero')?.removeEventListener('pointerleave', resetParallax);
      };
    },
  };
}

export function getMaterials() { return WORLDS.map((item) => ({ ...item })); }
