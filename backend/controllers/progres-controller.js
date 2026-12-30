import db from '../config/db.js';
import { recordDailyActivity } from '../services/adventure-progression.js';

// =========================================================
// SCIQUEST 7 — PROGRES CONTROLLER
// File: backend/controllers/progres-controller.js
// =========================================================
//
// Tabel database:
// 1. chapters
// 2. subchapters
// 3. student_subchapter_progress
// 4. users
// 5. xp_transactions
// 6. challenges & challenge_attempts
// 7. chapter_quizzes & quiz_attempts
//
// Operasi:
// GET   /api/progress
// PATCH /api/progress/subchapters/:id
// GET   /api/progress/xp-transactions (handler: getXPTransactions)
//
// Helper & handler XP yang tersedia di controller ini:
// - awardXPForActivity
// - getUserXPSummary
// - getXPTransactions
//
// Fitur:
// - Mengambil progres pengguna.
// - Menandai subbab selesai.
// - Mengubah status penyelesaian.
// - Mencatat completed_at.
// - Menghitung persentase progres.
// - Validasi, pencatatan transaksi, dan riwayat XP secara konsisten.
//
// =========================================================


// =========================================================
// 1. RESPONSE HELPERS
// =========================================================

function sendSuccess(
  res,
  message,
  data = {},
  statusCode = 200
) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    ...data
  });
}

function sendError(
  res,
  statusCode,
  message
) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}


// =========================================================
// 2. VALIDATE ID & PAGINATION HELPERS
// =========================================================

function validateId(value) {
  const id = Number(value);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return null;
  }

  return id;
}

const DEFAULT_XP_HISTORY_LIMIT = 50;
const MAX_XP_HISTORY_LIMIT = 100;
const DEFAULT_ACTIVITY_HISTORY_LIMIT = 30;
const MAX_ACTIVITY_HISTORY_LIMIT = 100;

function parseActivityHistoryQuery(query = {}) {
  const rawLimit = query.limit == null || String(query.limit).trim() === ''
    ? DEFAULT_ACTIVITY_HISTORY_LIMIT
    : Number(query.limit);
  const rawOffset = query.offset == null || String(query.offset).trim() === ''
    ? 0
    : Number(query.offset);
  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > MAX_ACTIVITY_HISTORY_LIMIT) {
    return { error: `Parameter limit harus berupa bilangan bulat antara 1 hingga ${MAX_ACTIVITY_HISTORY_LIMIT}.` };
  }
  if (!Number.isInteger(rawOffset) || rawOffset < 0) {
    return { error: 'Parameter offset harus berupa bilangan bulat non-negatif.' };
  }
  return { limit: rawLimit, offset: rawOffset };
}

function parseXPTransactionsQuery(query = {}) {
  let limit = DEFAULT_XP_HISTORY_LIMIT;

  if (query.limit !== undefined && String(query.limit).trim() !== '') {
    const parsedLimit = Number(query.limit);
    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > MAX_XP_HISTORY_LIMIT
    ) {
      return {
        error: `Parameter limit harus berupa bilangan bulat antara 1 hingga ${MAX_XP_HISTORY_LIMIT}.`
      };
    }
    limit = parsedLimit;
  }

  let offset = 0;
  let page = 1;

  if (query.offset !== undefined && String(query.offset).trim() !== '') {
    const parsedOffset = Number(query.offset);
    if (!Number.isInteger(parsedOffset) || parsedOffset < 0) {
      return {
        error: 'Parameter offset harus berupa bilangan bulat non-negatif.'
      };
    }
    offset = parsedOffset;
    page = Math.floor(offset / limit) + 1;
  } else if (query.page !== undefined && String(query.page).trim() !== '') {
    const parsedPage = Number(query.page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      return {
        error: 'Parameter page harus berupa bilangan bulat positif.'
      };
    }
    page = parsedPage;
    offset = (page - 1) * limit;
  }

  let sourceType = null;

  if (query.sourceType !== undefined && String(query.sourceType).trim() !== '') {
    sourceType = normalizeXPSourceType(query.sourceType);
    if (!sourceType) {
      return {
        error: 'Parameter sourceType tidak valid. Gunakan "quiz" atau "challenge".'
      };
    }
  }

  return {
    limit,
    offset,
    page,
    sourceType
  };
}

function buildXPTransactionDescription(sourceType, sourceId, sourceTitle) {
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


// =========================================================
// 3. CALCULATE PROGRESS
// =========================================================

function calculatePercentage(
  completed,
  total
) {
  if (total <= 0) {
    return 0;
  }

  return Math.round(
    (completed / total) * 100
  );
}


// =========================================================
// 4. GET MY LEARNING PROGRESS
// =========================================================

/**
 * GET /api/progress
 *
 * Mengambil seluruh progres belajar milik
 * pengguna yang sedang login.
 *
 * Autentikasi:
 * Wajib menggunakan JWT.
 * Identitas pengguna berasal dari req.user.id.
 */
export async function getMyProgress(
  req,
  res,
  next
) {
  try {
    const userId = validateId(
      req.user?.id
    );

    if (!userId) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    // -----------------------------------------------------
    // A. AMBIL SELURUH SUBBAB DAN STATUS PROGRES
    // -----------------------------------------------------

    const [rows] = await db.execute(
      `
        SELECT
          c.id AS chapter_id,
          c.title AS chapter_title,
          c.chapter_order,

          s.id AS subchapter_id,
          s.title AS subchapter_title,
          s.subchapter_order,

          COALESCE(
            sp.is_completed,
            0
          ) AS is_completed,

          sp.completed_at

        FROM chapters c

        INNER JOIN subchapters s
          ON s.chapter_id = c.id

        LEFT JOIN student_subchapter_progress sp
          ON sp.subchapter_id = s.id
          AND sp.user_id = ?

        ORDER BY
          c.chapter_order ASC,
          s.subchapter_order ASC,
          s.id ASC
      `,
      [userId]
    );

    // -----------------------------------------------------
    // B. KELOMPOKKAN SUBBAB BERDASARKAN BAB
    // -----------------------------------------------------

    const chapterMap = new Map();

    let totalLessons = 0;
    let completedLessons = 0;

    for (const row of rows) {
      const chapterId = Number(
        row.chapter_id
      );

      const subchapterId = Number(
        row.subchapter_id
      );

      const isCompleted =
        Number(row.is_completed) === 1;

      if (!chapterMap.has(chapterId)) {
        chapterMap.set(chapterId, {
          chapterId,
          title: row.chapter_title,
          chapterOrder: Number(
            row.chapter_order
          ),
          totalLessons: 0,
          completedLessons: 0,
          percentage: 0,
          isCompleted: false,
          subchapters: []
        });
      }

      const chapter = chapterMap.get(
        chapterId
      );

      chapter.totalLessons++;
      totalLessons++;

      if (isCompleted) {
        chapter.completedLessons++;
        completedLessons++;
      }

      chapter.subchapters.push({
        subchapterId,
        title: row.subchapter_title,
        subchapterOrder: Number(
          row.subchapter_order
        ),
        isCompleted,
        completedAt: row.completed_at
      });
    }

    // -----------------------------------------------------
    // C. HITUNG PERSENTASE SETIAP BAB
    // -----------------------------------------------------

    const chapters = Array.from(
      chapterMap.values()
    ).map((chapter) => {
      chapter.percentage = calculatePercentage(
        chapter.completedLessons,
        chapter.totalLessons
      );

      chapter.isCompleted = (
        chapter.totalLessons > 0 &&
        chapter.completedLessons === chapter.totalLessons
      );

      return chapter;
    });

    // -----------------------------------------------------
    // D. HITUNG RINGKASAN KESELURUHAN
    // -----------------------------------------------------

    const totalMaterials = chapters.length;

    const completedMaterials = chapters.filter(
      (chapter) => chapter.isCompleted
    ).length;

    const progress = {
      totalMaterials,
      completedMaterials,
      totalLessons,
      completedLessons,

      completionPercentage: calculatePercentage(
        completedLessons,
        totalLessons
      ),

      chapters
    };

    return sendSuccess(
      res,
      'Progres pembelajaran berhasil diambil.',
      {
        progress
      }
    );

  } catch (error) {
    console.error(
      '[GET MY PROGRESS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 5. UPDATE SUBCHAPTER PROGRESS
// =========================================================

/**
 * PATCH /api/progress/subchapters/:id
 *
 * Request body:
 * {
 *   "isCompleted": true
 * }
 *
 * Apabila isCompleted = true:
 * - Subbab ditandai selesai.
 * - completed_at dicatat.
 *
 * Apabila isCompleted = false:
 * - Status penyelesaian diubah menjadi belum selesai.
 * - completed_at diatur menjadi NULL.
 *
 * Unique index:
 * user_id + subchapter_id
 *
 * Memanfaatkan ON DUPLICATE KEY UPDATE
 * untuk menghindari catatan progres ganda.
 */
export async function updateSubchapterProgress(
  req,
  res,
  next
) {
  try {
    const userId = validateId(
      req.user?.id
    );

    if (!userId) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    const subchapterId = validateId(
      req.params.id
    );

    if (!subchapterId) {
      return sendError(
        res,
        400,
        'ID subbab tidak valid.'
      );
    }

    // -----------------------------------------------------
    // A. VALIDASI STATUS
    // -----------------------------------------------------

    const isCompleted =
      req.body?.isCompleted ??
      req.body?.is_completed;

    if (typeof isCompleted !== 'boolean') {
      return sendError(
        res,
        400,
        'isCompleted harus berupa boolean true atau false.'
      );
    }

    // -----------------------------------------------------
    // B. PASTIKAN SUBBAB TERSEDIA
    // -----------------------------------------------------

    const [subchapters] = await db.execute(
      `
        SELECT
          id,
          chapter_id,
          title,
          subchapter_order
        FROM subchapters
        WHERE id = ?
        LIMIT 1
      `,
      [subchapterId]
    );

    if (subchapters.length === 0) {
      return sendError(
        res,
        404,
        'Subbab tidak ditemukan.'
      );
    }

    const subchapter = subchapters[0];

    // A learner may only complete a subchapter after the server has
    // recorded a passing challenge attempt for that same subchapter.
    // Keep this rule here as well as in the UI so direct API requests
    // cannot create completion progress without meeting the requirement.
    if (isCompleted) {
      const [passingAttempts] = await db.execute(
        `
          SELECT ca.id
          FROM challenges c
          INNER JOIN challenge_attempts ca
            ON ca.challenge_id = c.id
          WHERE c.subchapter_id = ?
            AND ca.user_id = ?
            AND ca.passed = 1
          LIMIT 1
        `,
        [subchapterId, userId]
      );

      if (passingAttempts.length === 0) {
        return sendError(
          res,
          409,
          'Selesaikan tantangan subbab dan capai nilai lulus sebelum mencatat progres selesai.'
        );
      }
    }

    // -----------------------------------------------------
    // C. SIMPAN ATAU PERBARUI PROGRES
    // -----------------------------------------------------

    const completedFlag = isCompleted ? 1 : 0;

    await db.execute(
      `
        INSERT INTO student_subchapter_progress (
          user_id,
          subchapter_id,
          is_completed,
          completed_at
        )
        VALUES (
          ?,
          ?,
          ?,
          CASE
            WHEN ? = 1 THEN CURRENT_TIMESTAMP
            ELSE NULL
          END
        )
        ON DUPLICATE KEY UPDATE
          is_completed = ?,

          completed_at = CASE
            WHEN ? = 1
              THEN COALESCE(
                completed_at,
                CURRENT_TIMESTAMP
              )
            ELSE NULL
          END
      `,
      [
        userId,
        subchapterId,
        completedFlag,
        completedFlag,
        completedFlag,
        completedFlag
      ]
    );

    if(isCompleted)await recordDailyActivity(db,userId);

    // -----------------------------------------------------
    // D. AMBIL HASIL PROGRES TERBARU
    // -----------------------------------------------------

    const [savedRows] = await db.execute(
      `
        SELECT
          id,
          user_id,
          subchapter_id,
          is_completed,
          completed_at
        FROM student_subchapter_progress
        WHERE user_id = ?
          AND subchapter_id = ?
        LIMIT 1
      `,
      [
        userId,
        subchapterId
      ]
    );

    const savedProgress = savedRows[0];

    // -----------------------------------------------------
    // E. HITUNG RINGKASAN PROGRES PENGGUNA
    // -----------------------------------------------------

    const [summaryRows] = await db.execute(
      `
        SELECT
          COUNT(s.id) AS total_lessons,

          COALESCE(
            SUM(
              CASE
                WHEN sp.is_completed = 1 THEN 1
                ELSE 0
              END
            ),
            0
          ) AS completed_lessons

        FROM subchapters s

        LEFT JOIN student_subchapter_progress sp
          ON sp.subchapter_id = s.id
          AND sp.user_id = ?
      `,
      [userId]
    );

    const totalLessons = Number(
      summaryRows[0].total_lessons ?? 0
    );

    const completedLessons = Number(
      summaryRows[0].completed_lessons ?? 0
    );

    return sendSuccess(
      res,
      isCompleted
        ? 'Subbab berhasil ditandai selesai.'
        : 'Status penyelesaian subbab berhasil diperbarui.',
      {
        subchapter: {
          id: Number(subchapter.id),
          chapterId: Number(
            subchapter.chapter_id
          ),
          title: subchapter.title
        },

        progress: {
          isCompleted:
            Number(savedProgress.is_completed) === 1,

          completedAt:
            savedProgress.completed_at,

          totalLessons,

          completedLessons,

          completionPercentage: calculatePercentage(
            completedLessons,
            totalLessons
          )
        }
      }
    );

  } catch (error) {
    console.error(
      '[UPDATE SUBCHAPTER PROGRESS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 6. XP CONSTANTS & VALIDATION HELPERS
// =========================================================

const VALID_XP_SOURCE_TYPES = Object.freeze([
  'challenge',
  'quiz'
]);

const XP_PER_LEVEL = 100;

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeXPSourceType(sourceType) {
  if (typeof sourceType !== 'string') {
    return null;
  }

  const normalized = sourceType.trim().toLowerCase();

  if (!VALID_XP_SOURCE_TYPES.includes(normalized)) {
    return null;
  }

  return normalized;
}

async function resolveAuthoritativeXPSource(
  executor,
  { userId, sourceType, sourceId }
) {
  if (sourceType === 'challenge') {
    const [challenges] = await executor.execute(
      `
        SELECT
          id,
          title,
          xp_reward
        FROM challenges
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [sourceId]
    );

    if (challenges.length === 0) {
      throw createHttpError(404, 'Tantangan sumber XP tidak ditemukan.');
    }

    const [passedAttempts] = await executor.execute(
      `
        SELECT id
        FROM challenge_attempts
        WHERE user_id = ?
          AND challenge_id = ?
          AND passed = 1
        LIMIT 1
      `,
      [userId, sourceId]
    );

    if (passedAttempts.length === 0) {
      throw createHttpError(
        400,
        'XP tidak dapat diberikan sebelum tantangan diselesaikan dengan lulus.'
      );
    }

    return challenges[0];
  }

  if (sourceType === 'quiz') {
    const [quizzes] = await executor.execute(
      `
        SELECT
          id,
          title,
          xp_reward
        FROM chapter_quizzes
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [sourceId]
    );

    if (quizzes.length === 0) {
      throw createHttpError(404, 'Kuis sumber XP tidak ditemukan.');
    }

    const [passedAttempts] = await executor.execute(
      `
        SELECT id
        FROM quiz_attempts
        WHERE user_id = ?
          AND quiz_id = ?
          AND passed = 1
        LIMIT 1
      `,
      [userId, sourceId]
    );

    if (passedAttempts.length === 0) {
      throw createHttpError(
        400,
        'XP tidak dapat diberikan sebelum kuis diselesaikan dengan lulus.'
      );
    }

    return quizzes[0];
  }

  throw createHttpError(400, 'Jenis sumber XP tidak valid.');
}


// =========================================================
// 7. AWARD XP FOR VALIDATED ACTIVITY
// =========================================================

/**
 * Mencatat transaksi XP dan memperbarui total_xp pengguna secara atomik.
 *
 * Aturan keamanan & konsistensi:
 * - Nominal XP selalu diambil dari tabel sumber (challenges / chapter_quizzes),
 *   tidak pernah mempercayai nilai XP dari frontend.
 * - Aktivitas wajib sudah berstatus lulus (passed = 1) di tabel attempt.
 * - Duplikasi dicegah oleh UNIQUE (user_id, source_type, source_id).
 */
export async function awardXPForActivity({
  userId,
  sourceType,
  sourceId,
  connection: externalConnection = null
} = {}) {
  const validUserId = validateId(userId);

  if (!validUserId) {
    throw createHttpError(
      401,
      'Identitas pengguna tidak valid. Silakan login kembali.'
    );
  }

  const validSourceType = normalizeXPSourceType(sourceType);

  if (!validSourceType) {
    throw createHttpError(
      400,
      'Sumber aktivitas tidak berhak memperoleh XP.'
    );
  }

  const validSourceId = validateId(sourceId);

  if (!validSourceId) {
    throw createHttpError(
      400,
      'ID sumber XP tidak valid.'
    );
  }

  let connection = externalConnection;
  const ownsTransaction = !externalConnection;

  try {
    if (ownsTransaction) {
      connection = await db.getConnection();
      await connection.beginTransaction();
    }

    // Kunci baris user untuk menjaga konsistensi total_xp.
    const [users] = await connection.execute(
      `
        SELECT
          id,
          total_xp
        FROM users
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [validUserId]
    );

    if (users.length === 0) {
      throw createHttpError(404, 'Akun pengguna tidak ditemukan.');
    }

    const currentTotalXP = Math.max(
      0,
      Number(users[0].total_xp ?? 0) || 0
    );

    const source = await resolveAuthoritativeXPSource(connection, {
      userId: validUserId,
      sourceType: validSourceType,
      sourceId: validSourceId
    });

    const xpReward = Number(source.xp_reward);

    if (
      !Number.isFinite(xpReward) ||
      !Number.isInteger(xpReward) ||
      xpReward <= 0
    ) {
      throw createHttpError(
        400,
        'Nominal reward XP pada sumber aktivitas tidak valid.'
      );
    }

    let xpAwarded = false;
    let xpEarned = 0;
    let duplicate = false;
    let transactionId = null;

    try {
      const [insertResult] = await connection.execute(
        `
          INSERT INTO xp_transactions (
            user_id,
            source_type,
            source_id,
            xp_amount
          )
          VALUES (?, ?, ?, ?)
        `,
        [
          validUserId,
          validSourceType,
          validSourceId,
          xpReward
        ]
      );

      await connection.execute(
        `
          UPDATE users
          SET total_xp = total_xp + ?
          WHERE id = ?
        `,
        [
          xpReward,
          validUserId
        ]
      );

      xpAwarded = true;
      xpEarned = xpReward;
      transactionId = Number(insertResult.insertId) || null;
    } catch (error) {
      if (error.code !== 'ER_DUP_ENTRY') {
        throw error;
      }

      duplicate = true;
      xpAwarded = false;
      xpEarned = 0;
    }

    if (ownsTransaction) {
      await connection.commit();
    }

    return {
      userId: validUserId,
      sourceType: validSourceType,
      sourceId: validSourceId,
      sourceTitle: source.title ?? null,
      transactionId,
      xpAwarded,
      xpEarned,
      duplicate,
      totalXP: currentTotalXP + xpEarned
    };
  } catch (error) {
    if (ownsTransaction && connection) {
      try {
        await connection.rollback();
      } catch {
        // Pertahankan error utama.
      }
    }

    throw error;
  } finally {
    if (ownsTransaction && connection) {
      connection.release();
    }
  }
}


// =========================================================
// 8. GET USER XP SUMMARY
// =========================================================

export async function getUserXPSummary(userId) {
  const validUserId = validateId(userId);

  if (!validUserId) {
    throw createHttpError(
      401,
      'Identitas pengguna tidak valid. Silakan login kembali.'
    );
  }

  const [users] = await db.execute(
    `
      SELECT
        id,
        total_xp
      FROM users
      WHERE id = ?
      LIMIT 1
    `,
    [validUserId]
  );

  if (users.length === 0) {
    throw createHttpError(404, 'Akun pengguna tidak ditemukan.');
  }

  const [rows] = await db.execute(
    `
      SELECT
        source_type,
        COALESCE(SUM(xp_amount), 0) AS total_xp,
        COUNT(*) AS total_transactions
      FROM xp_transactions
      WHERE user_id = ?
      GROUP BY source_type
    `,
    [validUserId]
  );

  const breakdown = {
    challengeXP: 0,
    quizXP: 0,
    challengeTransactions: 0,
    quizTransactions: 0
  };

  for (const row of rows) {
    const amount = Number(row.total_xp ?? 0);
    const count = Number(row.total_transactions ?? 0);

    if (row.source_type === 'challenge') {
      breakdown.challengeXP = amount;
      breakdown.challengeTransactions = count;
    } else if (row.source_type === 'quiz') {
      breakdown.quizXP = amount;
      breakdown.quizTransactions = count;
    }
  }

  const totalXP = Math.max(0, Number(users[0].total_xp ?? 0) || 0);
  const recordedTotalXP = breakdown.challengeXP + breakdown.quizXP;
  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const currentLevelXP = totalXP % XP_PER_LEVEL;

  return {
    totalXP,
    recordedTotalXP,
    isConsistent: totalXP === recordedTotalXP,
    level,
    currentLevelXP,
    nextLevelXP: XP_PER_LEVEL,
    remainingXP: XP_PER_LEVEL - currentLevelXP,
    transactionsCount:
      breakdown.challengeTransactions + breakdown.quizTransactions,
    breakdown
  };
}


// =========================================================
// 9. GET XP TRANSACTIONS HISTORY
// =========================================================

/**
 * GET /api/progress/xp-transactions
 *
 * Mengambil riwayat transaksi XP milik pengguna yang sedang login.
 * Identitas pengguna hanya diambil dari req.user.id.
 * Mendukung query opsional:
 * - ?limit=20 (1..100, default 50)
 * - ?page=1 atau ?offset=0
 * - ?sourceType=quiz|challenge
 */
export async function getXPTransactions(req, res, next) {
  try {
    const userId = validateId(req.user?.id);

    if (!userId) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    const parsedQuery = parseXPTransactionsQuery(req.query);

    if (parsedQuery.error) {
      return sendError(
        res,
        400,
        parsedQuery.error
      );
    }

    const {
      limit,
      offset,
      page,
      sourceType
    } = parsedQuery;

    const summary = await getUserXPSummary(userId);

    const whereClauses = ['xt.user_id = ?'];
    const queryParams = [userId];

    if (sourceType) {
      whereClauses.push('xt.source_type = ?');
      queryParams.push(sourceType);
    }

    const whereSQL = whereClauses.join(' AND ');

    const [countRows] = await db.execute(
      `
        SELECT COUNT(*) AS total
        FROM xp_transactions xt
        WHERE ${whereSQL}
      `,
      queryParams
    );

    const total = Number(countRows[0]?.total ?? 0);

    const [rows] = await db.execute(
      `
        SELECT
          xt.id,
          xt.user_id,
          xt.source_type,
          xt.source_id,
          xt.xp_amount,
          xt.created_at,
          CASE
            WHEN xt.source_type = 'challenge' THEN ch.title
            WHEN xt.source_type = 'quiz' THEN q.title
            ELSE NULL
          END AS source_title
        FROM xp_transactions xt
        LEFT JOIN challenges ch
          ON xt.source_type = 'challenge'
          AND ch.id = xt.source_id
        LEFT JOIN chapter_quizzes q
          ON xt.source_type = 'quiz'
          AND q.id = xt.source_id
        WHERE ${whereSQL}
        ORDER BY
          xt.created_at DESC,
          xt.id DESC
        LIMIT ${limit} OFFSET ${offset}
      `,
      queryParams
    );

    const transactions = rows.map((row) => {
      const normalizedSourceId = Number(row.source_id);
      const sourceTitle = row.source_title ?? null;

      return {
        id: Number(row.id),
        userId: Number(row.user_id ?? userId),
        sourceType: row.source_type,
        sourceId: normalizedSourceId,
        sourceTitle,
        description: buildXPTransactionDescription(
          row.source_type,
          normalizedSourceId,
          sourceTitle
        ),
        xpAmount: Number(row.xp_amount ?? 0),
        createdAt: row.created_at
      };
    });

    const totalPages = total > 0
      ? Math.ceil(total / limit)
      : 0;

    return sendSuccess(
      res,
      'Riwayat transaksi XP berhasil diambil.',
      {
        transactions,
        summary,
        pagination: {
          total,
          limit,
          offset,
          page,
          totalPages,
          hasMore: offset + transactions.length < total
        }
      }
    );
  } catch (error) {
    if (error?.statusCode) {
      return sendError(
        res,
        error.statusCode,
        error.message
      );
    }

    console.error(
      '[GET XP TRANSACTIONS ERROR]',
      error.message
    );

    return next(error);
  }
}

// =========================================================
// 10. GET UNIFIED LEARNING ACTIVITY HISTORY
// =========================================================

/**
 * GET /api/progress/activity-history
 * A single, user-scoped timeline of completed lessons and quiz/challenge
 * attempts. XP transactions are shown separately to avoid duplicating the
 * passed attempt that originally earned a one-time reward.
 */
export async function getLearningActivityHistory(req, res, next) {
  try {
    const userId = validateId(req.user?.id);
    if (!userId) return sendError(res, 401, 'Identitas pengguna tidak valid. Silakan login kembali.');

    const { limit, offset, error } = parseActivityHistoryQuery(req.query);
    if (error) return sendError(res, 400, error);

    const activitySQL = `
      SELECT
        CONCAT('material:', sp.id) AS id,
        'material' AS activityType,
        'Subbab diselesaikan' AS title,
        s.title AS relatedTitle,
        c.title AS materialTitle,
        'completed' AS status,
        NULL AS score,
        sp.completed_at AS occurredAt,
        sp.id AS sortId
      FROM student_subchapter_progress sp
      INNER JOIN subchapters s ON s.id = sp.subchapter_id
      INNER JOIN chapters c ON c.id = s.chapter_id
      WHERE sp.user_id = ? AND sp.is_completed = 1 AND sp.completed_at IS NOT NULL

      UNION ALL

      SELECT
        CONCAT('quiz:', qa.id) AS id,
        'quiz' AS activityType,
        q.title AS title,
        c.title AS relatedTitle,
        c.title AS materialTitle,
        CASE WHEN qa.passed = 1 THEN 'passed' ELSE 'not_passed' END AS status,
        qa.score AS score,
        qa.attempted_at AS occurredAt,
        qa.id AS sortId
      FROM quiz_attempts qa
      INNER JOIN chapter_quizzes q ON q.id = qa.quiz_id
      INNER JOIN chapters c ON c.id = q.chapter_id
      WHERE qa.user_id = ?

      UNION ALL

      SELECT
        CONCAT('challenge:', ca.id) AS id,
        'challenge' AS activityType,
        ch.title AS title,
        s.title AS relatedTitle,
        c.title AS materialTitle,
        CASE WHEN ca.passed = 1 THEN 'passed' ELSE 'not_passed' END AS status,
        ca.score AS score,
        ca.attempted_at AS occurredAt,
        ca.id AS sortId
      FROM challenge_attempts ca
      INNER JOIN challenges ch ON ch.id = ca.challenge_id
      INNER JOIN subchapters s ON s.id = ch.subchapter_id
      INNER JOIN chapters c ON c.id = s.chapter_id
      WHERE ca.user_id = ?
    `;

    const [countRows] = await db.execute(
      `SELECT COUNT(*) AS total FROM (${activitySQL}) AS learning_activities`,
      [userId, userId, userId]
    );
    const total = Number(countRows[0]?.total ?? 0);
    const [rows] = await db.execute(
      `SELECT id, activityType, title, relatedTitle, materialTitle, status, score, occurredAt
       FROM (${activitySQL}) AS learning_activities
       ORDER BY occurredAt DESC, sortId DESC
       LIMIT ${limit} OFFSET ${offset}`,
      [userId, userId, userId]
    );

    return sendSuccess(res, 'Riwayat aktivitas belajar berhasil diambil.', {
      activities: rows.map((row) => ({
        id: String(row.id),
        activityType: row.activityType,
        title: row.title,
        relatedTitle: row.relatedTitle,
        materialTitle: row.materialTitle,
        status: row.status,
        score: row.score == null ? null : Number(row.score),
        occurredAt: row.occurredAt
      })),
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + rows.length < total
      }
    });
  } catch (error) {
    console.error('[GET LEARNING ACTIVITY HISTORY ERROR]', error.message);
    return next(error);
  }
}


// =========================================================
// 14. RESET AUTHENTICATED USER LEARNING PROGRESS
// =========================================================

/**
 * DELETE /api/progress
 * Reset is scoped to req.user.id and executed in one transaction.
 * Account identity, credentials, and profile details remain untouched.
 */
export async function resetMyProgress(req, res, next) {
  const userId = validateId(req.user?.id);

  if (!userId) {
    return sendError(res, 401, 'Identitas pengguna tidak valid. Silakan login kembali.');
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [users] = await connection.execute(
      'SELECT id FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
      [userId]
    );

    if (users.length === 0) {
      await connection.rollback();
      return sendError(res, 404, 'Akun pengguna tidak ditemukan.');
    }

    const cleared = {};
    const resetStatements = [
      ['quizSessions', 'DELETE FROM quiz_attempt_sessions WHERE user_id = ?', true],
      ['quizAttempts', 'DELETE FROM quiz_attempts WHERE user_id = ?', false],
      ['challengeAttempts', 'DELETE FROM challenge_attempts WHERE user_id = ?', false],
      ['subchapterProgress', 'DELETE FROM student_subchapter_progress WHERE user_id = ?', false],
      ['xpTransactions', 'DELETE FROM xp_transactions WHERE user_id = ?', false],
      ['challengeProgress', 'DELETE FROM student_challenge_progress WHERE user_id = ?', true],
      ['dailyActivity', 'DELETE FROM student_daily_activity WHERE user_id = ?', true],
      ['badges', 'DELETE FROM student_badges WHERE user_id = ?', true],
      ['achievements', 'DELETE FROM student_achievements WHERE user_id = ?', true],
      ['expeditionSave', 'DELETE FROM student_expedition_saves WHERE user_id = ?', true]
    ];

    for (const [key, sql, optional] of resetStatements) {
      try {
        const [result] = await connection.execute(sql, [userId]);
        cleared[key] = Number(result.affectedRows ?? 0);
      } catch (error) {
        if (optional && error.code === 'ER_NO_SUCH_TABLE') {
          cleared[key] = 0;
          continue;
        }
        throw error;
      }
    }

    await connection.execute(
      'UPDATE users SET total_xp = 0 WHERE id = ?',
      [userId]
    );

    await connection.commit();

    return sendSuccess(
      res,
      'Seluruh progres belajar berhasil direset. Akun dan profilmu tetap aman.',
      { reset: true, cleared, totalXP: 0 }
    );
  } catch (error) {
    if (connection) {
      try { await connection.rollback(); } catch { /* Keep original error. */ }
    }
    console.error('[RESET MY PROGRESS ERROR]', error.message);
    return next(error);
  } finally {
    connection?.release();
  }
}
