
import express from 'express';

// Controllers
import {
  getChallengeBySubchapterId,
  getChallengeById,
  getChallengeQuestions,
  startChallenge,
  checkChallengeAnswer,
  abandonChallengeSession,
  submitChallengeAttempt,
  getChallengeAttempts
} from '../controllers/tantangan-controller.js';
import { getExpeditionSave, putExpeditionSave, completeExpedition } from '../controllers/expedition-controller.js';

// Middleware
import {
  authenticateToken,
  authorizeRoles
} from '../middleware/auth-middleware.js';

// =========================================================
// SCIQUEST 7 — TANTANGAN ROUTES
// File: backend/routes/tantangan-routes.js
// =========================================================

const router = express.Router();

router.get('/expedition/save', authenticateToken, authorizeRoles('student'), getExpeditionSave);
router.put('/expedition/save', authenticateToken, authorizeRoles('student'), putExpeditionSave);
router.post('/expedition/complete', authenticateToken, authorizeRoles('student'), completeExpedition);

// =========================================================
// 1. GET CHALLENGE BY SUBCHAPTER
// =========================================================

/**
 * GET /api/subchapters/:id/challenge
 *
 * Mengambil tantangan berdasarkan ID subbab.
 *
 * Autentikasi:
 * Tidak wajib.
 */
router.get(
  '/subchapters/:id/challenge',
  getChallengeBySubchapterId
);


// =========================================================
// 2. GET CHALLENGE QUESTIONS
// =========================================================

/**
 * GET /api/challenges/:id/questions
 *
 * Mengambil soal dan pilihan jawaban.
 *
 * correct_answer tidak dikirimkan ke frontend.
 *
 * Autentikasi:
 * Tidak wajib untuk membaca soal.
 */
router.get(
  '/challenges/:id/questions',
  getChallengeQuestions
);


// =========================================================
// 3. SUBMIT CHALLENGE ATTEMPT
// =========================================================

/**
 * POST /api/challenges/:id/attempts
 *
 * Mengirim jawaban tantangan.
 *
 * Autentikasi:
 * Wajib login.
 *
 * Header:
 * Authorization: Bearer <access_token>
 */
router.post(
  '/challenges/:id/attempts',
  authenticateToken,
  authorizeRoles('student'),
  submitChallengeAttempt
);

router.post(
  '/challenges/:id/start',
  authenticateToken,
  authorizeRoles('student'),
  startChallenge
);

router.post('/challenges/:id/sessions/:sessionId/check-answer', authenticateToken, authorizeRoles('student'), checkChallengeAnswer);

router.post('/challenges/:id/sessions/:sessionId/abandon',authenticateToken,authorizeRoles('student'),abandonChallengeSession);
router.get('/challenges/:id/sessions/:sessionId/questions',authenticateToken,authorizeRoles('student'),getChallengeQuestions);


// =========================================================
// 4. GET CHALLENGE ATTEMPTS
// =========================================================

/**
 * GET /api/challenges/:id/attempts
 *
 * Mengambil riwayat pengerjaan milik
 * pengguna yang sedang login.
 *
 * Autentikasi:
 * Wajib login.
 */
router.get(
  '/challenges/:id/attempts',
  authenticateToken,
  authorizeRoles('student'),
  getChallengeAttempts
);


// =========================================================
// 5. GET CHALLENGE BY ID
// =========================================================

/**
 * GET /api/challenges/:id
 *
 * Mengambil informasi detail tantangan.
 *
 * Autentikasi:
 * Tidak wajib.
 */
router.get(
  '/challenges/:id',
  getChallengeById
);


// =========================================================
// 6. EXPORT ROUTER
// =========================================================

export default router;
