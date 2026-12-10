
import express from 'express';

import {
  register,
  login,
  getCurrentUser
} from '../controllers/auth-controller.js';

import {
  authenticateToken
} from '../middleware/auth-middleware.js';

// =========================================================
// SCIQUEST 7 — AUTH ROUTES
// File: backend/routes/auth-routes.js
// =========================================================

const router = express.Router();

// =========================================================
// 1. REGISTER
// =========================================================

/**
 * POST /api/auth/register
 *
 * Registrasi pengguna baru.
 *
 * Request body:
 * {
 *   "name": "Nama Pengguna",
 *   "email": "pengguna@example.com",
 *   "password": "password123"
 * }
 */
router.post(
  '/register',
  register
);


// =========================================================
// 2. LOGIN
// =========================================================

/**
 * POST /api/auth/login
 *
 * Login menggunakan email dan password.
 *
 * Request body:
 * {
 *   "email": "pengguna@example.com",
 *   "password": "password123"
 * }
 */
router.post(
  '/login',
  login
);


// =========================================================
// 3. GET CURRENT USER
// =========================================================

/**
 * GET /api/auth/me
 *
 * Membutuhkan access token.
 *
 * Header:
 * Authorization: Bearer <access_token>
 */
router.get(
  '/me',
  authenticateToken,
  getCurrentUser
);


// =========================================================
// 4. EXPORT ROUTER
// =========================================================

export default router;
