/* =========================================================
   SCIQUEST 7
   MATERI: ZAT DAN PERUBAHANNYA

1. Import Learning Features
2. Page Introduction
3. Learning Objectives
4. Main Laboratory Section
5. Phase Change Section
6. Science Facts Section
7. Page Renderer
8. Feature Mounting
========================================================= */


/* =========================================================
1. IMPORT LEARNING FEATURES
========================================================= */

import {
  createStateSimulator,
} from '../../features/zat/simulator-wujud.js';

import {
  createTemperatureControl,
} from '../../features/zat/kontrol-suhu.js';

import {
  createPhaseChangeExplorer,
} from '../../features/zat/perubahan-wujud.js';

import {
  createFactHotspots,
} from '../../features/zat/hotspot-fakta.js';

import {
  mountChapterLearning,
  renderChapterContainer,
} from '../../features/pembelajaran/integrasi-backend.js';
import { mountFeature } from '../../features/pembelajaran/mount-feature.js';
import { isAuthenticated } from '../../services/auth-service.js';
import '../../styles/zat-science-lab.css';


/* =========================================================
02. PAGE INTRODUCTION
========================================================= */

function renderZatHero() {

  return `

    <section
      class="sq-zat-hero sq-3d-scene"
      data-sq-zat-hero
    >

      <div
        class="sq-zat-hero-background"
        data-sq-parallax-layer="0.45"
      >

        <span class="sq-zat-hero-glow sq-zat-hero-glow--one sq-anim-breathe"></span>

        <span class="sq-zat-hero-glow sq-zat-hero-glow--two sq-anim-breathe sq-float-delay-2"></span>

        <span class="sq-zat-hero-orbit sq-zat-hero-orbit--one sq-anim-orbit"></span>

        <span class="sq-zat-hero-orbit sq-zat-hero-orbit--two sq-anim-orbit-reverse"></span>

      </div>


      <div class="sq-container">

        <div class="sq-zat-breadcrumb sq-animate-up">

          <a href="/" data-sq-zat-navigation="/">Beranda</a>

          <span aria-hidden="true">/</span>

          <a href="/materi" data-sq-zat-navigation="/materi">
            Materi
          </a>

          <span aria-hidden="true">/</span>

          <span aria-current="page">
            Zat dan Perubahannya
          </span>

        </div>


        <div
          class="sq-zat-hero-content"
          data-sq-parallax-layer="0.2"
        >

          <div class="sq-zat-hero-copy sq-stagger">

            <span class="sq-zat-eyebrow sq-animate-up">

              SCIENCE EXPLORATION · VOL. 01

            </span>


            <h1 class="sq-zat-hero-title sq-animate-up">

              Zat dan

              <span>Perubahannya.</span>

            </h1>


            <p class="sq-zat-hero-subtitle sq-animate-up">

              Mengenal wujud dan perubahan zat

            </p>


            <p class="sq-zat-hero-description sq-animate-up">

              Pernah bertanya mengapa es bisa mencair?

              Bagaimana air berubah menjadi uap?

              Jelajahi dunia partikel dan temukan bagaimana

              suhu serta energi memengaruhi wujud suatu zat.

            </p>


            <div class="sq-zat-hero-meta sq-animate-up" aria-label="Informasi bab">
              <span>IPA &middot; KELAS VII</span>
              <span>JURNAL EKSPLORASI 01</span>
            </div>

            <div class="sq-zat-hero-actions sq-animate-up">
              <a href="#sq-chapter-learning" class="sq-zat-start-button sq-interactive sq-interactive-ripple" data-sq-zat-scroll="sq-chapter-learning">
                Mulai Eksplorasi <span aria-hidden="true">&darr;</span>
              </a>
              <a href="#sq-chapter-learning" class="sq-zat-secondary-button" data-sq-zat-scroll="sq-chapter-learning">Lihat Submateri</a>
            </div>

          </div>


          <div
            class="sq-zat-hero-visual sq-3d-card"
            aria-hidden="true"
            data-sq-zat-glass-stage
          >

            <div class="sq-zat-hero-glass sq-surface-3d sq-3d-depth-2">

              <div class="sq-zat-hero-glass-inner">

                <svg class="sq-zat-molecular-map" viewBox="0 0 420 330" role="presentation" focusable="false">
                  <ellipse class="sq-zat-molecule-orbit sq-zat-molecule-orbit--one" cx="210" cy="164" rx="158" ry="78" />
                  <ellipse class="sq-zat-molecule-orbit sq-zat-molecule-orbit--two" cx="210" cy="164" rx="132" ry="58" />
                  <path class="sq-zat-molecule-bond" d="M92 207 151 141 212 180 275 105 333 153M151 141l4 91 57-52 61 73 60-100" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--cyan" cx="92" cy="207" r="8" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--violet" cx="151" cy="141" r="11" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--warm" cx="155" cy="232" r="7" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--cyan" cx="212" cy="180" r="13" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--violet" cx="275" cy="105" r="8" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--cyan" cx="276" cy="253" r="10" />
                  <circle class="sq-zat-molecule-node sq-zat-molecule-node--warm" cx="333" cy="153" r="7" />
                </svg>

                <span class="sq-zat-liquid-surface" aria-hidden="true"></span>

                <span class="sq-zat-hero-particle particle-one sq-floating-particle"></span>

                <span class="sq-zat-hero-particle particle-two sq-floating-particle sq-float-delay-1"></span>

                <span class="sq-zat-hero-particle particle-three sq-floating-particle sq-float-delay-2"></span>

                <span class="sq-zat-hero-particle particle-four sq-floating-particle sq-float-delay-3"></span>

                <span class="sq-zat-hero-particle particle-five sq-floating-particle sq-float-delay-1"></span>

                <span class="sq-zat-hero-particle particle-six sq-floating-particle sq-float-delay-2"></span>

                <span class="sq-zat-hero-particle particle-seven sq-floating-particle sq-float-delay-3"></span>

                <span class="sq-zat-hero-particle particle-eight sq-floating-particle sq-float-delay-1"></span>

                <span class="sq-zat-hero-particle particle-nine sq-floating-particle sq-float-delay-2"></span>

              </div>

            </div>


            <div class="sq-zat-hero-label sq-zat-hero-label--top sq-3d-depth-3 sq-float-gentle">

              <span class="sq-zat-label-dot sq-glow-beacon"></span>

              PARTICLE INTERACTION

            </div>


            <div class="sq-zat-hero-label sq-zat-hero-label--bottom sq-3d-depth-3 sq-float-gentle sq-float-delay-2">

              <span aria-hidden="true">°C</span>

              THERMAL ENERGY

            </div>

            <div class="sq-zat-hero-readout sq-float-gentle">
              <span>MATTER / 001</span>
              <strong><i></i> EXPERIMENT LIVE</strong>
            </div>

            <div class="sq-zat-hero-scale" aria-hidden="true">
              <span>150°</span><i></i><i></i><i></i><i></i><span>−20°</span>
            </div>

            ${renderMatterTransition()}

          </div>

        </div>

      </div>

    </section>

  `;

}


/* =========================================================
03. LEARNING OBJECTIVES
========================================================= */

function renderLearningObjectives() {

  return `

    <section class="sq-zat-objectives sq-3d-scene">

      <div class="sq-container">

        <div class="sq-zat-objectives-heading sq-reveal sq-stagger" data-sq-reveal>

          <span class="sq-zat-eyebrow sq-animate-up">

            SEBELUM MULAI

          </span>


          <h2 class="sq-animate-up">

            Apa yang akan kamu pelajari?

          </h2>


          <p class="sq-animate-up">

            Setelah menyelesaikan eksplorasi ini,

            kamu diharapkan mampu memahami beberapa konsep berikut.

          </p>

        </div>


        <div class="sq-zat-objectives-grid sq-stagger sq-reveal" data-sq-reveal>

          <article class="sq-zat-objective-card sq-3d-card sq-interactive">

            <span class="sq-zat-objective-number sq-3d-depth-1">01</span>

            <div class="sq-zat-objective-icon sq-3d-depth-2 sq-float-gentle" aria-hidden="true">

              ◈

            </div>

            <h3 class="sq-3d-depth-1">Wujud Zat</h3>

            <p class="sq-3d-depth-1">

              Mengenali karakteristik zat padat,

              cair, dan gas berdasarkan susunan partikelnya.

            </p>

          </article>


          <article class="sq-zat-objective-card sq-3d-card sq-interactive">

            <span class="sq-zat-objective-number sq-3d-depth-1">02</span>

            <div class="sq-zat-objective-icon sq-3d-depth-2 sq-float-gentle sq-float-delay-1" aria-hidden="true">

              ◉

            </div>

            <h3 class="sq-3d-depth-1">Pengaruh Suhu</h3>

            <p class="sq-3d-depth-1">

              Memahami hubungan antara suhu,

              energi, dan gerakan partikel.

            </p>

          </article>


          <article class="sq-zat-objective-card sq-3d-card sq-interactive">

            <span class="sq-zat-objective-number sq-3d-depth-1">03</span>

            <div class="sq-zat-objective-icon sq-3d-depth-2 sq-float-gentle sq-float-delay-2" aria-hidden="true">

              ⇌

            </div>

            <h3 class="sq-3d-depth-1">Perubahan Wujud</h3>

            <p class="sq-3d-depth-1">

              Membedakan berbagai proses perubahan

              wujud zat dalam kehidupan sehari-hari.

            </p>

          </article>

        </div>

      </div>

    </section>

  `;

}


function renderLearningMethods() {
  const methods = [
    ['01', 'Materi interaktif', 'Baca catatan bab dan submateri yang tersusun dari data SciQuest7.', 'lesson', 'sq-chapter-learning'],
    ['02', 'Video pembelajaran', 'Tonton video pendamping pada halaman setiap submateri.', 'video', 'sq-chapter-learning'],
    ['03', 'Visualisasi konsep', 'Amati model partikel dan alur perubahan wujud zat.', 'visual', 'sq-zat-phase-section'],
    ['04', 'Simulasi eksperimen', 'Atur suhu dan lihat perubahan gerak partikel secara langsung.', 'experiment', 'sq-zat-laboratory'],
    ['05', 'Catatan materi', 'Baca kembali penjelasan dan submateri yang dimuat dari server.', 'notes', 'sq-chapter-learning']
  ];
  return `
    <section class="sq-zat-methods" aria-labelledby="sq-zat-methods-title">
      <div class="sq-container">
        <header class="sq-zat-methods-heading">
          <span class="sq-zat-eyebrow">SCIENCE EXPLORATION INDEX</span>
          <h2 id="sq-zat-methods-title">Observe. Experiment. Discover.</h2>
          <p>Pelajari zat melalui catatan materi, video pembelajaran, visualisasi konsep, dan simulasi eksperimen.</p>
        </header>
        <div class="sq-zat-methods-grid">
          ${methods.map(([number, title, description, icon, target]) => `
            <article class="sq-zat-method-card" data-method="${icon}">
              <a class="sq-zat-method-card-link" href="${target.startsWith('/') ? target : `#${target}`}" ${target.startsWith('/') ? `data-sq-zat-navigation="${target}"` : `data-sq-zat-scroll="${target}"`} aria-label="${title}, jelajahi bagian materi">
                <span class="sq-zat-method-art" aria-hidden="true"><span class="sq-zat-method-icon sq-zat-method-icon--${icon}"></span><span class="sq-zat-method-index">${number}</span></span>
                <span class="sq-zat-method-number">METHOD / ${number}</span>
                <strong>${title}</strong>
                <span class="sq-zat-method-description">${description}</span>
                <span class="sq-zat-method-link">Lihat bagian materi <b aria-hidden="true">&#8599;</b></span>
              </a>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}


function renderMatterTransition() {
  return `
    <aside class="sq-zat-discover-card" aria-label="Discover the World of Matter, tiga submateri">
      <span class="sq-zat-discover-mark" aria-hidden="true">M</span>
      <span class="sq-zat-discover-copy">
        <small>THE WORLD OF MATTER · 01—03</small>
        <strong>Discover the <em>World of Matter</em></strong>
        <span>Tiga catatan eksplorasi untuk memahami zat di sekitar kita.</span>
      </span>
      <span class="sq-zat-discover-index">M / 01</span>
    </aside>
  `;
}


/* =========================================================
04. MAIN LABORATORY SECTION
========================================================= */

function renderLaboratorySection(simulator, temperatureControl) {

  return `

    <section
      class="sq-zat-laboratory sq-3d-scene"
      id="sq-zat-laboratory"
    >

      <div class="sq-container">

        <div class="sq-zat-section-heading sq-reveal sq-stagger" data-sq-reveal>

          <span class="sq-zat-eyebrow sq-animate-up">

            LABORATORIUM INTERAKTIF

          </span>


          <h2 class="sq-animate-up">

            Amati dunia partikel.

          </h2>


          <p class="sq-animate-up">

            Setiap zat tersusun atas partikel yang terus bergerak.

            Perhatikan bagaimana susunannya berbeda pada setiap wujud zat.

          </p>

        </div>


        <div class="sq-zat-laboratory-layout sq-reveal" data-sq-reveal>

          <div class="sq-zat-simulator-panel sq-surface-3d">

            <div class="sq-zat-panel-header">

              <div>

                <span class="sq-zat-panel-index">

                  SIMULASI 01

                </span>


                <h3>Struktur Partikel Zat</h3>

              </div>


              <span class="sq-zat-live-indicator">

                <span class="sq-glow-beacon"></span>

                INTERAKTIF

              </span>

            </div>


            <div
              class="sq-zat-simulator-container"
              data-sq-zat-simulator
            >

              ${simulator.html}

            </div>


            <div class="sq-zat-simulator-caption">

              <span class="sq-zat-caption-icon sq-star-sparkle" aria-hidden="true">
                ✦
              </span>

              Amati jarak, susunan, dan gerakan partikel.

            </div>

          </div>


          <aside class="sq-zat-temperature-panel sq-surface-3d">

            <div class="sq-zat-panel-header">

              <div>

                <span class="sq-zat-panel-index">

                  KONTROL 01

                </span>


                <h3>Atur Suhu</h3>

              </div>

            </div>


            <p class="sq-zat-temperature-intro">

              Naikkan atau turunkan suhu untuk melihat

              bagaimana energi memengaruhi gerakan partikel.

            </p>


            <div
              class="sq-zat-temperature-container"
              data-sq-zat-temperature
            >

              ${temperatureControl.html}

            </div>


            <div class="sq-zat-temperature-note">

              <span aria-hidden="true">ⓘ</span>

              Perubahan suhu dapat menyebabkan zat mengalami

              perubahan wujud.

            </div>

          </aside>

        </div>

      </div>

    </section>

  `;

}


/* =========================================================
05. PHASE CHANGE SECTION
========================================================= */

function renderPhaseChangeSection(phaseExplorer) {

  return `

    <section class="sq-zat-phase-section" id="sq-zat-phase-section">

      <div class="sq-container">

        <div class="sq-zat-section-heading sq-reveal sq-stagger" data-sq-reveal>

          <span class="sq-zat-eyebrow sq-animate-up">

            JELAJAHI PERUBAHAN WUJUD

          </span>


          <h2 class="sq-animate-up">

            Satu zat, berbagai perubahan.

          </h2>


          <p class="sq-animate-up">

            Perubahan suhu dan kondisi lingkungan dapat

            menyebabkan suatu zat berubah dari satu wujud

            ke wujud lainnya.

          </p>

        </div>


        <div
          class="sq-zat-phase-container sq-reveal"
          data-sq-zat-phase-changes
          data-sq-reveal
        >

          ${phaseExplorer.html}

        </div>

      </div>

    </section>

  `;

}


/* =========================================================
06. SCIENCE FACTS SECTION
========================================================= */

function renderScienceFacts(factHotspots) {

  return `

    <section class="sq-zat-facts-section" id="sq-zat-facts-section">

      <div class="sq-container">

        <div class="sq-zat-facts-heading sq-reveal sq-stagger" data-sq-reveal>

          <span class="sq-zat-eyebrow sq-animate-up">

            TAHUKAH KAMU?

          </span>


          <h2 class="sq-animate-up">

            Sains ada di sekitarmu.

          </h2>


          <p class="sq-animate-up">

            Temukan fenomena perubahan zat yang sering

            kamu jumpai dalam kehidupan sehari-hari.

          </p>

        </div>


        <div
          class="sq-zat-facts-container sq-reveal"
          data-sq-zat-facts
          data-sq-reveal
        >

          ${factHotspots.html}

        </div>

      </div>

    </section>

  `;

}


function renderChapterClosingCTA() {
  return `
    <section class="sq-zat-closing-cta" data-sq-chapter-closing-cta aria-labelledby="sq-zat-closing-title">
      <div class="sq-container sq-zat-closing-inner">
        <div>
          <span class="sq-zat-eyebrow">LANGKAH BERIKUTNYA</span>
          <h2 id="sq-zat-closing-title">Siap Menjadi Penjelajah Sains?</h2>
          <p>Mulai perjalananmu memahami dunia zat dan temukan bagaimana berbagai perubahan terjadi di sekitar kita.</p>
        </div>
        <a class="sq-zat-closing-button" data-api-continue-learning href="${isAuthenticated() ? '/progres' : '/login'}">${isAuthenticated() ? 'Lihat Progres' : 'Masuk untuk Mulai Belajar'}</a>
      </div>
    </section>
  `;
}


/* =========================================================
07. PAGE RENDERER
========================================================= */

export function renderPage({ state, navigate }) {

  const activeUser = state?.getState?.()?.auth?.user || {};
  const mascotDisplayName = activeUser.name || 'Alyssa Sheezan';

  let currentTemperature = 25;
  let currentState = 'cair';

  /* ================================================
     CREATE LEARNING FEATURES
  ================================================ */

  const simulator = createStateSimulator({

    initialState: currentState,

    initialTemperature: currentTemperature,

  });


  const temperatureControl = createTemperatureControl({

    initialTemperature: currentTemperature,

    min: -20,

    max: 150,

    onChange: (temperature) => {

      const numericTemp = Number(temperature);
      if (Number.isNaN(numericTemp)) {
        return;
      }

      currentTemperature = numericTemp;

      if (typeof simulator?.setTemperature === 'function') {
        simulator.setTemperature(numericTemp);
      }

    },

  });


  const phaseExplorer = createPhaseChangeExplorer({

    onSelect: (nextState) => {

      if (!nextState) {
        return;
      }

      currentState = nextState;

      if (typeof simulator?.setState === 'function') {
        simulator.setState(nextState);
      }

    },

  });


  const factHotspots = createFactHotspots();


  /* ================================================
     COMPLETE PAGE HTML
  ================================================ */

  const pageHTML = `

    <div
      class="
        sq-page
        sq-world
        sq-world--zat
        sq-zat-page
        sq-page-enter-depth
      "
      data-sq-zat-page
    >

      ${renderZatHero()}

      ${renderChapterContainer()}

      ${renderLearningObjectives()}

      ${renderLearningMethods()}

      ${renderLaboratorySection(
        simulator,
        temperatureControl
      )}

      ${renderPhaseChangeSection(
        phaseExplorer
      )}

      ${renderScienceFacts(
        factHotspots
      )}

      ${renderChapterClosingCTA()}

    </div>

  `;


  return {

    html: pageHTML,


    /* ================================================
08. FEATURE MOUNTING
    ================================================ */

    mount({ outlet }) {

      if (!outlet) {

        return;

      }


      const cleanupFunctions = [];

      // Reuse the shared SciQuest robot companion and show a page-specific greeting.
      const mascotCompanion = document.querySelector('[data-sq-robot-companion]');
      const mascotTip = mascotCompanion?.querySelector('.sq-robot-companion-tip');
      const previousMascotTip = mascotTip?.textContent;
      const previousMascotTipHidden = mascotTip?.getAttribute('aria-hidden');
      if (mascotTip) {
        mascotTip.textContent = `Selamat datang kembali, ${mascotDisplayName}. Yuk, eksplorasi sains!`;
        mascotTip.setAttribute('aria-hidden', 'false');
      }
      mascotCompanion?.classList.add('sq-robot-companion--matter-welcome');
      cleanupFunctions.push(() => {
        if (mascotTip) {
          mascotTip.textContent = previousMascotTip || 'Yuk, eksplorasi sains!';
          if (previousMascotTipHidden === null) mascotTip.removeAttribute('aria-hidden');
          else mascotTip.setAttribute('aria-hidden', previousMascotTipHidden);
        }
        mascotCompanion?.classList.remove('sq-robot-companion--matter-welcome');
      });

      const backendCleanup = mountChapterLearning({
        container: outlet.querySelector('[data-sq-chapter-api-learning]'),
        chapterTitle: 'Zat dan Perubahannya',
        navigate,
        closingCTA: outlet.querySelector('[data-sq-chapter-closing-cta]')
      });
      cleanupFunctions.push(backendCleanup);
      const heroEl = outlet.querySelector('[data-sq-zat-hero]');
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
      const glassStageEl = outlet.querySelector('[data-sq-zat-glass-stage]');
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

        if (glassStageEl) {
          const glassRotY = (currentX * 11).toFixed(2);
          const glassRotX = (-currentY * 9).toFixed(2);
          const glassLift = (-Math.abs(currentY) * 6).toFixed(2);
          glassStageEl.style.transform =
            `translate3d(0, ${glassLift}px, 24px) rotateX(${glassRotX}deg) rotateY(${glassRotY}deg)`;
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

      function handleGlassPulse(event) {
        const trigger = event.target.closest('[data-sq-zat-glass-stage]');
        if (!trigger || !outlet.contains(trigger)) return;

        trigger.classList.remove('sq-button-pulse');
        void trigger.offsetWidth;
        trigger.classList.add('sq-button-pulse');
      }

      if (heroEl && !prefersReducedMotion) {
        heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
        heroEl.addEventListener('pointerleave', handlePointerLeave);
      }

      outlet.addEventListener('click', handleGlassPulse);

      if (!prefersReducedMotion && typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        rafId = window.requestAnimationFrame(updateParallaxFrame);
      }

      cleanupFunctions.push(() => {
        if (rafId && typeof window.cancelAnimationFrame === 'function') {
          window.cancelAnimationFrame(rafId);
        }
        if (observer) {
          observer.disconnect();
        }
        if (heroEl && !prefersReducedMotion) {
          heroEl.removeEventListener('pointermove', handlePointerMove);
          heroEl.removeEventListener('pointerleave', handlePointerLeave);
        }
        if (glassStageEl) {
          glassStageEl.style.transform = '';
          glassStageEl.classList.remove('sq-button-pulse');
        }
        outlet.removeEventListener('click', handleGlassPulse);
      });


      /* --------------------------------------------
         MOUNT SIMULATOR
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: simulator, selector: '[data-sq-zat-simulator]', cleanupFunctions, label: 'Simulasi wujud zat' });


      /* --------------------------------------------
         MOUNT TEMPERATURE CONTROL
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: temperatureControl, selector: '[data-sq-zat-temperature]', cleanupFunctions, label: 'Kontrol suhu' });


      /* --------------------------------------------
         MOUNT PHASE EXPLORER
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: phaseExplorer, selector: '[data-sq-zat-phase-changes]', cleanupFunctions, label: 'Eksplorasi perubahan wujud' });


      /* --------------------------------------------
         MOUNT SCIENCE FACTS
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: factHotspots, selector: '[data-sq-zat-facts]', cleanupFunctions, label: 'Fakta sains' });


      /* --------------------------------------------
         INTERNAL PAGE NAVIGATION
      -------------------------------------------- */

      function handlePageNavigation(event) {

        const link = event.target.closest(
          '[data-sq-zat-navigation]'
        );


        if (!link) {

          return;

        }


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


        event.preventDefault();


        const path = link.getAttribute(
          'data-sq-zat-navigation'
        );


        if (typeof navigate === 'function' && path) {

          navigate(path);

        }

      }


      outlet.addEventListener(
        'click',
        handlePageNavigation
      );


      /* --------------------------------------------
         SCROLL TO SECTION
      -------------------------------------------- */

      function handleScrollNavigation(event) {

        const link = event.target.closest(
          '[data-sq-zat-scroll]'
        );


        if (!link) {

          return;

        }


        event.preventDefault();


        const targetId = link.getAttribute(
          'data-sq-zat-scroll'
        );


        const targetElement = outlet.querySelector(
          `#${targetId}`
        );


        targetElement?.scrollIntoView({

          behavior: 'smooth',

          block: 'start',

        });

      }


      outlet.addEventListener(
        'click',
        handleScrollNavigation
      );


      /* --------------------------------------------
         SET ACTIVE MATERIAL
      -------------------------------------------- */

      if (
        state &&
        typeof state.setActiveMaterial === 'function'
      ) {

        state.setActiveMaterial(
          'zat-dan-perubahannya'
        );

      }


      /* --------------------------------------------
         CLEANUP
      -------------------------------------------- */

      return () => {

        outlet.removeEventListener(
          'click',
          handlePageNavigation
        );


        outlet.removeEventListener(
          'click',
          handleScrollNavigation
        );


        cleanupFunctions.forEach((cleanup) => {

          cleanup();

        });

      };

    },

  };

}


/* =========================================================
   END OF ZAT DAN PERUBAHANNYA PAGE
========================================================= */
