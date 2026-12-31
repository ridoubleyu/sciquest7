/* =========================================================
   SCIQUEST 7 · SERVER VERIFIED QUIZ FEEDBACK
   Feedback is only rendered from the backend attempt response.
========================================================= */

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function answerLabels(options) {
  return toArray(options).map((option) => {
    if (typeof option === 'string' || typeof option === 'number') {
      return String(option);
    }
    return String(option?.label ?? option?.text ?? option?.value ?? '');
  }).filter(Boolean);
}

function formatPoints(value) {
  const number = Number(value);
  return Number.isFinite(number) ? new Intl.NumberFormat('id-ID').format(number) : '—';
}

function getFeedbackStatus(result) {
  if (result?.isCorrect === true) {
    return {
      type: 'correct',
      stamp: 'SERVER VERIFIED',
      title: 'BENAR!',
      subtitle: 'Jawabanmu sesuai dengan kunci penilaian server.',
      icon: '✓',
      className: 'sq-quiz-feedback--correct'
    };
  }
  if (result?.isCorrect === false) {
    return {
      type: 'incorrect',
      stamp: 'CONCEPT REVIEW',
      title: 'BELUM TEPAT',
      subtitle: 'Pelajari penjelasannya. Setiap soal adalah kesempatan memahami konsep.',
      icon: '↻',
      className: 'sq-quiz-feedback--incorrect'
    };
  }
  return {
    type: 'pending',
    stamp: 'ANSWER RECEIVED',
    title: 'JAWABAN TERSIMPAN',
    subtitle: 'Server belum menyediakan rincian benar atau salah untuk soal ini.',
    icon: '✓',
    className: 'sq-quiz-feedback--pending'
  };
}

function createAnswerChip(label, kind) {
  return `
    <span class="sq-quiz-feedback-answer-chip sq-quiz-feedback-answer-chip--${kind}">
      <i aria-hidden="true">${kind === 'correct' ? '✓' : kind === 'selected' ? '•' : '—'}</i>
      <span>${escapeHTML(label)}</span>
    </span>
  `;
}

function createAnswerComparison(result) {
  const selected = answerLabels(result?.selectedOptions);
  const correct = answerLabels(result?.correctOptions);

  return `
    <div class="sq-quiz-feedback-answer-comparison">
      <div class="sq-quiz-feedback-answer-column">
        <span>JAWABANMU</span>
        <div>${selected.length ? selected.map((item) => createAnswerChip(item, result?.isCorrect === true ? 'correct' : 'selected')).join('') : '<small>Tidak dijawab</small>'}</div>
      </div>
      <div class="sq-quiz-feedback-answer-column sq-quiz-feedback-answer-column--correct">
        <span>JAWABAN TEPAT</span>
        <div>${correct.length ? correct.map((item) => createAnswerChip(item, 'correct')).join('') : '<small>Detail kunci tidak dikirim</small>'}</div>
      </div>
    </div>
  `;
}

function createPoints(result) {
  const xp = result?.xpEarned ?? result?.xp_earned;
  const points = result?.pointsAwarded ?? result?.points_awarded;
  const value = xp ?? points;
  const label = xp != null ? 'XP SOAL' : 'POIN SOAL';
  return `
    <div class="sq-quiz-feedback-points">
      <span class="sq-quiz-feedback-points-icon" aria-hidden="true">${value != null && Number(value) > 0 ? '✦' : '◇'}</span>
      <span class="sq-quiz-feedback-points-description"><small>${label}</small><strong>${value == null ? '—' : (Number(value) > 0 ? '+' : '') + formatPoints(value)}<em>${xp != null ? ' XP' : points != null ? ' poin' : ' menunggu rincian'}</em></strong></span>
    </div>
  `;
}

function createExplanationTab(result) {
  const explanation = String(result?.explanation || '');
  return `
    <div id="sq-quiz-feedback-panel-explanation" class="sq-quiz-feedback-tab-content" role="tabpanel" tabindex="0" aria-labelledby="sq-quiz-feedback-tab-explanation" data-quiz-feedback-panel="explanation">
      ${explanation
        ? `<span class="sq-quiz-feedback-panel-kicker">PEMBAHASAN</span><p>${escapeHTML(explanation)}</p>`
        : '<p class="sq-quiz-feedback-no-detail">Pembahasan untuk soal ini tidak dikirim oleh server.</p>'}
    </div>
  `;
}

function createOptionTab(result) {
  const options = toArray(result?.optionFeedback).filter((item) => item?.feedback);
  return `
    <div id="sq-quiz-feedback-panel-options" class="sq-quiz-feedback-tab-content" role="tabpanel" tabindex="0" aria-labelledby="sq-quiz-feedback-tab-options" data-quiz-feedback-panel="options" hidden>
      <span class="sq-quiz-feedback-panel-kicker">PER PILIHAN</span>
      ${options.length
        ? `<div class="sq-quiz-feedback-option-list">${options.map((item) => `
            <article><strong>${escapeHTML(item.label || item.option || 'Pilihan')}</strong><p>${escapeHTML(item.feedback)}</p></article>
          `).join('')}</div>`
        : '<p class="sq-quiz-feedback-no-detail">Ulasan per pilihan tidak tersedia untuk soal ini.</p>'}
    </div>
  `;
}

function createHintTab(result) {
  const hint = String(result?.hint || '');
  return `
    <div id="sq-quiz-feedback-panel-hint" class="sq-quiz-feedback-tab-content" role="tabpanel" tabindex="0" aria-labelledby="sq-quiz-feedback-tab-hint" data-quiz-feedback-panel="hint" hidden>
      <span class="sq-quiz-feedback-panel-kicker">PETUNJUK BELAJAR</span>
      ${hint ? `<p>${escapeHTML(hint)}</p>` : '<p class="sq-quiz-feedback-no-detail">Tidak ada petunjuk tambahan untuk soal ini.</p>'}
    </div>
  `;
}

function createFeedbackHTML(result) {
  if (!result || typeof result !== 'object') {
    return '<div class="sq-quiz-feedback-empty">Feedback belum tersedia.</div>';
  }

  const status = getFeedbackStatus(result);
  const questionNumber = Number(result.questionNumber || 1);
  const total = Number(result?.currentProgress?.total || result.totalQuestions || 0);
  const combo = Number(result.comboCount || 0);
  const currentScore = result.currentScore == null ? null : Number(result.currentScore);
  const progressText = total > 0
    ? String(questionNumber).padStart(2, '0') + ' / ' + String(total).padStart(2, '0')
    : String(questionNumber).padStart(2, '0');
  const nextText = result.isFinalReview ? 'LIHAT HASIL AKHIR' : 'LANJUT →';

  return `
    <section class="sq-quiz-feedback ${status.className}" aria-live="polite" aria-atomic="true">
      <header class="sq-quiz-feedback-header">
        <span class="sq-quiz-feedback-stamp">${status.stamp} · ${progressText}</span>
        ${result.question?.question ? `<p class="sq-quiz-feedback-question">${escapeHTML(result.question.question)}</p>` : ''}
        <div class="sq-quiz-feedback-status-row">
          <span class="sq-quiz-feedback-status-icon" aria-hidden="true">${status.icon}</span>
          <div><h3>${status.title}</h3><p>${status.subtitle}</p></div>
          <div class="sq-quiz-feedback-points-wrap">${createPoints(result)}</div>
        </div>
        ${combo > 0 ? `<span class="sq-quiz-feedback-combo">COMBO +${combo}</span>` : ''}
      </header>

      ${createAnswerComparison(result)}

      <nav class="sq-quiz-feedback-tabs" role="tablist" aria-label="Detail feedback">
        <button type="button" id="sq-quiz-feedback-tab-explanation" role="tab" aria-controls="sq-quiz-feedback-panel-explanation" aria-selected="true" tabindex="0" class="is-active" data-quiz-feedback-tab="explanation">Penjelasan</button>
        <button type="button" id="sq-quiz-feedback-tab-options" role="tab" aria-controls="sq-quiz-feedback-panel-options" aria-selected="false" tabindex="-1" data-quiz-feedback-tab="options">Per Pilihan</button>
        <button type="button" id="sq-quiz-feedback-tab-hint" role="tab" aria-controls="sq-quiz-feedback-panel-hint" aria-selected="false" tabindex="-1" data-quiz-feedback-tab="hint">Petunjuk</button>
      </nav>

      <div class="sq-quiz-feedback-tab-panels">
        ${createExplanationTab(result)}
        ${createOptionTab(result)}
        ${createHintTab(result)}
      </div>

      <footer class="sq-quiz-feedback-footer">
        <span class="sq-quiz-feedback-reference">SOAL ${progressText}${result.reference ? ' · ' + escapeHTML(result.reference) : ''}${currentScore == null ? '' : ' · SKOR BERJALAN ' + formatPoints(currentScore)}</span>
        <button type="button" class="sq-quiz-feedback-next" data-quiz-feedback-next>${nextText}</button>
      </footer>
    </section>
  `;
}

export function createQuizFeedback() {
  let lastResult = null;

  function render(result) {
    lastResult = result || null;
    return createFeedbackHTML(lastResult);
  }

  function getLastResult() {
    return lastResult ? { ...lastResult } : null;
  }

  function clear() {
    lastResult = null;
    return '';
  }

  function getStatus() {
    if (!lastResult) return 'empty';
    if (lastResult.isCorrect === true) return 'correct';
    if (lastResult.isCorrect === false) return 'incorrect';
    return 'pending';
  }

  return { render, clear, getLastResult, getStatus };
}

export function renderQuizFeedback(result) {
  return createFeedbackHTML(result);
}
