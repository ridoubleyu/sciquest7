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
import { getQuizAttempts } from '../services/kuis-service.js';
import { isAuthenticated } from '../services/auth-service.js';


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
            TEST YOUR KNOWLEDGE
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
          Sudah memahami materi yang dipelajari? Yuk, uji pengetahuanmu melalui berbagai quiz IPA dan lihat sejauh mana kamu berkembang.
        </p>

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
      <button type="button" class="sq-quiz-back-button" data-quiz-instructions-back>← Kembali ke daftar quiz</button>
      <p class="sq-quiz-section-eyebrow">INFORMASI QUIZ</p>
      <h2 id="sq-quiz-instructions-title" data-quiz-instructions-title></h2>
      <p data-quiz-instructions-material></p>
      <p data-quiz-instructions-description></p>
      <dl class="sq-quiz-instruction-facts" data-quiz-instructions-facts></dl>
      <div class="sq-quiz-instructions-rules">
        <h3>Sebelum mulai</h3>
        <ul><li>Pilih jawaban sesuai tipe soal. Jawaban tetap tersimpan saat berpindah soal.</li><li>Jawaban dinilai oleh server setelah dikirim.</li><li>Quiz ini tidak memiliki timer atau batas percobaan pada data yang tersedia.</li></ul>
      </div>
      <button type="button" class="sq-quiz-primary-button" data-quiz-confirm-start>Mulai Mengerjakan →</button>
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
          Pilih Tantanganmu!
        </h2>

        <p>
          Pilih materi yang ingin kamu uji.
          Setiap materi memiliki pertanyaan, alur penalaran,
          dan tantangan yang berbeda.
        </p>

      </div>


      <div class="sq-quiz-instructions">

        <article class="sq-quiz-instruction-card">

          <div class="sq-quiz-instruction-head">
            <span class="sq-quiz-instruction-number">01</span>
            <span class="sq-quiz-instruction-tag">STEP ONE</span>
          </div>

          <div>
            <strong>Pilih Materi</strong>

            <p>
              Tentukan topik IPA yang ingin kamu kerjakan dan mulai sesi.
            </p>
          </div>

        </article>


        <article class="sq-quiz-instruction-card">

          <div class="sq-quiz-instruction-head">
            <span class="sq-quiz-instruction-number">02</span>
            <span class="sq-quiz-instruction-tag">STEP TWO</span>
          </div>

          <div>
            <strong>Jawab Pertanyaan</strong>

            <p>
              Baca soal dengan teliti, evaluasi opsi, dan pilih jawabanmu.
            </p>
          </div>

        </article>


        <article class="sq-quiz-instruction-card">

          <div class="sq-quiz-instruction-head">
            <span class="sq-quiz-instruction-number">03</span>
            <span class="sq-quiz-instruction-tag">STEP THREE</span>
          </div>

          <div>
            <strong>Lihat Hasil</strong>

            <p>
              Kirim jawabanmu untuk melihat skor akhir, kelulusan, dan XP.
            </p>
          </div>

        </article>

      </div>

    </section>
  `;
}


/* =========================================================
   STATUS STATES (LOADING / EMPTY / ERROR)
========================================================= */

function createCatalogLoadingHTML() {
  return `
    <div
      class="sq-quiz-question-empty"
      role="status"
      aria-live="polite"
    >
      <span class="sq-quiz-empty-glyph" aria-hidden="true">✳</span>
      <h3>Memuat Daftar Quiz...</h3>
      <p>
        Mengambil daftar materi dan paket evaluasi IPA terbaru dari server.
      </p>
    </div>
  `;
}


function createCatalogEmptyHTML() {
  return `
    <div
      class="sq-quiz-question-empty"
      role="status"
    >
      <span class="sq-quiz-empty-glyph" aria-hidden="true">◈</span>
      <h3>Belum Ada Quiz Tersedia</h3>
      <p>
        Daftar evaluasi IPA belum tersedia di database saat ini.
        Silakan muat ulang beberapa saat lagi.
      </p>
      <button
        type="button"
        class="sq-quiz-secondary-button"
        data-quiz-reload-catalog
      >
        Muat Ulang Daftar Quiz
      </button>
    </div>
  `;
}


function createCatalogErrorHTML(message) {
  return `
    <div
      class="sq-quiz-question-empty"
      role="alert"
    >
      <span class="sq-quiz-empty-glyph" aria-hidden="true">!</span>
      <h3>Gagal Memuat Daftar Quiz</h3>
      <p>
        ${escapeHTML(
          message ||
          'Tidak dapat terhubung ke server. Periksa koneksi internet atau status backend.'
        )}
      </p>
      <button
        type="button"
        class="sq-quiz-primary-button"
        data-quiz-reload-catalog
      >
        Coba Lagi
      </button>
    </div>
  `;
}


function createPlayLoadingHTML() {
  return `
    <div
      class="sq-quiz-question-empty"
      role="status"
      aria-live="polite"
    >
      <span class="sq-quiz-empty-glyph" aria-hidden="true">✳</span>
      <h3>Menyiapkan Pertanyaan Quiz...</h3>
      <p>
        Mengambil detail kuis dan daftar soal dari server.
      </p>
    </div>
  `;
}


function createPlayErrorHTML(message, canRetry = true) {
  return `
    <div
      class="sq-quiz-question-empty"
      role="alert"
    >
      <span class="sq-quiz-empty-glyph" aria-hidden="true">!</span>
      <h3>Quiz Tidak Dapat Dimuat</h3>
      <p>
        ${escapeHTML(
          message ||
          'Data kuis tidak ditemukan atau terjadi gangguan koneksi.'
        )}
      </p>
      <div class="sq-quiz-submit-container">
        ${canRetry ? `
          <button
            type="button"
            class="sq-quiz-primary-button"
            data-quiz-retry
          >
            Coba Muat Ulang
          </button>
        ` : ''}
        <button
          type="button"
          class="sq-quiz-secondary-button"
          data-quiz-back
        >
          Kembali ke Pilihan Materi
        </button>
      </div>
    </div>
  `;
}


/* =========================================================
   QUIZ PICKER CONTAINER
========================================================= */

function createPickerView() {
  return `
    <section
      class="sq-quiz-picker-view sq-quiz-view is-active"
      data-quiz-picker-view
    >

      <div class="sq-quiz-picker-heading">

        <div>
          <span class="sq-quiz-subsection-eyebrow">
            EXPLORE YOUR SUBJECT
          </span>

          <h3>Pilih Materi Quiz</h3>

          <p>
            Mulai tantangan dari materi yang paling
            ingin kamu pelajari.
          </p>
        </div>

        <div class="sq-quiz-picker-badge" aria-hidden="true">
          <span class="sq-quiz-picker-decoration">✳</span>
          <small>CURATED BANK</small>
        </div>

      </div>


      <div
        class="sq-quiz-picker-container"
        data-quiz-picker
      >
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

        <p>
          Silakan kembali dan pilih materi quiz lainnya.
        </p>

        <button
          type="button"
          class="sq-quiz-secondary-button"
          data-quiz-back
        >
          Kembali ke pilihan materi
        </button>
      </div>
    `;
  }

  const type = getQuestionType(question);
  const isMultiple = type === 'multi_select';
  const isSubmitting = Boolean(progress?.isSubmitting);
  const currentNumber = String(progress?.current || 1).padStart(2, '0');

  const instruction = isMultiple
    ? 'Pilih semua jawaban yang tepat. Kamu dapat meninjau ulang sebelum mengirim.'
    : 'Pilih satu jawaban yang paling tepat (atau tekan huruf A–D).';

  return `
    <article class="sq-quiz-question-card">

      <div class="sq-quiz-question-card-header">

        <span class="sq-quiz-question-label">
          SCIQUEST CHALLENGE · NO. ${currentNumber}
        </span>

        <span class="sq-quiz-question-type">
          ${isMultiple ? 'PILIHAN GANDA KOMPLEKS' : 'PILIHAN GANDA'}
        </span>

      </div>


      ${createQuizProgress(progress, questionListStatus)}


      <div class="sq-quiz-question-content">

        <span class="sq-quiz-question-number">
          QUESTION ${currentNumber}
        </span>

        <h2>
          ${escapeHTML(getQuestionText(question))}
        </h2>

        ${question.description
          ? `
            <p class="sq-quiz-question-description">
              ${escapeHTML(question.description)}
            </p>
          `
          : ''
        }

        <p class="sq-quiz-question-instruction">
          <span class="sq-quiz-instruction-dot" aria-hidden="true"></span>
          ${instruction}
        </p>

      </div>


      ${createQuestionOptions(question, selectedValues, isSubmitting)}


      ${isMultiple ? `
        <div class="sq-quiz-submit-container">

          <span class="sq-quiz-select-counter" data-quiz-select-counter>
            ${selectedValues.length} jawaban dipilih
          </span>

        </div>
      ` : ''}

    </article>
  `;
}


/* =========================================================
   QUIZ PLAY VIEW
========================================================= */

function createPlayView() {
  return `
    <section
      class="sq-quiz-play-view sq-quiz-view"
      data-quiz-play-view
      hidden
    >

      <div class="sq-quiz-play-header">

        <button
          type="button"
          class="sq-quiz-back-button"
          data-quiz-back
        >
          <span aria-hidden="true">←</span>
          Keluar dari Quiz
        </button>

        <div class="sq-quiz-play-meta-group">
          <span
            class="sq-quiz-play-category"
            data-quiz-material-category
          >
            KURIKULUM IPA KELAS VII
          </span>

          <div class="sq-quiz-play-material">
            <span class="sq-quiz-play-material-dot" aria-hidden="true"></span>
            <span data-quiz-material-name>Materi IPA</span>
          </div>
        </div>

      </div>


      <div
        class="sq-quiz-question-container"
        data-quiz-question
      ></div>


      <div
        class="sq-quiz-feedback-container"
        data-quiz-play-alert
        aria-live="polite"
      ></div>


      <div
        class="sq-quiz-question-navigation"
        data-quiz-question-navigation
        hidden
      >

        <button
          type="button"
          class="sq-quiz-secondary-button"
          data-quiz-prev
        >
          <span aria-hidden="true">←</span>
          Sebelumnya
        </button>

        <button
          type="button"
          class="sq-quiz-secondary-button"
          data-quiz-next
        >
          Pertanyaan Berikutnya
          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          class="sq-quiz-primary-button"
          data-quiz-finish
        >
          Selesai &amp; Kirim Jawaban
          <span aria-hidden="true">→</span>
        </button>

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
    <main class="sq-quiz-page">

      ${createQuizHero()}


      <div class="sq-quiz-main-content">

        ${createQuizIntroduction()}


        ${createPickerView()}


        ${createQuizInstructionsView()}


        ${createPlayView()}


        ${createResultsView()}


      </div>


      <section class="sq-quiz-encouragement">

        <div class="sq-quiz-encouragement-ornament" aria-hidden="true">
          <span>—</span>
          <div class="sq-quiz-encouragement-symbol">✧</div>
          <span>—</span>
        </div>

        <p>
          Setiap pertanyaan adalah kesempatan
          untuk menemukan hal baru.
        </p>

        <span>
          KEEP EXPLORING, KEEP LEARNING
        </span>

      </section>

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


  /* -------------------------------------------------------
     VIEW CONTROL
  ------------------------------------------------------- */

  function showView(viewName) {
    if (!root) return;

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

  function updateHeroTopicBadge(totalQuizzes) {
    const editionBadge = root?.querySelector('[data-quiz-hero-edition]');
    if (!editionBadge) return;

    editionBadge.textContent = totalQuizzes > 0
      ? `${totalQuizzes} TOPIK TERSEDIA`
      : 'GRADE 07 · IPA';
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
    if (material) material.textContent = `Materi: ${quiz.chapterTitle || quiz.materialName || 'IPA Kelas VII'}`;
    if (description) {
      description.textContent = quiz.chapterDescription || quiz.chapter_description || quiz.description || '';
      description.hidden = !description.textContent;
    }

    const items = [
      quiz.questionCount != null ? ['Jumlah soal', `${Number(quiz.questionCount)} soal`] : null,
      quiz.passingScore != null ? ['Nilai kelulusan', `${Number(quiz.passingScore)}%`] : null,
      quiz.xpReward != null ? ['Reward maksimum', `${Number(quiz.xpReward)} XP`] : null,
      quiz.difficulty ? ['Tingkat kesulitan', String(quiz.difficulty)] : null,
      quiz.duration != null ? ['Durasi', `${Number(quiz.duration)} menit`] : null
    ].filter(Boolean);
    if (facts) facts.innerHTML = items.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
    if (startButton) startButton.disabled = Number(quiz.id) <= 0 || Number(quiz.questionCount) <= 0;

    showView(QUIZ_VIEW_NAMES.INSTRUCTIONS);
    root?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

        if (isAuthenticated()) {
          fetchedQuizzes = await Promise.all(fetchedQuizzes.map(async (quiz) => {
            try {
              const attempts = await getQuizAttempts(quiz.id);
              return { ...quiz, lastAttempt: attempts[0] || null };
            } catch {
              return quiz;
            }
          }));
          if (!isMounted) return [];
        }

        quizList = Array.isArray(fetchedQuizzes) ? fetchedQuizzes : [];
        updateHeroTopicBadge(quizList.length);
        mountQuizPickerWithData(quizList);

        return quizList;
      } catch (error) {
        if (!isMounted) return [];

        updateHeroTopicBadge(0);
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

    xpContainer.innerHTML = `
      <div class="sq-quiz-question-card-header">
        <span class="sq-quiz-question-label">${escapeHTML(statusText)}</span>
        <span class="sq-quiz-question-type">${escapeHTML(xpText)}</span>
      </div>
    `;
  }

  function showFinalResults(summary) {
    if (!root || !summary) return;

    const resultsContainer = root.querySelector('[data-quiz-results]');
    if (!resultsContainer) return;

    syncUserXpFromBackend(summary);
    renderBackendXpSummary(summary);

    if (typeof results.render === 'function') {
      resultsContainer.innerHTML = results.render(summary);
    }

    showView(QUIZ_VIEW_NAMES.RESULTS);

    root.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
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

      showFinalResults(summary);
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

    root?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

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

    root?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }


  /* -------------------------------------------------------
     PAGE EVENT HANDLER
  ------------------------------------------------------- */

  function handlePageClick(event) {
    if (!root) return;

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

    const playView = root.querySelector('[data-quiz-play-view]');
    const isPlayActive = playView && !playView.hidden;

    if (!isPlayActive || engine.isSubmitting || engine.status !== 'in_progress') {
      return;
    }

    if (
      event.key === 'Enter' &&
      event.target.matches('[data-quiz-answer]')
    ) {
      event.preventDefault();
      event.target.click();
      return;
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
    }

  };
}
