/* =========================================================
   SCIQUEST 7
   TANTANGAN KLASIFIKASI ORGANISME

1. Challenge Configuration
2. Category Definitions
3. HTML Escaping
4. Organism Classification
5. Question Builder
6. Question Renderer
7. Answer Feedback
8. Result Screen
9. Challenge Controller
10. Answer Selection
11. Navigation Between Questions
12. Restart Challenge
13. Mount and Cleanup

   Features:
- Multiple choice
- Immediate feedback
- Score calculation
- Progress indicator
- Final results
- Replay challenge
========================================================= */


/* =========================================================
1. CHALLENGE CONFIGURATION
========================================================= */

const MAX_QUESTIONS = 5;

const DEFAULT_CATEGORY = 'hewan';


/* =========================================================
02. CATEGORY DEFINITIONS
========================================================= */

const CLASSIFICATION_CATEGORIES = [

  {

    id: 'hewan',

    label: 'Hewan',

    description: 'Organisme dari kelompok Animalia.',

    icon: '✧',

  },


  {

    id: 'tumbuhan',

    label: 'Tumbuhan',

    description: 'Organisme dari kelompok Plantae.',

    icon: '✿',

  },


  {

    id: 'jamur',

    label: 'Jamur',

    description: 'Organisme dari kelompok Fungi.',

    icon: '❋',

  },


  {

    id: 'mikroorganisme',

    label: 'Mikroorganisme',

    description: 'Kelompok organisme mikroskopis.',

    icon: '◌',

  },

];


/* =========================================================
03. VISUAL SYMBOLS
========================================================= */

const ORGANISM_SYMBOLS = {

  plant: '✿',

  butterfly: '✧',

  mushroom: '❋',

  fish: '◈',

  bird: '✧',

  mammal: '◉',

  bacteria: '◌',

  fern: '❋',

};


const CATEGORY_COLORS = {

  hewan: '#A58C70',

  tumbuhan: '#829875',

  jamur: '#9A9075',

  mikroorganisme: '#69958D',

};


/* =========================================================
04. HTML ESCAPING
========================================================= */

function escapeHTML(value) {

  return String(value ?? '').replace(

    /[&<>"']/g,

    (character) => {

      const entities = {

        '&': '&amp;',

        '<': '&lt;',

        '>': '&gt;',

        '"': '&quot;',

        "'": '&#39;',

      };


      return entities[character];

    }

  );

}


/* =========================================================
05. TEXT NORMALIZATION
========================================================= */

function normalizeText(value) {

  return String(value ?? '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .trim()

    .toLowerCase();

}


/* =========================================================
06. ORGANISM CLASSIFICATION
========================================================= */

/*
  Pengenalan kelompok menggunakan informasi:

- category
- group
- kingdom
- classification
- organismGroup

  Contoh:

  kingdom: Animalia
  category: Hewan

  Akan dikenali sebagai kelompok hewan.

  Mikroorganisme merupakan kategori pembelajaran,
  bukan satu kingdom taksonomi tunggal.
*/


function getClassificationValues(organism) {

  const values = [

    organism.category,

    organism.group,

    organism.kingdom,

    organism.classification,

    organism.organismGroup,

  ];


  return values

    .filter(Boolean)

    .map((value) => {

      if (typeof value === 'object') {

        return Object.values(value)

          .filter((item) => typeof item === 'string')

          .map(normalizeText)

          .join(' ');

      }


      return normalizeText(value);

    });

}


function detectOrganismCategory(organism) {

  if (!organism || typeof organism !== 'object') {

    return null;

  }


  const values = getClassificationValues(organism);


  const text = values.join(' ');


  /* --------------------------------------------
     FUNGI
  -------------------------------------------- */

  if (

    /\b(fungi|fungus|jamur|mycota)\b/.test(text)

  ) {

    return 'jamur';

  }


  /* --------------------------------------------
     MICROORGANISMS
  -------------------------------------------- */

  if (

    /\b(mikroorganisme|mikroba|microorganism|microorganisms|bakteri|bacteria|bacterium|monera|archaea|protista|protist|protozoa)\b/.test(text)

  ) {

    return 'mikroorganisme';

  }


  /* --------------------------------------------
     PLANTS
  -------------------------------------------- */

  if (

    /\b(tumbuhan|flora|plantae|plant)\b/.test(text)

  ) {

    return 'tumbuhan';

  }


  /* --------------------------------------------
     ANIMALS
  -------------------------------------------- */

  if (

    /\b(hewan|fauna|animalia|animal)\b/.test(text)

  ) {

    return 'hewan';

  }


  return null;

}


/* =========================================================
07. QUESTION BUILDER
========================================================= */

/**
 * Mengubah data organisme menjadi pertanyaan.
 *
 * @param {Array} organisms
 * @returns {Array}
 */

function buildQuestions(organisms) {

  if (!Array.isArray(organisms)) {

    return [];

  }


  const questions = [];


  organisms.forEach((organism) => {

    if (

      !organism ||

      typeof organism !== 'object' ||

      !organism.id ||

      !organism.name

    ) {

      return;

    }


    const category = detectOrganismCategory(organism);


    /* Skip organisms without a recognizable category */

    if (!category) {

      return;

    }


    const categoryInfo = CLASSIFICATION_CATEGORIES.find(

      (item) => item.id === category

    );


    questions.push({

      organismId: String(organism.id),

      organismName: String(organism.name),

      scientificName: String(

        organism.scientificName ?? ''

      ),

      description: String(

        organism.description ??

        'Amati karakteristik organisme berikut dan tentukan kelompoknya.'

      ),

      visual: ORGANISM_SYMBOLS[organism.visual] ?? '◈',

      category,

      categoryLabel: categoryInfo.label,

      kingdom: String(organism.kingdom ?? ''),

      explanation: String(

        organism.classificationReason ??

        organism.explanation ??

        ''

      ),

    });

  });


  return questions.slice(0, MAX_QUESTIONS);

}


/* =========================================================
08. CATEGORY OPTIONS RENDERER
========================================================= */

function renderCategoryOptions({

  question,

  selectedAnswer,

  answered,

}) {

  return CLASSIFICATION_CATEGORIES.map((category) => {


    const isSelected = selectedAnswer === category.id;


    const isCorrect =

      answered &&

      category.id === question.category;


    const isWrong =

      answered &&

      isSelected &&

      !isCorrect;


    const stateClass = isCorrect

      ? 'is-correct'

      : isWrong

        ? 'is-wrong'

        : '';


    const disabled = answered ? 'disabled' : '';


    return `

      <button

        type="button"

        class="

          sq-classification-answer

          sq-3d-card

          sq-surface-3d

          sq-interactive

          sq-interactive-ripple

          ${stateClass}

          ${isSelected ? 'is-selected' : ''}

        "

        data-sq-challenge-option="${category.id}"

        aria-pressed="${isSelected}"

        ${disabled}

      >


        <span class="sq-classification-answer-icon sq-3d-depth-1 sq-float-gentle">

          ${category.icon}

        </span>


        <span class="sq-classification-answer-content sq-3d-depth-1">

          <strong>

            ${escapeHTML(category.label)}

          </strong>


          <span>

            ${escapeHTML(category.description)}

          </span>

        </span>


        <span class="sq-classification-answer-status sq-3d-depth-2">

          ${isCorrect ? '✓' : isWrong ? '×' : '○'}

        </span>


      </button>

    `;

  }).join('');

}


/* =========================================================
09. QUESTION FEEDBACK
========================================================= */

function renderAnswerFeedback({

  question,

  selectedAnswer,

}) {

  const isCorrect = selectedAnswer === question.category;


  const title = isCorrect

    ? 'Jawaban kamu benar!'

    : 'Belum tepat, yuk pelajari lagi.';


  const categoryInfo = CLASSIFICATION_CATEGORIES.find(

    (item) => item.id === question.category

  );


  const kingdomInformation = question.kingdom

    ? `<p>Kingdom organisme ini adalah <strong>${escapeHTML(question.kingdom)}</strong>.</p>`

    : '';


  const explanation = question.explanation

    ? escapeHTML(question.explanation)

    : `Organisme ${escapeHTML(question.organismName)} termasuk kelompok ${escapeHTML(categoryInfo.label)} berdasarkan klasifikasi yang digunakan dalam materi ini.`;


  return `

    <div

      class="

        sq-classification-feedback

        museum-placard placard--quote

        sq-surface-3d

        sq-stage-transition

        ${isCorrect ? 'is-correct' : 'is-wrong'}

      "

      role="status"

      aria-live="polite"

    >


      <div class="sq-classification-feedback-icon sq-star-sparkle">

        ${isCorrect ? '✓' : '✦'}

      </div>


      <div class="sq-classification-feedback-content">


        <h4>

          ${title}

        </h4>


        <p>

          Kelompok yang tepat adalah

          <strong>${escapeHTML(categoryInfo.label)}</strong>.

        </p>


        ${kingdomInformation}


        <p>

          ${explanation}

        </p>


      </div>


    </div>

  `;

}


/* =========================================================
10. QUESTION RENDERER
========================================================= */

function renderQuestion({

  questions,

  currentIndex,

  score,

  answered,

  selectedAnswer,

}) {

  const question = questions[currentIndex];


  if (!question) {

    return renderEmptyChallenge();

  }


  const questionNumber = currentIndex + 1;


  const progress = (

    questionNumber / questions.length

  ) * 100;


  const feedbackHTML = answered

    ? renderAnswerFeedback({

        question,

        selectedAnswer,

      })

    : '';


  return `

    <div

      class="sq-classification-challenge museum-placard placard--panel sq-3d-scene sq-stage-transition"

      data-sq-challenge-state="question"

    >


      <!-- Challenge Header -->

      <div class="sq-classification-challenge-header">


        <div>

          <span class="sq-classification-challenge-index">

            TANTANGAN KLASIFIKASI

          </span>


          <h3>

            Kenali Organismenya!

          </h3>


        </div>


        <div class="sq-classification-challenge-score sq-surface-3d sq-glow-beacon">

          <span>SKOR</span>

          <strong data-sq-challenge-score>

            ${score}

          </strong>

        </div>


      </div>


      <!-- Question Progress -->

      <div class="sq-classification-progress">


        <div class="sq-classification-progress-meta">

          <span>

            Pertanyaan ${questionNumber} dari ${questions.length}

          </span>


          <span>

            ${Math.round(progress)}%

          </span>


        </div>


        <div class="sq-classification-progress-track">

          <div

            class="sq-classification-progress-fill sq-anim-breathe"

            style="width: ${progress}%"

          ></div>

        </div>


      </div>


      <!-- Specimen Question -->

      <div class="sq-classification-question-card museum-placard placard--label sq-3d-card sq-surface-3d">


        <span class="sq-classification-question-eyebrow">

          SPESIMEN YANG DIAMATI

        </span>


        <div class="sq-classification-question-specimen">


          <div class="sq-classification-question-symbol sq-3d-depth-2 sq-float-gentle">

            ${question.visual}

          </div>


          <div class="sq-3d-depth-1">

            <h4>

              ${escapeHTML(question.organismName)}

            </h4>


            ${question.scientificName ? `

              <p>

                <em>${escapeHTML(question.scientificName)}</em>

              </p>

            ` : ''}


          </div>


        </div>


        <p class="sq-classification-question-description">

          ${escapeHTML(question.description)}

        </p>


        <div class="sq-classification-question-prompt">

          Organisme tersebut termasuk kelompok apa?

        </div>


      </div>


      <!-- Answer Options -->

      <div class="sq-classification-question-options">


        <span class="sq-classification-options-label">

          PILIH JAWABANMU

        </span>


        <div class="sq-classification-options-grid sq-3d-scene sq-stagger">

          ${renderCategoryOptions({

            question,

            selectedAnswer,

            answered,

          })}

        </div>


      </div>


      <!-- Feedback -->

      ${feedbackHTML}


      <!-- Continue Button -->

      <div class="sq-classification-question-actions">


        ${answered ? `

          <button

            type="button"

            class="sq-classification-next-button sq-interactive sq-interactive-ripple"

            data-sq-challenge-next

          >

            ${currentIndex === questions.length - 1

              ? 'Lihat Hasil'

              : 'Pertanyaan Berikutnya'

            }

            <span class="sq-float-gentle" aria-hidden="true">→</span>

          </button>

        ` : `

          <p class="sq-classification-answer-hint">

            Pilih salah satu kelompok untuk menjawab.

          </p>

        `}


      </div>


    </div>

  `;

}


/* =========================================================
11. EMPTY CHALLENGE
========================================================= */

function renderEmptyChallenge() {

  return `

    <div class="sq-classification-empty-challenge museum-placard placard--note sq-surface-3d">


      <span class="sq-star-sparkle" aria-hidden="true">✧</span>


      <h3>Belum ada pertanyaan tersedia.</h3>


      <p>

        Data organisme belum mencukupi atau kelompok

        beberapa organisme belum dapat dikenali.

      </p>


      <p>

        Pastikan data organisme sudah memiliki kategori

        atau informasi kingdom yang sesuai.

      </p>


    </div>

  `;

}


/* =========================================================
12. RESULT SCREEN
========================================================= */

function renderChallengeResult({

  score,

  total,

}) {

  const percentage = total > 0

    ? Math.round((score / total) * 100)

    : 0;


  let resultTitle;

  let resultDescription;

  let resultSymbol;


  if (percentage === 100) {

    resultTitle = 'Luar biasa!';

    resultDescription =
      'Kamu berhasil menjawab seluruh pertanyaan dengan benar.';

    resultSymbol = '✧';

  } else if (percentage >= 60) {

    resultTitle = 'Bagus sekali!';

    resultDescription =
      'Kamu sudah memahami sebagian besar kelompok organisme.';

    resultSymbol = '✿';

  } else {

    resultTitle = 'Tetap semangat!';

    resultDescription =
      'Terus pelajari karakteristik organisme dan coba tantangannya kembali.';

    resultSymbol = '◈';

  }


  return `

    <div

      class="sq-classification-result museum-placard placard--panel sq-3d-scene sq-surface-3d sq-stage-transition"

      data-sq-challenge-state="result"

    >


      <div class="sq-classification-result-symbol sq-float-gentle">

        ${resultSymbol}

      </div>


      <span class="sq-classification-result-eyebrow">

        HASIL TANTANGAN

      </span>


      <h3>

        ${resultTitle}

      </h3>


      <p class="sq-classification-result-description">

        ${resultDescription}

      </p>


      <div class="sq-classification-result-score sq-surface-3d sq-glow-beacon">


        <span>SKOR AKHIR</span>


        <strong>

          ${score} / ${total}

        </strong>


        <span class="sq-classification-result-percentage">

          ${percentage}%

        </span>


      </div>


      <div class="sq-classification-result-summary sq-stagger">


        <div class="sq-surface-3d sq-interactive">

          <span>Jawaban benar</span>

          <strong>${score}</strong>

        </div>


        <div class="sq-surface-3d sq-interactive">

          <span>Jawaban salah</span>

          <strong>${total - score}</strong>

        </div>


        <div class="sq-surface-3d sq-interactive">

          <span>Total pertanyaan</span>

          <strong>${total}</strong>

        </div>


      </div>


      <button

        type="button"

        class="sq-classification-restart-button sq-interactive sq-interactive-ripple"

        data-sq-challenge-restart

      >

        <span class="sq-float-gentle" aria-hidden="true">↻</span>

        Ulangi Tantangan

      </button>


    </div>

  `;

}


/* =========================================================
13. CHALLENGE INITIALIZATION
========================================================= */

function renderChallengeInitialState({

  questions,

}) {

  if (questions.length === 0) {

    return renderEmptyChallenge();

  }


  return renderQuestion({

    questions,

    currentIndex: 0,

    score: 0,

    answered: false,

    selectedAnswer: null,

  });

}


/* =========================================================
14. CHALLENGE CONTROLLER
========================================================= */

/**
 * Membuat mini-game klasifikasi organisme.
 *
 * @param {Object} options
 * @param {Array} options.organisms
 * @param {Function} options.onSelect
 *
 * @returns {Object}
 */

export function createClassificationChallenge({

  organisms = [],

  onSelect = () => {},

} = {}) {


  /* ================================================
     VALIDATION
  ================================================ */

  if (!Array.isArray(organisms)) {

    throw new TypeError(

      'SciQuest 7: Organisms harus berupa array.'

    );

  }


  if (typeof onSelect !== 'function') {

    throw new TypeError(

      'SciQuest 7: onSelect harus berupa function.'

    );

  }


  /* ================================================
     QUESTION DATA
  ================================================ */

  const questions = buildQuestions(organisms);


  /* ================================================
     INTERNAL STATE
  ================================================ */

  let currentIndex = 0;

  let score = 0;

  let answered = false;

  let selectedAnswer = null;

  let finished = false;

  let mountedContainer = null;


  /* ================================================
     RESET STATE
  ================================================ */

  function resetState() {

    currentIndex = 0;

    score = 0;

    answered = false;

    selectedAnswer = null;

    finished = false;

  }


  /* ================================================
     UPDATE SCREEN
  ================================================ */

  function updateScreen() {

    if (!mountedContainer) {

      return;

    }


    if (finished) {

      mountedContainer.innerHTML =

        renderChallengeResult({

          score,

          total: questions.length,

        });

      return;

    }


    mountedContainer.innerHTML =

      renderQuestion({

        questions,

        currentIndex,

        score,

        answered,

        selectedAnswer,

      });

  }


  /* ================================================
     ANSWER SELECTION
  ================================================ */

  function selectAnswer(categoryId) {

    if (finished || answered) {

      return false;

    }


    const validOption = CLASSIFICATION_CATEGORIES.some(

      (category) => category.id === categoryId

    );


    if (!validOption) {

      return false;

    }


    const currentQuestion = questions[currentIndex];


    if (!currentQuestion) {

      return false;

    }


    selectedAnswer = categoryId;

    answered = true;


    const isCorrect =

      selectedAnswer === currentQuestion.category;


    if (isCorrect) {

      score += 1;

    }


    /*
      Open the selected organism in the detail panel.
    */

    onSelect(currentQuestion.organismId);


    updateScreen();


    return {

      correct: isCorrect,

      correctAnswer: currentQuestion.category,

      selectedAnswer,

      score,

    };

  }


  /* ================================================
     NEXT QUESTION
  ================================================ */

  function nextQuestion() {

    if (!answered || finished) {

      return false;

    }


    if (currentIndex >= questions.length - 1) {

      finished = true;

      updateScreen();

      return true;

    }


    currentIndex += 1;

    answered = false;

    selectedAnswer = null;


    updateScreen();


    return true;

  }


  /* ================================================
     RESTART CHALLENGE
  ================================================ */

  function restartChallenge() {

    resetState();


    updateScreen();


    return true;

  }


  /* ================================================
     GET CHALLENGE PROGRESS
  ================================================ */

  function getProgress() {

    return {

      currentQuestion: currentIndex + 1,

      totalQuestions: questions.length,

      score,

      answered,

      finished,

      percentage: questions.length > 0

        ? Math.round(

            (score / questions.length) * 100

          )

        : 0,

    };

  }


  /* ================================================
     GET QUESTIONS
  ================================================ */

  function getQuestions() {

    return questions.map((question) => ({

      ...question,

    }));

  }


  /* ================================================
     GET SCORE
  ================================================ */

  function getScore() {

    return score;

  }


  /* =================================================
15. INITIAL HTML
  ================================================= */

  const html = renderChallengeInitialState({

    questions,

  });


  /* =================================================
16. MOUNT AND EVENT HANDLING
  ================================================= */

  function mount({ container } = {}) {

    if (!container) {

      return;

    }


    mountedContainer = container;


    updateScreen();


    /* --------------------------------------------
       HANDLE ANSWER AND NAVIGATION
    -------------------------------------------- */

    function handleChallengeClick(event) {


      /* Answer option */

      const answerButton = event.target.closest?.(

        '[data-sq-challenge-option]'

      );


      if (

        answerButton &&

        mountedContainer.contains(answerButton)

      ) {

        selectAnswer(

          answerButton.dataset.sqChallengeOption

        );

        return;

      }


      /* Next question */

      const nextButton = event.target.closest?.(

        '[data-sq-challenge-next]'

      );


      if (

        nextButton &&

        mountedContainer.contains(nextButton)

      ) {

        nextQuestion();

        return;

      }


      /* Restart */

      const restartButton = event.target.closest?.(

        '[data-sq-challenge-restart]'

      );


      if (

        restartButton &&

        mountedContainer.contains(restartButton)

      ) {

        restartChallenge();

      }

    }


    mountedContainer.addEventListener(

      'click',

      handleChallengeClick

    );


    /* --------------------------------------------
       CLEANUP
    -------------------------------------------- */

    return () => {

      mountedContainer?.removeEventListener(

        'click',

        handleChallengeClick

      );


      mountedContainer = null;

    };

  }


  /* =================================================
17. PUBLIC API
  ================================================= */

  return {

    html,

    mount,

    selectAnswer,

    nextQuestion,

    restartChallenge,

    getProgress,

    getQuestions,

    getScore,

  };

}


/* =========================================================
   END OF TANTANGAN KLASIFIKASI
========================================================= */