/* =========================================================
   SCIQUEST 7
   PROGRESS SUMMARY
   File: src/features/profil/ringkasan-progres.js

   Menampilkan ringkasan perkembangan belajar:
- Persentase penyelesaian materi
- Jumlah materi yang selesai
- Jumlah pelajaran yang telah diselesaikan
- Progres masing-masing dari 3 materi SciQuest 7

   API:
   createProgressSummary({ progress })
   summary.html
   summary.mount(container)
   summary.getProgress()
   summary.setProgress(nextProgress)
   summary.destroy()
========================================================= */

const MATERIALS = [
  {
    id: 'zat-dan-perubahannya',
    chapterId: 1,
    code: '01',
    name: 'Zat dan Perubahannya',
    theme: 'zat',
    icon: '❄',
    description: 'Mengenal zat, sifat, dan perubahan wujudnya.'
  },
  {
    id: 'klasifikasi-makhluk-hidup',
    chapterId: 2,
    code: '02',
    name: 'Klasifikasi Makhluk Hidup',
    theme: 'klasifikasi',
    icon: '🌿',
    description: 'Mengenali ciri dan pengelompokan organisme.'
  },
  {
    id: 'ekologi-dan-keanekaragaman-hayati',
    chapterId: 3,
    code: '03',
    name: 'Ekologi dan Keanekaragaman Hayati',
    theme: 'ekologi',
    icon: '🌳',
    description: 'Memahami hubungan antarmakhluk hidup dan lingkungannya.'
  }
];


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
      "'": '&#039;'
    };

    return entities[character];
  });
}


function toNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}


function clampPercentage(value) {
  return Math.min(100, Math.max(0, toNumber(value)));
}


/* =========================================================
   NORMALIZATION
========================================================= */

function getMaterialProgress(progress, material) {
  const source =
    progress?.materialProgress ??
    progress?.materials ??
    progress?.progressByMaterial ??
    {};

  let item = null;

  if (Array.isArray(source)) {
    item = source.find((entry) => {
      return (
        entry?.id === material.id ||
        entry?.materialId === material.id ||
        entry?.slug === material.id ||
        Number(
          entry?.chapterId ?? entry?.chapter_id
        ) === material.chapterId
      );
    });
  } else if (
    source &&
    typeof source === 'object'
  ) {
    item =
      source[material.id] ||
      source[String(material.chapterId)] ||
      null;
  }

  const completedLessons = Math.max(
    0,
    toNumber(
      item?.completedLessons ??
      item?.completedSubchapters ??
      item?.lessonsCompleted,
      0
    )
  );

  const totalLessons = Math.max(
    0,
    toNumber(
      item?.totalLessons ??
      item?.totalSubchapters ??
      item?.lessonCount ??
      item?.total,
      0
    )
  );

  const isCompleted =
    item?.isCompleted === true ||
    item?.completed === true ||
    Number(item?.is_completed) === 1 ||
    (
      totalLessons > 0 &&
      completedLessons >= totalLessons
    );

  const rawPercentage =
    item?.percentage ??
    item?.progressPercentage ??
    item?.completionPercentage ??
    item?.progress;

  const percentage = Math.round(
    clampPercentage(
      rawPercentage !== undefined &&
      rawPercentage !== null
        ? rawPercentage
        : totalLessons > 0
          ? (completedLessons / totalLessons) * 100
          : 0
    )
  );

  return {
    percentage: isCompleted ? 100 : percentage,
    completedLessons: isCompleted && totalLessons > 0
      ? totalLessons
      : completedLessons,
    totalLessons,
    isCompleted
  };
}


function formatLessonProgress(item) {
  if (item.totalLessons > 0) {
    return `${item.completedLessons} dari ${item.totalLessons} pelajaran selesai`;
  }

  if (item.completedLessons > 0) {
    return `${item.completedLessons} pelajaran selesai`;
  }

  return 'Jumlah pelajaran belum tersedia';
}


function getProgressSnapshot(progress = {}) {
  const safeProgress =
    progress && typeof progress === 'object'
      ? progress
      : {};

  const materials = MATERIALS.map((material) => ({
    ...material,
    ...getMaterialProgress(safeProgress, material)
  }));

  const derivedCompletedMaterials = materials.filter(
    (material) => material.isCompleted
  ).length;

  const derivedCompletedLessons = materials.reduce(
    (total, material) =>
      total + material.completedLessons,
    0
  );

  const derivedTotalLessons = materials.reduce(
    (total, material) =>
      total + material.totalLessons,
    0
  );

  const completedMaterials = Math.min(
    MATERIALS.length,
    Math.max(
      0,
      toNumber(
        safeProgress.completedMaterials,
        derivedCompletedMaterials
      )
    )
  );

  const completedLessons = Math.max(
    0,
    toNumber(
      safeProgress.completedLessons,
      derivedCompletedLessons
    )
  );

  const totalLessons = Math.max(
    0,
    toNumber(
      safeProgress.totalLessons,
      derivedTotalLessons
    )
  );

  const calculatedPercentage = totalLessons > 0
    ? Math.round(
        (completedLessons / totalLessons) * 100
      )
    : 0;

  const completionPercentage = Math.round(
    clampPercentage(
      safeProgress.completionPercentage ??
      calculatedPercentage
    )
  );

  return {
    materials,

    completedMaterials,

    totalMaterials: MATERIALS.length,

    completedLessons,

    totalLessons,

    completionPercentage
  };
}


/* =========================================================
   TEMPLATE RENDERERS
========================================================= */

function renderMaterialCard(material) {
  const percentage = material.percentage;
  const lessonText = formatLessonProgress(material);

  const status = material.isCompleted
    ? 'Selesai'
    : percentage > 0
      ? 'Sedang dipelajari'
      : 'Belum dimulai';

  const statusClass = material.isCompleted
    ? 'is-completed'
    : percentage > 0
      ? 'is-learning'
      : 'is-not-started';

  const lessonRatio =
    material.totalLessons > 0
      ? Math.round(
          clampPercentage(
            (material.completedLessons / material.totalLessons) * 100
          )
        )
      : null;

  return `
    <article
      class="sq-profile-progress-material sq-profile-progress-material--${escapeHTML(material.theme)}"
      aria-label="Progres ${escapeHTML(material.name)}"
    >
      <div class="sq-profile-progress-material-top">
        <div class="sq-profile-progress-material-icon" aria-hidden="true">
          ${material.icon}
        </div>

        <div class="sq-profile-progress-material-badges">
          <span class="sq-profile-progress-material-code">
            #${escapeHTML(material.code)}
          </span>

          <span class="sq-profile-progress-status ${statusClass}">
            ${escapeHTML(status)}
          </span>
        </div>
      </div>

      <div class="sq-profile-progress-material-info">
        <h3>${escapeHTML(material.name)}</h3>
        <p>${escapeHTML(material.description)}</p>
      </div>

      <div class="sq-profile-progress-material-value">
        <span>Progres belajar</span>
        <strong>${percentage}%</strong>
      </div>

      <div
        class="sq-profile-progress-track"
        role="progressbar"
        aria-label="Progres ${escapeHTML(material.name)}"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${percentage}"
      >
        <span
          class="sq-profile-progress-fill"
          style="width: ${percentage}%"
        ></span>
      </div>

      <div class="sq-profile-progress-material-footer">
        <span>${escapeHTML(lessonText)}</span>
        ${
          lessonRatio !== null
            ? `<small class="sq-profile-progress-lesson-ratio">${lessonRatio}% pelajaran</small>`
            : ''
        }
      </div>
    </article>
  `;
}


function renderSummaryItems(snapshot, lessonSummary) {
  const items = [
    {
      icon: '📚',
      value: `${snapshot.completedMaterials}/${snapshot.totalMaterials}`,
      label: 'Materi selesai',
      ariaLabel: `Materi selesai ${snapshot.completedMaterials} dari ${snapshot.totalMaterials}`
    },
    {
      icon: '✦',
      value: lessonSummary,
      label: 'Pelajaran diselesaikan',
      ariaLabel: `Pelajaran diselesaikan ${lessonSummary}`
    },
    {
      icon: '🎯',
      value: `${snapshot.completionPercentage}%`,
      label: 'Pencapaian belajar',
      ariaLabel: `Pencapaian belajar ${snapshot.completionPercentage}%`
    }
  ];

  return items
    .map(
      (item) => `
        <div
          class="sq-profile-progress-summary-item"
          aria-label="${escapeHTML(item.ariaLabel)}"
        >
          <span class="sq-profile-progress-summary-icon" aria-hidden="true">
            ${item.icon}
          </span>
          <div>
            <strong>${escapeHTML(item.value)}</strong>
            <span>${escapeHTML(item.label)}</span>
          </div>
        </div>
      `
    )
    .join('');
}


/* =========================================================
   COMPONENT FACTORY
========================================================= */

export function createProgressSummary({ progress = {} } = {}) {
  let currentProgress = progress;
  let container = null;
  let isDestroyed = false;

  function render() {
    const snapshot = getProgressSnapshot(currentProgress);

    const lessonSummary =
      snapshot.totalLessons > 0
        ? `${snapshot.completedLessons} / ${snapshot.totalLessons}`
        : 'Belum tersedia';

    return `
      <section class="sq-profile-progress">
        <div class="sq-profile-progress-heading">
          <div>
            <span class="sq-profile-eyebrow">YOUR LEARNING JOURNEY</span>
            <h2>Ringkasan Progres</h2>
            <p>
              Lihat sejauh mana perjalanan belajarmu di SciQuest 7.
            </p>
          </div>

          <div class="sq-profile-progress-overall">
            <span class="sq-profile-progress-overall-label">
              Total progres
            </span>

            <strong>${snapshot.completionPercentage}%</strong>

            <div
              class="sq-profile-progress-overall-track"
              role="progressbar"
              aria-label="Total progres belajar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${snapshot.completionPercentage}"
            >
              <span
                style="width: ${snapshot.completionPercentage}%"
              ></span>
            </div>
          </div>
        </div>

        <div class="sq-profile-progress-summary">
          ${renderSummaryItems(snapshot, lessonSummary)}
        </div>

        <div class="sq-profile-progress-list-heading">
          <div>
            <h3>Perjalanan Setiap Materi</h3>
            <p>Perkembangan belajar berdasarkan materi IPA kelas VII.</p>
          </div>

          <span class="sq-profile-progress-count">
            ${snapshot.totalMaterials} materi
          </span>
        </div>

        <div class="sq-profile-progress-materials">
          ${snapshot.materials.map(renderMaterialCard).join('')}
        </div>
      </section>
    `;
  }

  function updateDOM() {
    if (!container || isDestroyed) return;

    container.innerHTML = render();
  }

  return {
    get html() {
      return render();
    },

    mount(target) {
      if (!target || typeof target.innerHTML === 'undefined') {
        throw new TypeError(
          'Progress Summary membutuhkan elemen HTML sebagai container.'
        );
      }

      container = target;
      isDestroyed = false;

      updateDOM();

      return this;
    },

    getProgress() {
      return getProgressSnapshot(currentProgress);
    },

    setProgress(nextProgress = {}) {
      currentProgress = nextProgress;
      updateDOM();

      return this.getProgress();
    },

    destroy() {
      if (container) {
        container.innerHTML = '';
      }

      container = null;
      isDestroyed = true;
    }
  };
}