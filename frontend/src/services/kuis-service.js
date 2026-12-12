import { api } from './api.js';
import { resolveMaterialMediaUrl } from './materi-service.js';

const activeQuizSessions = new Map();

// =========================================================
// SCIQUEST 7 — KUIS SERVICE
// File: frontend/src/services/kuis-service.js
// =========================================================
//
// Tabel database:
// 1. chapter_quizzes
// 2. quiz_questions
// 3. quiz_attempts
//
// Endpoint backend:
// GET  /api/quizzes
// GET  /api/chapters/:id/quiz
// GET  /api/quizzes/:id
// GET  /api/quizzes/:id/questions
// POST /api/quizzes/:id/attempts
// GET  /api/quizzes/:id/attempts
//
// =========================================================


// =========================================================
// 1. ENDPOINT CONFIGURATION
// =========================================================

const KUIS_ENDPOINTS = {
  all: '/quizzes',

  byId: (quizId) =>
    `/quizzes/${quizId}`,

  byChapter: (chapterId) =>
    `/chapters/${chapterId}/quiz`,

  questions: (quizId) =>
    `/quizzes/${quizId}/questions`,

  attempts: (quizId) =>
    `/quizzes/${quizId}/attempts`,

  start: (quizId) => `/quizzes/${quizId}/start`
};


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
    message = 'Data kuis tidak ditemukan.';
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

function extractList(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(
      'Format daftar data kuis dari server tidak valid.'
    );
  }

  for (const key of possibleKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  throw new Error(
    'Server tidak mengirimkan daftar data kuis dalam format yang sesuai.'
  );
}

function extractObject(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error(
      'Format detail kuis dari server tidak valid.'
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


// =========================================================
// 4. OPTIONS PARSER
// =========================================================

/**
 * Kolom options pada quiz_questions menggunakan JSON.
 * Bentuk data dapat berupa array maupun object,
 * tergantung format pilihan yang disimpan di database.
 */
function parseOptions(options) {
  let parsed = options;

  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      throw new Error(
        'Format pilihan jawaban kuis tidak valid.'
      );
    }
  }

  if (
    Array.isArray(parsed) ||
    (parsed !== null && typeof parsed === 'object')
  ) {
    return parsed;
  }

  throw new Error(
    'Pilihan jawaban kuis tidak tersedia.'
  );
}


// =========================================================
// 5. QUIZ NORMALIZER
// =========================================================

/**
 * Mengubah nama kolom database snake_case
 * menjadi camelCase untuk frontend.
 *
 * Sumber: chapter_quizzes
 */
function normalizeQuiz(quiz) {
  if (!quiz || typeof quiz !== 'object') {
    throw new Error(
      'Data kuis tidak valid.'
    );
  }

  const id = validateId(quiz.id, 'ID kuis');

  const rawChapterId = quiz.chapter_id ?? quiz.chapterId;
  const chapterId = rawChapterId == null
    ? null
    : Number(rawChapterId);

  const normalized = {
    id,

    type: String(quiz.quiz_type ?? quiz.quizType ?? quiz.type ?? 'material'),

    chapterId: Number.isInteger(chapterId) && chapterId > 0
      ? chapterId
      : null,

    title: String(
      quiz.title ?? ''
    ),

    passingScore: Number(
      quiz.passing_score ??
      quiz.passingScore ??
      70
    ),

    xpReward: Number(
      quiz.xp_reward ??
      quiz.xpReward ??
      50
    )
  };

  if (quiz.description !== undefined && quiz.description !== null) {
    normalized.description = String(quiz.description);
  }
  if (quiz.duration_seconds !== undefined || quiz.durationSeconds !== undefined) {
    const duration = quiz.duration_seconds ?? quiz.durationSeconds;
    normalized.durationSeconds = duration == null ? null : Number(duration);
  }
  if (quiz.max_attempts !== undefined || quiz.maxAttempts !== undefined) {
    const attempts = quiz.max_attempts ?? quiz.maxAttempts;
    normalized.maxAttempts = attempts == null ? null : Number(attempts);
  }

  if (quiz.chapter_description !== undefined && quiz.chapter_description !== null) {
    normalized.chapterDescription = String(quiz.chapter_description);
  }

  const chapterTitle = quiz.chapter_title ?? quiz.chapterTitle;
  if (chapterTitle !== undefined && chapterTitle !== null) {
    normalized.chapterTitle = String(chapterTitle);
  }

  const chapterSlug = quiz.chapter_slug ?? quiz.chapterSlug;
  if (chapterSlug !== undefined && chapterSlug !== null) {
    normalized.chapterSlug = String(chapterSlug);
  }

  const questionCount = quiz.question_count ?? quiz.questionCount;
  if (questionCount !== undefined && questionCount !== null) {
    normalized.questionCount = Number(questionCount);
  }

  if (Array.isArray(quiz.questions)) {
    normalized.questions = sortQuestions(
      quiz.questions.map(normalizeQuestion)
    );
  }

  return normalized;
}


// =========================================================
// 6. QUESTION NORMALIZER
// =========================================================

/**
 * Mengubah data pertanyaan untuk frontend.
 *
 * PERHATIAN:
 * correct_answer tidak dimasukkan ke hasil normalisasi.
 * Kunci jawaban tetap berada di backend.
 */
function normalizeQuestion(question) {
  if (
    !question ||
    typeof question !== 'object'
  ) {
    throw new Error(
      'Data pertanyaan kuis tidak valid.'
    );
  }

  const id = validateId(question.id, 'ID pertanyaan');

  const rawQuizId = question.quiz_id ?? question.quizId;
  const quizId = rawQuizId == null
    ? null
    : Number(rawQuizId);

  const normalized = {
    id,

    quizId: Number.isInteger(quizId) && quizId > 0
      ? quizId
      : null,

    question: String(
      question.question ?? ''
    ),

    options: parseOptions(question.options),

    questionOrder: Number(
      question.question_order ??
      question.questionOrder ??
      0
    )
  };

  const questionType = question.question_type ?? question.questionType;
  if (questionType !== undefined && questionType !== null) {
    normalized.questionType = String(questionType);
  }
  const materialId = question.material_id ?? question.materialId;
  if (materialId != null) normalized.materialId = Number(materialId);
  const points = question.points;
  if (points != null) normalized.points = Number(points);
  const image = question.image_url ?? question.imageUrl;
  if (image) normalized.imageUrl = resolveMaterialMediaUrl(String(image));
  const caption = question.image_caption ?? question.imageCaption;
  if (caption != null) normalized.imageCaption = String(caption);

  return normalized;
}


// =========================================================
// 7. ATTEMPT & SUBMISSION NORMALIZER
// =========================================================

/**
 * Menyesuaikan data riwayat pengerjaan kuis.
 *
 * Sumber: quiz_attempts
 */
function normalizeAttempt(attempt) {
  if (
    !attempt ||
    typeof attempt !== 'object'
  ) {
    throw new Error(
      'Data riwayat pengerjaan kuis tidak valid.'
    );
  }

  const id = validateId(attempt.id, 'ID riwayat kuis');

  let answers = attempt.answers ?? [];

  if (typeof answers === 'string') {
    try {
      answers = JSON.parse(answers);
    } catch {
      answers = [];
    }
  }

  const rawQuizId = attempt.quiz_id ?? attempt.quizId;
  const quizId = rawQuizId == null
    ? null
    : Number(rawQuizId);

  return {
    id,

    userId: attempt.user_id == null
      ? null
      : Number(attempt.user_id),

    quizId: Number.isInteger(quizId) && quizId > 0
      ? quizId
      : null,

    attemptNumber: Number(
      attempt.attempt_number ??
      attempt.attemptNumber ??
      0
    ),

    score: Number(attempt.score ?? 0),

    passed: Boolean(
      Number(attempt.passed) ||
      attempt.passed === true
    ),

    answers: Array.isArray(answers)
      ? answers
      : [],

    attemptedAt:
      attempt.attempted_at ??
      attempt.attemptedAt ??
      null
  };
}

/**
 * Menormalisasi respons hasil submit kuis dari backend
 * (skor, status lulus, jumlah benar, dan XP).
 */
function normalizeSubmitResult(response) {
  const payload = unwrapResponse(response);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error(
      'Format hasil penilaian kuis dari server tidak valid.'
    );
  }

  const rawAttempt =
    payload.attempt &&
    typeof payload.attempt === 'object' &&
    !Array.isArray(payload.attempt)
      ? payload.attempt
      : null;

  const normalizedAttempt = rawAttempt && rawAttempt.id != null
    ? normalizeAttempt(rawAttempt)
    : null;

  const summary =
    payload.summary &&
    typeof payload.summary === 'object' &&
    !Array.isArray(payload.summary)
      ? payload.summary
      : {};

  const xpInfo =
    payload.xp &&
    typeof payload.xp === 'object' &&
    !Array.isArray(payload.xp)
      ? payload.xp
      : {};

  const score = Number(
    normalizedAttempt?.score ??
    payload.score ??
    summary.score ??
    0
  );

  const passed = Boolean(
    normalizedAttempt?.passed ??
    (
      Number(payload.passed) ||
      payload.passed === true ||
      Number(summary.passed) ||
      summary.passed === true
    )
  );

  const correctCount = Number(
    payload.correct_count ??
    payload.correctCount ??
    summary.correct_count ??
    summary.correctCount ??
    0
  );

  const totalQuestions = Number(
    payload.total_questions ??
    payload.totalQuestions ??
    summary.total_questions ??
    summary.totalQuestions ??
    0
  );

  const passingScore = Number(
    payload.passing_score ??
    payload.passingScore ??
    summary.passing_score ??
    summary.passingScore ??
    70
  );

  const xpEarned = Number(
    xpInfo.xp_earned ??
    xpInfo.xpEarned ??
    xpInfo.earned ??
    payload.xp_earned ??
    payload.xpEarned ??
    (typeof payload.xp === 'number' ? payload.xp : 0)
  );

  const xpAwarded = Boolean(
    xpInfo.awarded ??
    payload.xp_awarded ??
    payload.xpAwarded ??
    xpEarned > 0
  );

  const totalXpRaw =
    xpInfo.total_xp ??
    xpInfo.totalXp ??
    payload.total_xp ??
    payload.totalXp;

  const totalXp = totalXpRaw == null
    ? null
    : Number(totalXpRaw);

  const feedback = Array.isArray(payload.results)
    ? payload.results
    : Array.isArray(payload.feedback)
      ? payload.feedback
      : Array.isArray(payload.review)
        ? payload.review
        : [];

  return {
    ...payload,
    attempt: normalizedAttempt ?? rawAttempt,
    attemptId: normalizedAttempt?.id ?? (payload.attempt_id != null ? Number(payload.attempt_id) : null),
    quizId: normalizedAttempt?.quizId ?? (payload.quiz_id != null ? Number(payload.quiz_id) : null),
    attemptNumber: normalizedAttempt?.attemptNumber ?? Number(payload.attempt_number ?? payload.attemptNumber ?? 1),
    score,
    passed,
    correctCount,
    totalQuestions,
    passingScore,
    xpEarned,
    xpAwarded,
    totalXp,
    feedback
  };
}


// =========================================================
// 8. SORTING
// =========================================================

function sortQuestions(questions) {
  return [...questions].sort((a, b) => {
    return (
      a.questionOrder - b.questionOrder ||
      a.id - b.id
    );
  });
}

function sortAttempts(attempts) {
  return [...attempts].sort((a, b) => {
    return (
      b.attemptNumber - a.attemptNumber ||
      b.id - a.id
    );
  });
}


// =========================================================
// 9. GET ALL QUIZZES
// =========================================================

/**
 * Mengambil daftar semua kuis dari API backend.
 *
 * Sumber: chapter_quizzes
 * Endpoint: GET /api/quizzes
 * Parameter opsional: getAllQuizzes({ chapterId: 1 })
 */
export async function getAllQuizzes({
  chapterId
} = {}) {
  const query = {};

  if (chapterId !== undefined && chapterId !== null && chapterId !== '') {
    query.chapterId = validateId(
      chapterId,
      'ID bab'
    );
  }

  try {
    const response = await api.get(
      KUIS_ENDPOINTS.all,
      {
        query
      }
    );

    const quizzes = extractList(
      response,
      ['quizzes', 'items']
    );

    return quizzes.map(normalizeQuiz);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat daftar kuis.'
    );
  }
}


// =========================================================
// 10. GET QUIZ BY CHAPTER ID
// =========================================================

/**
 * Mengambil kuis akhir berdasarkan ID bab.
 *
 * Relasi: chapter_quizzes.chapter_id -> chapters.id
 * Endpoint: GET /api/chapters/:id/quiz
 * Mengembalikan null jika bab belum memiliki kuis.
 */
export async function getQuizByChapterId(chapterId) {
  const id = validateId(
    chapterId,
    'ID bab'
  );

  try {
    const response = await api.get(
      KUIS_ENDPOINTS.byChapter(id)
    );

    const quizData = extractObject(
      response,
      ['quiz']
    );

    if (
      quizData.quiz === null ||
      quizData.id == null
    ) {
      return null;
    }

    return normalizeQuiz(quizData);
  } catch (error) {
    if (error?.status === 404) {
      return null;
    }

    throw normalizeServiceError(
      error,
      'Gagal memuat kuis untuk bab tersebut.'
    );
  }
}


// =========================================================
// 11. GET QUIZ BY ID
// =========================================================

/**
 * Mengambil detail kuis berdasarkan ID.
 *
 * Endpoint: GET /api/quizzes/:id
 */
export async function getQuizById(quizId) {
  const id = validateId(
    quizId,
    'ID kuis'
  );

  try {
    const response = await api.get(
      KUIS_ENDPOINTS.byId(id)
    );

    const payload = unwrapResponse(response);
    const quizData = extractObject(
      response,
      ['quiz']
    );

    const normalized = normalizeQuiz(quizData);

    if (
      !normalized.questions &&
      payload &&
      typeof payload === 'object' &&
      Array.isArray(payload.questions)
    ) {
      normalized.questions = sortQuestions(
        payload.questions.map(normalizeQuestion)
      );
    }

    return normalized;
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat detail kuis.'
    );
  }
}


// =========================================================
// 12. GET QUIZ QUESTIONS
// =========================================================

/**
 * Mengambil semua pertanyaan dari satu kuis.
 *
 * Sumber: quiz_questions
 * Endpoint: GET /api/quizzes/:id/questions
 * Kunci jawaban tidak dikirim oleh backend.
 */
export async function getQuizQuestions(quizId) {
  const id = validateId(
    quizId,
    'ID kuis'
  );

  try {
    const response = await api.get(
      KUIS_ENDPOINTS.questions(id)
    );

    const questions = extractList(
      response,
      ['questions', 'items']
    );

    const normalizedQuestions = questions.map(
      normalizeQuestion
    );

    return sortQuestions(normalizedQuestions);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat daftar pertanyaan kuis.'
    );
  }
}


// =========================================================
// 13. GET QUIZ WITH QUESTIONS
// =========================================================

/**
 * Mengambil informasi kuis sekaligus pertanyaannya.
 *
 * Memanggil:
 * 1. GET /api/quizzes/:id
 * 2. GET /api/quizzes/:id/questions (jika belum disertakan di detail kuis)
 */
export async function getQuizWithQuestions(quizId) {
  const id = validateId(
    quizId,
    'ID kuis'
  );

  const quiz = await getQuizById(id);

  if (Array.isArray(quiz.questions)) {
    return quiz;
  }

  const questions = await getQuizQuestions(id);

  return {
    ...quiz,
    questions
  };
}


// =========================================================
// 14. NORMALIZE ANSWERS
// =========================================================

/**
 * Bentuk jawaban yang dikirim ke backend:
 * [
 *   { questionId: 1, answer: "A" },
 *   { questionId: 2, answer: ["A", "C"] }
 * ]
 */
function normalizeAnswers(answers) {
  if (!Array.isArray(answers)) {
    throw new TypeError(
      'Jawaban kuis harus berupa array.'
    );
  }

  const deduplicatedByQuestion = new Map();

  answers.forEach((item, index) => {
    if (
      !item ||
      typeof item !== 'object'
    ) {
      throw new TypeError(
        `Jawaban nomor ${index + 1} tidak valid.`
      );
    }

    const questionId = validateId(
      item.questionId ?? item.question_id,
      `ID pertanyaan nomor ${index + 1}`
    );

    const answer = item.answer;

    if (
      answer === undefined ||
      answer === null ||
      (
        typeof answer === 'string' &&
        answer.trim() === ''
      )
    ) {
      throw new Error(
        `Jawaban nomor ${index + 1} belum diisi.`
      );
    }

    let normalizedAnswer;

    if (Array.isArray(answer)) {
      if (
        answer.length === 0 ||
        answer.some((value) => (
          value === null ||
          value === undefined ||
          String(value).trim() === ''
        ))
      ) {
        throw new Error(
          `Jawaban nomor ${index + 1} tidak valid.`
        );
      }

      normalizedAnswer = answer.map(
        (value) => String(value).trim()
      );
    } else if (
      typeof answer === 'string' ||
      typeof answer === 'number'
    ) {
      normalizedAnswer = String(answer).trim();
    } else {
      throw new TypeError(
        `Format jawaban nomor ${index + 1} tidak didukung.`
      );
    }

    deduplicatedByQuestion.set(questionId, {
      questionId,
      answer: normalizedAnswer
    });
  });

  return Array.from(deduplicatedByQuestion.values());
}


// =========================================================
// 15. SUBMIT QUIZ ATTEMPT
// =========================================================

export async function startQuizAttempt(quizId) {
  const id = validateId(quizId, 'ID kuis');
  try {
    const response = await api.post(KUIS_ENDPOINTS.start(id), {});
    const session = response?.sessionId ? response : response?.data?.sessionId ? response.data : null;
    if (!session?.sessionId) throw new Error('Server tidak mengembalikan sesi quiz.');
    activeQuizSessions.set(id, session);
    return session;
  } catch (error) {
    throw normalizeServiceError(error, 'Gagal memulai sesi quiz.');
  }
}

/**
 * Mengirim jawaban kuis ke backend untuk dinilai.
 *
 * Endpoint: POST /api/quizzes/:id/attempts
 *
 * Frontend hanya mengirim { answers } dan TIDAK mengirim:
 * - user_id
 * - score
 * - passed
 * - xp_reward
 * - correct_answer
 */
export async function submitQuizAttempt(
  quizId,
  answers
) {
  const id = validateId(
    quizId,
    'ID kuis'
  );

  const normalizedAnswers = normalizeAnswers(
    answers
  );

  if (normalizedAnswers.length === 0) {
    throw new Error(
      'Minimal harus ada satu jawaban kuis.'
    );
  }

  try {
    const session = activeQuizSessions.get(id);
    const response = await api.post(
      KUIS_ENDPOINTS.attempts(id),
      {
        answers: normalizedAnswers,
        ...(session ? { sessionId: session.sessionId } : {})
      }
    );
    activeQuizSessions.delete(id);
    return normalizeSubmitResult(response);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal mengirim jawaban kuis.'
    );
  }
}


// =========================================================
// 16. GET QUIZ ATTEMPTS
// =========================================================

/**
 * Mengambil riwayat pengerjaan kuis milik pengguna yang sedang login.
 *
 * Endpoint: GET /api/quizzes/:id/attempts
 */
export async function getQuizAttempts(quizId) {
  const id = validateId(
    quizId,
    'ID kuis'
  );

  try {
    const response = await api.get(
      KUIS_ENDPOINTS.attempts(id)
    );

    const attempts = extractList(
      response,
      ['attempts', 'items']
    );

    return sortAttempts(
      attempts.map(normalizeAttempt)
    );
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat riwayat pengerjaan kuis.'
    );
  }
}


// =========================================================
// 17. GET LATEST QUIZ ATTEMPT
// =========================================================

/**
 * Mengambil percobaan terakhir pengguna.
 */
export async function getLatestQuizAttempt(quizId) {
  const attempts = await getQuizAttempts(quizId);

  return attempts.length > 0
    ? attempts[0]
    : null;
}


// =========================================================
// 18. KUIS SERVICE OBJECT
// =========================================================

export const kuisService = {
  getAllQuizzes,
  getQuizByChapterId,
  getQuizById,
  getQuizQuestions,
  getQuizWithQuestions,
  submitQuizAttempt,
  startQuizAttempt,
  getQuizAttempts,
  getLatestQuizAttempt
};

export default kuisService;
