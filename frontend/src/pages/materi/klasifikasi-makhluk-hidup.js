/* =========================================================
   SCIQUEST 7
   MATERI: KLASIFIKASI MAKHLUK HIDUP

01. Impor data dan fitur pembelajaran
02. Status penjelajah dan panduan Lumi
03. Hero museum
04. Koleksi atlas organisme
05. Catatan kurator
06. Galeri fragmen
07. Habitat
08. Metode belajar
09. Materi dan tantangan
10. Penutup pameran
11. Renderer dan pemasangan fitur

   Visual direction:
   Arsip Spesimen Sejarah Alam
========================================================= */


/* =========================================================
01. IMPOR DATA DAN FITUR PEMBELAJARAN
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
  mountChapterLearning,
  renderChapterContainer,
} from '../../features/pembelajaran/integrasi-backend.js';
import { mountFeature } from '../../features/pembelajaran/mount-feature.js';
import '../../styles/full-width-layout.css';
import '../../styles/klasifikasi-museum.css';
import { isAuthenticated } from '../../services/auth-service.js';
import { getXPTransactions } from '../../services/progres-service.js';



/* =========================================================
   02. STATUS PENJELAJAH DAN PANDUAN LUMI
========================================================= */
function renderForestGameHUD() {
  return '<div class="sq-forest-hud-wrap"><header class="sq-forest-game-hud" aria-label="Status penjelajah">' +
    '<div class="sq-forest-hud-player"><span class="sq-forest-hud-avatar" aria-hidden="true">A</span>' +
    '<span class="sq-forest-hud-identity"><strong>Penjelajah</strong><small><span data-sq-forest-level>LVL --</span><i aria-hidden="true">·</i> PENJELAJAH BIOLOGI</small></span>' +
    '<span class="sq-forest-hud-xp"><span class="sq-forest-hud-xp-track"><i data-sq-forest-xp-fill></i></span><small data-sq-forest-xp-copy>XP sedang disinkronkan…</small></span></div>' +
    '<a class="sq-forest-hud-quest" href="#sq-klasifikasi-atlas" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas"><span class="sq-forest-quest-pulse" aria-hidden="true"></span>' +
    '<span><small>MISI AKTIF</small><strong>Amati 12 Spesimen</strong><em>+100 XP</em></span><span class="sq-forest-quest-badge" aria-label="Badge quest">✦</span></a>' +
    '</header></div>';
}

function renderForestLumi() {
  return '<aside class="sq-forest-lumi" aria-label="Asisten Lumi">' +
    '<div class="sq-forest-lumi-bubble" data-sq-forest-lumi-tip aria-live="polite">Halo, Penjelajah! Selamat datang di Arsip Sejarah Alam.</div>' +
    '<button class="sq-forest-lumi-toggle" type="button" data-sq-forest-lumi-toggle aria-expanded="false" aria-label="Buka panduan Lumi">' +
    '<span class="sq-forest-lumi-aura" aria-hidden="true"></span><span class="sq-forest-lumi-wing sq-forest-lumi-wing--left" aria-hidden="true"></span>' +
    '<span class="sq-forest-lumi-wing sq-forest-lumi-wing--right" aria-hidden="true"></span><span class="sq-forest-lumi-core" aria-hidden="true"><i></i><i></i></span>' +
    '<span class="sq-forest-lumi-spark" aria-hidden="true">✦</span></button><span class="sq-forest-lumi-caption">LUMI · PANDUAN MUSEUM</span></aside>';
}


/* =========================================================
03. HERO MUSEUM
========================================================= */

function renderClassificationHero() {
  return `
    <section class="sq-klasifikasi-hero sq-museum-hero" aria-labelledby="sq-museum-title">
      <div class="sq-container">
        <nav class="sq-klasifikasi-breadcrumb sq-museum-breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-sq-klasifikasi-navigation="/">Beranda</a>
          <span aria-hidden="true">/</span>
          <a href="/materi" data-sq-klasifikasi-navigation="/materi">Materi</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Klasifikasi Makhluk Hidup</span>
        </nav>

        <div class="sq-museum-hero-layout">
          <div class="sq-museum-hero-copy">
            <span class="sq-museum-exhibit-label"><i aria-hidden="true"></i> EXHIBIT 02 · KOLEKSI BIOLOGI</span>
            <span class="sq-museum-hero-kicker">MUSEUM SEJARAH ALAM · KOLEKSI SAINS</span>
            <h1 id="sq-museum-title" class="sq-klasifikasi-hero-title">Klasifikasi Makhluk Hidup<span>.</span></h1>
            <p class="sq-klasifikasi-hero-subtitle">Sebuah arsip kehidupan, dirawat melalui pengamatan dan pengetahuan.</p>
            <article class="museum-placard placard--panel sq-museum-hero-description">
              <header class="museum-placard-header"><span class="museum-placard-catalog">CAT. 02 — 001</span><span class="museum-placard-category">DESKRIPSI PAMERAN</span></header>
              <p class="sq-klasifikasi-hero-description">Amati ciri setiap organisme, bandingkan persamaannya, lalu telusuri alasan pengelompokannya ke dalam kingdom.</p>
              <footer class="museum-placard-footer">Catatan Kurator · Ruang Biologi</footer>
            </article>
            <div class="sq-museum-hero-meta" aria-label="Informasi pameran">
              <span>12 SPESIMEN TERKURASI</span><i aria-hidden="true"></i><span>4 KINGDOM</span><i aria-hidden="true"></i><span>IPA · KELAS VII</span>
            </div>
            <div class="sq-museum-hero-actions">
              <a href="#sq-klasifikasi-atlas" class="sq-klasifikasi-start-button" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas">
                Jelajahi Koleksi <span aria-hidden="true">→</span>
              </a>
              <a href="#sq-chapter-learning" class="sq-klasifikasi-journal-link" data-sq-klasifikasi-scroll="sq-chapter-learning">
                Baca catatan kurator <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div class="sq-museum-hero-display" aria-label="Etalase utama museum biologi">
            <div class="sq-museum-display-topline"><span>ARSIP SEJARAH ALAM</span><span>ROOM 02 / 04</span></div>
            <div class="sq-museum-display-scene">
              <div class="sq-museum-display-halo" aria-hidden="true"></div>
              <figure class="sq-museum-hero-main-specimen">
                <img src="${biologyArchive}" alt="Ruang koleksi sejarah alam dengan suasana galeri museum" fetchpriority="high">
                <figcaption><span>RUANG KOLEKSI</span><strong>Kehidupan, diamati.</strong></figcaption>
              </figure>
              <figure class="sq-museum-hero-side-specimen sq-museum-hero-side-specimen--plant">
                <img src="${plantSpecimen}" alt="Spesimen tumbuhan dari koleksi herbarium" loading="eager">
                <figcaption>HERBARIUM · 012</figcaption>
              </figure>
              <figure class="sq-museum-hero-side-specimen sq-museum-hero-side-specimen--animal">
                <img src="${animalSpecimen}" alt="Spesimen kupu-kupu dalam koleksi zoologi" loading="eager">
                <figcaption>ZOOLOGI · 001</figcaption>
              </figure>
              <span class="sq-museum-display-serial">BIO / 02 — KOLEKSI TERKURASI</span>
            </div>
            <div class="sq-museum-display-bottomline"><span>AMATI DENGAN RASA INGIN TAHU</span><span>SCIQUEST 7 · MUSEUM BIOLOGI</span></div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
04. KOLEKSI ATLAS ORGANISME
========================================================= */

function renderOrganismAtlas(classificationFilter, organismCards) {
  return `
    <section class="sq-klasifikasi-atlas sq-museum-atlas" id="sq-klasifikasi-atlas" aria-labelledby="sq-museum-atlas-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading sq-museum-atlas-heading">
          <span class="sq-klasifikasi-eyebrow">01 — GALERI SPESIMEN</span>
          <h2 id="sq-museum-atlas-title">Koleksi kehidupan.</h2>
          <p>Setiap etalase menyimpan kisah organisme. Pilih kelompok untuk menelusuri ciri, kingdom, dan habitatnya.</p>
          <span class="sq-museum-atlas-total"><strong>12</strong><small>SPESIMEN TERKATALOG</small></span>
        </header>

        <div class="sq-klasifikasi-filter-container sq-museum-filter-container" data-sq-klasifikasi-filter>
          ${classificationFilter.html}
        </div>

        <div class="sq-klasifikasi-organism-container sq-stagger sq-museum-organism-container" data-sq-organism-cards>
          ${organismCards.html}
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
05. CATATAN KURATOR
========================================================= */

function renderFieldNotes() {
  return `
    <section class="sq-klasifikasi-field-notes sq-museum-curator-note" aria-labelledby="sq-field-notes-title">
      <div class="sq-container sq-field-notes-layout">
        <article class="sq-field-notes-copy museum-placard placard--quote">
          <header class="museum-placard-header"><span class="museum-placard-catalog">CAT. 02 — 014</span><span class="museum-placard-category">02 — CATATAN KURATOR</span></header>
          <h2 id="sq-field-notes-title">Setiap spesimen menyimpan petunjuk kehidupan.</h2>
          <p>Amati bentuk, struktur, dan kebiasaan organisme. Detail tersebut membantu kita memahami hubungan antara makhluk hidup dan lingkungannya.</p>
          <span class="sq-field-notes-hand">Amati dengan saksama, pahami dengan mendalam.</span>
          <footer class="museum-placard-footer">Catatan Kurator · Pengamatan morfologi</footer>
        </article>
        <figure class="sq-field-note-photo sq-field-note-photo--large">
          <img src="${biologyArchive}" alt="Ruang pamer koleksi sejarah alam" loading="lazy">
          <figcaption><span>FIG. 01</span> Ruang koleksi sejarah alam</figcaption>
        </figure>
        <figure class="sq-field-note-photo sq-field-note-photo--small">
          <img src="${fungiSpecimen}" alt="Spesimen jamur dalam koleksi biologi" loading="lazy">
          <figcaption><span>STUDY 02</span> Ragam bentuk kehidupan</figcaption>
        </figure>
        <span class="sq-field-note-stamp" aria-hidden="true">BIOLOGY<br>· 02 ·</span>
      </div>
    </section>
  `;
}

/* =========================================================
 06. GALERI FRAGMEN
========================================================= */

function renderSpecimenGallery() {
  const specimens = [
    { number: 'KATALOG 001', title: 'Koleksi herbarium', src: plantSpecimen, alt: 'Spesimen daun suplir pada kertas herbarium', className: 'plant' },
    { number: 'KATALOG 002', title: 'Koleksi sayap', src: animalSpecimen, alt: 'Kupu-kupu dalam koleksi spesimen zoologi', className: 'insect' },
    { number: 'KATALOG 003', title: 'Kajian jamur', src: fungiSpecimen, alt: 'Spesimen jamur dan mikroorganisme', className: 'fungi' },
    { number: 'HABITAT 004', title: 'Spesimen hutan hujan', src: rainforestHabitat, alt: 'Habitat hutan hujan tropis', className: 'forest' },
    { number: 'HABITAT 005', title: 'Kehidupan perairan', src: aquaticHabitat, alt: 'Habitat terumbu karang dan kehidupan perairan', className: 'water' },
  ];
  return `
    <section class="sq-klasifikasi-gallery sq-museum-visual-index" aria-labelledby="sq-gallery-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading">
          <span class="sq-klasifikasi-eyebrow">03 — GALERI FRAGMEN · 05 CATATAN</span>
          <h2 id="sq-gallery-title">Fragmen dari koleksi.</h2>
          <p>Catatan visual yang memperlihatkan keragaman bentuk dan habitat dari dunia kehidupan.</p>
        </header>
        <div class="sq-specimen-gallery">
          ${specimens.map((item) => `<figure class="sq-specimen-tile museum-placard placard--label sq-specimen-tile--${item.className}"><button class="museum-specimen-mount" type="button" data-sq-specimen-open data-image="${item.src}" data-alt="${item.alt}" aria-label="Perbesar: ${item.title}"><img src="${item.src}" alt="${item.alt}" loading="lazy"><span class="sq-specimen-zoom" aria-hidden="true">↗</span></button><figcaption class="museum-placard-caption"><span>${item.number}</span><strong>${item.title}</strong></figcaption></figure>`).join('')}
        </div>
      </div>
      <dialog class="sq-specimen-dialog" data-sq-specimen-dialog aria-label="Tampilan spesimen"><button type="button" data-sq-specimen-close aria-label="Tutup gambar">×</button><img alt=""></dialog>
    </section>
  `;
}

/* =========================================================
 07. HABITAT
========================================================= */

function renderHabitatStory() {
  return `
    <section class="sq-klasifikasi-habitat sq-museum-habitat" aria-labelledby="sq-habitat-title">
      <div class="sq-habitat-image" style="--habitat-image:url('${rainforestHabitat}')" role="img" aria-label="Habitat hutan hujan tropis yang menjadi ruang hidup beragam organisme"></div>
      <article class="sq-habitat-note museum-placard placard--panel placard--blue">
        <header class="museum-placard-header"><span class="museum-placard-catalog">CAT. 02 — 021</span><span class="museum-placard-category">04 — CATATAN HABITAT</span></header>
        <h2 id="sq-habitat-title">Kehidupan selalu terhubung dengan tempatnya.</h2>
        <p>Habitat menyediakan air, cahaya, suhu, dan makanan. Faktor-faktor ini memengaruhi cara organisme bertahan dan beradaptasi.</p>
        <a href="#sq-klasifikasi-atlas" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas">Kembali ke katalog <span aria-hidden="true">→</span></a>
        <footer class="museum-placard-footer">Catatan Kurator · Organisme dan habitat</footer>
      </article>
      <span class="sq-habitat-index" aria-hidden="true">ROOM 02<br>04 / HABITAT</span>
    </section>
  `;
}

/* =========================================================
 08. METODE BELAJAR
========================================================= */

function renderLearningMethod() {
  const activities = [
    ['01', 'Amati spesimen', 'Perhatikan bentuk dan bagian tubuh organisme.'],
    ['02', 'Bandingkan ciri', 'Temukan persamaan dan perbedaan antarkelompok.'],
    ['03', 'Tarik kesimpulan', 'Gunakan bukti pengamatan untuk menentukan kingdom.'],
  ];
  return `
    <section class="sq-klasifikasi-method" aria-labelledby="sq-method-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading">
          <span class="sq-klasifikasi-eyebrow">05 — METODE PENGAMATAN</span>
          <h2 id="sq-method-title">Belajar melalui penjelajahan.</h2>
          <p>Ikuti langkah sederhana untuk membaca setiap spesimen.</p>
        </header>
        <div class="sq-method-notes">
          ${activities.map(([number,title,copy]) => `
            <article class="museum-placard placard--note">
              <header class="museum-placard-header"><span class="museum-placard-catalog">LANGKAH ${number}</span><span class="museum-placard-category">METODE ILMIAH</span></header>
              <span class="sq-method-step-number">${number}</span>
              <div><h3>${title}</h3><p>${copy}</p></div>
              <footer class="museum-placard-footer">Catatan Lapangan · Pengamatan</footer>
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
 09. MATERI DAN TANTANGAN
========================================================= */

function renderChapterLearning() {
  return `
    <section class="sq-klasifikasi-chapter" aria-labelledby="sq-chapter-heading">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading">
          <span class="sq-klasifikasi-eyebrow">06 — MATERI DAN TANTANGAN</span>
          <h2 id="sq-chapter-heading">Uji hasil pengamatanmu.</h2>
          <p>Baca materi yang tersedia, lalu kerjakan tantangan untuk memeriksa pemahamanmu.</p>
        </header>
      </div>
      ${renderChapterContainer()}
    </section>
  `;
}

/* =========================================================
 10. PENUTUP PAMERAN
========================================================= */

function renderFinalCTA() {
  return `
    <section class="sq-klasifikasi-closing sq-museum-closing" data-sq-klasifikasi-closing aria-labelledby="sq-closing-title">
      <div class="sq-container">
        <article class="museum-placard placard--panel placard--dark">
          <header class="museum-placard-header"><span class="museum-placard-catalog">EXHIBIT 02 · 07</span><span class="museum-placard-category">PENUTUP PAMERAN</span></header>
          <h2 id="sq-closing-title">Terus mengamati. Terus menemukan.</h2>
          <p>Setiap pengamatan membuka pertanyaan baru. Lanjutkan perjalanan sainsmu melalui materi berikutnya.</p>
          <a href="/login" data-api-continue-learning>Masuk dan Lanjutkan Belajar <span aria-hidden="true">→</span></a>
          <footer class="museum-placard-footer">Museum Sejarah Alam · SciQuest 7</footer>
        </article>
      </div>
    </section>
  `;
}


/* =========================================================
11. RENDERER HALAMAN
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
     COMPLETE PAGE HTML
  ================================================ */

  const pageHTML = `

    <div class="

      sq-page

      sq-world

      sq-world--klasifikasi

      sq-klasifikasi-page

    " sq-route-motion-target data-sq-forest-world data-sq-museum-world>

      <div class="sq-museum-ambient" aria-hidden="true"></div>
      ${renderForestGameHUD()}
      ${renderClassificationHero()}

      ${renderOrganismAtlas(
        classificationFilter,
        organismCards
      )}

      ${organismDetail.html}

      ${renderFieldNotes()}

      ${renderSpecimenGallery()}

      ${renderHabitatStory()}

      ${renderLearningMethod()}

      ${renderChapterLearning()}

      ${renderFinalCTA()}
      ${renderForestLumi()}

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

      /* Forest HUD: sync the existing XP service without blocking page render. */
      let forestPageActive = true;
      const forestXpFill = outlet.querySelector('[data-sq-forest-xp-fill]');
      const forestXpCopy = outlet.querySelector('[data-sq-forest-xp-copy]');
      const forestLevel = outlet.querySelector('[data-sq-forest-level]');
      if (isAuthenticated()) {
        getXPTransactions({ limit: 1 }).then((rewardData) => {
          if (!forestPageActive) return;
          const summary = rewardData?.summary || {};
          const level = Math.max(1, Number(summary.level) || 1);
          const currentLevelXP = Math.max(0, Number(summary.currentLevelXP) || 0);
          const nextLevelXP = Math.max(1, Number(summary.nextLevelXP) || 100);
          const totalXP = Math.max(0, Number(summary.totalXP) || 0);
          const progress = Math.min(100, (currentLevelXP / nextLevelXP) * 100);
          if (forestLevel) forestLevel.textContent = 'LVL ' + String(level).padStart(2, '0');
          if (forestXpFill) forestXpFill.style.width = progress.toFixed(1) + '%';
          if (forestXpCopy) forestXpCopy.textContent = totalXP.toLocaleString('id-ID') + ' XP · ' + currentLevelXP.toLocaleString('id-ID') + '/' + nextLevelXP.toLocaleString('id-ID') + ' NEXT';
        }).catch(() => {
          if (forestPageActive && forestXpCopy) forestXpCopy.textContent = 'XP belum tersedia';
        });
      } else {
        if (forestLevel) forestLevel.textContent = 'LVL --';
        if (forestXpCopy) forestXpCopy.textContent = 'Masuk untuk menyinkronkan XP';
      }

      /* Lumi memberi panduan sesuai ruang pamer yang sedang dibaca. */
      const forestLumi = outlet.querySelector('.sq-forest-lumi');
      const forestLumiToggle = outlet.querySelector('[data-sq-forest-lumi-toggle]');
      const forestLumiTip = outlet.querySelector('[data-sq-forest-lumi-tip]');
      const museumMessages = [
        { selector: '.sq-klasifikasi-hero', text: 'Selamat datang. Mulailah dengan membaca pengantar pameran.' },
        { selector: '#sq-klasifikasi-atlas', text: 'Pilih kategori untuk menyaring koleksi spesimen.' },
        { selector: '.sq-klasifikasi-field-notes', text: 'Baca catatan kurator dan amati ciri yang paling menonjol.' },
        { selector: '.sq-klasifikasi-habitat', text: 'Hubungkan karakteristik organisme dengan habitatnya.' },
        { selector: '#sq-chapter-learning', text: 'Gunakan materi dan tantangan untuk menguji pemahaman.' }
      ];
      let museumScrollFrame = 0;
      const updateLumiOnScroll = () => {
        if (museumScrollFrame || !forestPageActive) return;
        museumScrollFrame = window.requestAnimationFrame(() => {
          museumScrollFrame = 0;
          if (!forestLumiTip) return;
          let message = museumMessages[0].text;
          museumMessages.forEach((item) => {
            const target = outlet.querySelector(item.selector);
            if (target && target.getBoundingClientRect().top < window.innerHeight * .64) message = item.text;
          });
          forestLumiTip.textContent = message;
        });
      };
      const toggleForestLumi = () => {
        const isOpen = forestLumi?.classList.toggle('is-open') === true;
        forestLumiToggle?.setAttribute('aria-expanded', String(isOpen));
      };
      forestLumiToggle?.addEventListener('click', toggleForestLumi);
      window.addEventListener('scroll', updateLumiOnScroll, { passive: true });
      updateLumiOnScroll();
      cleanupFunctions.push(() => {
        forestPageActive = false;
        forestLumiToggle?.removeEventListener('click', toggleForestLumi);
        window.removeEventListener('scroll', updateLumiOnScroll);
        if (museumScrollFrame) window.cancelAnimationFrame(museumScrollFrame);
      });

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

      const openOrganismDetail = (event) => {
        const trigger = event.target.closest?.('[data-sq-organism]');
        if (!trigger || !outlet.contains(trigger)) return;
        organismDetail.open();
      };
      outlet.addEventListener('click', openOrganismDetail);
      cleanupFunctions.push(() => {
        outlet.removeEventListener('click', openOrganismDetail);
        organismDetail.close();
      });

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
