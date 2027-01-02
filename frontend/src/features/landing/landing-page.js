import '../../styles/landing.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import studentBoy from '../../assets/images/landing/siswa_seragam-landing.webp';
import studentGirl from '../../assets/images/landing/siswi_seragam-landing.webp';
import heroArt from '../../assets/images/brand/sciquest7-hero-art.webp';
import fireflyMascot from '../../assets/images/brand/sciquest7-mascot.webp';
import matterCover from '../../assets/images/materials/zat-perubahan/cover-zat-perubahannya.jpg';
import biologyCover from '../../assets/images/backgrounds/bg-biology-archive.webp';
import ecologyCover from '../../assets/images/materials/ekologi/cover-ekologi-keanekaragaman.webp';

const explorer = (file) => ({
  'globe_stand.png': heroArt,
  'mikroskop.png': matterCover,
  'atom_stiker.png': fireflyMascot,
  'daun_pakis.png': ecologyCover,
  'buku_herbarium.png': biologyCover,
  'botol_spesimen.png': ecologyCover,
  'planet_cincin.png': matterCover,
  'jurnal_kulit.png': biologyCover,
})[file] || heroArt;
const character = (file) => ({
  'maskot_kunang.png': fireflyMascot,
  'maskot_kaca_pembesar.png': heroArt,
  'robot_melambai.png': fireflyMascot,
})[file] || fireflyMascot;
const cartoon = (file) => ({
  'labu_erlenmeyer.png': matterCover,
  'kupu_kupu.png': biologyCover,
  'bumi_daun.png': ecologyCover,
  'pohon.png': ecologyCover,
})[file] || matterCover;

const WORLDS = [
  { number:'01', title:'Zat dan Perubahannya', type:'LAB · EKSPERIMEN', theme:'matter', image:cartoon('labu_erlenmeyer.png'), alt:'Ilustrasi laboratorium dan materi', path:'/materi' },
  { number:'02', title:'Klasifikasi Makhluk Hidup', type:'ARSIP · OBSERVASI', theme:'biology', image:cartoon('kupu_kupu.png'), alt:'Ilustrasi keanekaragaman makhluk hidup', path:'/materi' },
  { number:'03', title:'Ekologi dan Keanekaragaman Hayati', type:'ALAM · EKSPLORASI', theme:'ecology', image:cartoon('bumi_daun.png'), alt:'Ilustrasi bumi dan tumbuhan', path:'/materi' },
];

function worldCards() {
  return WORLDS.map((world) => `
    <article class="sq-lp-level-card sq-lp-level-card--${world.theme}" data-lp-reveal>
      <div class="sq-lp-level-art">
        <span class="sq-lp-level-number">WORLD ${world.number}</span>
        <span class="sq-lp-level-star" aria-hidden="true">☆</span>
        <img src="${world.image}" alt="${world.alt}" loading="lazy">
        <span class="sq-lp-level-type">${world.type}</span>
      </div>
      <div class="sq-lp-level-copy">
        <h3>${world.title}</h3>
        <a class="sq-lp-game-button sq-lp-game-button--small" href="/materi" data-landing-link="/materi">Main <span aria-hidden="true">➜</span></a>
      </div>
    </article>
  `).join('');
}

export function renderLandingPage({ navigate } = {}) {
  const html = `
    <div class="sq-landing sq-landing--bluegreen" data-sq-landing>
      <div class="sq-lp-scroll-progress" data-lp-scroll-progress aria-hidden="true">
        <span class="sq-lp-progress-fill"></span>
        <span class="sq-lp-progress-checkpoints" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
      </div>
      <div class="sq-lp-level-toast" data-lp-level-toast role="status" aria-live="polite">★ LEVEL UP!</div>

      <section class="sq-lp-hero" id="hero" aria-labelledby="sq-lp-title">
        <div class="sq-lp-hero-sky" aria-hidden="true">
          <span class="sq-lp-cloud sq-lp-cloud--one"></span><span class="sq-lp-cloud sq-lp-cloud--two"></span>
          <span class="sq-lp-hill sq-lp-hill--back"></span><span class="sq-lp-hill sq-lp-hill--middle"></span><span class="sq-lp-hill sq-lp-hill--front"></span>
          <span class="sq-lp-fireflies"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>
        </div>
        <div class="sq-container sq-lp-hero-inner">
          <div class="sq-lp-hero-copy" data-lp-reveal>
            <div class="sq-lp-hud" aria-label="Contoh tampilan status pemain">
              <span class="sq-lp-hud-level">LV <b>1</b></span>
              <span class="sq-lp-hud-xp"><small>XP</small><i><b></b></i></span>
              <span class="sq-lp-hud-stars">★ <b>0</b></span>
              <span class="sq-lp-example-label">Contoh tampilan</span>
            </div>
            <p class="sq-lp-kicker"><span></span> SCIENCE QUEST · PLAYER 01</p>
            <h1 id="sq-lp-title">SciQuest<span>7</span></h1>
            <p class="sq-lp-subtitle">Petualangan IPA Kelas VII</p>
            <p class="sq-lp-hero-description">Pilih dunia, pecahkan tantangan, dan temukan sains lewat petualanganmu sendiri.</p>
            <div class="sq-lp-hero-actions">
              <a class="sq-lp-game-button" href="/register" data-landing-link="/register"><span aria-hidden="true">★</span> MULAI PETUALANGAN</a>
              <a class="sq-lp-quiet-link" href="#materi">Lihat Dunia <span aria-hidden="true">↓</span></a>
            </div>
            <p class="sq-lp-press-start" aria-hidden="true">— PRESS START —</p>
            <div class="sq-lp-player-tags" aria-label="Karakter pemain">
              <span><img src="${studentBoy}" alt="" fetchpriority="high"> PLAYER A</span>
              <span><img src="${studentGirl}" alt="" fetchpriority="high"> PLAYER B</span>
            </div>
          </div>
          <div class="sq-lp-hero-stage" role="group" aria-label="Maskot kunang-kunang dan koleksi sains">
            <div class="sq-lp-stage-platform"></div>
            <div class="sq-lp-stage-mascot" data-lp-parallax="0.45" data-lp-float><img src="${character('maskot_kunang.png')}" alt="Maskot kunang-kunang SciQuest7" fetchpriority="high"></div>
            <div class="sq-lp-orbit-item sq-lp-orbit-item--globe" data-lp-float><img src="${explorer('globe_stand.png')}" alt="Globe koleksi sains" fetchpriority="high"></div>
            <div class="sq-lp-orbit-item sq-lp-orbit-item--scope" data-lp-float><img src="${explorer('mikroskop.png')}" alt="Mikroskop koleksi sains" fetchpriority="high"></div>
            <div class="sq-lp-orbit-item sq-lp-orbit-item--atom" data-lp-float><img src="${explorer('atom_stiker.png')}" alt="Ilustrasi atom" fetchpriority="high"></div>
            <div class="sq-lp-orbit-item sq-lp-orbit-item--leaf" data-lp-float><img src="${explorer('daun_pakis.png')}" alt="Daun pakis koleksi sains" fetchpriority="high"></div>
            <span class="sq-lp-stage-tag">YOUR SCIENCE ADVENTURE</span>
          </div>
        </div>
        <a class="sq-lp-scroll-cue" href="#intro" aria-label="Lihat cara bermain">SCROLL TO PLAY <span>↓</span></a>
      </section>

      <section class="sq-lp-intro" id="intro" aria-labelledby="sq-lp-intro-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading" data-lp-reveal>
            <p class="sq-lp-kicker">HOW TO PLAY</p>
            <h2 id="sq-lp-intro-title">Tiga langkah menuju <span>petualangan sains.</span></h2>
            <p>Mulai dari memilih dunia hingga mengumpulkan hasil belajarmu.</p>
          </div>
          <div class="sq-lp-steps">
            <article class="sq-lp-step" data-lp-reveal><span class="sq-lp-step-number">01</span><span class="sq-lp-step-icon" aria-hidden="true">🗺️</span><h3>Pilih dunia</h3><p>Tentukan topik IPA yang ingin kamu jelajahi.</p></article>
            <span class="sq-lp-step-link" aria-hidden="true">········➜</span>
            <article class="sq-lp-step" data-lp-reveal><span class="sq-lp-step-number">02</span><span class="sq-lp-step-icon" aria-hidden="true">⚡</span><h3>Selesaikan misi</h3><p>Pelajari materi dan tuntaskan format tantangan.</p></article>
            <span class="sq-lp-step-link" aria-hidden="true">········➜</span>
            <article class="sq-lp-step" data-lp-reveal><span class="sq-lp-step-number">03</span><span class="sq-lp-step-icon" aria-hidden="true">⭐</span><h3>Kumpulkan XP & bintang</h3><p>XP dan bintang diperoleh dari misi Adventure Map.</p></article>
          </div>
        </div>
      </section>

      <section class="sq-lp-materials" id="materi" aria-labelledby="sq-lp-materials-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading" data-lp-reveal>
            <p class="sq-lp-kicker">WORLD SELECT · 01—03</p>
            <h2 id="sq-lp-materials-title">Pilih duniamu.<br><span>Mulai misimu.</span></h2>
            <p>Tiga topik utama IPA kelas VII siap menjadi pintu masuk petualangan.</p>
          </div>
          <div class="sq-lp-level-path" aria-hidden="true"></div>
          <div class="sq-lp-level-grid">${worldCards()}</div>
          <div class="sq-lp-section-bottom"><span>SELECT YOUR WORLD</span><a href="/materi" data-landing-link="/materi">Buka semua materi <b aria-hidden="true">↗</b></a></div>
        </div>
      </section>

      <section class="sq-lp-world" id="game-experience" aria-labelledby="sq-lp-world-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading" data-lp-reveal>
            <p class="sq-lp-kicker">CHOOSE YOUR GAME MODE</p>
            <h2 id="sq-lp-world-title">Dua mode.<br><span>Satu dunia sains.</span></h2>
          </div>
          <div class="sq-lp-world-grid">
            <article class="sq-lp-world-card sq-lp-world-card--map" data-lp-reveal>
              <div class="sq-lp-world-art"><span class="sq-lp-world-index">MODE 01 · QUEST</span><img src="${cartoon('pohon.png')}" alt="Ilustrasi alam untuk Adventure Map" loading="lazy"><span class="sq-lp-world-icon" aria-hidden="true">🧭</span></div>
              <div class="sq-lp-world-copy"><h3>Science Adventure Map</h3><p>Selesaikan misi di tiga topik utama dengan delapan format tantangan. Kumpulkan XP dan bintang dari tantangan yang berhasil diselesaikan.</p><div class="sq-lp-feature-chips"><span>MISSIONS</span><span>8 FORMAT</span><span>XP + STARS</span></div><a class="sq-lp-game-button sq-lp-game-button--small" href="/login?returnTo=%2Ftantangan" data-landing-link="/login?returnTo=%2Ftantangan">MAIN DI ADVENTURE MAP <span>➜</span></a></div>
            </article>
            <article class="sq-lp-world-card sq-lp-world-card--expedition" data-lp-reveal>
              <div class="sq-lp-world-art"><span class="sq-lp-world-index">MODE 02 · FREE ROAM</span><img src="${character('maskot_kaca_pembesar.png')}" alt="Maskot penjelajah sains" loading="lazy"><span class="sq-lp-world-icon" aria-hidden="true">🔎</span></div>
              <div class="sq-lp-world-copy"><h3>The Science Expedition</h3><p>Jelajahi dunia eksplorasi 3D, temui mentor, kumpulkan spesimen, dan bantu memulihkan lingkungan.</p><div class="sq-lp-feature-chips"><span>FREE ROAM 3D</span><span>MENTOR</span><span>SPECIMENS</span></div><a class="sq-lp-game-button sq-lp-game-button--small" href="/login?returnTo=%2Fexpedition" data-landing-link="/login?returnTo=%2Fexpedition">MAIN DI EXPEDITION <span>➜</span></a></div>
            </article>
          </div>
          <p class="sq-lp-world-note">Catatan: XP dan bintang berasal dari Science Adventure Map. The Science Expedition merupakan eksplorasi 3D dan belum memberikan XP.</p>
        </div>
      </section>

      <section class="sq-lp-progress-section" aria-labelledby="sq-lp-progress-title">
        <div class="sq-container sq-lp-progress-layout">
          <div data-lp-reveal><p class="sq-lp-kicker">PLAYER STATUS</p><h2 id="sq-lp-progress-title">Pantau progres<br><span>petualanganmu.</span></h2><p>Lihat perjalanan belajar, XP, bintang, dan misi yang terakhir kamu kerjakan.</p><a class="sq-lp-quiet-link" href="/login?returnTo=%2Ftantangan" data-landing-link="/login?returnTo=%2Ftantangan">Lihat progres setelah masuk ↗</a></div>
          <div class="sq-lp-dashboard-mock" data-lp-reveal>
            <span class="sq-lp-example-label">Contoh tampilan</span>
            <div class="sq-lp-mock-top"><span>PLAYER PROFILE</span><b>LV 01</b></div>
            <div class="sq-lp-mock-user"><span class="sq-lp-mock-avatar">SQ</span><div><b>Penjelajah Sains</b><small>Petualangan baru dimulai</small></div><strong>★ 0</strong></div>
            <div class="sq-lp-mock-xp"><div><b>XP PROGRESS</b><span>0 XP</span></div><i><b></b></i></div>
            <div class="sq-lp-mock-mission"><span>LAST MISSION</span><b>Belum ada misi diselesaikan</b><small>Mulai dari Science Adventure Map</small></div>
          </div>
        </div>
      </section>

      <section class="sq-lp-final" aria-labelledby="sq-lp-final-title">
        <div class="sq-container sq-lp-final-inner" data-lp-reveal>
          <div><p class="sq-lp-kicker">READY PLAYER ONE?</p><h2 id="sq-lp-final-title">Siap main?</h2><p>Petualangan IPA kelas VII dimulai dari satu klik.</p><a class="sq-lp-game-button" href="/register" data-landing-link="/register">DAFTAR & MULAI <span>★</span></a><a class="sq-lp-final-login" href="/login" data-landing-link="/login">Sudah punya akun? Masuk</a></div>
          <img src="${character('robot_melambai.png')}" alt="Robot maskot SciQuest7 sedang melambai" loading="lazy">
        </div>
      </section>

      <footer class="sq-lp-footer">
        <div class="sq-container">
          <div class="sq-lp-footer-top"><a class="sq-lp-footer-brand" href="/" data-landing-link="/"><span>SQ</span><b>SciQuest7<small>PETUALANGAN IPA KELAS VII</small></b></a><p>Belajar, bermain, dan menemukan hal baru.</p></div>
          <div class="sq-lp-footer-links"><div><b>EXPLORE</b><a href="/materi" data-landing-link="/materi">Materi</a><a href="/tantangan" data-landing-link="/tantangan">Tantangan</a><a href="/quiz" data-landing-link="/quiz">Quiz</a><a href="/expedition" data-landing-link="/expedition">Expedition</a></div><div><b>ACCOUNT</b><a href="/login" data-landing-link="/login">Masuk</a><a href="/register" data-landing-link="/register">Daftar</a></div><div><b>SCIQUEST7</b><a href="/tentang" data-landing-link="/tentang">Tentang</a><a href="#hero">Kembali ke atas ↑</a></div></div>
          <div class="sq-lp-footer-bottom"><span>© ${new Date().getFullYear()} SciQuest7</span><span>AMATI · PELAJARI · TEMUKAN</span></div>
        </div>
      </footer>
    </div>`;

  return {
    html,
    mount({ outlet } = {}) {
      const page = outlet?.querySelector('[data-sq-landing]');
      if (!page) return;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const revealItems = [...page.querySelectorAll('[data-lp-reveal]')];
      let observer;
      let motionContext;
      let scrollFrame = 0;
      let toastTimer = 0;
      let lastCheckpoint = 0;
      let specimenCount = 0;

      if (reducedMotion) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
      } else {
        try {
          gsap.registerPlugin(ScrollTrigger);
          motionContext = gsap.context(() => {
            const hero = page.querySelector('.sq-lp-hero');
            const heroTimeline = gsap.timeline({ defaults: { ease: 'back.out(1.5)' } });
            heroTimeline.from('.sq-lp-hero-copy', { y: 35, autoAlpha: 0, duration: .7 })
              .from('.sq-lp-hero-stage', { y: 45, scale: .9, autoAlpha: 0, duration: .9 }, '-=.45');
            gsap.to('.sq-lp-stage-mascot', { y: -13, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            gsap.to('.sq-lp-orbit-item--globe', { y: -12, rotate: 8, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            gsap.to('.sq-lp-orbit-item--scope', { y: 10, rotate: -7, duration: 2.7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            gsap.to('.sq-lp-orbit-item--atom', { y: -9, rotate: -12, duration: 3.1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            gsap.to('.sq-lp-orbit-item--leaf', { y: 11, rotate: 9, duration: 3.8, repeat: -1, yoyo: true, ease: 'sine.inOut' });
            revealItems.forEach((item) => gsap.fromTo(item, { y: 34, autoAlpha: 0 }, {
              y: 0, autoAlpha: 1, duration: .72, ease: 'power3.out',
              onStart: () => item.classList.add('is-visible'),
              scrollTrigger: { trigger: item, start: 'top 88%', once: true }
            }));
            gsap.to('.sq-lp-hero-sky', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 } });
          }, page);
        } catch (error) {
          console.warn('[SciQuest7] Landing animation fallback:', error);
          motionContext?.revert();
          motionContext = null;
          revealItems.forEach((item) => item.classList.add('is-visible'));
        }
      }

      if (!motionContext && !reducedMotion && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver((entries, current) => entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); current.unobserve(entry.target); }
        }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
        revealItems.forEach((item) => observer.observe(item));
      }

      const progress = page.querySelector('[data-lp-scroll-progress]');
      const fill = progress?.querySelector('.sq-lp-progress-fill');
      const toast = page.querySelector('[data-lp-level-toast]');
      const sections = [...page.querySelectorAll('section[id]')];
      const checkpoints = sections.map((section) => Math.round(section.offsetTop / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
      const updateScroll = () => {
        scrollFrame = 0;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        if (fill) fill.style.transform = `scaleX(${ratio})`;
        const checkpoint = Math.min(5, Math.floor(ratio * 6));
        if (!reducedMotion && checkpoint > lastCheckpoint && checkpoint > 0) {
          lastCheckpoint = checkpoint;
          toast?.classList.add('is-visible');
          window.clearTimeout(toastTimer);
          toastTimer = window.setTimeout(() => toast?.classList.remove('is-visible'), 1250);
        }
      };
      const onScroll = () => { if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll); };
      window.addEventListener('scroll', onScroll, { passive: true });
      updateScroll();

      const onClick = (event) => {
        const link = event.target.closest('[data-landing-link]');
        if (link && page.contains(link) && typeof navigate === 'function') {
          if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            navigate(link.dataset.landingLink);
          }
          return;
        }
        const specimen = event.target.closest('[data-lp-specimen]');
        if (specimen && page.contains(specimen)) {
          specimenCount += 1;
          const output = page.querySelector('[data-lp-specimen-count]');
          if (output) output.textContent = `+${specimenCount} spesimen`;
        }
      };
      page.addEventListener('click', onClick);
      return () => {
        observer?.disconnect();
        motionContext?.revert();
        window.removeEventListener('scroll', onScroll);
        if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
        window.clearTimeout(toastTimer);
        page.removeEventListener('click', onClick);
      };
    }
  };
}
