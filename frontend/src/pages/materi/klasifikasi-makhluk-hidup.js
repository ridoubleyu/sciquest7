/* =========================================================
   SCIQUEST 7
   MATERI: KLASIFIKASI MAKHLUK HIDUP

1. Import Learning Features
2. Hero Section
3. Learning Objectives
4. Organism Atlas
5. Classification Exploration
6. Organism Detail Section
7. Classification Challenge
8. Page Renderer
9. Feature Mounting

   Visual direction:
   Natural History Specimen Archive
========================================================= */


/* =========================================================
1. IMPORT LEARNING FEATURES
========================================================= */

import {
  ORGANISMS,
} from '../../data/data-organisme.js';

import biologyArchive from '../../assets/images/backgrounds/bg-biology-archive.webp';
import rainforestHabitat from '../../assets/images/backgrounds/bg-rainforest-mist.webp';
import aquaticHabitat from '../../assets/images/backgrounds/bg-coral-reef.webp';
import meadowHabitat from '../../assets/images/backgrounds/bg-mountain-meadow.webp';
import animalSpecimen from '../../assets/images/organisms/spec-animalia.webp';
import plantSpecimen from '../../assets/images/organisms/spec-plantae.webp';
import fungiSpecimen from '../../assets/images/organisms/spec-fungi-micro.webp';


import {
  createOrganismCards,
} from '../../features/klasifikasi/kartu-organisme.js';


import {
  createClassificationFilter,
} from '../../features/klasifikasi/filter-klasifikasi.js';


import {
  createOrganismDetail,
} from '../../features/klasifikasi/detail-organisme.js';


import {
  createClassificationChallenge,
} from '../../features/klasifikasi/tantangan-klasifikasi.js';

import {
  mountChapterLearning,
  renderChapterContainer,
} from '../../features/pembelajaran/integrasi-backend.js';
import { mountFeature } from '../../features/pembelajaran/mount-feature.js';


/* =========================================================
02. HERO SECTION
========================================================= */

function renderClassificationHero() {

  return `

    <section class="sq-klasifikasi-hero sq-3d-scene">

      <div class="sq-klasifikasi-hero-background">

        <span class="sq-klasifikasi-glow sq-klasifikasi-glow--one"></span>

        <span class="sq-klasifikasi-glow sq-klasifikasi-glow--two"></span>

        <span class="sq-klasifikasi-orbit sq-klasifikasi-orbit--one"></span>

        <span class="sq-klasifikasi-orbit sq-klasifikasi-orbit--two"></span>

      </div>


      <div class="sq-container">

        <div class="sq-klasifikasi-breadcrumb">

          <a
            href="/"
            data-sq-klasifikasi-navigation="/"
          >

            Beranda

          </a>


          <span aria-hidden="true">/</span>


          <a
            href="/materi"
            data-sq-klasifikasi-navigation="/materi"
          >

            Materi

          </a>


          <span aria-hidden="true">/</span>


          <span aria-current="page">

            Klasifikasi Makhluk Hidup

          </span>

        </div>


        <div class="sq-klasifikasi-hero-content">


          <div class="sq-klasifikasi-hero-copy">


            <span class="sq-klasifikasi-eyebrow">

              FIELD JOURNAL · VOL. 02

            </span>


            <h1 class="sq-klasifikasi-hero-title">

              Klasifikasi

              <span>Makhluk Hidup.</span>

            </h1>


            <p class="sq-klasifikasi-hero-subtitle">

              Mengenal dan mengelompokkan makhluk hidup

            </p>


            <p class="sq-klasifikasi-hero-description">

              Setiap makhluk hidup memiliki karakteristik

              yang menarik. Kenali persamaan dan perbedaannya,

              amati ciri-cirinya, lalu temukan bagaimana

              organisme dikelompokkan berdasarkan karakteristiknya.

            </p>


            <a

              href="#sq-klasifikasi-atlas"

              class="sq-klasifikasi-start-button sq-interactive sq-interactive-ripple"

              data-sq-klasifikasi-scroll="sq-klasifikasi-atlas"

            >

              Mulai Eksplorasi

              <span class="sq-float-gentle" aria-hidden="true">↓</span>

            </a>

            <a href="#sq-chapter-learning" class="sq-klasifikasi-journal-link" data-sq-klasifikasi-scroll="sq-chapter-learning">Buka Jurnal Materi <span aria-hidden="true">↗</span></a>


          </div>


          <!-- Specimen Archive Hero Artwork -->

          <div

            class="sq-klasifikasi-hero-visual sq-3d-scene"

            aria-label="Kolase jurnal spesimen tumbuhan dan kupu-kupu"

          >

            <div class="sq-klasifikasi-specimen-board sq-3d-card sq-surface-3d">


              <div class="sq-klasifikasi-specimen-frame sq-3d-depth-1">

                <span class="sq-klasifikasi-frame-number">

                  SPECIMEN 001

                </span>


                <div class="sq-klasifikasi-specimen-plant sq-3d-depth-2">

                  <img src="${plantSpecimen}" alt="Spesimen daun suplir pada halaman herbarium" fetchpriority="high">

                  <svg

                    viewBox="0 0 220 270"

                    xmlns="http://www.w3.org/2000/svg"

                  >

                    <defs>

                      <linearGradient
                        id="sqSpecimenLeaf"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >

                        <stop
                          offset="0%"
                          stop-color="#A8BE98"
                        />

                        <stop
                          offset="100%"
                          stop-color="#688A72"
                        />

                      </linearGradient>

                    </defs>


                    <path

                      d="M110 235 C111 183 106 135 111 80"

                      stroke="#718A71"

                      stroke-width="4"

                      fill="none"

                      stroke-linecap="round"

                    />


                    <path

                      d="M108 176 C79 165 66 137 68 115 C92 117 112 141 108 176Z"

                      fill="url(#sqSpecimenLeaf)"

                      class="sq-float-gentle"

                    />


                    <path

                      d="M110 147 C135 137 148 114 146 91 C121 95 104 120 110 147Z"

                      fill="#9AB38C"

                      class="sq-float-gentle sq-float-delay-1"

                    />


                    <path

                      d="M109 112 C83 102 77 78 85 57 C107 67 120 91 109 112Z"

                      fill="#8EA985"

                      class="sq-float-gentle sq-float-delay-2"

                    />


                    <path

                      d="M111 88 C127 67 150 64 166 75 C153 96 131 104 111 88Z"

                      fill="#A9BE95"

                      class="sq-float-gentle"

                    />


                    <path

                      d="M110 235 L86 256 M110 235 L136 254"

                      stroke="#947E66"

                      stroke-width="3"

                      stroke-linecap="round"

                    />


                    <path

                      d="M87 256 Q110 246 136 254"

                      stroke="#947E66"

                      stroke-width="2"

                      fill="none"

                    />


                    <g

                      stroke="rgba(255,255,255,0.65)"

                      stroke-width="1.6"

                      fill="none"

                    >

                      <path d="M72 119 L106 168"/>

                      <path d="M143 96 L112 140"/>

                      <path d="M89 61 L109 105"/>

                    </g>


                  </svg>

                </div>


                <span class="sq-klasifikasi-specimen-caption">

                  PLANTAE · LEAF STUDY

                </span>


              </div>


              <div class="sq-klasifikasi-floating-specimen sq-surface-3d sq-3d-depth-3 sq-float-gentle">

                <span class="sq-klasifikasi-floating-label">

                  SPECIMEN 002

                </span>


                <img src="${animalSpecimen}" alt="Kupu-kupu sebagai spesimen pengamatan" loading="eager">
                <svg class="sq-klasifikasi-butterfly-doodle"

                  viewBox="0 0 110 90"

                  xmlns="http://www.w3.org/2000/svg"

                >

                  <path

                    d="M55 44 C28 7 4 15 15 47 C23 67 43 62 55 44Z"

                    fill="#D5C7A1"

                    class="sq-anim-breathe"

                  />


                  <path

                    d="M55 44 C82 7 106 15 95 47 C87 67 67 62 55 44Z"

                    fill="#AFC1A0"

                    class="sq-anim-breathe"

                  />


                  <path

                    d="M55 44 C25 48 31 83 55 71 C79 83 85 48 55 44Z"

                    fill="#B6C8AB"

                  />


                  <path

                    d="M55 25 V72"

                    stroke="#647C65"

                    stroke-width="2"

                    stroke-linecap="round"

                  />

                </svg>

              </div>


              <span class="sq-klasifikasi-hero-note sq-3d-depth-2">

                KEANEKARAGAMAN ORGANISME

              </span>


            </div>

          </div>


        </div>

      </div>

    </section>

  `;

}


/* =========================================================
03. LEARNING OBJECTIVES
========================================================= */

function renderClassificationObjectives() {

  return `

    <section class="sq-klasifikasi-objectives sq-3d-scene">

      <div class="sq-container">


        <div class="sq-klasifikasi-section-heading">

          <span class="sq-klasifikasi-eyebrow">

            SEBELUM MENJELAJAH

          </span>


          <h2>

            Apa yang akan kamu pelajari?

          </h2>


          <p>

            Kenali konsep dasar pengelompokan makhluk hidup

            sebelum menjelajahi berbagai spesimen.

          </p>

        </div>


        <div class="sq-klasifikasi-objectives-grid sq-stagger">


          <article class="sq-klasifikasi-objective-card sq-3d-card sq-surface-3d sq-interactive sq-interactive-ripple">

            <span class="sq-klasifikasi-objective-number sq-3d-depth-1">

              01

            </span>


            <div class="sq-klasifikasi-objective-icon sq-3d-depth-2 sq-float-gentle">

              ◈

            </div>


            <h3 class="sq-3d-depth-1">Ciri-Ciri Makhluk Hidup</h3>


            <p class="sq-3d-depth-1">

              Mengenali karakteristik yang membedakan

              makhluk hidup dari benda tak hidup.

            </p>

          </article>


          <article class="sq-klasifikasi-objective-card sq-3d-card sq-surface-3d sq-interactive sq-interactive-ripple">

            <span class="sq-klasifikasi-objective-number sq-3d-depth-1">

              02

            </span>


            <div class="sq-klasifikasi-objective-icon sq-3d-depth-2 sq-float-gentle sq-float-delay-1">

              ❖

            </div>


            <h3 class="sq-3d-depth-1">Pengelompokan Organisme</h3>


            <p class="sq-3d-depth-1">

              Memahami dasar klasifikasi berdasarkan

              persamaan dan perbedaan karakteristik.

            </p>

          </article>


          <article class="sq-klasifikasi-objective-card sq-3d-card sq-surface-3d sq-interactive sq-interactive-ripple">

            <span class="sq-klasifikasi-objective-number sq-3d-depth-1">

              03

            </span>


            <div class="sq-klasifikasi-objective-icon sq-3d-depth-2 sq-float-gentle sq-float-delay-2">

              ✿

            </div>


            <h3 class="sq-3d-depth-1">Keanekaragaman</h3>


            <p class="sq-3d-depth-1">

              Mengamati variasi organisme dan

              hubungan karakteristiknya dalam klasifikasi.

            </p>

          </article>


        </div>

      </div>

    </section>

  `;

}


/* =========================================================
04. ORGANISM ATLAS
========================================================= */

function renderOrganismAtlas(

  classificationFilter,

  organismCards

) {

  return `

    <section

      class="sq-klasifikasi-atlas sq-3d-scene"

      id="sq-klasifikasi-atlas"

    >

      <div class="sq-container">


        <div class="sq-klasifikasi-section-heading">


          <span class="sq-klasifikasi-eyebrow">

            ARSIP KEANEKARAGAMAN HAYATI

          </span>


          <h2>

            Kenali setiap spesimen.

          </h2>


          <p>

            Jelajahi berbagai jenis organisme,

            amati ciri-cirinya, dan temukan

            karakteristik yang membedakannya.

          </p>


        </div>


        <div class="sq-klasifikasi-atlas-intro sq-surface-3d">

          <div>

            <span class="sq-klasifikasi-atlas-index">

              DIGITAL SPECIMEN COLLECTION

            </span>


            <h3>

              Koleksi Organisme

            </h3>

          </div>


          <span class="sq-klasifikasi-atlas-count sq-glow-beacon">

            ${ORGANISMS.length} SPESIMEN

          </span>

        </div>


        <!-- Classification Filter -->

        <div

          class="sq-klasifikasi-filter-container"

          data-sq-klasifikasi-filter

        >

          ${classificationFilter.html}

        </div>


        <!-- Organism Collection -->

        <div

          class="sq-klasifikasi-organism-container sq-stagger"

          data-sq-organism-cards

        >

          ${organismCards.html}

        </div>


      </div>

    </section>

  `;

}


/* =========================================================
05. ORGANISM DETAIL SECTION
========================================================= */

function renderOrganismDetail(organismDetail) {

  return `

    <section

      class="sq-klasifikasi-detail-section sq-3d-scene"

      id="sq-klasifikasi-detail"

    >

      <div class="sq-container">


        <div class="sq-klasifikasi-section-heading">


          <span class="sq-klasifikasi-eyebrow">

            CATATAN SPESIMEN

          </span>


          <h2>

            Lihat lebih dekat.

          </h2>


          <p>

            Pilih salah satu organisme pada koleksi

            untuk mengenali nama, karakteristik,

            habitat, dan klasifikasinya.

          </p>


        </div>


        <div

          class="sq-klasifikasi-detail-container sq-surface-3d sq-stage-transition"

          data-sq-organism-detail

        >

          ${organismDetail.html}

        </div>


      </div>

    </section>

  `;

}


/* =========================================================
06. CLASSIFICATION CHALLENGE
========================================================= */

function renderClassificationChallenge(challenge) {

  return `

    <section class="sq-klasifikasi-challenge-section sq-3d-scene">

      <div class="sq-container">


        <div class="sq-klasifikasi-challenge-wrapper sq-surface-3d">


          <div class="sq-klasifikasi-challenge-copy">


            <span class="sq-klasifikasi-challenge-eyebrow">

              UJI HASIL PENGAMATAN

            </span>


            <h2>

              Bisakah kamu mengelompokkannya?

            </h2>


            <p>

              Gunakan pengetahuanmu tentang ciri-ciri

              organisme untuk menyelesaikan tantangan

              klasifikasi dan temukan seberapa baik

              kamu mengenali makhluk hidup.

            </p>


            <div class="sq-klasifikasi-challenge-meta">

              <span>

                <span class="sq-star-sparkle" aria-hidden="true">✦</span>

                Tantangan Interaktif

              </span>


              <span>

                <span class="sq-float-gentle" aria-hidden="true">◈</span>

                Umpan Balik Langsung

              </span>

            </div>


          </div>


          <div

            class="sq-klasifikasi-challenge-container sq-3d-depth-1"

            data-sq-klasifikasi-challenge

          >

            ${challenge.html}

          </div>


        </div>

      </div>

    </section>

  `;

}

function renderFieldNotes() {
  return `
    <section class="sq-klasifikasi-field-notes" aria-labelledby="sq-field-notes-title">
      <div class="sq-container sq-field-notes-layout">
        <div class="sq-field-notes-copy">
          <span class="sq-klasifikasi-eyebrow">CATATAN PENJELAJAH ALAM</span>
          <h2 id="sq-field-notes-title">Setiap bentuk kehidupan menyimpan petunjuk.</h2>
          <p>Amati, bandingkan, dan temukan hubungan di antara berbagai bentuk kehidupan.</p>
          <span class="sq-field-notes-hand">Lihat dekat. Catat cirinya. Temukan polanya.</span>
        </div>
        <figure class="sq-field-note-photo sq-field-note-photo--large">
          <img src="${biologyArchive}" alt="Ruang koleksi sejarah alam dengan lembar pengamatan dan spesimen" loading="lazy">
          <figcaption><span>FIG. 01</span> Ruang untuk rasa ingin tahu</figcaption>
        </figure>
        <figure class="sq-field-note-photo sq-field-note-photo--small">
          <img src="${fungiSpecimen}" alt="Catatan koleksi jamur dan mikroorganisme" loading="lazy">
          <figcaption><span>STUDY 02</span> Ragam organisme</figcaption>
        </figure>
        <span class="sq-field-note-stamp" aria-hidden="true">OBSERVE<br>· 02 ·</span>
      </div>
    </section>`;
}

function renderClassificationProcess() {
  const steps = [
    ['01', 'Amati', 'Perhatikan ciri yang tampak pada organisme.'],
    ['02', 'Bandingkan', 'Temukan persamaan dan perbedaan cirinya.'],
    ['03', 'Kenali', 'Gunakan ciri tersebut untuk mengenali organisme.'],
    ['04', 'Kelompokkan', 'Susun organisme menurut dasar yang dipelajari.'],
  ];
  return `
    <section class="sq-klasifikasi-process" aria-labelledby="sq-process-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading"><span class="sq-klasifikasi-eyebrow">METODE PENGAMATAN</span><h2 id="sq-process-title">Dari pengamatan menjadi klasifikasi</h2><p>Mulai dari ciri yang dapat diamati, lalu gunakan persamaan dan perbedaannya untuk menyusun kelompok.</p></header>
        <ol class="sq-process-flow">${steps.map(([number, title, copy]) => `<li><span class="sq-process-number">${number}</span><span class="sq-process-sketch" aria-hidden="true">${['⌕', '≋', '⌖', '⑂'][Number(number) - 1]}</span><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
      </div>
    </section>`;
}

function renderSpecimenGallery() {
  const specimens = [
    { number: 'COLLECTION 01', title: 'Daun dalam pengamatan', src: plantSpecimen, alt: 'Spesimen daun suplir pada kertas herbarium', className: 'plant' },
    { number: 'COLLECTION 02', title: 'Sayap dan pola', src: animalSpecimen, alt: 'Kupu-kupu spesimen pada lembar koleksi', className: 'insect' },
    { number: 'COLLECTION 03', title: 'Jamur & mikroorganisme', src: fungiSpecimen, alt: 'Lembar spesimen jamur dan mikroorganisme', className: 'fungi' },
    { number: 'HABITAT 04', title: 'Kanopi hutan hujan', src: rainforestHabitat, alt: 'Habitat hutan hujan tropis', className: 'forest' },
    { number: 'HABITAT 05', title: 'Kehidupan perairan', src: aquaticHabitat, alt: 'Habitat terumbu karang dan kehidupan perairan', className: 'water' },
  ];
  return `
    <section class="sq-klasifikasi-gallery" aria-labelledby="sq-gallery-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading"><span class="sq-klasifikasi-eyebrow">ARSIP VISUAL · 05 CATATAN</span><h2 id="sq-gallery-title">A world full of life</h2><p>Keanekaragaman kehidupan hadir dalam aneka bentuk dan habitat—siap diamati lebih dekat.</p></header>
        <div class="sq-specimen-gallery">${specimens.map((item) => `<figure class="sq-specimen-tile sq-specimen-tile--${item.className}"><button type="button" data-sq-specimen-open data-image="${item.src}" data-alt="${item.alt}" aria-label="Perbesar: ${item.title}"><img src="${item.src}" alt="${item.alt}" loading="lazy"><span class="sq-specimen-zoom" aria-hidden="true">↗</span></button><figcaption><span>${item.number}</span><strong>${item.title}</strong></figcaption></figure>`).join('')}</div>
      </div>
      <dialog class="sq-specimen-dialog" data-sq-specimen-dialog aria-label="Tampilan spesimen"><button type="button" data-sq-specimen-close aria-label="Tutup gambar">×</button><img alt=""></dialog>
    </section>`;
}

function renderHabitatStory() {
  return `<section class="sq-klasifikasi-habitat" aria-labelledby="sq-habitat-title"><div class="sq-habitat-image" style="--habitat-image:url('${meadowHabitat}')" role="img" aria-label="Lanskap padang rumput dan pegunungan"></div><div class="sq-habitat-note"><span class="sq-klasifikasi-eyebrow">FIELD NOTE · HABITAT</span><h2 id="sq-habitat-title">Every living thing has a place.</h2><p>Perhatikan beragam organisme yang dapat ditemukan pada lingkungan berbeda. Habitat memberi konteks untuk mengamati bentuk dan ciri kehidupan.</p><a href="#sq-klasifikasi-atlas" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas">Lihat koleksi organisme <span aria-hidden="true">→</span></a></div><span class="sq-habitat-index" aria-hidden="true">OBSERVATION<br>02 / 05</span></section>`;
}

function renderLearningMethod() {
  const activities = [
    ['01', 'Materi interaktif', 'Pelajari catatan bab dan submateri yang tersedia dari server.'],
    ['02', 'Koleksi visual', 'Amati detail organisme pada atlas spesimen halaman ini.'],
    ['03', 'Tantangan klasifikasi', 'Latih pengamatanmu melalui tantangan interaktif dan umpan balik.'],
  ];
  return `<section class="sq-klasifikasi-method"><div class="sq-container"><header class="sq-klasifikasi-section-heading"><span class="sq-klasifikasi-eyebrow">CATATAN KEGIATAN</span><h2>Learn through exploration</h2><p>Belajar dengan mengamati, membaca, dan mencoba.</p></header><div class="sq-method-notes">${activities.map(([number,title,copy]) => `<article><span>${number}</span><div><h3>${title}</h3><p>${copy}</p></div><b aria-hidden="true">✳</b></article>`).join('')}</div></div></section>`;
}

function renderFinalCTA() {
  return `<section class="sq-klasifikasi-closing" data-sq-klasifikasi-closing aria-labelledby="sq-closing-title"><div class="sq-closing-leaf sq-closing-leaf--one" aria-hidden="true">❧</div><div class="sq-closing-leaf sq-closing-leaf--two" aria-hidden="true">❧</div><div class="sq-container"><span>FIELD JOURNAL · ENTRY 02</span><h2 id="sq-closing-title">Your next discovery starts here.</h2><p>Kenali keanekaragaman makhluk hidup dan temukan keunikan setiap organisme melalui perjalanan belajar SciQuest7.</p><a href="/login" data-api-continue-learning>Masuk dan Mulai Belajar <span aria-hidden="true">→</span></a></div></section>`;
}


/* =========================================================
07. PAGE RENDERER
========================================================= */

export function renderPage({ state, navigate }) {


  /* ================================================
     CREATE ORGANISM DETAIL
  ================================================ */

  const organismDetail = createOrganismDetail({

    organisms: ORGANISMS,

  });


  /* ================================================
     CREATE ORGANISM CARDS
  ================================================ */

  const organismCards = createOrganismCards({

    organisms: ORGANISMS,

    onSelect: (organismId) => {

      organismDetail.selectOrganism(organismId);

    },

  });


  /* ================================================
     CREATE CLASSIFICATION FILTER
  ================================================ */

  const classificationFilter = createClassificationFilter({

    organisms: ORGANISMS,

    onFilter: (filteredOrganisms) => {

      organismCards.setOrganisms(
        filteredOrganisms
      );

    },

  });


  /* ================================================
     CREATE CLASSIFICATION CHALLENGE
  ================================================ */

  const challenge = createClassificationChallenge({

    organisms: ORGANISMS,

    onSelect: (organismId) => {

      organismDetail.selectOrganism(organismId);

    },

  });


  /* ================================================
     COMPLETE PAGE HTML
  ================================================ */

  const pageHTML = `

    <div class="

      sq-page

      sq-world

      sq-world--klasifikasi

      sq-klasifikasi-page

    ">


      ${renderClassificationHero()}


      ${renderFieldNotes()}


      ${renderChapterContainer()}


      ${renderClassificationProcess()}


      ${renderSpecimenGallery()}


      ${renderHabitatStory()}


      ${renderOrganismAtlas(

        classificationFilter,

        organismCards

      )}


      ${renderOrganismDetail(

        organismDetail

      )}


      ${renderClassificationChallenge(

        challenge

      )}

      ${renderLearningMethod()}


      ${renderFinalCTA()}


    </div>

  `;


  /* ================================================
     RETURN PAGE
  ================================================ */

  return {

    html: pageHTML,


    /* ================================================
       FEATURE MOUNTING
    ================================================ */

    mount({ outlet }) {

      if (!outlet) {

        return;

      }


      const cleanupFunctions = [];

      const closingCTA = outlet.querySelector('[data-sq-klasifikasi-closing]');
      cleanupFunctions.push(mountChapterLearning({
        container: outlet.querySelector('[data-sq-chapter-api-learning]'),
        chapterTitle: 'Klasifikasi Makhluk Hidup',
        navigate,
        closingCTA
      }));


      /* --------------------------------------------
         MOUNT CLASSIFICATION FILTER
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: classificationFilter, selector: '[data-sq-klasifikasi-filter]', cleanupFunctions, label: 'Filter klasifikasi' });


      /* --------------------------------------------
         MOUNT ORGANISM CARDS
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: organismCards, selector: '[data-sq-organism-cards]', cleanupFunctions, label: 'Kartu organisme' });


      /* --------------------------------------------
         MOUNT ORGANISM DETAILS
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: organismDetail, selector: '[data-sq-organism-detail]', cleanupFunctions, label: 'Detail organisme' });


      /* --------------------------------------------
         MOUNT CLASSIFICATION CHALLENGE
      -------------------------------------------- */

      mountFeature({ root: outlet, feature: challenge, selector: '[data-sq-klasifikasi-challenge]', cleanupFunctions, label: 'Tantangan klasifikasi' });

      const specimenDialog = outlet.querySelector('[data-sq-specimen-dialog]');
      const openSpecimen = (event) => {
        const trigger = event.target.closest?.('[data-sq-specimen-open]');
        if (!trigger || !specimenDialog) return;
        const image = specimenDialog.querySelector('img');
        image.src = trigger.dataset.image;
        image.alt = trigger.dataset.alt || '';
        specimenDialog.showModal();
      };
      const closeSpecimen = () => specimenDialog?.close();
      outlet.addEventListener('click', openSpecimen);
      specimenDialog?.querySelector('[data-sq-specimen-close]')?.addEventListener('click', closeSpecimen);
      cleanupFunctions.push(() => {
        outlet.removeEventListener('click', openSpecimen);
        specimenDialog?.querySelector('[data-sq-specimen-close]')?.removeEventListener('click', closeSpecimen);
      });


      /* --------------------------------------------
         NAVIGATION
      -------------------------------------------- */

      function handlePageNavigation(event) {

        const link = event.target.closest?.(

          '[data-sq-klasifikasi-navigation]'

        );


        if (!link) {

          return;

        }


        event.preventDefault();


        const path = link.getAttribute(

          'data-sq-klasifikasi-navigation'

        );


        if (
          path &&
          typeof navigate === 'function'
        ) {

          navigate(path);

        }

      }


      outlet.addEventListener(

        'click',

        handlePageNavigation

      );


      /* --------------------------------------------
         SCROLL NAVIGATION
      -------------------------------------------- */

      function handleScrollNavigation(event) {

        const link = event.target.closest?.(

          '[data-sq-klasifikasi-scroll]'

        );


        if (!link) {

          return;

        }


        event.preventDefault();


        const targetId = link.getAttribute(

          'data-sq-klasifikasi-scroll'

        );


        const target = outlet.querySelector(

          `#${targetId}`

        );


        target?.scrollIntoView({

          behavior: 'smooth',

          block: 'start',

        });

      }


      outlet.addEventListener(

        'click',

        handleScrollNavigation

      );


      /* --------------------------------------------
         UPDATE ACTIVE MATERIAL
      -------------------------------------------- */

      if (

        state &&

        typeof state.setActiveMaterial === 'function'

      ) {

        state.setActiveMaterial(

          'klasifikasi-makhluk-hidup'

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
08. OPTIONAL DATA ACCESS
========================================================= */

export function getClassificationOrganismCount() {

  return ORGANISMS.length;

}


/* =========================================================
   END OF KLASIFIKASI MAKHLUK HIDUP PAGE
========================================================= */
