
import express from 'express';

import {
  getAllChapters,
  getChapterById,
  getSubchaptersByChapterId,
  getSubchapterById
} from '../controllers/materi-controller.js';

// =========================================================
// SCIQUEST 7 — MATERI ROUTES
// File: backend/routes/materi-routes.js
// =========================================================

const router = express.Router();

// =========================================================
// 1. GET ALL CHAPTERS
// =========================================================

/**
 * GET /api/chapters
 *
 * Mengambil seluruh bab materi.
 */
router.get(
  '/chapters',
  getAllChapters
);

// =========================================================
// 2. GET SUBCHAPTERS BY CHAPTER ID
// =========================================================

/**
 * GET /api/chapters/:id/subchapters
 *
 * Mengambil seluruh subbab berdasarkan ID bab.
 */
router.get(
  '/chapters/:id/subchapters',
  getSubchaptersByChapterId
);

// =========================================================
// 3. GET CHAPTER BY ID
// =========================================================

/**
 * GET /api/chapters/:id
 *
 * Mengambil detail satu bab.
 */
router.get(
  '/chapters/:id',
  getChapterById
);

// =========================================================
// 4. GET SUBCHAPTER BY ID
// =========================================================

/**
 * GET /api/subchapters/:id
 *
 * Mengambil detail dan isi satu subbab.
 */
router.get(
  '/subchapters/:id',
  getSubchapterById
);

// =========================================================
// 5. EXPORT ROUTER
// =========================================================

export default router;
