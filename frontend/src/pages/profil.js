import '../styles/full-width-layout.css';

/* =========================================================
   SCIQUEST 7
   PROFILE PAGE
   File: frontend/src/pages/profil.js

   Sections:
   1. Profile identity
   2. Learning progress
   3. XP and level + XP transaction history
   4. Achievement badges
   5. Learning statistics
========================================================= */


/* =========================================================
   IMPORTS
========================================================= */

import * as profilServiceModule from '../services/profil-service.js';
import explorerGirlCharacter from '../assets/images/game-characters/explorer-girl.png';
import explorerBoyCharacter from '../assets/images/game-characters/explorer-boy-celebrate.png';
import robotMascot from '../assets/images/Aset SciQuest 7/01 Karakter dan Maskot/maskot robot jempol.webp';

import {
  getMyProgress,
  getXPTransactions,
  resetMyProgress
} from '../services/progres-service.js';

import {
  readAudioPreferences,
  saveAudioPreferences,
  playSfx
} from '../services/audio-service.js';

import {
  isAuthenticated,
  logout as clearAuthSession
} from '../services/auth-service.js';

import {
  createProgressSummary
} from '../features/profil/ringkasan-progres.js';

import {
  createXPSystem
} from '../features/profil/sistem-xp.js';

import {
  createBadgeCollection,
  getProgressBadgeIds
} from '../features/profil/lencana.js';

import {
  createLearningStatistics
} from '../features/profil/statistik.js';


/* =========================================================
   PAGE CONFIGURATION
========================================================= */

function getMaterialPresentation(title, order = 1) {
  const normalized = String(title || '').toLowerCase();
  if (normalized.includes('klasifikasi')) {
    return { theme: 'klasifikasi', icon: '🌿' };
  }
  if (normalized.includes('ekologi') || normalized.includes('keanekaragaman')) {
    return { theme: 'ekologi', icon: '🌳' };
  }
  if (normalized.includes('zat') || normalized.includes('perubahan')) {
    return { theme: 'zat', icon: '❄' };
  }
  return { theme: 'default', icon: String(order).padStart(2, '0') };
}

const XP_PER_LEVEL = 100;
const INITIAL_XP_HISTORY_LIMIT = 10;


/* =========================================================
   PROFILE SERVICE ADAPTER
========================================================= */

const profilService =
  profilServiceModule.profilService ||
  profilServiceModule.default ||
  profilServiceModule;

function getProfileFetcher() {
  const fn =
    profilServiceModule.getMyProfile ||
    profilService?.getMyProfile;

  return typeof fn === 'function' ? fn : null;
}

function getProfileUpdater() {
  const fn =
    profilServiceModule.updateMyProfile ||
    profilService?.updateMyProfile;

  return typeof fn === 'function' ? fn : null;
}

function unwrapServicePayload(response) {
  if (
    response &&
    typeof response === 'object' &&
    response.data &&
    typeof response.data === 'object' &&
    !Array.isArray(response.data)
  ) {
    return response.data;
  }

  return response && typeof response === 'object' ? response : {};
}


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
      "'": '&#39;'
    };

    return entities[character];
  });
}


function toNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(0, number)
    : fallback;
}


function toNullableNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number)
    ? Math.max(0, number)
    : null;
}


function toArray(value) {
  return Array.isArray(value) ? value : [];
}


function getInitials(name) {
  const words = String(name || 'Penjelajah SciQuest')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return 'SQ';

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (words[0][0] + words[1][0]).toUpperCase();
}


function formatJoinedDate(joinedAt) {
  if (!joinedAt) return null;

  const date = joinedAt instanceof Date
    ? joinedAt
    : new Date(joinedAt);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric'
  }).format(date);
}


function formatTransactionDate(timestamp) {
  if (!timestamp) return 'Waktu tidak tersedia';

  const date = timestamp instanceof Date
    ? timestamp
    : new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return 'Waktu tidak tersedia';
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}


/* =========================================================
   READ & SYNC APPLICATION STATE
========================================================= */

function getApplicationSnapshot(state) {
  if (!state) return {};

  if (typeof state.getState === 'function') {
    return state.getState() || {};
  }

  if (
    typeof state === 'object' &&
    state.state &&
    typeof state.state === 'object'
  ) {
    return state.state;
  }

  return state;
}

function syncApplicationState(state, profileData) {
  if (!state || typeof state !== 'object') return;

  try {
    if (typeof state.setUser === 'function' && profileData.user?.id) {
      state.setUser(profileData.user);
    }

    if (typeof state.setProgress === 'function') {
      state.setProgress(profileData.progress);
    }

    if (typeof state.setXP === 'function') {
      state.setXP(profileData.xp);
    }
  } catch {
    // Abaikan jika state store bersifat read-only.
  }
}


/* =========================================================
   NORMALIZE USER PROFILE
========================================================= */

function normalizeUserProfile(snapshot, loggedIn = false) {
  const auth = snapshot.auth || {};

  const user = {
    ...(auth.profile && typeof auth.profile === 'object' ? auth.profile : {}),
    ...(snapshot.profile && typeof snapshot.profile === 'object' ? snapshot.profile : {}),
    ...(snapshot.user && typeof snapshot.user === 'object' ? snapshot.user : {}),
    ...(auth.user && typeof auth.user === 'object' ? auth.user : {})
  };

  const fallbackName = loggedIn
    ? 'Penjelajah SciQuest'
    : 'Penjelajah Tamu';

  const name =
    user.displayName ||
    user.fullName ||
    user.name ||
    user.username ||
    fallbackName;

  const joinedAt =
    user.createdAt ||
    user.created_at ||
    user.joinedAt ||
    user.joined_at ||
    null;

  return {
    id: user.id ?? user.userId ?? user.user_id ?? null,
    name,
    email: user.email ?? null,
    role: user.role ?? (loggedIn ? 'student' : 'guest'),
    roleLabel: ({ student: 'Siswa', teacher: 'Guru', admin: 'Admin', guest: 'Tamu' })[
      user.role ?? (loggedIn ? 'student' : 'guest')
    ],
    initials: getInitials(name),
    title: user.title || (loggedIn ? 'Penjelajah Sains' : 'Mode Tamu'),
    joinedAt,
    joinedLabel: formatJoinedDate(joinedAt),
    avatar:
      user.avatarUrl ||
      user.avatar_url ||
      user.avatar ||
      user.photoURL ||
      user.profileImage ||
      null
  };
}


/* =========================================================
   NORMALIZE MATERIAL PROGRESS
========================================================= */

function normalizeMaterialProgress(rawMaterials) {
  const rows = Array.isArray(rawMaterials)
    ? rawMaterials
    : (rawMaterials && typeof rawMaterials === 'object' ? Object.values(rawMaterials) : []);

  return rows.filter((raw) => raw && typeof raw === 'object').map((raw, index) => {
    const title = String(raw.title ?? raw.chapterTitle ?? raw.name ?? `Materi ${index + 1}`);
    const chapterId = toNullableNumber(raw.chapterId ?? raw.chapter_id ?? raw.chapter ?? raw.id);
    const presentation = getMaterialPresentation(title, index + 1);

    const completedLessons = toNumber(
      raw.completedLessons ??
      raw.completedSubchapters ??
      raw.completed_lessons,
      0
    );

    const totalLessons = toNumber(
      raw.totalLessons ??
      raw.totalSubchapters ??
      raw.total_lessons,
      0
    );

    const completed =
      raw.completed === true ||
      raw.isCompleted === true ||
      raw.is_completed === true ||
      Number(raw.is_completed) === 1 ||
      (totalLessons > 0 && completedLessons >= totalLessons);

    const rawPercent = raw.percentage ?? raw.progressPercent ?? raw.progress;

    const percentage = completed
      ? 100
      : Math.min(
          100,
          rawPercent !== undefined && rawPercent !== null && rawPercent !== ''
            ? toNumber(rawPercent, 0)
            : (totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0)
        );

    return {
      id: raw.id ?? chapterId ?? index + 1,
      chapterId,
      name: title,
      title,
      code: String(raw.chapterOrder ?? raw.chapter_order ?? index + 1).padStart(2, '0'),
      theme: presentation.theme,
      icon: presentation.icon,
      description: raw.description || 'Progres berdasarkan catatan pembelajaran akunmu.',
      completed,
      percentage: Math.round(percentage),
      completedLessons,
      totalLessons,
      subchapters: Array.isArray(raw.subchapters) ? raw.subchapters : []
    };
  });
}


/* =========================================================
   NORMALIZE LEARNING PROGRESS
========================================================= */

function normalizeLearningProgress(learning) {
  const rawProgress =
    learning?.progress && typeof learning.progress === 'object'
      ? learning.progress
      : (learning || {});

  const rawMaterials =
    rawProgress.materialProgress ||
    rawProgress.materials ||
    rawProgress.progressByMaterial ||
    learning?.materials ||
    learning?.progressByMaterial ||
    learning?.chapters ||
    {};

  const materialProgress = normalizeMaterialProgress(rawMaterials);

  const derivedCompletedLessons = materialProgress.reduce(
    (total, item) => total + item.completedLessons,
    0
  );

  const derivedTotalLessons = materialProgress.reduce(
    (total, item) => total + item.totalLessons,
    0
  );

  const completedLessons = toNumber(
    rawProgress.completedLessons ??
    rawProgress.completedSubchapters ??
    rawProgress.completed_lessons,
    derivedCompletedLessons
  );

  const totalLessons = toNumber(
    rawProgress.totalLessons ??
    rawProgress.totalSubchapters ??
    rawProgress.total_lessons,
    derivedTotalLessons
  );

  const completedMaterials = toNumber(
    rawProgress.completedMaterials ?? rawProgress.completed_materials,
    materialProgress.filter((item) => item.completed).length
  );

  const totalMaterials = toNumber(
    rawProgress.totalMaterials ?? rawProgress.total_materials,
    materialProgress.length
  );

  const ratioPercentage = totalLessons > 0
    ? Math.round(Math.min(100, (completedLessons / totalLessons) * 100))
    : 0;

  const explicitPercentage =
    rawProgress.completionPercentage ??
    rawProgress.completion_percentage ??
    rawProgress.overallPercentage;

  const completionPercentage =
    explicitPercentage !== undefined && explicitPercentage !== null && explicitPercentage !== ''
      ? Math.min(100, toNumber(explicitPercentage, ratioPercentage))
      : ratioPercentage;

  return {
    available: Array.isArray(rawMaterials) || (rawMaterials && typeof rawMaterials === 'object' && Object.keys(rawMaterials).length > 0) || rawProgress.totalLessons != null,
    materials: materialProgress,
    completedMaterials,
    totalMaterials,
    completedLessons,
    totalLessons,
    materialProgress,
    completionPercentage
  };
}


/* =========================================================
   NORMALIZE XP DATA
========================================================= */

function normalizeXPData(snapshot, learning, backendUser = null) {
  const xpData =
    (snapshot.xp && typeof snapshot.xp === 'object' ? snapshot.xp : null) ||
    (learning?.xp && typeof learning.xp === 'object' ? learning.xp : null) ||
    {};

  const totalXP = toNumber(
    xpData.totalXP ??
    xpData.total_xp ??
    xpData.total ??
    xpData.points ??
    backendUser?.totalXP ??
    backendUser?.total_xp ??
    snapshot.gamification?.totalXp ??
    snapshot.gamification?.totalXP ??
    learning?.totalXP,
    0
  );

  const computedLevel = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const computedCurrentLevelXP = totalXP % XP_PER_LEVEL;

  const level =
    xpData.level !== undefined && xpData.level !== null && xpData.level !== ''
      ? Math.max(1, toNumber(xpData.level, computedLevel))
      : computedLevel;

  const currentLevelXP =
    xpData.currentLevelXP !== undefined && xpData.currentLevelXP !== null && xpData.currentLevelXP !== ''
      ? toNumber(xpData.currentLevelXP, computedCurrentLevelXP)
      : computedCurrentLevelXP;

  const nextLevelXP =
    xpData.nextLevelXP !== undefined && xpData.nextLevelXP !== null && xpData.nextLevelXP !== ''
      ? Math.max(1, toNumber(xpData.nextLevelXP, XP_PER_LEVEL))
      : XP_PER_LEVEL;

  return {
    available: Object.keys(xpData).length > 0,
    totalXP,
    level,
    currentLevelXP,
    nextLevelXP,
    remainingXP: Math.max(0, nextLevelXP - currentLevelXP),
    transactionsCount: toNumber(xpData.transactionsCount, 0),
    breakdown: xpData.breakdown || {},
    recordedTotalXP: toNullableNumber(xpData.recordedTotalXP),
    isConsistent: typeof xpData.isConsistent === 'boolean' ? xpData.isConsistent : null
  };
}


/* =========================================================
   NORMALIZE BADGE DATA
========================================================= */

function normalizeBadgeData(snapshot, learning) {
  const badgeData =
    snapshot.badges ||
    learning?.badges ||
    {};

  const rawItems = Array.isArray(badgeData)
    ? badgeData
    : toArray(badgeData.items ?? badgeData.list ?? badgeData.badges);

  const explicitUnlocked = toArray(
    badgeData.unlockedBadgeIds ??
    badgeData.unlocked_badge_ids ??
    learning?.unlockedBadgeIds ??
    learning?.unlocked_badge_ids
  );

  const itemUnlocked = rawItems
    .filter((badge) => badge && (badge.unlocked === true || badge.isUnlocked === true || badge.is_unlocked === true))
    .map((badge) => badge.id ?? badge.badgeId ?? badge.code)
    .filter(Boolean);

  const unlockedBadgeIds = Array.from(
    new Set([...explicitUnlocked, ...itemUnlocked])
  );

  const unlockedSet = new Set(unlockedBadgeIds);

  const badges = rawItems.map((badge) => {
    const id = badge.id ?? badge.badgeId ?? badge.code;
    const isUnlocked =
      unlockedSet.has(id) ||
      badge.unlocked === true ||
      badge.isUnlocked === true ||
      badge.is_unlocked === true;

    return {
      ...badge,
      id,
      unlocked: isUnlocked,
      locked: !isUnlocked
    };
  });

  return {
    badges,
    unlockedBadgeIds
  };
}


/* =========================================================
   NORMALIZE STATISTICS
========================================================= */

function normalizeStatistics(snapshot, learning, progress, xp) {
  const raw =
    (snapshot.statistics && typeof snapshot.statistics === 'object' ? snapshot.statistics : null) ||
    (learning?.statistics && typeof learning.statistics === 'object' ? learning.statistics : null) ||
    {};

  const rawStudyMinutes = toNullableNumber(
    raw.studyMinutes ?? raw.totalStudyMinutes ?? raw.total_study_minutes
  );

  const rawStudyDays = toNullableNumber(
    raw.studyDays ?? raw.activeDays ?? raw.active_days
  );

  const breakdown = xp.breakdown || {};

  return {
    ...raw,
    available: Object.keys(raw).length > 0,
    quizAttempts: toNumber(raw.quizAttempts ?? raw.totalQuizAttempts, 0),
    completedQuizzes: toNumber(
      raw.completedQuizzes ?? raw.totalCompletedQuizzes,
      toNumber(breakdown.quizTransactions, 0)
    ),
    passedQuizAttempts: toNumber(
      raw.passedQuizAttempts,
      toNumber(breakdown.quizTransactions, 0)
    ),
    challengeAttempts: toNumber(raw.challengeAttempts, 0),
    completedChallenges: toNumber(
      raw.completedChallenges,
      toNumber(breakdown.challengeTransactions, 0)
    ),
    passedChallengeAttempts: toNumber(
      raw.passedChallengeAttempts,
      toNumber(breakdown.challengeTransactions, 0)
    ),
    correctAnswers: toNumber(raw.correctAnswers ?? raw.totalCorrectAnswers, 0),
    wrongAnswers: toNumber(raw.wrongAnswers ?? raw.totalWrongAnswers, 0),
    answeredQuestions: toNumber(raw.answeredQuestions, 0),
    totalAttempts: toNumber(raw.totalAttempts, 0),
    highestQuizScore: toNumber(raw.highestQuizScore, 0),
    averageQuizScore: toNumber(raw.averageQuizScore, 0),
    highestChallengeScore: toNumber(raw.highestChallengeScore, 0),
    averageChallengeScore: toNumber(raw.averageChallengeScore, 0),
    studyMinutes: rawStudyMinutes,
    studyDays: rawStudyDays,
    completedMaterials: toNumber(raw.completedMaterials, progress.completedMaterials),
    totalMaterials: toNumber(raw.totalMaterials, progress.totalMaterials),
    totalXP: toNumber(raw.totalXP, xp.totalXP),
    totalLessons: toNumber(raw.totalLessons, progress.totalLessons),
    completedLessons: toNumber(raw.completedLessons, progress.completedLessons),
    completionPercentage: toNumber(raw.completionPercentage, progress.completionPercentage)
  };
}


/* =========================================================
   BUILD PROFILE DATA
========================================================= */

function createProfileData(
  state,
  {
    loggedIn = false,
    backendProfile = null,
    backendProgress = null,
    backendXPData = null
  } = {}
) {
  const appSnapshot = getApplicationSnapshot(state);

  const remoteProfile =
    backendProfile && typeof backendProfile === 'object'
      ? backendProfile
      : {};

  const existingLearning =
    loggedIn && appSnapshot.learning && typeof appSnapshot.learning === 'object'
      ? appSnapshot.learning
      : {};

  const resolvedProgressSource =
    backendProgress ??
    remoteProfile.progress ??
    {};

  const resolvedXPSource =
    backendXPData?.summary ??
    remoteProfile.xp ??
    {};

  const learning = {
    ...existingLearning,
    progress: resolvedProgressSource,
    xp: resolvedXPSource,
    statistics: remoteProfile.statistics,
    badges: remoteProfile.badges,
    unlockedBadgeIds: remoteProfile.unlockedBadgeIds
  };

  const remoteUser =
    remoteProfile.user && typeof remoteProfile.user === 'object'
      ? remoteProfile.user
      : null;

  const mergedUser = loggedIn
    ? {
        ...(appSnapshot.auth?.user && typeof appSnapshot.auth.user === 'object' ? appSnapshot.auth.user : {}),
        ...(appSnapshot.user && typeof appSnapshot.user === 'object' ? appSnapshot.user : {}),
        ...(remoteUser || {})
      }
    : {};

  const snapshot = {
    ...(loggedIn ? appSnapshot : {}),
    auth: {
      ...(loggedIn && appSnapshot.auth && typeof appSnapshot.auth === 'object' ? appSnapshot.auth : {}),
      isAuthenticated: loggedIn,
      user: Object.keys(mergedUser).length > 0 ? mergedUser : undefined
    },
    xp: resolvedXPSource,
    statistics: remoteProfile.statistics,
    badges: remoteProfile.badges,
    learning
  };

  const user = normalizeUserProfile(snapshot, loggedIn);
  const progress = normalizeLearningProgress(learning);
  const xp = normalizeXPData(snapshot, learning, remoteUser);
  const badgeData = normalizeBadgeData(snapshot, learning);
  const statistics = normalizeStatistics(snapshot, learning, progress, xp);

  const xpTransactions = Array.isArray(backendXPData?.transactions)
    ? backendXPData.transactions
    : [];

  const xpPagination =
    backendXPData?.pagination && typeof backendXPData.pagination === 'object'
      ? backendXPData.pagination
      : {
          total: xpTransactions.length,
          limit: INITIAL_XP_HISTORY_LIMIT,
          offset: 0,
          page: 1,
          totalPages: xpTransactions.length > 0 ? 1 : 0,
          hasMore: false
        };

  const badgeDataAvailable = progress.available && statistics.available && xp.available;
  const unlockedBadgeIds = badgeDataAvailable
    ? Array.from(new Set([
        ...badgeData.unlockedBadgeIds,
        ...getProgressBadgeIds({
          ...progress,
          statistics,
          totalXP: xp.totalXP
        })
      ]))
    : [];

  return {
    loggedIn,
    user,
    progress,
    xp,
    xpTransactions,
    xpHistoryAvailable: Boolean(backendXPData),
    xpPagination,
    badges: badgeData.badges,
    unlockedBadgeIds,
    badgeDataAvailable,
    statistics
  };
}


/* =========================================================
   STATUS BANNER (GUEST / ERROR / PARTIAL LOAD)
========================================================= */

function createProfileStatusBanner(notices = []) {
  if (!Array.isArray(notices) || notices.length === 0) {
    return '';
  }

  const hasError = notices.some((item) => item.type === 'error');
  const hasAuthNotice = notices.some((item) => item.type === 'auth');

  const borderColor = hasError ? '#c97a63' : '#b79c6b';
  const bgColor = hasError ? 'rgba(201, 122, 99, 0.08)' : 'rgba(183, 156, 107, 0.1)';

  const itemsHTML = notices
    .map((item) => `<li>${escapeHTML(item.message)}</li>`)
    .join('');

  const actionHTML = hasAuthNotice
    ? `
      <a
        href="/login"
        class="sq-profile-footer-button sq-profile-footer-button--primary"
        data-sq-link
        style="padding: 0.55rem 1rem; font-size: 0.85rem;"
      >
        Masuk ke Akun
      </a>
    `
    : `
      <button
        type="button"
        data-sq-profile-retry
        class="sq-profile-footer-button sq-profile-footer-button--secondary"
        style="padding: 0.55rem 1rem; font-size: 0.85rem; cursor: pointer;"
      >
        Muat Ulang Data
      </button>
    `;

  return `
    <aside
      class="sq-profile-status-banner"
      role="status"
      aria-live="polite"
      style="
        max-width: 1120px;
        margin: 1.25rem auto 0;
        padding: 1rem 1.25rem;
        border-radius: 14px;
        border: 1px solid ${borderColor};
        background: ${bgColor};
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.85rem;
      "
    >
      <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.92rem; line-height: 1.5;">
        ${itemsHTML}
      </ul>
      <div>
        ${actionHTML}
      </div>
    </aside>
  `;
}


/* =========================================================
   HERO ARTWORK
========================================================= */

function createProfileArtwork(profileData) {
  const levelNum = profileData?.xp?.available ? String(profileData.xp.level).padStart(2, '0') : '—';
  const xpValue = profileData?.xp?.available ? toNumber(profileData.xp.totalXP, 0).toLocaleString('id-ID') : '—';
  const progressValue = profileData?.progress?.available ? profileData.progress.completionPercentage : null;
  return `
    <div class="sq-profile-character-scene" aria-hidden="true">
      <span class="sq-profile-character-glow"></span>
      <span class="sq-profile-character-orbit sq-profile-character-orbit--one"></span>
      <span class="sq-profile-character-orbit sq-profile-character-orbit--two"></span>
      <img class="sq-profile-girl-character" src="${explorerGirlCharacter}" alt="" />
      <span class="sq-profile-character-chip sq-profile-character-chip--level">
        <small>LEVEL</small><strong>${escapeHTML(levelNum)}</strong>
      </span>
      <span class="sq-profile-character-chip sq-profile-character-chip--xp">
        <small>EXPERIENCE</small><strong>${escapeHTML(String(xpValue))} XP</strong>
      </span>
      <span class="sq-profile-character-spark sq-profile-character-spark--one">✦</span>
      <span class="sq-profile-character-spark sq-profile-character-spark--two">✧</span>
      ${progressValue === null ? '' : `<span class="sq-profile-character-progress">${escapeHTML(String(progressValue))}% PROGRES</span>`}
    </div>
  `;
}


/* =========================================================
   PROFILE IDENTITY
========================================================= */

function createProfileIdentity(profileData, { canEditProfile = false } = {}) {
  const { user, xp, progress } = profileData;
  const avatarHTML = user.avatar
    ? `<img src="${escapeHTML(user.avatar)}" alt="Foto profil" class="sq-profile-avatar-image" />`
    : `<span class="sq-profile-avatar-initials" data-sq-profile-initials>${escapeHTML(user.initials)}</span>`;

  const roleLabel = user.roleLabel || user.role || 'Tamu';
  const editFormHTML = canEditProfile ? `
    <form data-sq-profile-edit-form hidden class="sq-profile-edit-form">
      <label>Nama lengkap
        <input type="text" name="name" value="${escapeHTML(user.name)}" minlength="2" maxlength="100" required autocomplete="name" />
      </label>
      <label>Email
        <input type="email" name="email" value="${escapeHTML(user.email || '')}" maxlength="150" required autocomplete="email" />
      </label>
      <div class="sq-profile-edit-actions">
        <button type="submit" data-sq-profile-edit-submit>Simpan Perubahan</button>
        <button type="button" data-sq-profile-edit-cancel>Batal</button>
      </div>
      <span data-sq-profile-edit-feedback role="status" aria-live="polite"></span>
    </form>
  ` : '';

  return `
    <div class="sq-profile-pin-owner">
      <div class="sq-profile-owner-avatar">
        ${avatarHTML}
        <span class="sq-profile-avatar-status" aria-label="Profil pengguna"></span>
      </div>
      <div class="sq-profile-owner-information">
        <small>SCIQUEST 7 · AKUN BELAJAR</small>
        <h2 data-sq-profile-display-name>${escapeHTML(user.name)}</h2>
        <p data-sq-profile-email>${escapeHTML(user.email || 'Email tidak tersedia')}</p>
      </div>
      <span class="sq-profile-owner-role">${escapeHTML(roleLabel)}</span>
      <span class="sq-profile-owner-meta" title="Level dan progres">
        LV. ${escapeHTML(xp.available ? String(xp.level) : '—')} · ${escapeHTML(progress.available ? String(progress.completionPercentage) + '%' : '—')} progres
      </span>
    </div>
    ${editFormHTML}
  `;
}


/* =========================================================
   PROFILE INTRODUCTION
========================================================= */

function createProfileIntroduction(profileData) {
  const { xp, progress, statistics } = profileData;
  const statsAvailable = Boolean(statistics?.available);
  const level = xp?.available ? `Level ${toNumber(xp.level, 1)}` : '—';
  const xpValue = xp?.available ? `${toNumber(xp.totalXP).toLocaleString('id-ID')} XP` : '—';
  const quizValue = statsAvailable ? toNumber(statistics.completedQuizzes).toLocaleString('id-ID') : '—';
  const challengeValue = statsAvailable ? toNumber(statistics.completedChallenges).toLocaleString('id-ID') : '—';
  const activeDays = statsAvailable && statistics.studyDays !== null && statistics.studyDays !== undefined
    ? `${toNumber(statistics.studyDays)} hari aktif`
    : 'Hari aktif belum tersedia';
  const xpPercentage = xp?.available && xp.nextLevelXP > 0
    ? Math.min(100, Math.round((xp.currentLevelXP / xp.nextLevelXP) * 100))
    : 0;
  const shortcutItems = [
    { icon: '📚', title: 'Materi', subtitle: 'Jelajahi pelajaran', href: '/materi' },
    { icon: '✏️', title: 'Kuis', subtitle: 'Uji pemahaman', href: '/quiz' },
    { icon: '🏆', title: 'Tantangan', subtitle: 'Asah kemampuan', href: '/tantangan' },
    { icon: '🧭', title: 'Ekspedisi', subtitle: 'Belajar sambil bermain', href: '/expedition' },
    ...(profileData.user?.role === 'student' ? [{ icon: '⚙️', title: 'Pengaturan', subtitle: 'Atur akunmu', href: '/pengaturan' }] : [])
  ];
  const featureCards = [
    { icon: '✦', label: 'XP TERKUMPUL', value: xpValue, note: xp?.available ? `Level ${toNumber(xp.level, 1)}` : 'Data XP belum tersedia', theme: 'xp' },
    { icon: '◈', label: 'LEVEL PENJELAJAH', value: level, note: xp?.available ? `${toNumber(xp.remainingXP)} XP menuju level berikutnya` : 'Data level belum tersedia', theme: 'level', progress: xpPercentage },
    { icon: '✏️', label: 'KUIS TUNTAS', value: quizValue, note: statsAvailable ? `${toNumber(statistics.quizAttempts)} percobaan tercatat` : 'Statistik belum tersedia', theme: 'quiz' },
    { icon: '🏆', label: 'MISI TUNTAS', value: challengeValue, note: statsAvailable ? `${toNumber(statistics.challengeAttempts)} percobaan tercatat` : 'Statistik belum tersedia', theme: 'challenge' }
  ];
  return `
    <section class="sq-profile-dashboard">
      <nav class="sq-profile-shortcuts" aria-label="Pintasan fitur SciQuest 7">
        ${shortcutItems.map((item) => `
          <a class="sq-profile-shortcut" href="${item.href}" data-sq-link>
            <span class="sq-profile-shortcut-icon" aria-hidden="true">${item.icon}</span>
            <span><strong>${item.title}</strong><small>${item.subtitle}</small></span>
            <span class="sq-profile-shortcut-arrow" aria-hidden="true">↗</span>
          </a>
        `).join('')}
      </nav>
      <section class="sq-profile-feature-section" aria-labelledby="sq-profile-feature-title">
        <div class="sq-profile-subsection-heading">
          <div><span>CATATAN PENJELAJAH</span><h2 id="sq-profile-feature-title">Status Petualangan</h2></div>
          <span class="sq-profile-active-days">${activeDays}</span>
        </div>
        <div class="sq-profile-feature-grid">
          ${featureCards.map((item) => `
            <article class="sq-profile-feature-card sq-profile-feature-card--${item.theme}">
              <span class="sq-profile-feature-icon" aria-hidden="true">${item.icon}</span>
              <small>${item.label}</small>
              <strong>${escapeHTML(item.value)}</strong>
              <p>${escapeHTML(item.note)}</p>
              ${item.progress === undefined ? '' : `<div class="sq-profile-feature-track"><span style="width:${item.progress}%"></span></div>`}
            </article>
          `).join('')}
        </div>
      </section>
      <section class="sq-profile-challenge-banner" aria-label="Ajak belajar">
        <div class="sq-profile-challenge-copy">
          <span>MISI BERIKUTNYA · SCIQUEST 7</span>
          <h2>Siap untuk ekspedisi baru?</h2>
          <p>Uji pengetahuanmu, pecahkan tantangan, dan kumpulkan XP dalam setiap petualangan sains.</p>
          <div class="sq-profile-challenge-actions">
            <a href="/tantangan" data-sq-link class="sq-profile-challenge-primary">Lihat Tantangan ↗</a>
            <a href="/quiz" data-sq-link class="sq-profile-challenge-secondary">Mulai Kuis</a>
          </div>
        </div>
        <div class="sq-profile-boy-art" aria-hidden="true">
          <span class="sq-profile-boy-glow"></span>
          <img src="${explorerBoyCharacter}" alt="" loading="lazy" />
          <span class="sq-profile-boy-spark">✦</span>
        </div>
      </section>
      <p class="sq-profile-dashboard-note">${progress?.available ? `${toNumber(progress.completedLessons)} dari ${toNumber(progress.totalLessons)} subbab telah diselesaikan.` : 'Selesaikan materi untuk mulai mencatat progres belajarmu.'} ${activeDays}.</p>
    </section>
  `;
}


/* =========================================================
   SECTION HEADER HELPER
========================================================= */

function createSectionHeader({
  index,
  eyebrow,
  title,
  description,
  icon,
  iconTheme
}) {
  return `
    <div class="sq-profile-section-header">

      <div>
        <div class="sq-profile-section-kicker">
          <span class="sq-profile-section-index">${escapeHTML(index)}</span>
          <span class="sq-profile-section-eyebrow">${escapeHTML(eyebrow)}</span>
        </div>

        <h3>${escapeHTML(title)}</h3>

        <p>${escapeHTML(description)}</p>
      </div>

      <span
        class="sq-profile-section-icon sq-profile-section-icon--${escapeHTML(iconTheme)}"
        aria-hidden="true"
      >
        ${icon}
      </span>

    </div>
  `;
}


/* =========================================================
   PROFILE SECTIONS & XP HISTORY RENDERER
========================================================= */

function createProgressSection() {
  return `
    <section class="sq-profile-panel sq-profile-progress-panel" aria-label="Progres Pembelajaran">
      <div data-sq-profile-progress></div>
    </section>
  `;
}


function createXPTransactionItemsHTML(transactions = []) {
  return transactions
    .map((tx) => {
      const sourceLabel = tx.sourceType === 'quiz'
        ? 'Kuis'
        : tx.sourceType === 'challenge'
          ? 'Tantangan'
          : 'Aktivitas';

      const description =
        tx.description ||
        (tx.sourceTitle
          ? `Menyelesaikan ${sourceLabel.toLowerCase()}: ${tx.sourceTitle}`
          : `Perolehan XP (${sourceLabel})`);

      const timeLabel = formatTransactionDate(tx.createdAt);
      const amount = toNumber(tx.xpAmount, 0);

      return `
        <li
          class="sq-xp-history-item"
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            padding: 0.85rem 1rem;
            border-radius: 12px;
            border: 1px solid rgba(31, 41, 55, 0.08);
            background: rgba(255, 255, 255, 0.72);
          "
        >
          <div style="min-width: 0;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem; margin-bottom: 0.2rem;">
              <span
                style="
                  font-size: 0.72rem;
                  font-weight: 600;
                  letter-spacing: 0.04em;
                  text-transform: uppercase;
                  padding: 0.15rem 0.55rem;
                  border-radius: 999px;
                  background: rgba(45, 90, 76, 0.12);
                  color: #2d5a4c;
                "
              >
                ${escapeHTML(sourceLabel)}
              </span>
              <span style="font-size: 0.8rem; opacity: 0.7;">
                ${escapeHTML(timeLabel)}
              </span>
            </div>
            <p style="margin: 0; font-size: 0.94rem; font-weight: 500; word-break: break-word;">
              ${escapeHTML(description)}
            </p>
          </div>

          <strong
            style="
              flex-shrink: 0;
              font-size: 0.95rem;
              color: #2d5a4c;
              white-space: nowrap;
            "
          >
            +${escapeHTML(String(amount))} XP
          </strong>
        </li>
      `;
    })
    .join('');
}


function createXPTransactionHistoryHTML({
  transactions = [],
  pagination = {},
  loggedIn = false,
  available = true
} = {}) {
  const totalCount = Math.max(
    transactions.length,
    toNumber(pagination.total, transactions.length)
  );

  if (!loggedIn) {
    return `
      <div
        style="
          margin-top: 1.25rem;
          padding: 1rem 1.2rem;
          border-radius: 14px;
          border: 1px dashed rgba(31, 41, 55, 0.18);
          font-size: 0.9rem;
          opacity: 0.85;
        "
      >
        Masuk ke akun SciQuest 7 untuk melihat riwayat transaksi XP milikmu.
      </div>
    `;
  }

  if (transactions.length === 0) {
    if (loggedIn && !available) {
      return '<p role="status">Riwayat transaksi XP belum dapat dimuat dari server.</p>';
    }
    return `
      <div
        style="
          margin-top: 1.25rem;
          padding: 1.1rem 1.25rem;
          border-radius: 14px;
          border: 1px dashed rgba(31, 41, 55, 0.18);
          background: rgba(255, 255, 255, 0.55);
        "
      >
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.35rem;">
          <strong style="font-size: 0.95rem;">Riwayat Transaksi XP</strong>
          <span style="font-size: 0.82rem; opacity: 0.75;">0 transaksi</span>
        </div>
        <p style="margin: 0; font-size: 0.9rem; opacity: 0.8;">
          Belum ada riwayat transaksi XP. Selesaikan kuis atau tantangan untuk mulai mengumpulkan XP.
        </p>
      </div>
    `;
  }

  const loadMoreButtonHTML = pagination.hasMore
    ? `
      <div style="margin-top: 0.9rem; text-align: center;">
        <button
          type="button"
          data-sq-load-more-xp
          class="sq-profile-footer-button sq-profile-footer-button--secondary"
          style="padding: 0.55rem 1.15rem; font-size: 0.85rem; cursor: pointer;"
        >
          Muat Lebih Banyak (${escapeHTML(String(transactions.length))}/${escapeHTML(String(totalCount))})
        </button>
      </div>
    `
    : '';

  return `
    <div
      class="sq-xp-history-panel"
      style="
        margin-top: 1.35rem;
        padding: 1.15rem 1.25rem;
        border-radius: 16px;
        border: 1px solid rgba(31, 41, 55, 0.1);
        background: rgba(250, 248, 245, 0.78);
      "
    >
      <div
        style="
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-bottom: 0.85rem;
        "
      >
        <strong style="font-size: 0.98rem;">Riwayat Transaksi XP</strong>
        <span style="font-size: 0.82rem; opacity: 0.75;">
          Menampilkan ${escapeHTML(String(transactions.length))} dari ${escapeHTML(String(totalCount))} transaksi
        </span>
      </div>

      <ul
        data-sq-xp-history-list
        style="
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 0.65rem;
        "
      >
        ${createXPTransactionItemsHTML(transactions)}
      </ul>

      ${loadMoreButtonHTML}
    </div>
  `;
}


function createXPSection(profileData) {
  return `
    <section class="sq-profile-panel sq-profile-xp-panel" aria-label="Level dan XP">
      <div data-sq-profile-xp></div>
      ${profileData.xp.isConsistent === false ? '<p class="sq-profile-data-warning" role="status">Total XP akun berbeda dari jumlah transaksi yang tercatat.</p>' : ''}
      <details class="sq-profile-history-details">
        <summary><span>Riwayat transaksi XP</span><span aria-hidden="true">⌄</span></summary>
        <div data-sq-profile-xp-history>
          ${createXPTransactionHistoryHTML({
            transactions: profileData.xpTransactions,
            pagination: profileData.xpPagination,
            loggedIn: profileData.loggedIn,
            available: profileData.xpHistoryAvailable
          })}
        </div>
      </details>
    </section>
  `;
}


function createBadgeSection() {
  return `
    <section id="sq-profile-badges" class="sq-profile-panel sq-profile-badges-panel" aria-label="Koleksi Lencana">
      <div data-sq-profile-badges></div>
    </section>
  `;
}


function createStatisticsSection() {
  return `
    <details class="sq-profile-history-details sq-profile-statistics-details">
      <summary><span>Statistik lengkap aktivitas belajar</span><span aria-hidden="true">⌄</span></summary>
      <div data-sq-profile-statistics></div>
    </details>
  `;
}


/* =========================================================
   PROFILE FOOTER
========================================================= */

function createProfileFooter(profileData) {
  return `
    <section class="sq-profile-footer">

      <div class="sq-profile-footer-frame" aria-hidden="true"></div>

      <div class="sq-profile-footer-decoration" aria-hidden="true">
        <span>✧</span>
        <span>✳</span>
        <span>◇</span>
      </div>

      <span class="sq-profile-footer-eyebrow">
        EVERY STEP MATTERS
      </span>

      <h2>
        Terus Bertumbuh,<br />
        <em>Terus Menjelajah.</em>
      </h2>

      <p>
        Setiap konsep yang kamu pahami adalah
        langkah baru dalam perjalanan sainsmu.
      </p>

      <div class="sq-profile-footer-actions">

        <a
          href="/materi"
          class="sq-profile-footer-button sq-profile-footer-button--primary"
          data-sq-link
        >
          Jelajahi Materi
          <span aria-hidden="true">→</span>
        </a>

        <a
          href="/quiz"
          class="sq-profile-footer-button sq-profile-footer-button--secondary"
          data-sq-link
        >
          Mulai Quiz
          <span aria-hidden="true">↗</span>
        </a>

      </div>

      <nav class="sq-profile-secondary-nav" aria-label="Pengaturan akun dan informasi aplikasi">
        ${profileData.user?.role === 'student' ? '<a href="/pengaturan" data-sq-link>Pengaturan</a>' : ''}
        <a href="/tentang" data-sq-link>Tentang Aplikasi</a>
      </nav>

    </section>
  `;
}


/* =========================================================
   PROFILE SETTINGS & ABOUT APPLICATION
========================================================= */

function createProfileSettingsSection(profileData) {
  const preferences = readAudioPreferences();
  const volume = Math.round(preferences.masterVolume * 100);
  const resetDisabled = !profileData.loggedIn;

  return `
    <section class="sq-profile-settings-section" aria-label="Pengaturan SciQuest 7">
      <article class="sq-profile-about-card">
        <div class="sq-profile-about-art">
          <span class="sq-profile-about-orbit sq-profile-about-orbit--one"></span>
          <span class="sq-profile-about-orbit sq-profile-about-orbit--two"></span>
          <img src="${robotMascot}" alt="Maskot robot SciQuest 7" loading="lazy" />
          <span class="sq-profile-about-spark sq-profile-about-spark--one">✦</span>
          <span class="sq-profile-about-spark sq-profile-about-spark--two">✧</span>
        </div>
        <div class="sq-profile-about-copy">
          <small>SCIQUEST 7 · BELAJAR IPA LEBIH SERU</small>
          <h2>Tentang Aplikasi</h2>
          <p>Jelajahi sains melalui materi interaktif, eksperimen, tantangan, dan ekspedisi di dunia SciQuest 7.</p>
          <span class="sq-profile-version">Versi 1.0</span>
        </div>
      </article>

      <section class="sq-profile-settings-card" aria-labelledby="sq-profile-settings-title">
        <header class="sq-profile-settings-heading">
          <span class="sq-profile-settings-icon" aria-hidden="true">♫</span>
          <div>
            <small>PERSONALISASI PENGALAMAN</small>
            <h2 id="sq-profile-settings-title">Pengaturan</h2>
          </div>
          <span class="sq-profile-settings-status">PREFERENSI</span>
        </header>

        <div class="sq-profile-setting-row">
          <span class="sq-profile-setting-icon" aria-hidden="true">♫</span>
          <span class="sq-profile-setting-copy">
            <strong>Musik Latar</strong>
            <small>Musik menyesuaikan dunia yang sedang kamu jelajahi.</small>
          </span>
          <label class="sq-profile-switch" aria-label="Aktifkan musik latar">
            <input type="checkbox" data-sq-audio-setting="bgm" ${preferences.bgmEnabled ? 'checked' : ''}>
            <span class="sq-profile-switch-track"></span>
          </label>
        </div>

        <div class="sq-profile-setting-row">
          <span class="sq-profile-setting-icon" aria-hidden="true">◖</span>
          <span class="sq-profile-setting-copy">
            <strong>Efek Suara (SFX)</strong>
            <small>Suara tombol, jawaban, hadiah, dan pencapaian.</small>
          </span>
          <label class="sq-profile-switch" aria-label="Aktifkan efek suara">
            <input type="checkbox" data-sq-audio-setting="sfx" ${preferences.sfxEnabled ? 'checked' : ''}>
            <span class="sq-profile-switch-track"></span>
          </label>
        </div>

        <div class="sq-profile-setting-row sq-profile-setting-row--volume">
          <span class="sq-profile-setting-icon" aria-hidden="true">◖))</span>
          <label class="sq-profile-setting-copy" for="sq-profile-master-volume">
            <strong>Volume Audio</strong>
            <small>Atur keras suara musik dan efek.</small>
          </label>
          <div class="sq-profile-volume-control">
            <input id="sq-profile-master-volume" type="range" min="0" max="100" step="1" value="${volume}" data-sq-audio-volume aria-label="Volume audio">
            <output data-sq-audio-volume-value for="sq-profile-master-volume">${volume}%</output>
          </div>
        </div>

        <div class="sq-profile-setting-row">
          <span class="sq-profile-setting-icon" aria-hidden="true">✧</span>
          <span class="sq-profile-setting-copy">
            <strong>Efek Animasi Dekoratif</strong>
            <small>Gerakan dekoratif antarmuka; transisi perpindahan halaman tetap 0,2 detik.</small>
          </span>
          <label class="sq-profile-switch" aria-label="Aktifkan efek animasi dekoratif">
            <input type="checkbox" data-sq-audio-setting="motion" ${preferences.motion ? 'checked' : ''}>
            <span class="sq-profile-switch-track"></span>
          </label>
        </div>

        <div class="sq-profile-settings-actions">
          <button type="button" class="sq-profile-reset-progress" data-sq-profile-reset-progress ${resetDisabled ? 'disabled' : ''}>
            <span aria-hidden="true">↻</span> Reset Semua Progres
          </button>
          <button type="button" class="sq-profile-settings-save" data-sq-profile-save-settings>
            Simpan Pengaturan <span aria-hidden="true">›</span>
          </button>
        </div>
        <p class="sq-profile-settings-feedback" data-sq-profile-settings-feedback role="status" aria-live="polite">
          ${resetDisabled ? 'Masuk ke akun untuk mengelola progres belajarmu.' : 'Preferensi audio dan animasi tersimpan otomatis di perangkat ini.'}
        </p>
      </section>
    </section>
  `;
}


/* =========================================================
   COMPLETE PROFILE PAGE HTML
========================================================= */

function createProfilePageHTML(
  profileData,
  {
    notices = [],
    canEditProfile = false
  } = {}
) {
  const logoutAction = canEditProfile ? `
    <button type="button" data-sq-profile-logout class="sq-profile-more-logout">Keluar dari akun</button>
  ` : '';

  const editAction = canEditProfile ? `
    <button type="button" class="sq-profile-icon-action" data-sq-profile-edit-toggle aria-expanded="false" title="Edit profil" aria-label="Edit profil">✎</button>
  ` : '';

  return `
    <main class="sq-profile-page sq-route-motion-target">
      <div class="sq-profile-pin-layout">
        <aside class="sq-profile-pin-visual" aria-label="Visual profil SciQuest 7">
          <div class="sq-profile-pin-visual-topbar">
            <span class="sq-profile-pin-brand"><i>✦</i> SCIQUEST 7</span>
            <span>FIELD GUIDE · 07</span>
          </div>
          <div class="sq-profile-pin-visual-board">
            <div class="sq-profile-pin-visual-nav">
              <span>PETA PENJELAJAH</span>
              <span>OBSERVASI · EKSPLORASI</span>
            </div>
            <div class="sq-profile-pin-visual-heading">
              <small>KARTU IDENTITAS PENJELAJAH</small>
              <h2>Jelajahi<br /><em>Keajaiban Alam.</em></h2>
              <p>Kumpulkan pengetahuan, temukan kehidupan, dan taklukkan misi sains.</p>
            </div>
            <div class="sq-profile-pin-character">
              ${createProfileArtwork(profileData)}
            </div>
            <div class="sq-profile-pin-visual-bottom">
              <div>
                <small>PENJELAJAH SCIQUEST 7</small>
                <strong>Amati alam · Temukan sains</strong>
              </div>
              <img src="${explorerBoyCharacter}" alt="" loading="lazy" />
            </div>
            <span class="sq-profile-pin-deco sq-profile-pin-deco--one">✧</span>
            <span class="sq-profile-pin-deco sq-profile-pin-deco--two">◇</span>
          </div>
          <div class="sq-profile-pin-visual-caption">
            <span>SCIQUEST 7</span>
            <span>JELAJAHI · AMATI · TEMUKAN</span>
          </div>
        </aside>

        <section class="sq-profile-pin-details" aria-label="Detail profil belajar">
          <nav class="sq-profile-pin-actions" aria-label="Aksi profil">
            <div class="sq-profile-pin-action-group">
              ${editAction}
              <a class="sq-profile-icon-action" href="#sq-profile-badges" title="Lihat lencana" aria-label="Lihat lencana">◇</a>
              <button type="button" class="sq-profile-icon-action" data-sq-profile-share title="Bagikan profil" aria-label="Bagikan profil">↥</button>
              <details class="sq-profile-more-menu">
                <summary title="Menu lainnya" aria-label="Menu lainnya">•••</summary>
                <div class="sq-profile-more-menu-popover">
                  <a href="/pengaturan" data-sq-link>Pengaturan akun</a>
                  ${logoutAction}
                </div>
              </details>
            </div>
            <a class="sq-profile-save-action" href="/progres" data-sq-link>Lihat Progres</a>
          </nav>
          <p class="sq-profile-share-feedback" data-sq-profile-share-feedback role="status" aria-live="polite"></p>

          ${createProfileIdentity(profileData, { canEditProfile })}
          ${createProfileStatusBanner(notices)}

          <header class="sq-profile-pin-heading">
            <div>
              <small>FIELD JOURNAL · DATA PENJELAJAH</small>
              <h1>Profil Penjelajah</h1>
            </div>
            <span>SCIQUEST 7 · RUANG EKSPLORASI</span>
          </header>

          <section class="sq-profile-pin-description">
            <h2>Jurnal Perjalanan</h2>
            <p>Kenali perkembanganmu, kumpulkan XP, selesaikan misi, dan terus temukan hal baru tentang sains serta alam.</p>
          </section>

          ${createProfileSettingsSection(profileData)}

          <div class="sq-profile-pin-divider"></div>

          <section class="sq-profile-pin-activity" aria-label="Ringkasan aktivitas belajar">
            <div class="sq-profile-pin-section-heading">
              <h2>Jelajahi Fitur</h2>
              <span>PINTASAN PENJELAJAH</span>
            </div>
            ${createProfileIntroduction(profileData)}
          </section>

          <section class="sq-profile-pin-learning" aria-label="Detail perjalanan belajar">
            <div class="sq-profile-pin-section-heading">
              <h2>Jurnal Kemajuan</h2>
              <span>PROGRES · XP · LENCANA</span>
            </div>
            ${createProgressSection()}
            ${createXPSection(profileData)}
            ${createBadgeSection()}
            ${createStatisticsSection()}
          </section>

          <div class="sq-profile-pin-divider"></div>

          <div class="sq-profile-pin-composer">
            <a href="/materi" data-sq-link class="sq-profile-composer-main">
              <span>Mulai perjalanan belajar berikutnya...</span>
              <strong aria-hidden="true">↗</strong>
            </a>
            <a href="/quiz" data-sq-link title="Mulai kuis" aria-label="Mulai kuis">✎</a>
            <a href="/expedition" data-sq-link title="Buka ekspedisi" aria-label="Buka ekspedisi">⌖</a>
          </div>

          <footer class="sq-profile-pin-footer">
            <span>SCIQUEST 7</span>
            <span>TERUS BERTUMBUH · TERUS MENJELAJAH</span>
            <a href="/tentang" data-sq-link>Tentang</a>
          </footer>
        </section>
      </div>
    </main>
  `;
}


/* =========================================================
   PROFILE COMPONENT INSTANCES
========================================================= */

function createProfileComponents(profileData) {
  const progressSummary = createProgressSummary({
    progress: profileData.progress
  });

  const xpSystem = createXPSystem({
    xp: profileData.xp,
    transactions: profileData.xpTransactions
  });

  const badgeCollection = createBadgeCollection({
    badges: profileData.badges,
    unlockedBadgeIds: profileData.unlockedBadgeIds,
    available: profileData.badgeDataAvailable,
    progress: {
      ...profileData.progress,
      statistics: profileData.statistics,
      totalXP: profileData.xp.totalXP
    }
  });

  const learningStatistics = createLearningStatistics({
    statistics: profileData.statistics
  });

  return {
    progressSummary,
    xpSystem,
    badgeCollection,
    learningStatistics
  };
}


/* =========================================================
   MOUNT & DESTROY PROFILE COMPONENTS
========================================================= */

function mountProfileComponents(root, components) {
  const containers = [
    {
      selector: '[data-sq-profile-progress]',
      component: components.progressSummary
    },
    {
      selector: '[data-sq-profile-xp]',
      component: components.xpSystem
    },
    {
      selector: '[data-sq-profile-badges]',
      component: components.badgeCollection
    },
    {
      selector: '[data-sq-profile-statistics]',
      component: components.learningStatistics
    }
  ];

  containers.forEach(({ selector, component }) => {
    const container = root.querySelector(selector);

    if (container && component?.mount) {
      component.mount(container);
    }
  });
}


function destroyProfileComponents(components) {
  Object.values(components).forEach((component) => {
    component?.destroy?.();
  });
}


/* =========================================================
   PROFILE NAVIGATION
========================================================= */

function handleProfileNavigation(event, navigate) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  const link = event.target.closest('a[data-sq-link]');
  if (!link) return;

  const href = link.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) {
    return;
  }

  event.preventDefault();

  if (typeof navigate === 'function') {
    navigate(href);
    return;
  }

  window.history.pushState({}, '', href);
  window.dispatchEvent(new PopStateEvent('popstate'));
}


/* =========================================================
   DATA LOADER VIA SERVICES
========================================================= */

async function loadProfileServicesData(state) {
  let loggedIn = Boolean(isAuthenticated());
  const notices = [];

  let backendProfile = null;
  let backendProgress = null;
  let backendXPData = null;

  if (!loggedIn) {
    notices.push({
      type: 'auth',
      message: 'Kamu sedang melihat halaman profil dalam mode tamu. Silakan masuk untuk memuat profil, progres belajar, dan riwayat XP dari akunmu.'
    });

    const profileData = createProfileData(state, { loggedIn: false });
    return {
      profileData,
      notices,
      canEditProfile: false
    };
  }

  const fetchProfileFn = getProfileFetcher();

  const [profileResult, progressResult, xpResult] = await Promise.allSettled([
    fetchProfileFn
      ? fetchProfileFn()
      : Promise.reject(new Error('Service profil tidak tersedia.')),
    getMyProgress(),
    getXPTransactions({ limit: INITIAL_XP_HISTORY_LIMIT })
  ]);

  const authExpired = [profileResult, progressResult, xpResult].some(
    (result) => result.status === 'rejected' && Number(result.reason?.status) === 401
  );

  if (authExpired) {
    clearAuthSession();
    state?.setGuest?.();
    loggedIn = false;

    notices.push({
      type: 'auth',
      message: 'Sesi login telah berakhir atau tidak valid. Silakan masuk kembali untuk mengakses data profilmu.'
    });

    const profileData = createProfileData(state, { loggedIn: false });
    return {
      profileData,
      notices,
      canEditProfile: false
    };
  }

  if (profileResult.status === 'fulfilled') {
    backendProfile = unwrapServicePayload(profileResult.value);
  } else {
    console.warn('[SciQuest 7] Gagal memuat profil dari profil-service:', profileResult.reason);
    notices.push({
      type: 'error',
      message: profileResult.reason?.message || 'Gagal memuat informasi profil dari server.'
    });
  }

  if (progressResult.status === 'fulfilled') {
    backendProgress = progressResult.value;
  } else {
    console.warn('[SciQuest 7] Gagal memuat progres dari progres-service:', progressResult.reason);
    notices.push({
      type: 'error',
      message: progressResult.reason?.message || 'Gagal memuat progres pembelajaran dari server.'
    });
  }

  if (xpResult.status === 'fulfilled') {
    backendXPData = xpResult.value;
  } else {
    console.warn('[SciQuest 7] Gagal memuat riwayat XP dari progres-service:', xpResult.reason);
    notices.push({
      type: 'error',
      message: xpResult.reason?.message || 'Gagal memuat riwayat transaksi XP dari server.'
    });
  }

  const profileData = createProfileData(state, {
    loggedIn: true,
    backendProfile,
    backendProgress,
    backendXPData
  });

  syncApplicationState(state, profileData);

  return {
    profileData,
    notices,
    canEditProfile: Boolean(loggedIn && getProfileUpdater())
  };
}


/* =========================================================
   MAIN PAGE RENDERER
========================================================= */

export async function renderPage({ state, navigate } = {}) {
  let currentBundle = await loadProfileServicesData(state);

  let components = createProfileComponents(currentBundle.profileData);

  let root = null;
  let isMounted = false;
  let clickHandler = null;
  let submitHandler = null;
  let changeHandler = null;
  let inputHandler = null;

  function renderCurrentTree() {
    if (!root) return;

    destroyProfileComponents(components);
    components = createProfileComponents(currentBundle.profileData);

    const template = document.createElement('template');
    template.innerHTML = createProfilePageHTML(currentBundle.profileData, {
      notices: currentBundle.notices,
      canEditProfile: currentBundle.canEditProfile
    }).trim();

    const nextMain = template.content.firstElementChild;
    if (nextMain) {
      root.innerHTML = nextMain.innerHTML;
      mountProfileComponents(root, components);
    }
  }

  async function handleReloadData(button) {
    if (button) {
      button.disabled = true;
      button.textContent = 'Memuat...';
    }

    try {
      currentBundle = await loadProfileServicesData(state);
      renderCurrentTree();
    } finally {
      if (button && document.body.contains(button)) {
        button.disabled = false;
        button.textContent = 'Muat Ulang Data';
      }
    }
  }

  async function handleLoadMoreXP(button) {
    if (!root || !currentBundle.profileData.loggedIn) return;

    const currentList = currentBundle.profileData.xpTransactions || [];

    if (button) {
      button.disabled = true;
      button.textContent = 'Memuat...';
    }

    try {
      const nextPage = await getXPTransactions({
        limit: INITIAL_XP_HISTORY_LIMIT,
        offset: currentList.length
      });

      const mergedTransactions = [
        ...currentList,
        ...(Array.isArray(nextPage.transactions) ? nextPage.transactions : [])
      ];

      currentBundle = {
        ...currentBundle,
        profileData: {
          ...currentBundle.profileData,
          xpTransactions: mergedTransactions,
          xpPagination: nextPage.pagination || currentBundle.profileData.xpPagination
        }
      };

      const historyHost = root.querySelector('[data-sq-profile-xp-history]');
      if (historyHost) {
        historyHost.innerHTML = createXPTransactionHistoryHTML({
          transactions: currentBundle.profileData.xpTransactions,
          pagination: currentBundle.profileData.xpPagination,
          loggedIn: currentBundle.profileData.loggedIn,
          available: true
        });
      }
    } catch (error) {
      if (Number(error?.status) === 401) {
        clearAuthSession();
        state?.setGuest?.();
        currentBundle = await loadProfileServicesData(state);
        renderCurrentTree();
        return;
      }

      if (button && document.body.contains(button)) {
        button.disabled = false;
        button.textContent = 'Gagal memuat, coba lagi';
      }
    }
  }

  async function handleProfileResetProgress(button) {
    if (!root || !currentBundle.profileData.loggedIn) return;

    const accepted = window.confirm(
      'RESET SEMUA PROGRES?\n\nProgres materi, percobaan quiz dan tantangan, XP, lencana, achievement, streak, serta save ekspedisi akan dihapus permanen dari akun ini. Nama, email, dan profil tetap aman.\n\nTindakan ini tidak dapat dibatalkan.'
    );
    if (!accepted) return;

    const feedback = root.querySelector('[data-sq-profile-settings-feedback]');
    if (button) {
      button.disabled = true;
      button.textContent = 'Mereset progres...';
    }
    if (feedback) feedback.textContent = 'Menghapus progres akun dengan aman...';

    try {
      const result = await resetMyProgress();
      state?.resetLearningProgress?.();

      currentBundle = await loadProfileServicesData(state);
      renderCurrentTree();

      const nextFeedback = root?.querySelector('[data-sq-profile-settings-feedback]');
      if (nextFeedback) {
        nextFeedback.textContent = result.message || 'Semua progres berhasil direset. Profil akunmu tetap aman.';
      }
    } catch (error) {
      const nextFeedback = root?.querySelector('[data-sq-profile-settings-feedback]');
      if (nextFeedback) {
        nextFeedback.textContent = error?.message || 'Reset progres gagal. Periksa koneksi backend lalu coba lagi.';
      }
      if (button && document.body.contains(button)) {
        button.disabled = false;
        button.innerHTML = '<span aria-hidden="true">↻</span> Reset Semua Progres';
      }
    } finally {
      if (button && document.body.contains(button)) {
        button.disabled = false;
        button.innerHTML = '<span aria-hidden="true">↻</span> Reset Semua Progres';
      }
    }
  }

  function readSettingsControls() {
    return {
      bgmEnabled: Boolean(root?.querySelector('[data-sq-audio-setting="bgm"]')?.checked),
      sfxEnabled: Boolean(root?.querySelector('[data-sq-audio-setting="sfx"]')?.checked),
      motion: Boolean(root?.querySelector('[data-sq-audio-setting="motion"]')?.checked),
      masterVolume: Math.max(0, Math.min(1, Number(root?.querySelector('[data-sq-audio-volume]')?.value ?? 70) / 100))
    };
  }

  async function handleProfileEditSubmit(form) {
    const updateProfileFn = getProfileUpdater();
    if (!updateProfileFn || !root) return;

    const input = form.querySelector('input[name="name"]');
    const emailInput = form.querySelector('input[name="email"]');
    const submitBtn = form.querySelector('[data-sq-profile-edit-submit]');
    const feedback = form.querySelector('[data-sq-profile-edit-feedback]');

    const trimmedName = String(input?.value ?? '').trim();
    const normalizedEmail = String(emailInput?.value ?? '').trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      if (feedback) {
        feedback.textContent = 'Nama harus terdiri dari 2 hingga 100 karakter.';
      }
      return;
    }

    if (normalizedEmail.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      if (feedback) feedback.textContent = 'Masukkan alamat email yang valid (maksimal 150 karakter).';
      emailInput?.focus();
      return;
    }

    const updates = {};
    if (trimmedName !== currentBundle.profileData.user.name) updates.name = trimmedName;
    if (normalizedEmail !== String(currentBundle.profileData.user.email || '').toLowerCase()) updates.email = normalizedEmail;
    if (Object.keys(updates).length === 0) {
      if (feedback) feedback.textContent = 'Tidak ada perubahan untuk disimpan.';
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Menyimpan...';
    }

    if (feedback) {
      feedback.textContent = '';
    }

    try {
      const response = await updateProfileFn(updates);
      const payload = unwrapServicePayload(response);
      const updatedName =
        payload?.user?.name ||
        payload?.name ||
        (updates.name || currentBundle.profileData.user.name);
      const updatedEmail = payload?.user?.email || payload?.email || updates.email || currentBundle.profileData.user.email;

      currentBundle = {
        ...currentBundle,
        profileData: {
          ...currentBundle.profileData,
          user: {
            ...currentBundle.profileData.user,
            name: updatedName,
            email: updatedEmail,
            initials: getInitials(updatedName)
          }
        }
      };

      syncApplicationState(state, currentBundle.profileData);

      const nameEl = root.querySelector('[data-sq-profile-display-name]');
      if (nameEl) {
        nameEl.textContent = updatedName;
      }

      const initialsEl = root.querySelector('[data-sq-profile-initials]');
      if (initialsEl) {
        initialsEl.textContent = getInitials(updatedName);
      }

      const emailEl = root.querySelector('[data-sq-profile-email]');
      if (emailEl) emailEl.textContent = updatedEmail || 'Email tidak tersedia';

      if (input) input.value = updatedName;
      if (emailInput) emailInput.value = updatedEmail || '';
      if (feedback) feedback.textContent = payload?.message || 'Profil berhasil diperbarui.';

    } catch (error) {
      if (Number(error?.status) === 401) {
        clearAuthSession();
        state?.setGuest?.();
        currentBundle = await loadProfileServicesData(state);
        renderCurrentTree();
        return;
      }

      if (feedback) {
        feedback.textContent = error?.message || 'Gagal memperbarui profil.';
      }
    } finally {
      if (submitBtn && document.body.contains(submitBtn)) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Simpan';
      }
    }
  }

  return {
    html: createProfilePageHTML(currentBundle.profileData, {
      notices: currentBundle.notices,
      canEditProfile: currentBundle.canEditProfile
    }),

    mount() {
      if (isMounted) return;

      root = document.querySelector('.sq-profile-page');

      if (!root) {
        throw new Error(
          'Profile page tidak ditemukan saat proses mount.'
        );
      }

      isMounted = true;

      mountProfileComponents(root, components);

      clickHandler = (event) => {
        const shareButton = event.target.closest('[data-sq-profile-share]');
        if (shareButton) {
          event.preventDefault();
          const feedback = root.querySelector('[data-sq-profile-share-feedback]');
          const shareData = {
            title: 'Profil Belajar SciQuest 7',
            text: 'Lihat perjalanan belajar di SciQuest 7.',
            url: window.location.href
          };
          shareButton.disabled = true;
          const shareTask = async () => {
            try {
              if (navigator.share) {
                await navigator.share(shareData);
                if (feedback) feedback.textContent = 'Profil berhasil dibagikan.';
              } else if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareData.url);
                if (feedback) feedback.textContent = 'Tautan profil berhasil disalin.';
              } else if (feedback) {
                feedback.textContent = 'Fitur berbagi tidak tersedia di browser ini.';
              }
            } catch (error) {
              if (error?.name !== 'AbortError' && feedback) {
                feedback.textContent = 'Profil belum dapat dibagikan. Coba lagi.';
              }
            } finally {
              shareButton.disabled = false;
            }
          };
          shareTask();
          return;
        }

        const logoutButton = event.target.closest('[data-sq-profile-logout]');
        if (logoutButton) {
          event.preventDefault();
          if (!window.confirm('Apakah kamu yakin ingin keluar dari akun SciQuest7?')) return;
          logoutButton.disabled = true;
          logoutButton.textContent = 'Keluar…';
          clearAuthSession({ state });
          return;
        }

        const retryBtn = event.target.closest('[data-sq-profile-retry]');
        if (retryBtn) {
          event.preventDefault();
          handleReloadData(retryBtn);
          return;
        }

        const loadMoreBtn = event.target.closest('[data-sq-load-more-xp]');
        if (loadMoreBtn) {
          event.preventDefault();
          handleLoadMoreXP(loadMoreBtn);
          return;
        }

        const editToggleBtn = event.target.closest('[data-sq-profile-edit-toggle]');
        if (editToggleBtn) {
          event.preventDefault();
          const form = root.querySelector('[data-sq-profile-edit-form]');
          if (form) {
            const nextHidden = !form.hidden;
            form.hidden = nextHidden;
            editToggleBtn.setAttribute('aria-expanded', String(!nextHidden));
            if (!nextHidden) {
              form.querySelector('input[name="name"]')?.focus();
            }
          }
          return;
        }

        const editCancelBtn = event.target.closest('[data-sq-profile-edit-cancel]');
        if (editCancelBtn) {
          event.preventDefault();
          const form = root.querySelector('[data-sq-profile-edit-form]');
          const toggleBtn = root.querySelector('[data-sq-profile-edit-toggle]');
          if (form) {
            form.hidden = true;
          }
          if (toggleBtn) {
            toggleBtn.setAttribute('aria-expanded', 'false');
          }
          return;
        }

        const resetProgressButton = event.target.closest('[data-sq-profile-reset-progress]');
        if (resetProgressButton) {
          event.preventDefault();
          handleProfileResetProgress(resetProgressButton);
          return;
        }

        const saveSettingsButton = event.target.closest('[data-sq-profile-save-settings]');
        if (saveSettingsButton) {
          event.preventDefault();
          const savedPreferences = saveAudioPreferences(readSettingsControls());
          playSfx('button-click', { dedupeKey: 'profile-save-settings' });
          const feedback = root.querySelector('[data-sq-profile-settings-feedback]');
          if (feedback) {
            feedback.textContent = savedPreferences.motion
              ? 'Pengaturan berhasil disimpan. Musik, SFX, volume, dan animasi siap digunakan.'
              : 'Pengaturan berhasil disimpan. Animasi transisi dinonaktifkan.';
          }
          saveSettingsButton.textContent = 'Tersimpan ✓';
          window.setTimeout(() => {
            if (document.body.contains(saveSettingsButton)) {
              saveSettingsButton.innerHTML = 'Simpan Pengaturan <span aria-hidden="true">›</span>';
            }
          }, 1800);
          return;
        }

        handleProfileNavigation(event, navigate);
      };

      changeHandler = (event) => {
        const setting = event.target.closest('[data-sq-audio-setting]');
        if (!setting) return;

        const key = setting.dataset.sqAudioSetting;
        const patch = key === 'bgm'
          ? { bgmEnabled: setting.checked }
          : key === 'sfx'
            ? { sfxEnabled: setting.checked }
            : key === 'motion'
              ? { motion: setting.checked }
              : null;
        if (!patch) return;

        saveAudioPreferences(patch);
        if (setting.checked) playSfx('button-click', { dedupeKey: `profile-setting-${key}` });
        const feedback = root.querySelector('[data-sq-profile-settings-feedback]');
        if (feedback) feedback.textContent = 'Pengaturan diterapkan dan tersimpan otomatis.';
      };

      inputHandler = (event) => {
        const slider = event.target.closest('[data-sq-audio-volume]');
        if (!slider) return;

        const value = Math.max(0, Math.min(100, Number(slider.value) || 0));
        const output = root.querySelector('[data-sq-audio-volume-value]');
        if (output) output.textContent = `${value}%`;
        saveAudioPreferences({ masterVolume: value / 100 });
        const feedback = root.querySelector('[data-sq-profile-settings-feedback]');
        if (feedback) feedback.textContent = `Volume audio: ${value}% · tersimpan otomatis.`;
      };

      submitHandler = (event) => {
        const editForm = event.target.closest('[data-sq-profile-edit-form]');
        if (editForm) {
          event.preventDefault();
          handleProfileEditSubmit(editForm);
        }
      };

      root.addEventListener('click', clickHandler);
      root.addEventListener('change', changeHandler);
      root.addEventListener('input', inputHandler);
      root.addEventListener('submit', submitHandler);
    },

    destroy() {
      if (!isMounted) return;

      if (root && clickHandler) {
        root.removeEventListener('click', clickHandler);
      }

      if (root && submitHandler) {
        root.removeEventListener('submit', submitHandler);
      }
      if (root && changeHandler) {
        root.removeEventListener('change', changeHandler);
      }
      if (root && inputHandler) {
        root.removeEventListener('input', inputHandler);
      }

      clickHandler = null;
      submitHandler = null;
      changeHandler = null;
      inputHandler = null;
      destroyProfileComponents(components);
      root = null;
      isMounted = false;
    }
  };
}

export default renderPage;
