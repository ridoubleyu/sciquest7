import express from 'express';

// Controllers
import {
  getMyProgress,
  updateSubchapterProgress,
  getXPTransactions,
  getLearningActivityHistory,
  resetMyProgress
} from '../controllers/progres-controller.js';
import { getAdventureProgress } from '../controllers/adventure-controller.js';

// Middleware
import {
  authenticateToken,
  authorizeRoles
} from '../middleware/auth-middleware.js';

// =========================================================
// SCIQUEST 7 — PROGRES ROUTES
// File: backend/routes/progres-routes.js
// =========================================================

const router = express.Router();

router.get('/adventure', authenticateToken, authorizeRoles('student'), getAdventureProgress);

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
// 1. GET MY LEARNING PROGRESS
// =========================================================

/**
 * GET /api/progress
 *
 * Mengambil seluruh progres pembelajaran milik pengguna yang sedang login.
 *
 * Data:
 * - Daftar bab & subbab
 * - Status dan waktu penyelesaian
 * - Persentase progres per bab dan keseluruhan
 *
 * Autentikasi: Wajib menggunakan JWT (Authorization: Bearer <access_token>)
 */
router.get(
  '/',
  authenticateToken,
  getMyProgress
);

router.delete(
  '/',
  authenticateToken,
  resetMyProgress
);

router.all(
  '/',
  methodNotAllowed(['GET', 'DELETE'])
);

// =========================================================
// 2. UPDATE SUBCHAPTER PROGRESS
// =========================================================

/**
 * PATCH /api/progress/subchapters/:id
 *
 * Memperbarui status penyelesaian subbab.
 * Contoh request body: { "isCompleted": true }
 *
 * Autentikasi: Wajib menggunakan JWT (Authorization: Bearer <access_token>)
 */
router.patch(
  '/subchapters/:id',
  authenticateToken,
  validatePositiveIntParam('id', 'ID subbab'),
  updateSubchapterProgress
);

router.all(
  '/subchapters/:id',
  methodNotAllowed(['PATCH'])
);

// =========================================================
// 3. GET XP TRANSACTIONS HISTORY
// =========================================================

/**
 * GET /api/progress/xp-transactions
 *
 * Mengambil riwayat transaksi perolehan XP, ringkasan XP, dan metadata pagination
 * milik pengguna yang sedang login (identitas diambil dari req.user.id).
 *
 * Query opsional:
 * - ?limit=20 (1..100, default 50)
 * - ?page=1 atau ?offset=0
 * - ?sourceType=quiz|challenge
 *
 * Autentikasi: Wajib menggunakan JWT (Authorization: Bearer <access_token>)
 */
router.get(
  '/xp-transactions',
  authenticateToken,
  getXPTransactions
);

router.all(
  '/xp-transactions',
  methodNotAllowed(['GET'])
);

// =========================================================
// 4. GET UNIFIED LEARNING ACTIVITY HISTORY
// =========================================================

router.get(
  '/activity-history',
  authenticateToken,
  getLearningActivityHistory
);

router.all(
  '/activity-history',
  methodNotAllowed(['GET'])
);

// =========================================================
// 4. EXPORT ROUTER
// =========================================================

export default router;
