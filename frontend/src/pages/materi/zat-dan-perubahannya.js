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
import { getXPTransactions } from '../../services/progres-service.js';
import '../../styles/zat-science-lab.css';
import '../../styles/full-width-layout.css';


/* =========================================================
02. PAGE INTRODUCTION
========================================================= */

function renderGameHUD(playerName) {
  const safeName = String(playerName || 'Alyssa Sheezan').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const initial = safeName.trim().charAt(0).toUpperCase() || 'A';
  return '<div class="sq-zat-hud-wrap">' +
    '<header class="sq-zat-game-hud" aria-label="Status penjelajah">' +
      '<div class="sq-zat-hud-player">' +
        '<span class="sq-zat-hud-avatar" aria-hidden="true">' + initial + '</span>' +
        '<span class="sq-zat-hud-identity"><strong>' + safeName + '</strong><small><span data-sq-zat-level>LVL --</span> <i aria-hidden="true">·</i> SCIENCE EXPLORER</small></span>' +
        '<span class="sq-zat-hud-xp"><span class="sq-zat-hud-xp-track"><i data-sq-zat-xp-fill></i></span><small data-sq-zat-xp-copy>XP sedang disinkronkan…</small></span>' +
      '</div>' +
      '<a class="sq-zat-hud-quest" href="#sq-zat-phase-section" data-sq-zat-scroll="sq-zat-phase-section">' +
        '<span class="sq-zat-quest-pulse" aria-hidden="true"></span>' +
        '<span><small>ACTIVE QUEST</small><strong>Kuasai Perubahan Wujud</strong><em>+100 XP</em></span>' +
        '<span class="sq-zat-quest-badge" aria-label="Badge quest">✦</span>' +
      '</a>' +
    '</header></div>';
}

function renderLumiWidget() {
  return '<aside class="sq-zat-lumi" aria-label="Asisten Lumi">' +
    '<div class="sq-zat-lumi-bubble" data-sq-lumi-tip aria-live="polite">Halo, Penjelajah! Yuk amati dunia zat.</div>' +
    '<button class="sq-zat-lumi-toggle" type="button" data-sq-lumi-toggle aria-expanded="false" aria-label="Buka panduan Lumi">' +
      '<span class="sq-zat-lumi-aura" aria-hidden="true"></span><span class="sq-zat-lumi-wing sq-zat-lumi-wing--left" aria-hidden="true"></span><span class="sq-zat-lumi-wing sq-zat-lumi-wing--right" aria-hidden="true"></span><span class="sq-zat-lumi-core" aria-hidden="true"><i></i><i></i></span><span class="sq-zat-lumi-star" aria-hidden="true">✦</span>' +
    '</button><span class="sq-zat-lumi-caption">LUMI · LAB GUIDE</span></aside>';
}

function renderZatHero() {
  return [
    '<section class="sq-zat-hero sq-zat-portal" data-sq-zat-hero aria-labelledby="sq-zat-title">',
    '<div class="sq-zat-portal-grid" aria-hidden="true"></div><div class="sq-zat-portal-aurora sq-zat-portal-aurora--one" aria-hidden="true"></div><div class="sq-zat-portal-aurora sq-zat-portal-aurora--two" aria-hidden="true"></div>',
    '<div class="sq-container">',
    '<nav class="sq-zat-breadcrumb" aria-label="Breadcrumb"><a href="/dashboard/siswa" data-sq-zat-navigation="/dashboard/siswa">← Kembali ke Dashboard</a><span aria-hidden="true">/</span><a href="/" data-sq-zat-navigation="/">Beranda</a><span aria-hidden="true">/</span><a href="/materi" data-sq-zat-navigation="/materi">Materi</a><span aria-hidden="true">/</span><span aria-current="page">World 01</span></nav>',
    '<div class="sq-zat-hero-content">',
    '<div class="sq-zat-hero-copy"><span class="sq-zat-eyebrow"><i aria-hidden="true"></i> SCIENCE EXPLORATION · VOL. 01</span><p class="sq-zat-portal-kicker">WORLD 01 <span>/</span> THE MATTER LABORATORY</p>',
    '<h1 class="sq-zat-hero-title" id="sq-zat-title">Zat dan <span>Perubahannya.</span></h1>',
    '<p class="sq-zat-hero-subtitle">Sebuah ekspedisi untuk memahami dunia partikel, wujud zat, dan energi.</p>',
    '<p class="sq-zat-hero-description">Mengapa es mencair saat menerima kalor? Bagaimana air berubah menjadi uap? Masuki laboratorium dan amati bagaimana suhu mengubah gerakan serta susunan partikel.</p>',
    '<div class="sq-zat-hero-meta" aria-label="Informasi bab"><span>IPA · KELAS VII</span><span>FIELD STUDY 01</span><span>LAB ACCESS: ACTIVE</span></div>',
    '<div class="sq-zat-hero-actions"><a href="#sq-zat-laboratory" class="sq-zat-start-button sq-interactive sq-interactive-ripple" data-sq-zat-scroll="sq-zat-laboratory">Mulai Ekspedisi <span aria-hidden="true">→</span></a><a href="#sq-chapter-learning" class="sq-zat-secondary-button" data-sq-zat-scroll="sq-chapter-learning">Jelajahi Submateri</a></div>',
    '<div class="sq-zat-portal-readout"><span><i></i> LAB SYSTEM ONLINE</span><span>MATTER / 001—006</span></div></div>',
    '<div class="sq-zat-hero-visual" aria-hidden="true" data-sq-zat-glass-stage">',
    '<div class="sq-zat-hero-visual-orbit sq-zat-hero-visual-orbit--one"></div><div class="sq-zat-hero-visual-orbit sq-zat-hero-visual-orbit--two"></div>',
    '<div class="sq-zat-beaker-platform"><svg class="sq-zat-beaker-svg" viewBox="0 0 460 440" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">',
    '<defs>',
    '<linearGradient id="sqZatBeakerGlass" x1="84" y1="44" x2="351" y2="380" gradientUnits="userSpaceOnUse"><stop stop-color="#F2FFFC" stop-opacity=".74"/><stop offset=".22" stop-color="#A7F3E7" stop-opacity=".16"/><stop offset=".58" stop-color="#38BDF8" stop-opacity=".08"/><stop offset="1" stop-color="#6EE7B7" stop-opacity=".26"/></linearGradient>',
    '<linearGradient id="sqZatBeakerEdge" x1="100" y1="56" x2="354" y2="386" gradientUnits="userSpaceOnUse"><stop stop-color="#F2FFFC"/><stop offset=".35" stop-color="#6EE7B7" stop-opacity=".48"/><stop offset=".75" stop-color="#7DD3FC" stop-opacity=".56"/><stop offset="1" stop-color="#DDFBF2"/></linearGradient>',
    '<linearGradient id="sqZatBeakerLiquid" x1="0" y1="235" x2="0" y2="370" gradientUnits="userSpaceOnUse"><stop stop-color="#6EE7B7" stop-opacity=".48"/><stop offset=".52" stop-color="#0284C7" stop-opacity=".3"/><stop offset="1" stop-color="#0B536A" stop-opacity=".58"/></linearGradient>',
    '<radialGradient id="sqZatHydroSphere" cx="0" cy="0" r="1" gradientTransform="translate(150 155) rotate(45) scale(40)"><stop stop-color="#FFFFFF"/><stop offset=".22" stop-color="#DDFBF8"/><stop offset=".52" stop-color="#6EE7E0"/><stop offset=".82" stop-color="#168EAB"/><stop offset="1" stop-color="#0B3B55"/></radialGradient>',
    '<filter id="sqZatBeakerGlow" x="25" y="18" width="410" height="405"><feGaussianBlur stdDeviation="15"/></filter>',
    '<clipPath id="sqZatBeakerClip"><path d="M145 54h170v65l69 219q8 25-20 25H96q-28 0-20-25l69-219V54Z"/></clipPath>',
    '</defs>',
    '<ellipse cx="230" cy="395" rx="154" ry="23" fill="#6EE7B7" fill-opacity=".16" filter="url(#sqZatBeakerGlow)"/>',
    '<g class="sq-zat-beaker-halo"><ellipse cx="230" cy="220" rx="185" ry="169" fill="#0284C7" fill-opacity=".07"/></g>',
    '<g class="sq-zat-beaker-body"><path d="M145 54h170v65l69 219q8 25-20 25H96q-28 0-20-25l69-219V54Z" fill="url(#sqZatBeakerGlass)" stroke="url(#sqZatBeakerEdge)" stroke-width="5"/><path d="M134 54h192" stroke="#F2FFFC" stroke-width="8" stroke-linecap="round" stroke-opacity=".9"/><path d="M149 64h162M153 70v48l-69 220q-4 12 7 12h277q12 0 8-12l-69-220V70" fill="none" stroke="#DDFBF2" stroke-opacity=".38" stroke-width="2"/>',
    '<g clip-path="url(#sqZatBeakerClip)"><path d="M77 251q43-14 86 0t86 0t86 0t86 0v130H77Z" fill="url(#sqZatBeakerLiquid)"/><path d="M77 251q43-14 86 0t86 0t86 0t86 0" fill="none" stroke="#A7F3E7" stroke-width="3" stroke-opacity=".72"/>',
    '<g fill="url(#sqZatHydroSphere)"><circle cx="151" cy="291" r="14"/><circle cx="197" cy="319" r="11"/><circle cx="247" cy="285" r="16"/><circle cx="294" cy="322" r="10"/><circle cx="338" cy="291" r="13"/><circle cx="225" cy="352" r="9"/></g>',
    '<g fill="#FFFFFF" opacity=".9"><ellipse cx="146" cy="285" rx="5" ry="3"/><ellipse cx="242" cy="278" rx="6" ry="3"/><ellipse cx="333" cy="286" rx="4" ry="2.5"/></g><g fill="none" stroke="#BDFBF1" stroke-opacity=".65" stroke-width="1.5"><path d="M151 291 197 319 247 285 294 322 338 291M197 319 225 352 294 322"/></g></g>',
    '<path d="M160 75v68q-13 49-37 113" stroke="#FFFFFF" stroke-opacity=".66" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M306 91v56" stroke="#B4FFF1" stroke-opacity=".52" stroke-width="4" stroke-linecap="round"/><path d="M134 175h18m-25 35h18m-25 35h18m201-70h-18m25 35h-18" stroke="#E5FFFA" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></g>',
    '<g class="sq-zat-beaker-molecules"><circle cx="106" cy="126" r="8" fill="url(#sqZatHydroSphere)"/><circle cx="360" cy="164" r="10" fill="url(#sqZatHydroSphere)"/><circle cx="80" cy="226" r="6" fill="url(#sqZatHydroSphere)"/><circle cx="380" cy="252" r="7" fill="url(#sqZatHydroSphere)"/><circle cx="111" cy="80" r="4" fill="#DDFBF2"/><circle cx="361" cy="91" r="4" fill="#DDFBF2"/><path d="M106 126 155 169 214 145 278 190 360 164M80 226 155 169 214 145" stroke="#A7F3E7" stroke-opacity=".46" stroke-width="1.4" fill="none"/><circle cx="155" cy="169" r="5" fill="#F2FFFC"/><circle cx="214" cy="145" r="6" fill="#6EE7B7"/><circle cx="278" cy="190" r="5" fill="#7DD3FC"/></g>',
    '<g class="sq-zat-beaker-bubbles" fill="#DDFBF2"><circle cx="192" cy="228" r="3"/><circle cx="252" cy="213" r="2.4"/><circle cx="291" cy="244" r="3.2"/></g>',
    '</svg></div>',
    '<div class="sq-zat-hero-float-label sq-zat-hero-float-label--top"><span class="sq-zat-live-dot"></span> PARTICLE INTERACTION</div><div class="sq-zat-hero-float-label sq-zat-hero-float-label--bottom"><span>25°C</span> THERMAL ENERGY</div><div class="sq-zat-hero-visual-code">LAB / 001 <i>ACTIVE</i></div>',
    '</div></div></div></section>'
  ].join('');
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
      " sq-route-motion-target
      data-sq-zat-page
    >

      ${renderGameHUD(mascotDisplayName)}

      ${renderZatHero()}

      ${renderChapterContainer()}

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

      ${renderLumiWidget()}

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

      let pageActive = true;
      const xpFill = outlet.querySelector('[data-sq-zat-xp-fill]');
      const xpCopy = outlet.querySelector('[data-sq-zat-xp-copy]');
      const levelNode = outlet.querySelector('[data-sq-zat-level]');
      if (isAuthenticated()) {
        getXPTransactions({ limit: 1 }).then((rewardData) => {
          if (!pageActive) return;
          const summary = rewardData?.summary || {};
          const level = Math.max(1, Number(summary.level) || 1);
          const currentLevelXP = Math.max(0, Number(summary.currentLevelXP) || 0);
          const nextLevelXP = Math.max(1, Number(summary.nextLevelXP) || 100);
          const totalXP = Math.max(0, Number(summary.totalXP) || 0);
          const progress = Math.min(100, (currentLevelXP / nextLevelXP) * 100);
          if (levelNode) levelNode.textContent = 'LVL ' + String(level).padStart(2, '0');
          if (xpFill) xpFill.style.width = progress.toFixed(1) + '%';
          if (xpCopy) xpCopy.textContent = totalXP.toLocaleString('id-ID') + ' XP · ' + currentLevelXP.toLocaleString('id-ID') + '/' + nextLevelXP.toLocaleString('id-ID') + ' NEXT';
        }).catch(() => {
          if (pageActive && xpCopy) xpCopy.textContent = 'XP belum tersedia';
        });
      } else {
        if (levelNode) levelNode.textContent = 'LVL --';
        if (xpCopy) xpCopy.textContent = 'Masuk untuk menyinkronkan XP';
      }

      const lumi = outlet.querySelector('.sq-zat-lumi');
      const lumiToggle = outlet.querySelector('[data-sq-lumi-toggle]');
      const lumiTip = outlet.querySelector('[data-sq-lumi-tip]');
      const lumiMessages = [
        { selector: '[data-sq-zat-hero]', text: 'Selamat datang di The Matter Laboratory. Mulai dari tiga catatan eksplorasi!' },
        { selector: '#sq-zat-laboratory', text: 'Atur suhu dan amati 16 partikel hydro-glass.' },
        { selector: '#sq-zat-phase-section', text: 'Pilih satu perubahan wujud untuk membuka penjelasan prosesnya.' },
        { selector: '#sq-zat-facts-section', text: 'Pilih fenomena di sekitarmu dan temukan fakta sainsnya.' }
      ];
      let lumiFrame = 0;
      const updateLumiMessage = () => {
        if (!lumiTip || lumiFrame) return;
        lumiFrame = window.requestAnimationFrame(() => {
          lumiFrame = 0;
          let message = lumiMessages[0].text;
          for (const item of lumiMessages) {
            const target = outlet.querySelector(item.selector);
            if (target && target.getBoundingClientRect().top < window.innerHeight * 0.62) message = item.text;
          }
          lumiTip.textContent = message;
        });
      };
      const toggleLumi = () => {
        const isOpen = lumi?.classList.toggle('is-open') === true;
        lumiToggle?.setAttribute('aria-expanded', String(isOpen));
      };
      lumiToggle?.addEventListener('click', toggleLumi);
      window.addEventListener('scroll', updateLumiMessage, { passive: true });
      updateLumiMessage();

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
        pageActive = false;
        lumiToggle?.removeEventListener('click', toggleLumi);
        window.removeEventListener('scroll', updateLumiMessage);
        if (lumiFrame) window.cancelAnimationFrame(lumiFrame);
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
