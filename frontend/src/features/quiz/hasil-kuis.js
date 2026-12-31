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

        <strong data-quiz-score-count="${percentage}" aria-label="0 persen">0<small>%</small></strong>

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
    <section class="sq-quiz-result-statistics" aria-label="Statistik hasil kuis">
      <div class="sq-quiz-result-stat-grid">
        ${createStatisticCard({
          icon: '✓', label: 'Benar', value: summary.correctAnswers,
          description: 'Jawaban tepat', theme: 'correct'
        })}
        ${createStatisticCard({
          icon: '×', label: 'Salah', value: summary.wrongAnswers,
          description: 'Perlu dipelajari', theme: 'incorrect'
        })}
        ${createStatisticCard({
          icon: '—', label: 'Kosong', value: summary.unansweredQuestions,
          description: 'Belum dijawab', theme: 'unanswered'
        })}
        ${createStatisticCard({
          icon: '◷', label: 'Durasi', value: summary.durationFormatted || formatDuration(summary.durationMs),
          description: 'Waktu pengerjaan', theme: 'duration'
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
  if (!review.isAnswered) return { label: 'Belum dijawab', className: 'unanswered', icon: '—' };
  if (review.isCorrect === true) return { label: 'Benar', className: 'correct', icon: '✓' };
  if (review.isCorrect === false) return { label: 'Salah', className: 'incorrect', icon: '×' };
  return { label: 'Status belum dikirim', className: 'pending', icon: '·' };
}

/* =========================================================
9. REVIEW QUESTION OPTIONS
========================================================= */

function createReviewOptions(review) {
  const options = toArray(review?.question?.options);
  if (!options.length) return '<p class="sq-quiz-review-empty">Pilihan jawaban tidak tersedia.</p>';
  const selectedValues = toArray(review.selectedValues).map(String);
  const correctValues = toArray(review.correctValues).map(String);
  const hasCorrectValues = correctValues.length > 0;

  return `
    <div class="sq-quiz-review-options">
      ${options.map((option) => {
        const value = String(option.value ?? '');
        const isSelected = selectedValues.includes(value);
        const isCorrectOption = hasCorrectValues && correctValues.includes(value);
        let optionClass = '';
        let statusLabel = '';

        if (isSelected && (isCorrectOption || review.isCorrect === true)) {
          optionClass = 'is-selected-correct';
          statusLabel = 'Jawaban kamu · Benar';
        } else if (isSelected && review.isCorrect === false) {
          optionClass = 'is-selected-wrong';
          statusLabel = 'Jawaban kamu';
        } else if (isSelected) {
          statusLabel = 'Jawaban kamu';
        } else if (isCorrectOption) {
          optionClass = 'is-correct-answer';
          statusLabel = 'Jawaban yang tepat';
        }

        return `
          <div class="sq-quiz-review-option ${optionClass}">
            <div class="sq-quiz-review-option-main">
              <span class="sq-quiz-review-option-label">${escapeHTML(option.label || option.value || '')}</span>
              ${statusLabel ? `<span class="sq-quiz-review-option-status">${escapeHTML(statusLabel)}</span>` : ''}
            </div>
            <span class="sq-quiz-review-option-indicator" aria-hidden="true">
              ${isCorrectOption ? '✓' : isSelected && review.isCorrect === false ? '×' : ''}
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
  const rawPoints = review?.pointsAwarded;

  return `
    <div class="sq-quiz-review-answer-summary">
      <div class="sq-quiz-review-answer-box">
        <span class="sq-quiz-review-answer-label">JAWABAN KAMU</span>
        <p>${selectedLabels.length ? escapeHTML(selectedLabels.join(', ')) : 'Tidak ada jawaban.'}</p>
      </div>
      <div class="sq-quiz-review-answer-box sq-quiz-review-answer-box--correct">
        <span class="sq-quiz-review-answer-label">JAWABAN YANG TEPAT</span>
        <p>${correctLabels.length ? escapeHTML(correctLabels.join(', ')) : 'Belum tersedia.'}</p>
      </div>
      <div class="sq-quiz-review-answer-box sq-quiz-review-answer-box--points">
        <span class="sq-quiz-review-answer-label">POIN SOAL</span>
        <p>${rawPoints == null || !Number.isFinite(Number(rawPoints)) ? 'Belum tersedia' : '+' + formatNumber(rawPoints) + ' poin'}</p>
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
    <div class="sq-quiz-result-actions" aria-label="Aksi hasil kuis">
      <button type="button" class="sq-quiz-result-retry-button" data-quiz-retry><span aria-hidden="true">↻</span>Ulangi</button>
      <button type="button" class="sq-quiz-result-back-button" data-quiz-back><span aria-hidden="true">⌂</span>Kuis lain</button>
      <button type="button" class="sq-quiz-result-review-button" data-quiz-review-open><span aria-hidden="true">▤</span>Tinjau jawaban</button>
    </div>
  `;
}

function createReviewDrawer(summary) {
  return `
    <div class="sq-quiz-review-drawer" data-quiz-review-drawer hidden aria-hidden="true">
      <button type="button" class="sq-quiz-review-backdrop" data-quiz-review-close aria-label="Tutup tinjauan jawaban"></button>
      <section class="sq-quiz-review-dialog" role="dialog" aria-modal="true" aria-labelledby="sq-quiz-review-drawer-title">
        <header class="sq-quiz-review-dialog-header">
          <div><span>POST-MISSION REVIEW</span><h2 id="sq-quiz-review-drawer-title">Tinjau jawaban</h2></div>
          <button type="button" data-quiz-review-close aria-label="Tutup tinjauan">×</button>
        </header>
        <div class="sq-quiz-review-dialog-scroll">
          ${createQuestionReviews(summary)}
        </div>
      </section>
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
        <h3>Hasil belum tersedia</h3>
        <p>Selesaikan kuis terlebih dahulu untuk melihat hasilnya.</p>
        <button type="button" class="sq-quiz-result-back-button" data-quiz-back>Kembali ke pilihan materi</button>
      </div>
    `;
  }

  const summary = normalizeResult(rawSummary);
  const achievement = getAchievement(summary.percentage, summary.gradeLevel);
  const earnedStars = Math.max(0, Math.min(3, Math.round(summary.percentage / 100 * 3)));

  return `
    <section class="sq-quiz-result-page">
      <div class="sq-quiz-result-layout">
        <section class="sq-quiz-result-score-panel ${summary.percentage >= 90 ? 'has-high-score' : ''}" aria-label="Nilai akhir">
          ${summary.percentage >= 90 ? '<div class="sq-quiz-result-confetti" aria-hidden="true">' + Array.from({ length: 10 }, (_, index) => '<i style="--confetti-index:' + index + '"></i>').join('') + '</div>' : ''}
          <span class="sq-quiz-result-section-eyebrow">MISSION COMPLETE</span>
          <span class="sq-quiz-result-material">${escapeHTML(summary.materialName || summary.quizTitle || 'Materi IPA')}</span>
          ${createScoreCircle(summary, achievement)}
          <div class="sq-quiz-result-star-row" aria-label="${earnedStars} dari 3 bintang berdasarkan persentase nilai">
            ${Array.from({ length: 3 }, (_, index) => `<span class="${index < earnedStars ? 'is-earned' : 'is-muted'}" aria-hidden="true">★</span>`).join('')}
          </div>
          <span class="sq-quiz-result-grade-badge">${escapeHTML(summary.grade || achievement.message)}</span>
          <p>${escapeHTML(summary.gradeMessage || achievement.subtitle)}</p>
        </section>
        <section class="sq-quiz-result-performance-panel">
          <header><span>SESSION REPORT</span><h3>Ringkasan performa</h3></header>
          ${createStatistics(summary)}
          ${createScoreBreakdown(summary)}
        </section>
      </div>
      ${createResultActions()}
      ${createReviewDrawer(summary)}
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