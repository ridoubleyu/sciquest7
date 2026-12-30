/* =========================================================
   SCIQUEST 7
   MATERI: KLASIFIKASI MAKHLUK HIDUP

1. Import Learning Features
2. Hero Section
3. Organism Atlas
4. Classification Exploration
5. Organism Detail Section
6. Classification Challenge
7. Page Renderer
8. Feature Mounting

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
  mountChapterLearning,
  renderChapterContainer,
} from '../../features/pembelajaran/integrasi-backend.js';
import { mountFeature } from '../../features/pembelajaran/mount-feature.js';
import '../../styles/full-width-layout.css';
import '../../styles/klasifikasi-museum.css';
import { isAuthenticated } from '../../services/auth-service.js';
import { getXPTransactions } from '../../services/progres-service.js';



/* =========================================================
   WORLD 02 — LIVING FOREST ATMOSPHERE + GAME HUD
   Ambient foliage, rays, spores and fireflies are built
   directly from inline SVG and CSS. No background images.
========================================================= */
function renderForestAtmosphere() {
  const fireflyPositions = [[7,18],[13,42],[18,77],[25,24],[31,63],[38,13],[44,48],[52,79],[58,29],[64,60],[70,16],[76,45],[82,72],[88,26],[93,54],[22,89],[48,92],[97,84]];
  const fireflies = fireflyPositions.map(([x,y], index) =>
    '<span class="sq-forest-firefly" style="--firefly-x:' + x + '%;--firefly-y:' + y + '%;--firefly-delay:' + (index * -.73).toFixed(2) + 's;--firefly-duration:' + (5.8 + (index % 5) * .8).toFixed(1) + 's"></span>'
  ).join('');
  const spores = Array.from({ length: 12 }, (_, index) =>
    '<span class="sq-forest-spore" style="--spore-x:' + (5 + ((index * 17) % 91)) + '%;--spore-delay:' + (index * -.91).toFixed(2) + 's;--spore-duration:' + (12 + (index % 4) * 2.1).toFixed(1) + 's"></span>'
  ).join('');

  const landscape = [
    '<svg class="sq-forest-landscape" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">',
    '<defs><linearGradient id="sqForestFarCanopy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#164B38"/><stop offset="1" stop-color="#061D17"/></linearGradient>',
    '<linearGradient id="sqForestNearCanopy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D3B2A"/><stop offset="1" stop-color="#03130F"/></linearGradient>',
    '<linearGradient id="sqForestFern" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4E9A62"/><stop offset="1" stop-color="#0A3B29"/></linearGradient>',
    '<radialGradient id="sqForestMistGlow"><stop offset="0" stop-color="#A7F3D0" stop-opacity=".28"/><stop offset="1" stop-color="#A7F3D0" stop-opacity="0"/></radialGradient>',
    '<filter id="sqForestSoftGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter></defs>',
    '<g data-sq-forest-parallax="-0.035"><ellipse cx="840" cy="660" rx="780" ry="250" fill="url(#sqForestMistGlow)" filter="url(#sqForestSoftGlow)"/><path d="M0 600Q170 430 360 560T760 525T1170 535T1600 490V1000H0Z" fill="#174A36" opacity=".38"/><path d="M0 700Q240 510 460 655T920 640T1320 610T1600 660V1000H0Z" fill="#0C3928" opacity=".48"/></g>',
    '<g data-sq-forest-parallax="-0.075" fill="url(#sqForestFarCanopy)" opacity=".82"><path d="M40 790V265Q5 266 0 208Q48 150 93 205Q84 126 145 94Q209 133 191 219Q248 176 284 224Q274 285 231 298V790Z"/><path d="M310 790V210Q280 210 277 156Q329 101 373 148Q377 62 438 38Q499 76 479 165Q540 122 571 180Q559 235 516 251V790Z"/><path d="M1040 790V240Q1000 234 1002 180Q1053 120 1098 165Q1110 78 1167 54Q1226 87 1211 177Q1262 130 1305 184Q1295 243 1250 263V790Z"/><path d="M1320 790V260Q1288 253 1291 203Q1342 148 1380 185Q1393 94 1450 72Q1510 104 1492 195Q1544 155 1580 211Q1574 268 1534 284V790Z"/></g>',
    '<g data-sq-forest-parallax="-0.12" fill="url(#sqForestNearCanopy)" opacity=".92"><path d="M0 1000V430Q34 407 65 355Q82 305 116 282Q150 305 163 362Q197 388 224 444V1000Z"/><path d="M190 1000V520Q225 485 252 430Q282 390 315 380Q354 403 366 470Q396 495 425 546V1000Z"/><path d="M1225 1000V505Q1260 467 1291 405Q1320 357 1353 350Q1391 379 1403 443Q1440 480 1475 532V1000Z"/><path d="M1450 1000V445Q1480 416 1510 360Q1540 317 1570 310Q1602 347 1600 399V1000Z"/><path d="M95 0Q104 120 85 205T115 392M1460 0Q1418 124 1450 223T1410 395" fill="none" stroke="#061A12" stroke-width="30" stroke-linecap="round"/></g>',
    '<g data-sq-forest-parallax="-0.17" fill="none" stroke="#276B48" stroke-linecap="round" opacity=".8"><path d="M60 0Q95 105 55 175T92 330T38 475" stroke-width="8"/><path d="M1525 0Q1480 85 1530 160T1490 315T1565 455" stroke-width="7"/><path d="M150 0Q185 85 164 150T206 268" stroke-width="4"/><path d="M1385 0Q1354 90 1385 153T1350 292" stroke-width="4"/></g>',
    '<g data-sq-forest-parallax="-0.2" fill="url(#sqForestFern)" opacity=".9"><path d="M0 1000Q22 900 108 850Q70 933 104 968Q122 874 205 824Q160 917 173 954Q216 858 295 838Q244 920 254 1000Z"/><path d="M1600 1000Q1572 899 1491 847Q1526 932 1492 968Q1472 873 1390 820Q1437 916 1421 956Q1380 858 1302 835Q1354 922 1343 1000Z"/></g></svg>'
  ].join('');

  const leftFern = '<svg class="sq-forest-edge-art sq-forest-edge-art--left" viewBox="0 0 180 330" xmlns="http://www.w3.org/2000/svg"><path d="M18 330Q65 250 47 164T70 0" fill="none" stroke="#174B31" stroke-width="7" stroke-linecap="round"/><g fill="#2C7046" stroke="#6CB477" stroke-opacity=".28"><path d="M54 198Q5 163 8 122Q53 130 64 169Z"/><path d="M57 166Q93 116 139 121Q122 166 57 177Z"/><path d="M49 121Q7 83 26 45Q67 66 61 112Z"/><path d="M59 101Q90 54 132 63Q112 104 59 111Z"/><path d="M39 270Q2 237 10 204Q48 211 54 252Z"/><path d="M54 249Q100 205 142 219Q111 256 54 258Z"/></g><path d="M126 318Q140 288 131 266Q166 262 175 288Q157 321 126 318Z" fill="#8EAF70"/></svg>';
  const rightFern = '<svg class="sq-forest-edge-art sq-forest-edge-art--right" viewBox="0 0 180 330" xmlns="http://www.w3.org/2000/svg"><path d="M160 330Q116 249 136 164T111 0" fill="none" stroke="#174B31" stroke-width="7" stroke-linecap="round"/><g fill="#2C7046" stroke="#6CB477" stroke-opacity=".28"><path d="M126 198Q174 163 172 122Q127 130 116 169Z"/><path d="M123 166Q87 116 41 121Q58 166 123 177Z"/><path d="M131 121Q173 83 154 45Q113 66 119 112Z"/><path d="M121 101Q90 54 48 63Q68 104 121 111Z"/><path d="M141 270Q178 237 170 204Q132 211 126 252Z"/><path d="M126 249Q80 205 38 219Q69 256 126 258Z"/></g><path d="M54 318Q40 288 49 266Q14 262 5 288Q23 321 54 318Z" fill="#8EAF70"/></svg>';
  const butterflyOne = '<svg class="sq-forest-butterfly sq-forest-butterfly--one" viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg"><path d="M50 39C22 0 0 17 15 45C26 65 41 55 50 39Z" fill="#D9F99D" fill-opacity=".72"/><path d="M50 39C78 0 100 17 85 45C74 65 59 55 50 39Z" fill="#FACC15" fill-opacity=".68"/><path d="M50 34V64M50 35Q38 13 30 10M50 35Q62 13 70 10" fill="none" stroke="#E8F8C0" stroke-width="2" stroke-linecap="round"/></svg>';
  const butterflyTwo = '<svg class="sq-forest-butterfly sq-forest-butterfly--two" viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg"><path d="M50 39C22 0 0 17 15 45C26 65 41 55 50 39Z" fill="#A7F3D0" fill-opacity=".72"/><path d="M50 39C78 0 100 17 85 45C74 65 59 55 50 39Z" fill="#10B981" fill-opacity=".68"/><path d="M50 34V64" stroke="#D1FAE5" stroke-width="2" stroke-linecap="round"/></svg>';

  return '<div class="sq-forest-atmosphere" aria-hidden="true">' +
    '<div class="sq-forest-sky-mist"></div><div class="sq-forest-god-rays"></div>' +
    landscape + leftFern + rightFern + butterflyOne + butterflyTwo +
    '<div class="sq-forest-firefly-field">' + fireflies + '</div>' +
    '<div class="sq-forest-spore-field">' + spores + '</div><div class="sq-forest-vignette"></div></div>';
}

function renderForestGameHUD() {
  return '<div class="sq-forest-hud-wrap"><header class="sq-forest-game-hud" aria-label="Status penjelajah">' +
    '<div class="sq-forest-hud-player"><span class="sq-forest-hud-avatar" aria-hidden="true">A</span>' +
    '<span class="sq-forest-hud-identity"><strong>Alyssa Sheezan</strong><small><span data-sq-forest-level>LVL --</span><i aria-hidden="true">·</i> FOREST EXPLORER</small></span>' +
    '<span class="sq-forest-hud-xp"><span class="sq-forest-hud-xp-track"><i data-sq-forest-xp-fill></i></span><small data-sq-forest-xp-copy>XP sedang disinkronkan…</small></span></div>' +
    '<a class="sq-forest-hud-quest" href="#sq-klasifikasi-atlas" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas"><span class="sq-forest-quest-pulse" aria-hidden="true"></span>' +
    '<span><small>ACTIVE QUEST</small><strong>Amati 12 Spesimen</strong><em>+100 XP</em></span><span class="sq-forest-quest-badge" aria-label="Badge quest">✦</span></a>' +
    '</header></div>';
}

function renderForestLumi() {
  return '<aside class="sq-forest-lumi" aria-label="Asisten Lumi">' +
    '<div class="sq-forest-lumi-bubble" data-sq-forest-lumi-tip aria-live="polite">Halo, Penjelajah! Selamat datang di Natural History Archive.</div>' +
    '<button class="sq-forest-lumi-toggle" type="button" data-sq-forest-lumi-toggle aria-expanded="false" aria-label="Buka panduan Lumi">' +
    '<span class="sq-forest-lumi-aura" aria-hidden="true"></span><span class="sq-forest-lumi-wing sq-forest-lumi-wing--left" aria-hidden="true"></span>' +
    '<span class="sq-forest-lumi-wing sq-forest-lumi-wing--right" aria-hidden="true"></span><span class="sq-forest-lumi-core" aria-hidden="true"><i></i><i></i></span>' +
    '<span class="sq-forest-lumi-spark" aria-hidden="true">✦</span></button><span class="sq-forest-lumi-caption">LUMI · ARCHIVE GUIDE</span></aside>';
}


/* =========================================================
02. HERO SECTION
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
            <span class="sq-museum-exhibit-label"><i aria-hidden="true"></i> EXHIBIT 02 · BIOLOGY ARCHIVE</span>
            <span class="sq-museum-hero-kicker">NATURAL HISTORY MUSEUM · SCIENCE COLLECTION</span>
            <h1 id="sq-museum-title" class="sq-klasifikasi-hero-title">Klasifikasi Makhluk Hidup<span>.</span></h1>
            <p class="sq-klasifikasi-hero-subtitle">Sebuah arsip kehidupan, dirawat melalui pengamatan dan pengetahuan.</p>
            <p class="sq-klasifikasi-hero-description">
              Selamat datang di galeri sejarah alam. Amati karakteristik organisme,
              telusuri persamaan dan perbedaannya, lalu temukan alasan setiap spesimen
              ditempatkan dalam kingdom yang tepat.
            </p>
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

          <div class="sq-museum-hero-display" aria-label="Etalase utama Biology Archive">
            <div class="sq-museum-display-topline"><span>THE NATURAL HISTORY ARCHIVE</span><span>ROOM 02 / 04</span></div>
            <div class="sq-museum-display-scene">
              <div class="sq-museum-display-halo" aria-hidden="true"></div>
              <figure class="sq-museum-hero-main-specimen">
                <img src="${biologyArchive}" alt="Ruang koleksi sejarah alam dengan suasana galeri museum" fetchpriority="high">
                <figcaption><span>COLLECTION ROOM</span><strong>Life, observed.</strong></figcaption>
              </figure>
              <figure class="sq-museum-hero-side-specimen sq-museum-hero-side-specimen--plant">
                <img src="${plantSpecimen}" alt="Spesimen tumbuhan dari koleksi herbarium" loading="eager">
                <figcaption>HERBARIUM · 012</figcaption>
              </figure>
              <figure class="sq-museum-hero-side-specimen sq-museum-hero-side-specimen--animal">
                <img src="${animalSpecimen}" alt="Spesimen kupu-kupu dalam koleksi zoologi" loading="eager">
                <figcaption>ZOOLOGY · 001</figcaption>
              </figure>
              <span class="sq-museum-display-serial">BIO / 02 — CURATED COLLECTION</span>
            </div>
            <div class="sq-museum-display-bottomline"><span>OBSERVE WITH CURIOSITY</span><span>EST. SCIQUEST 7</span></div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* =========================================================
03. LEARNING OBJECTIVES
========================================================= */

function renderOrganismAtlas(classificationFilter, organismCards) {
  return `
    <section class="sq-klasifikasi-atlas sq-museum-atlas" id="sq-klasifikasi-atlas" aria-labelledby="sq-museum-atlas-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading sq-museum-atlas-heading">
          <span class="sq-klasifikasi-eyebrow">01 — THE SPECIMEN GALLERY</span>
          <h2 id="sq-museum-atlas-title">Koleksi kehidupan.</h2>
          <p>Setiap etalase menyimpan kisah organisme. Pilih sayap pameran untuk menelusuri ciri, kingdom, dan habitatnya.</p>
          <span class="sq-museum-atlas-total"><strong>12</strong><small>CATALOGUED SPECIMENS</small></span>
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
05. ORGANISM DETAIL SECTION
========================================================= */

function renderFieldNotes() {
  return `
    <section class="sq-klasifikasi-field-notes sq-museum-curator-note" aria-labelledby="sq-field-notes-title">
      <div class="sq-container sq-field-notes-layout">
        <div class="sq-field-notes-copy">
          <span class="sq-klasifikasi-eyebrow">CURATOR’S NOTE · 01</span>
          <h2 id="sq-field-notes-title">Setiap spesimen menyimpan petunjuk kehidupan.</h2>
          <p>Perhatikan bentuk, struktur, dan kebiasaan organisme. Dari detail yang tampak, kita dapat membaca hubungan antara makhluk hidup dan lingkungan tempatnya bertahan.</p>
          <span class="sq-field-notes-hand">Observe carefully. Understand deeply.</span>
        </div>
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

function renderSpecimenGallery() {
  const specimens = [
    { number: 'ARCHIVE 001', title: 'Herbarium studies', src: plantSpecimen, alt: 'Spesimen daun suplir pada kertas herbarium', className: 'plant' },
    { number: 'ARCHIVE 002', title: 'The wing collection', src: animalSpecimen, alt: 'Kupu-kupu dalam koleksi spesimen zoologi', className: 'insect' },
    { number: 'ARCHIVE 003', title: 'Mycology studies', src: fungiSpecimen, alt: 'Spesimen jamur dan mikroorganisme', className: 'fungi' },
    { number: 'HABITAT 004', title: 'Rainforest specimens', src: rainforestHabitat, alt: 'Habitat hutan hujan tropis', className: 'forest' },
    { number: 'HABITAT 005', title: 'Aquatic life', src: aquaticHabitat, alt: 'Habitat terumbu karang dan kehidupan perairan', className: 'water' },
  ];
  return `
    <section class="sq-klasifikasi-gallery sq-museum-visual-index" aria-labelledby="sq-gallery-title">
      <div class="sq-container">
        <header class="sq-klasifikasi-section-heading">
          <span class="sq-klasifikasi-eyebrow">02 — VISUAL INDEX · 05 RECORDS</span>
          <h2 id="sq-gallery-title">Fragmen dari koleksi.</h2>
          <p>Catatan visual yang memperlihatkan keragaman bentuk dan habitat dari dunia kehidupan.</p>
        </header>
        <div class="sq-specimen-gallery">
          ${specimens.map((item) => `<figure class="sq-specimen-tile sq-specimen-tile--${item.className}"><button type="button" data-sq-specimen-open data-image="${item.src}" data-alt="${item.alt}" aria-label="Perbesar: ${item.title}"><img src="${item.src}" alt="${item.alt}" loading="lazy"><span class="sq-specimen-zoom" aria-hidden="true">↗</span></button><figcaption><span>${item.number}</span><strong>${item.title}</strong></figcaption></figure>`).join('')}
        </div>
      </div>
      <dialog class="sq-specimen-dialog" data-sq-specimen-dialog aria-label="Tampilan spesimen"><button type="button" data-sq-specimen-close aria-label="Tutup gambar">×</button><img alt=""></dialog>
    </section>
  `;
}

function renderHabitatStory() {
  return `<section class="sq-klasifikasi-habitat sq-museum-habitat" aria-labelledby="sq-habitat-title"><div class="sq-habitat-image" style="--habitat-image:url('${rainforestHabitat}')" role="img" aria-label="Habitat hutan hujan tropis yang menjadi ruang hidup beragam organisme"></div><div class="sq-habitat-note"><span class="sq-klasifikasi-eyebrow">03 — HABITAT RECORD</span><h2 id="sq-habitat-title">Kehidupan selalu terhubung dengan tempatnya.</h2><p>Habitat memberi konteks bagi setiap spesimen. Suhu, air, cahaya, dan ketersediaan makanan membentuk cara organisme hidup dan beradaptasi.</p><a href="#sq-klasifikasi-atlas" data-sq-klasifikasi-scroll="sq-klasifikasi-atlas">Kembali ke katalog <span aria-hidden="true">→</span></a></div><span class="sq-habitat-index" aria-hidden="true">ARCHIVE<br>02 / 04</span></section>`;
}

function renderLearningMethod() {
  const activities = [
    ['01', 'Materi interaktif', 'Pelajari catatan bab dan submateri yang tersedia dari server.'],
    ['02', 'Koleksi visual', 'Amati detail organisme pada atlas spesimen halaman ini.'],
    ['03', 'Catatan spesimen', 'Baca kembali ciri-ciri organisme dan dasar pengelompokannya.'],
  ];
  return `<section class="sq-klasifikasi-method"><div class="sq-container"><header class="sq-klasifikasi-section-heading"><span class="sq-klasifikasi-eyebrow">CATATAN KEGIATAN</span><h2>Learn through exploration</h2><p>Belajar dengan mengamati, membaca, dan mencoba.</p></header><div class="sq-method-notes">${activities.map(([number,title,copy]) => `<article><span>${number}</span><div><h3>${title}</h3><p>${copy}</p></div><b aria-hidden="true">✳</b></article>`).join('')}</div></div></section>`;
}

function renderFinalCTA() {
  return `<section class="sq-klasifikasi-closing sq-museum-closing" data-sq-klasifikasi-closing aria-labelledby="sq-closing-title"><div class="sq-closing-leaf sq-closing-leaf--one" aria-hidden="true">✧</div><div class="sq-closing-leaf sq-closing-leaf--two" aria-hidden="true">✧</div><div class="sq-container"><span>THE NATURAL HISTORY ARCHIVE · EXHIBIT 02</span><h2 id="sq-closing-title">Keep observing. Keep discovering.</h2><p>Perjalanan memahami kehidupan berlanjut melalui pengamatan, pertanyaan, dan penemuan baru.</p><a href="/login" data-api-continue-learning>Masuk dan Lanjutkan Belajar <span aria-hidden="true">→</span></a></div></section>`;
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

      ${renderChapterContainer()}

      ${renderOrganismAtlas(
        classificationFilter,
        organismCards
      )}

      ${organismDetail.html}

      ${renderFieldNotes()}

      ${renderSpecimenGallery()}

      ${renderHabitatStory()}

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

      /* Parallax uses one passive scroll listener + one RAF write per frame. */
      const forestRoot = outlet.querySelector('[data-sq-forest-world]');
      const forestLayers = Array.from(outlet.querySelectorAll('[data-sq-forest-parallax]'));
      const forestLumi = outlet.querySelector('.sq-forest-lumi');
      const forestLumiToggle = outlet.querySelector('[data-sq-forest-lumi-toggle]');
      const forestLumiTip = outlet.querySelector('[data-sq-forest-lumi-tip]');
      const forestReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
      const forestMessages = [
        { selector: '.sq-klasifikasi-hero', text: 'Selamat datang di Natural History Archive. Mari mulai dari satu spesimen.' },
        { selector: '#sq-chapter-learning', text: 'Buka jurnal materi untuk memahami ciri dan pengelompokan kehidupan.' },
        { selector: '#sq-klasifikasi-atlas', text: 'Pilih sayap pameran untuk menyaring 12 spesimen dan membuka catatan kurator.' },
        { selector: '.sq-klasifikasi-field-notes', text: 'Amati detail spesimen; setiap ciri menyimpan petunjuk klasifikasi.' },
        { selector: '.sq-klasifikasi-habitat', text: 'Telusuri hubungan spesimen dengan habitat dan cara hidupnya.' }
      ];
      let forestScrollFrame = 0;
      const updateForestOnScroll = () => {
        if (forestScrollFrame || !forestPageActive) return;
        forestScrollFrame = window.requestAnimationFrame(() => {
          forestScrollFrame = 0;
          if (!forestReducedMotion) {
            const scrollDistance = Math.min(window.scrollY || 0, 1800);
            forestLayers.forEach((layer) => {
              const speed = Number(layer.dataset.sqForestParallax) || 0;
              layer.style.transform = 'translate3d(0,' + (scrollDistance * speed).toFixed(1) + 'px,0)';
            });
          }
          if (forestLumiTip) {
            let message = forestMessages[0].text;
            forestMessages.forEach((item) => {
              const target = outlet.querySelector(item.selector);
              if (target && target.getBoundingClientRect().top < window.innerHeight * .64) message = item.text;
            });
            forestLumiTip.textContent = message;
          }
        });
      };
      const toggleForestLumi = () => {
        const isOpen = forestLumi?.classList.toggle('is-open') === true;
        forestLumiToggle?.setAttribute('aria-expanded', String(isOpen));
      };
      forestLumiToggle?.addEventListener('click', toggleForestLumi);
      window.addEventListener('scroll', updateForestOnScroll, { passive: true });
      updateForestOnScroll();
      cleanupFunctions.push(() => {
        forestPageActive = false;
        forestLumiToggle?.removeEventListener('click', toggleForestLumi);
        window.removeEventListener('scroll', updateForestOnScroll);
        if (forestScrollFrame) window.cancelAnimationFrame(forestScrollFrame);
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
