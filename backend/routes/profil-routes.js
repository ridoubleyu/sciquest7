import express from 'express';

import {
  getMyProfile,
  updateMyProfile
} from '../controllers/profil-controller.js';

import {
  authenticateToken
} from '../middleware/auth-middleware.js';

// =========================================================
// SCIQUEST 7 — PROFIL ROUTES
// File: backend/routes/profil-routes.js
// =========================================================

const router = express.Router();

// =========================================================
// GET MY PROFILE
// =========================================================

/**
 * GET /api/profile
 *
 * Mengambil data profil pengguna yang sedang login.
 *
 * Data:
 * - Identitas pengguna
 * - Total XP
 * - Progres pembelajaran
 * - Statistik kuis
 * - Statistik tantangan
 * - Riwayat perolehan XP
 *
 * Autentikasi:
 * - Wajib menggunakan JWT.
 *
 * Header:
 * - Authorization: Bearer <access_token>
 */

router.get(
  '/',
  authenticateToken,
  getMyProfile
);

// =========================================================
// UPDATE MY PROFILE
// =========================================================

/**
 * PATCH /api/profile
 *
 * Memperbarui data profil pengguna yang sedang login (name, email).
 *
 * Autentikasi:
 * - Wajib menggunakan JWT.
 *
 * Header:
 * - Authorization: Bearer <access_token>
 */

router.patch(
  '/',
  authenticateToken,
  updateMyProfile
);

// =========================================================
// EXPORT ROUTER
// =========================================================

export default router;