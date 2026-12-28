import { createSectionHeading } from '../../components/section-heading.js';

import {
  ECOSYSTEMS,
  FOOD_WEBS,
  ENVIRONMENT_SCENARIOS
} from '../../data/data-ekosistem.js';

import { createEcosystemMap } from '../../features/ekologi/peta-ekosistem.js';
import { createKomponenEkosistem } from '../../features/ekologi/komponen-ekosistem.js';
import { createFoodWeb } from '../../features/ekologi/jaring-makanan.js';
import { createEnvironmentSimulation } from '../../features/ekologi/simulasi-lingkungan.js';
import {
  mountChapterLearning,
  renderChapterContainer,
} from '../../features/pembelajaran/integrasi-backend.js';


/* =========================================================
   PAGE CONFIGURATION
========================================================= */

const MATERIAL_ID = 'ekologi-dan-keanekaragaman-hayati';


/* =========================================================
   HERO ARTWORK
   Lanskap ekosistem sebagai visual utama materi
========================================================= */

function createEcosystemHeroArtwork() {
  return `
    <div class="sq-ekologi-landscape" aria-hidden="true">

      <div class="sq-ekologi-sky">
        <div class="sq-ekologi-sun"></div>

        <div class="sq-ekologi-cloud sq-ekologi-cloud--one"></div>
        <div class="sq-ekologi-cloud sq-ekologi-cloud--two"></div>
        <div class="sq-ekologi-cloud sq-ekologi-cloud--three"></div>
      </div>

      <svg
        class="sq-ekologi-mountain"
        viewBox="0 0 900 360"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M0 250 L150 65 L235 155 L350 20 L510 205 L625 85 L790 230 L900 130 L900 360 L0 360Z"
          fill="#A8B6A1"
        />

        <path
          d="M150 65 L195 120 L165 110 L145 135 L125 111Z"
          fill="#EDF0E7"
        />

        <path
          d="M350 20 L410 108 L370 88 L345 125 L315 91Z"
          fill="#F2F1E8"
        />

        <path
          d="M625 85 L680 150 L640 132 L620 160 L595 135Z"
          fill="#E9EDE2"
        />

        <path
          d="M0 270 Q220 180 430 255 T900 230 L900 360 L0 360Z"
          fill="#789777"
        />

        <path
          d="M0 295 Q200 235 400 290 T900 270 L900 360 L0 360Z"
          fill="#557A60"
        />

        <path
          d="M0 320 Q210 275 420 315 T900 300 L900 360 L0 360Z"
          fill="#3F6852"
        />

        <path
          d="M390 360 Q450 305 520 300 Q590 295 625 360Z"
          fill="#83B5AE"
          opacity=".9"
        />

        <path
          d="M0 345 Q130 320 250 345 T480 338"
          stroke="#C4D7B4"
          stroke-width="5"
          fill="none"
          opacity=".7"
        />
      </svg>

      <div class="sq-ekologi-forest">
        <div class="sq-ekologi-tree sq-ekologi-tree--one"></div>
        <div class="sq-ekologi-tree sq-ekologi-tree--two"></div>
        <div class="sq-ekologi-tree sq-ekologi-tree--three"></div>
        <div class="sq-ekologi-tree sq-ekologi-tree--four"></div>
        <div class="sq-ekologi-tree sq-ekologi-tree--five"></div>
      </div>

      <div class="sq-ekologi-floating-label sq-ekologi-floating-label--one">
        <span>01</span>
        <small>BIOTIK</small>
      </div>

      <div class="sq-ekologi-floating-label sq-ekologi-floating-label--two">
        <span>02</span>
        <small>ABIOTIK</small>
      </div>

      <div class="sq-ekologi-floating-label sq-ekologi-floating-label--three">
        <span>03</span>
        <small>EKOSISTEM</small>
      </div>

      <div class="sq-ekologi-landscape-caption">
        <span class="sq-ekologi-caption-dot"></span>
        <span>KEHIDUPAN DALAM SATU KESATUAN</span>
      </div>

    </div>
  `;
}


/* =========================================================
   LEARNING OBJECTIVES
========================================================= */

function createLearningObjectives() {
  const objectives = [
    {
      number: '01',
      title: 'Mengenal Ekosistem',
      description:
        'Memahami hubungan antara makhluk hidup dan lingkungan tempat mereka tinggal.',
      icon: '◉'
    },
    {
      number: '02',
      title: 'Membedakan Komponen',
      description:
        'Mengidentifikasi komponen biotik dan abiotik dalam suatu lingkungan.',
      icon: '✳'
    },
    {
      number: '03',
      title: 'Memahami Interaksi',
      description:
        'Menjelajahi hubungan antarmakhluk hidup melalui rantai dan jaring-jaring makanan.',
      icon: '⌁'
    },
    {
      number: '04',
      title: 'Menjaga Keanekaragaman',
      description:
        'Memahami pentingnya keseimbangan lingkungan dan pelestarian keanekaragaman hayati.',
      icon: '❋'
    }
  ];

  return `
    <div class="sq-ekologi-objectives">
      ${objectives.map((item) => `
        <article class="sq-ekologi-objective-card">
          <div class="sq-ekologi-objective-top">
            <span class="sq-ekologi-objective-number">
              ${item.number}
            </span>

            <span class="sq-ekologi-objective-icon" aria-hidden="true">
              ${item.icon}
            </span>
          </div>

          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </article>
      `).join('')}
    </div>
  `;
}


/* =========================================================
   MAIN PAGE
========================================================= */

function createEcosystemPageHTML() {
  const heroHeading = createSectionHeading({
    eyebrow: 'JELAJAHI KEHIDUPAN',
    title: 'Ekologi dan Keanekaragaman Hayati',
    description:
      'Setiap makhluk hidup memiliki peran. Temukan bagaimana organisme, lingkungan, dan alam saling terhubung membentuk keseimbangan kehidupan.',
    align: 'left'
  });

  const objectiveHeading = createSectionHeading({
    eyebrow: 'TUJUAN PEMBELAJARAN',
    title: 'Apa yang Akan Kamu Pelajari?',
    description:
      'Kenali hubungan yang membentuk kehidupan di sekitar kita.',
    align: 'center'
  });

  const mapHeading = createSectionHeading({
    eyebrow: 'EKSPLORASI LINGKUNGAN',
    title: 'Jelajahi Dunia Ekosistem',
    description:
      'Amati berbagai lingkungan dan temukan organisme yang hidup di dalamnya. Pilih bagian ekosistem untuk melihat informasi lebih lanjut.',
    align: 'left'
  });

  const componentHeading = createSectionHeading({
    eyebrow: 'KOMPONEN KEHIDUPAN',
    title: 'Apa Saja yang Membentuk Ekosistem?',
    description:
      'Ekosistem tersusun atas komponen biotik dan abiotik yang saling berinteraksi.',
    align: 'center'
  });

  const foodWebHeading = createSectionHeading({
    eyebrow: 'HUBUNGAN ANTARORGANISME',
    title: 'Jaring-Jaring Makanan',
    description:
      'Lihat bagaimana energi berpindah dari satu organisme ke organisme lainnya melalui hubungan makan dan dimakan.',
    align: 'left'
  });

  const simulationHeading = createSectionHeading({
    eyebrow: 'LABORATORIUM LINGKUNGAN',
    title: 'Bagaimana Jika Lingkungan Berubah?',
    description:
      'Coba ubah kondisi lingkungan dan amati bagaimana perubahan tersebut dapat memengaruhi kehidupan dalam ekosistem.',
    align: 'center'
  });

  return `
    <main class="sq-ekologi-page">

      <!-- ===============================================
           HERO
      ================================================ -->

      <section class="sq-ekologi-hero">

        <div class="sq-ekologi-hero-content">

          <div class="sq-ekologi-breadcrumb">
            <a href="/materi" data-sq-link>Materi</a>
            <span aria-hidden="true">/</span>
            <span>Ekologi dan Keanekaragaman Hayati</span>
          </div>

          <div class="sq-ekologi-hero-heading">
            ${heroHeading}
          </div>

          <div class="sq-ekologi-hero-meta">
            <span class="sq-ekologi-meta-item">
              <span class="sq-ekologi-meta-dot"></span>
              IPA KELAS VII
            </span>

            <span class="sq-ekologi-meta-divider"></span>

            <span class="sq-ekologi-meta-item">
              MATERI 03
            </span>
          </div>

          <a
            href="#ekologi-exploration"
            class="sq-ekologi-start-button"
          >
            Mulai Eksplorasi
            <span aria-hidden="true">↗</span>
          </a>

        </div>

        <div class="sq-ekologi-hero-visual">
          ${createEcosystemHeroArtwork()}
        </div>

        <div class="sq-ekologi-hero-decoration" aria-hidden="true">
          <span class="sq-ekologi-orbit sq-ekologi-orbit--one"></span>
          <span class="sq-ekologi-orbit sq-ekologi-orbit--two"></span>
        </div>

      </section>


      <!-- ===============================================
           LEARNING OBJECTIVES
      ================================================ -->

      <section class="sq-ekologi-objectives-section">

        <div class="sq-ekologi-section-intro">
          ${objectiveHeading}
        </div>

        ${createLearningObjectives()}

      </section>


      <!-- ===============================================
           ECOSYSTEM MAP
      ================================================ -->

      <section
        class="sq-ekologi-map-section"
        id="ekologi-exploration"
      >

        <div class="sq-ekologi-section-intro">
          ${mapHeading}
        </div>

        <div class="sq-ekologi-map-introduction">
          <div class="sq-ekologi-map-intro-icon" aria-hidden="true">
            ◈
          </div>

          <p>
            Setiap ekosistem memiliki karakteristik dan organisme
            yang berbeda. Pilih salah satu lingkungan untuk
            memulai penjelajahan.
          </p>
        </div>

        <div
          class="sq-ekologi-map-container"
          data-sq-ecosystem-map
        ></div>

      </section>


      <!-- ===============================================
           BIOTIC AND ABIOTIC COMPONENTS
      ================================================ -->

      <section class="sq-ekologi-components-section">

        <div class="sq-ekologi-section-intro">
          ${componentHeading}
        </div>

        <div class="sq-ekologi-components-intro">
          <div class="sq-ekologi-component-type sq-ekologi-component-type--biotic">
            <span class="sq-ekologi-component-symbol">✿</span>

            <div>
              <strong>Komponen Biotik</strong>
              <p>Semua makhluk hidup dalam ekosistem.</p>
            </div>
          </div>

          <div class="sq-ekologi-component-type sq-ekologi-component-type--abiotic">
            <span class="sq-ekologi-component-symbol">◌</span>

            <div>
              <strong>Komponen Abiotik</strong>
              <p>Unsur tak hidup yang memengaruhi kehidupan.</p>
            </div>
          </div>
        </div>

        <div
          class="sq-ekologi-components-container"
          data-sq-ecosystem-components
        ></div>

      </section>


      <!-- ===============================================
           FOOD WEB
      ================================================ -->

      <section class="sq-ekologi-food-web-section">

        <div class="sq-ekologi-section-intro">
          ${foodWebHeading}
        </div>

        <div class="sq-ekologi-food-web-note">
          <span aria-hidden="true">✧</span>

          <p>
            Dalam suatu ekosistem, satu organisme dapat memiliki
            lebih dari satu hubungan makan dan dimakan.
            Hubungan-hubungan tersebut membentuk jaring-jaring makanan.
          </p>
        </div>

        <div
          class="sq-ekologi-food-web-container"
          data-sq-food-web
        ></div>

      </section>


      <!-- ===============================================
           ENVIRONMENT SIMULATION
      ================================================ -->

      <section class="sq-ekologi-simulation-section">

        <div class="sq-ekologi-section-intro">
          ${simulationHeading}
        </div>

        <div class="sq-ekologi-simulation-intro">
          <div class="sq-ekologi-simulation-icon" aria-hidden="true">
            ◉
          </div>

          <p>
            Lingkungan dapat mengalami perubahan akibat faktor alam
            maupun aktivitas manusia. Amati dampaknya melalui
            simulasi berikut.
          </p>
        </div>

        <div
          class="sq-ekologi-simulation-container"
          data-sq-environment-simulation
        ></div>

      </section>


      <!-- ===============================================
           END OF MATERIAL
      ================================================ -->

      <section class="sq-ekologi-closing-section">

        <div class="sq-ekologi-closing-decoration" aria-hidden="true">
          <span>✳</span>
          <span>✧</span>
          <span>❋</span>
        </div>

        <p class="sq-ekologi-closing-eyebrow">
          JAGA KESEIMBANGAN ALAM
        </p>

        <h2>
          Setiap Kehidupan<br />
          Memiliki Arti.
        </h2>

        <p class="sq-ekologi-closing-description">
          Keanekaragaman hayati adalah bagian penting dari
          keseimbangan bumi. Kenali, pahami, dan ikut menjaganya.
        </p>

        <a
          href="/materi"
          class="sq-ekologi-material-button"
          data-sq-link
        >
          Jelajahi Materi Lainnya
          <span aria-hidden="true">→</span>
        </a>

      </section>

      ${renderChapterContainer()}

    </main>
  `;
}


/* =========================================================
   PAGE RENDERER
========================================================= */

export function renderPage({ state, navigate } = {}) {
  const ecosystemMap = createEcosystemMap({
    ecosystems: ECOSYSTEMS
  });

  const ecosystemComponents = createKomponenEkosistem();

  const foodWeb = createFoodWeb({
    foodWebs: FOOD_WEBS
  });

  const environmentSimulation = createEnvironmentSimulation({
    scenarios: ENVIRONMENT_SCENARIOS
  });

  let abortController = null;
  let backendCleanup = null;

  return {
    html: createEcosystemPageHTML(),

    mount() {
      abortController?.abort();
      abortController = new AbortController();
      const { signal } = abortController;
      backendCleanup?.();
      backendCleanup = mountChapterLearning({
        container: document.querySelector('[data-sq-chapter-api-learning]'),
        chapterTitle: 'Ekologi dan Keanekaragaman Hayati',
        navigate
      });

      // Tandai materi yang sedang dibuka.
      state?.setActiveMaterial?.(MATERIAL_ID);

      // Pasang fitur peta ekosistem.
      const mapContainer = document.querySelector(
        '[data-sq-ecosystem-map]'
      );

      if (mapContainer) {
        ecosystemMap.mount(mapContainer);
      }

      // Pasang fitur komponen biotik dan abiotik.
      const componentsContainer = document.querySelector(
        '[data-sq-ecosystem-components]'
      );

      if (componentsContainer) {
        ecosystemComponents.mount(componentsContainer);
      }

      // Pasang fitur jaring-jaring makanan.
      const foodWebContainer = document.querySelector(
        '[data-sq-food-web]'
      );

      if (foodWebContainer) {
        foodWeb.mount(foodWebContainer);
      }

      // Pasang fitur simulasi perubahan lingkungan.
      const simulationContainer = document.querySelector(
        '[data-sq-environment-simulation]'
      );

      if (simulationContainer) {
        environmentSimulation.mount(simulationContainer);
      }

      // Navigasi internal halaman.
      const page = document.querySelector('.sq-ekologi-page');

      if (!page) return;

      page.querySelectorAll('[data-sq-link]').forEach((link) => {
        link.addEventListener(
          'click',
          (event) => {
            const href = link.getAttribute('href');

            if (!href || !href.startsWith('/')) return;

            event.preventDefault();

            if (typeof navigate === 'function') {
              navigate(href);
            } else {
              window.history.pushState({}, '', href);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          },
          { signal }
        );
      });
    },

    destroy() {
      abortController?.abort();
      abortController = null;
      backendCleanup?.();
      backendCleanup = null;
      ecosystemMap.destroy?.();
      ecosystemComponents.destroy?.();
      foodWeb.destroy?.();
      environmentSimulation.destroy?.();
    }
  };
}
