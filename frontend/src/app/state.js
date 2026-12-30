/* =========================================================
   SCIQUEST 7
   GLOBAL APPLICATION STATE MANAGEMENT

   State Modules:
1. Application
2. Authentication & User
3. Navigation & World Sync
4. Learning Progress
5. Gamification, Level & XP
6. User Interface & Auto-Dismiss Notifications
7. State Subscription & Lifecycle

   Catatan:
   State ini dikelola sementara di memori browser.
   Database dan backend tetap menjadi sumber data utama.
========================================================= */

/* =========================================================
1. APPLICATION CONSTANTS & WORLD MAPPING
========================================================= */

const APP_NAME = 'SciQuest 7';

const VALID_ROLES = Object.freeze([
  'student',
  'teacher',
  'admin',
]);

const ROLE_LABELS = Object.freeze({
  student: 'Siswa',
  teacher: 'Guru',
  admin: 'Admin',
});

const VALID_MATERIALS = Object.freeze([
  'zat-dan-perubahannya',
  'klasifikasi-makhluk-hidup',
  'ekologi-dan-keanekaragaman-hayati',
]);

const MATERIAL_WORLD_MAP = Object.freeze({
  'zat-dan-perubahannya': 'matter-lab',
  'klasifikasi-makhluk-hidup': 'biology-archive',
  'ekologi-dan-keanekaragaman-hayati': 'ecology-universe',
});

const CHAPTER_MATERIAL_MAP = Object.freeze({
  1: 'zat-dan-perubahannya',
  2: 'klasifikasi-makhluk-hidup',
  3: 'ekologi-dan-keanekaragaman-hayati',
});

const XP_PER_LEVEL = 100;

/* =========================================================
02. INITIAL STATE
========================================================= */

function createInitialState() {
  return {
    // Application information
    app: {
      name: APP_NAME,
      language: 'id',
      initialized: true,
    },

    // Authentication and user information
    auth: {
      mode: 'guest',
      status: 'loading',
      isAuthenticated: false,
      user: null,
      error: null,
    },

    // Current navigation & world atmosphere information
    navigation: {
      currentPath: '/',
      currentPage: 'home',
      activeSection: 'home',
      world: 'hub',
    },

    // Learning information
    learning: {
      activeMaterial: null,
      activeChapterId: null,
      activeSubchapterId: null,
      completedSubchapters: [],
      progressByMaterial: {},
      progressLoaded: false,
      interactionCount: 0,
    },

    // Gamification information
    gamification: {
      totalXp: 0,
      transactions: [],
    },

    // Interface information
    ui: {
      isLoading: false,
      isMobileMenuOpen: false,
      activeModal: null,
      notifications: [],
    },
  };
}

/* =========================================================
03. STATE UTILITIES
========================================================= */

// Create a safe copy of the current state.
function cloneState(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }

  return JSON.parse(JSON.stringify(value));
}

// Normalize numeric values.
function normalizeNonNegativeNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return 0;
  }

  return number;
}

// Validate material identifier.
function validateMaterial(materialId) {
  if (
    typeof materialId !== 'string' ||
    !VALID_MATERIALS.includes(materialId)
  ) {
    throw new Error('SciQuest 7: Identitas materi tidak valid.');
  }

  return materialId;
}

function resolveWorldForRoute(routeId, materialId) {
  if (materialId && MATERIAL_WORLD_MAP[materialId]) {
    return MATERIAL_WORLD_MAP[materialId];
  }
  if (routeId === 'zat') return 'matter-lab';
  if (routeId === 'klasifikasi') return 'biology-archive';
  if (routeId === 'ekologi') return 'ecology-universe';
  return 'hub';
}

function dispatchWorldSync(worldKey, source = 'state') {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-world', worldKey);
  }

  if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
    window.dispatchEvent(
      new CustomEvent('sciquest:world-change', {
        detail: { world: worldKey, source },
      })
    );
  }
}

/* =========================================================
04. APPLICATION STATE FACTORY
========================================================= */

export function createAppState() {
  let currentState = createInitialState();

  const listeners = new Set();
  const notificationTimers = new Map();

  function clearAllNotificationTimers() {
    notificationTimers.forEach((timerId) => {
      clearTimeout(timerId);
    });
    notificationTimers.clear();
  }

  /* =======================================================
     STATE READER
  ======================================================= */

  function getState() {
    return cloneState(currentState);
  }

  /* =======================================================
     STATE NOTIFICATION
  ======================================================= */

  function notify(meta = {}) {
    const snapshot = getState();

    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      window.dispatchEvent(
        new CustomEvent('sciquest:statechange', {
          detail: { state: snapshot, meta },
        })
      );
    }

    listeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch (error) {
        console.error('SciQuest 7: State listener error.', error);
      }
    });
  }

  /* =======================================================
     UPDATE STATE SECTION
  ======================================================= */

  function updateSection(section, updates, meta = {}) {
    if (!Object.prototype.hasOwnProperty.call(currentState, section)) {
      throw new Error(
        `SciQuest 7: State section "${section}" tidak ditemukan.`
      );
    }

    currentState = {
      ...currentState,
      [section]: {
        ...currentState[section],
        ...updates,
      },
    };

    notify({ section, ...meta });

    return getState();
  }

  /* =======================================================
05. AUTHENTICATION ACTIONS
  ======================================================= */

  function setUser(user) {
    if (!user || typeof user !== 'object') {
      throw new TypeError('SciQuest 7: Data pengguna tidak valid.');
    }

    const role = user.role;

    if (!VALID_ROLES.includes(role)) {
      throw new Error('SciQuest 7: Role pengguna tidak dikenali.');
    }

    // Normalize user data from backend.
    const normalizedUser = {
      id: user.id ?? user.user_id ?? null,
      name:
        user.name ??
        user.full_name ??
        user.username ??
        'Pengguna SciQuest',
      email: user.email ?? null,
      role,
      totalXp: normalizeNonNegativeNumber(
        user.totalXp ?? user.total_xp ?? 0
      ),
      avatarUrl: user.avatarUrl ?? user.avatar_url ?? null,
    };

    const previousUserId = currentState.auth.user?.id ?? null;
    const nextUserId = normalizedUser.id;

    const accountChanged =
      previousUserId !== null &&
      String(previousUserId) !== String(nextUserId);

    // Update authentication information without retaining another user's progress/XP.
    currentState = {
      ...currentState,
      auth: {
        mode: 'authenticated',
        status: 'authenticated',
        isAuthenticated: true,
        user: normalizedUser,
        error: null,
      },
      learning: accountChanged
        ? {
            ...currentState.learning,
            completedSubchapters: [],
            progressByMaterial: {},
            progressLoaded: false,
          }
        : currentState.learning,
      gamification: {
        totalXp: normalizedUser.totalXp,
        transactions: accountChanged
          ? []
          : currentState.gamification.transactions,
      },
    };

    notify({ section: 'auth' });

    return getState();
  }

  // Guest access without retaining another user's data.
  function setGuest() {
    currentState = {
      ...currentState,
      auth: {
        mode: 'guest',
        status: 'unauthenticated',
        isAuthenticated: false,
        user: null,
        error: null,
      },
      learning: {
        ...currentState.learning,
        completedSubchapters: [],
        progressByMaterial: {},
        progressLoaded: false,
      },
      gamification: {
        totalXp: 0,
        transactions: [],
      },
    };

    notify({ section: 'auth' });

    return getState();
  }

  function setAuthUnavailable(message = 'Sesi belum dapat diverifikasi.') {
    currentState = {
      ...currentState,
      auth: {
        mode: 'guest',
        status: 'unavailable',
        isAuthenticated: false,
        user: null,
        error: String(message),
      },
      learning: {
        ...currentState.learning,
        completedSubchapters: [],
        progressByMaterial: {},
        progressLoaded: false,
      },
      gamification: { totalXp: 0, transactions: [] },
    };
    notify({ section: 'auth', unavailable: true });
    return getState();
  }

  function isAuthenticated() {
    return currentState.auth.isAuthenticated;
  }

  function getCurrentUser() {
    return currentState.auth.user ? { ...currentState.auth.user } : null;
  }

  function getUserRole() {
    return currentState.auth.user?.role ?? 'guest';
  }

  function getUserRoleLabel() {
    const role = getUserRole();
    return ROLE_LABELS[role] ?? 'Tamu';
  }

  /* =======================================================
06. NAVIGATION & WORLD ACTIONS
  ======================================================= */

  function setActiveRoute(route) {
    if (!route || typeof route !== 'object') {
      throw new TypeError('SciQuest 7: Informasi route tidak valid.');
    }

    const pageId = route.id ?? 'home';
    const nextWorld =
      route.world ||
      resolveWorldForRoute(pageId, currentState.learning.activeMaterial);

    const updated = updateSection('navigation', {
      currentPath: route.path ?? '/',
      currentPage: pageId,
      activeSection: route.section ?? 'home',
      world: nextWorld,
    });

    dispatchWorldSync(nextWorld, 'route');

    return updated;
  }

  function getActiveRoute() {
    return {
      ...currentState.navigation,
    };
  }

  /* =======================================================
07. LEARNING ACTIONS & PROGRESS HELPERS
  ======================================================= */

  function setActiveMaterial(materialId) {
    if (materialId === null) {
      const updated = updateSection('learning', {
        activeMaterial: null,
        activeChapterId: null,
        activeSubchapterId: null,
      });

      const fallbackWorld = resolveWorldForRoute(
        currentState.navigation.currentPage,
        null
      );

      updateSection('navigation', {
        world: fallbackWorld,
      });

      dispatchWorldSync(fallbackWorld, 'material-clear');

      return updated;
    }

    validateMaterial(materialId);

    const existingProgress =
      currentState.learning.progressByMaterial[materialId];

    const nextProgressByMaterial = {
      ...currentState.learning.progressByMaterial,
      [materialId]: {
        ...(existingProgress || {}),
        percentage: existingProgress?.percentage ?? 0,
        visited: true,
      },
    };

    const updated = updateSection('learning', {
      activeMaterial: materialId,
      activeChapterId: null,
      activeSubchapterId: null,
      progressByMaterial: nextProgressByMaterial,
      interactionCount: currentState.learning.interactionCount + 1,
    });

    const nextWorld = MATERIAL_WORLD_MAP[materialId] || 'hub';

    currentState = {
      ...currentState,
      navigation: {
        ...currentState.navigation,
        world: nextWorld,
      },
    };

    dispatchWorldSync(nextWorld, 'material');

    return updated;
  }

  function setActiveChapter(chapterId) {
    return updateSection('learning', {
      activeChapterId: chapterId,
      activeSubchapterId: null,
      interactionCount: currentState.learning.interactionCount + 1,
    });
  }

  function setActiveSubchapter(subchapterId) {
    return updateSection('learning', {
      activeSubchapterId: subchapterId,
      interactionCount: currentState.learning.interactionCount + 1,
    });
  }

  function recordInteraction(delta = 1) {
    const step = Math.max(1, Math.floor(normalizeNonNegativeNumber(delta)));
    return updateSection('learning', {
      interactionCount: currentState.learning.interactionCount + step,
    });
  }

  function markSubchapterCompleted(subchapterId) {
    const normalizedId = Number(subchapterId);

    if (
      !Number.isInteger(normalizedId) ||
      normalizedId <= 0
    ) {
      throw new Error(
        'SciQuest 7: ID subbab harus berupa bilangan bulat positif.'
      );
    }

    const completed = new Set(currentState.learning.completedSubchapters);
    completed.add(normalizedId);

    return updateSection('learning', {
      completedSubchapters: [...completed],
      interactionCount: currentState.learning.interactionCount + 1,
    });
  }

  function setMaterialProgress(materialId, progress) {
    validateMaterial(materialId);

    let progressData;

    if (typeof progress === 'number') {
      progressData = {
        percentage: Math.min(100, normalizeNonNegativeNumber(progress)),
      };
    } else if (progress && typeof progress === 'object') {
      progressData = {
        ...progress,
        percentage: Math.min(100, normalizeNonNegativeNumber(progress.percentage)),
      };
    } else {
      throw new TypeError('SciQuest 7: Data progres tidak valid.');
    }

    return updateSection('learning', {
      progressByMaterial: {
        ...currentState.learning.progressByMaterial,
        [materialId]: progressData,
      },
    });
  }

  function setLearningProgress(progress = {}) {
    if (!progress || typeof progress !== 'object') {
      throw new TypeError(
        'SciQuest 7: Data progres pembelajaran tidak valid.'
      );
    }

    const materials = Array.isArray(progress.materials)
      ? progress.materials
      : [];

    const completedSubchapters = [];
    const progressByMaterial = {};

    materials.forEach((chapter) => {
      const chapterId = Number(chapter.chapterId);
      const materialId = CHAPTER_MATERIAL_MAP[chapterId];

      const totalLessons = normalizeNonNegativeNumber(
        chapter.totalLessons ?? 0
      );

      const completedLessons = Math.min(
        totalLessons,
        normalizeNonNegativeNumber(
          chapter.completedLessons ?? 0
        )
      );

      const percentage = totalLessons > 0
        ? Math.round(
            (completedLessons / totalLessons) * 100
          )
        : 0;

      const existingProgress = materialId
        ? currentState.learning.progressByMaterial[materialId]
        : null;

      if (materialId) {
        progressByMaterial[materialId] = {
          ...(existingProgress || {}),
          percentage,
          completedLessons,
          totalLessons,
        };
      }

      const subchapters = Array.isArray(chapter.subchapters)
        ? chapter.subchapters
        : [];

      subchapters.forEach((subchapter) => {
        const subchapterId = Number(
          subchapter.subchapterId ??
          subchapter.id
        );

        const isCompleted =
          subchapter.isCompleted === true ||
          Number(subchapter.is_completed) === 1;

        if (
          isCompleted &&
          Number.isInteger(subchapterId) &&
          subchapterId > 0
        ) {
          completedSubchapters.push(subchapterId);
        }
      });
    });

    return updateSection('learning', {
      completedSubchapters: [
        ...new Set(completedSubchapters),
      ],
      progressByMaterial,
      progressLoaded: true,
    });
  }

  function getMaterialProgress(materialId) {
    validateMaterial(materialId);
    const entry = currentState.learning.progressByMaterial[materialId];
    return entry ? cloneState(entry) : { percentage: 0 };
  }

  function getOverallProgress() {
    const totalPct = VALID_MATERIALS.reduce((acc, matId) => {
      const pct = normalizeNonNegativeNumber(
        currentState.learning.progressByMaterial[matId]?.percentage ?? 0
      );
      return acc + Math.min(100, pct);
    }, 0);

    return Math.round(totalPct / VALID_MATERIALS.length);
  }

  /* =======================================================
08. GAMIFICATION, LEVEL & XP ACTIONS
  ======================================================= */

  function setGamificationData(data = {}) {
    if (!data || typeof data !== 'object') {
      throw new TypeError('SciQuest 7: Data gamifikasi tidak valid.');
    }

    const updates = {};

    const xpValue =
      data.totalXp ??
      data.totalXP ??
      data.total_xp;

    if (xpValue !== undefined) {
      updates.totalXp = normalizeNonNegativeNumber(xpValue);
    }

    if (Object.prototype.hasOwnProperty.call(data, 'transactions')) {
      if (!Array.isArray(data.transactions)) {
        throw new TypeError('SciQuest 7: Transaksi XP harus berupa array.');
      }
      updates.transactions = cloneState(data.transactions);
    }

    if (Object.keys(updates).length > 0) {
      return updateSection('gamification', updates);
    }

    return getState();
  }

  function awardXp(amount, reason = 'Aktivitas Belajar') {
    const gain = Math.floor(normalizeNonNegativeNumber(amount));
    if (gain <= 0) {
      return getState();
    }

    const nextTotalXp = currentState.gamification.totalXp + gain;
    const entry = {
      id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      amount: gain,
      reason: String(reason || 'Aktivitas Belajar'),
      timestamp: Date.now(),
    };

    const nextUser = currentState.auth.user
      ? { ...currentState.auth.user, totalXp: nextTotalXp }
      : null;

    currentState = {
      ...currentState,
      auth: nextUser
        ? { ...currentState.auth, user: nextUser }
        : currentState.auth,
      gamification: {
        totalXp: nextTotalXp,
        transactions: [entry, ...currentState.gamification.transactions].slice(0, 50),
      },
    };

    notify({ section: 'gamification', xpGained: gain });

    return getState();
  }

  function getTotalXp() {
    return currentState.gamification.totalXp;
  }

  function getLevelInfo() {
    const xp = currentState.gamification.totalXp;
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;
    const currentLevelXp = xp % XP_PER_LEVEL;
    const progressPercent = Math.round((currentLevelXp / XP_PER_LEVEL) * 100);

    return {
      level,
      totalXp: xp,
      currentLevelXp,
      xpForNextLevel: XP_PER_LEVEL,
      progressPercent,
    };
  }

  /* =======================================================
09. UI ACTIONS & AUTO-DISMISS NOTIFICATIONS
  ======================================================= */

  function setLoading(isLoading) {
    return updateSection('ui', {
      isLoading: Boolean(isLoading),
    });
  }

  function setMobileMenuOpen(isOpen) {
    return updateSection('ui', {
      isMobileMenuOpen: Boolean(isOpen),
    });
  }

  function setActiveModal(modalId = null) {
    return updateSection('ui', {
      activeModal: modalId,
    });
  }

  function removeNotification(notificationId) {
    if (notificationTimers.has(notificationId)) {
      clearTimeout(notificationTimers.get(notificationId));
      notificationTimers.delete(notificationId);
    }

    return updateSection('ui', {
      notifications: currentState.ui.notifications.filter(
        (item) => item.id !== notificationId
      ),
    });
  }

  function addNotification(notification) {
    if (!notification || typeof notification !== 'object') {
      throw new TypeError('SciQuest 7: Notifikasi tidak valid.');
    }

    const id =
      notification.id ??
      `notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const newNotification = {
      id,
      type: notification.type ?? 'info',
      message: notification.message ?? '',
      createdAt: Date.now(),
    };

    const notifications = [
      ...currentState.ui.notifications,
      newNotification,
    ];

    updateSection('ui', { notifications });

    const ttlMs = normalizeNonNegativeNumber(notification.ttlMs ?? 0);
    if (ttlMs > 0) {
      const timerId = setTimeout(() => {
        removeNotification(id);
      }, ttlMs);
      notificationTimers.set(id, timerId);
    }

    return id;
  }

  /* =======================================================
10. STATE SUBSCRIPTION
  ======================================================= */

  function subscribe(callback, options = {}) {
    if (typeof callback !== 'function') {
      throw new TypeError('SciQuest 7: Subscriber harus berupa function.');
    }

    listeners.add(callback);

    if (options.immediate === true) {
      callback(getState());
    }

    // Return unsubscribe function.
    return function unsubscribe() {
      listeners.delete(callback);
    };
  }

  /* =======================================================
     RESET LEARNING DATA WITHOUT LOGGING OUT
  ======================================================= */

  function resetLearningProgress() {
    currentState = {
      ...currentState,
      learning: {
        ...currentState.learning,
        activeMaterial: null,
        activeChapterId: null,
        activeSubchapterId: null,
        completedSubchapters: [],
        progressByMaterial: {},
        progressLoaded: true,
        interactionCount: 0,
      },
      gamification: {
        totalXp: 0,
        transactions: [],
      },
    };

    notify({ section: 'learning', reset: true });
    notify({ section: 'gamification', reset: true });
    return getState();
  }

  /* =======================================================
11. RESET APPLICATION STATE
  ======================================================= */

  function reset() {
    clearAllNotificationTimers();
    currentState = createInitialState();
    dispatchWorldSync('hub', 'reset');
    notify({ section: 'all', reset: true });

    return getState();
  }

  /* =======================================================
12. DESTROY STATE STORE
  ======================================================= */

  function destroy() {
    clearAllNotificationTimers();
    listeners.clear();
    currentState = createInitialState();
  }

  /* =======================================================
     PUBLIC STATE STORE API
  ======================================================= */

  return {
    // State reader
    getState,

    // Subscribe to state changes
    subscribe,

    // Authentication
    setUser,
    setGuest,
    setAuthUnavailable,
    isAuthenticated,
    getCurrentUser,
    getUserRole,
    getUserRoleLabel,

    // Navigation & World
    setActiveRoute,
    getActiveRoute,

    // Learning
    setActiveMaterial,
    setActiveChapter,
    setActiveSubchapter,
    recordInteraction,
    markSubchapterCompleted,
    setMaterialProgress,
    setLearningProgress,
    resetLearningProgress,
    getMaterialProgress,
    getOverallProgress,

    // Gamification
    setGamificationData,
    awardXp,
    getTotalXp,
    getLevelInfo,

    // User interface
    setLoading,
    setMobileMenuOpen,
    setActiveModal,
    addNotification,
    removeNotification,

    // Lifecycle
    reset,
    destroy,
  };
}
