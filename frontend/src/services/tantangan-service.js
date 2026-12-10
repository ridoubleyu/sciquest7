import { api } from './api.js';

// =========================================================
// SCIQUEST 7 — TANTANGAN SERVICE
// File: frontend/src/services/tantangan-service.js
// =========================================================
//
// Tabel database:
// 1. challenges
// 2. challenge_questions
// 3. challenge_attempts
//
// Endpoint backend:
// GET  /api/subchapters/:id/challenge
// GET  /api/challenges/:id
// GET  /api/challenges/:id/questions
// POST /api/challenges/:id/attempts
// GET  /api/challenges/:id/attempts
//
// =========================================================


// =========================================================
// 1. ENDPOINT CONFIGURATION
// =========================================================

const TANTANGAN_ENDPOINTS = {
  bySubchapter: (subchapterId) =>
    `/subchapters/${subchapterId}/challenge`,

  byId: (challengeId) =>
    `/challenges/${challengeId}`,

  questions: (challengeId) =>
    `/challenges/${challengeId}/questions`,

  submitAttempt: (challengeId) =>
    `/challenges/${challengeId}/attempts`,

  attempts: (challengeId) =>
    `/challenges/${challengeId}/attempts`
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
    message = 'Data tantangan tidak ditemukan.';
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

function extractObject(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error(
      'Format respons tantangan dari server tidak valid.'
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

function extractList(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(
      'Format daftar tantangan dari server tidak valid.'
    );
  }

  for (const key of possibleKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  throw new Error(
    'Server tidak mengirimkan daftar data dalam format yang sesuai.'
  );
}


// =========================================================
// 4. JSON OPTIONS PARSER
// =========================================================

/**
 * Kolom options pada challenge_questions menggunakan JSON.
 * Server dapat mengirimkan JSON yang sudah di-parse
 * atau string JSON.
 */
function parseOptions(options) {
  let parsed = options;

  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      throw new Error(
        'Format pilihan jawaban tantangan tidak valid.'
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
    'Pilihan jawaban tantangan tidak tersedia.'
  );
}


// =========================================================
// 5. CHALLENGE NORMALIZER
// =========================================================

/**
 * Menyesuaikan nama kolom database menjadi camelCase
 * agar lebih mudah digunakan pada frontend.
 */
function normalizeChallenge(challenge) {
  if (
    !challenge ||
    typeof challenge !== 'object'
  ) {
    throw new Error(
      'Data tantangan tidak valid.'
    );
  }

  const id = validateId(challenge.id, 'ID tantangan');

  const rawSubchapterId = challenge.subchapter_id ?? challenge.subchapterId;
  const subchapterId = rawSubchapterId == null
    ? null
    : Number(rawSubchapterId);

  const normalized = {
    id,

    subchapterId: Number.isInteger(subchapterId) && subchapterId > 0
      ? subchapterId
      : null,

    title: String(
      challenge.title ?? ''
    ),

    passingScore: Number(
      challenge.passing_score ??
      challenge.passingScore ??
      70
    ),

    xpReward: Number(
      challenge.xp_reward ??
      challenge.xpReward ??
      10
    )
  };

  if (challenge.description !== undefined && challenge.description !== null) {
    normalized.description = String(challenge.description);
  }

  const subchapterTitle = challenge.subchapter_title ?? challenge.subchapterTitle;
  if (subchapterTitle !== undefined && subchapterTitle !== null) {
    normalized.subchapterTitle = String(subchapterTitle);
  }

  const questionCount = challenge.question_count ?? challenge.questionCount;
  if (questionCount !== undefined && questionCount !== null) {
    normalized.questionCount = Number(questionCount);
  }

  return normalized;
}


// =========================================================
// 6. QUESTION NORMALIZER
// =========================================================

/**
 * Menghasilkan data pertanyaan yang aman untuk frontend.
 *
 * PERHATIAN:
 * correct_answer tidak dimasukkan ke objek hasil.
 * Kunci jawaban hanya boleh diproses oleh backend.
 */
function normalizeQuestion(question) {
  if (
    !question ||
    typeof question !== 'object'
  ) {
    throw new Error(
      'Data pertanyaan tantangan tidak valid.'
    );
  }

  const id = validateId(question.id, 'ID pertanyaan');

  const rawChallengeId = question.challenge_id ?? question.challengeId;
  const challengeId = rawChallengeId == null
    ? null
    : Number(rawChallengeId);

  const normalized = {
    id,

    challengeId: Number.isInteger(challengeId) && challengeId > 0
      ? challengeId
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

  return normalized;
}


// =========================================================
// 7. ATTEMPT & SUBMISSION NORMALIZERS
// =========================================================

function normalizeAttempt(attempt) {
  if (!attempt || typeof attempt !== 'object') {
    throw new Error(
      'Data riwayat pengerjaan tantangan tidak valid.'
    );
  }

  const id = validateId(attempt.id, 'ID riwayat tantangan');

  let answers = attempt.answers ?? [];

  if (typeof answers === 'string') {
    try {
      answers = JSON.parse(answers);
    } catch {
      answers = [];
    }
  }

  const rawChallengeId = attempt.challenge_id ?? attempt.challengeId;
  const challengeId = rawChallengeId == null
    ? null
    : Number(rawChallengeId);

  return {
    id,

    userId: attempt.user_id == null
      ? null
      : Number(attempt.user_id),

    challengeId: Number.isInteger(challengeId) && challengeId > 0
      ? challengeId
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

function normalizeSubmitResult(response) {
  const payload = unwrapResponse(response);

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error(
      'Format hasil penilaian tantangan dari server tidak valid.'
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

  return {
    ...payload,
    attempt: normalizedAttempt ?? rawAttempt,
    attemptId: normalizedAttempt?.id ?? (payload.attempt_id != null ? Number(payload.attempt_id) : null),
    challengeId: normalizedAttempt?.challengeId ?? (payload.challenge_id != null ? Number(payload.challenge_id) : null),
    attemptNumber: normalizedAttempt?.attemptNumber ?? Number(payload.attempt_number ?? payload.attemptNumber ?? 1),
    score,
    passed,
    correctCount,
    totalQuestions,
    passingScore,
    xpEarned,
    xpAwarded,
    totalXp
  };
}


// =========================================================
// 8. GET CHALLENGE BY SUBCHAPTER
// =========================================================

/**
 * Mengambil tantangan berdasarkan ID subbab.
 *
 * Relasi: challenges.subchapter_id -> subchapters.id
 * Endpoint: GET /api/subchapters/:id/challenge
 * Mengembalikan null jika subbab belum memiliki tantangan.
 */
export async function getChallengeBySubchapterId(
  subchapterId
) {
  const id = validateId(
    subchapterId,
    'ID subbab'
  );

  try {
    const response = await api.get(
      TANTANGAN_ENDPOINTS.bySubchapter(id)
    );

    const challengeData = extractObject(
      response,
      ['challenge']
    );

    if (
      challengeData.challenge === null ||
      challengeData.id == null
    ) {
      return null;
    }

    return normalizeChallenge(challengeData);

  } catch (error) {
    if (error?.status === 404) {
      return null;
    }

    throw normalizeServiceError(
      error,
      'Gagal memuat tantangan untuk subbab tersebut.'
    );
  }
}


// =========================================================
// 9. GET CHALLENGE BY ID
// =========================================================

/**
 * Mengambil informasi detail tantangan.
 *
 * Endpoint: GET /api/challenges/:id
 */
export async function getChallengeById(challengeId) {
  const id = validateId(
    challengeId,
    'ID tantangan'
  );

  try {
    const response = await api.get(
      TANTANGAN_ENDPOINTS.byId(id)
    );

    const challengeData = extractObject(
      response,
      ['challenge']
    );

    return normalizeChallenge(challengeData);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat detail tantangan.'
    );
  }
}


// =========================================================
// 10. GET CHALLENGE QUESTIONS
// =========================================================

/**
 * Mengambil pertanyaan untuk satu tantangan.
 *
 * Sumber: Tabel challenge_questions.
 * Endpoint: GET /api/challenges/:id/questions
 * Kunci jawaban tidak boleh dikirim oleh endpoint ini.
 */
export async function getChallengeQuestions(challengeId) {
  const id = validateId(
    challengeId,
    'ID tantangan'
  );

  try {
    const response = await api.get(
      TANTANGAN_ENDPOINTS.questions(id)
    );

    const questions = extractList(
      response,
      ['questions', 'items']
    );

    return questions
      .map(normalizeQuestion)
      .sort((a, b) => {
        return (
          a.questionOrder - b.questionOrder ||
          a.id - b.id
        );
      });
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat daftar pertanyaan tantangan.'
    );
  }
}


// =========================================================
// 11. NORMALIZE ANSWERS (SINGLE-SELECT & MULTI-SELECT)
// =========================================================

/**
 * Menormalisasi nilai jawaban tunggal maupun pilihan ganda kompleks:
 * - Single-select: string | number -> string ter-trim (mis. "A")
 * - Multi-select: Array<string | number> -> Array<string> unik & kanonik (mis. ["A", "C"])
 *   (kecuali jika preserveOrder = true untuk tipe soal berurutan).
 */
function normalizeSingleAnswerValue(
  rawAnswer,
  questionNumber,
  { preserveOrder = false } = {}
) {
  if (rawAnswer === undefined || rawAnswer === null) {
    throw new Error(
      `Jawaban nomor ${questionNumber} belum diisi.`
    );
  }

  if (Array.isArray(rawAnswer)) {
    if (rawAnswer.length === 0) {
      throw new Error(
        `Jawaban nomor ${questionNumber} belum diisi.`
      );
    }

    const cleanedItems = rawAnswer.map((entry) => {
      if (
        entry === null ||
        entry === undefined ||
        (typeof entry !== 'string' && typeof entry !== 'number')
      ) {
        throw new TypeError(
          `Format pilihan pada jawaban nomor ${questionNumber} tidak valid.`
        );
      }

      const trimmed = String(entry).trim();

      if (trimmed === '') {
        throw new Error(
          `Pilihan pada jawaban nomor ${questionNumber} tidak boleh kosong.`
        );
      }

      return trimmed;
    });

    // Hilangkan duplikasi pilihan sambil mempertahankan seluruh pilihan sah
    const uniqueItems = Array.from(new Set(cleanedItems));

    if (!preserveOrder) {
      uniqueItems.sort((a, b) => a.localeCompare(b));
    }

    return uniqueItems;
  }

  if (typeof rawAnswer === 'string' || typeof rawAnswer === 'number') {
    const trimmed = String(rawAnswer).trim();

    if (trimmed === '') {
      throw new Error(
        `Jawaban nomor ${questionNumber} belum diisi.`
      );
    }

    return trimmed;
  }

  throw new TypeError(
    `Format jawaban nomor ${questionNumber} tidak didukung.`
  );
}

/**
 * Format jawaban yang dikirim ke backend:
 * [
 *   { questionId: 1, answer: "A" },
 *   { questionId: 2, answer: ["A", "C"] }
 * ]
 */
function normalizeAnswers(answers) {
  if (!Array.isArray(answers)) {
    throw new TypeError(
      'Jawaban harus berupa array.'
    );
  }

  const deduplicatedByQuestion = new Map();

  answers.forEach((item, index) => {
    const questionNumber = index + 1;

    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new TypeError(
        `Jawaban nomor ${questionNumber} tidak valid.`
      );
    }

    const questionId = validateId(
      item.questionId ?? item.question_id,
      `ID pertanyaan nomor ${questionNumber}`
    );

    const questionType = String(
      item.questionType ??
      item.question_type ??
      item.type ??
      ''
    ).trim().toLowerCase();

    const preserveOrder =
      item.preserveOrder === true ||
      questionType === 'ordering' ||
      questionType === 'sequence';

    const normalizedAnswer = normalizeSingleAnswerValue(
      item.answer,
      questionNumber,
      { preserveOrder }
    );

    deduplicatedByQuestion.set(questionId, {
      questionId,
      answer: normalizedAnswer
    });
  });

  return Array.from(deduplicatedByQuestion.values());
}


// =========================================================
// 12. SUBMIT CHALLENGE ATTEMPT
// =========================================================

/**
 * Mengirim jawaban tantangan ke backend.
 *
 * Endpoint: POST /api/challenges/:id/attempts
 *
 * Frontend hanya mengirim { answers } dan TIDAK mengirim:
 * - user_id
 * - score
 * - passed
 * - xp_reward
 * - correct_answer
 */
export async function submitChallengeAttempt(
  challengeId,
  answers
) {
  const id = validateId(
    challengeId,
    'ID tantangan'
  );

  const normalizedAnswers = normalizeAnswers(
    answers
  );

  if (normalizedAnswers.length === 0) {
    throw new Error(
      'Minimal harus ada satu jawaban.'
    );
  }

  try {
    const response = await api.post(
      TANTANGAN_ENDPOINTS.submitAttempt(id),
      {
        answers: normalizedAnswers
      }
    );

    return normalizeSubmitResult(response);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal mengirim jawaban tantangan.'
    );
  }
}


// =========================================================
// 13. GET CHALLENGE ATTEMPT HISTORY
// =========================================================

/**
 * Mengambil riwayat pengerjaan tantangan
 * milik pengguna yang sedang login.
 *
 * Endpoint: GET /api/challenges/:id/attempts
 */
export async function getChallengeAttempts(
  challengeId
) {
  const id = validateId(
    challengeId,
    'ID tantangan'
  );

  try {
    const response = await api.get(
      TANTANGAN_ENDPOINTS.attempts(id)
    );

    const attempts = extractList(
      response,
      ['attempts', 'items']
    );

    return attempts
      .map(normalizeAttempt)
      .sort((a, b) => (
        b.attemptNumber - a.attemptNumber ||
        b.id - a.id
      ));
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat riwayat pengerjaan tantangan.'
    );
  }
}


// =========================================================
// 14. GET LATEST CHALLENGE ATTEMPT
// =========================================================

/**
 * Mengambil percobaan tantangan terakhir pengguna.
 */
export async function getLatestChallengeAttempt(challengeId) {
  const attempts = await getChallengeAttempts(challengeId);

  return attempts.length > 0
    ? attempts[0]
    : null;
}


// =========================================================
// 15. TANTANGAN SERVICE OBJECT
// =========================================================

export const tantanganService = {
  getChallengeBySubchapterId,
  getChallengeById,
  getChallengeQuestions,
  submitChallengeAttempt,
  getChallengeAttempts,
  getLatestChallengeAttempt
};

export default tantanganService;