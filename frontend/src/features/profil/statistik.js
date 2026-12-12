/* =========================================================
   SCIQUEST 7
   LEARNING STATISTICS
   File: frontend/src/features/profil/statistik.js

   Menampilkan statistik aktivitas dan hasil belajar pengguna:
- Kuis dikerjakan & kuis diselesaikan
- Challenge dikerjakan & challenge selesai
- Jawaban benar, jawaban salah, total jawaban, dan akurasi
- Waktu belajar, hari aktif belajar, materi selesai, & total XP
- Aktivitas pelajaran (pelajaran selesai & total pelajaran)

   API:
   createLearningStatistics({ statistics })
   stats.html
   stats.mount(container)
   stats.getStatistics()
   stats.setStatistics(nextStatistics)
   stats.updateStatistics(partialStatistics)
   stats.destroy()
========================================================= */

function toNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}

function nonNegative(value) {
  return Math.max(0, toNumber(value));
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return entities[character];
  });
}

function formatNumber(value) {
  return nonNegative(value).toLocaleString('id-ID');
}

function formatStudyTime(minutes, available = false) {
  if (!available) {
    return '—';
  }

  const totalMinutes = Math.floor(
    nonNegative(minutes)
  );

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours > 0) {
    return remainingMinutes > 0
      ? `${hours} jam ${remainingMinutes} menit`
      : `${hours} jam`;
  }

  return `${remainingMinutes} menit`;
}

function normalizeStatistics(statistics = {}) {
  const source =
    statistics && typeof statistics === 'object'
      ? statistics
      : {};

  const quizAttempts = nonNegative(source.quizAttempts);
  const completedQuizzes = nonNegative(source.completedQuizzes);
  const passedQuizAttempts = nonNegative(source.passedQuizAttempts);

  const challengeAttempts = nonNegative(
    source.challengeAttempts
  );

  const completedChallenges = nonNegative(
    source.completedChallenges
  );

  const passedChallengeAttempts = nonNegative(
    source.passedChallengeAttempts
  );

  const correctAnswers = nonNegative(
    source.correctAnswers
  );

  const wrongAnswers = nonNegative(
    source.wrongAnswers
  );

  const totalAnswered = nonNegative(
    toNumber(
      source.answeredQuestions ?? source.totalAnswered,
      correctAnswers + wrongAnswers
    )
  );

  const studyMinutesAvailable =
    source.studyMinutesAvailable === true;

  const studyDaysAvailable =
    source.studyDaysAvailable === true;

  const studyMinutes = nonNegative(
    source.studyMinutes
  );

  const studyDays = nonNegative(
    source.studyDays
  );

  const completedMaterials = nonNegative(
    source.completedMaterials
  );

  const totalMaterials = nonNegative(
    source.totalMaterials
  );

  const totalXP = nonNegative(
    source.totalXP
  );

  const totalLessons = nonNegative(
    source.totalLessons
  );

  const completedLessons = nonNegative(
    source.completedLessons
  );

  const totalAttempts = nonNegative(
    toNumber(
      source.totalAttempts,
      quizAttempts + challengeAttempts
    )
  );

  const accuracy = totalAnswered > 0
    ? Math.round(
        (correctAnswers / totalAnswered) * 100
      )
    : null;

  return {
    available: source.available !== false,
    quizAttempts,
    completedQuizzes,
    passedQuizAttempts,

    challengeAttempts,
    completedChallenges,
    passedChallengeAttempts,

    totalAttempts,

    correctAnswers,
    wrongAnswers,
    totalAnswered,
    accuracy,

    studyMinutes,
    studyDays,
    studyMinutesAvailable,
    studyDaysAvailable,

    completedMaterials,
    totalMaterials,

    totalXP,

    totalLessons,
    completedLessons,

    highestQuizScore: nonNegative(
      source.highestQuizScore
    ),

    averageQuizScore: nonNegative(
      source.averageQuizScore
    ),

    highestChallengeScore: nonNegative(
      source.highestChallengeScore
    ),

    averageChallengeScore: nonNegative(
      source.averageChallengeScore
    )
  };
}

export function createLearningStatistics({
  statistics = {}
} = {}) {
  let currentStatistics = normalizeStatistics(statistics);
  let container = null;
  let isDestroyed = false;

  function renderStatCard({
    code,
    icon,
    label,
    value,
    description,
    theme = 'default'
  }) {
    return `
      <article class="sq-profile-stat-card sq-profile-stat-card--${escapeHTML(theme)}">
        <div class="sq-profile-stat-card-top">
          <span class="sq-profile-stat-icon" aria-hidden="true">
            ${icon}
          </span>

          <span class="sq-profile-stat-code">
            #${escapeHTML(code)}
          </span>
        </div>

        <div class="sq-profile-stat-value">
          <strong>${escapeHTML(value)}</strong>
        </div>

        <div class="sq-profile-stat-info">
          <h3>${escapeHTML(label)}</h3>
          <p>${escapeHTML(description)}</p>
        </div>
      </article>
    `;
  }

  function renderAccuracy(data) {
    const hasData = data.accuracy !== null;

    const percentage = hasData ? data.accuracy : 0;

    return `
      <article class="sq-profile-stat-accuracy">
        <div class="sq-profile-stat-accuracy-heading">
          <div>
            <span class="sq-profile-eyebrow">
              QUIZ PERFORMANCE
            </span>

            <h3>Akurasi Jawaban</h3>
            <p>
              Perbandingan jawaban benar terhadap seluruh jawaban
              yang telah dikerjakan.
            </p>
          </div>

          <strong class="sq-profile-stat-accuracy-value">
            ${hasData ? `${percentage}%` : '—'}
          </strong>
        </div>

        <div
          class="sq-profile-stat-accuracy-track"
          role="progressbar"
          aria-label="Akurasi seluruh jawaban"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${percentage}"
        >
          <span style="width: ${percentage}%"></span>
        </div>

        <div class="sq-profile-stat-accuracy-footer">
          <span>
            <i class="sq-profile-stat-dot sq-profile-stat-dot--correct" aria-hidden="true"></i>
            ${formatNumber(data.correctAnswers)} jawaban benar
          </span>

          <span>
            <i class="sq-profile-stat-dot sq-profile-stat-dot--wrong" aria-hidden="true"></i>
            ${formatNumber(data.wrongAnswers)} jawaban salah
          </span>
        </div>

        ${
          hasData
            ? ''
            : `
              <p class="sq-profile-stat-empty">
                Statistik akurasi akan tersedia setelah pengguna
                mengerjakan kuis atau tantangan.
              </p>
            `
        }
      </article>
    `;
  }

  function renderLessonsActivity(data) {
    const hasTotalLessons = data.totalLessons > 0;
    const lessonCompletionRate = hasTotalLessons
      ? Math.min(
          100,
          Math.round((data.completedLessons / data.totalLessons) * 100)
        )
      : null;

    return `
      <div class="sq-profile-statistics-lessons">
        <div class="sq-profile-statistics-lessons-heading">
          <div>
            <span class="sq-profile-eyebrow">
              LESSON ACTIVITY
            </span>

            <h3>Aktivitas Pelajaran</h3>
          </div>

          <div class="sq-profile-statistics-lessons-meta">
            ${
              lessonCompletionRate !== null
                ? `<span class="sq-profile-statistics-lessons-badge">${lessonCompletionRate}% tuntas</span>`
                : ''
            }
            <span class="sq-profile-statistics-lessons-icon" aria-hidden="true">
              📖
            </span>
          </div>
        </div>

        <div class="sq-profile-statistics-lessons-values">
          <div>
            <strong>${formatNumber(data.completedLessons)}</strong>
            <span>Pelajaran selesai</span>
          </div>

          <div class="sq-profile-statistics-divider" aria-hidden="true"></div>

          <div>
            <strong>
              ${hasTotalLessons
                ? formatNumber(data.totalLessons)
                : '—'}
            </strong>
            <span>Total pelajaran</span>
          </div>
        </div>

        <div class="sq-profile-statistics-lessons-note">
          ${
            hasTotalLessons
              ? `${formatNumber(data.completedLessons)} dari ${formatNumber(data.totalLessons)} pelajaran telah diselesaikan.`
              : 'Data jumlah keseluruhan pelajaran belum tersedia.'
          }
        </div>
      </div>
    `;
  }

  function render() {
    const data = currentStatistics;

    if (!data.available) {
      return `
        <section class="sq-profile-statistics" aria-label="Statistik Belajar">
          <h2>Statistik Belajar</h2>
          <p role="status">Statistik belum dapat dimuat dari server. Gunakan tombol muat ulang di bagian atas halaman.</p>
        </section>
      `;
    }

    const cards = [
      {
        code: '01',
        icon: '✏️',
        label: 'Kuis Dikerjakan',
        value: formatNumber(data.quizAttempts),
        description: 'Total percobaan kuis',
        theme: 'quiz'
      },
      {
        code: '02',
        icon: '🏆',
        label: 'Kuis Diselesaikan',
        value: formatNumber(data.completedQuizzes),
        description: 'Kuis yang berhasil dituntaskan',
        theme: 'completed'
      },
      {
        code: '03',
        icon: '🎯',
        label: 'Challenge Dikerjakan',
        value: formatNumber(data.challengeAttempts),
        description: 'Total percobaan tantangan',
        theme: 'quiz'
      },
      {
        code: '04',
        icon: '⭐',
        label: 'Challenge Selesai',
        value: formatNumber(data.completedChallenges),
        description: 'Tantangan yang berhasil dituntaskan',
        theme: 'completed'
      },
      {
        code: '05',
        icon: '📚',
        label: 'Materi Selesai',
        value: formatNumber(data.completedMaterials),
        description: `${formatNumber(data.totalMaterials)} materi tersedia`,
        theme: 'material'
      },
      {
        code: '06',
        icon: '⏱️',
        label: 'Waktu Belajar',
        value: formatStudyTime(
          data.studyMinutes,
          data.studyMinutesAvailable
        ),
        description: data.studyMinutesAvailable
          ? 'Akumulasi waktu belajar'
          : 'Belum dicatat oleh sistem',
        theme: 'time'
      },
      {
        code: '07',
        icon: '📅',
        label: 'Hari Belajar',
        value: data.studyDaysAvailable
          ? `${formatNumber(data.studyDays)} hari`
          : '—',
        description: data.studyDaysAvailable
          ? 'Jumlah hari aktif belajar'
          : 'Belum dicatat oleh sistem',
        theme: 'days'
      },
      {
        code: '08',
        icon: '💎',
        label: 'Total XP',
        value: formatNumber(data.totalXP),
        description: 'Poin pengalaman yang dikumpulkan',
        theme: 'xp'
      }
    ];

    return `
      <section class="sq-profile-statistics" aria-label="Statistik Belajar">
        <div class="sq-profile-statistics-heading">
          <div>
            <span class="sq-profile-eyebrow">
              LEARNING ANALYTICS
            </span>

            <h2>Statistik Belajar</h2>

            <p>
              Pantau aktivitas dan perkembangan belajarmu
              selama menggunakan SciQuest 7.
            </p>
          </div>

          <div class="sq-profile-statistics-total">
            <span aria-hidden="true">📊</span>
            <div>
              <strong>${formatNumber(data.totalAnswered)}</strong>
              <span>Total jawaban</span>
            </div>
          </div>
        </div>

        <div class="sq-profile-statistics-grid">
          ${cards.map(renderStatCard).join('')}
        </div>

        ${renderAccuracy(data)}

        ${renderLessonsActivity(data)}
      </section>
    `;
  }

  function updateDOM() {
    if (!container || isDestroyed) return;

    container.innerHTML = render();
  }

  function getStatistics() {
    return { ...currentStatistics };
  }

  function setStatistics(nextStatistics = {}) {
    currentStatistics = normalizeStatistics(nextStatistics);

    updateDOM();

    return getStatistics();
  }

  function updateStatistics(partialStatistics = {}) {
    currentStatistics = normalizeStatistics({
      ...currentStatistics,
      ...partialStatistics
    });

    updateDOM();

    return getStatistics();
  }

  return {
    get html() {
      return render();
    },

    mount(target) {
      if (!target || typeof target.innerHTML === 'undefined') {
        throw new TypeError(
          'Learning Statistics membutuhkan elemen HTML sebagai container.'
        );
      }

      container = target;
      isDestroyed = false;

      updateDOM();

      return this;
    },

    getStatistics,

    setStatistics,

    updateStatistics,

    destroy() {
      if (container) {
        container.innerHTML = '';
      }

      container = null;
      isDestroyed = true;
    }
  };
}
