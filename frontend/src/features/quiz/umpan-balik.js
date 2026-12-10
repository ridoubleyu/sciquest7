/* =========================================================
   SCIQUEST 7
   QUIZ FEEDBACK
   File: src/features/quiz/umpan-balik.js

   Features:
1. Correct and incorrect answer feedback
2. Selected answer display
3. Correct answer display
4. Explanation and learning point
5. Points earned
6. Accessible feedback markup

   API:
   createQuizFeedback()
   feedback.render(result)
========================================================= */


/* =========================================================
1. UTILITIES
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


function extractOptionEntries(options) {
  return toArray(options)
    .map((option) => {
      if (
        typeof option === 'string' ||
        typeof option === 'number'
      ) {
        const text = String(option);
        return { value: text, label: text };
      }

      const label = String(
        option?.label ||
        option?.text ||
        option?.value ||
        ''
      );

      const value = String(
        option?.value ??
        option?.id ??
        label
      );

      return label ? { value, label } : null;
    })
    .filter(Boolean);
}


function formatPoints(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return '0';
  }

  return new Intl.NumberFormat('id-ID').format(number);
}


/* =========================================================
2. FEEDBACK STATUS
========================================================= */

function getFeedbackStatus(result) {
  if (result?.isCorrect === true) {
    return {
      type: 'correct',
      stamp: 'CONCEPT VERIFIED',
      title: 'Jawaban Kamu Benar!',
      subtitle:
        'Bagus! Kamu berhasil memahami konsep pada pertanyaan ini.',
      icon: '✓',
      className: 'sq-quiz-feedback--correct'
    };
  }

  return {
    type: 'incorrect',
    stamp: 'CONCEPT REVIEW',
    title: 'Belum Tepat, Yuk Pelajari Lagi!',
    subtitle:
      'Tidak apa-apa. Setiap jawaban adalah kesempatan untuk belajar.',
    icon: '×',
    className: 'sq-quiz-feedback--incorrect'
  };
}


/* =========================================================
3. ANSWER DISPLAY
========================================================= */

function createAnswerChips(options, emptyMessage, optionsConfig = {}) {
  const {
    mode = 'neutral',
    correctValues = []
  } = optionsConfig;

  const entries = extractOptionEntries(options);

  if (!entries.length) {
    return `
      <span class="sq-quiz-feedback-empty-answer">
        ${escapeHTML(emptyMessage)}
      </span>
    `;
  }

  return `
    <div class="sq-quiz-feedback-answer-list">
      ${entries.map((entry) => {
        let stateClass = '';

        if (mode === 'selected') {
          stateClass = correctValues.includes(entry.value)
            ? 'is-match'
            : 'is-mismatch';
        } else if (mode === 'correct') {
          stateClass = 'is-solution';
        }

        return `
          <span class="sq-quiz-feedback-answer-chip ${stateClass}">
            <span class="sq-quiz-feedback-chip-mark" aria-hidden="true">
              ${
                stateClass === 'is-match' || stateClass === 'is-solution'
                  ? '✦'
                  : stateClass === 'is-mismatch'
                    ? '·'
                    : '◈'
              }
            </span>
            <span>${escapeHTML(entry.label)}</span>
          </span>
        `;
      }).join('')}
    </div>
  `;
}


/* =========================================================
4. SELECTED ANSWER SECTION
========================================================= */

function createSelectedAnswerSection(result) {
  const selectedOptions = toArray(result?.selectedOptions);
  const correctValues = toArray(result?.correctValues).map(String);

  return `
    <section class="sq-quiz-feedback-answer-section">

      <div class="sq-quiz-feedback-section-heading">

        <span class="sq-quiz-feedback-section-number">
          01
        </span>

        <span>
          Jawaban Kamu
        </span>

      </div>

      ${createAnswerChips(
        selectedOptions,
        'Tidak ada jawaban yang tercatat.',
        {
          mode: 'selected',
          correctValues
        }
      )}

    </section>
  `;
}


/* =========================================================
5. CORRECT ANSWER SECTION
========================================================= */

function createCorrectAnswerSection(result) {
  const correctOptions = toArray(result?.correctOptions);

  return `
    <section class="sq-quiz-feedback-answer-section sq-quiz-feedback-answer-section--correct">

      <div class="sq-quiz-feedback-section-heading">

        <span class="sq-quiz-feedback-section-number">
          02
        </span>

        <span>
          Jawaban yang Tepat
        </span>

      </div>

      ${createAnswerChips(
        correctOptions,
        'Kunci jawaban belum tersedia.',
        {
          mode: 'correct'
        }
      )}

    </section>
  `;
}


/* =========================================================
6. EXPLANATION SECTION
========================================================= */

function createExplanationSection(result) {
  const explanation =
    result?.explanation ||
    'Belum ada pembahasan untuk pertanyaan ini.';

  const typeLabel =
    result?.type === 'multi_select'
      ? 'PILIHAN GANDA KOMPLEKS'
      : 'PILIHAN GANDA';

  return `
    <section class="sq-quiz-feedback-explanation">

      <div class="sq-quiz-feedback-explanation-heading">

        <span class="sq-quiz-feedback-explanation-icon" aria-hidden="true">
          ✧
        </span>

        <div class="sq-quiz-feedback-explanation-title-group">
          <span class="sq-quiz-feedback-explanation-eyebrow">
            LET'S UNDERSTAND · ${typeLabel}
          </span>

          <h4>Pembahasan</h4>
        </div>

      </div>

      <p>
        ${escapeHTML(explanation)}
      </p>

    </section>
  `;
}


/* =========================================================
7. OPTION-SPECIFIC FEEDBACK
   Ditampilkan apabila bank soal menyediakan feedback
   khusus untuk masing-masing pilihan.
========================================================= */

function createOptionFeedbackSection(result) {
  const feedbackItems = toArray(result?.optionFeedback)
    .filter((item) => item?.feedback);

  if (!feedbackItems.length) {
    return '';
  }

  return `
    <section class="sq-quiz-feedback-option-explanations">

      <span class="sq-quiz-feedback-section-label">
        DETAIL PILIHAN
      </span>

      <div class="sq-quiz-feedback-option-list">

        ${feedbackItems.map((item) => `
          <article class="sq-quiz-feedback-option-item">

            <strong>
              ${escapeHTML(item.label)}
            </strong>

            <p>
              ${escapeHTML(item.feedback)}
            </p>

          </article>
        `).join('')}

      </div>

    </section>
  `;
}


/* =========================================================
8. HINT SECTION
========================================================= */

function createHintSection(result) {
  if (!result?.hint) {
    return '';
  }

  return `
    <details class="sq-quiz-feedback-hint">

      <summary>
        <span class="sq-quiz-feedback-hint-icon" aria-hidden="true">
          ✦
        </span>

        Lihat petunjuk belajar
      </summary>

      <p>
        ${escapeHTML(result.hint)}
      </p>

    </details>
  `;
}


/* =========================================================
9. POINTS DISPLAY
========================================================= */

function createPointsDisplay(result) {
  const pointsAwarded = Number(
    result?.pointsAwarded || 0
  );

  const maxPoints = Number(
    result?.maxPoints || 0
  );

  const earned = Number.isFinite(pointsAwarded)
    ? pointsAwarded
    : 0;

  const maximum = Number.isFinite(maxPoints)
    ? maxPoints
    : 0;

  const hasCurrentScore =
    typeof result?.currentScore === 'number' &&
    Number.isFinite(result.currentScore);

  return `
    <div class="sq-quiz-feedback-points">

      <div class="sq-quiz-feedback-points-icon" aria-hidden="true">
        ${earned > 0 ? '✧' : '◇'}
      </div>

      <div class="sq-quiz-feedback-points-description">

        <span>
          POIN PERTANYAAN
        </span>

        <strong>
          ${earned > 0 ? `+${formatPoints(earned)}` : formatPoints(earned)}
          <small>
            / ${formatPoints(maximum)} poin
          </small>
        </strong>

      </div>

      <div class="sq-quiz-feedback-points-meta">
        <span class="sq-quiz-feedback-points-status">
          ${earned > 0 ? 'Diperoleh' : 'Belum diperoleh'}
        </span>

        ${hasCurrentScore ? `
          <span class="sq-quiz-feedback-running-score">
            Skor: <strong>${formatPoints(result.currentScore)}</strong>
          </span>
        ` : ''}
      </div>

    </div>
  `;
}


/* =========================================================
10. QUESTION NUMBER
========================================================= */

function createQuestionReference(result) {
  const questionNumber = Number(
    result?.questionNumber || 1
  );

  const totalQuestions = Number(
    result?.currentProgress?.total || 0
  );

  const suffix = totalQuestions > 0
    ? ` / ${String(totalQuestions).padStart(2, '0')}`
    : '';

  return `
    <span class="sq-quiz-feedback-reference">
      PEMBAHASAN PERTANYAAN
      ${String(questionNumber).padStart(2, '0')}${suffix}
    </span>
  `;
}


/* =========================================================
11. COMPLETE FEEDBACK HTML
========================================================= */

function createFeedbackHTML(result) {
  if (!result || typeof result !== 'object') {
    return `
      <div class="sq-quiz-feedback-empty">
        Feedback belum tersedia.
      </div>
    `;
  }

  const status = getFeedbackStatus(result);

  return `
    <section
      class="
        sq-quiz-feedback
        ${status.className}
      "
      aria-live="polite"
      aria-atomic="true"
    >

      <!-- STATUS -->

      <header class="sq-quiz-feedback-header">

        <div class="sq-quiz-feedback-status-icon" aria-hidden="true">
          ${status.icon}
        </div>

        <div class="sq-quiz-feedback-status-content">

          <div class="sq-quiz-feedback-topline">
            ${createQuestionReference(result)}
            <span class="sq-quiz-feedback-stamp">${status.stamp}</span>
          </div>

          <h3>
            ${status.title}
          </h3>

          <p>
            ${status.subtitle}
          </p>

        </div>

      </header>


      <!-- POINTS -->

      ${createPointsDisplay(result)}


      <!-- SELECTED ANSWER -->

      <div class="sq-quiz-feedback-answer-comparison">

        ${createSelectedAnswerSection(result)}

        ${createCorrectAnswerSection(result)}

      </div>


      <!-- EXPLANATION -->

      ${createExplanationSection(result)}


      <!-- OPTION FEEDBACK -->

      ${createOptionFeedbackSection(result)}


      <!-- HINT -->

      ${createHintSection(result)}


      <!-- CLOSING MESSAGE -->

      <footer class="sq-quiz-feedback-footer">

        <span aria-hidden="true">
          ✧
        </span>

        <p>
          ${result.isCorrect
            ? 'Pertahankan semangat belajarmu. Lanjutkan ke pertanyaan berikutnya!'
            : 'Pelajari pembahasannya, pahami konsepnya, dan terus mencoba!'
          }
        </p>

      </footer>

    </section>
  `;
}


/* =========================================================
12. MAIN FEEDBACK COMPONENT
========================================================= */

export function createQuizFeedback() {

  let lastResult = null;


  /* -------------------------------------------------------
     RENDER FEEDBACK
  ------------------------------------------------------- */

  function render(result) {
    lastResult = result || null;

    return createFeedbackHTML(lastResult);
  }


  /* -------------------------------------------------------
     GET LAST RESULT
  ------------------------------------------------------- */

  function getLastResult() {
    return lastResult
      ? { ...lastResult }
      : null;
  }


  /* -------------------------------------------------------
     CLEAR FEEDBACK
  ------------------------------------------------------- */

  function clear() {
    lastResult = null;

    return '';
  }


  /* -------------------------------------------------------
     GET STATUS
  ------------------------------------------------------- */

  function getStatus() {
    if (!lastResult) {
      return 'empty';
    }

    return lastResult.isCorrect
      ? 'correct'
      : 'incorrect';
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    render,
    clear,
    getLastResult,
    getStatus
  };
}


/* =========================================================
13. STANDALONE RENDER HELPER
========================================================= */

export function renderQuizFeedback(result) {
  return createFeedbackHTML(result);
}