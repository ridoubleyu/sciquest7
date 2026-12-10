import db from '../config/db.js';

// =========================================================
// SCIQUEST 7 — PROFIL CONTROLLER
// File: backend/controllers/profil-controller.js
// =========================================================
//
// Tabel database:
// 1. users
// 2. chapters
// 3. subchapters
// 4. student_subchapter_progress
// 5. quiz_attempts
// 6. challenge_attempts
// 7. xp_transactions
//
// Operasi:
// GET   /api/profile
// PATCH /api/profile
//
// GET mengambil:
// - Identitas pengguna
// - Total XP
// - Ringkasan progres pembelajaran
// - Statistik kuis
// - Statistik tantangan
// - Riwayat perolehan XP
//
// PATCH memperbarui:
// - Nama dan email pengguna yang sedang login
//
// =========================================================


// =========================================================
// 1. RESPONSE HELPERS
// =========================================================

function sendSuccess(
  res,
  message,
  data = {}
) {
  return res.status(200).json({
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
// 2. JSON HELPER
// =========================================================

function parseJSON(value, fallback = []) {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'object') {
    return value;
  }

  try {
    const parsed = JSON.parse(value);

    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}


// =========================================================
// 3. COUNT ANSWER RESULTS
// =========================================================

/**
 * Menghitung jumlah jawaban benar dan salah
 * dari JSON answers pada tabel attempt.
 *
 * Format jawaban:
 * [
 *   {
 *     "questionId": 1,
 *     "answer": "A",
 *     "isCorrect": true
 *   }
 * ]
 */

function countAnswerResults(attemptRows = []) {
  let correctAnswers = 0;
  let wrongAnswers = 0;

  for (const row of attemptRows) {
    const answers = parseJSON(
      row.answers,
      []
    );

    if (!Array.isArray(answers)) {
      continue;
    }

    for (const item of answers) {
      if (
        typeof item?.isCorrect !== 'boolean'
      ) {
        continue;
      }

      if (item.isCorrect) {
        correctAnswers++;
      } else {
        wrongAnswers++;
      }
    }
  }

  return {
    correctAnswers,
    wrongAnswers,
    answeredQuestions:
      correctAnswers + wrongAnswers
  };
}


// =========================================================
// 4. NORMALIZE USER
// =========================================================

function normalizeUser(user) {
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    totalXP: Number(user.total_xp ?? 0),
    createdAt: user.created_at
  };
}


// =========================================================
// 5. NORMALIZE XP SUMMARY
// =========================================================

function normalizeXPTransactions(rows = []) {
  const summary = {
    challengeXP: 0,
    quizXP: 0,
    challengeTransactions: 0,
    quizTransactions: 0
  };

  for (const row of rows) {
    const sourceType = row.source_type;
    const totalXP = Number(row.total_xp ?? 0);
    const transactions = Number(
      row.total_transactions ?? 0
    );

    if (sourceType === 'challenge') {
      summary.challengeXP = totalXP;
      summary.challengeTransactions = transactions;
    }

    if (sourceType === 'quiz') {
      summary.quizXP = totalXP;
      summary.quizTransactions = transactions;
    }
  }

  return summary;
}


// =========================================================
// 6. GET MY PROFILE
// =========================================================

/**
 * GET /api/profile
 *
 * Autentikasi:
 * - Wajib menggunakan JWT.
 *
 * Header:
 * - Authorization: Bearer <access_token>
 *
 * Identitas pengguna diambil dari req.user.
 * Tidak menggunakan user_id dari request body
 * ataupun query parameter.
 */

export async function getMyProfile(
  req,
  res,
  next
) {
  try {
    const userId = Number(req.user?.id);

    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    // -----------------------------------------------------
    // A. AMBIL DATA PENGGUNA
    // -----------------------------------------------------

    const [users] = await db.execute(
      `
        SELECT
          id,
          name,
          email,
          role,
          total_xp,
          created_at
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [userId]
    );

    if (users.length === 0) {
      return sendError(
        res,
        404,
        'Data pengguna tidak ditemukan.'
      );
    }

    const user = normalizeUser(users[0]);

    // -----------------------------------------------------
    // B. AMBIL PROGRES PEMBELAJARAN PER BAB
    // -----------------------------------------------------

    const [materialRows] = await db.execute(
      `
        SELECT
          c.id AS chapter_id,
          c.title AS chapter_title,
          c.chapter_order,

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

        FROM chapters c

        LEFT JOIN subchapters s
          ON s.chapter_id = c.id

        LEFT JOIN student_subchapter_progress sp
          ON sp.subchapter_id = s.id
          AND sp.user_id = ?

        GROUP BY
          c.id,
          c.title,
          c.chapter_order

        ORDER BY
          c.chapter_order ASC,
          c.id ASC
      `,
      [userId]
    );

    const materialProgress = materialRows.map(
      (row) => {
        const totalLessons = Number(
          row.total_lessons ?? 0
        );

        const completedLessons = Number(
          row.completed_lessons ?? 0
        );

        const percentage = totalLessons > 0
          ? Math.round(
              (completedLessons / totalLessons) * 100
            )
          : 0;

        return {
          chapterId: Number(row.chapter_id),
          title: row.chapter_title,
          chapterOrder: Number(row.chapter_order),
          totalLessons,
          completedLessons,
          percentage,
          isCompleted:
            totalLessons > 0 &&
            completedLessons === totalLessons
        };
      }
    );

    const totalLessons = materialProgress.reduce(
      (total, material) => (
        total + material.totalLessons
      ),
      0
    );

    const completedLessons = materialProgress.reduce(
      (total, material) => (
        total + material.completedLessons
      ),
      0
    );

    const completedMaterials = materialProgress.filter(
      (material) => material.isCompleted
    ).length;

    const totalMaterials = materialProgress.length;

    const completionPercentage = totalLessons > 0
      ? Math.round(
          (completedLessons / totalLessons) * 100
        )
      : 0;

    const progress = {
      totalMaterials,
      completedMaterials,
      totalLessons,
      completedLessons,
      completionPercentage,
      materialProgress
    };

    // -----------------------------------------------------
    // C. AMBIL STATISTIK KUIS
    // -----------------------------------------------------

    const [quizStatisticsRows] = await db.execute(
      `
        SELECT
          COUNT(*) AS quiz_attempts,

          COALESCE(
            SUM(
              CASE
                WHEN passed = 1 THEN 1
                ELSE 0
              END
            ),
            0
          ) AS passed_attempts,

          COUNT(
            DISTINCT CASE
              WHEN passed = 1 THEN quiz_id
              ELSE NULL
            END
          ) AS completed_quizzes,

          COALESCE(
            MAX(score),
            0
          ) AS highest_score,

          COALESCE(
            AVG(score),
            0
          ) AS average_score

        FROM quiz_attempts
        WHERE user_id = ?
      `,
      [userId]
    );

    const quizStatistics = quizStatisticsRows[0];

    // -----------------------------------------------------
    // D. AMBIL STATISTIK TANTANGAN
    // -----------------------------------------------------

    const [challengeStatisticsRows] = await db.execute(
      `
        SELECT
          COUNT(*) AS challenge_attempts,

          COALESCE(
            SUM(
              CASE
                WHEN passed = 1 THEN 1
                ELSE 0
              END
            ),
            0
          ) AS passed_attempts,

          COUNT(
            DISTINCT CASE
              WHEN passed = 1 THEN challenge_id
              ELSE NULL
            END
          ) AS completed_challenges,

          COALESCE(
            MAX(score),
            0
          ) AS highest_score,

          COALESCE(
            AVG(score),
            0
          ) AS average_score

        FROM challenge_attempts
        WHERE user_id = ?
      `,
      [userId]
    );

    const challengeStatistics =
      challengeStatisticsRows[0];

    // -----------------------------------------------------
    // E. AMBIL DETAIL JAWABAN KUIS
    // -----------------------------------------------------

    const [quizAnswerRows] = await db.execute(
      `
        SELECT answers
        FROM quiz_attempts
        WHERE user_id = ?
          AND answers IS NOT NULL
      `,
      [userId]
    );

    // -----------------------------------------------------
    // F. AMBIL DETAIL JAWABAN TANTANGAN
    // -----------------------------------------------------

    const [challengeAnswerRows] = await db.execute(
      `
        SELECT answers
        FROM challenge_attempts
        WHERE user_id = ?
          AND answers IS NOT NULL
      `,
      [userId]
    );

    const answerStatistics = countAnswerResults([
      ...quizAnswerRows,
      ...challengeAnswerRows
    ]);

    // -----------------------------------------------------
    // G. AMBIL RIWAYAT TRANSAKSI XP
    // -----------------------------------------------------

    const [xpRows] = await db.execute(
      `
        SELECT
          source_type,
          SUM(xp_amount) AS total_xp,
          COUNT(*) AS total_transactions

        FROM xp_transactions
        WHERE user_id = ?

        GROUP BY source_type
      `,
      [userId]
    );

    const xpSummary = normalizeXPTransactions(
      xpRows
    );

    // -----------------------------------------------------
    // H. GABUNGKAN STATISTIK
    // -----------------------------------------------------

    const statistics = {
      quizAttempts: Number(
        quizStatistics.quiz_attempts ?? 0
      ),

      completedQuizzes: Number(
        quizStatistics.completed_quizzes ?? 0
      ),

      passedQuizAttempts: Number(
        quizStatistics.passed_attempts ?? 0
      ),

      highestQuizScore: Number(
        quizStatistics.highest_score ?? 0
      ),

      averageQuizScore: Number(
        Number(
          quizStatistics.average_score ?? 0
        ).toFixed(2)
      ),

      challengeAttempts: Number(
        challengeStatistics.challenge_attempts ?? 0
      ),

      completedChallenges: Number(
        challengeStatistics.completed_challenges ?? 0
      ),

      passedChallengeAttempts: Number(
        challengeStatistics.passed_attempts ?? 0
      ),

      highestChallengeScore: Number(
        challengeStatistics.highest_score ?? 0
      ),

      averageChallengeScore: Number(
        Number(
          challengeStatistics.average_score ?? 0
        ).toFixed(2)
      ),

      totalAttempts:
        Number(quizStatistics.quiz_attempts ?? 0) +
        Number(challengeStatistics.challenge_attempts ?? 0),

      correctAnswers: answerStatistics.correctAnswers,

      wrongAnswers: answerStatistics.wrongAnswers,

      answeredQuestions:
        answerStatistics.answeredQuestions,

      totalXP: user.totalXP,

      completedMaterials,

      totalMaterials,

      completedLessons,

      totalLessons,

      completionPercentage
    };

    // Durasi belajar dan streak belum memiliki
    // pencatatan khusus di skema database saat ini.
    // Jangan mengarang angka untuk kedua statistik.
    const tracking = {
      studyMinutesAvailable: false,
      studyDaysAvailable: false
    };

    // -----------------------------------------------------
    // I. KIRIM RESPONS
    // -----------------------------------------------------

    return sendSuccess(
      res,
      'Profil dan statistik pengguna berhasil diambil.',
      {
        user,
        progress,
        statistics,
        xp: {
          totalXP: user.totalXP,
          breakdown: xpSummary
        },
        tracking
      }
    );

  } catch (error) {
    console.error(
      '[GET MY PROFILE ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 7. UPDATE MY PROFILE
// =========================================================

/**
 * PATCH /api/profile
 *
 * Memperbarui nama dan email pengguna yang sedang login.
 *
 * Header:
 * - Authorization: Bearer <access_token>
 *
 * Request Body:
 * {
 *   "name": "Nama Baru",
 *   "email": "emailbaru@example.com"
 * }
 *
 * Identitas pengguna diambil dari req.user.id.
 * Pengguna tidak dapat memperbarui role atau total_xp.
 */

export async function updateMyProfile(req, res, next) {
  try {
    // -----------------------------------------------------
    // A. VALIDASI IDENTITAS PENGGUNA
    // -----------------------------------------------------

    const userId = Number(req.user?.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    // -----------------------------------------------------
    // B. VALIDASI REQUEST BODY
    // -----------------------------------------------------

    const body = req.body ?? {};

    const hasName = Object.prototype.hasOwnProperty.call(
      body,
      'name'
    );

    const hasEmail = Object.prototype.hasOwnProperty.call(
      body,
      'email'
    );

    if (!hasName && !hasEmail) {
      return sendError(
        res,
        400,
        'Masukkan nama atau email yang ingin diperbarui.'
      );
    }

    // -----------------------------------------------------
    // C. NORMALISASI DAN VALIDASI NAMA
    // -----------------------------------------------------

    let name;

    if (hasName) {
      if (typeof body.name !== 'string') {
        return sendError(
          res,
          400,
          'Nama harus berupa teks.'
        );
      }

      name = body.name.trim();

      if (name.length < 2 || name.length > 100) {
        return sendError(
          res,
          400,
          'Nama harus terdiri dari 2 sampai 100 karakter.'
        );
      }
    }

    // -----------------------------------------------------
    // D. NORMALISASI DAN VALIDASI EMAIL
    // -----------------------------------------------------

    let email;

    if (hasEmail) {
      if (typeof body.email !== 'string') {
        return sendError(
          res,
          400,
          'Email harus berupa teks.'
        );
      }

      email = body.email.trim().toLowerCase();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        email.length > 150 ||
        !emailRegex.test(email)
      ) {
        return sendError(
          res,
          400,
          'Email maksimal 150 karakter dan harus menggunakan format yang valid.'
        );
      }
    }

    // -----------------------------------------------------
    // E. PERIKSA PENGGUNA
    // -----------------------------------------------------

    const [existingUsers] = await db.execute(
      `
        SELECT
          id,
          name,
          email,
          role,
          total_xp,
          created_at
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [userId]
    );

    if (existingUsers.length === 0) {
      return sendError(
        res,
        404,
        'Data pengguna tidak ditemukan.'
      );
    }

    // -----------------------------------------------------
    // F. SUSUN DATA YANG AKAN DIPERBARUI
    // -----------------------------------------------------

    const fields = [];
    const values = [];

    if (hasName) {
      fields.push('name = ?');
      values.push(name);
    }

    if (hasEmail) {
      fields.push('email = ?');
      values.push(email);
    }

    values.push(userId);

    // -----------------------------------------------------
    // G. UPDATE DATABASE
    // -----------------------------------------------------

    await db.execute(
      `
        UPDATE users
        SET ${fields.join(', ')}
        WHERE id = ?
      `,
      values
    );

    // -----------------------------------------------------
    // H. AMBIL DATA PROFIL TERBARU
    // -----------------------------------------------------

    const [updatedUsers] = await db.execute(
      `
        SELECT
          id,
          name,
          email,
          role,
          total_xp,
          created_at
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [userId]
    );

    if (updatedUsers.length === 0) {
      return sendError(
        res,
        404,
        'Data pengguna tidak ditemukan setelah diperbarui.'
      );
    }

    const updatedUser = normalizeUser(updatedUsers[0]);

    // -----------------------------------------------------
    // I. KIRIM RESPONS
    // -----------------------------------------------------

    return sendSuccess(
      res,
      'Profil berhasil diperbarui.',
      {
        user: updatedUser
      }
    );

  } catch (error) {
    // -----------------------------------------------------
    // J. PENANGANAN EMAIL DUPLIKAT
    // -----------------------------------------------------

    if (
      error.code === 'ER_DUP_ENTRY' ||
      error.errno === 1062
    ) {
      return sendError(
        res,
        409,
        'Email sudah digunakan oleh pengguna lain.'
      );
    }

    console.error(
      '[UPDATE MY PROFILE ERROR]',
      error.message
    );

    return next(error);
  }
}