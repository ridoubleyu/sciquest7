
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// =========================================================
// SCIQUEST 7 — AUTH CONFIGURATION
// File: backend/config/auth.js
// =========================================================

dotenv.config();

// =========================================================
// 1. SECURITY CONFIGURATION
// =========================================================

const SALT_ROUNDS = Number(
  process.env.BCRYPT_SALT_ROUNDS || 12
);

const JWT_EXPIRES_IN =
  process.env.JWT_EXPIRES_IN || '1d';

const JWT_ISSUER = 'sciquest7-api';
const JWT_AUDIENCE = 'sciquest7-client';

export const AUTH_ROLES = Object.freeze([
  'student',
  'teacher',
  'admin'
]);

// =========================================================
// 2. JWT SECRET VALIDATION
// =========================================================

function getJWTSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET belum dikonfigurasi atau terlalu pendek. Periksa file .env.'
    );
  }

  return secret;
}

// =========================================================
// 3. PASSWORD VALIDATION
// =========================================================

function validatePassword(password) {
  if (
    typeof password !== 'string' ||
    password.length < 8
  ) {
    throw new Error(
      'Password minimal harus terdiri dari 8 karakter.'
    );
  }

  // bcrypt hanya memproses maksimal 72 byte.
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error(
      'Password tidak boleh melebihi 72 byte.'
    );
  }

  return password;
}

// =========================================================
// 4. HASH PASSWORD
// =========================================================

/**
 * Mengubah password asli menjadi password hash.
 *
 * Hasil disimpan ke kolom:
 * users.password_hash
 */
export async function hashPassword(password) {
  const validPassword = validatePassword(password);

  if (
    !Number.isInteger(SALT_ROUNDS) ||
    SALT_ROUNDS < 10 ||
    SALT_ROUNDS > 15
  ) {
    throw new Error(
      'BCRYPT_SALT_ROUNDS harus berada pada rentang 10–15.'
    );
  }

  return bcrypt.hash(
    validPassword,
    SALT_ROUNDS
  );
}

// =========================================================
// 5. VERIFY PASSWORD
// =========================================================

/**
 * Membandingkan password yang dimasukkan pengguna
 * dengan password_hash yang tersimpan di database.
 *
 * Return:
 * true  = password cocok
 * false = password tidak cocok
 */
export async function comparePassword(
  password,
  passwordHash
) {
  if (
    typeof password !== 'string' ||
    typeof passwordHash !== 'string' ||
    !passwordHash
  ) {
    return false;
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return false;
  }

  try {
    return await bcrypt.compare(
      password,
      passwordHash
    );
  } catch {
    return false;
  }
}

// =========================================================
// 6. CREATE ACCESS TOKEN
// =========================================================

/**
 * Membuat JWT access token setelah login berhasil.
 *
 * Data pengguna berasal dari tabel users.
 *
 * Payload:
 * - sub  = ID pengguna
 * - role = peran pengguna
 *
 * Password dan password_hash tidak dimasukkan.
 */
export function createAccessToken(user) {
  if (!user || typeof user !== 'object') {
    throw new TypeError(
      'Data pengguna untuk token tidak valid.'
    );
  }

  const userId = Number(user.id);

  if (
    !Number.isInteger(userId) ||
    userId <= 0
  ) {
    throw new Error(
      'ID pengguna tidak valid untuk pembuatan token.'
    );
  }

  const role = String(
    user.role || 'student'
  );

  if (!AUTH_ROLES.includes(role)) {
    throw new Error(
      'Role pengguna tidak dikenali.'
    );
  }

  const payload = {
    role
  };

  return jwt.sign(
    payload,
    getJWTSecret(),
    {
      subject: String(userId),
      expiresIn: JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    }
  );
}

// =========================================================
// 7. VERIFY ACCESS TOKEN
// =========================================================

/**
 * Memverifikasi tanda tangan dan masa berlaku JWT.
 *
 * Digunakan oleh middleware autentikasi.
 */
export function verifyAccessToken(token) {
  if (
    typeof token !== 'string' ||
    !token.trim()
  ) {
    throw new Error(
      'Access token tidak tersedia.'
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      getJWTSecret(),
      {
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE
      }
    );
  } catch {
    throw new Error(
      'Token tidak valid atau sudah kedaluwarsa.'
    );
  }

  if (
    !decoded ||
    typeof decoded !== 'object' ||
    !decoded.sub
  ) {
    throw new Error(
      'Payload token tidak valid.'
    );
  }

  const userId = Number(decoded.sub);

  if (
    !Number.isInteger(userId) ||
    userId <= 0
  ) {
    throw new Error(
      'Identitas pengguna pada token tidak valid.'
    );
  }

  const role = decoded.role;

  if (!AUTH_ROLES.includes(role)) {
    throw new Error(
      'Role pada token tidak valid.'
    );
  }

  return {
    userId,
    role,
    expiresAt: decoded.exp
      ? new Date(decoded.exp * 1000)
      : null
  };
}

// =========================================================
// 8. AUTH CONFIGURATION EXPORT
// =========================================================

export const authConfig = {
  saltRounds: SALT_ROUNDS,
  expiresIn: JWT_EXPIRES_IN,
  issuer: JWT_ISSUER,
  audience: JWT_AUDIENCE
};
