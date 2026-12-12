import express from 'express';

// Controllers
import {
  getAllQuizzes,
  getQuizByChapterId,
  getQuizById,
  getQuizQuestions,
  submitQuizAttempt,
  startQuizAttempt,
  getQuizAttempts
} from '../controllers/kuis-controller.js';

// Middleware
import {
  authenticateToken,
  authorizeRoles
} from '../middleware/auth-middleware.js';

// =========================================================
// SCIQUEST 7 — KUIS ROUTES
// File: backend/routes/kuis-routes.js
// =========================================================

const router = express.Router();

// =========================================================
// ROUTE HELPERS & GUARDS
// =========================================================

/**
 * Menolak HTTP method yang tidak didukung pada suatu endpoint
 * dengan status 405 dan header Allow yang sesuai.
 */
function methodNotAllowed(allowedMethods) {
  const allowHeader = allowedMethods.join(', ');

  return function handleMethodNotAllowed(req, res, next) {
    if (req.method === 'OPTIONS') {
      return next();
    }

    res.set('Allow', allowHeader);

    return res.status(405).json({
      status: 'error',
      message: `Metode ${req.method} tidak diizinkan untuk endpoint ini. Gunakan: ${allowHeader}.`
    });
  };
}

/**
 * Memastikan parameter route (mis. :id) berupa bilangan bulat positif
 * sebelum diteruskan ke controller/database.
 * Catatan: Pada endpoint terproteksi, pasang SETELAH authenticateToken
 * agar request tanpa token tetap mendapat status 401 terlebih dahulu.
 */
function validatePositiveIntParam(paramName = 'id', label = 'ID') {
  return function handleValidatePositiveIntParam(req, res, next) {
    const rawValue = String(req.params?.[paramName] ?? '').trim();

    if (!/^[1-9]\d*$/.test(rawValue)) {
      return res.status(400).json({
        status: 'error',
        message: `${label} tidak valid. Harus berupa bilangan bulat positif.`
      });
    }

    return next();
  };
}

// =========================================================
// 1. GET ALL QUIZZES
// =========================================================

/**
 * GET /api/quizzes
 *
 * Mengambil daftar seluruh kuis.
 * Query opsional: ?chapterId=1
 * Autentikasi: Tidak wajib.
 */
router.get(
  '/quizzes',
  getAllQuizzes
);

router.all(
  '/quizzes',
  methodNotAllowed(['GET'])
);

// =========================================================
// 2. GET QUIZ BY CHAPTER
// =========================================================

/**
 * GET /api/chapters/:id/quiz
 *
 * Mengambil kuis berdasarkan ID bab.
 * Autentikasi: Tidak wajib.
 */
router.get(
  '/chapters/:id/quiz',
  validatePositiveIntParam('id', 'ID bab'),
  getQuizByChapterId
);

router.all(
  '/chapters/:id/quiz',
  methodNotAllowed(['GET'])
);

// =========================================================
// 3. GET QUIZ QUESTIONS
// =========================================================

/**
 * GET /api/quizzes/:id/questions
 *
 * Mengambil daftar soal dan pilihan jawaban.
 * correct_answer tidak dikirim ke frontend.
 * Autentikasi: Tidak wajib.
 */
router.get(
  '/quizzes/:id/questions',
  validatePositiveIntParam('id', 'ID kuis'),
  getQuizQuestions
);

router.all(
  '/quizzes/:id/questions',
  methodNotAllowed(['GET'])
);

// =========================================================
// 4. SUBMIT QUIZ ATTEMPT
// =========================================================

/**
 * POST /api/quizzes/:id/attempts
 *
 * Mengirim jawaban kuis untuk dinilai backend.
 * Skor dan XP dihitung sepenuhnya di server.
 * Autentikasi: Wajib login.
 */
router.post(
  '/quizzes/:id/attempts',
  authenticateToken,
  authorizeRoles('student'),
  validatePositiveIntParam('id', 'ID kuis'),
  submitQuizAttempt
);

router.post(
  '/quizzes/:id/start',
  authenticateToken,
  authorizeRoles('student'),
  validatePositiveIntParam('id', 'ID kuis'),
  startQuizAttempt
);

// =========================================================
// 5. GET QUIZ ATTEMPTS
// =========================================================

/**
 * GET /api/quizzes/:id/attempts
 *
 * Mengambil riwayat pengerjaan kuis milik pengguna yang sedang login.
 * Autentikasi: Wajib login.
 */
router.get(
  '/quizzes/:id/attempts',
  authenticateToken,
  authorizeRoles('student'),
  validatePositiveIntParam('id', 'ID kuis'),
  getQuizAttempts
);

router.all(
  '/quizzes/:id/attempts',
  methodNotAllowed(['GET', 'POST'])
);

// =========================================================
// 6. GET QUIZ BY ID
// =========================================================

/**
 * GET /api/quizzes/:id
 *
 * Mengambil informasi detail kuis.
 * Autentikasi: Tidak wajib.
 */
router.get(
  '/quizzes/:id',
  validatePositiveIntParam('id', 'ID kuis'),
  getQuizById
);

router.all(
  '/quizzes/:id',
  methodNotAllowed(['GET'])
);

// =========================================================
// EXPORT ROUTER
// =========================================================

export default router;
