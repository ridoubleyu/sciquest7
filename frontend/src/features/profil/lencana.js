/* =========================================================
   SCIQUEST 7
   BADGE COLLECTION
   File: src/features/profil/lencana.js

   Menampilkan koleksi lencana pencapaian SciQuest 7:
- Daftar lencana bawaan atau data dari aplikasi
- Status lencana terbuka vs belum terbuka
- Nama, kategori, deskripsi, dan syarat pencapaian
- Ringkasan jumlah lencana terbuka, terkunci, dan persentase
- Pembaruan via setBadges(), unlockBadge(), dan setUnlockedBadges()

   API:
   createBadgeCollection({ badges, unlockedBadgeIds, progress })
   collection.html
   collection.mount(container)
   collection.getBadges()
   collection.getSummary()
   collection.setBadges(nextBadges)
   collection.unlockBadge(badgeId)
   collection.setUnlockedBadges(ids)
   collection.destroy()
========================================================= */

import badgeCurious from '../../assets/images/badges/badge-curious-mind.webp';
import badgeEco from '../../assets/images/badges/badge-eco-observer.webp';
import badgeFirst from '../../assets/images/badges/badge-first-explorer.webp';
import badgeMaterial from '../../assets/images/badges/badge-material-master.webp';
import badgeQuiz from '../../assets/images/badges/badge-quiz-champion.webp';
import badgeScience from '../../assets/images/badges/badge-science-achiever.webp';

const BADGE_ASSETS = {
  'first-step': badgeFirst,
  'material-explorer': badgeMaterial,
  'science-explorer': badgeScience,
  'quiz-starter': badgeCurious,
  'quiz-master': badgeQuiz,
  'xp-collector': badgeEco,
};

const BADGE_CATALOG = [
  {
    id: 'first-step',
    name: 'Langkah Pertama',
    icon: '🌟',
    category: 'Eksplorasi',
    description: 'Memulai perjalanan belajar di SciQuest 7.',
    requirement: 'Selesaikan bagian pertama dari salah satu materi IPA.'
  },
  {
    id: 'material-explorer',
    name: 'Penjelajah Materi',
    icon: '📚',
    category: 'Eksplorasi',
    description: 'Berhasil menyelesaikan satu materi pembelajaran.',
    requirement: 'Selesaikan satu materi pembelajaran.'
  },
  {
    id: 'science-explorer',
    name: 'Ilmuwan Muda',
    icon: '🔬',
    category: 'Eksplorasi',
    description: 'Menyelesaikan seluruh materi IPA kelas VII.',
    requirement: 'Selesaikan ketiga materi pembelajaran.'
  },
  {
    id: 'quiz-starter',
    name: 'Quiz Starter',
    icon: '✏️',
    category: 'Kuis',
    description: 'Lulus kuis pertamamu dan buktikan pemahamanmu.',
    requirement: 'Lulus setidaknya satu kuis.'
  },
  {
    id: 'quiz-master',
    name: 'Quiz Master',
    icon: '🏆',
    category: 'Kuis',
    description: 'Mendapatkan nilai sempurna dalam kuis.',
    requirement: 'Dapatkan nilai 100% pada satu kuis.'
  },
  {
    id: 'xp-collector',
    name: 'Pengumpul XP',
    icon: '💎',
    category: 'Pencapaian',
    description: 'Mengumpulkan pengalaman dari aktivitas belajar.',
    requirement: 'Kumpulkan total 100 XP.'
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


function toArray(value) {
  return Array.isArray(value) ? value : [];
}


function toNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) ? Math.max(0, number) : fallback;
}


export function getProgressBadgeIds(progress) {
  if (!progress || typeof progress !== 'object') {
    return [];
  }

  const earned = [];
  const materials = Array.isArray(progress.materialProgress)
    ? progress.materialProgress
    : Array.isArray(progress.materials)
      ? progress.materials
      : [];

  const completedLessons = toNumber(
    progress.completedLessons ?? progress.completedSubchapters,
    0
  );
  const completionPercentage = toNumber(progress.completionPercentage, 0);

  const hasStartedAnyMaterial =
    completedLessons > 0 ||
    completionPercentage > 0 ||
    materials.some((item) => {
      return (
        toNumber(item?.completedLessons ?? item?.completedSubchapters, 0) > 0 ||
        toNumber(item?.percentage ?? item?.progressPercent ?? item?.progress, 0) > 0 ||
        item?.completed === true ||
        item?.isCompleted === true
      );
    });

  if (hasStartedAnyMaterial) {
    earned.push('first-step');
  }

  const completedMaterialsCount = materials.filter((item) => {
    const total = toNumber(item?.totalLessons ?? item?.totalSubchapters, 0);
    const done = toNumber(item?.completedLessons ?? item?.completedSubchapters, 0);
    const pct = toNumber(item?.percentage ?? item?.progressPercent ?? item?.progress, 0);

    return (
      item?.completed === true ||
      item?.isCompleted === true ||
      pct >= 100 ||
      (total > 0 && done >= total)
    );
  }).length;

  const totalMaterials = toNumber(progress.totalMaterials, materials.length);
  const completedMaterials = Math.max(
    toNumber(progress.completedMaterials, 0),
    completedMaterialsCount
  );

  if (completedMaterials >= 1) {
    earned.push('material-explorer');
  }

  if (completedMaterials >= totalMaterials && totalMaterials > 0) {
    earned.push('science-explorer');
  }

  const statistics = progress.statistics && typeof progress.statistics === 'object'
    ? progress.statistics
    : {};
  const totalXP = toNumber(progress.totalXP, 0);
  if (toNumber(statistics.completedQuizzes, 0) > 0) earned.push('quiz-starter');
  if (toNumber(statistics.highestQuizScore, 0) >= 100) earned.push('quiz-master');
  if (totalXP >= 100) earned.push('xp-collector');

  return earned;
}


/* =========================================================
   NORMALIZATION
========================================================= */

function normalizeBadge(badge, unlockedBadgeIds = []) {
  const safeBadge = badge && typeof badge === 'object' ? badge : {};
  const id = String(safeBadge.id ?? '');
  const isUnlockedById = id !== '' && unlockedBadgeIds.includes(id);

  return {
    id,
    name: safeBadge.name || 'Lencana',
    icon: safeBadge.icon || '🏅',
    category: safeBadge.category || 'Pencapaian',
    description: safeBadge.description || 'Lencana pencapaian SciQuest 7.',
    requirement: safeBadge.requirement || 'Selesaikan tantangan pembelajaran.',
    unlocked: Boolean(
      safeBadge.unlocked ||
      safeBadge.isUnlocked ||
      isUnlockedById
    ),
    unlockedAt: safeBadge.unlockedAt || null
  };
}


function normalizeBadgeCollection(badges, unlockedBadgeIds) {
  const sourceBadges = toArray(badges);

  // Gunakan katalog bawaan jika data lencana dari aplikasi belum tersedia.
  const catalog = sourceBadges.length > 0
    ? sourceBadges
    : BADGE_CATALOG;

  return catalog.map((badge) => normalizeBadge(badge, unlockedBadgeIds));
}


function getUniqueCategories(badges) {
  const categories = ['Semua'];

  badges.forEach((badge) => {
    const label = String(badge.category || 'Pencapaian');
    if (!categories.includes(label)) {
      categories.push(label);
    }
  });

  return categories;
}


/* =========================================================
   TEMPLATE RENDERERS
========================================================= */

function renderFilterBar(badges, activeCategory) {
  const categories = getUniqueCategories(badges);

  return `
    <div
      class="sq-profile-badges-filter"
      role="group"
      aria-label="Filter kategori lencana"
    >
      ${categories
        .map((category) => {
          const isActive = category === activeCategory;
          const count =
            category === 'Semua'
              ? badges.length
              : badges.filter((item) => item.category === category).length;

          return `
            <button
              type="button"
              class="sq-profile-badges-filter-btn ${isActive ? 'is-active' : ''}"
              data-badge-category="${escapeHTML(category)}"
              aria-pressed="${isActive ? 'true' : 'false'}"
            >
              <span>${escapeHTML(category)}</span>
              <small>${count}</small>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}


function renderBadgeCard(badge, index, activeCategory) {
  const statusClass = badge.unlocked
    ? 'is-unlocked'
    : 'is-locked';

  const statusText = badge.unlocked
    ? 'Terbuka'
    : 'Belum terbuka';

  const isHidden =
    activeCategory !== 'Semua' && badge.category !== activeCategory;

  const badgeIndex = String(index + 1).padStart(2, '0');

  return `
    <article
      class="sq-profile-badge-card ${statusClass}"
      data-badge-id="${escapeHTML(badge.id)}"
      data-badge-category="${escapeHTML(badge.category)}"
      aria-label="${escapeHTML(badge.name)}, ${statusText}"
      ${isHidden ? 'hidden' : ''}
    >
      <div class="sq-profile-badge-icon-wrapper">
        <span class="sq-profile-badge-index">#${badgeIndex}</span>

        <img class="sq-profile-badge-image" src="${BADGE_ASSETS[badge.id] || badgeFirst}" alt="Ilustrasi lencana ${escapeHTML(badge.name)}" loading="lazy" />

        ${
          badge.unlocked
            ? '<span class="sq-profile-badge-check" aria-label="Lencana diperoleh">✓</span>'
            : '<span class="sq-profile-badge-lock" aria-label="Lencana terkunci">🔒</span>'
        }
      </div>

      <div class="sq-profile-badge-info">
        <span class="sq-profile-badge-category">
          ${escapeHTML(badge.category)}
        </span>

        <h3>${escapeHTML(badge.name)}</h3>

        <p>${escapeHTML(badge.description)}</p>
      </div>

      <div class="sq-profile-badge-footer">
        <span class="sq-profile-badge-status ${statusClass}">
          ${statusText}
        </span>
      </div>

      <div class="sq-profile-badge-requirement">
        <span>Syarat pencapaian</span>
        <p>${escapeHTML(badge.requirement)}</p>
      </div>
    </article>
  `;
}


/* =========================================================
   COMPONENT FACTORY
========================================================= */

export function createBadgeCollection({
  badges = [],
  unlockedBadgeIds = [],
  progress = {},
  available = true
} = {}) {
  const initialUnlocked = Array.from(
    new Set([
      ...toArray(unlockedBadgeIds).map(String),
      ...getProgressBadgeIds(progress)
    ])
  );

  let currentUnlockedIds = initialUnlocked;

  let currentBadges = normalizeBadgeCollection(
    badges,
    currentUnlockedIds
  );

  let activeCategory = 'Semua';
  let container = null;
  let isDestroyed = false;
  let handleClick = null;

  function syncUnlockedIdsFromBadges() {
    const unlockedFromBadges = currentBadges
      .filter((badge) => badge.unlocked && badge.id)
      .map((badge) => badge.id);

    currentUnlockedIds = Array.from(
      new Set([...currentUnlockedIds, ...unlockedFromBadges])
    );
  }

  syncUnlockedIdsFromBadges();

  function getSummary() {
    const total = currentBadges.length;

    const unlocked = currentBadges.filter(
      (badge) => badge.unlocked
    ).length;

    return {
      total,
      unlocked,
      locked: total - unlocked,
      percentage: total > 0
        ? Math.round((unlocked / total) * 100)
        : 0
    };
  }

  function render() {
    if (!available) {
      return `
        <section class="sq-profile-badges" aria-label="Koleksi Lencana">
          <h2>Koleksi Lencana</h2>
          <p role="status">Status pencapaian belum dapat dipastikan karena data progres atau statistik belum tersedia.</p>
        </section>
      `;
    }

    const summary = getSummary();
    const availableCategories = getUniqueCategories(currentBadges);

    if (!availableCategories.includes(activeCategory)) {
      activeCategory = 'Semua';
    }

    return `
      <section class="sq-profile-badges" aria-label="Koleksi Lencana">
        <div class="sq-profile-badges-heading">
          <div>
            <span class="sq-profile-eyebrow">
              ACHIEVEMENT COLLECTION
            </span>

            <h2>Koleksi Lencana</h2>

            <p>
              Kumpulkan berbagai lencana melalui perjalanan belajarmu.
              Setiap pencapaian memiliki cerita tersendiri!
            </p>
          </div>

          <div class="sq-profile-badges-counter">
            <span class="sq-profile-badges-counter-icon" aria-hidden="true">🏅</span>

            <div>
              <strong>
                ${summary.unlocked}/${summary.total}
              </strong>
              <span>Lencana diperoleh</span>
            </div>
          </div>
        </div>

        <div class="sq-profile-badges-progress">
          <div class="sq-profile-badges-progress-label">
            <span>Koleksi lencana</span>
            <strong>${summary.percentage}%</strong>
          </div>

          <div
            class="sq-profile-badges-progress-track"
            role="progressbar"
            aria-label="Progres koleksi lencana"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="${summary.percentage}"
          >
            <span style="width: ${summary.percentage}%"></span>
          </div>

          <p>
            ${
              summary.locked > 0
                ? `Masih ada ${summary.locked} lencana yang bisa kamu peroleh.`
                : 'Hebat! Semua lencana telah berhasil diperoleh.'
            }
          </p>
        </div>

        ${renderFilterBar(currentBadges, activeCategory)}

        <div class="sq-profile-badges-grid">
          ${currentBadges
            .map((badge, index) => renderBadgeCard(badge, index, activeCategory))
            .join('')}
        </div>
      </section>
    `;
  }

  function bindEvents() {
    if (!container) return;

    if (handleClick) {
      container.removeEventListener('click', handleClick);
    }

    handleClick = (event) => {
      const button = event.target.closest('[data-badge-category]');
      if (!button || !container.contains(button)) return;

      const nextCategory = button.getAttribute('data-badge-category');
      if (!nextCategory || nextCategory === activeCategory) return;

      activeCategory = nextCategory;
      updateDOM();
    };

    container.addEventListener('click', handleClick);
  }

  function updateDOM() {
    if (!container || isDestroyed) return;

    container.innerHTML = render();
    bindEvents();
  }

  function getBadges() {
    return currentBadges.map((badge) => ({ ...badge }));
  }

  function setBadges(nextBadges = []) {
    currentBadges = normalizeBadgeCollection(
      nextBadges,
      currentUnlockedIds
    );
    syncUnlockedIdsFromBadges();

    updateDOM();

    return getBadges();
  }

  function unlockBadge(badgeId) {
    const targetId = String(badgeId ?? '');
    const badge = currentBadges.find(
      (item) => item.id === targetId
    );

    if (!badge || badge.unlocked) {
      return false;
    }

    badge.unlocked = true;

    if (targetId && !currentUnlockedIds.includes(targetId)) {
      currentUnlockedIds.push(targetId);
    }

    updateDOM();

    return true;
  }

  function setUnlockedBadges(ids = []) {
    currentUnlockedIds = toArray(ids).map(String);

    currentBadges = currentBadges.map((badge) => ({
      ...badge,
      unlocked: currentUnlockedIds.includes(badge.id)
    }));

    updateDOM();

    return getSummary();
  }

  return {
    get html() {
      return render();
    },

    mount(target) {
      if (!target || typeof target.innerHTML === 'undefined') {
        throw new TypeError(
          'Badge Collection membutuhkan elemen HTML sebagai container.'
        );
      }

      container = target;
      isDestroyed = false;

      updateDOM();

      return this;
    },

    getBadges,

    getSummary,

    setBadges,

    unlockBadge,

    setUnlockedBadges,

    destroy() {
      if (container && handleClick) {
        container.removeEventListener('click', handleClick);
      }

      if (container) {
        container.innerHTML = '';
      }

      handleClick = null;
      container = null;
      isDestroyed = true;
    }
  };
}
