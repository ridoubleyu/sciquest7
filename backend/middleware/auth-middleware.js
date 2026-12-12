
import {
  verifyAccessToken,
  AUTH_ROLES
} from '../config/auth.js';

import db from '../config/db.js';
import { getUserSchemaCapabilities } from '../services/user-schema-capabilities.js';

// =========================================================
// SCIQUEST 7 — AUTHENTICATION MIDDLEWARE
// File: backend/middleware/auth-middleware.js
// =========================================================
//
// Fungsi:
// 1. Membaca Bearer Token.
// 2. Memverifikasi JWT.
// 3. Memastikan pengguna masih terdaftar.
// 4. Mengambil data pengguna terbaru dari MySQL.
// 5. Mengatur req.user.
// 6. Mengatur pembatasan akses berdasarkan role.
//
// Sumber pengguna:
// Tabel users
//
// =========================================================


// =========================================================
// 1. AUTHENTICATE TOKEN
// =========================================================

/**
 * Middleware autentikasi utama.
 *
 * Digunakan pada endpoint yang membutuhkan login.
 *
 * Header yang diperlukan:
 *
 * Authorization: Bearer <access_token>
 *
 * Jika valid:
 * req.user tersedia untuk controller berikutnya.
 */
export async function authenticateToken(
  req,
  res,
  next
) {
  // -------------------------------------------------------
  // Ambil Authorization Header
  // -------------------------------------------------------

  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      status: 'error',
      message: 'Autentikasi diperlukan. Silakan login.'
    });
  }

  // -------------------------------------------------------
  // Validasi format Bearer Token
  // -------------------------------------------------------

  const parts = authorization.trim().split(/\s+/);

  if (
    parts.length !== 2 ||
    parts[0].toLowerCase() !== 'bearer' ||
    !parts[1]
  ) {
    return res.status(401).json({
      status: 'error',
      message: 'Format Authorization Bearer Token tidak valid.'
    });
  }

  const token = parts[1];

  // -------------------------------------------------------
  // Verifikasi JWT
  // -------------------------------------------------------

  let decodedToken;

  try {
    decodedToken = verifyAccessToken(token);

  } catch (error) {
    return res.status(401).json({
      status: 'error',
      message: 'Token tidak valid atau sudah kedaluwarsa.'
    });
  }

  // -------------------------------------------------------
  // Ambil data pengguna terbaru dari MySQL
  // -------------------------------------------------------

  try {
    const capabilities = await getUserSchemaCapabilities();
    const [users] = await db.execute(
      `
        SELECT
          id,
          name,
          email,
          role,
          total_xp,
          created_at,
          ${capabilities.status ? 'is_active' : '1 AS is_active'}
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [decodedToken.userId]
    );

    if (users.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Akun pengguna tidak ditemukan.'
      });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(401).json({ status: 'error', message: 'Akun ini sedang dinonaktifkan.' });
    }

    // -----------------------------------------------------
    // Validasi role berdasarkan database
    // -----------------------------------------------------

    if (!AUTH_ROLES.includes(user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Role akun tidak memiliki akses yang valid.'
      });
    }

    // -----------------------------------------------------
    // Simpan identitas pengguna pada request
    // -----------------------------------------------------

    req.user = {
      id: Number(user.id),

      name: user.name,

      email: user.email,

      role: user.role,

      totalXP: Number(user.total_xp ?? 0),

      createdAt: user.created_at
    };

    // Lanjutkan ke route/controller.
    return next();

  } catch (error) {
    console.error(
      '[AUTH MIDDLEWARE ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 2. AUTHORIZE ROLE
// =========================================================

/**
 * Membatasi akses endpoint berdasarkan role.
 *
 * Role yang tersedia:
 * - student
 * - teacher
 * - admin
 *
 * Contoh:
 *
 * router.get(
 *   '/admin',
 *   authenticateToken,
 *   authorizeRoles('admin'),
 *   controller
 * );
 *
 * Bisa menerima beberapa role:
 *
 * authorizeRoles('admin', 'teacher')
 */
export function authorizeRoles(...allowedRoles) {
  const roles = allowedRoles.flat();

  if (roles.length === 0) {
    throw new Error(
      'Minimal harus ada satu role yang diizinkan.'
    );
  }

  const invalidRoles = roles.filter(
    (role) => !AUTH_ROLES.includes(role)
  );

  if (invalidRoles.length > 0) {
    throw new Error(
      `Role tidak valid: ${invalidRoles.join(', ')}`
    );
  }

  return function roleMiddleware(req, res, next) {
    // Pengguna wajib melewati authenticateToken dahulu.
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Silakan login terlebih dahulu.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'Kamu tidak memiliki izin untuk mengakses fitur ini.'
      });
    }

    return next();
  };
}


// =========================================================
// 3. REQUIRE AUTHENTICATION ALIAS
// =========================================================

// Alias agar middleware lebih fleksibel digunakan
// pada file routes berikutnya.

export const requireAuth = authenticateToken;
