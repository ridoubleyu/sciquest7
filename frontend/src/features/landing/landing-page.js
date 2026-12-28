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

const MATERIALS = [
  {
    number: '01',
    title: 'Zat dan Perubahannya',
    category: 'MATERI · FISIKA',
    description: 'Amati wujud zat, susunan partikel, dan perubahan yang terjadi di sekitar kita.',
    image: cartoon('labu_erlenmeyer.png'),
    detail: 'Eksperimen'
  },
  {
    number: '02',
    title: 'Klasifikasi Makhluk Hidup',
    category: 'MATERI · BIOLOGI',
    description: 'Kenali ciri organisme dan temukan cara mengelompokkan kehidupan.',
    image: cartoon('kupu_kupu.png'),
    detail: 'Observasi'
  },
  {
    number: '03',
    title: 'Ekologi dan Keanekaragaman Hayati',
    category: 'MATERI · LINGKUNGAN',
    description: 'Jelajahi hubungan antarmakhluk hidup dan keseimbangan ekosistem.',
    image: cartoon('bumi_daun.png'),
    detail: 'Eksplorasi'
  }
];

function materialCards() {
  return MATERIALS.map((item) => `
    <article class="sq-lp-topic sq-lp-topic--${item.number}">
      <div class="sq-lp-topic-art">
        <span class="sq-lp-topic-index">${item.number}</span>
        <img src="${item.image}" alt="" loading="lazy" />
        <span class="sq-lp-topic-detail">${item.detail}</span>
      </div>
      <div class="sq-lp-topic-copy">
        <p class="sq-lp-kicker">${item.category}</p>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <a href="/materi" data-landing-link="/materi" class="sq-lp-arrow-link">Jelajahi materi <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  `).join('');
}

export function renderLandingPage({ navigate } = {}) {
  const html = `
    <div class="sq-landing sq-landing--bluegreen" data-sq-landing>
      <div class="sq-lp-scroll-progress" data-lp-scroll-progress aria-hidden="true"></div>
      <section class="sq-lp-hero" id="hero" aria-labelledby="sq-lp-title">
        <div class="sq-lp-hero-sky" aria-hidden="true">
          <span class="sq-lp-sky-orb sq-lp-sky-orb--one"></span>
          <span class="sq-lp-sky-orb sq-lp-sky-orb--two"></span>
          <span class="sq-lp-sky-line"></span>
        </div>
        <div class="sq-container sq-lp-hero-inner">
          <div class="sq-lp-hero-copy" data-lp-reveal>
            <p class="sq-lp-kicker"><span class="sq-lp-kicker-dot"></span> SCIQUEST7 · RUANG EKSPLORASI IPA KELAS VII</p>
            <h1 id="sq-lp-title">Dunia sains<br/>ada di <em>sekelilingmu.</em></h1>
            <p class="sq-lp-hero-description">Lihat lebih dekat, ajukan pertanyaan, dan temukan keajaiban di balik hal-hal sederhana. Belajar IPA dimulai dari rasa ingin tahu.</p>
            <div class="sq-lp-hero-actions">
              <a href="/register" data-landing-link="/register" class="sq-lp-cta">Mulai eksplorasi <span aria-hidden="true">↗</span></a>
              <a href="/materi" data-landing-link="/materi" class="sq-lp-quiet-link">Lihat koleksi materi <span aria-hidden="true">↓</span></a>
            </div>
            <div class="sq-lp-hero-meta"><span>01 / 03</span><span>AMATI · PELAJARI · TEMUKAN</span></div>
          </div>

          <div class="sq-lp-hero-stage" aria-label="Maskot kunang-kunang penjelajah dan koleksi alat sains" role="group">
            <div class="sq-lp-stage-halo"></div>
            <div class="sq-lp-stage-landscape"></div>
            <div class="sq-lp-stage-globe"><img src="${explorer('globe_stand.png')}" alt="" /></div>
            <div class="sq-lp-stage-mascot" data-lp-parallax="0.5"><img src="${character('maskot_kunang.png')}" alt="Maskot kunang-kunang SciQuest7" fetchpriority="high" /></div>
            <div class="sq-lp-stage-students" data-lp-parallax="0.28" aria-hidden="true">
              <img class="sq-lp-student sq-lp-student--boy" src="${studentBoy}" alt="" fetchpriority="high" />
              <img class="sq-lp-student sq-lp-student--girl" src="${studentGirl}" alt="" fetchpriority="high" />
              <span class="sq-lp-student-caption">MEET YOUR FELLOW EXPLORERS</span>
            </div>
            <div class="sq-lp-stage-note sq-lp-stage-note--top"><span class="sq-lp-note-number">FIELD NOTE 01</span><strong>Observe<br/>the wonder.</strong><span class="sq-lp-note-mark">✳</span></div>
            <div class="sq-lp-stage-note sq-lp-stage-note--bottom" data-lp-float><img src="${explorer('mikroskop.png')}" alt="" /><span><b>Look closer.</b><small>Setiap detail punya cerita.</small></span></div>
            <img class="sq-lp-stage-sticker sq-lp-stage-sticker--atom" src="${explorer('atom_stiker.png')}" alt="" />
            <img class="sq-lp-stage-sticker sq-lp-stage-sticker--leaf" src="${explorer('daun_pakis.png')}" alt="" />
            <span class="sq-lp-stage-caption">A LITTLE CURIOSITY GOES A LONG WAY</span>
          </div>
        </div>
        <a class="sq-lp-scroll-cue" href="#intro" aria-label="Gulir untuk mengenal SciQuest7"><span></span> SCROLL TO EXPLORE</a>
      </section>

      <section class="sq-lp-intro" id="intro" aria-labelledby="sq-lp-intro-title">
        <div class="sq-container sq-lp-intro-grid">
          <div class="sq-lp-intro-art" data-lp-reveal>
            <div class="sq-lp-intro-image"><img src="${explorer('buku_herbarium.png')}" alt="Buku herbarium berisi koleksi tumbuhan" loading="lazy" /></div>
            <img class="sq-lp-intro-sticker" src="${explorer('botol_spesimen.png')}" alt="" loading="lazy" />
            <span class="sq-lp-art-label">COLLECTION Nº 01 · NATURE STUDY</span>
          </div>
          <div class="sq-lp-intro-copy" data-lp-reveal>
            <p class="sq-lp-kicker">A SPACE TO WONDER</p>
            <h2 id="sq-lp-intro-title">Belajar bukan hanya membaca. <em>Ini tentang menemukan.</em></h2>
            <p>SciQuest7 mengajak siswa kelas VII mengenal IPA melalui materi visual, aktivitas interaktif, kuis, dan pengalaman bermain yang membuat konsep lebih dekat dengan kehidupan sehari-hari.</p>
            <div class="sq-lp-intro-stats"><div><strong>03</strong><span>TOPIK UTAMA</span></div><div><strong>08</strong><span>FORMAT TANTANGAN</span></div><div><strong>01</strong><span>DUNIA EKSPEDISI</span></div></div>
            <a href="/tentang" data-landing-link="/tentang" class="sq-lp-arrow-link">Kenali SciQuest7 <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>

      <section class="sq-lp-materials" id="materi" aria-labelledby="sq-lp-materials-title">
        <div class="sq-container">
          <div class="sq-lp-section-heading" data-lp-reveal>
            <div><p class="sq-lp-kicker">THE LEARNING COLLECTION · 01—03</p><h2 id="sq-lp-materials-title">Tiga dunia,<br/><em>banyak penemuan.</em></h2></div>
            <p>Mulai dari perubahan materi hingga kehidupan dan lingkungan. Pilih pintu eksplorasi yang ingin kamu buka.</p>
          </div>
          <div class="sq-lp-topic-grid">${materialCards()}</div>
          <div class="sq-lp-section-bottom"><span>SCIENCE IS EVERYWHERE</span><a href="/materi" data-landing-link="/materi">Buka semua materi <b aria-hidden="true">↗</b></a></div>
        </div>
      </section>

      <section class="sq-lp-world" id="game-experience" aria-labelledby="sq-lp-world-title">
        <div class="sq-container">
          <div class="sq-lp-world-heading" data-lp-reveal><p class="sq-lp-kicker">PLAY · DISCOVER · PROGRESS</p><h2 id="sq-lp-world-title">Sains juga bisa<br/><em>jadi petualangan.</em></h2><p>Belajar lewat tantangan atau menjelajahi dunia sains secara langsung. Kamu yang menentukan jalurnya.</p></div>
          <div class="sq-lp-world-grid">
            <article class="sq-lp-world-card sq-lp-world-card--map" data-lp-reveal>
              <div class="sq-lp-world-art"><span class="sq-lp-world-index">01 / MISSION</span><img src="${cartoon('pohon.png')}" alt="" loading="lazy" /><img class="sq-lp-world-accent" src="${explorer('planet_cincin.png')}" alt="" loading="lazy" /></div>
              <div class="sq-lp-world-copy"><p class="sq-lp-kicker">MISSION-BASED CHALLENGE</p><h3>Science Adventure Map</h3><p>Selesaikan misi di berbagai dunia, mainkan delapan jenis tantangan, dan kumpulkan XP serta bintang dari aktivitas yang berhasil kamu selesaikan.</p><a href="/login?returnTo=%2Ftantangan" data-landing-link="/login?returnTo=%2Ftantangan">Masuk ke Adventure Map <span>↗</span></a></div>
            </article>
            <article class="sq-lp-world-card sq-lp-world-card--expedition" data-lp-reveal>
              <div class="sq-lp-world-art"><span class="sq-lp-world-index">02 / FREE ROAM</span><img src="${character('maskot_kaca_pembesar.png')}" alt="" loading="lazy" /><img class="sq-lp-world-accent" src="${explorer('jurnal_kulit.png')}" alt="" loading="lazy" /></div>
              <div class="sq-lp-world-copy"><p class="sq-lp-kicker">OPEN WORLD EXPLORATION</p><h3>The Science Expedition</h3><p>Temui mentor, kumpulkan spesimen, lakukan eksperimen, dan bantu menjaga lingkungan dalam petualangan eksplorasi 2D.</p><a href="/login?returnTo=%2Fexpedition" data-landing-link="/login?returnTo=%2Fexpedition">Masuk ke Expedition <span>↗</span></a></div>
            </article>
          </div>
          <p class="sq-lp-world-note">Progres XP dan bintang berasal dari tantangan Science Adventure Map. The Science Expedition menyimpan progres eksplorasi dan laporan, tetapi belum memberikan XP.</p>
        </div>
      </section>

      <section class="sq-lp-final">
        <div class="sq-container sq-lp-final-inner" data-lp-reveal>
          <div><p class="sq-lp-kicker">YOUR NEXT DISCOVERY STARTS HERE</p><h2>Pertanyaan kecil.<br/><em>Penemuan besar.</em></h2><p>Siap memulai perjalanan sainsmu?</p><a href="/register" data-landing-link="/register" class="sq-lp-cta sq-lp-cta--light">Gabung dan mulai belajar <span>↗</span></a></div>
          <img src="${character('robot_melambai.png')}" alt="Robot maskot SciQuest7 sedang melambai" loading="lazy" />
          <span class="sq-lp-final-decoration" aria-hidden="true">S / 7</span>
        </div>
      </section>

      <footer class="sq-lp-footer">
        <div class="sq-container">
          <div class="sq-lp-footer-top"><a class="sq-lp-footer-brand" href="/" data-landing-link="/"><span>SQ</span><b>SciQuest7<small>JURNAL EKSPLORASI IPA</small></b></a><p>Ruang eksplorasi IPA untuk rasa ingin tahu tanpa batas.</p></div>
          <div class="sq-lp-footer-links"><div><b>EXPLORE</b><a href="/materi" data-landing-link="/materi">Materi</a><a href="/tantangan" data-landing-link="/tantangan">Tantangan</a><a href="/quiz" data-landing-link="/quiz">Quiz</a></div><div><b>ACCOUNT</b><a href="/login" data-landing-link="/login">Login</a><a href="/register" data-landing-link="/register">Daftar</a></div><div><b>SCIQUEST7</b><a href="/tentang" data-landing-link="/tentang">Tentang</a><a href="#hero">Kembali ke atas ↑</a></div></div>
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
      let observer;
      let motionContext;
      const revealItems = [...page.querySelectorAll('[data-lp-reveal]')];

      if (reducedMotion) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
      } else {
        try {
          page.classList.add('has-gsap-motion');
          gsap.registerPlugin(ScrollTrigger);
          motionContext = gsap.context(() => {
            const hero = page.querySelector('.sq-lp-hero');
            const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
            heroTimeline
              .from('.sq-lp-hero-copy > .sq-lp-kicker', { y: 24, autoAlpha: 0, duration: 0.65 })
              .from('.sq-lp-hero h1', { y: 38, autoAlpha: 0, duration: 0.85 }, '-=0.3')
              .from('.sq-lp-hero-description', { y: 22, autoAlpha: 0, duration: 0.65 }, '-=0.45')
              .from('.sq-lp-hero-actions > *', { y: 18, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, '-=0.35')
              .from('.sq-lp-stage-mascot', { y: 56, rotate: -7, scale: 0.92, autoAlpha: 0, duration: 1.05 }, '-=0.75')
              .from('.sq-lp-stage-students .sq-lp-student', { y: 46, rotate: 5, autoAlpha: 0, stagger: 0.14, duration: 0.8 }, '-=0.75')
              .from('.sq-lp-stage-globe', { y: -28, rotate: 15, autoAlpha: 0, duration: 0.85 }, '-=0.8')
              .from('.sq-lp-stage-note, .sq-lp-stage-sticker', { scale: 0.82, autoAlpha: 0, stagger: 0.08, duration: 0.55 }, '-=0.6');

            if (hero) {
              gsap.to('.sq-lp-stage-mascot', {
                y: -38, rotate: 3, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 }
              });
              gsap.to('.sq-lp-stage-students', {
                y: -24, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.2 }
              });
              gsap.to('.sq-lp-stage-globe', {
                y: 54, rotate: 22, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1.4 }
              });
            }

            revealItems.forEach((item) => {
              gsap.fromTo(item, { autoAlpha: 0, y: 42 }, {
                autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out',
                onStart: () => item.classList.add('is-visible'),
                scrollTrigger: { trigger: item, start: 'top 86%', once: true }
              });
            });

            gsap.from('.sq-lp-topic', {
              y: 72, rotate: (index) => index % 2 ? 2.5 : -2.5,
              autoAlpha: 0, stagger: 0.16, duration: 0.85, ease: 'power3.out',
              scrollTrigger: { trigger: '.sq-lp-topic-grid', start: 'top 82%', once: true }
            });
            gsap.from('.sq-lp-world-card', {
              x: (index) => index % 2 ? 64 : -64, rotate: (index) => index % 2 ? 1.5 : -1.5,
              autoAlpha: 0, stagger: 0.18, duration: 0.9, ease: 'power3.out',
              scrollTrigger: { trigger: '.sq-lp-world-grid', start: 'top 82%', once: true }
            });
            gsap.to('[data-lp-float]', {
              y: -12, rotate: -2, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut'
            });
            gsap.to('[data-lp-scroll-progress]', {
              scaleX: 1, ease: 'none',
              scrollTrigger: { trigger: page, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
            });

            if (window.matchMedia('(min-width: 1100px)').matches) {
              const introArt = page.querySelector('.sq-lp-intro-art');
              const introGrid = page.querySelector('.sq-lp-intro-grid');
              if (introArt && introGrid) {
                ScrollTrigger.create({
                  trigger: introGrid, start: 'top top+=118', end: 'bottom bottom-=40',
                  pin: introArt, pinSpacing: false, invalidateOnRefresh: true
                });
              }
            }
          }, page);
        } catch (error) {
          page.classList.remove('has-gsap-motion');
          console.warn('[SciQuest7] GSAP landing motion unavailable; using reveal fallback.', error);
          motionContext?.revert();
          motionContext = null;
        }
      }

      if (!motionContext && !reducedMotion && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver((entries, currentObserver) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              currentObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.14, rootMargin: '0px 0px -36px 0px' });
        revealItems.forEach((item) => observer.observe(item));
      } else if (!motionContext) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
      }

      const onClick = (event) => {
        const link = event.target.closest('[data-landing-link]');
        if (!link || !page.contains(link) || typeof navigate !== 'function') return;
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(link.dataset.landingLink);
      };
      page.addEventListener('click', onClick);
      return () => {
        observer?.disconnect();
        motionContext?.revert();
        page.classList.remove('has-gsap-motion');
        page.removeEventListener('click', onClick);
      };
    }
  };
}
