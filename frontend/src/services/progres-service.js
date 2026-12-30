import { api } from './api.js';

// =========================================================
// SCIQUEST 7 — PROGRES SERVICE
// File: frontend/src/services/progres-service.js
// =========================================================
//
// Endpoint backend yang tersedia:
//
// GET   /api/progress
// PATCH /api/progress/subchapters/:id
// GET   /api/progress/xp-transactions
// GET   /api/profile
//
// Autentikasi menggunakan access token.
// Identitas pengguna ditentukan oleh backend.
//
// =========================================================


// =========================================================
// 1. ENDPOINT CONFIGURATION
// =========================================================

const PROGRESS_ENDPOINTS = {
  overview: '/progress',
  adventure: '/progress/adventure',

  subchapter: (id) =>
    `/progress/subchapters/${id}`,

  xpTransactions: '/progress/xp-transactions',

  activityHistory: '/progress/activity-history',

  profile: '/profile'
};

const VALID_XP_SOURCE_TYPES = Object.freeze([
  'challenge',
  'quiz'
]);

const DEFAULT_XP_HISTORY_LIMIT = 50;
const MAX_XP_HISTORY_LIMIT = 100;
const XP_PER_LEVEL = 100;


// =========================================================
// 2. VALIDATION & ERROR HANDLING
// =========================================================

function validateId(id, fieldName = 'ID') {
  const normalizedId = Number(id);

  if (
    !Number.isInteger(normalizedId) ||
    normalizedId <= 0
  ) {
    throw new TypeError(
      `${fieldName} harus berupa bilangan bulat positif.`
    );
  }

  return normalizedId;
}

function normalizeServiceError(error, fallbackMessage) {
  if (!error || typeof error !== 'object') {
    return new Error(fallbackMessage);
  }

  const status = Number(error.status ?? 0);
  const rawMessage = typeof error.message === 'string'
    ? error.message.trim()
    : '';

  let message = rawMessage || fallbackMessage;

  if (
    status === 0 &&
    (
      !rawMessage ||
      /failed to fetch|networkerror|load failed/i.test(rawMessage)
    )
  ) {
    message = 'Gagal terhubung ke server. Periksa koneksi internet atau status backend.';
  } else if (status === 401 && !rawMessage) {
    message = 'Sesi login tidak valid atau telah kedaluwarsa. Silakan masuk kembali.';
  } else if (status === 404 && !rawMessage) {
    message = 'Data progres tidak ditemukan.';
  }

  const normalizedError = new Error(message);

  if (error.status !== undefined) {
    normalizedError.status = error.status;
  }

  if (error.code !== undefined) {
    normalizedError.code = error.code;
  }

  if (error.data !== undefined) {
    normalizedError.data = error.data;
  }

  return normalizedError;
}

function buildXPTransactionsQuery(options = {}) {
  if (
    options !== undefined &&
    options !== null &&
    (typeof options !== 'object' || Array.isArray(options))
  ) {
    throw new TypeError(
      'Parameter filter riwayat XP harus berupa objek.'
    );
  }

  const {
    limit,
    page,
    offset,
    sourceType
  } = options || {};

  const query = {};

  if (limit !== undefined && limit !== null && String(limit).trim() !== '') {
    const parsedLimit = Number(limit);
    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > MAX_XP_HISTORY_LIMIT
    ) {
      throw new TypeError(
        `Parameter limit harus berupa bilangan bulat antara 1 hingga ${MAX_XP_HISTORY_LIMIT}.`
      );
    }
    query.limit = parsedLimit;
  }

  if (offset !== undefined && offset !== null && String(offset).trim() !== '') {
    const parsedOffset = Number(offset);
    if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
      throw new TypeError(
        'Parameter offset harus berupa bilangan bulat non-negatif.'
      );
    }
    query.offset = parsedOffset;
  } else if (page !== undefined && page !== null && String(page).trim() !== '') {
    const parsedPage = Number(page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      throw new TypeError(
        'Parameter page harus berupa bilangan bulat positif.'
      );
    }
    query.page = parsedPage;
  }

  if (
    sourceType !== undefined &&
    sourceType !== null &&
    String(sourceType).trim() !== ''
  ) {
    const normalizedSourceType = String(sourceType).trim().toLowerCase();
    if (!VALID_XP_SOURCE_TYPES.includes(normalizedSourceType)) {
      throw new TypeError(
        'Parameter sourceType tidak valid. Gunakan "quiz" atau "challenge".'
      );
    }
    query.sourceType = normalizedSourceType;
  }

  return query;
}


// =========================================================
// 3. RESPONSE HANDLER
// =========================================================

function unwrapResponse(response) {
  if (
    response &&
    typeof response === 'object' &&
    response.data !== undefined
  ) {
    return response.data;
  }

  return response;
}

function extractObject(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (
    !payload ||
    typeof payload !== 'object' ||
    Array.isArray(payload)
  ) {
    throw new Error(
      'Format respons dari server tidak valid.'
    );
  }

  for (const key of possibleKeys) {
    if (
      payload[key] &&
      typeof payload[key] === 'object' &&
      !Array.isArray(payload[key])
    ) {
      return payload[key];
    }
  }

  return payload;
}

function resolveChapterCollection(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  const candidates = [
    payload.chapters,
    payload.materials,
    payload.progressList,
    payload.items,
    payload.progress?.chapters,
    payload.progress?.materials,
    payload.data?.chapters,
    payload.data?.materials
  ];

  for (const list of candidates) {
    if (Array.isArray(list)) {
      return list;
    }
  }

  return null;
}


// =========================================================
// 4. SUBCHAPTER PROGRESS NORMALIZER
// =========================================================

function normalizeSubchapterProgress(item) {
  if (
    !item ||
    typeof item !== 'object'
  ) {
    throw new Error(
      'Data progres subbab tidak valid.'
    );
  }

  const subchapterId = Number(
    item.subchapterId ??
    item.subchapter_id ??
    item.id_subchapter ??
    item.id
  );

  const isCompleted =
    item.isCompleted === true ||
    item.is_completed === true ||
    Number(item.is_completed) === 1;

  return {
    id: Number.isInteger(Number(item.id))
      ? Number(item.id)
      : null,

    subchapterId,

    title: String(item.title ?? ''),

    isCompleted,

    completedAt:
      item.completedAt ??
      item.completed_at ??
      null
  };
}


// =========================================================
// 5. CHAPTER PROGRESS NORMALIZER
// =========================================================

function normalizeChapterProgress(chapter) {
  if (
    !chapter ||
    typeof chapter !== 'object'
  ) {
    throw new Error(
      'Data progres bab tidak valid.'
    );
  }

  const subchapters = Array.isArray(chapter.subchapters)
    ? chapter.subchapters.map(
        normalizeSubchapterProgress
      )
    : [];

  const totalLessons = Math.max(
    0,
    Number(
      chapter.totalLessons ??
      chapter.totalSubchapters ??
      chapter.total_subchapters ??
      subchapters.length
    ) || 0
  );

  const derivedCompleted = subchapters.filter(
    (item) => item.isCompleted
  ).length;

  const completedLessons = Math.max(
    0,
    Number(
      chapter.completedLessons ??
      chapter.completedSubchapters ??
      chapter.completed_subchapters ??
      derivedCompleted
    ) || 0
  );

  const percentage = totalLessons > 0
    ? Math.min(
        100,
        Math.round(
          (completedLessons / totalLessons) * 100
        )
      )
    : 0;

  return {
    chapterId: Number(
      chapter.chapterId ??
      chapter.chapter_id ??
      chapter.id
    ),

    title: String(chapter.title ?? ''),

    totalLessons,

    completedLessons,

    percentage,

    isCompleted:
      chapter.isCompleted === true ||
      (
        totalLessons > 0 &&
        completedLessons >= totalLessons
      ),

    subchapters
  };
}


// =========================================================
// 6. LEARNING PROGRESS NORMALIZER
// =========================================================

function normalizeLearningProgress(response) {
  const payload = extractObject(
    response,
    ['progress', 'data']
  );

  const sourceMaterials = resolveChapterCollection(payload);

  if (!Array.isArray(sourceMaterials)) {
    throw new Error(
      'Daftar progres materi dari server tidak valid.'
    );
  }

  const materials = sourceMaterials.map(
    normalizeChapterProgress
  );

  const completedLessons = materials.reduce(
    (total, item) =>
      total + item.completedLessons,
    0
  );

  const totalLessons = materials.reduce(
    (total, item) =>
      total + item.totalLessons,
    0
  );

  const completedMaterials = materials.filter(
    (item) => item.isCompleted
  ).length;

  const completionPercentage = totalLessons > 0
    ? Math.round(
        (completedLessons / totalLessons) * 100
      )
    : 0;

  return {
    materials,

    chapters: materials,

    completedMaterials,

    totalMaterials: materials.length,

    completedLessons,

    totalLessons,

    completionPercentage
  };
}


// =========================================================
// 7. XP TRANSACTIONS & SUMMARY NORMALIZERS
// =========================================================

function buildFallbackXPDescription(sourceType, sourceId, sourceTitle) {
  const cleanTitle = typeof sourceTitle === 'string' && sourceTitle.trim() !== ''
    ? sourceTitle.trim()
    : null;

  if (sourceType === 'quiz') {
    return cleanTitle
      ? `Menyelesaikan kuis: ${cleanTitle}`
      : `Menyelesaikan kuis #${sourceId}`;
  }

  if (sourceType === 'challenge') {
    return cleanTitle
      ? `Menyelesaikan tantangan: ${cleanTitle}`
      : `Menyelesaikan tantangan #${sourceId}`;
  }

  return cleanTitle || `Perolehan XP #${sourceId}`;
}

function normalizeXPTransaction(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    throw new Error(
      'Data transaksi XP dari server tidak valid.'
    );
  }

  const id = validateId(item.id, 'ID transaksi XP');

  const sourceType = String(
    item.sourceType ??
    item.source_type ??
    ''
  ).trim().toLowerCase();

  const sourceId = Number(
    item.sourceId ??
    item.source_id ??
    0
  ) || 0;

  const rawTitle = item.sourceTitle ?? item.source_title ?? null;
  const sourceTitle = rawTitle != null && String(rawTitle).trim() !== ''
    ? String(rawTitle).trim()
    : null;

  const rawDescription = typeof item.description === 'string'
    ? item.description.trim()
    : '';

  const rawUserId = item.userId ?? item.user_id;
  const userId = rawUserId != null && Number.isInteger(Number(rawUserId))
    ? Number(rawUserId)
    : null;

  return {
    id,
    userId,
    sourceType,
    sourceId,
    sourceTitle,
    description:
      rawDescription ||
      buildFallbackXPDescription(sourceType, sourceId, sourceTitle),
    xpAmount: Math.max(
      0,
      Number(item.xpAmount ?? item.xp_amount ?? 0) || 0
    ),
    createdAt:
      item.createdAt ??
      item.created_at ??
      null
  };
}

function normalizeXPSummaryPayload(rawSummary = {}) {
  const summary =
    rawSummary && typeof rawSummary === 'object' && !Array.isArray(rawSummary)
      ? rawSummary
      : {};

  const rawBreakdown =
    summary.breakdown &&
    typeof summary.breakdown === 'object' &&
    !Array.isArray(summary.breakdown)
      ? summary.breakdown
      : {};

  const challengeXP = Math.max(
    0,
    Number(rawBreakdown.challengeXP ?? rawBreakdown.challenge_xp ?? 0) || 0
  );

  const quizXP = Math.max(
    0,
    Number(rawBreakdown.quizXP ?? rawBreakdown.quiz_xp ?? 0) || 0
  );

  const challengeTransactions = Math.max(
    0,
    Number(
      rawBreakdown.challengeTransactions ??
      rawBreakdown.challenge_transactions ??
      0
    ) || 0
  );

  const quizTransactions = Math.max(
    0,
    Number(
      rawBreakdown.quizTransactions ??
      rawBreakdown.quiz_transactions ??
      0
    ) || 0
  );

  const recordedTotalXP = Math.max(
    0,
    Number(
      summary.recordedTotalXP ??
      summary.recorded_total_xp ??
      (challengeXP + quizXP)
    ) || 0
  );

  const totalXP = Math.max(
    0,
    Number(summary.totalXP ?? summary.total_xp ?? recordedTotalXP) || 0
  );

  const nextLevelXP = Math.max(
    1,
    Number(summary.nextLevelXP ?? summary.next_level_xp ?? XP_PER_LEVEL) || XP_PER_LEVEL
  );

  const level = Math.max(
    1,
    Number(summary.level) || (Math.floor(totalXP / nextLevelXP) + 1)
  );

  const currentLevelXP = summary.currentLevelXP !== undefined
    ? Math.max(0, Number(summary.currentLevelXP) || 0)
    : (totalXP % nextLevelXP);

  const remainingXP = summary.remainingXP !== undefined
    ? Math.max(0, Number(summary.remainingXP) || 0)
    : (nextLevelXP - currentLevelXP);

  const transactionsCount = Math.max(
    0,
    Number(
      summary.transactionsCount ??
      summary.transactions_count ??
      (challengeTransactions + quizTransactions)
    ) || 0
  );

  return {
    totalXP,
    recordedTotalXP,
    isConsistent:
      typeof summary.isConsistent === 'boolean'
        ? summary.isConsistent
        : totalXP === recordedTotalXP,
    level,
    currentLevelXP,
    nextLevelXP,
    remainingXP,
    transactionsCount,
    breakdown: {
      challengeXP,
      quizXP,
      challengeTransactions,
      quizTransactions
    }
  };
}

function normalizeXPPagination(rawPagination, itemCount, query = {}) {
  const pagination =
    rawPagination &&
    typeof rawPagination === 'object' &&
    !Array.isArray(rawPagination)
      ? rawPagination
      : {};

  const limit = Math.max(
    1,
    Number(pagination.limit ?? query.limit ?? DEFAULT_XP_HISTORY_LIMIT) ||
      DEFAULT_XP_HISTORY_LIMIT
  );

  const offset = Math.max(
    0,
    Number(
      pagination.offset ??
      query.offset ??
      (query.page ? (Number(query.page) - 1) * limit : 0)
    ) || 0
  );

  const total = Math.max(
    itemCount,
    Number(pagination.total ?? itemCount) || 0
  );

  const page = Math.max(
    1,
    Number(pagination.page ?? (Math.floor(offset / limit) + 1)) || 1
  );

  const totalPages = total > 0
    ? Math.max(1, Number(pagination.totalPages ?? Math.ceil(total / limit)) || 1)
    : 0;

  const hasMore = typeof pagination.hasMore === 'boolean'
    ? pagination.hasMore
    : (offset + itemCount < total);

  return {
    total,
    limit,
    offset,
    page,
    totalPages,
    hasMore
  };
}

function normalizeXPTransactionsResponse(response, query = {}) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) {
    const transactions = payload.map(normalizeXPTransaction);
    return {
      transactions,
      summary: normalizeXPSummaryPayload({}),
      pagination: normalizeXPPagination(null, transactions.length, query)
    };
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(
      'Format respons riwayat transaksi XP dari server tidak valid.'
    );
  }

  const rawList = Array.isArray(payload.transactions)
    ? payload.transactions
    : Array.isArray(payload.items)
      ? payload.items
      : null;

  if (!Array.isArray(rawList)) {
    throw new Error(
      'Server tidak mengirimkan daftar transaksi XP dalam format yang sesuai.'
    );
  }

  const transactions = rawList.map(normalizeXPTransaction);
  const summary = normalizeXPSummaryPayload(payload.summary);
  const pagination = normalizeXPPagination(
    payload.pagination,
    transactions.length,
    query
  );

  return {
    transactions,
    summary,
    pagination
  };
}


// =========================================================
// 8. GET MY LEARNING PROGRESS
// =========================================================

/**
 * GET /api/progress
 *
 * Mengambil progres semua bab dan subbab
 * milik pengguna yang sedang login.
 */
export async function getMyProgress() {
  try {
    const response = await api.get(
      PROGRESS_ENDPOINTS.overview
    );

    return normalizeLearningProgress(response);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat progres pembelajaran.'
    );
  }
}

export async function getAdventureProgress(){
  try{const response=await api.get(PROGRESS_ENDPOINTS.adventure);return extractObject(response)}
  catch(error){throw normalizeServiceError(error,'Gagal memuat progres petualangan.')}
}


// =========================================================
// 9. GET SUBCHAPTER PROGRESS
// =========================================================

/**
 * Mengambil status subbab dari GET /api/progress
 * lalu mencocokkannya berdasarkan ID subbab.
 */
export async function getSubchapterProgress(
  subchapterId
) {
  const id = validateId(
    subchapterId,
    'ID subbab'
  );

  const progress = await getMyProgress();

  for (const chapter of progress.materials) {
    const subchapter = chapter.subchapters.find(
      (item) => item.subchapterId === id
    );

    if (subchapter) {
      return {
        ...subchapter,
        chapterId: chapter.chapterId
      };
    }
  }

  throw new Error(
    `Subbab dengan ID ${id} tidak ditemukan.`
  );
}


// =========================================================
// 10. MARK SUBCHAPTER AS COMPLETED
// =========================================================

/**
 * PATCH /api/progress/subchapters/:id
 *
 * Body:
 * {
 *   isCompleted: true
 * }
 *
 * Backend menentukan user_id melalui token.
 * Frontend tidak mengirim user_id atau XP.
 */
export async function markSubchapterCompleted(
  subchapterId
) {
  const id = validateId(
    subchapterId,
    'ID subbab'
  );

  try {
    const response = await api.patch(
      PROGRESS_ENDPOINTS.subchapter(id),
      {
        isCompleted: true
      }
    );

    const payload = unwrapResponse(response);

    if (
      !payload ||
      payload.status !== 'success'
    ) {
      throw new Error(
        payload?.message ||
        'Gagal memperbarui progres subbab.'
      );
    }

    // Ambil kembali data progres terbaru
    // agar format hasil konsisten dengan GET /progress.
    const progress = await getSubchapterProgress(id);

    return {
      success: true,

      progress,

      message:
        payload.message ||
        'Progres subbab berhasil diperbarui.'
    };
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memperbarui status subbab.'
    );
  }
}


// =========================================================
// 11. GET XP OVERVIEW
// =========================================================

/**
 * Ringkasan XP diambil dari:
 * GET /api/profile
 *
 * Backend sudah mengirim:
 * - user.totalXP
 * - xp.totalXP
 * - xp.breakdown
 *
 * XP berasal dari penyelesaian quiz dan challenge.
 */
export async function getXPOverview() {
  try {
    const response = await api.get(
      PROGRESS_ENDPOINTS.profile
    );

    const payload = extractObject(response);

    const xpData = payload.xp ?? {};
    const breakdown = xpData.breakdown ?? {};

    const totalXP = Math.max(
      0,
      Number(
        xpData.totalXP ??
        payload.user?.totalXP ??
        0
      ) || 0
    );

    const challengeTransactions = Number(
      breakdown.challengeTransactions ?? 0
    ) || 0;

    const quizTransactions = Number(
      breakdown.quizTransactions ?? 0
    ) || 0;

    const transactionsCount =
      challengeTransactions + quizTransactions;

    // Sistem level frontend:
    // Setiap 100 XP naik satu level.
    const xpPerLevel = XP_PER_LEVEL;

    const level = Math.floor(
      totalXP / xpPerLevel
    ) + 1;

    const currentLevelXP = totalXP % xpPerLevel;

    return {
      totalXP,

      level,

      currentLevelXP,

      nextLevelXP: xpPerLevel,

      remainingXP: xpPerLevel - currentLevelXP,

      transactionsCount,

      breakdown: {
        challengeXP: Number(
          breakdown.challengeXP ?? 0
        ) || 0,

        quizXP: Number(
          breakdown.quizXP ?? 0
        ) || 0,

        challengeTransactions,

        quizTransactions
      }
    };
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat ringkasan XP.'
    );
  }
}


// =========================================================
// 12. GET XP TRANSACTIONS
// =========================================================

/**
 * GET /api/progress/xp-transactions
 *
 * Mengambil riwayat transaksi XP milik pengguna yang sedang login.
 * Identitas pengguna ditentukan backend dari access token.
 *
 * Parameter opsional:
 * - limit (1..100, default 50)
 * - page (>= 1) atau offset (>= 0)
 * - sourceType ('quiz' | 'challenge')
 */
export async function getXPTransactions(options = {}) {
  const query = buildXPTransactionsQuery(options);

  try {
    const response = await api.get(
      PROGRESS_ENDPOINTS.xpTransactions,
      {
        query
      }
    );

    return normalizeXPTransactionsResponse(response, query);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat riwayat transaksi XP.'
    );
  }
}

/**
 * GET /api/progress/activity-history
 * Reads the authenticated user's unified, chronological learning timeline.
 */
export async function getLearningActivityHistory(options = {}) {
  const limit = Number(options.limit ?? 30);
  const offset = Number(options.offset ?? 0);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new TypeError('Parameter limit harus berupa bilangan bulat antara 1 hingga 100.');
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw new TypeError('Parameter offset harus berupa bilangan bulat non-negatif.');
  }

  try {
    const response = await api.get(PROGRESS_ENDPOINTS.activityHistory, { query: { limit, offset } });
    const payload = unwrapResponse(response);
    const items = Array.isArray(payload?.activities)
      ? payload.activities
      : Array.isArray(payload?.items)
        ? payload.items
        : null;
    if (!items) throw new Error('Server tidak mengirimkan riwayat aktivitas dalam format yang sesuai.');

    const activities = items.map((item) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        throw new Error('Data aktivitas dari server tidak valid.');
      }
      return {
        id: String(item.id ?? ''),
        activityType: String(item.activityType ?? item.activity_type ?? ''),
        title: String(item.title ?? ''),
        relatedTitle: String(item.relatedTitle ?? item.related_title ?? ''),
        materialTitle: String(item.materialTitle ?? item.material_title ?? ''),
        status: String(item.status ?? ''),
        score: item.score == null ? null : Number(item.score),
        occurredAt: item.occurredAt ?? item.occurred_at ?? null
      };
    });
    const pagination = payload.pagination && typeof payload.pagination === 'object'
      ? payload.pagination
      : {};
    const total = Math.max(activities.length, Number(pagination.total ?? activities.length) || 0);
    return {
      activities,
      pagination: {
        total,
        limit: Number(pagination.limit ?? limit),
        offset: Number(pagination.offset ?? offset),
        hasMore: typeof pagination.hasMore === 'boolean' ? pagination.hasMore : offset + activities.length < total
      }
    };
  } catch (error) {
    throw normalizeServiceError(error, 'Gagal memuat riwayat aktivitas belajar.');
  }
}


// =========================================================
// 13. RESET MY LEARNING PROGRESS
// =========================================================

/**
 * DELETE /api/progress
 * Resets only the authenticated user's learning data.
 */
export async function resetMyProgress() {
  try {
    const response = await api.delete(PROGRESS_ENDPOINTS.overview);
    const payload = unwrapResponse(response);

    if (!payload || payload.status !== 'success') {
      throw new Error(payload?.message || 'Gagal mereset progres belajar.');
    }

    return payload;
  } catch (error) {
    throw normalizeServiceError(error, 'Gagal mereset seluruh progres belajar.');
  }
}


// =========================================================
// 14. GET PROGRESS SUMMARY
// =========================================================

/**
 * Mengambil progres belajar dan ringkasan XP.
 *
 * Menggunakan endpoint:
 * GET /api/progress
 * GET /api/profile
 */
export async function getProgressSummary() {
  const [progress, xp] = await Promise.all([
    getMyProgress(),
    getXPOverview()
  ]);

  return {
    progress,
    xp
  };
}


// =========================================================
// 14. PROGRESS SERVICE OBJECT
// =========================================================

export const progresService = {
  getMyProgress,
  getAdventureProgress,
  getSubchapterProgress,
  markSubchapterCompleted,
  getXPOverview,
  getXPTransactions,
  getLearningActivityHistory,
  resetMyProgress,
  getProgressSummary
};

export default progresService;
