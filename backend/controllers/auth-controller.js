
import db from '../config/db.js';

import {
  hashPassword,
  comparePassword,
  createAccessToken
} from '../config/auth.js';
import { getUserSchemaCapabilities } from '../services/user-schema-capabilities.js';

// =========================================================
// SCIQUEST 7 — AUTH CONTROLLER
// File: backend/controllers/auth-controller.js
// =========================================================
//
// Database:
// users
//
// Fitur:
// 1. Registrasi
// 2. Login
// 3. Mengambil informasi pengguna aktif
//
// Keamanan:
// - Password disimpan dalam bentuk bcrypt hash.
// - Role registrasi selalu student.
// - Password hash tidak dikirim ke frontend.
// - JWT dibuat setelah autentikasi berhasil.
//
// =========================================================


// =========================================================
// 1. RESPONSE HELPER
// =========================================================

function successResponse(
  res,
  {
    statusCode = 200,
    message,
    data
  }
) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    ...data
  });
}

function errorResponse(
  res,
  statusCode,
  message
) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}


// =========================================================
// 2. INPUT VALIDATION
// =========================================================

function validateRegistrationInput({
  name,
  email,
  password
}) {
  const normalizedName = String(
    name ?? ''
  ).trim();

  const normalizedEmail = String(
    email ?? ''
  ).trim().toLowerCase();

  if (!normalizedName) {
    return {
      valid: false,
      message: 'Nama pengguna wajib diisi.'
    };
  }

  if (normalizedName.length > 100) {
    return {
      valid: false,
      message: 'Nama maksimal 100 karakter.'
    };
  }

  if (!normalizedEmail) {
    return {
      valid: false,
      message: 'Email wajib diisi.'
    };
  }

  if (normalizedEmail.length > 150) {
    return {
      valid: false,
      message: 'Email maksimal 150 karakter.'
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(normalizedEmail)) {
    return {
      valid: false,
      message: 'Format email tidak valid.'
    };
  }

  if (
    typeof password !== 'string' ||
    password.length < 8
  ) {
    return {
      valid: false,
      message: 'Password minimal 8 karakter.'
    };
  }

  if (
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return {
      valid: false,
      message: 'Password tidak boleh melebihi 72 byte.'
    };
  }

  return {
    valid: true,
    data: {
      name: normalizedName,
      email: normalizedEmail,
      password
    }
  };
}


// =========================================================
// 3. SAFE USER RESPONSE
// =========================================================

/**
 * Mengambil field pengguna yang aman dikirim
 * ke frontend.
 *
 * password_hash tidak pernah disertakan.
 */
function normalizeUser(user) {
  return {
    id: Number(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    totalXP: Number(user.total_xp ?? 0),
    createdAt: user.created_at
  };
}


// =========================================================
// 4. REGISTER
// =========================================================

/**
 * POST /api/auth/register
 *
 * Request body:
 * {
 *   "name": "Nama Pengguna",
 *   "email": "pengguna@example.com",
 *   "password": "password123"
 * }
 *
 * Proses:
 * 1. Validasi input.
 * 2. Periksa email.
 * 3. Hash password.
 * 4. Simpan pengguna ke tabel users.
 * 5. Buat JWT.
 * 6. Kirim data pengguna dan token.
 */
export async function register(req, res, next) {
  try {
    const validation = validateRegistrationInput(
      req.body ?? {}
    );

    if (!validation.valid) {
      return errorResponse(
        res,
        400,
        validation.message
      );
    }

    const {
      name,
      email,
      password
    } = validation.data;

    // -----------------------------------------------------
    // Periksa email yang sudah terdaftar
    // -----------------------------------------------------

    const [existingUsers] = await db.execute(
      `
        SELECT id
        FROM users
        WHERE email = ?
        LIMIT 1
      `,
      [email]
    );

    if (existingUsers.length > 0) {
      return errorResponse(
        res,
        409,
        'Email sudah terdaftar. Gunakan email lain.'
      );
    }

    // -----------------------------------------------------
    // Hash password
    // -----------------------------------------------------

    const passwordHash = await hashPassword(password);

    // -----------------------------------------------------
    // Simpan pengguna baru
    //
    // Role tidak dikirim dari frontend.
    // Database menggunakan default role student.
    // -----------------------------------------------------

    const [result] = await db.execute(
      `
        INSERT INTO users (
          name,
          email,
          password_hash
        )
        VALUES (?, ?, ?)
      `,
      [
        name,
        email,
        passwordHash
      ]
    );

    // -----------------------------------------------------
    // Ambil data pengguna yang baru dibuat
    // -----------------------------------------------------

    const [users] = await db.execute(
      `
        SELECT
          id,
          name,
          email,
          role,
          total_xp,
          created_at
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [result.insertId]
    );

    if (users.length === 0) {
      throw new Error(
        'Data pengguna berhasil disimpan tetapi gagal dibaca kembali.'
      );
    }

    const user = normalizeUser(users[0]);

    // -----------------------------------------------------
    // Buat access token
    // -----------------------------------------------------

    const accessToken = createAccessToken({
      id: user.id,
      role: user.role
    });

    return successResponse(res, {
      statusCode: 201,
      message: 'Registrasi SciQuest 7 berhasil.',
      data: {
        user,
        accessToken
      }
    });

  } catch (error) {
    // Menangani kemungkinan dua registrasi
    // dengan email sama pada waktu berdekatan.
    if (error.code === 'ER_DUP_ENTRY') {
      return errorResponse(
        res,
        409,
        'Email sudah terdaftar.'
      );
    }

    return next(error);
  }
}


// =========================================================
// 5. LOGIN
// =========================================================

/**
 * POST /api/auth/login
 *
 * Request body:
 * {
 *   "email": "pengguna@example.com",
 *   "password": "password123"
 * }
 *
 * Proses:
 * 1. Validasi email dan password.
 * 2. Cari akun di database.
 * 3. Bandingkan password dengan password_hash.
 * 4. Buat JWT jika berhasil.
 */
async function verifyLoginCredentials(req, res) {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = req.body?.password;

  if (!email || typeof password !== 'string' || !password) {
    errorResponse(res, 400, 'Email dan password wajib diisi.');
    return null;
  }

  if (email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorResponse(res, 400, 'Format email tidak valid.');
    return null;
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    errorResponse(res, 401, 'Email atau password tidak sesuai.');
    return null;
  }

  const capabilities = await getUserSchemaCapabilities();
  const [users] = await db.execute(
    `
      SELECT id, name, email, password_hash, role, total_xp, created_at, ${capabilities.status ? 'is_active' : '1 AS is_active'}
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [email]
  );

  if (users.length === 0) {
    errorResponse(res, 401, 'Email atau password tidak sesuai.');
    return null;
  }

  const databaseUser = users[0];
  if (!databaseUser.is_active) {
    errorResponse(res, 401, 'Akun ini sedang dinonaktifkan. Hubungi administrator.');
    return null;
  }
  const passwordMatches = await comparePassword(password, databaseUser.password_hash);
  if (!passwordMatches) {
    errorResponse(res, 401, 'Email atau password tidak sesuai.');
    return null;
  }

  return databaseUser;
}

async function issueLoginToken(res, databaseUser, message) {
  const user = normalizeUser(databaseUser);
  const accessToken = createAccessToken({ id: user.id, role: user.role });

  return successResponse(res, {
    message,
    data: { user, accessToken }
  });
}

/** Login umum tetap mendukung alur autentikasi yang sudah ada. */
export async function login(req, res, next) {
  try {
    const databaseUser = await verifyLoginCredentials(req, res);
    if (!databaseUser) return;
    return issueLoginToken(res, databaseUser, 'Login SciQuest 7 berhasil.');
  } catch (error) {
    return next(error);
  }
}

/** Login admin memeriksa role dari MySQL sebelum menerbitkan JWT. */
export async function loginAdmin(req, res, next) {
  try {
    const databaseUser = await verifyLoginCredentials(req, res);
    if (!databaseUser) return;

    if (databaseUser.role !== 'admin') {
      return errorResponse(
        res,
        403,
        'Akun ini tidak memiliki akses administrator.'
      );
    }

    return issueLoginToken(res, databaseUser, 'Login admin SciQuest 7 berhasil.');
  } catch (error) {
    return next(error);
  }
}


// =========================================================
// 6. GET CURRENT USER
// =========================================================

/**
 * GET /api/auth/me
 *
 * Memerlukan authenticateToken.
 *
 * Mengambil data pengguna dari req.user.
 */
export async function getCurrentUser(req, res, next) {
  try {
    if (!req.user) {
      return errorResponse(
        res,
        401,
        'Silakan login terlebih dahulu.'
      );
    }

    return successResponse(res, {
      message: 'Data pengguna berhasil diambil.',
      data: {
        user: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          totalXP: req.user.totalXP,
          createdAt: req.user.createdAt
        }
      }
    });

  } catch (error) {
    return next(error);
  }
}
