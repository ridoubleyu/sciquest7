/* =========================================================
   SCIQUEST 7
   HALAMAN DAFTAR MATERI

1. Import Components
2. Material Configuration
3. Page Header
4. Material Collection
5. Exploration Information
6. Page Renderer
7. Navigation Interaction
========================================================= */


/* =========================================================
1. IMPORT COMPONENTS
========================================================= */

import {
  createMaterialCard,
} from '../components/material-card.js';

import {
  createSectionHeading,
} from '../components/section-heading.js';

import {
  mountMaterialsCatalog,
  renderCatalogContainer,
} from '../features/pembelajaran/integrasi-backend.js';


/* =========================================================
02. MATERIAL CONFIGURATION
========================================================= */

const MATERIALS = [

  {
    id: 'zat-dan-perubahannya',

    number: '01',

    title: 'Zat dan Perubahannya',

    subtitle: 'Mengenal wujud dan perubahan zat',

    description:
      'Jelajahi dunia partikel, pahami berbagai wujud zat, dan temukan bagaimana materi berubah melalui suhu dan lingkungan.',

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
      'Amati keanekaragaman organisme, kenali karakteristiknya, dan pelajari bagaimana makhluk hidup dikelompokkan.',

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
      'Jelajahi berbagai ekosistem, kenali hubungan antarmakhluk hidup, dan pahami keseimbangan lingkungan.',

    path: '/materi/ekologi-dan-keanekaragaman-hayati',

    visual: 'ecosystem',

    theme: 'ekologi',

    category: 'LINGKUNGAN DAN EKOSISTEM',

    duration: 'Eksplorasi Interaktif',
  },

];


/* =========================================================
03. PAGE HEADER
========================================================= */

function renderMaterialHero() {

  return `

    <section
      class="sq-materials-hero sq-3d-scene"
      data-sq-materials-hero
    >

      <div
        class="sq-materials-hero-decoration"
        data-sq-parallax-layer="0.45"
      >

        <span class="sq-materials-orbit sq-materials-orbit--one sq-anim-orbit"></span>

        <span class="sq-materials-orbit sq-materials-orbit--two sq-anim-orbit-reverse"></span>

        <span class="sq-materials-glow sq-anim-breathe"></span>

      </div>


      <div class="sq-container">

        <div
          class="sq-materials-hero-content sq-stagger"
          data-sq-parallax-layer="0.2"
        >

          <span class="sq-materials-eyebrow sq-animate-up">

            RUANG EKSPLORASI IPA KELAS VII

          </span>


          <h1 class="sq-materials-title sq-animate-up">

            Temukan Dunia

            <span>Sains.</span>

          </h1>


          <p class="sq-materials-description sq-animate-up">

            Setiap fenomena memiliki cerita untuk dijelajahi.

            Pilih materi, amati, bereksperimen, dan temukan

            hal-hal menarik di sekitar kita.

          </p>


          <div class="sq-materials-hero-meta sq-animate-up">

            <span>

              <strong>03</strong>

              Dunia Pembelajaran

            </span>


            <span class="sq-materials-meta-divider"></span>


            <span>

              <strong>01</strong>

              Perjalanan Sains

            </span>

          </div>

        </div>

      </div>

    </section>

  `;

}


/* =========================================================
04. MATERIAL COLLECTION
========================================================= */

function renderMaterialCollection() {

  const heading = createSectionHeading({

    eyebrow: 'PILIH PERJALANANMU',

    title: 'Yuk, Pilih Materi!',

    description:
      'Tiga dunia pembelajaran dengan pengalaman eksplorasi yang berbeda. Temukan materi yang ingin kamu pelajari.',

    align: 'center',

    id: 'sq-material-list-heading',

  });


  const materialCards = MATERIALS

    .map((material) => createMaterialCard(material))

    .join('');


  return `

    <section
      class="sq-materials-collection"
      aria-labelledby="sq-material-list-heading"
    >

      <div class="sq-container">

        <div class="sq-reveal" data-sq-reveal>

          ${heading}

        </div>


        <div class="sq-home-material-grid sq-materials-grid sq-stagger">

          ${materialCards}

        </div>

        ${renderCatalogContainer()}

      </div>

    </section>

  `;

}


/* =========================================================
05. EXPLORATION INFORMATION
========================================================= */

function renderExplorationInformation() {

  return `

    <section class="sq-materials-discovery sq-3d-scene">

      <div class="sq-container">

        <div class="sq-materials-discovery-inner sq-surface-3d sq-reveal" data-sq-reveal>

          <div class="sq-materials-discovery-copy sq-stagger">

            <span class="sq-materials-discovery-eyebrow sq-animate-up">

              BELAJAR SAMBIL MENJELAJAH

            </span>


            <h2 class="sq-animate-up">

              Sains bukan hanya untuk dibaca,

              tetapi juga untuk ditemukan.

            </h2>


            <p class="sq-animate-up">

              Amati fenomena, coba simulasi interaktif,

              dan temukan hubungan antara konsep IPA

              dengan kehidupan sehari-hari.

            </p>

          </div>


          <div
            class="sq-materials-discovery-decoration sq-interactive"
            aria-hidden="true"
            data-sq-discovery-art
          >

            <span class="sq-discovery-circle sq-discovery-circle--one sq-anim-orbit"></span>

            <span class="sq-discovery-circle sq-discovery-circle--two sq-anim-orbit-reverse"></span>

            <span class="sq-discovery-circle sq-discovery-circle--three sq-anim-breathe"></span>

            <span class="sq-discovery-center sq-star-sparkle">✦</span>

          </div>

        </div>

      </div>

    </section>

  `;

}


/* =========================================================
06. PAGE RENDERER
========================================================= */

export function renderPage({ state, navigate }) {

  const pageHTML = `

    <div
      class="sq-page sq-materials-page sq-page-enter-depth"
      data-sq-materials-page
    >

      ${renderMaterialHero()}

      ${renderMaterialCollection()}

      ${renderExplorationInformation()}

    </div>

  `;


  return {

    html: pageHTML,


    mount({ outlet }) {

      if (!outlet) {

        return;

      }

      const heroEl = outlet.querySelector('[data-sq-materials-hero]');
      const discoveryEl = outlet.querySelector('[data-sq-discovery-art]');
      const revealEls = Array.from(outlet.querySelectorAll('[data-sq-reveal]'));
      const parallaxLayers = Array.from(outlet.querySelectorAll('[data-sq-parallax-layer]'));

      let rafId = null;
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;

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
          const depth = parseFloat(layer.dataset.sqParallaxLayer || '0.35');
          const moveX = (currentX * 20 * depth).toFixed(2);
          const moveY = (currentY * 16 * depth).toFixed(2);
          const rotY = (currentX * 5 * depth).toFixed(2);
          const rotX = (-currentY * 4 * depth).toFixed(2);

          layer.style.transform =
            `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });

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

      function handleDiscoveryClick(event) {
        const trigger = event.target.closest('[data-sq-discovery-art]');
        if (!trigger || !outlet.contains(trigger)) return;

        trigger.classList.remove('sq-button-pulse');
        void trigger.offsetWidth;
        trigger.classList.add('sq-button-pulse');
      }


      /* ================================================
07. NAVIGATION INTERACTION
      ================================================ */

      function handleMaterialNavigation(event) {

        const materialLink = event.target.closest(
          '[data-sq-material-link]'
        );


        if (!materialLink) {

          return;

        }


        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          materialLink.hasAttribute('download') ||
          materialLink.target === '_blank'
        ) {

          return;

        }


        event.preventDefault();


        const targetPath = materialLink.getAttribute(
          'data-sq-material-link'
        );


        if (!targetPath) {

          return;

        }


        if (typeof navigate === 'function') {

          navigate(targetPath);

        }

      }


      if (heroEl) {
        heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
        heroEl.addEventListener('pointerleave', handlePointerLeave);
      }

      outlet.addEventListener(
        'click',
        handleDiscoveryClick
      );

      outlet.addEventListener(
        'click',
        handleMaterialNavigation
      );

      const catalogCleanup = mountMaterialsCatalog(
        outlet.querySelector('[data-sq-material-api-catalog]'),
        MATERIALS,
        navigate
      );

      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(updateParallaxFrame);
      }


      /* ================================================
         ACTIVE MATERIAL RESET
      ================================================ */

      if (
        state &&
        typeof state.setActiveMaterial === 'function'
      ) {

        state.setActiveMaterial(null);

      }


      /* ================================================
         CLEANUP
      ================================================ */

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

        if (discoveryEl) {
          discoveryEl.classList.remove('sq-button-pulse');
        }

        outlet.removeEventListener(
          'click',
          handleDiscoveryClick
        );

        outlet.removeEventListener(
          'click',
          handleMaterialNavigation
        );

        catalogCleanup();

      };

    },

  };

}


/* =========================================================
   OPTIONAL DATA EXPORT
========================================================= */

export function getMaterials() {

  return MATERIALS.map((material) => ({
    ...material,
  }));

}


/* =========================================================
   END OF MATERIAL LIST PAGE
========================================================= */
