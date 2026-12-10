/* =========================================================
   SCIQUEST 7
   QUIZ RESULTS
   File: src/features/quiz/hasil-kuis.js

   Features:
1. Final score visualization
2. Achievement evaluation
3. Correct/wrong answer statistics
4. Quiz duration
5. Individual question review
6. Explanation and answer comparison
7. Retry and choose another quiz

   API:
   createQuizResults()
   results.render(summary)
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


function toNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
}


function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, toNumber(value)));
}


function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(
    toNumber(value)
  );
}


function formatDuration(durationMs) {
  const totalSeconds = Math.max(
    0,
    Math.floor(toNumber(durationMs) / 1000)
  );

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds} detik`;
  }

  return `${minutes} menit ${String(seconds).padStart(2, '0')} detik`;
}


function getQuestionText(review) {
  return (
    review?.question?.question ||
    review?.question?.prompt ||
    review?.questionText ||
    'Pertanyaan tidak tersedia.'
  );
}


function getSelectedLabels(review) {
  return toArray(
    review?.selectedOptions
  ).map((option) => {
    if (typeof option === 'string') {
      return option;
    }

    return (
      option?.label ||
      option?.text ||
      option?.value ||
      ''
    );
  }).filter(Boolean);
}


function getCorrectLabels(review) {
  return toArray(
    review?.correctOptions
  ).map((option) => {
    if (typeof option === 'string') {
      return option;
    }

    return (
      option?.label ||
      option?.text ||
      option?.value ||
      ''
    );
  }).filter(Boolean);
}


/* =========================================================
2. RESULT GRADE
========================================================= */

function getAchievement(percentage, gradeLevel) {
  const level = String(gradeLevel || '').toLowerCase();

  if (
    level === 'excellent' ||
    percentage >= 90
  ) {
    return {
      level: 'excellent',
      title: 'Luar Biasa!',
      subtitle:
        'Pemahamanmu terhadap materi sangat baik. Pertahankan rasa ingin tahumu!',
      icon: '✧',
      message: 'Sangat Baik'
    };
  }

  if (
    level === 'good' ||
    percentage >= 80
  ) {
    return {
      level: 'good',
      title: 'Kerja Bagus!',
      subtitle:
        'Kamu sudah memahami sebagian besar konsep. Terus tingkatkan kemampuanmu!',
      icon: '✳',
      message: 'Baik'
    };
  }

  if (
    level === 'fair' ||
    percentage >= 70
  ) {
    return {
      level: 'fair',
      title: 'Terus Berkembang!',
      subtitle:
        'Dasar pemahamanmu sudah terbentuk. Beberapa konsep masih bisa dipelajari lebih dalam.',
      icon: '◇',
      message: 'Cukup'
    };
  }

  return {
    level: 'practice',
    title: 'Tetap Semangat!',
    subtitle:
      'Jadikan hasil ini sebagai kesempatan untuk belajar kembali dan memahami konsep dengan lebih baik.',
    icon: '✦',
    message: 'Perlu Belajar Lagi'
  };
}


/* =========================================================
3. SCORE SUMMARY
========================================================= */

function normalizeResult(summary) {
  const totalQuestions = Math.max(
    0,
    toNumber(summary?.totalQuestions)
  );

  const answeredQuestions = Math.max(
    0,
    toNumber(summary?.answeredQuestions)
  );

  const correctAnswers = Math.max(
    0,
    toNumber(summary?.correctAnswers)
  );

  const wrongAnswers = Math.max(
    0,
    toNumber(summary?.wrongAnswers)
  );

  const unansweredQuestions = Math.max(
    0,
    toNumber(
      summary?.unansweredQuestions,
      totalQuestions - answeredQuestions
    )
  );

  const maxScore = Math.max(
    0,
    toNumber(summary?.maxScore)
  );

  const score = Math.max(
    0,
    toNumber(summary?.score)
  );

  const percentage = clamp(
    summary?.percentage ??
    (
      totalQuestions > 0
        ? (correctAnswers / totalQuestions) * 100
        : 0
    )
  );

  return {
    ...summary,

    totalQuestions,
    answeredQuestions,
    correctAnswers,
    wrongAnswers,
    unansweredQuestions,

    score,
    maxScore,

    percentage: Math.round(percentage),

    durationMs: Math.max(
      0,
      toNumber(summary?.durationMs)
    ),

    answers: toArray(summary?.answers)
  };
}


/* =========================================================
4. SCORE CIRCLE
========================================================= */

function createScoreCircle(summary, achievement) {
  const percentage = summary.percentage;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (percentage / 100) * circumference;

  const gradeText = summary.grade || achievement.message;

  return `
    <div
      class="
        sq-quiz-result-score-circle
        sq-quiz-result-score-circle--${achievement.level}
      "
      style="--sq-quiz-score: ${percentage}%"
      role="img"
      aria-label="Nilai akhir ${percentage} persen, kategori ${escapeHTML(gradeText)}"
    >

      <svg
        class="sq-quiz-result-score-ring"
        viewBox="0 0 128 128"
        aria-hidden="true"
      >
        <circle
          class="sq-quiz-result-score-track"
          cx="64"
          cy="64"
          r="${radius}"
        />
        <circle
          class="sq-quiz-result-score-meter"
          cx="64"
          cy="64"
          r="${radius}"
          stroke-dasharray="${circumference.toFixed(2)}"
          stroke-dashoffset="${dashOffset.toFixed(2)}"
        />
      </svg>

      <div class="sq-quiz-result-score-inner">

        <span class="sq-quiz-result-score-caption">
          SKOR AKHIR
        </span>

        <strong>
          ${percentage}<small>%</small>
        </strong>

        <span class="sq-quiz-result-score-label">
          ${escapeHTML(gradeText)}
        </span>

      </div>

    </div>
  `;
}


/* =========================================================
5. ACHIEVEMENT HERO
========================================================= */

function createAchievementHeader(summary, achievement) {
  const gradeLabel = summary.grade || achievement.message;
  const plateCode = summary.plateCode ? `${summary.plateCode} · ` : '';

  return `
    <header
      class="
        sq-quiz-result-achievement
        sq-quiz-result-achievement--${achievement.level}
      "
    >

      <div class="sq-quiz-result-decoration" aria-hidden="true">
        <span>✧</span>
        <span>✳</span>
        <span>◇</span>
        <span>✦</span>
        <span>✧</span>
      </div>


      <span class="sq-quiz-result-eyebrow">
        ${escapeHTML(plateCode)}QUIZ COMPLETED
      </span>


      <div class="sq-quiz-result-achievement-icon" aria-hidden="true">
        ${achievement.icon}
      </div>


      <h2>
        ${escapeHTML(achievement.title)}
      </h2>


      <p class="sq-quiz-result-subtitle">
        ${escapeHTML(achievement.subtitle)}
      </p>


      <div class="sq-quiz-result-material">
        ${escapeHTML(
          summary.materialName ||
          summary.quizTitle ||
          'Materi IPA'
        )}
      </div>


      ${createScoreCircle(summary, achievement)}


      <p class="sq-quiz-result-grade">
        <span class="sq-quiz-result-grade-badge">
          ${escapeHTML(gradeLabel)}
        </span>
      </p>

    </header>
  `;
}


/* =========================================================
6. RESULT STATISTIC CARDS
========================================================= */

function createStatisticCard({
  icon,
  label,
  value,
  description,
  theme
}) {
  return `
    <article class="sq-quiz-result-stat-card sq-quiz-result-stat-card--${theme}">

      <div class="sq-quiz-result-stat-top">

        <span class="sq-quiz-result-stat-icon" aria-hidden="true">
          ${icon}
        </span>

        <span class="sq-quiz-result-stat-label">
          ${escapeHTML(label)}
        </span>

      </div>


      <strong class="sq-quiz-result-stat-value">
        ${escapeHTML(String(value))}
      </strong>


      <span class="sq-quiz-result-stat-description">
        ${escapeHTML(description)}
      </span>

    </article>
  `;
}


function createStatistics(summary) {
  return `
    <section class="sq-quiz-result-statistics">

      <div class="sq-quiz-result-section-heading">

        <span class="sq-quiz-result-section-eyebrow">
          YOUR PERFORMANCE
        </span>

        <h3>Ringkasan Hasil</h3>

        <p>
          Berikut hasil pengerjaan quiz yang sudah kamu selesaikan.
        </p>

      </div>


      <div class="sq-quiz-result-stat-grid">

        ${createStatisticCard({
          icon: '✓',
          label: 'Jawaban Benar',
          value: summary.correctAnswers,
          description: 'Pertanyaan tepat',
          theme: 'correct'
        })}


        ${createStatisticCard({
          icon: '×',
          label: 'Jawaban Salah',
          value: summary.wrongAnswers,
          description: 'Perlu dipelajari lagi',
          theme: 'incorrect'
        })}


        ${createStatisticCard({
          icon: '—',
          label: 'Belum Dijawab',
          value: summary.unansweredQuestions,
          description: 'Pertanyaan terlewat',
          theme: 'unanswered'
        })}


        ${createStatisticCard({
          icon: '◷',
          label: 'Durasi',
          value: summary.durationFormatted || formatDuration(summary.durationMs),
          description: 'Waktu pengerjaan',
          theme: 'duration'
        })}


        ${createStatisticCard({
          icon: '✧',
          label: 'Total Poin',
          value: `${formatNumber(summary.score)} / ${formatNumber(summary.maxScore)}`,
          description: 'Poin yang diperoleh',
          theme: 'points'
        })}

      </div>

    </section>
  `;
}


/* =========================================================
7. SCORE BREAKDOWN
========================================================= */

function createScoreBreakdown(summary) {
  const correctPercentage =
    summary.totalQuestions > 0
      ? (summary.correctAnswers / summary.totalQuestions) * 100
      : 0;

  const wrongPercentage =
    summary.totalQuestions > 0
      ? (summary.wrongAnswers / summary.totalQuestions) * 100
      : 0;

  const unansweredPercentage =
    summary.totalQuestions > 0
      ? (summary.unansweredQuestions / summary.totalQuestions) * 100
      : 0;

  return `
    <section class="sq-quiz-result-breakdown">

      <div class="sq-quiz-result-breakdown-heading">

        <span class="sq-quiz-result-section-eyebrow">
          ANSWER OVERVIEW
        </span>

        <h3>Distribusi Jawaban</h3>

      </div>


      <div class="sq-quiz-result-stacked-bar">

        <span
          class="sq-quiz-result-bar-correct"
          style="width: ${correctPercentage}%"
        ></span>

        <span
          class="sq-quiz-result-bar-incorrect"
          style="width: ${wrongPercentage}%"
        ></span>

        <span
          class="sq-quiz-result-bar-unanswered"
          style="width: ${unansweredPercentage}%"
        ></span>

      </div>


      <div class="sq-quiz-result-breakdown-legend">

        <span>
          <i class="sq-quiz-result-legend-dot sq-quiz-result-legend-dot--correct"></i>
          Benar (${summary.correctAnswers})
        </span>

        <span>
          <i class="sq-quiz-result-legend-dot sq-quiz-result-legend-dot--incorrect"></i>
          Salah (${summary.wrongAnswers})
        </span>

        <span>
          <i class="sq-quiz-result-legend-dot sq-quiz-result-legend-dot--unanswered"></i>
          Belum dijawab (${summary.unansweredQuestions})
        </span>

      </div>

    </section>
  `;
}


/* =========================================================
8. QUESTION REVIEW STATUS
========================================================= */

function getReviewStatus(review) {
  if (!review.isAnswered) {
    return {
      label: 'Belum dijawab',
      className: 'unanswered',
      icon: '—'
    };
  }

  if (review.isCorrect) {
    return {
      label: 'Benar',
      className: 'correct',
      icon: '✓'
    };
  }

  return {
    label: 'Salah',
    className: 'incorrect',
    icon: '×'
  };
}


/* =========================================================
9. REVIEW QUESTION OPTIONS
========================================================= */

function createReviewOptions(review) {
  const options = toArray(
    review?.question?.options
  );

  if (!options.length) {
    return `
      <p class="sq-quiz-review-empty">
        Pilihan jawaban tidak tersedia.
      </p>
    `;
  }

  const selectedValues = toArray(
    review.selectedValues
  ).map(String);

  const correctValues = toArray(
    review.correctValues
  ).map(String);

  return `
    <div class="sq-quiz-review-options">

      ${options.map((option) => {
        const value = String(option.value ?? '');

        const isSelected = selectedValues.includes(value);
        const isCorrect = correctValues.includes(value);

        let optionClass = '';
        let statusLabel = '';

        if (isSelected && isCorrect) {
          optionClass = 'is-selected-correct';
          statusLabel = 'Jawaban kamu · Benar';
        } else if (isSelected && !isCorrect) {
          optionClass = 'is-selected-wrong';
          statusLabel = 'Jawaban kamu';
        } else if (isCorrect) {
          optionClass = 'is-correct-answer';
          statusLabel = 'Jawaban yang tepat';
        }

        return `
          <div class="sq-quiz-review-option ${optionClass}">

            <div class="sq-quiz-review-option-main">

              <span class="sq-quiz-review-option-label">
                ${escapeHTML(option.label || option.value || '')}
              </span>

              ${
                statusLabel
                  ? `
                    <span class="sq-quiz-review-option-status">
                      ${escapeHTML(statusLabel)}
                    </span>
                  `
                  : ''
              }

            </div>

            <span class="sq-quiz-review-option-indicator" aria-hidden="true">
              ${
                isSelected && isCorrect ? '✓' :
                isSelected && !isCorrect ? '×' :
                !isSelected && isCorrect ? '✓' :
                ''
              }
            </span>

          </div>
        `;
      }).join('')}

    </div>
  `;
}


/* =========================================================
10. REVIEW ANSWER SUMMARY
========================================================= */

function createReviewAnswerSummary(review) {
  const selectedLabels = getSelectedLabels(review);
  const correctLabels = getCorrectLabels(review);
  const pointsEarned = toNumber(review?.pointsAwarded, 0);

  return `
    <div class="sq-quiz-review-answer-summary">

      <div class="sq-quiz-review-answer-box">

        <span class="sq-quiz-review-answer-label">
          JAWABAN KAMU
        </span>

        <p>
          ${selectedLabels.length
            ? escapeHTML(selectedLabels.join(', '))
            : 'Tidak ada jawaban.'
          }
        </p>

      </div>


      <div class="sq-quiz-review-answer-box sq-quiz-review-answer-box--correct">

        <span class="sq-quiz-review-answer-label">
          JAWABAN YANG TEPAT
        </span>

        <p>
          ${correctLabels.length
            ? escapeHTML(correctLabels.join(', '))
            : 'Belum tersedia.'
          }
        </p>

      </div>


      <div class="sq-quiz-review-answer-box sq-quiz-review-answer-box--points">

        <span class="sq-quiz-review-answer-label">
          POIN SOAL
        </span>

        <p>
          +${formatNumber(pointsEarned)} poin
        </p>

      </div>

    </div>
  `;
}


/* =========================================================
11. REVIEW EXPLANATION
========================================================= */

function createReviewExplanation(review) {
  if (!review.explanation) {
    return '';
  }

  return `
    <div class="sq-quiz-review-explanation">

      <span class="sq-quiz-review-explanation-icon" aria-hidden="true">
        ✧
      </span>

      <div>

        <strong>Pembahasan</strong>

        <p>
          ${escapeHTML(review.explanation)}
        </p>

      </div>

    </div>
  `;
}


/* =========================================================
12. INDIVIDUAL QUESTION REVIEW
========================================================= */

function createQuestionReview(review, index) {
  const status = getReviewStatus(review);

  const number = Number(
    review.questionNumber || index + 1
  );

  return `
    <details
      class="
        sq-quiz-review-item
        sq-quiz-review-item--${status.className}
      "
    >

      <summary class="sq-quiz-review-summary">

        <span class="sq-quiz-review-number">
          ${String(number).padStart(2, '0')}
        </span>


        <span class="sq-quiz-review-question">
          ${escapeHTML(getQuestionText(review))}
        </span>


        <span
          class="
            sq-quiz-review-status
            sq-quiz-review-status--${status.className}
          "
        >
          <i>${status.icon}</i>
          ${escapeHTML(status.label)}
        </span>


        <span class="sq-quiz-review-chevron" aria-hidden="true">
          ⌄
        </span>

      </summary>


      <div class="sq-quiz-review-content">

        ${createReviewOptions(review)}


        ${createReviewAnswerSummary(review)}


        ${createReviewExplanation(review)}

      </div>

    </details>
  `;
}


/* =========================================================
13. COMPLETE QUESTION REVIEW
========================================================= */

function createQuestionReviews(summary) {
  const answers = summary.answers;

  if (!answers.length) {
    return `
      <div class="sq-quiz-review-empty">
        Belum ada riwayat jawaban untuk ditampilkan.
      </div>
    `;
  }

  return `
    <section class="sq-quiz-result-reviews">

      <div class="sq-quiz-result-section-heading">

        <span class="sq-quiz-result-section-eyebrow">
          LEARNING REVIEW
        </span>

        <h3>Review Jawaban</h3>

        <p>
          Buka setiap pertanyaan untuk melihat jawaban,
          kunci jawaban, dan pembahasannya.
        </p>

      </div>


      <div class="sq-quiz-review-list">

        ${answers.map((review, index) => {
          return createQuestionReview(review, index);
        }).join('')}

      </div>

    </section>
  `;
}


/* =========================================================
14. CLOSING MESSAGE
========================================================= */

function createResultClosing(summary, achievement) {
  return `
    <section class="sq-quiz-result-closing">

      <div class="sq-quiz-result-closing-icon" aria-hidden="true">
        ${achievement.icon}
      </div>

      <div>

        <span class="sq-quiz-result-section-eyebrow">
          KEEP EXPLORING
        </span>

        <h3>
          ${escapeHTML(achievement.title)}
        </h3>

        <p>
          ${escapeHTML(summary.gradeMessage || achievement.subtitle)}
        </p>

      </div>

    </section>
  `;
}


/* =========================================================
15. ACTION BUTTONS
========================================================= */

function createResultActions() {
  return `
    <div class="sq-quiz-result-actions">

      <button
        type="button"
        class="sq-quiz-result-retry-button"
        data-quiz-retry
      >

        <span aria-hidden="true">↻</span>

        Ulangi Quiz

      </button>


      <button
        type="button"
        class="sq-quiz-result-back-button"
        data-quiz-back
      >

        <span aria-hidden="true">←</span>

        Pilih Materi Lain

      </button>

    </div>
  `;
}


/* =========================================================
16. COMPLETE RESULTS HTML
========================================================= */

function createResultsHTML(rawSummary) {
  if (!rawSummary || typeof rawSummary !== 'object') {
    return `
      <div class="sq-quiz-results-empty">

        <span aria-hidden="true">✳</span>

        <h3>Hasil Belum Tersedia</h3>

        <p>
          Selesaikan quiz terlebih dahulu untuk melihat hasilnya.
        </p>

        <button
          type="button"
          class="sq-quiz-result-back-button"
          data-quiz-back
        >
          Kembali ke Pilihan Materi
        </button>

      </div>
    `;
  }


  const summary = normalizeResult(rawSummary);

  const achievement = getAchievement(
    summary.percentage,
    summary.gradeLevel
  );


  return `
    <section class="sq-quiz-result-page">


      <!-- ACHIEVEMENT -->

      ${createAchievementHeader(
        summary,
        achievement
      )}


      <!-- SUMMARY -->

      <div class="sq-quiz-result-content">

        ${createStatistics(summary)}


        <!-- SCORE BREAKDOWN -->

        ${createScoreBreakdown(summary)}


        <!-- QUESTION REVIEWS -->

        ${createQuestionReviews(summary)}


        <!-- CLOSING -->

        ${createResultClosing(
          summary,
          achievement
        )}


        <!-- ACTIONS -->

        ${createResultActions()}

      </div>

    </section>
  `;
}


/* =========================================================
17. MAIN RESULTS COMPONENT
========================================================= */

export function createQuizResults() {

  let lastSummary = null;


  /* -------------------------------------------------------
     RENDER
  ------------------------------------------------------- */

  function render(summary) {
    lastSummary = summary
      ? normalizeResult(summary)
      : null;

    return createResultsHTML(lastSummary);
  }


  /* -------------------------------------------------------
     GET LAST SUMMARY
  ------------------------------------------------------- */

  function getLastResults() {
    return lastSummary
      ? { ...lastSummary }
      : null;
  }


  /* -------------------------------------------------------
     CLEAR RESULTS
  ------------------------------------------------------- */

  function clear() {
    lastSummary = null;

    return '';
  }


  /* -------------------------------------------------------
     GET SUMMARY STATISTICS
  ------------------------------------------------------- */

  function getSummary() {
    if (!lastSummary) {
      return null;
    }

    return {
      score: lastSummary.score,
      maxScore: lastSummary.maxScore,
      percentage: lastSummary.percentage,
      correctAnswers: lastSummary.correctAnswers,
      wrongAnswers: lastSummary.wrongAnswers,
      unansweredQuestions: lastSummary.unansweredQuestions,
      totalQuestions: lastSummary.totalQuestions,
      grade: lastSummary.grade
    };
  }


  /* -------------------------------------------------------
     PUBLIC API
  ------------------------------------------------------- */

  return {
    render,
    clear,

    getLastResults,
    getSummary
  };
}


/* =========================================================
18. STANDALONE RENDER HELPER
========================================================= */

export function renderQuizResults(summary) {
  return createResultsHTML(summary);
}