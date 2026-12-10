/* =========================================================
   SCIQUEST 7
   HOMEPAGE

1. Material Configuration
2. Hero Section
3. Science Visual Composition
4. Material Selection Section
5. Learning Invitation Section
6. Page Renderer
7. Homepage Interactions

   Architecture:
- Vanilla JavaScript
- Dynamic SPA Routing
- Modular UI Components
========================================================= */

import { createMaterialCard } from '../components/material-card.js';
import { createSectionHeading } from '../components/section-heading.js';
import { renderLandingPage as renderScienceLandingPage } from '../features/landing/landing-page.js';

export function renderLandingPage(context = {}) {
  return renderScienceLandingPage(context);
}

/* =========================================================
1. MATERIAL CONFIGURATION
========================================================= */

const HOME_MATERIALS = Object.freeze([

  {
    id: 'zat-dan-perubahannya',

    number: '01',

    title: 'Zat dan Perubahannya',

    subtitle: 'Mengenal wujud dan perubahan zat',

    description:
      'Jelajahi dunia partikel, pahami wujud zat, dan temukan bagaimana materi berubah melalui suhu dan lingkungan.',

    path: '/materi/zat-dan-perubahannya',

    visual: 'molecule',

    theme: 'zat',

    category: 'FISIKA DASAR',

    duration: 'Eksplorasi Interaktif',
  },

  {
    id: 'klasifikasi-makhluk-hidup',

    number: '02',

    title: 'Klasifikasi Makhluk Hidup',

    subtitle: 'Mengenal dan mengelompokkan makhluk hidup',

    description:
      'Amati keanekaragaman organisme, kenali ciri-cirinya, dan pelajari bagaimana makhluk hidup dikelompokkan.',

    path: '/materi/klasifikasi-makhluk-hidup',

    visual: 'organism',

    theme: 'klasifikasi',

    category: 'KEANEKARAGAMAN HAYATI',

    duration: 'Eksplorasi Interaktif',
  },

  {
    id: 'ekologi-dan-keanekaragaman-hayati',

    number: '03',

    title: 'Ekologi dan Keanekaragaman Hayati',

    subtitle: 'Mengenal hubungan makhluk hidup dan lingkungan',

    description:
      'Jelajahi ekosistem, kenali hubungan antarmakhluk hidup, dan pahami keseimbangan lingkungan.',

    path: '/materi/ekologi-dan-keanekaragaman-hayati',

    visual: 'ecosystem',

    theme: 'ekologi',

    category: 'LINGKUNGAN DAN EKOSISTEM',

    duration: 'Eksplorasi Interaktif',
  },

]);

/* =========================================================
02. HERO SECTION
========================================================= */

function renderHeroSection() {
  return `

    <section
      class="sq-home-hero sq-3d-scene"
      aria-labelledby="sq-home-title"
      data-sq-home-hero
    >

      <!-- Ambient Background -->

      <div
        class="sq-home-hero-background"
        aria-hidden="true"
        data-sq-parallax-layer="0.25"
      >

        <div class="sq-home-glow sq-home-glow--one sq-anim-breathe"></div>

        <div class="sq-home-glow sq-home-glow--two sq-anim-float"></div>

        <div class="sq-home-glow sq-home-glow--three sq-anim-breathe"></div>

        <div class="sq-particle-field">

          <span
            class="sq-particle sq-particle--small"
            style="top:18%;left:12%;animation-delay:-2s"
          ></span>

          <span
            class="sq-particle sq-particle--medium"
            style="top:65%;left:20%;animation-delay:-4s"
          ></span>

          <span
            class="sq-particle"
            style="top:32%;left:86%;animation-delay:-3s"
          ></span>

          <span
            class="sq-particle sq-particle--small"
            style="top:78%;left:74%;animation-delay:-5s"
          ></span>

          <span
            class="sq-particle sq-particle--medium"
            style="top:24%;left:52%;animation-delay:-1.5s"
          ></span>

          <span
            class="sq-particle sq-particle--small"
            style="top:84%;left:42%;animation-delay:-6s"
          ></span>

        </div>

      </div>


      <div class="sq-container sq-home-hero-inner">

        <!-- Hero Copy -->

        <div class="sq-home-hero-copy sq-stagger">

          <div
            class="sq-home-intro sq-animate-up"
          >

            <span class="sq-home-intro-line"></span>

            <span>
              RUANG EKSPLORASI IPA KELAS VII
            </span>

          </div>


          <h1
            class="sq-home-title sq-animate-up"
            id="sq-home-title"
          >

            <span class="sq-home-title-line">
              SciQuest
            </span>

            <span class="sq-home-title-number">
              7<span class="sq-home-title-period">.</span>
            </span>

          </h1>


          <div class="sq-home-heading-accent">

            <span></span>

            <span></span>

            <span></span>

          </div>


          <h2 class="sq-home-subtitle sq-animate-up">

            Sains lebih dekat,
            <span>keajaiban lebih banyak.</span>

          </h2>


          <p class="sq-home-description sq-animate-up">

            Jelajahi dunia IPA dan temukan hal-hal menarik
            di sekitar kita. Amati, bereksperimen, dan
            temukan pengetahuan baru melalui pengalaman
            belajar yang interaktif.

          </p>


          <!-- Hero Actions -->

          <div class="sq-home-actions sq-animate-up">

            <a
              href="/materi"
              class="sq-button sq-button-primary sq-button-lg sq-shimmer-host"
              data-sq-home-navigate="/materi"
            >

              <span>Jelajahi Materi</span>

              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >

                <path
                  d="M5 12H19M12 5L19 12L12 19"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />

              </svg>

            </a>


            <a
              href="/quiz"
              class="sq-button sq-button-ghost sq-button-lg"
              data-sq-home-navigate="/quiz"
            >

              Coba Quiz

              <span aria-hidden="true">↗</span>

            </a>

          </div>


          <!-- Hero Footnote -->

          <div class="sq-home-meta">

            <span class="sq-home-meta-dot sq-glow-beacon"></span>

            <span>
              Belajar, bereksplorasi, dan temukan hal baru.
            </span>

          </div>

        </div>


        <!-- Hero Science Visual -->

        <div
          class="sq-home-hero-art sq-3d-scene"
          aria-hidden="true"
          data-sq-parallax-layer="0.7"
        >

          <div class="sq-home-art-orbit sq-home-art-orbit--outer sq-anim-orbit">
          </div>

          <div class="sq-home-art-orbit sq-home-art-orbit--middle sq-anim-orbit-reverse">
          </div>

          <div class="sq-home-art-orbit sq-home-art-orbit--inner sq-anim-orbit">
          </div>


          <!-- Main Molecular Structure -->

          <div
            class="sq-home-molecule sq-molecule sq-float sq-interactive"
            data-sq-hero-molecule
          >

            <svg
              class="sq-home-molecule-svg"
              viewBox="0 0 520 520"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >

              <defs>

                <radialGradient
                  id="sqSphereMain"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(195 155) rotate(48) scale(180)"
                >

                  <stop stop-color="#FFFFFF"/>

                  <stop
                    offset="0.35"
                    stop-color="#DAD1FF"
                  />

                  <stop
                    offset="0.72"
                    stop-color="#9D91D8"
                  />

                  <stop
                    offset="1"
                    stop-color="#7186CE"
                  />

                </radialGradient>


                <radialGradient
                  id="sqSphereBlue"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(360 280) rotate(45) scale(100)"
                >

                  <stop stop-color="#FFFFFF"/>

                  <stop
                    offset="0.6"
                    stop-color="#A7DFF1"
                  />

                  <stop
                    offset="1"
                    stop-color="#77B5D6"
                  />

                </radialGradient>


                <filter
                  id="sqMoleculeShadow"
                  x="30"
                  y="30"
                  width="460"
                  height="460"
                  filterUnits="userSpaceOnUse"
                >

                  <feGaussianBlur
                    stdDeviation="16"
                    result="blur"
                  />

                  <feMerge>
                    <feMergeNode in="blur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>

                </filter>


                <linearGradient
                  id="sqOrbitStroke"
                  x1="70"
                  y1="80"
                  x2="440"
                  y2="430"
                  gradientUnits="userSpaceOnUse"
                >

                  <stop stop-color="#BDAEF0"/>

                  <stop
                    offset="0.5"
                    stop-color="#82BCD9"
                  />

                  <stop
                    offset="1"
                    stop-color="#E0D9F9"
                  />

                </linearGradient>

              </defs>


              <!-- Orbital Rings -->

              <ellipse
                cx="260"
                cy="260"
                rx="200"
                ry="90"
                transform="rotate(-35 260 260)"
                stroke="url(#sqOrbitStroke)"
                stroke-width="1.5"
                stroke-opacity=".6"
              />

              <ellipse
                cx="260"
                cy="260"
                rx="200"
                ry="90"
                transform="rotate(35 260 260)"
                stroke="url(#sqOrbitStroke)"
                stroke-width="1.5"
                stroke-opacity=".48"
              />

              <ellipse
                cx="260"
                cy="260"
                rx="168"
                ry="65"
                transform="rotate(90 260 260)"
                stroke="#A99CDF"
                stroke-width="1"
                stroke-opacity=".42"
              />


              <!-- Molecular Bonds -->

              <path
                d="M150 155L260 260L365 160"
                stroke="#A29BCE"
                stroke-width="13"
                stroke-linecap="round"
                stroke-opacity=".48"
              />

              <path
                d="M260 260L350 365"
                stroke="#8FBAD2"
                stroke-width="11"
                stroke-linecap="round"
                stroke-opacity=".6"
              />

              <path
                d="M150 155L130 340"
                stroke="#B5A9DC"
                stroke-width="9"
                stroke-linecap="round"
                stroke-opacity=".5"
              />


              <!-- Main Sphere -->

              <circle
                cx="260"
                cy="260"
                r="83"
                fill="url(#sqSphereMain)"
                filter="url(#sqMoleculeShadow)"
              />

              <circle
                cx="230"
                cy="228"
                r="27"
                fill="#FFFFFF"
                fill-opacity=".38"
              />


              <!-- Upper Sphere -->

              <circle
                cx="150"
                cy="155"
                r="45"
                fill="url(#sqSphereBlue)"
              />

              <circle
                cx="136"
                cy="140"
                r="13"
                fill="#FFFFFF"
                fill-opacity=".45"
              />


              <!-- Right Sphere -->

              <circle
                cx="365"
                cy="160"
                r="38"
                fill="#B6A7E7"
              />

              <circle
                cx="352"
                cy="146"
                r="12"
                fill="#FFFFFF"
                fill-opacity=".5"
              />


              <!-- Lower Sphere -->

              <circle
                cx="350"
                cy="365"
                r="34"
                fill="url(#sqSphereBlue)"
              />

              <circle
                cx="339"
                cy="353"
                r="10"
                fill="#FFFFFF"
                fill-opacity=".5"
              />


              <!-- Small Satellite -->

              <circle
                cx="130"
                cy="340"
                r="17"
                fill="#D4C8F3"
              />

              <circle
                cx="124"
                cy="334"
                r="5"
                fill="#FFFFFF"
                fill-opacity=".55"
              />


              <!-- Small Scientific Particles -->

              <circle
                cx="425"
                cy="273"
                r="6"
                fill="#89C8DE"
              />

              <circle
                cx="91"
                cy="238"
                r="5"
                fill="#A79CDA"
              />

              <circle
                cx="278"
                cy="75"
                r="6"
                fill="#B8A7E9"
              />

              <circle
                cx="415"
                cy="393"
                r="4"
                fill="#9DD5DD"
              />

              <circle
                cx="78"
                cy="390"
                r="4"
                fill="#A7A0D5"
              />

            </svg>

          </div>


          <!-- Floating Information Cards -->

          <button
            type="button"
            class="sq-home-float-note sq-home-float-note--top sq-float-gentle sq-interactive"
            data-sq-hero-note="Amati"
          >

            <span class="sq-home-note-symbol sq-star-sparkle">✳</span>

            <span>
              <strong>Amati</strong>
              <small>Fenomena sains</small>
            </span>

          </button>


          <button
            type="button"
            class="sq-home-float-note sq-home-float-note--bottom sq-float-gentle sq-float-delay-2 sq-interactive"
            data-sq-hero-note="Eksplorasi"
          >

            <span class="sq-home-note-symbol sq-star-sparkle">✧</span>

            <span>
              <strong>Eksplorasi</strong>
              <small>Temukan pengetahuan</small>
            </span>

          </button>

        </div>

      </div>


      <!-- Scroll Indicator -->

      <a
        href="#pilih-materi"
        class="sq-home-scroll"
        aria-label="Gulir ke bagian pemilihan materi"
      >

        <span class="sq-home-scroll-line"></span>

        <span>Jelajahi lebih lanjut</span>

      </a>

    </section>

  `;
}

/* =========================================================
03. MATERIAL SELECTION SECTION
========================================================= */

function renderMaterialSection() {
  const sectionHeading = createSectionHeading({

    eyebrow: 'TEMUKAN DUNIA BARU',

    title: 'Yuk, Pilih Materi!',

    description:
      'Setiap materi memiliki cerita, fenomena, dan pengalaman eksplorasi yang berbeda. Mulai perjalanan sainsmu dari sini.',

    align: 'center',

  });

  const materialCards = HOME_MATERIALS
    .map((material) => createMaterialCard(material))
    .join('');

  return `

    <section
      class="sq-section sq-home-material-section"
      aria-labelledby="sq-material-heading"
      id="pilih-materi"
    >

      <div class="sq-container">


        <!-- Section Introduction -->

        <div class="sq-home-section-heading sq-reveal" data-sq-reveal>

          ${sectionHeading}

        </div>


        <!-- Material Cards -->

        <div class="sq-material-grid sq-home-material-grid sq-stagger" data-sq-home-cards>

          ${materialCards}

        </div>


        <!-- Material Section Footer -->

        <div class="sq-home-material-footer sq-reveal" data-sq-reveal>

          <span class="sq-home-material-footer-text">

            Mulai dari satu rasa ingin tahu,
            temukan banyak pengetahuan.

          </span>

          <a
            href="/materi"
            class="sq-home-text-link"
            data-sq-home-navigate="/materi"
          >

            Lihat Semua Materi

            <span aria-hidden="true">→</span>

          </a>

        </div>

      </div>

    </section>

  `;
}

/* =========================================================
04. LEARNING INVITATION SECTION
========================================================= */

function renderExplorationSection() {
  return `

    <section
      class="sq-section sq-section--sm sq-home-exploration"
      aria-label="Ajakan eksplorasi"
    >

      <div class="sq-container">

        <div class="sq-home-exploration-inner sq-surface-3d">


          <div class="sq-home-exploration-content sq-stagger">

            <span class="sq-eyebrow">

              <span aria-hidden="true">✦</span>

              SAATNYA MENJELAJAH

            </span>


            <h2 class="sq-home-exploration-title">

              Setiap pertanyaan membuka
              <span>penemuan baru.</span>

            </h2>


            <p class="sq-home-exploration-description">

              Uji rasa ingin tahumu, temukan jawaban,
              dan lihat seberapa jauh kamu telah menjelajahi
              dunia IPA.

            </p>


            <a
              href="/quiz"
              class="sq-button sq-button-primary sq-shimmer-host"
              data-sq-home-navigate="/quiz"
            >

              Mulai Tantangan

              <span aria-hidden="true">↗</span>

            </a>

          </div>


          <div
            class="sq-home-exploration-art sq-3d-scene"
            aria-hidden="true"
          >

            <div
              class="sq-home-exploration-orbit sq-anim-orbit sq-interactive"
              data-sq-exploration-orbit
            >

              <div class="sq-home-exploration-center sq-anim-breathe">
                <span>?</span>
              </div>

              <span class="sq-home-orbit-dot sq-home-orbit-dot--one">
                ✦
              </span>

              <span class="sq-home-orbit-dot sq-home-orbit-dot--two">
                ✧
              </span>

              <span class="sq-home-orbit-dot sq-home-orbit-dot--three">
                +
              </span>

            </div>

          </div>


        </div>

      </div>

    </section>

  `;
}

/* =========================================================
05. HOMEPAGE RENDERER
========================================================= */

export function renderPage({ state, navigate }) {
  return {

    html: `

      <div
        class="sq-page sq-page--home sq-page-enter-depth"
        data-sq-home
      >

        ${renderHeroSection()}

        ${renderMaterialSection()}

        ${renderExplorationSection()}

      </div>

    `,

    /* -----------------------------------------------------
       HOMEPAGE INTERACTIONS
    ----------------------------------------------------- */

    mount({ outlet }) {
      if (!outlet) {
        return;
      }

      const heroEl = outlet.querySelector('[data-sq-home-hero]');
      const moleculeEl = outlet.querySelector('[data-sq-hero-molecule]');
      const orbitEl = outlet.querySelector('[data-sq-exploration-orbit]');
      const revealEls = Array.from(outlet.querySelectorAll('[data-sq-reveal]'));
      const parallaxLayers = Array.from(outlet.querySelectorAll('[data-sq-parallax-layer]'));

      let rafId = null;
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let spinBoost = 0;

      // Scroll reveal observer with safe fallback
      const observer = typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-visible');
                  observer.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.12 }
          )
        : null;

      revealEls.forEach((el) => {
        if (observer) {
          observer.observe(el);
        } else {
          el.classList.add('is-visible');
        }
      });

      function updateParallaxFrame() {
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;

        parallaxLayers.forEach((layer) => {
          const depth = parseFloat(layer.dataset.sqParallaxLayer || '0.4');
          const moveX = (currentX * 22 * depth).toFixed(2);
          const moveY = (currentY * 18 * depth).toFixed(2);
          const rotY = (currentX * 6 * depth).toFixed(2);
          const rotX = (-currentY * 5 * depth).toFixed(2);

          layer.style.transform =
            `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });

        if (moleculeEl) {
          const molX = (currentX * 16).toFixed(2);
          const molY = (currentY * 14).toFixed(2);
          const molRot = (currentX * 10 + spinBoost).toFixed(2);

          moleculeEl.style.transform =
            `translate3d(${molX}px, ${molY}px, 18px) rotate(${molRot}deg)`;
        }

        rafId = window.requestAnimationFrame(updateParallaxFrame);
      }

      function handlePointerMove(event) {
        if (!heroEl) return;
        const rect = heroEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;

        targetX = Math.max(-1, Math.min(1, normX));
        targetY = Math.max(-1, Math.min(1, normY));
      }

      function handlePointerLeave() {
        targetX = 0;
        targetY = 0;
      }

      function handleInteractiveClick(event) {
        const moleculeTrigger = event.target.closest('[data-sq-hero-molecule]');
        if (moleculeTrigger && outlet.contains(moleculeTrigger)) {
          spinBoost += 45;
          moleculeTrigger.classList.remove('sq-animate-pop');
          void moleculeTrigger.offsetWidth;
          moleculeTrigger.classList.add('sq-animate-pop');
          return;
        }

        const noteTrigger = event.target.closest('[data-sq-hero-note]');
        if (noteTrigger && outlet.contains(noteTrigger)) {
          noteTrigger.classList.remove('sq-button-pulse');
          void noteTrigger.offsetWidth;
          noteTrigger.classList.add('sq-button-pulse');
          const targetSection = outlet.querySelector('#pilih-materi');
          if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }

        const orbitTrigger = event.target.closest('[data-sq-exploration-orbit]');
        if (orbitTrigger && outlet.contains(orbitTrigger)) {
          orbitTrigger.classList.remove('sq-shake');
          void orbitTrigger.offsetWidth;
          orbitTrigger.classList.add('sq-button-pulse');
        }
      }

      // Handle all internal homepage links.
      function handleHomeNavigation(event) {
        const link = event.target.closest(
          '[data-sq-home-navigate], [data-sq-material-link]'
        );

        if (!link || !outlet.contains(link)) {
          return;
        }

        // Preserve modified clicks and native browser behavior.
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          link.hasAttribute('download') ||
          link.target === '_blank'
        ) {
          return;
        }

        const targetPath =
          link.dataset.sqHomeNavigate ||
          link.dataset.sqMaterialLink ||
          link.getAttribute('href');

        if (
          !targetPath ||
          !targetPath.startsWith('/') ||
          targetPath.startsWith('//')
        ) {
          return;
        }

        event.preventDefault();

        // Reset active material when returning to
        // general pages such as Materi or Quiz.
        if (
          targetPath === '/materi' &&
          state &&
          typeof state.setActiveMaterial === 'function'
        ) {
          state.setActiveMaterial(null);
        }

        // Navigate without full page reload.
        if (typeof navigate === 'function') {
          navigate(targetPath);
        } else {
          console.error(
            'SciQuest 7: Fungsi navigasi tidak tersedia.'
          );
        }
      }

      if (heroEl) {
        heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
        heroEl.addEventListener('pointerleave', handlePointerLeave);
      }

      outlet.addEventListener('click', handleInteractiveClick);
      outlet.addEventListener('click', handleHomeNavigation);

      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(updateParallaxFrame);
      }

      // Return cleanup function for router lifecycle.
      return () => {
        if (rafId && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
        if (observer) {
          observer.disconnect();
        }
        if (heroEl) {
          heroEl.removeEventListener('pointermove', handlePointerMove);
          heroEl.removeEventListener('pointerleave', handlePointerLeave);
        }
        if (orbitEl) {
          orbitEl.classList.remove('sq-button-pulse');
        }
        outlet.removeEventListener('click', handleInteractiveClick);
        outlet.removeEventListener('click', handleHomeNavigation);
      };
    },

  };
}

/* =========================================================
   END OF SCIQUEST 7 HOMEPAGE
========================================================= */
