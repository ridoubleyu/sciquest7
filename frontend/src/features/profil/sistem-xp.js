/* =========================================================
   SCIQUEST 7
   XP SYSTEM
   File: src/features/profil/sistem-xp.js

   Mengatur sistem Experience Points (XP) dan level pengguna:
   - Total XP (kelipatan 100 XP per level secara default)
   - Level pengguna dan progres XP menuju level berikutnya
   - Penambahan XP via addXP(amount, reason) dan sinkronisasi via setXP()
   - Callback onChange({ ...xpData, reason }) untuk integrasi lanjutan

   API:
   createXPSystem({ xp, onChange })
   xpSystem.html
   xpSystem.mount(container)
   xpSystem.getXP()
   xpSystem.setXP(nextXP)
   xpSystem.addXP(amount, reason)
   xpSystem.destroy()
========================================================= */

const DEFAULT_XP_PER_LEVEL = 100;


/* =========================================================
   UTILITIES
========================================================= */

function toNumber(value, fallback = 0) {
  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}


function nonNegative(value, fallback = 0) {
  return Math.max(0, toNumber(value, fallback));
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


function formatIDNumber(value) {
  return nonNegative(value).toLocaleString('id-ID');
}


/* =========================================================
   NORMALIZATION
========================================================= */

function normalizeXP(data = {}) {
  const safeData = data && typeof data === 'object' ? data : {};
  const totalXP = nonNegative(safeData.totalXP);

  const derivedLevel =
    Math.floor(totalXP / DEFAULT_XP_PER_LEVEL) + 1;

  const level = Math.max(
    1,
    Math.floor(nonNegative(safeData.level, derivedLevel)) || 1
  );

  const nextLevelXP = Math.max(
    1,
    nonNegative(safeData.nextLevelXP, DEFAULT_XP_PER_LEVEL)
  );

  const currentLevelXP = Math.min(
    nextLevelXP,
    nonNegative(
      safeData.currentLevelXP,
      totalXP % DEFAULT_XP_PER_LEVEL
    )
  );

  const percentage = Math.min(
    100,
    Math.round((currentLevelXP / nextLevelXP) * 100)
  );

  return {
    available: safeData.available !== false,
    totalXP,
    level,
    currentLevelXP,
    nextLevelXP,
    percentage,
    remainingXP: Math.max(0, nextLevelXP - currentLevelXP)
  };
}


/* =========================================================
   TEMPLATE RENDERER
========================================================= */

function renderXPView(data, { leveledUp = false, lastReason = '' } = {}) {
  if (!data.available) {
    return `
      <section class="sq-profile-xp" aria-label="Sistem XP dan Level">
        <h2>Level Perjalananmu</h2>
        <p role="status">Informasi XP belum dapat dimuat dari server.</p>
      </section>
    `;
  }

  const nextLevel = data.level + 1;

  const progressText =
    data.remainingXP > 0
      ? `Kumpulkan ${formatIDNumber(data.remainingXP)} XP lagi untuk mencapai Level ${nextLevel}.`
      : `Selamat! Kamu telah mencapai target XP untuk naik ke Level ${nextLevel}.`;

  const levelUpBadge = leveledUp
    ? `
      <span class="sq-profile-xp-levelup-badge">
        ✦ Naik ke Level ${data.level}${lastReason ? ` · ${escapeHTML(lastReason)}` : ''}
      </span>
    `
    : '';

  return `
    <section class="sq-profile-xp" aria-label="Sistem XP dan Level">
      <div class="sq-profile-xp-heading">
        <div>
          <span class="sq-profile-eyebrow">
            EXPERIENCE POINTS
          </span>

          <h2>Level Perjalananmu</h2>

          <p>
            Kumpulkan XP dari aktivitas belajar dan terus tingkatkan
            pencapaianmu!
          </p>
        </div>

        <div class="sq-profile-xp-total" aria-label="Total XP ${formatIDNumber(data.totalXP)}">
          <span class="sq-profile-xp-total-icon" aria-hidden="true">✦</span>

          <div>
            <strong>${formatIDNumber(data.totalXP)}</strong>
            <span>Total XP</span>
          </div>
        </div>
      </div>

      <div class="sq-profile-xp-card">
        <div class="sq-profile-xp-level">
          <div class="sq-profile-xp-level-icon" aria-hidden="true">
            <span>✧</span>
          </div>

          <div class="sq-profile-xp-level-info">
            <div class="sq-profile-xp-level-kicker">
              <span>LEVEL SAAT INI</span>
              <span class="sq-profile-xp-tier-chip">
                TARGET LEVEL ${nextLevel}
              </span>
            </div>
            <strong>Level ${data.level}</strong>
            <p>Terus belajar untuk mencapai level berikutnya.</p>
            ${levelUpBadge}
          </div>

          <div class="sq-profile-xp-level-number" aria-hidden="true">
            ${data.level}
          </div>
        </div>

        <div class="sq-profile-xp-progress-heading">
          <span>Progres menuju Level ${nextLevel}</span>
          <strong>${data.percentage}%</strong>
        </div>

        <div
          class="sq-profile-xp-track"
          role="progressbar"
          aria-label="Progres menuju level berikutnya"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow="${data.percentage}"
        >
          <span style="width: ${data.percentage}%"></span>
        </div>

        <div class="sq-profile-xp-progress-footer">
          <span>
            ${formatIDNumber(data.currentLevelXP)} XP
          </span>

          <span>
            ${formatIDNumber(data.nextLevelXP)} XP
          </span>
        </div>

        <div class="sq-profile-xp-next">
          <span class="sq-profile-xp-next-icon" aria-hidden="true">✦</span>

          <p>
            ${escapeHTML(progressText)}
          </p>
        </div>
      </div>

      <div class="sq-profile-xp-note">
        <span aria-hidden="true">💡</span>
        <p>
          XP merupakan poin pengalaman yang diperoleh dari aktivitas
          pembelajaran di SciQuest 7 (ketentuan awal ${DEFAULT_XP_PER_LEVEL} XP per level).
        </p>
      </div>
    </section>
  `;
}


/* =========================================================
   COMPONENT FACTORY
========================================================= */

export function createXPSystem({
  xp = {},
  onChange = () => {}
} = {}) {
  const handleChange = typeof onChange === 'function' ? onChange : () => {};
  let currentXP = normalizeXP(xp);
  let container = null;
  let isDestroyed = false;
  let leveledUpFlag = false;
  let lastReasonText = '';

  function render() {
    return renderXPView(currentXP, {
      leveledUp: leveledUpFlag,
      lastReason: lastReasonText
    });
  }

  function updateDOM() {
    if (!container || isDestroyed) return;

    container.innerHTML = render();
  }

  function notifyChange(reason = 'update') {
    handleChange({
      ...currentXP,
      reason
    });
  }

  function getXP() {
    return { ...currentXP };
  }

  function setXP(nextXP = {}) {
    const previousLevel = currentXP.level;

    if (typeof nextXP === 'number') {
      currentXP = normalizeXP({
        totalXP: nonNegative(nextXP)
      });
    } else {
      currentXP = normalizeXP({
        ...currentXP,
        ...(nextXP && typeof nextXP === 'object' ? nextXP : {})
      });
    }

    leveledUpFlag = currentXP.level > previousLevel;
    lastReasonText = '';

    updateDOM();
    notifyChange('set');

    return getXP();
  }

  function addXP(amount, reason = 'Aktivitas belajar') {
    const points = toNumber(amount, 0);

    if (points <= 0) {
      return getXP();
    }

    const previousLevel = currentXP.level;
    const newTotalXP = currentXP.totalXP + points;

    // Sistem default: setiap 100 XP menaikkan satu level.
    // Perhitungan ini digunakan jika level tidak diberikan secara manual.
    currentXP = normalizeXP({
      totalXP: newTotalXP
    });

    leveledUpFlag = currentXP.level > previousLevel;
    lastReasonText = String(reason || 'Aktivitas belajar');

    updateDOM();
    notifyChange(reason);

    return getXP();
  }

  return {
    get html() {
      return render();
    },

    mount(target) {
      if (!target || typeof target.innerHTML === 'undefined') {
        throw new TypeError(
          'XP System membutuhkan elemen HTML sebagai container.'
        );
      }

      container = target;
      isDestroyed = false;

      updateDOM();

      return this;
    },

    getXP,

    setXP,

    addXP,

    destroy() {
      if (container) {
        container.innerHTML = '';
      }

      container = null;
      isDestroyed = true;
      leveledUpFlag = false;
      lastReasonText = '';
    }
  };
}
