import db from '../config/db.js';

let quizQuestionTypeColumnAvailable;

// =========================================================
// SCIQUEST 7 — KUIS CONTROLLER
// File: backend/controllers/kuis-controller.js
// =========================================================
//
// Tabel database:
// 1. chapter_quizzes
// 2. quiz_questions
// 3. quiz_attempts
// 4. xp_transactions
// 5. users
//
// Operasi:
// GET  /api/quizzes
// GET  /api/chapters/:id/quiz
// GET  /api/quizzes/:id
// GET  /api/quizzes/:id/questions
// POST /api/quizzes/:id/attempts
// GET  /api/quizzes/:id/attempts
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


// =========================================================
// 2. VALIDATE ID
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


// =========================================================
// 3. JSON HELPER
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
// 4. NORMALIZE QUIZ
// =========================================================

function normalizeQuiz(quiz) {
  const normalized = {
    id: Number(quiz.id),

    chapterId: Number(
      quiz.chapter_id
    ),

    title: quiz.title,

    passingScore: Number(
      quiz.passing_score ?? 70
    ),

    xpReward: Number(
      quiz.xp_reward ?? 50
    )
  };

  if (quiz.chapter_title != null) {
    normalized.chapterTitle = String(quiz.chapter_title);
  }

  if (quiz.chapter_description != null) {
    normalized.chapterDescription = String(quiz.chapter_description);
  }

  if (quiz.question_count != null) {
    normalized.questionCount = Number(quiz.question_count);
  }

  return normalized;
}


// =========================================================
// 5. GET ALL QUIZZES
// =========================================================

/**
 * GET /api/quizzes
 *
 * Mengambil seluruh daftar kuis dari chapter_quizzes.
 *
 * Parameter opsional:
 * ?chapterId=1
 *
 * Autentikasi:
 * Tidak wajib.
 *
 * Data yang dikembalikan:
 * - id
 * - chapterId
 * - title
 * - passingScore
 * - xpReward
 *
 * Tidak mengambil correct_answer ataupun soal kuis.
 */

export async function getAllQuizzes(req, res, next) {
  try {
    const chapterIdQuery = req.query?.chapterId;

    let query = `
      SELECT
        q.id,
        q.chapter_id,
        q.title,
        q.passing_score,
        q.xp_reward,
        c.title AS chapter_title,
        c.description AS chapter_description,
        COUNT(qq.id) AS question_count

      FROM chapter_quizzes q

      INNER JOIN chapters c
        ON c.id = q.chapter_id

      LEFT JOIN quiz_questions qq
        ON qq.quiz_id = q.id
    `;

    const params = [];

    // -----------------------------------------------------
    // A. FILTER BERDASARKAN ID BAB (OPSIONAL)
    // -----------------------------------------------------

    if (chapterIdQuery !== undefined) {
      const chapterId = validateId(chapterIdQuery);

      if (!chapterId) {
        return sendError(
          res,
          400,
          'ID bab tidak valid.'
        );
      }

      query += `
        WHERE q.chapter_id = ?
      `;

      params.push(chapterId);
    }

    // -----------------------------------------------------
    // B. URUTKAN BERDASARKAN URUTAN BAB
    // -----------------------------------------------------

    query += `
      GROUP BY
        q.id,
        q.chapter_id,
        q.title,
        q.passing_score,
        q.xp_reward,
        c.title,
        c.description,
        c.chapter_order
      ORDER BY
        c.chapter_order ASC,
        q.id ASC
    `;

    // -----------------------------------------------------
    // C. AMBIL DATA DARI DATABASE
    // -----------------------------------------------------

    const [quizzes] = await db.execute(
      query,
      params
    );

    // -----------------------------------------------------
    // D. NORMALISASI DATA
    // -----------------------------------------------------

    const normalizedQuizzes = quizzes.map(
      (quiz) => normalizeQuiz(quiz)
    );

    // -----------------------------------------------------
    // E. KIRIM RESPONS
    // -----------------------------------------------------

    return sendSuccess(
      res,
      'Daftar kuis berhasil diambil.',
      {
        quizzes: normalizedQuizzes
      }
    );

  } catch (error) {
    console.error(
      '[GET ALL QUIZZES ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 5B. IDEMPOTENCY CACHE (IN-MEMORY, PER-PROCESS)
// =========================================================

const IDEMPOTENCY_TTL_MS = 5 * 60 * 1000;
const IDEMPOTENCY_MAX_ENTRIES = 500;
const attemptIdempotencyStore = new Map();

function pruneIdempotencyStore(now = Date.now()) {
  for (const [key, entry] of attemptIdempotencyStore.entries()) {
    if (now - entry.createdAt > IDEMPOTENCY_TTL_MS) {
      attemptIdempotencyStore.delete(key);
    }
  }

  while (attemptIdempotencyStore.size > IDEMPOTENCY_MAX_ENTRIES) {
    const oldestKey = attemptIdempotencyStore.keys().next().value;
    if (oldestKey === undefined) break;
    attemptIdempotencyStore.delete(oldestKey);
  }
}

function getIdempotencyKey(req, userId, quizId) {
  const rawKey = req.headers?.['idempotency-key'];

  if (typeof rawKey !== 'string') {
    return null;
  }

  const trimmed = rawKey.trim();

  if (!trimmed || trimmed.length > 128) {
    return null;
  }

  return `${userId}:${quizId}:${trimmed}`;
}


// =========================================================
// 6. NORMALIZE ANSWER
// =========================================================

/**
 * Menyamakan format jawaban sebelum dinilai.
 *
 * Mendukung:
 * - String: A, B, C, D atau teks jawaban.
 * - Number / Boolean (mis. true/false).
 * - Array untuk jawaban pilihan ganda kompleks (urutan diabaikan, duplikat dibersihkan).
 */

function isEmptyAnswerValue(value) {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim() === '';
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

function normalizeAnswer(value) {
  let answer = value;

  if (typeof answer === 'string') {
    const trimmed = answer.trim();

    if (!trimmed) {
      return null;
    }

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
    if (answer.length === 0) {
      return null;
    }

    const normalizedItems = [];

    for (const item of answer) {
      if (
        item === null ||
        item === undefined ||
        typeof item === 'object' ||
        typeof item === 'function'
      ) {
        return null;
      }

      if (
        typeof item !== 'string' &&
        typeof item !== 'number' &&
        typeof item !== 'boolean'
      ) {
        return null;
      }

      const normalizedItem = String(item).trim().toLowerCase();

      if (!normalizedItem) {
        return null;
      }

      normalizedItems.push(normalizedItem);
    }

    const uniqueSorted = [...new Set(normalizedItems)].sort();

    return JSON.stringify(uniqueSorted);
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
// 7. VALIDATE SUBMITTED ANSWERS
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
  let answeredCount = 0;

  for (
    let index = 0;
    index < answers.length;
    index++
  ) {
    const item = answers[index];

    if (
      !item ||
      typeof item !== 'object' ||
      Array.isArray(item)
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

    questionIds.add(questionId);

    if (isEmptyAnswerValue(item.answer)) {
      normalizedAnswers.push({
        questionId,
        isAnswered: false,
        originalAnswer: null,
        normalizedAnswer: null
      });
      continue;
    }

    const answer = normalizeAnswer(
      item.answer
    );

    if (answer === null) {
      return {
        valid: false,
        message: `Format jawaban nomor ${index + 1} tidak valid.`
      };
    }

    answeredCount++;

    normalizedAnswers.push({
      questionId,
      isAnswered: true,
      originalAnswer: item.answer,
      normalizedAnswer: answer
    });
  }

  if (answeredCount === 0) {
    return {
      valid: false,
      message: 'Minimal harus ada satu jawaban yang diisi.'
    };
  }

  return {
    valid: true,
    answers: normalizedAnswers
  };
}


// =========================================================
// 8. GET QUIZ BY CHAPTER ID
// =========================================================

/**
 * GET /api/chapters/:id/quiz
 *
 * Mengambil kuis berdasarkan ID bab.
 *
 * Relasi:
 * chapter_quizzes.chapter_id -> chapters.id
 *
 * Satu bab memiliki satu kuis.
 */

export async function getQuizByChapterId(
  req,
  res,
  next
) {
  try {
    const chapterId = validateId(
      req.params.id
    );

    if (!chapterId) {
      return sendError(
        res,
        400,
        'ID bab tidak valid.'
      );
    }

    const [rows] = await db.execute(
      `
        SELECT
          q.id,
          q.chapter_id,
          q.title,
          q.passing_score,
          q.xp_reward,
          c.title AS chapter_title,
          c.description AS chapter_description,
          COUNT(qq.id) AS question_count
        FROM chapter_quizzes q
        INNER JOIN chapters c
          ON c.id = q.chapter_id
        LEFT JOIN quiz_questions qq
          ON qq.quiz_id = q.id
        WHERE q.chapter_id = ?
        GROUP BY
          q.id,
          q.chapter_id,
          q.title,
          q.passing_score,
          q.xp_reward,
          c.title,
          c.description
        LIMIT 1
      `,
      [chapterId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Kuis untuk bab ini belum tersedia.'
      );
    }

    return sendSuccess(
      res,
      'Kuis berhasil ditemukan.',
      {
        quiz: normalizeQuiz(rows[0])
      }
    );

  } catch (error) {
    console.error(
      '[GET QUIZ BY CHAPTER ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 9. GET QUIZ BY ID
// =========================================================

/**
 * GET /api/quizzes/:id
 *
 * Mengambil informasi detail kuis.
 */

export async function getQuizById(
  req,
  res,
  next
) {
  try {
    const quizId = validateId(
      req.params.id
    );

    if (!quizId) {
      return sendError(
        res,
        400,
        'ID kuis tidak valid.'
      );
    }

    const [rows] = await db.execute(
      `
        SELECT
          q.id,
          q.chapter_id,
          q.title,
          q.passing_score,
          q.xp_reward,
          c.title AS chapter_title,
          c.description AS chapter_description,
          COUNT(qq.id) AS question_count
        FROM chapter_quizzes q
        INNER JOIN chapters c
          ON c.id = q.chapter_id
        LEFT JOIN quiz_questions qq
          ON qq.quiz_id = q.id
        WHERE q.id = ?
        GROUP BY
          q.id,
          q.chapter_id,
          q.title,
          q.passing_score,
          q.xp_reward,
          c.title,
          c.description
        LIMIT 1
      `,
      [quizId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Kuis tidak ditemukan.'
      );
    }

    return sendSuccess(
      res,
      'Detail kuis berhasil diambil.',
      {
        quiz: normalizeQuiz(rows[0])
      }
    );

  } catch (error) {
    console.error(
      '[GET QUIZ ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 10. GET QUIZ QUESTIONS
// =========================================================

/**
 * GET /api/quizzes/:id/questions
 *
 * Mengambil soal beserta pilihan jawaban.
 *
 * PENTING:
 * correct_answer tidak dikirimkan ke frontend.
 */

export async function getQuizQuestions(
  req,
  res,
  next
) {
  try {
    const quizId = validateId(
      req.params.id
    );

    if (!quizId) {
      return sendError(
        res,
        400,
        'ID kuis tidak valid.'
      );
    }

    const [quizzes] = await db.execute(
      `
        SELECT id
        FROM chapter_quizzes
        WHERE id = ?
        LIMIT 1
      `,
      [quizId]
    );

    if (quizzes.length === 0) {
      return sendError(
        res,
        404,
        'Kuis tidak ditemukan.'
      );
    }

    if (quizQuestionTypeColumnAvailable === undefined) {
      const [columns] = await db.execute(
        'SHOW COLUMNS FROM quiz_questions'
      );
      quizQuestionTypeColumnAvailable = columns.some(
        (column) => column.Field === 'question_type'
      );
    }

    const questionTypeSelect = quizQuestionTypeColumnAvailable
      ? 'question_type'
      : "'single_select'";

    const [questions] = await db.execute(
      `
        SELECT
          id,
          quiz_id,
          ${questionTypeSelect} AS question_type,
          question,
          options,
          question_order
        FROM quiz_questions
        WHERE quiz_id = ?
        ORDER BY
          question_order ASC,
          id ASC
      `,
      [quizId]
    );

    const normalizedQuestions = questions.map(
      (item) => ({
        id: Number(item.id),

        quizId: Number(
          item.quiz_id
        ),

        questionType: String(
          item.question_type || 'single_select'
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
      'Pertanyaan kuis berhasil diambil.',
      {
        questions: normalizedQuestions
      }
    );

  } catch (error) {
    console.error(
      '[GET QUIZ QUESTIONS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 11. SUBMIT QUIZ ATTEMPT
// =========================================================

/**
 * POST /api/quizzes/:id/attempts
 *
 * Request body:
 *
 * {
 *   "answers": [
 *     {
 *       "questionId": 1,
 *       "answer": "A"
 *     }
 *   ]
 * }
 *
 * Backend akan:
 * 1. Memvalidasi pengguna.
 * 2. Mengambil soal dan kunci jawaban.
 * 3. Memeriksa jawaban.
 * 4. Menghitung nilai.
 * 5. Menentukan kelulusan.
 * 6. Menyimpan riwayat.
 * 7. Memberikan XP satu kali per kuis.
 *
 * XP menggunakan:
 * xp_transactions.source_type = 'quiz'
 */

export async function submitQuizAttempt(
  req,
  res,
  next
) {
  let connection;
  let idempotencyKey = null;
  let idempotencyOwned = false;

  try {
    const quizId = validateId(
      req.params.id
    );

    if (!quizId) {
      return sendError(
        res,
        400,
        'ID kuis tidak valid.'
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

    // -----------------------------------------------------
    // 0. Proteksi idempotency jika client mengirim header
    // -----------------------------------------------------

    idempotencyKey = getIdempotencyKey(
      req,
      userId,
      quizId
    );

    if (idempotencyKey) {
      pruneIdempotencyStore();

      const existingEntry = attemptIdempotencyStore.get(
        idempotencyKey
      );

      if (existingEntry) {
        if (existingEntry.inFlight) {
          return sendError(
            res,
            409,
            'Pengiriman jawaban sedang diproses. Mohon tunggu sebentar.'
          );
        }

        return res
          .status(existingEntry.statusCode)
          .json(existingEntry.payload);
      }

      attemptIdempotencyStore.set(idempotencyKey, {
        inFlight: true,
        createdAt: Date.now()
      });

      idempotencyOwned = true;
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    // -----------------------------------------------------
    // A. Ambil data kuis dan kunci baris
    // -----------------------------------------------------

    const [quizzes] = await connection.execute(
      `
        SELECT
          id,
          chapter_id,
          title,
          passing_score,
          xp_reward
        FROM chapter_quizzes
        WHERE id = ?
        FOR UPDATE
      `,
      [quizId]
    );

    if (quizzes.length === 0) {
      await connection.rollback();

      if (idempotencyOwned) {
        attemptIdempotencyStore.delete(idempotencyKey);
        idempotencyOwned = false;
      }

      return sendError(
        res,
        404,
        'Kuis tidak ditemukan.'
      );
    }

    const quiz = quizzes[0];

    const passingScore = Number(
      quiz.passing_score ?? 70
    );

    // -----------------------------------------------------
    // B. Ambil seluruh soal dan kunci jawaban
    // -----------------------------------------------------

    const [questions] = await connection.execute(
      `
        SELECT
          id,
          correct_answer,
          question_order
        FROM quiz_questions
        WHERE quiz_id = ?
        ORDER BY
          question_order ASC,
          id ASC
      `,
      [quizId]
    );

    if (questions.length === 0) {
      await connection.rollback();

      if (idempotencyOwned) {
        attemptIdempotencyStore.delete(idempotencyKey);
        idempotencyOwned = false;
      }

      return sendError(
        res,
        400,
        'Kuis belum memiliki pertanyaan.'
      );
    }

    // -----------------------------------------------------
    // C. Validasi kepemilikan seluruh ID pertanyaan
    // -----------------------------------------------------

    const questionMap = new Map(
      questions.map((question) => [
        Number(question.id),
        question
      ])
    );

    for (const submitted of validation.answers) {
      if (!questionMap.has(submitted.questionId)) {
        await connection.rollback();

        if (idempotencyOwned) {
          attemptIdempotencyStore.delete(idempotencyKey);
          idempotencyOwned = false;
        }

        return sendError(
          res,
          400,
          'Terdapat pertanyaan yang bukan milik kuis ini.'
        );
      }
    }

    // -----------------------------------------------------
    // D. Periksa jawaban dan hitung skor secara mandiri
    // -----------------------------------------------------

    const submittedMap = new Map(
      validation.answers.map((item) => [
        item.questionId,
        item
      ])
    );

    let correctAnswers = 0;
    let wrongAnswers = 0;
    let answeredQuestions = 0;
    let unansweredQuestions = 0;

    const storedAnswers = [];

    for (const question of questions) {
      const questionId = Number(
        question.id
      );

      const submitted = submittedMap.get(questionId);

      if (!submitted || !submitted.isAnswered) {
        unansweredQuestions++;

        storedAnswers.push({
          questionId,
          answer: null,
          isAnswered: false,
          isCorrect: null
        });

        continue;
      }

      answeredQuestions++;

      const correctAnswer = normalizeAnswer(
        question.correct_answer
      );

      const isCorrect = (
        correctAnswer !== null &&
        submitted.normalizedAnswer === correctAnswer
      );

      if (isCorrect) {
        correctAnswers++;
      } else {
        wrongAnswers++;
      }

      storedAnswers.push({
        questionId,
        answer: submitted.originalAnswer,
        isAnswered: true,
        isCorrect
      });
    }

    const totalQuestions = questions.length;

    const score = Number(
      (
        (correctAnswers / totalQuestions) * 100
      ).toFixed(2)
    );

    const passed = score >= passingScore;

    // -----------------------------------------------------
    // E. Tentukan nomor percobaan dengan row lock
    // -----------------------------------------------------

    const [attemptRows] = await connection.execute(
      `
        SELECT
          COALESCE(MAX(attempt_number), 0) AS last_attempt
        FROM quiz_attempts
        WHERE user_id = ?
          AND quiz_id = ?
        FOR UPDATE
      `,
      [
        userId,
        quizId
      ]
    );

    const attemptNumber = (
      Number(attemptRows[0].last_attempt) + 1
    );

    // -----------------------------------------------------
    // F. Simpan hasil pengerjaan
    // -----------------------------------------------------

    const [attemptResult] = await connection.execute(
      `
        INSERT INTO quiz_attempts (
          user_id,
          quiz_id,
          attempt_number,
          score,
          passed,
          answers
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        quizId,
        attemptNumber,
        score,
        passed ? 1 : 0,
        JSON.stringify(storedAnswers)
      ]
    );

    // -----------------------------------------------------
    // G. Berikan XP satu kali per kuis
    // -----------------------------------------------------

    let xpAwarded = false;
    let xpEarned = 0;

    if (passed) {
      const reward = Math.max(
        0,
        Number(quiz.xp_reward ?? 50)
      );

      if (reward > 0) {
        try {
          // UNIQUE:
          // user_id + source_type + source_id
          //
          // source_type = quiz
          // source_id = quizId

          await connection.execute(
            `
              INSERT INTO xp_transactions (
                user_id,
                source_type,
                source_id,
                xp_amount
              )
              VALUES (?, 'quiz', ?, ?)
            `,
            [
              userId,
              quizId,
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

          // Reward kuis sudah pernah diterima.
          xpAwarded = false;
          xpEarned = 0;
        }
      }
    }

    await connection.commit();

    const responsePayload = {
      status: 'success',
      message: 'Hasil kuis berhasil disimpan.',
      attempt: {
        id: Number(attemptResult.insertId),

        quizId,

        attemptNumber,

        score,

        percentage: score,

        passed,

        correctAnswers,

        wrongAnswers,

        answeredQuestions,

        unansweredQuestions,

        totalQuestions,

        passingScore,

        xpAwarded,

        xpEarned
      }
    };

    if (idempotencyOwned) {
      attemptIdempotencyStore.set(idempotencyKey, {
        inFlight: false,
        statusCode: 201,
        payload: responsePayload,
        createdAt: Date.now()
      });

      idempotencyOwned = false;
    }

    return res.status(201).json(responsePayload);

  } catch (error) {
    if (idempotencyOwned) {
      attemptIdempotencyStore.delete(idempotencyKey);
      idempotencyOwned = false;
    }

    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Pertahankan error utama.
      }
    }

    console.error(
      '[SUBMIT QUIZ ERROR]',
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
// 12. GET QUIZ ATTEMPTS
// =========================================================

/**
 * GET /api/quizzes/:id/attempts
 *
 * Mengambil riwayat pengerjaan kuis milik
 * pengguna yang sedang login.
 */

export async function getQuizAttempts(
  req,
  res,
  next
) {
  try {
    const quizId = validateId(
      req.params.id
    );

    if (!quizId) {
      return sendError(
        res,
        400,
        'ID kuis tidak valid.'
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

    const [quizzes] = await db.execute(
      `
        SELECT id
        FROM chapter_quizzes
        WHERE id = ?
        LIMIT 1
      `,
      [quizId]
    );

    if (quizzes.length === 0) {
      return sendError(
        res,
        404,
        'Kuis tidak ditemukan.'
      );
    }

    const [attempts] = await db.execute(
      `
        SELECT
          id,
          quiz_id,
          attempt_number,
          score,
          passed,
          answers,
          attempted_at
        FROM quiz_attempts
        WHERE user_id = ?
          AND quiz_id = ?
        ORDER BY
          attempt_number DESC,
          id DESC
      `,
      [
        userId,
        quizId
      ]
    );

    const normalizedAttempts = attempts.map(
      (item) => {
        const parsedAnswers = parseJSON(
          item.answers,
          []
        );

        const safeAnswers = Array.isArray(parsedAnswers)
          ? parsedAnswers.map((entry) => ({
              questionId: Number(entry?.questionId),
              answer: entry?.answer ?? null,
              isAnswered:
                typeof entry?.isAnswered === 'boolean'
                  ? entry.isAnswered
                  : entry?.answer !== null && entry?.answer !== undefined,
              isCorrect:
                typeof entry?.isCorrect === 'boolean'
                  ? entry.isCorrect
                  : null
            }))
          : [];

        return {
          id: Number(item.id),

          quizId: Number(
            item.quiz_id
          ),

          attemptNumber: Number(
            item.attempt_number
          ),

          score: Number(item.score),

          passed:
            item.passed === true ||
            Number(item.passed) === 1,

          answers: safeAnswers,

          attemptedAt: item.attempted_at
        };
      }
    );

    return sendSuccess(
      res,
      'Riwayat kuis berhasil diambil.',
      {
        attempts: normalizedAttempts
      }
    );

  } catch (error) {
    console.error(
      '[GET QUIZ ATTEMPTS ERROR]',
      error.message
    );

    return next(error);
  }
}
