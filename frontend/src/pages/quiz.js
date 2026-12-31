/* =========================================================
   SCIQUEST 7
   QUIZ PAGE (BACKEND API INTEGRATED)
   File: frontend/src/pages/quiz.js

   Quiz flow:
   1. Fetch quiz catalog from backend API
   2. Choose material / quiz
   3. Load quiz details & questions via Quiz Engine
   4. Answer questions & navigate freely (draft answers preserved)
   5. Submit answers to backend for authoritative grading & XP
   6. View final backend result, retry, or choose another quiz
========================================================= */


/* =========================================================
   IMPORTS
========================================================= */

import {
  fetchAllQuizzes,
  createQuizEngine
} from '../features/quiz/mesin-kuis.js';

import {
  createQuizPicker
} from '../features/quiz/pemilih-kuis.js';

import {
  createQuizResults
} from '../features/quiz/hasil-kuis.js';
import { createQuizFeedback } from '../features/quiz/umpan-balik.js';
import { getQuizAttempts, startQuizAttempt } from '../services/kuis-service.js';
import { isAuthenticated } from '../services/auth-service.js';
import '../styles/quiz-knowledge-lab.css';
import { gsap } from 'gsap';


/* =========================================================
   PAGE CONFIGURATION
========================================================= */

const PAGE_TITLE = 'Quiz SciQuest 7';

const QUIZ_VIEW_NAMES = {
  PICKER: 'picker',
  INSTRUCTIONS: 'instructions',
  PLAY: 'play',
  RESULTS: 'results'
};


/* =========================================================
   UTILITIES
========================================================= */

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[character];
  });
}


function getArray(value) {
  return Array.isArray(value) ? value : [];
}


function getQuestionText(question) {
  return (
    question?.question ||
    question?.prompt ||
    question?.text ||
    'Pertanyaan belum tersedia.'
  );
}


function getOptionValue(option) {
  if (
    typeof option === 'string' ||
    typeof option === 'number'
  ) {
    return String(option);
  }

  return String(
    option?.value ??
    option?.id ??
    option?.label ??
    ''
  );
}


function getOptionLabel(option) {
  if (
    typeof option === 'string' ||
    typeof option === 'number'
  ) {
    return String(option);
  }

  return String(
    option?.label ||
    option?.text ||
    option?.value ||
    ''
  );
}


function getQuestionType(question) {
  const type = String(
    question?.type || 'single_select'
  ).toLowerCase();

  return type === 'multi_select'
    ? 'multi_select'
    : type;
}


function getMaterialName(quiz) {
  return (
    quiz?.materialName ||
    quiz?.chapterTitle ||
    quiz?.title ||
    'Materi IPA'
  );
}


function getQuizCategory(quiz) {
  return (
    quiz?.badgeLabel ||
    quiz?.category ||
    quiz?.topic ||
    'KURIKULUM IPA KELAS VII'
  );
}


function parseInitialQueryParams() {
  if (typeof window === 'undefined' || !window.location?.search) {
    return { quizId: null, chapterId: null };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const rawQuizId = Number(params.get('quizId') ?? params.get('id'));
    const rawChapterId = Number(params.get('chapterId'));

    return {
      quizId: Number.isInteger(rawQuizId) && rawQuizId > 0 ? rawQuizId : null,
      chapterId: Number.isInteger(rawChapterId) && rawChapterId > 0 ? rawChapterId : null
    };
  } catch {
    return { quizId: null, chapterId: null };
  }
}


function isUserAuthenticated(state) {
  if (state && typeof state.get === 'function') {
    const authFlag = state.get('isAuthenticated');
    if (typeof authFlag === 'boolean') {
      return authFlag;
    }

    const user = state.get('user');
    if (user && typeof user === 'object' && user.id != null) {
      return true;
    }
  }

  return isAuthenticated();
}


/* =========================================================
   QUIZ DECORATION
========================================================= */

function createQuizHeroArtwork() {
  return `
    <div class="sq-quiz-hero-artwork" aria-hidden="true">

      <div class="sq-quiz-art-frame"></div>
      <div class="sq-quiz-art-gridlines"></div>

      <svg class="sq-quiz-art-molecule-map" viewBox="0 0 520 460" focusable="false">
        <ellipse cx="260" cy="230" rx="204" ry="94"></ellipse>
        <ellipse cx="260" cy="230" rx="172" ry="72"></ellipse>
        <path d="M92 249 161 170 230 222 305 137 381 204 430 155M161 170l18 119 51-67 83 96 68-114 49 45"></path>
        <circle cx="92" cy="249" r="8"></circle><circle cx="161" cy="170" r="10"></circle>
        <circle cx="179" cy="289" r="7"></circle><circle cx="230" cy="222" r="12"></circle>
        <circle cx="305" cy="137" r="8"></circle><circle cx="313" cy="370" r="9"></circle>
        <circle cx="381" cy="204" r="10"></circle><circle cx="430" cy="155" r="7"></circle>
      </svg>

      <div class="sq-quiz-art-orbit sq-quiz-art-orbit--one"></div>
      <div class="sq-quiz-art-orbit sq-quiz-art-orbit--two"></div>

      <div class="sq-quiz-art-circle sq-quiz-art-circle--one"></div>
      <div class="sq-quiz-art-circle sq-quiz-art-circle--two"></div>

      <div class="sq-quiz-art-main">
        <span class="sq-quiz-art-main-symbol">✳</span>
        <span class="sq-quiz-art-main-label">SCIQUEST · LAB</span>
        <strong>Q</strong>
        <span class="sq-quiz-art-main-number">07</span>
        <span class="sq-quiz-art-main-sub">OBSERVE · REASON · SOLVE</span>
      </div>

      <div class="sq-quiz-art-specimen sq-quiz-art-specimen--top">
        <span>FIG. 01</span>
        <strong>HYPOTHESIS &amp; EVIDENCE</strong>
      </div>

      <div class="sq-quiz-art-specimen sq-quiz-art-specimen--bottom">
        <span>MODE</span>
        <strong>INTERACTIVE DRILL</strong>
      </div>

      <span class="sq-quiz-art-floating sq-quiz-art-floating--one">
        ?
      </span>

      <span class="sq-quiz-art-floating sq-quiz-art-floating--two">
        +
      </span>

      <span class="sq-quiz-art-floating sq-quiz-art-floating--three">
        ✧
      </span>

      <span class="sq-quiz-art-caption">
        THINK · EXPLORE · DISCOVER
      </span>

    </div>
  `;
}


/* =========================================================
   QUIZ HERO
========================================================= */

function createQuizHero() {
  return `
    <section class="sq-quiz-hero">

      <div class="sq-quiz-hero-content">

        <div class="sq-quiz-hero-meta-bar">
          <span class="sq-quiz-hero-eyebrow">
            SCIQUEST7 KNOWLEDGE LAB
          </span>
          <span
            class="sq-quiz-hero-edition"
            data-quiz-hero-edition
          >
            GRADE 07 · IPA
          </span>
        </div>

        <h1>Uji <em>Pemahamanmu!</em></h1>

        <p>
          Sudah memahami materi yang kamu pelajari? Yuk, uji pengetahuanmu melalui berbagai quiz IPA dan lihat sejauh mana pemahamanmu berkembang.
        </p>

        <div class="sq-quiz-hero-actions">
          <a class="sq-quiz-primary-button" href="#quiz-topik" data-quiz-scroll-topics>Mulai Kuis Sekarang <span aria-hidden="true">→</span></a>
          <a class="sq-quiz-secondary-button" href="/progres" data-sq-link="/progres">Lihat Progres</a>
        </div>

        <div class="sq-quiz-hero-features">

          <span>
            <i>✳</i>
            Tantangan Interaktif
          </span>

          <span>
            <i>◈</i>
            Penilaian Terverifikasi
          </span>

          <span>
            <i>✧</i>
            Perolehan XP
          </span>

        </div>

      </div>

      <div class="sq-quiz-hero-visual">
        ${createQuizHeroArtwork()}
      </div>

      <div class="sq-quiz-hero-decoration" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>

    </section>
  `;
}

function createQuizInstructionsView() {
  return `
    <section class="sq-quiz-instructions-view sq-quiz-view" data-quiz-instructions-view hidden aria-labelledby="sq-quiz-instructions-title">
      <div class="sq-quiz-briefing-card" role="dialog" aria-modal="true" aria-labelledby="sq-quiz-instructions-title">
        <button type="button" class="sq-quiz-briefing-back" data-quiz-instructions-back aria-label="Kembali ke daftar kuis">×</button>
        <span class="sq-quiz-briefing-kicker">MISSION BRIEFING · KNOWLEDGE LAB</span>
        <h2 id="sq-quiz-instructions-title" data-quiz-instructions-title></h2>
        <p class="sq-quiz-briefing-material" data-quiz-instructions-material></p>
        <p class="sq-quiz-briefing-description" data-quiz-instructions-description hidden></p>
        <dl class="sq-quiz-instruction-facts" data-quiz-instructions-facts></dl>
        <div class="sq-quiz-instructions-rules">
          <div><span aria-hidden="true">01</span><p>Pilih jawaban sesuai instruksi soal. Jawaban tersimpan saat kamu berpindah.</p></div>
          <div><span aria-hidden="true">02</span><p>Gunakan pip soal untuk meninjau nomor yang sudah dijawab atau masih kosong.</p></div>
          <div><span aria-hidden="true">03</span><p>Kirim jawaban untuk dinilai server dan melihat XP serta pembahasan.</p></div>
        </div>
        <button type="button" class="sq-quiz-primary-button sq-quiz-briefing-start" data-quiz-confirm-start>MULAI MISI <span aria-hidden="true">→</span></button>
      </div>
    </section>
  `;
}


/* =========================================================
   QUIZ INTRODUCTION
========================================================= */

function createQuizIntroduction() {
  return `
    <section class="sq-quiz-introduction">

      <div class="sq-quiz-section-heading">

        <span class="sq-quiz-section-eyebrow">
          KNOWLEDGE CHALLENGE
        </span>

        <h2>
          Pilih Topik Kuis
        </h2>

        <p>
          Pilih topik yang ingin kamu kerjakan dan buktikan sejauh mana kamu memahami materi IPA.
        </p>

      </div>




    </section>
  `;
}


/* =========================================================
   STATUS STATES (LOADING / EMPTY / ERROR)
========================================================= */

function createCatalogLoadingHTML() {
  return `
    <div class="sq-quiz-card-skeletons" role="status" aria-live="polite" aria-label="Memuat daftar kuis">
      ${Array.from({ length: 3 }, () => '<div class="sq-quiz-card-skeleton"><span></span><i></i><i></i><b></b></div>').join('')}
    </div>
  `;
}


function createQuizProgressOverview() {
  return `
    <aside class="sq-quiz-journey sq-quiz-player-card" data-quiz-journey hidden aria-labelledby="sq-quiz-journey-title">
      <div class="sq-quiz-player-head">
        <span class="sq-quiz-player-avatar" aria-hidden="true">QL</span>
        <div><span class="sq-quiz-player-kicker">PLAYER PROFILE</span><h2 id="sq-quiz-journey-title" data-quiz-player-name>Explorer</h2></div>
      </div>
      <div class="sq-quiz-player-level-row">
        <strong data-quiz-player-level>LEVEL —</strong>
        <span data-quiz-player-xp>XP —</span>
      </div>
      <div class="sq-quiz-player-xp-track" aria-label="Progres XP">
        <span data-quiz-player-xp-fill style="width:0%"></span>
      </div>
      <div class="sq-quiz-player-xp-caption" data-quiz-player-xp-caption>Progres level belum tersedia</div>
      <div class="sq-quiz-journey-content" data-quiz-journey-content>
        <div class="sq-quiz-journey-stat"><span>Kuis selesai</span><strong>—</strong></div>
        <div class="sq-quiz-journey-stat"><span>Rata-rata skor</span><strong>—</strong></div>
      </div>
      <a class="sq-quiz-player-progress-link" href="/progres" data-sq-link="/progres">Lihat progres lengkap <span aria-hidden="true">↗</span></a>
    </aside>
  `;
}


/* =========================================================
   QUIZ PICKER CONTAINER
========================================================= */

function createPickerView() {
  return `
    <section id="quiz-topik" class="sq-quiz-picker-view sq-quiz-view is-active" data-quiz-picker-view>
      <div class="sq-quiz-picker-heading">
        <div>
          <span class="sq-quiz-subsection-eyebrow">LEVEL SELECT · KNOWLEDGE LAB</span>
          <h2>Pilih tantanganmu</h2>
          <p>Pilih materi, cek level tantangannya, lalu mulai misi.</p>
        </div>
        <span class="sq-quiz-picker-heading-count" data-quiz-picker-count>Daftar kuis</span>
      </div>
      <div class="sq-quiz-picker-container" data-quiz-picker>
        ${createCatalogLoadingHTML()}
      </div>
    </section>
  `;
}


/* =========================================================
   QUIZ PROGRESS
========================================================= */

function createQuizProgress(progress = {}, questionListStatus = []) {
  const current = Math.max(1, Number(progress.current || 1));
  const total = Math.max(1, Number(progress.total || 1));
  const answered = Math.max(0, Number(progress.answered || 0));

  const percentage = Math.min(
    100,
    Math.max(
      0,
      Number(
        progress.percentage ??
        (answered / total) * 100
      )
    )
  );

  const stepDots = Array.from({ length: total }, (_, index) => {
    const stepNumber = index + 1;
    const itemStatus = questionListStatus[index];
    const isAnswered = Boolean(itemStatus?.isAnswered);
    const isCurrent = stepNumber === current;

    const stateClass = isCurrent
      ? 'is-current'
      : isAnswered
        ? 'is-completed'
        : '';

    return `
      <button
        type="button"
        class="sq-quiz-progress-pip ${stateClass}"
        data-quiz-jump="${index}"
        title="Pertanyaan ${stepNumber}${isAnswered ? ' (Sudah dijawab)' : ' (Belum dijawab)'}"
        aria-label="Ke pertanyaan ${stepNumber}"
      ></button>
    `;
  }).join('');

  return `
    <div class="sq-quiz-progress">

      <div class="sq-quiz-progress-top">

        <span>
          PERTANYAAN
          <strong>
            ${String(current).padStart(2, '0')}
          </strong>
          /
          ${String(total).padStart(2, '0')}
          · TERJAWAB ${answered}/${total}
        </span>

        <span class="sq-quiz-progress-percentage">
          ${Math.round(percentage)}%
        </span>

      </div>


      <div class="sq-quiz-progress-track">

        <div
          class="sq-quiz-progress-fill"
          style="width: ${percentage}%"
        ></div>

      </div>

      ${total <= 20 ? `
        <div class="sq-quiz-progress-pips">
          ${stepDots}
        </div>
      ` : ''}

    </div>
  `;
}


/* =========================================================
   QUESTION OPTIONS
========================================================= */

function createQuestionOptions(
  question,
  selectedValues = [],
  disabled = false
) {
  const options = getArray(question?.options);
  const type = getQuestionType(question);
  const isMultiple = type === 'multi_select';

  if (!options.length) {
    return `
      <div class="sq-quiz-empty-options">
        Pilihan jawaban belum tersedia.
      </div>
    `;
  }

  return `
    <div
      class="
        sq-quiz-answer-grid
        ${isMultiple ? 'sq-quiz-answer-grid--multiple' : ''}
      "
      data-quiz-answer-grid
    >

      ${options.map((option, index) => {
        const value = getOptionValue(option);
        const label = getOptionLabel(option);
        const selected = selectedValues.includes(value);
        const optionLetter = String.fromCharCode(65 + index);
        const indicatorSymbol = isMultiple
          ? (selected ? '✓' : '＋')
          : (selected ? '●' : '○');

        return `
          <button
            type="button"
            class="
              sq-quiz-answer-option
              ${selected ? 'is-selected' : ''}
            "
            data-quiz-answer
            data-option-index="${index}"
            data-answer-value="${escapeHTML(value)}"
            aria-pressed="${selected}"
            ${disabled ? 'disabled' : ''}
          >

            <span class="sq-quiz-answer-letter">
              ${optionLetter}
            </span>

            <span class="sq-quiz-answer-label">
              ${escapeHTML(label)}
            </span>

            <span class="sq-quiz-answer-indicator" aria-hidden="true">
              ${indicatorSymbol}
            </span>

          </button>
        `;
      }).join('')}

    </div>
  `;
}


/* =========================================================
   QUESTION CARD
========================================================= */

function createQuestionCard(
  question,
  progress,
  selectedValues = [],
  questionListStatus = []
) {
  if (!question) {
    return `
      <div class="sq-quiz-question-empty">
        <span class="sq-quiz-empty-glyph" aria-hidden="true">✳</span>
        <h3>Pertanyaan belum tersedia</h3>
        <p>Silakan kembali dan pilih kuis lainnya.</p>
        <button type="button" class="sq-quiz-secondary-button" data-quiz-back>Kembali ke pilihan materi</button>
      </div>
    `;
  }

  const type = getQuestionType(question);
  const isMultiple = type === 'multi_select';
  const isSubmitting = Boolean(progress?.isSubmitting);
  const currentNumber = String(progress?.current || 1).padStart(2, '0');
  const totalNumber = String(progress?.total || 1).padStart(2, '0');
  const instruction = isMultiple
    ? 'Pilih semua jawaban yang tepat'
    : 'Pilih satu jawaban yang paling tepat';

  return `
    <article class="sq-quiz-question-card" aria-labelledby="sq-quiz-current-question">
      <header class="sq-quiz-question-card-header">
        <span class="sq-quiz-question-label">KNOWLEDGE LAB <b>·</b> ${currentNumber}/${totalNumber}</span>
        <span class="sq-quiz-question-type">${isMultiple ? 'MULTI SELECT' : type === 'true_false' ? 'TRUE / FALSE' : 'SINGLE SELECT'}</span>
      </header>

      ${createQuizProgress(progress, questionListStatus)}

      <div class="sq-quiz-question-content" data-quiz-question-scroll>
        <span class="sq-quiz-question-number">SOAL ${currentNumber} / ${totalNumber}</span>
        <h2 id="sq-quiz-current-question" tabindex="-1">${escapeHTML(getQuestionText(question))}</h2>
        ${question.imageUrl ? `<figure class="sq-quiz-question-image"><img src="${escapeHTML(question.imageUrl)}" alt="${escapeHTML(question.imageCaption || 'Gambar pendukung soal')}">${question.imageCaption ? `<figcaption>${escapeHTML(question.imageCaption)}</figcaption>` : ''}</figure>` : ''}
        ${question.description ? `<p class="sq-quiz-question-description">${escapeHTML(question.description)}</p>` : ''}
        <span class="sq-quiz-question-instruction"><i aria-hidden="true"></i>${instruction}</span>
      </div>

      ${createQuestionOptions(question, selectedValues, isSubmitting)}

      ${isMultiple ? `<div class="sq-quiz-submit-container"><span class="sq-quiz-select-counter" data-quiz-select-counter>${selectedValues.length} dipilih</span></div>` : ''}
    </article>
  `;
}


/* =========================================================
   QUIZ PLAY VIEW
========================================================= */

function createPlayView() {
  return `
    <section class="sq-quiz-play-view sq-quiz-view" data-quiz-play-view hidden aria-label="Sesi pengerjaan kuis">
      <div class="sq-quiz-session-shell">
        <header class="sq-quiz-session-hud">
          <button type="button" class="sq-quiz-session-exit" data-quiz-back aria-label="Keluar dari kuis">×</button>
          <div class="sq-quiz-session-title">
            <span class="sq-quiz-session-kicker" data-quiz-material-category>KNOWLEDGE LAB</span>
            <strong data-quiz-material-name>Materi IPA</strong>
          </div>
          <div class="sq-quiz-session-chips">
            <span class="sq-quiz-session-chip sq-quiz-session-chip--xp" data-quiz-session-xp>XP —</span>
            <span class="sq-quiz-session-chip sq-quiz-session-chip--combo" data-quiz-session-combo>COMBO —</span>
            <span class="sq-quiz-play-timer" data-quiz-timer hidden aria-live="polite"></span>
          </div>
        </header>
        <div class="sq-quiz-question-container" data-quiz-question></div>
        <div class="sq-quiz-feedback-container" data-quiz-play-alert aria-live="polite" aria-atomic="true"></div>
        <nav class="sq-quiz-question-navigation" data-quiz-question-navigation hidden aria-label="Navigasi soal">
          <button type="button" class="sq-quiz-secondary-button" data-quiz-prev><span aria-hidden="true">←</span> Sebelumnya</button>
          <button type="button" class="sq-quiz-secondary-button" data-quiz-next>Berikutnya <span aria-hidden="true">→</span></button>
          <button type="button" class="sq-quiz-primary-button" data-quiz-finish>Selesai &amp; Kirim <span aria-hidden="true">→</span></button>
        </nav>
      </div>
    </section>
  `;
}


/* =========================================================
   RESULT VIEW
========================================================= */

function createResultsView() {
  return `
    <section
      class="sq-quiz-results-view sq-quiz-view"
      data-quiz-results-view
      hidden
    >

      <div class="sq-quiz-results-banner">
        <span class="sq-quiz-results-eyebrow">SESSION SUMMARY</span>
        <span class="sq-quiz-results-mark" aria-hidden="true">✧</span>
      </div>

      <div
        class="sq-quiz-results-xp-summary"
        data-quiz-results-xp
      ></div>

      <div
        class="sq-quiz-results-container"
        data-quiz-results
      ></div>

    </section>
  `;
}


/* =========================================================
   PAGE HTML
========================================================= */

function createQuizPageHTML() {
  return `
    <main class="sq-quiz-page sq-route-motion-target" data-quiz-view="picker">
      <div class="sq-quiz-hub-shell">
        <header class="sq-quiz-hub-hud">
          <div class="sq-quiz-hub-brand">
            <span class="sq-quiz-hub-mark" aria-hidden="true">Q</span>
            <div><span>SCIQUEST 7 · PLAYER HUB</span><h1>Knowledge Lab</h1></div>
          </div>
          <div class="sq-quiz-hub-actions">
            <span class="sq-quiz-hub-edition" data-quiz-hero-edition>Memuat kuis…</span>
            <span class="sq-quiz-hub-xp" data-quiz-player-xp-chip>XP —</span>
            <a href="/progres" data-sq-link="/progres">Lihat Progres <span aria-hidden="true">↗</span></a>
          </div>
        </header>
        <div class="sq-quiz-main-content">
          <div class="sq-quiz-hub-grid" data-quiz-hub>
            ${createQuizProgressOverview()}
            ${createPickerView()}
          </div>
          ${createQuizInstructionsView()}
          ${createPlayView()}
          ${createResultsView()}
        </div>
      </div>
    </main>
  `;
}


/* =========================================================
   MAIN PAGE RENDERER
========================================================= */

export function renderPage({ state, navigate } = {}) {

  /* -------------------------------------------------------
     COMPONENT INSTANCES
  ------------------------------------------------------- */

  const engine = createQuizEngine({ requireAllAnswered: false });
  const results = createQuizResults();
  const feedback = createQuizFeedback();


  /* -------------------------------------------------------
     LOCAL PAGE STATE
  ------------------------------------------------------- */

  let root = null;
  let picker = null;
  let quizList = [];
  let activeQuizId = null;
  let activeQuizMeta = null;
  let pendingQuizMeta = null;
  let activeCatalogPromise = null;
  let isMounted = false;
  let quizTimerInterval = null;
  let quizAttemptHistory = [];
  let quizAttemptHistoryAvailable = false;
  let submittedSummary = null;
  let feedbackReviewIndex = 0;
  let feedbackReviewQueue = [];
  let feedbackComboByIndex = [];


  /* -------------------------------------------------------
     VIEW CONTROL
  ------------------------------------------------------- */

  function showView(viewName) {
    if (!root) return;
    root.dataset.quizView = viewName;

    const viewElements = {
      [QUIZ_VIEW_NAMES.PICKER]: root.querySelector(
        '[data-quiz-picker-view]'
      ),

      [QUIZ_VIEW_NAMES.INSTRUCTIONS]: root.querySelector(
        '[data-quiz-instructions-view]'
      ),

      [QUIZ_VIEW_NAMES.PLAY]: root.querySelector(
        '[data-quiz-play-view]'
      ),

      [QUIZ_VIEW_NAMES.RESULTS]: root.querySelector(
        '[data-quiz-results-view]'
      )
    };

    Object.entries(viewElements).forEach(([name, element]) => {
      if (!element) return;

      const isTarget = name === viewName;
      element.hidden = !isTarget;
      element.classList.toggle('is-active', isTarget);
    });
  }


  /* -------------------------------------------------------
     CONTAINERS
  ------------------------------------------------------- */

  function getPickerContainer() {
    return root?.querySelector('[data-quiz-picker]');
  }

  function getQuestionContainer() {
    return root?.querySelector('[data-quiz-question]');
  }

  function getAlertContainer() {
    return root?.querySelector('[data-quiz-play-alert]');
  }

  function getNavigationContainer() {
    return root?.querySelector('[data-quiz-question-navigation]');
  }


  /* -------------------------------------------------------
     HERO & MATERIAL HEADER SYNC
  ------------------------------------------------------- */

  function updateHeroTopicBadge(totalQuizzes = null) {
    const editionBadge = root?.querySelector('[data-quiz-hero-edition]');
    if (!editionBadge) return;

    editionBadge.textContent = Number.isFinite(totalQuizzes)
      ? `${totalQuizzes} TOPIK TERSEDIA`
      : 'GRADE 07 · IPA';
  }

  function updateQuizJourney() {
    const section = root?.querySelector('[data-quiz-journey]');
    const content = root?.querySelector('[data-quiz-journey-content]');
    if (!section || !content) return;
    section.hidden = false;

    const user = (() => {
      try { return state && typeof state.get === 'function' ? (state.get('user') || {}) : {}; }
      catch { return {}; }
    })();
    const name = user.name || user.fullName || user.full_name || 'Explorer';
    const nameNode = root?.querySelector('[data-quiz-player-name]');
    const levelNode = root?.querySelector('[data-quiz-player-level]');
    const xpNode = root?.querySelector('[data-quiz-player-xp]');
    const xpFill = root?.querySelector('[data-quiz-player-xp-fill]');
    const xpCaption = root?.querySelector('[data-quiz-player-xp-caption]');
    const xpChip = root?.querySelector('[data-quiz-player-xp-chip]');

    const rawLevel = user.level ?? user.currentLevel ?? user.current_level;
    const rawXp = user.xp ?? user.total_xp ?? user.totalXP ?? user.totalXp;
    const level = rawLevel == null ? null : Number(rawLevel);
    const totalXp = rawXp == null ? null : Number(rawXp);
    const levelProgressRaw = user.xpProgressPercent ?? user.xp_progress_percent ?? user.levelProgress ?? user.level_progress;
    const levelProgress = levelProgressRaw == null ? null : Math.max(0, Math.min(100, Number(levelProgressRaw)));

    if (nameNode) nameNode.textContent = name;
    if (levelNode) levelNode.textContent = Number.isFinite(level) ? 'LEVEL ' + level : 'LEVEL —';
    if (xpNode) xpNode.textContent = Number.isFinite(totalXp) ? totalXp.toLocaleString('id-ID') + ' XP' : 'XP belum tersedia';
    if (xpChip) xpChip.textContent = Number.isFinite(totalXp) ? totalXp.toLocaleString('id-ID') + ' XP' : 'XP —';
    if (xpFill) xpFill.style.width = (Number.isFinite(levelProgress) ? levelProgress : 0) + '%';
    if (xpCaption) xpCaption.textContent = Number.isFinite(levelProgress) ? Math.round(levelProgress) + '% menuju level berikutnya' : 'Progres level belum tersedia';

    if (!isUserAuthenticated(state)) {
      content.innerHTML = `
        <div class="sq-quiz-journey-stat"><span>Kuis selesai</span><strong>—</strong></div>
        <div class="sq-quiz-journey-stat"><span>Rata-rata skor</span><strong>—</strong></div>
      `;
      return;
    }
    if (!quizAttemptHistoryAvailable) {
      content.innerHTML = '<p class="sq-quiz-journey-empty">Ringkasan progres belum dapat dimuat. Coba muat ulang daftar kuis.</p>';
      return;
    }

    const attemptedQuizIds = new Set(quizAttemptHistory.map(({ quizId }) => String(quizId)));
    const scores = quizAttemptHistory.map(({ attempt }) => Number(attempt?.score)).filter((score) => Number.isFinite(score));
    const average = scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null;
    const best = scores.length ? Math.max(...scores) : null;
    content.innerHTML = `
      <div class="sq-quiz-journey-stat"><span>Kuis selesai</span><strong>${attemptedQuizIds.size}</strong></div>
      <div class="sq-quiz-journey-stat"><span>Rata-rata skor</span><strong>${average == null ? '—' : average + '%'}</strong></div>
      ${best == null ? '' : `<div class="sq-quiz-journey-best">Skor terbaik <b>${best}%</b></div>`}
    `;
  }

  function syncMaterialHeader(quizOverride = null) {
    if (!root) return;

    const quiz =
      quizOverride ||
      engine.getActiveQuiz() ||
      activeQuizMeta ||
      quizList.find((item) => Number(item.id) === Number(activeQuizId));

    const materialName = root.querySelector(
      '[data-quiz-material-name]'
    );

    if (materialName) {
      materialName.textContent = getMaterialName(quiz);
    }

    const categoryBadge = root.querySelector(
      '[data-quiz-material-category]'
    );

    if (categoryBadge) {
      categoryBadge.textContent = getQuizCategory(quiz);
    }

    const xpChip = root?.querySelector('[data-quiz-session-xp]');
    if (xpChip) {
      const reward = Number(quiz?.xpReward);
      xpChip.textContent = Number.isFinite(reward) && reward > 0 ? 'MAX ' + reward + ' XP' : 'XP dihitung server';
    }
  }


  /* -------------------------------------------------------
     PLAY ALERT & NAVIGATION CONTROLS
  ------------------------------------------------------- */

  function clearPlayAlert() {
    const alertContainer = getAlertContainer();
    if (!alertContainer) return;

    alertContainer.innerHTML = '';
    alertContainer.classList.remove('has-feedback');
  }

  function showPlayAlert({
    message,
    tone = 'warning',
    showLoginAction = false
  } = {}) {
    const alertContainer = getAlertContainer();
    if (!alertContainer || !message) return;

    const badgeText =
      tone === 'error'
        ? 'PERHATIAN'
        : tone === 'info'
          ? 'INFO SESI'
          : 'BELUM LENGKAP';

    alertContainer.innerHTML = `
      <div
        class="sq-quiz-question-empty"
        role="${tone === 'error' ? 'alert' : 'status'}"
      >
        <span class="sq-quiz-question-label">${badgeText}</span>
        <p>${escapeHTML(message)}</p>
        ${showLoginAction ? `
          <a
            href="/login"
            class="sq-quiz-primary-button"
            data-sq-link
          >
            Masuk untuk Menyimpan Hasil &amp; XP
          </a>
        ` : ''}
      </div>
    `;
    alertContainer.classList.add('has-feedback');
  }

  function syncNavigationControls() {
    const navigation = getNavigationContainer();
    if (!navigation) return;

    const progress = engine.getProgress();
    const isPlayable =
      progress.status === 'in_progress' ||
      progress.status === 'submitting';

    if (!isPlayable || progress.total === 0) {
      navigation.hidden = true;
      return;
    }

    navigation.hidden = false;

    const prevButton = navigation.querySelector('[data-quiz-prev]');
    const nextButton = navigation.querySelector('[data-quiz-next]');
    const finishButton = navigation.querySelector('[data-quiz-finish]');

    const isSubmitting = progress.isSubmitting;
    const isLastQuestion = progress.current >= progress.total;

    if (prevButton) {
      prevButton.disabled = isSubmitting || !progress.canGoPrevious;
    }

    if (nextButton) {
      nextButton.hidden = isLastQuestion;
      nextButton.disabled = isSubmitting || !progress.canGoNext;
    }

    if (finishButton) {
      finishButton.hidden = !isLastQuestion && !progress.canSubmit;
      finishButton.disabled = isSubmitting;
      finishButton.innerHTML = isSubmitting
        ? 'Menilai Jawaban...'
        : 'Selesai &amp; Kirim Jawaban <span aria-hidden="true">→</span>';
    }
  }


  /* -------------------------------------------------------
     RENDER CURRENT QUESTION
  ------------------------------------------------------- */

  function renderCurrentQuestion() {
    if (!root) return;

    const questionContainer = getQuestionContainer();
    if (!questionContainer) return;

    const currentQuestion = engine.getCurrentQuestion();
    const progress = engine.getProgress();
    const questionListStatus = engine.getQuestionListStatus();
    const selectedValues = getArray(currentQuestion?.selectedValues);

    questionContainer.innerHTML = createQuestionCard(
      currentQuestion,
      progress,
      selectedValues,
      questionListStatus
    );

    syncMaterialHeader();
    syncNavigationControls();
    requestAnimationFrame(() => questionContainer.querySelector('#sq-quiz-current-question')?.focus({ preventScroll: true }));
  }


  /* -------------------------------------------------------
     CATALOG LOADING (FROM BACKEND API)
  ------------------------------------------------------- */

  function mountQuizPickerWithData(quizzes) {
    const pickerContainer = getPickerContainer();
    if (!pickerContainer) return;

    if (!Array.isArray(quizzes) || quizzes.length === 0) {
      picker?.destroy?.();
      picker = null;
      pickerContainer.innerHTML = createCatalogEmptyHTML();
      return;
    }

    pickerContainer.innerHTML = '';

    if (picker && typeof picker.setQuizzes === 'function') {
      picker.setQuizzes(quizzes);
      picker.mount?.(pickerContainer);
      return;
    }

    picker?.destroy?.();
    picker = createQuizPicker({
      quizzes,
      onSelect: (selectedQuiz) => {
        showQuizInstructions(selectedQuiz);
      }
    });

    picker.mount(pickerContainer);
  }

  function showQuizInstructions(quizInput) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
    const quiz = quizInput?.original
      ? { ...quizInput.original, ...quizInput }
      : quizInput;
    if (!quiz) return;
    pendingQuizMeta = quiz;

    const title = root?.querySelector('[data-quiz-instructions-title]');
    const material = root?.querySelector('[data-quiz-instructions-material]');
    const description = root?.querySelector('[data-quiz-instructions-description]');
    const facts = root?.querySelector('[data-quiz-instructions-facts]');
    const startButton = root?.querySelector('[data-quiz-confirm-start]');

    if (title) title.textContent = quiz.title || 'Quiz IPA Kelas VII';
    if (material) material.textContent = quiz.type === 'final' ? 'Cakupan: seluruh materi SciQuest7' : `Materi: ${quiz.chapterTitle || quiz.materialName || 'IPA Kelas VII'}`;
    if (description) {
      description.textContent = quiz.chapterDescription || quiz.chapter_description || quiz.description || '';
      description.hidden = !description.textContent;
    }

    const items = [
      quiz.questionCount != null ? ['SOAL', `${Number(quiz.questionCount)}`] : null,
      quiz.difficulty ? ['KESULITAN', String(quiz.difficulty)] : null,
      quiz.durationSeconds != null ? ['DURASI', `${Math.ceil(Number(quiz.durationSeconds) / 60)} menit`] : quiz.duration != null ? ['DURASI', `${Number(quiz.duration)} menit`] : null,
      quiz.xpReward != null ? ['XP MAKS.', `${Number(quiz.xpReward)} XP`] : null
    ].filter(Boolean);
    if (facts) facts.innerHTML = items.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
    if (startButton) startButton.disabled = Number(quiz.id) <= 0 || Number(quiz.questionCount) <= 0;

    showView(QUIZ_VIEW_NAMES.INSTRUCTIONS);
    requestAnimationFrame(() => root?.querySelector('[data-quiz-confirm-start]')?.focus({ preventScroll: true }));
  }

  async function loadQuizCatalog({ force = false } = {}) {
    if (activeCatalogPromise && !force) {
      return activeCatalogPromise;
    }

    const pickerContainer = getPickerContainer();
    if (pickerContainer && quizList.length === 0) {
      pickerContainer.innerHTML = createCatalogLoadingHTML();
    }

    activeCatalogPromise = (async () => {
      try {
        let fetchedQuizzes = await fetchAllQuizzes();
        if (!isMounted) return [];

        quizAttemptHistory = [];
        quizAttemptHistoryAvailable = !isUserAuthenticated(state);
        if (!isUserAuthenticated(state)) {
          fetchedQuizzes = fetchedQuizzes.map((quiz) => ({ ...quiz, attemptHistoryKnown: false }));
        }
        if (isUserAuthenticated(state)) {
          let historyComplete = true;
          fetchedQuizzes = await Promise.all(fetchedQuizzes.map(async (quiz) => {
            try {
              const attempts = await getQuizAttempts(quiz.id);
              quizAttemptHistory.push(...attempts.map((attempt) => ({ quizId: quiz.id, attempt })));
              const bestAttempt = attempts.reduce((best, attempt) =>
                !best || Number(attempt?.score ?? -1) > Number(best?.score ?? -1) ? attempt : best, null);
              return { ...quiz, lastAttempt: attempts[0] || null, bestAttempt, attemptHistoryKnown: true };
            } catch {
              historyComplete = false;
              return { ...quiz, attemptHistoryKnown: false };
            }
          }));
          quizAttemptHistoryAvailable = historyComplete;
          if (!isMounted) return [];
        }

        quizList = Array.isArray(fetchedQuizzes) ? fetchedQuizzes : [];
        mountQuizPickerWithData(quizList);
        updateHeroTopicBadge(picker?.getAvailableQuizzes?.().length ?? null);
        updateQuizJourney();

        return quizList;
      } catch (error) {
        if (!isMounted) return [];

        updateHeroTopicBadge();
        if (pickerContainer) {
          pickerContainer.innerHTML = createCatalogErrorHTML(
            error?.message
          );
        }

        return [];
      } finally {
        activeCatalogPromise = null;
      }
    })();

    return activeCatalogPromise;
  }


  /* -------------------------------------------------------
     ANSWER SELECTION HANDLERS (DRAFT IN ENGINE)
  ------------------------------------------------------- */

  function handleOptionSelection(value) {
    const currentQuestion = engine.getCurrentQuestion();
    if (!currentQuestion || engine.isSubmitting) return;

    const isMultiple = getQuestionType(currentQuestion) === 'multi_select';

    if (isMultiple) {
      engine.toggleOption(value);
    } else {
      engine.selectAnswer(value);
    }

    clearPlayAlert();
    renderCurrentQuestion();
  }


  /* -------------------------------------------------------
     QUESTION NAVIGATION HANDLERS
  ------------------------------------------------------- */

  function goToPreviousQuestion() {
    if (engine.isSubmitting) return;

    const previous = engine.previousQuestion();
    if (!previous) return;

    clearPlayAlert();
    renderCurrentQuestion();
  }

  function goToNextQuestion() {
    if (engine.isSubmitting) return;

    const next = engine.nextQuestion();
    if (!next) return;

    clearPlayAlert();
    renderCurrentQuestion();
  }

  function jumpToQuestion(index) {
    if (engine.isSubmitting) return;

    const target = engine.goToQuestion(index);
    if (!target) return;

    clearPlayAlert();
    renderCurrentQuestion();
  }


  /* -------------------------------------------------------
     SUBMIT QUIZ ATTEMPT TO BACKEND & SHOW RESULTS
  ------------------------------------------------------- */

  function syncUserXpFromBackend(summary) {
    if (
      typeof summary?.totalXp === 'number' &&
      Number.isFinite(summary.totalXp) &&
      state &&
      typeof state.get === 'function' &&
      typeof state.set === 'function'
    ) {
      const currentUser = state.get('user');
      if (currentUser && typeof currentUser === 'object') {
        state.set('user', {
          ...currentUser,
          xp: summary.totalXp,
          total_xp: summary.totalXp
        });
      }
    }
  }

  function renderBackendXpSummary(summary) {
    const xpContainer = root?.querySelector('[data-quiz-results-xp]');
    if (!xpContainer || !summary) return;

    const xpEarned = Number(summary.xpEarned ?? 0);
    const attemptNumber = Number(summary.attemptNumber ?? 1);
    const passed = Boolean(summary.passed);
    const passingScore = Number(summary.passingScore ?? 70);

    const statusText = passed
      ? `Lulus (KKM ${passingScore}) · Percobaan ke-${attemptNumber}`
      : `Belum mencapai KKM ${passingScore} · Percobaan ke-${attemptNumber}`;

    const xpText = xpEarned > 0
      ? `+${xpEarned} XP diperoleh`
      : passed
        ? 'XP untuk kuis ini sudah diklaim sebelumnya'
        : 'Raih nilai minimal KKM untuk mendapatkan XP';

    xpContainer.innerHTML = xpEarned > 0
      ? `
        <div class="sq-quiz-results-xp-banner">
          <span>REWARD DITERIMA</span>
          <strong data-quiz-xp-count="${xpEarned}">+0 XP</strong>
          <small>${escapeHTML(statusText)}</small>
        </div>
      `
      : `
        <div class="sq-quiz-question-card-header">
          <span class="sq-quiz-question-label">${escapeHTML(statusText)}</span>
          <span class="sq-quiz-question-type">${escapeHTML(xpText)}</span>
        </div>
      `;
  }


  function renderServerFeedbackReview() {
    const questionContainer = getQuestionContainer();
    if (!questionContainer || !submittedSummary) return;
    const currentReview = feedbackReviewQueue[feedbackReviewIndex];
    if (!currentReview) {
      showFinalResults(submittedSummary);
      return;
    }

    const combo = feedbackComboByIndex[feedbackReviewIndex] || 0;
    const reviewResult = {
      ...currentReview,
      questionNumber: currentReview.questionNumber || feedbackReviewIndex + 1,
      totalQuestions: submittedSummary.totalQuestions,
      currentProgress: { current: feedbackReviewIndex + 1, total: submittedSummary.totalQuestions },
      comboCount: combo,
      isFinalReview: feedbackReviewIndex >= feedbackReviewQueue.length - 1
    };
    questionContainer.innerHTML = feedback.render(reviewResult);
    const comboChip = root?.querySelector('[data-quiz-session-combo]');
    if (comboChip) comboChip.textContent = combo > 0 ? 'COMBO ' + combo : 'COMBO —';

    const navigation = getNavigationContainer();
    if (navigation) navigation.hidden = true;
    requestAnimationFrame(() => questionContainer.querySelector('[data-quiz-feedback-next]')?.focus({ preventScroll: true }));
  }

  function beginServerFeedbackReview(summary) {
    submittedSummary = summary;
    feedbackReviewIndex = 0;
    feedbackReviewQueue = getArray(summary?.answers);
    let combo = 0;
    feedbackComboByIndex = feedbackReviewQueue.map((item) => {
      if (item?.isCorrect === true) combo += 1;
      else if (item?.isCorrect === false) combo = 0;
      else combo = 0;
      return combo;
    });

    const hasServerJudgement = feedbackReviewQueue.some((item) => typeof item?.isCorrect === 'boolean');
    const hasFeedback = feedbackReviewQueue.some((item) =>
      typeof item?.isCorrect === 'boolean' ||
      item?.explanation ||
      item?.hint ||
      item?.reference ||
      getArray(item?.correctValues).length ||
      getArray(item?.correctOptions).length ||
      item?.pointsAwarded != null ||
      item?.xpEarned != null ||
      getArray(item?.optionFeedback).length
    );

    if (!hasServerJudgement && !hasFeedback) {
      showFinalResults(summary);
      return;
    }
    renderServerFeedbackReview();
  }

  function recordServerAttemptInJourney(summary) {
    if (!isUserAuthenticated(state) || !summary) return;
    const quizId = Number(summary.quizId ?? activeQuizId);
    const score = Number(summary.score);
    if (!Number.isInteger(quizId) || quizId <= 0 || !Number.isFinite(score)) return;

    const attemptRecord = {
      id: summary.attemptId ?? null,
      score,
      passed: Boolean(summary.passed),
      attemptNumber: Number(summary.attemptNumber ?? 1)
    };
    quizAttemptHistory.push({ quizId, attempt: attemptRecord });
    quizList = quizList.map((quiz) => {
      if (Number(quiz.id) !== quizId) return quiz;
      const previousBest = quiz.bestAttempt;
      const previousScore = previousBest?.score == null ? -Infinity : Number(previousBest.score);
      return {
        ...quiz,
        lastAttempt: attemptRecord,
        bestAttempt: score >= previousScore ? attemptRecord : previousBest,
        attemptHistoryKnown: true
      };
    });
    picker?.setQuizzes?.(quizList);
    updateQuizJourney();
  }

  function showFinalResults(summary) {
    if (!root || !summary) return;

    const resultsContainer = root.querySelector('[data-quiz-results]');
    if (!resultsContainer) return;

    syncUserXpFromBackend(summary);
    recordServerAttemptInJourney(summary);
    renderBackendXpSummary(summary);

    if (typeof results.render === 'function') {
      resultsContainer.innerHTML = results.render(summary);
    }

    showView(QUIZ_VIEW_NAMES.RESULTS);

    const scoreValue = Number(summary.percentage ?? summary.score ?? 0);
    const scoreCount = root.querySelector('[data-quiz-score-count]');
    const scoreRing = root.querySelector('.sq-quiz-result-score-meter');
    const drawerButton = root.querySelector('[data-quiz-review-open]');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (scoreCount) {
      const end = Math.max(0, Math.min(100, scoreValue));
      if (reducedMotion) {
        scoreCount.innerHTML = Math.round(end) + '<small>%</small>';
        scoreCount.setAttribute('aria-label', Math.round(end) + ' persen');
      } else {
        const counter = { value: 0 };
        gsap.to(counter, {
          value: end,
          duration: 0.85,
          ease: 'power2.out',
          onUpdate: () => {
            const current = Math.round(counter.value);
            scoreCount.innerHTML = current + '<small>%</small>';
            scoreCount.setAttribute('aria-label', current + ' persen');
          }
        });
      }
    }

    if (scoreRing && !reducedMotion) {
      const dashArray = Number(scoreRing.getAttribute('stroke-dasharray') || 0);
      const finalOffset = Number(scoreRing.getAttribute('stroke-dashoffset') || 0);
      gsap.fromTo(scoreRing, { strokeDashoffset: dashArray }, {
        strokeDashoffset: finalOffset,
        duration: 0.85,
        ease: 'power2.out'
      });
    }

    const xpCount = root.querySelector('[data-quiz-xp-count]');
    if (xpCount) {
      const finalXP = Number(xpCount.getAttribute('data-quiz-xp-count') || 0);
      if (reducedMotion) {
        xpCount.textContent = '+' + Math.round(finalXP) + ' XP';
      } else {
        const xpCounter = { value: 0 };
        gsap.to(xpCounter, {
          value: finalXP,
          duration: 0.75,
          ease: 'power2.out',
          onUpdate: () => { xpCount.textContent = '+' + Math.round(xpCounter.value) + ' XP'; }
        });
      }
    }
    requestAnimationFrame(() => drawerButton?.focus({ preventScroll: true }));
  }

  async function finishAndSubmitQuiz() {
    if (engine.isSubmitting) return;

    const progressBeforeSubmit = engine.getProgress();
    if (progressBeforeSubmit.remaining > 0 && progressBeforeSubmit.answered > 0) {
      const confirmed = typeof window !== 'undefined' && window.confirm(
        `Masih ada ${progressBeforeSubmit.remaining} soal kosong. Tetap kumpulkan jawaban sekarang?`
      );
      if (!confirmed) return;
    }

    const validation = engine.validateCompletion();

    if (!validation.valid) {
      if (validation.firstUnansweredIndex >= 0) {
        engine.goToQuestion(validation.firstUnansweredIndex);
        renderCurrentQuestion();
      }

      showPlayAlert({
        message: validation.message,
        tone: 'warning'
      });
      return;
    }

    clearPlayAlert();
    syncNavigationControls();

    try {
      const summary = await engine.finishQuiz();
      if (!isMounted) return;

      beginServerFeedbackReview(summary);
    } catch (error) {
      if (!isMounted) return;

      syncNavigationControls();

      const isUnauthorized =
        error?.status === 401 ||
        /login|autentikasi|token|sesi/i.test(String(error?.message || ''));

      showPlayAlert({
        message: isUnauthorized
          ? 'Kamu harus masuk (login) terlebih dahulu untuk mengirim jawaban dan menyimpan skor serta XP.'
          : (error?.message || 'Gagal mengirim jawaban ke server. Silakan coba lagi.'),
        tone: 'error',
        showLoginAction: isUnauthorized
      });
    }
  }


  /* -------------------------------------------------------
     START QUIZ (LOAD FROM BACKEND API)
  ------------------------------------------------------- */

  async function startQuiz(quizOrId) {
    const isChapterLookup =
      quizOrId &&
      typeof quizOrId === 'object' &&
      quizOrId.id == null &&
      quizOrId.chapterId != null;

    const resolvedQuizId = isChapterLookup
      ? null
      : Number(
          typeof quizOrId === 'object'
            ? quizOrId.id
            : quizOrId
        );

    if (!isChapterLookup && (!Number.isInteger(resolvedQuizId) || resolvedQuizId <= 0)) {
      return;
    }

    activeQuizId = resolvedQuizId;
    pendingQuizMeta = null;
    activeQuizMeta =
      (typeof quizOrId === 'object' ? quizOrId : null) ||
      quizList.find((item) => Number(item.id) === resolvedQuizId) ||
      null;

    clearPlayAlert();
    feedback.clear();
    submittedSummary = null;
    feedbackReviewIndex = 0;
    feedbackReviewQueue = [];
    feedbackComboByIndex = [];
    const comboChip = root?.querySelector('[data-quiz-session-combo]');
    if (comboChip) comboChip.textContent = 'COMBO —';
    syncMaterialHeader(activeQuizMeta);

    const questionContainer = getQuestionContainer();
    if (questionContainer) {
      questionContainer.innerHTML = createPlayLoadingHTML();
    }

    const navigation = getNavigationContainer();
    if (navigation) {
      navigation.hidden = true;
    }

    showView(QUIZ_VIEW_NAMES.PLAY);
    requestAnimationFrame(() => root?.querySelector('[data-quiz-current-question]')?.focus({ preventScroll: true }));

    try {
      await engine.startQuiz(
        isChapterLookup
          ? { chapterId: Number(quizOrId.chapterId) }
          : resolvedQuizId
      );

      if (!isMounted) return;

      const loadedQuiz = engine.getActiveQuiz();
      if (loadedQuiz) {
        activeQuizId = loadedQuiz.id;
        activeQuizMeta = loadedQuiz;
        clearInterval(quizTimerInterval);
        quizTimerInterval = null;
        const timer = root?.querySelector('[data-quiz-timer]');
        if (isUserAuthenticated(state)) {
          try {
            const session = await startQuizAttempt(loadedQuiz.id);
            if (timer && Number(loadedQuiz.durationSeconds) > 0) {
              const expiresAt = new Date(session.expiresAt).getTime();
              timer.hidden = false;
              const updateTimer = () => {
                const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
                timer.textContent = remaining ? `Sisa waktu ${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}` : 'Waktu habis';
                if (remaining === 0) {
                  clearInterval(quizTimerInterval);
                  quizTimerInterval = null;
                  finishAndSubmitQuiz();
                }
              };
              updateTimer();
              quizTimerInterval = setInterval(updateTimer, 1000);
            }
          } catch (sessionError) {
            showPlayAlert({ message: sessionError.message || 'Sesi quiz tidak dapat dimulai.', tone: 'error' });
          }
        } else if (timer) {
          timer.hidden = true;
          timer.textContent = '';
        }
      }

      renderCurrentQuestion();

      if (!isUserAuthenticated(state)) {
        showPlayAlert({
          message: 'Kamu sedang membuka kuis sebagai tamu. Masuk ke akunmu sebelum mengirim jawaban agar skor dan XP tersimpan.',
          tone: 'info',
          showLoginAction: true
        });
      }
    } catch (error) {
      if (!isMounted) return;

      const isNotFound = error?.status === 404;

      if (questionContainer) {
        questionContainer.innerHTML = createPlayErrorHTML(
          isNotFound
            ? 'Quiz yang dipilih tidak ditemukan di database.'
            : error?.message,
          !isNotFound
        );
      }
    }
  }


  /* -------------------------------------------------------
     RETRY & BACK TO PICKER
  ------------------------------------------------------- */

  function retryQuiz() {
    if (!activeQuizId) return;
    startQuiz(activeQuizId);
  }

  function backToPicker() {
    if (engine.isSubmitting) return;

    clearPlayAlert();
    feedback.clear();
    submittedSummary = null;
    feedbackReviewQueue = [];
    feedbackReviewIndex = 0;
    feedbackComboByIndex = [];
    activeQuizId = null;
    activeQuizMeta = null;
    pendingQuizMeta = null;

    engine.reset();

    const navigation = getNavigationContainer();
    if (navigation) {
      navigation.hidden = true;
    }

    showView(QUIZ_VIEW_NAMES.PICKER);

    if (quizList.length === 0) {
      loadQuizCatalog();
    }

    requestAnimationFrame(() => root?.querySelector('[data-quiz-picker-view] [data-quiz-search]')?.focus({ preventScroll: true }));
  }


  /* -------------------------------------------------------
     PAGE EVENT HANDLER
  ------------------------------------------------------- */

  function handlePageClick(event) {
    if (!root) return;

    const feedbackTab = event.target.closest('[data-quiz-feedback-tab]');
    if (feedbackTab && root.contains(feedbackTab)) {
      const tabName = feedbackTab.getAttribute('data-quiz-feedback-tab');
      root.querySelectorAll('[data-quiz-feedback-tab]').forEach((tab) => {
        const active = tab === feedbackTab;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.setAttribute('tabindex', active ? '0' : '-1');
      });
      root.querySelectorAll('[data-quiz-feedback-panel]').forEach((panel) => {
        panel.hidden = panel.getAttribute('data-quiz-feedback-panel') !== tabName;
      });
      return;
    }

    const feedbackNext = event.target.closest('[data-quiz-feedback-next]');
    if (feedbackNext && root.contains(feedbackNext)) {
      feedbackReviewIndex += 1;
      if (feedbackReviewIndex < feedbackReviewQueue.length) renderServerFeedbackReview();
      else showFinalResults(submittedSummary);
      return;
    }

    const reviewOpen = event.target.closest('[data-quiz-review-open]');
    if (reviewOpen && root.contains(reviewOpen)) {
      const drawer = root.querySelector('[data-quiz-review-drawer]');
      if (drawer) {
        drawer.hidden = false;
        drawer.setAttribute('aria-hidden', 'false');
        requestAnimationFrame(() => drawer.querySelector('[data-quiz-review-close]')?.focus({ preventScroll: true }));
      }
      return;
    }

    const reviewClose = event.target.closest('[data-quiz-review-close]');
    if (reviewClose && root.contains(reviewClose)) {
      const drawer = root.querySelector('[data-quiz-review-drawer]');
      if (drawer) {
        drawer.hidden = true;
        drawer.setAttribute('aria-hidden', 'true');
        root.querySelector('[data-quiz-review-open]')?.focus({ preventScroll: true });
      }
      return;
    }

    const topicLink = event.target.closest('[data-quiz-scroll-topics]');
    if (topicLink && root.contains(topicLink)) {
      event.preventDefault();
      root.querySelector('[data-quiz-picker-view] [data-quiz-search]')?.focus({ preventScroll: true });
      return;
    }

    const instructionsBack = event.target.closest('[data-quiz-instructions-back]');
    if (instructionsBack && root.contains(instructionsBack)) {
      pendingQuizMeta = null;
      showView(QUIZ_VIEW_NAMES.PICKER);
      return;
    }

    const startFromInstructions = event.target.closest('[data-quiz-confirm-start]');
    if (startFromInstructions && root.contains(startFromInstructions)) {
      if (pendingQuizMeta) startQuiz(pendingQuizMeta);
      return;
    }

    const reloadCatalogButton = event.target.closest('[data-quiz-reload-catalog]');
    if (reloadCatalogButton && root.contains(reloadCatalogButton)) {
      loadQuizCatalog({ force: true });
      return;
    }

    const answerButton = event.target.closest('[data-quiz-answer]');
    if (answerButton && root.contains(answerButton)) {
      const value = answerButton.getAttribute('data-answer-value');
      if (value !== null) {
        handleOptionSelection(value);
      }
      return;
    }

    const jumpButton = event.target.closest('[data-quiz-jump]');
    if (jumpButton && root.contains(jumpButton)) {
      const targetIndex = Number(jumpButton.getAttribute('data-quiz-jump'));
      jumpToQuestion(targetIndex);
      return;
    }

    const prevButton = event.target.closest('[data-quiz-prev]');
    if (prevButton && root.contains(prevButton)) {
      goToPreviousQuestion();
      return;
    }

    const nextButton = event.target.closest('[data-quiz-next]');
    if (nextButton && root.contains(nextButton)) {
      goToNextQuestion();
      return;
    }

    const finishButton = event.target.closest('[data-quiz-finish]');
    if (finishButton && root.contains(finishButton)) {
      finishAndSubmitQuiz();
      return;
    }

    const retryButton = event.target.closest('[data-quiz-retry]');
    if (retryButton && root.contains(retryButton)) {
      retryQuiz();
      return;
    }

    const backButton = event.target.closest('[data-quiz-back]');
    if (backButton && root.contains(backButton)) {
      backToPicker();
      return;
    }

    const materialLink = event.target.closest('[data-sq-link]');
    if (materialLink && root.contains(materialLink)) {
      const href = materialLink.getAttribute('href');

      if (href?.startsWith('/')) {
        event.preventDefault();

        if (typeof navigate === 'function') {
          navigate(href);
        }
      }
    }
  }


  /* -------------------------------------------------------
     KEYBOARD HANDLER
  ------------------------------------------------------- */

  function handleKeydown(event) {
    if (!root) return;

    const briefing = root.querySelector('[data-quiz-instructions-view]');
    if (briefing && !briefing.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        pendingQuizMeta = null;
        showView(QUIZ_VIEW_NAMES.PICKER);
        root.querySelector('[data-quiz-picker-view] [data-quiz-search]')?.focus({ preventScroll: true });
        return;
      }
      if (event.key === 'Tab') {
        const items = Array.from(briefing.querySelectorAll('button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'));
        if (items.length) {
          const first = items[0];
          const last = items[items.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }

    const feedbackTab = event.target.closest('[data-quiz-feedback-tab]');
    if (feedbackTab && (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End')) {
      const tabs = Array.from(root.querySelectorAll('[data-quiz-feedback-tab]'));
      const currentIndex = tabs.indexOf(feedbackTab);
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      event.preventDefault();
      tabs[nextIndex]?.focus();
      tabs[nextIndex]?.click();
      return;
    }

    const reviewDrawer = root.querySelector('[data-quiz-review-drawer]');
    if (reviewDrawer && !reviewDrawer.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        reviewDrawer.hidden = true;
        reviewDrawer.setAttribute('aria-hidden', 'true');
        root.querySelector('[data-quiz-review-open]')?.focus({ preventScroll: true });
        return;
      }
      if (event.key === 'Tab') {
        const items = Array.from(reviewDrawer.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])'));
        if (items.length) {
          const first = items[0];
          const last = items[items.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }

    const playView = root.querySelector('[data-quiz-play-view]');
    const isPlayActive = playView && !playView.hidden;

    if (!isPlayActive || engine.isSubmitting) return;

    if (submittedSummary && event.key === 'Enter') {
      const nextReview = root.querySelector('[data-quiz-feedback-next]');
      if (nextReview) {
        event.preventDefault();
        nextReview.click();
      }
      return;
    }

    if (engine.status !== 'in_progress') return;

    if (
      event.key === 'Enter' &&
      event.target.matches('[data-quiz-answer]')
    ) {
      event.preventDefault();
      event.target.click();
      return;
    }

    if (event.key === 'Enter') {
      if (event.target.closest('input,textarea,select,button')) return;
      const nextButton = root.querySelector('[data-quiz-next]:not([hidden]):not(:disabled)');
      const finishButton = root.querySelector('[data-quiz-finish]:not([hidden]):not(:disabled)');
      if (nextButton || finishButton) {
        event.preventDefault();
        (nextButton || finishButton).click();
        return;
      }
    }

    const key = String(event.key || '').toUpperCase();
    const letterIndex = key.charCodeAt(0) - 65;
    const digitIndex = Number(key) - 1;
    const optionIndex =
      key.length === 1 && letterIndex >= 0 && letterIndex < 26
        ? letterIndex
        : (digitIndex >= 0 && digitIndex < 9 ? digitIndex : -1);

    if (optionIndex >= 0) {
      const targetOption = root.querySelector(
        `[data-quiz-answer][data-option-index="${optionIndex}"]`
      );

      if (targetOption && !targetOption.disabled) {
        event.preventDefault();
        targetOption.click();
      }
    }
  }


  /* -------------------------------------------------------
     RETURN PAGE
  ------------------------------------------------------- */

  return {

    html: createQuizPageHTML(),


    /* -----------------------------------------------------
       MOUNT
    ----------------------------------------------------- */

    mount() {
      if (isMounted) return;

      root = document.querySelector('.sq-quiz-page');

      if (!root) {
        throw new Error(
          'Quiz page tidak ditemukan saat proses mount.'
        );
      }

      isMounted = true;

      root.addEventListener('click', handlePageClick);
      root.addEventListener('keydown', handleKeydown);

      showView(QUIZ_VIEW_NAMES.PICKER);

      const initialParams = parseInitialQueryParams();

      loadQuizCatalog().then(() => {
        if (!isMounted) return;

        if (initialParams.quizId) {
          const quiz = quizList.find((item) => Number(item.id) === initialParams.quizId);
          quiz ? showQuizInstructions(quiz) : startQuiz(initialParams.quizId);
        } else if (initialParams.chapterId) {
          const quiz = quizList.find((item) => Number(item.chapterId) === initialParams.chapterId);
          quiz ? showQuizInstructions(quiz) : startQuiz({ chapterId: initialParams.chapterId });
        }
      });
    },


    /* -----------------------------------------------------
       DESTROY
    ----------------------------------------------------- */

    destroy() {
      if (!isMounted) return;

      isMounted = false;
      clearInterval(quizTimerInterval);

      root?.removeEventListener('click', handlePageClick);
      root?.removeEventListener('keydown', handleKeydown);

      picker?.destroy?.();
      engine.reset();

      root = null;
      picker = null;
      quizList = [];
      activeQuizId = null;
      activeQuizMeta = null;
      activeCatalogPromise = null;
      submittedSummary = null;
      feedbackReviewQueue = [];
      feedbackReviewIndex = 0;
      feedbackComboByIndex = [];
      feedback.clear();
    }

  };
}
