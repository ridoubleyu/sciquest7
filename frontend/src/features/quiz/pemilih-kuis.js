/* =========================================================
   SCIQUEST 7
   QUIZ PICKER
   File: src/features/quiz/pemilih-kuis.js

   Functions:
1. Display quiz categories
2. Show quiz information
3. Select learning material
4. Start selected quiz
========================================================= */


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


function toArray(value) {
  return Array.isArray(value) ? value : [];
}


function normalizeText(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase();
}


function createSlug(value) {
  return String(value ?? 'quiz')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}


/* =========================================================
   MATERIAL VISUAL CONFIGURATION
========================================================= */

const MATERIAL_VISUALS = {
  'zat-dan-perubahannya': {
    icon: '❄',
    theme: 'zat',
    eyebrow: 'MATERIAL WORLD 01',
    label: 'Zat dan Perubahannya',
  },

  'klasifikasi-makhluk-hidup': {
    icon: '🌿',
    theme: 'klasifikasi',
    eyebrow: 'NATURE ARCHIVE 02',
    label: 'Klasifikasi Makhluk Hidup',
  },

  'ekologi-dan-keanekaragaman-hayati': {
    icon: '🌳',
    theme: 'ekologi',
    eyebrow: 'ECOLOGY WORLD 03',
    label: 'Ekologi dan Keanekaragaman Hayati',
  }
};


function getVisualConfig(quiz, index = 0) {
  const id = normalizeText(quiz.id);
  const materialId = normalizeText(
    quiz.materialId ||
    quiz.materialSlug ||
    quiz.slug ||
    id
  );

  for (const [key, visual] of Object.entries(MATERIAL_VISUALS)) {
    if (
      materialId.includes(key) ||
      id.includes(key)
    ) {
      return visual;
    }
  }

  const theme = normalizeText(
    quiz.theme ||
    quiz.visual ||
    quiz.category ||
    ''
  );

  if (theme.includes('zat')) {
    return MATERIAL_VISUALS['zat-dan-perubahannya'];
  }

  if (
    theme.includes('klasifikasi') ||
    theme.includes('organisme') ||
    theme.includes('biologi')
  ) {
    return MATERIAL_VISUALS['klasifikasi-makhluk-hidup'];
  }

  if (
    theme.includes('ekologi') ||
    theme.includes('ekosistem') ||
    theme.includes('lingkungan')
  ) {
    return MATERIAL_VISUALS['ekologi-dan-keanekaragaman-hayati'];
  }

  const plateNumber = String(index + 1).padStart(2, '0');

  return {
    icon: '✳',
    theme: 'general',
    eyebrow: `SCIENCE MODULE ${plateNumber}`,
    label: 'Materi IPA',
  };
}


/* =========================================================
   DIFFICULTY
========================================================= */

function normalizeDifficulty(value) {
  const difficulty = normalizeText(value);
  if (!difficulty) return null;

  if (
    difficulty.includes('mudah') ||
    difficulty.includes('easy') ||
    difficulty.includes('dasar')
  ) {
    return 'mudah';
  }

  if (
    difficulty.includes('sulit') ||
    difficulty.includes('hard') ||
    difficulty.includes('advance') ||
    difficulty.includes('menantang')
  ) {
    return 'sulit';
  }

  return difficulty;
}


function getDifficultyLabel(difficulty) {
  const labels = {
    mudah: 'Mudah',
    sedang: 'Menengah',
    sulit: 'Menantang'
  };

  return labels[difficulty] || difficulty || '';
}


/* =========================================================
   QUESTION COUNT
========================================================= */

function getQuestionCount(quiz) {
  if (Array.isArray(quiz.questions)) {
    return quiz.questions.length;
  }

  const value = Number(
    quiz.questionCount ??
    quiz.totalQuestions ??
    quiz.totalSoal ??
    0
  );

  return Number.isFinite(value)
    ? Math.max(0, value)
    : 0;
}


/* =========================================================
   DURATION
========================================================= */

function getDuration(quiz) {
  const duration = Number(
    quiz.duration ??
    quiz.durationMinutes ??
    quiz.timeLimit ??
    0
  );

  if (Number.isFinite(duration) && duration > 0) {
    return `${duration} menit`;
  }

  return null;
}


/* =========================================================
   NORMALIZE QUIZ DATA
========================================================= */

function normalizeQuiz(rawQuiz, index) {
  const quiz = rawQuiz || {};

  const visual = getVisualConfig(quiz, index);

  const materialName =
    quiz.materialName ||
    quiz.chapterTitle ||
    quiz.chapter_title ||
    quiz.material ||
    quiz.title ||
    quiz.name ||
    visual.label;

  const title =
    quiz.quizTitle ||
    quiz.title ||
    `Quiz ${materialName}`;

  const id = String(
    quiz.id ||
    quiz.quizId ||
    createSlug(materialName)
  );

  const description = quiz.description || quiz.chapterDescription || quiz.chapter_description || '';

  const difficulty = normalizeDifficulty(
    quiz.difficulty || quiz.level
  );

  const questionCount = getQuestionCount(quiz);

  const duration = getDuration(quiz);

  const isAvailable = quiz.available !== false;

  return {
    id,
    title,
    chapterId: Number(quiz.chapterId ?? quiz.chapter_id ?? 0) || null,
    materialName,
    description,
    difficulty,
    difficultyLabel: getDifficultyLabel(difficulty),
    questionCount,
    duration,
    passingScore: quiz.passingScore ?? quiz.passing_score ?? null,
    xpReward: quiz.xpReward ?? quiz.xp_reward ?? null,
    lastAttempt: quiz.lastAttempt || null,
    icon: quiz.icon || visual.icon,
    theme: quiz.theme || visual.theme,
    eyebrow: quiz.eyebrow || visual.eyebrow,
    isAvailable,
    index,
    original: quiz
  };
}


/* =========================================================
   QUIZ CARD ARTWORK
========================================================= */

function createQuizCardArtwork(quiz) {
  const decorations = {
    zat: `
      <span class="sq-quiz-card-art-frame"></span>
      <span class="sq-quiz-card-art-particle sq-quiz-card-art-particle--one"></span>
      <span class="sq-quiz-card-art-particle sq-quiz-card-art-particle--two"></span>
      <span class="sq-quiz-card-art-particle sq-quiz-card-art-particle--three"></span>
      <span class="sq-quiz-card-art-orbit"></span>
    `,

    klasifikasi: `
      <span class="sq-quiz-card-art-frame"></span>
      <span class="sq-quiz-card-art-leaf sq-quiz-card-art-leaf--one">❋</span>
      <span class="sq-quiz-card-art-leaf sq-quiz-card-art-leaf--two">✿</span>
      <span class="sq-quiz-card-art-orbit"></span>
    `,

    ekologi: `
      <span class="sq-quiz-card-art-frame"></span>
      <span class="sq-quiz-card-art-tree">♧</span>
      <span class="sq-quiz-card-art-sun"></span>
      <span class="sq-quiz-card-art-orbit"></span>
    `,

    general: `
      <span class="sq-quiz-card-art-frame"></span>
      <span class="sq-quiz-card-art-orbit"></span>
      <span class="sq-quiz-card-art-particle"></span>
    `
  };

  const theme = Object.hasOwn(
    decorations,
    quiz.theme
  )
    ? quiz.theme
    : 'general';

  return `
    <div
      class="
        sq-quiz-card-artwork
        sq-quiz-card-artwork--${escapeHTML(theme)}
      "
      aria-hidden="true"
    >

      <span class="sq-quiz-card-art-icon">
        ${escapeHTML(quiz.icon)}
      </span>

      ${decorations[theme]}

      <span class="sq-quiz-card-art-index">
        PLATE ${String(quiz.index + 1).padStart(2, '0')}
      </span>

    </div>
  `;
}


/* =========================================================
   QUIZ CARD META
========================================================= */

function createQuizCardMeta(quiz) {
  const items = [
    quiz.questionCount > 0 ? `${quiz.questionCount} soal` : null,
    quiz.duration ? quiz.duration : null,
    quiz.passingScore != null ? `KKM ${quiz.passingScore}` : null,
    quiz.xpReward != null ? `${quiz.xpReward} XP` : null
  ].filter(Boolean);
  return `<div class="sq-quiz-card-meta">${items.map((item, index) => `<span class="sq-quiz-card-meta-item">${escapeHTML(item)}${index < items.length - 1 ? '<span class="sq-quiz-card-meta-divider" aria-hidden="true"> · </span>' : ''}</span>`).join('')}</div>`;

  /* Legacy markup below remains unreachable; metadata is now API-backed. */
  return `
    <div class="sq-quiz-card-meta">

      <span class="sq-quiz-card-meta-item">

        <span class="sq-quiz-meta-icon" aria-hidden="true">
          ◈
        </span>

        ${quiz.questionCount} Soal

      </span>


      <span class="sq-quiz-card-meta-divider" aria-hidden="true">·</span>


      <span class="sq-quiz-card-meta-item">

        <span class="sq-quiz-meta-icon" aria-hidden="true">
          ✦
        </span>

        ${escapeHTML(quiz.difficultyLabel)}

      </span>


      <span class="sq-quiz-card-meta-divider" aria-hidden="true">·</span>


      <span class="sq-quiz-card-meta-item">

        <span class="sq-quiz-meta-icon" aria-hidden="true">
          ◷
        </span>

        ${escapeHTML(quiz.duration)}

      </span>

    </div>
  `;
}


/* =========================================================
   DIFFICULTY BADGE
========================================================= */

function createDifficultyBadge(quiz) {
  return `
    <span
      class="
        sq-quiz-difficulty
        sq-quiz-difficulty--${escapeHTML(quiz.difficulty)}
      "
    >
      <span class="sq-quiz-difficulty-dot" aria-hidden="true"></span>
      ${escapeHTML(quiz.difficultyLabel)}
    </span>
  `;
}


/* =========================================================
   QUIZ CARD
========================================================= */

function createQuizCard(quiz, isSelected = false) {
  const disabled =
    !quiz.isAvailable ||
    quiz.questionCount <= 0;

  return `
    <article
      class="
        sq-quiz-material-card
        sq-quiz-material-card--${escapeHTML(quiz.theme)}
        ${isSelected ? 'is-selected' : ''}
        ${disabled ? 'is-unavailable' : ''}
      "
      data-quiz-card="${escapeHTML(quiz.id)}"
    >

      ${createQuizCardArtwork(quiz)}


      <div class="sq-quiz-material-card-content">

        <div class="sq-quiz-material-card-top">

          <span class="sq-quiz-card-eyebrow">
            ${escapeHTML(quiz.eyebrow)}
          </span>

          ${quiz.difficultyLabel ? createDifficultyBadge(quiz) : ''}

        </div>


        <h4 class="sq-quiz-material-card-title">
          ${escapeHTML(quiz.title)}
        </h4>

        <p class="sq-quiz-material-card-subject">Materi: ${escapeHTML(quiz.materialName)}</p>


        ${quiz.description ? `<p class="sq-quiz-material-card-description">${escapeHTML(quiz.description)}</p>` : ''}

        ${quiz.lastAttempt ? `<p class="sq-quiz-last-attempt" role="status">Percobaan terakhir: nilai ${escapeHTML(quiz.lastAttempt.score)} · ${quiz.lastAttempt.passed ? 'lulus' : 'belum lulus'}</p>` : ''}


        ${createQuizCardMeta(quiz)}


        <button
          type="button"
          class="sq-quiz-material-start"
          data-quiz-select="${escapeHTML(quiz.id)}"
          ${disabled ? 'disabled' : ''}
          aria-label="Mulai quiz ${escapeHTML(quiz.materialName)}"
        >

          <span>
            ${disabled ? 'Belum Tersedia' : 'Mulai Quiz'}
          </span>

          <span class="sq-quiz-material-start-arrow" aria-hidden="true">
            ${disabled ? '◷' : '→'}
          </span>

        </button>

      </div>

    </article>
  `;
}


/* =========================================================
   EMPTY STATE
========================================================= */

function createEmptyState(filterMode = 'all', hasSearch = false) {
  const isFilteredEmpty = filterMode === 'available';

  return `
    <div class="sq-quiz-picker-empty">

      <span class="sq-quiz-picker-empty-icon" aria-hidden="true">
        ✳
      </span>

      <h4>
        ${hasSearch ? 'Quiz Tidak Ditemukan' : isFilteredEmpty ? 'Belum Ada Quiz Siap Dimulai' : 'Belum Ada Quiz Tersedia'}
      </h4>

      <p>
        ${
          hasSearch
            ? 'Tidak ada quiz yang cocok dengan pencarian atau filter materi ini.'
            : isFilteredEmpty
            ? 'Coba beralih ke tampilan semua materi atau tambahkan soal pada topik yang tersedia.'
            : 'Materi quiz akan ditampilkan di sini setelah pertanyaan tersedia.'
        }
      </p>

    </div>
  `;
}


/* =========================================================
   QUIZ PICKER HTML
========================================================= */

function createPickerHTML(quizzes, options = {}) {
  const {
    selectedQuizId = null,
    filterMode = 'all',
    searchQuery = '',
    categoryId = 'all'
  } = options;

  const availableQuizzes = quizzes.filter(
    (quiz) =>
      quiz.isAvailable &&
      quiz.questionCount > 0
  );

  const availableCount = availableQuizzes.length;

  const normalizedSearch = normalizeText(searchQuery);
  const sourceQuizzes = filterMode === 'available' ? availableQuizzes : quizzes;
  const visibleQuizzes = sourceQuizzes.filter((quiz) =>
    (categoryId === 'all' || String(quiz.chapterId ?? '') === categoryId) &&
    (!normalizedSearch || `${quiz.title} ${quiz.materialName} ${quiz.description}`.toLowerCase().includes(normalizedSearch))
  );

  return `
    <section class="sq-quiz-picker-widget">

      <header class="sq-quiz-picker-widget-header">

        <div class="sq-quiz-picker-widget-title">

          <span class="sq-quiz-picker-widget-kicker">
            SELECT YOUR CHALLENGE
          </span>

          <h3>Jelajahi Semua Materi</h3>

          <p>
            Setiap dunia pembelajaran memiliki tantangannya sendiri.
            Pilih salah satu dan mulai uji pemahamanmu.
          </p>

        </div>


        <div class="sq-quiz-picker-availability">

          <strong>
            ${availableCount}
          </strong>

          <span>
            QUIZ<br />TERSEDIA
          </span>

        </div>

      </header>


      ${quizzes.length ? `
        <label class="sq-quiz-picker-search-label" for="sq-quiz-search">Cari berdasarkan nama quiz atau materi</label>
        <input id="sq-quiz-search" class="sq-quiz-picker-search" type="search" value="${escapeHTML(searchQuery)}" placeholder="Contoh: ekologi" autocomplete="off" data-quiz-search />
        <label class="sq-quiz-picker-search-label" for="sq-quiz-category">Filter berdasarkan materi</label>
        <select id="sq-quiz-category" class="sq-quiz-picker-category" data-quiz-category>
          <option value="all" ${categoryId === 'all' ? 'selected' : ''}>Semua materi</option>
          ${Array.from(new Map(quizzes.filter((quiz) => quiz.chapterId).map((quiz) => [String(quiz.chapterId), quiz.materialName])).entries()).map(([id, name]) => `<option value="${escapeHTML(id)}" ${categoryId === id ? 'selected' : ''}>${escapeHTML(name)}</option>`).join('')}
        </select>
        <div class="sq-quiz-picker-toolbar" role="group" aria-label="Filter materi quiz">

          <button
            type="button"
            class="sq-quiz-picker-filter ${filterMode === 'all' ? 'is-active' : ''}"
            data-quiz-filter="all"
            aria-pressed="${filterMode === 'all'}"
          >
            <span>Semua Materi</span>
            <small>${quizzes.length}</small>
          </button>

          <button
            type="button"
            class="sq-quiz-picker-filter ${filterMode === 'available' ? 'is-active' : ''}"
            data-quiz-filter="available"
            aria-pressed="${filterMode === 'available'}"
          >
            <span>Siap Dikerjakan</span>
            <small>${availableCount}</small>
          </button>

        </div>
      ` : ''}


      <div class="sq-quiz-material-grid">

        ${
          visibleQuizzes.length
            ? visibleQuizzes
                .map((quiz) => createQuizCard(quiz, quiz.id === selectedQuizId))
                .join('')
            : createEmptyState(filterMode, Boolean(searchQuery || categoryId !== 'all'))
        }

      </div>


      <footer class="sq-quiz-picker-footer">

        <span class="sq-quiz-picker-footer-symbol" aria-hidden="true">
          ✧
        </span>

        <p>
          Belajar bukan tentang seberapa cepat kamu menjawab,
          tetapi seberapa baik kamu memahami setiap konsep.
        </p>

      </footer>

    </section>
  `;
}


/* =========================================================
   MAIN QUIZ PICKER COMPONENT
========================================================= */

export function createQuizPicker({
  quizzes = [],
  onSelect = () => {}
} = {}) {

  let normalizedQuizzes = toArray(quizzes)
    .map(normalizeQuiz);

  let selectedQuizId = null;

  let filterMode = 'all';
  let searchQuery = '';
  let categoryId = 'all';

  let mountedContainer = null;


  /* -------------------------------------------------------
     GETTERS
  ------------------------------------------------------- */

  function getQuizzes() {
    return [...normalizedQuizzes];
  }


  function getAvailableQuizzes() {
    return normalizedQuizzes.filter(
      (quiz) =>
        quiz.isAvailable &&
        quiz.questionCount > 0
    );
  }


  function getSelectedQuiz() {
    return normalizedQuizzes.find(
      (quiz) => quiz.id === selectedQuizId
    ) || null;
  }


  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  function render() {
    if (!mountedContainer) return;

    mountedContainer.innerHTML = createPickerHTML(
      normalizedQuizzes,
      {
        selectedQuizId,
        filterMode,
        searchQuery,
        categoryId
      }
    );
  }


  /* -------------------------------------------------------
     SELECT QUIZ
  ------------------------------------------------------- */

  function selectQuiz(id) {
    const quiz = normalizedQuizzes.find(
      (item) => item.id === String(id)
    );

    if (!quiz) {
      return null;
    }

    const isPlayable =
      quiz.isAvailable &&
      quiz.questionCount > 0;

    if (!isPlayable) {
      return null;
    }

    selectedQuizId = quiz.id;

    // Callback mengirim data asli sebagai argumen pertama.
    // Argumen kedua berisi data yang telah dinormalisasi.
    onSelect(quiz.original, quiz);

    return quiz;
  }


  /* -------------------------------------------------------
     UPDATE QUIZ DATA
  ------------------------------------------------------- */

  function setQuizzes(nextQuizzes = []) {
    normalizedQuizzes = toArray(nextQuizzes)
      .map(normalizeQuiz);

    const selectedStillExists = normalizedQuizzes.some(
      (quiz) => quiz.id === selectedQuizId
    );

    if (!selectedStillExists) {
      selectedQuizId = null;
    }

    render();

    return getQuizzes();
  }


  /* -------------------------------------------------------
     EVENT HANDLER
  ------------------------------------------------------- */

  function handleClick(event) {
    if (!mountedContainer) return;

    const filterButton = event.target.closest(
      '[data-quiz-filter]'
    );

    if (
      filterButton &&
      mountedContainer.contains(filterButton)
    ) {
      const nextFilter = filterButton.getAttribute(
        'data-quiz-filter'
      );

      if (
        (nextFilter === 'all' || nextFilter === 'available') &&
        nextFilter !== filterMode
      ) {
        filterMode = nextFilter;
        render();
      }

      return;
    }

    const selectButton = event.target.closest(
      '[data-quiz-select]'
    );

    if (
      !selectButton ||
      !mountedContainer.contains(selectButton)
    ) {
      return;
    }

    if (selectButton.disabled) {
      return;
    }

    const quizId = selectButton.getAttribute(
      'data-quiz-select'
    );

    selectQuiz(quizId);
  }

  function handleSearchInput(event) {
    if (!mountedContainer || !event.target.matches('[data-quiz-search]')) return;
    const cursor = event.target.selectionStart;
    searchQuery = event.target.value;
    render();
    const nextInput = mountedContainer.querySelector('[data-quiz-search]');
    nextInput?.focus();
    if (typeof cursor === 'number') nextInput?.setSelectionRange(cursor, cursor);
  }

  function handleCategoryChange(event) {
    if (!mountedContainer || !event.target.matches('[data-quiz-category]')) return;
    categoryId = event.target.value;
    render();
    mountedContainer.querySelector('[data-quiz-category]')?.focus();
  }


  /* -------------------------------------------------------
     MOUNT
  ------------------------------------------------------- */

  function mount(container) {
    if (!container || typeof container.innerHTML !== 'string') {
      throw new Error(
        'Quiz picker membutuhkan elemen container yang valid.'
      );
    }

    if (mountedContainer) {
      mountedContainer.removeEventListener(
        'click',
        handleClick
      );
      mountedContainer.removeEventListener('input', handleSearchInput);
      mountedContainer.removeEventListener('change', handleCategoryChange);
    }

    mountedContainer = container;

    render();

    mountedContainer.addEventListener(
      'click',
      handleClick
    );
    mountedContainer.addEventListener('input', handleSearchInput);
    mountedContainer.addEventListener('change', handleCategoryChange);

    return {
      container: mountedContainer,
      quizzes: getQuizzes()
    };
  }


  /* -------------------------------------------------------
     DESTROY
  ------------------------------------------------------- */

  function destroy() {
    if (!mountedContainer) return;

    mountedContainer.removeEventListener(
      'click',
      handleClick
    );
    mountedContainer.removeEventListener('input', handleSearchInput);
    mountedContainer.removeEventListener('change', handleCategoryChange);

    mountedContainer.innerHTML = '';

    mountedContainer = null;
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    get html() {
      return createPickerHTML(normalizedQuizzes, {
        selectedQuizId,
        filterMode,
        searchQuery,
        categoryId
      });
    },

    mount,
    destroy,

    selectQuiz,
    setQuizzes,

    getQuizzes,
    getAvailableQuizzes,
    getSelectedQuiz
  };
}
