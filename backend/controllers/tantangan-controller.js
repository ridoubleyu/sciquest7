
import db from '../config/db.js';

// =========================================================
// SCIQUEST 7 — TANTANGAN CONTROLLER
// File: backend/controllers/tantangan-controller.js
// =========================================================
//
// Tabel database:
// 1. challenges
// 2. challenge_questions
// 3. challenge_attempts
// 4. xp_transactions
// 5. users
//
// Operasi:
// GET  /api/subchapters/:id/challenge
// GET  /api/challenges/:id
// GET  /api/challenges/:id/questions
// POST /api/challenges/:id/attempts
// GET  /api/challenges/:id/attempts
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

function sendError(res, statusCode, message) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}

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


// =========================================================
// 2. JSON HELPERS
// =========================================================

function parseJSON(value, fallback = null) {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  if (typeof value === 'object') {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}


// =========================================================
// 3. ANSWER NORMALIZATION
// =========================================================

/**
 * Menyamakan format jawaban untuk proses penilaian.
 *
 * Mendukung:
 * - Jawaban string, misalnya "A".
 * - Jawaban teks.
 * - Jawaban pilihan ganda kompleks berupa array.
 *
 * Jika correct_answer disimpan sebagai JSON array,
 * array juga dibandingkan tanpa memperhatikan urutan.
 */

function normalizeAnswer(value) {
  let answer = value;

  if (typeof answer === 'string') {
    const trimmed = answer.trim();

    if (!trimmed) return null;

    // Mendukung correct_answer berbentuk JSON array.
    try {
      const parsed = JSON.parse(trimmed);

      if (Array.isArray(parsed)) {
        answer = parsed;
      } else {
        answer = trimmed;
      }
    } catch {
      answer = trimmed;
    }
  }

  if (Array.isArray(answer)) {
    if (
      answer.length === 0 ||
      answer.some((item) => (
        item === null ||
        item === undefined ||
        String(item).trim() === ''
      ))
    ) {
      return null;
    }

    return JSON.stringify(
      answer
        .map((item) => String(item).trim().toLowerCase())
        .sort()
    );
  }

  if (
    typeof answer === 'number' ||
    typeof answer === 'boolean'
  ) {
    return String(answer).toLowerCase();
  }

  if (typeof answer !== 'string') {
    return null;
  }

  return answer.trim().toLowerCase();
}


// =========================================================
// 4. VALIDATE SUBMITTED ANSWERS
// =========================================================

function validateSubmittedAnswers(answers) {
  if (!Array.isArray(answers)) {
    return {
      valid: false,
      message: 'Jawaban harus berupa array.'
    };
  }

  if (answers.length === 0) {
    return {
      valid: false,
      message: 'Minimal harus ada satu jawaban.'
    };
  }

  const normalizedAnswers = [];
  const questionIds = new Set();

  for (let index = 0; index < answers.length; index++) {
    const item = answers[index];

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return {
        valid: false,
        message: `Jawaban nomor ${index + 1} tidak valid.`
      };
    }

    const questionId = validateId(
      item.questionId ?? item.question_id
    );

    if (!questionId) {
      return {
        valid: false,
        message: `ID pertanyaan nomor ${index + 1} tidak valid.`
      };
    }

    if (questionIds.has(questionId)) {
      return {
        valid: false,
        message: 'Terdapat ID pertanyaan yang duplikat.'
      };
    }

    const answer = normalizeAnswer(item.answer);

    if (answer === null) {
      return {
        valid: false,
        message: `Jawaban nomor ${index + 1} belum diisi atau tidak valid.`
      };
    }

    questionIds.add(questionId);

    normalizedAnswers.push({
      questionId,
      originalAnswer: item.answer,
      normalizedAnswer: answer
    });
  }

  return {
    valid: true,
    answers: normalizedAnswers
  };
}


// =========================================================
// 5. NORMALIZE CHALLENGE
// =========================================================

function normalizeChallenge(challenge) {
  return {
    id: Number(challenge.id),

    subchapterId: Number(
      challenge.subchapter_id
    ),

    title: challenge.title,

    passingScore: Number(
      challenge.passing_score
    ),

    xpReward: Number(
      challenge.xp_reward
    )
  };
}


// =========================================================
// 6. GET CHALLENGE BY SUBCHAPTER
// =========================================================

/**
 * GET /api/subchapters/:id/challenge
 *
 * Mengambil tantangan berdasarkan subbab.
 *
 * Tabel:
 * challenges
 *
 * Relasi:
 * challenges.subchapter_id -> subchapters.id
 */

export async function getChallengeBySubchapterId(
  req,
  res,
  next
) {
  try {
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

    const [rows] = await db.execute(
      `
        SELECT
          id,
          subchapter_id,
          title,
          passing_score,
          xp_reward
        FROM challenges
        WHERE subchapter_id = ?
        LIMIT 1
      `,
      [subchapterId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan untuk subbab ini belum tersedia.'
      );
    }

    return sendSuccess(
      res,
      'Tantangan berhasil ditemukan.',
      {
        challenge: normalizeChallenge(rows[0])
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE BY SUBCHAPTER ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 7. GET CHALLENGE BY ID
// =========================================================

/**
 * GET /api/challenges/:id
 *
 * Mengambil informasi detail tantangan.
 */

export async function getChallengeById(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const [rows] = await db.execute(
      `
        SELECT
          id,
          subchapter_id,
          title,
          passing_score,
          xp_reward
        FROM challenges
        WHERE id = ?
        LIMIT 1
      `,
      [challengeId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    return sendSuccess(
      res,
      'Detail tantangan berhasil diambil.',
      {
        challenge: normalizeChallenge(rows[0])
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 8. GET CHALLENGE QUESTIONS
// =========================================================

/**
 * GET /api/challenges/:id/questions
 *
 * Mengambil soal dan pilihan jawaban.
 *
 * PERHATIAN:
 * correct_answer tidak boleh dikirimkan ke frontend.
 */

export async function getChallengeQuestions(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const [challenges] = await db.execute(
      `
        SELECT id
        FROM challenges
        WHERE id = ?
        LIMIT 1
      `,
      [challengeId]
    );

    if (challenges.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    const [questions] = await db.execute(
      `
        SELECT
          id,
          challenge_id,
          question,
          options,
          question_order
        FROM challenge_questions
        WHERE challenge_id = ?
        ORDER BY
          question_order ASC,
          id ASC
      `,
      [challengeId]
    );

    const normalizedQuestions = questions.map(
      (item) => ({
        id: Number(item.id),

        challengeId: Number(
          item.challenge_id
        ),

        question: item.question,

        options: parseJSON(
          item.options,
          []
        ),

        questionOrder: Number(
          item.question_order
        )
      })
    );

    return sendSuccess(
      res,
      'Pertanyaan tantangan berhasil diambil.',
      {
        questions: normalizedQuestions
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE QUESTIONS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 9. SUBMIT CHALLENGE ATTEMPT
// =========================================================

/**
 * POST /api/challenges/:id/attempts
 *
 * Request:
 * {
 *   "answers": [
 *     {
 *       "questionId": 1,
 *       "answer": "A"
 *     }
 *   ]
 * }
 *
 * Backend bertugas:
 * 1. Memvalidasi identitas pengguna.
 * 2. Mengambil pertanyaan dan kunci jawaban.
 * 3. Memeriksa jawaban.
 * 4. Menghitung nilai.
 * 5. Menentukan kelulusan.
 * 6. Menyimpan attempt.
 * 7. Memberikan XP satu kali untuk tantangan yang lulus.
 *
 * XP hanya diberikan satu kali per pengguna
 * untuk setiap tantangan, sesuai UNIQUE pada
 * xp_transactions(user_id, source_type, source_id).
 */

export async function submitChallengeAttempt(
  req,
  res,
  next
) {
  let connection;

  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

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

    const validation = validateSubmittedAnswers(
      req.body?.answers
    );

    if (!validation.valid) {
      return sendError(
        res,
        400,
        validation.message
      );
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    // -----------------------------------------------------
    // A. Ambil dan kunci data tantangan
    // -----------------------------------------------------

    const [challenges] = await connection.execute(
      `
        SELECT
          id,
          subchapter_id,
          title,
          passing_score,
          xp_reward
        FROM challenges
        WHERE id = ?
        FOR UPDATE
      `,
      [challengeId]
    );

    if (challenges.length === 0) {
      await connection.rollback();

      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    const challenge = challenges[0];

    // -----------------------------------------------------
    // B. Ambil seluruh pertanyaan beserta kunci jawaban
    // -----------------------------------------------------

    const [questions] = await connection.execute(
      `
        SELECT
          id,
          correct_answer,
          question_order
        FROM challenge_questions
        WHERE challenge_id = ?
        ORDER BY
          question_order ASC,
          id ASC
      `,
      [challengeId]
    );

    if (questions.length === 0) {
      await connection.rollback();

      return sendError(
        res,
        400,
        'Tantangan belum memiliki pertanyaan.'
      );
    }

    // -----------------------------------------------------
    // C. Pastikan seluruh pertanyaan dijawab
    // -----------------------------------------------------

    const questionMap = new Map(
      questions.map((question) => [
        Number(question.id),
        question
      ])
    );

    if (
      validation.answers.length !== questions.length
    ) {
      await connection.rollback();

      return sendError(
        res,
        400,
        'Semua pertanyaan harus dijawab satu kali.'
      );
    }

    for (const submitted of validation.answers) {
      if (!questionMap.has(submitted.questionId)) {
        await connection.rollback();

        return sendError(
          res,
          400,
          'Terdapat pertanyaan yang bukan milik tantangan ini.'
        );
      }
    }

    // -----------------------------------------------------
    // D. Periksa jawaban dan hitung nilai
    // -----------------------------------------------------

    let correctAnswers = 0;

    const storedAnswers = [];

    for (const question of questions) {
      const questionId = Number(question.id);

      const submitted = validation.answers.find(
        (item) => item.questionId === questionId
      );

      const correctAnswer = normalizeAnswer(
        question.correct_answer
      );

      const isCorrect = (
        correctAnswer !== null &&
        submitted.normalizedAnswer === correctAnswer
      );

      if (isCorrect) {
        correctAnswers++;
      }

      // Tidak menyimpan atau mengembalikan
      // kunci jawaban dalam riwayat pengguna.
      storedAnswers.push({
        questionId,
        answer: submitted.originalAnswer,
        isCorrect
      });
    }

    const totalQuestions = questions.length;

    const score = Number(
      ((correctAnswers / totalQuestions) * 100).toFixed(2)
    );

    const passingScore = Number(
      challenge.passing_score
    );

    const passed = score >= passingScore;

    // -----------------------------------------------------
    // E. Tentukan nomor percobaan
    // -----------------------------------------------------

    const [attemptRows] = await connection.execute(
      `
        SELECT
          COALESCE(MAX(attempt_number), 0) AS last_attempt
        FROM challenge_attempts
        WHERE user_id = ?
          AND challenge_id = ?
      `,
      [userId, challengeId]
    );

    const attemptNumber = (
      Number(attemptRows[0].last_attempt) + 1
    );

    // -----------------------------------------------------
    // F. Simpan riwayat pengerjaan
    // -----------------------------------------------------

    const [attemptResult] = await connection.execute(
      `
        INSERT INTO challenge_attempts (
          user_id,
          challenge_id,
          attempt_number,
          score,
          passed,
          answers
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        challengeId,
        attemptNumber,
        score,
        passed ? 1 : 0,
        JSON.stringify(storedAnswers)
      ]
    );

    // -----------------------------------------------------
    // G. Berikan XP satu kali jika lulus
    // -----------------------------------------------------

    let xpAwarded = false;
    let xpEarned = 0;

    if (passed) {
      const reward = Math.max(
        0,
        Number(challenge.xp_reward) || 0
      );

      if (reward > 0) {
        try {
          // UNIQUE(user_id, source_type, source_id)
          // mencegah reward ganda.
          await connection.execute(
            `
              INSERT INTO xp_transactions (
                user_id,
                source_type,
                source_id,
                xp_amount
              )
              VALUES (?, 'challenge', ?, ?)
            `,
            [
              userId,
              challengeId,
              reward
            ]
          );

          await connection.execute(
            `
              UPDATE users
              SET total_xp = total_xp + ?
              WHERE id = ?
            `,
            [
              reward,
              userId
            ]
          );

          xpAwarded = true;
          xpEarned = reward;

        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') {
            throw error;
          }

          // Pengguna sudah pernah menerima reward
          // dari tantangan ini.
          xpAwarded = false;
          xpEarned = 0;
        }
      }
    }

    await connection.commit();

    return sendSuccess(
      res,
      'Hasil tantangan berhasil disimpan.',
      {
        attempt: {
          id: Number(attemptResult.insertId),
          challengeId,
          attemptNumber,
          score,
          passed,
          correctAnswers,
          totalQuestions,
          passingScore,
          xpAwarded,
          xpEarned
        }
      },
      201
    );

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Pertahankan error utama.
      }
    }

    console.error(
      '[SUBMIT CHALLENGE ERROR]',
      error.message
    );

    return next(error);

  } finally {
    if (connection) {
      connection.release();
    }
  }
}


// =========================================================
// 10. GET CHALLENGE ATTEMPTS
// =========================================================

/**
 * GET /api/challenges/:id/attempts
 *
 * Mengambil riwayat pengerjaan milik pengguna
 * yang sedang login.
 *
 * user_id tidak diambil dari parameter URL,
 * melainkan dari req.user.
 */

export async function getChallengeAttempts(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const userId = validateId(
      req.user?.id
    );

    if (!userId) {
      return sendError(
        res,
        401,
        'Silakan login terlebih dahulu.'
      );
    }

    const [challenges] = await db.execute(
      `
        SELECT id
        FROM challenges
        WHERE id = ?
        LIMIT 1
      `,
      [challengeId]
    );

    if (challenges.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    const [attempts] = await db.execute(
      `
        SELECT
          id,
          challenge_id,
          attempt_number,
          score,
          passed,
          answers,
          attempted_at
        FROM challenge_attempts
        WHERE user_id = ?
          AND challenge_id = ?
        ORDER BY
          attempt_number DESC,
          id DESC
      `,
      [
        userId,
        challengeId
      ]
    );

    const normalizedAttempts = attempts.map(
      (item) => ({
        id: Number(item.id),

        challengeId: Number(
          item.challenge_id
        ),

        attemptNumber: Number(
          item.attempt_number
        ),

        score: Number(item.score),

        passed:
          item.passed === true ||
          Number(item.passed) === 1,

        answers: parseJSON(
          item.answers,
          []
        ),

        attemptedAt: item.attempted_at
      })
    );

    return sendSuccess(
      res,
      'Riwayat tantangan berhasil diambil.',
      {
        attempts: normalizedAttempts
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE ATTEMPTS ERROR]',
      error.message
    );

    return next(error);
  }
}
