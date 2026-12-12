
import {
  api,
  setAccessToken,
  clearAccessToken,
  getAccessToken
} from './api.js';

// =========================================================
// SCIQUEST 7 — AUTH SERVICE
// File: src/services/auth-service.js
// =========================================================

const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  adminLogin: '/admin/auth/login',
  me: '/auth/me'
};

// =========================================================
// 1. RESPONSE NORMALIZER
// =========================================================

function extractData(response) {
  if (!response || typeof response !== 'object') {
    return {};
  }

  return response.data &&
    typeof response.data === 'object'
    ? response.data
    : response;
}

function extractToken(response) {
  const data = extractData(response);

  return (
    data.accessToken ||
    data.token ||
    response?.accessToken ||
    response?.token ||
    null
  );
}

function extractUser(response) {
  const data = extractData(response);

  return (
    data.user ||
    response?.user ||
    null
  );
}

// =========================================================
// 2. INPUT VALIDATION
// =========================================================

function validateEmail(email) {
  const normalizedEmail = String(email || '')
    .trim()
    .toLowerCase();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!normalizedEmail) {
    throw new Error('Email wajib diisi.');
  }

  if (!emailPattern.test(normalizedEmail)) {
    throw new Error('Format email tidak valid.');
  }

  if (normalizedEmail.length > 150) {
    throw new Error('Email maksimal 150 karakter.');
  }

  return normalizedEmail;
}

function validatePassword(password) {
  if (typeof password !== 'string' || !password) {
    throw new Error('Password wajib diisi.');
  }

  if (password.length < 8) {
    throw new Error(
      'Password minimal terdiri dari 8 karakter.'
    );
  }

  if (new TextEncoder().encode(password).length > 72) {
    throw new Error('Password tidak boleh melebihi 72 byte.');
  }

  return password;
}

// =========================================================
// 3. REGISTER
// =========================================================

/**
 * Registrasi pengguna baru.
 *
 * Data disesuaikan dengan tabel users:
 * - name
 * - email
 * - password
 *
 * Backend bertugas mengubah password menjadi password_hash.
 */
export async function register({
  name,
  email,
  password
} = {}) {
  const normalizedName = String(name || '').trim();

  if (!normalizedName) {
    throw new Error('Nama pengguna wajib diisi.');
  }

  if (normalizedName.length > 100) {
    throw new Error(
      'Nama pengguna maksimal 100 karakter.'
    );
  }

  const normalizedEmail = validateEmail(email);
  const normalizedPassword = validatePassword(password);

  const response = await api.post(
    AUTH_ENDPOINTS.register,
    {
      name: normalizedName,
      email: normalizedEmail,
      password: normalizedPassword
    },
    {
      auth: false
    }
  );

  const token = extractToken(response);
  const user = extractUser(response);

  if (!token || !user) {
    throw new Error('Server belum mengirim data akun yang diperlukan. Silakan coba lagi.');
  }

  if (!setAccessToken(token)) {
    throw new Error('Sesi tidak dapat disimpan di browser ini. Periksa pengaturan penyimpanan browser.');
  }

  return {
    success: true,
    message: response?.message || 'Registrasi berhasil.',
    user,
    token
  };
}

// =========================================================
// 4. LOGIN
// =========================================================

/**
 * Login menggunakan email dan password.
 */
export async function login({
  email,
  password
} = {}) {
  const normalizedEmail = validateEmail(email);
  const normalizedPassword = validatePassword(password);

  const response = await api.post(
    AUTH_ENDPOINTS.login,
    {
      email: normalizedEmail,
      password: normalizedPassword
    },
    {
      auth: false
    }
  );

  const token = extractToken(response);
  const user = extractUser(response);

  if (!token || !user) {
    throw new Error(
      'Server belum mengirim data sesi yang diperlukan. Silakan coba lagi.'
    );
  }

  if (!setAccessToken(token)) {
    throw new Error('Sesi tidak dapat disimpan di browser ini. Periksa pengaturan penyimpanan browser.');
  }

  return {
    success: true,
    message: response?.message || 'Login berhasil.',
    user,
    token
  };
}

/** Admin-specific login; token storage occurs only after a backend role check. */
export async function loginAdmin({ email, password } = {}) {
  const normalizedEmail = validateEmail(email);
  const normalizedPassword = validatePassword(password);

  const response = await api.post(
    AUTH_ENDPOINTS.adminLogin,
    { email: normalizedEmail, password: normalizedPassword },
    { auth: false }
  );

  const token = extractToken(response);
  const user = extractUser(response);
  if (!token || !user) {
    throw new Error('Server belum mengirim data sesi admin yang diperlukan. Silakan coba lagi.');
  }

  if (user.role !== 'admin') {
    clearAccessToken();
    throw new Error('Akun ini tidak memiliki akses administrator.');
  }

  if (!setAccessToken(token)) {
    throw new Error('Sesi tidak dapat disimpan di browser ini. Periksa pengaturan penyimpanan browser.');
  }

  return { success: true, message: response?.message || 'Login admin berhasil.', user, token };
}

// =========================================================
// 5. GET CURRENT USER
// =========================================================

/**
 * Mengambil informasi pengguna yang sedang login.
 */
export async function getCurrentUser() {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await api.get(
      AUTH_ENDPOINTS.me
    );

    const user = extractUser(response);

    if (!user) {
      throw new Error(
        'Data pengguna tidak ditemukan dalam respons server.'
      );
    }

    return user;
  } catch (error) {
    // Token tidak valid atau sudah kedaluwarsa.
    if (error.status === 401) {
      clearAccessToken();
    }

    throw error;
  }
}

// =========================================================
// 6. AUTHENTICATION STATUS
// =========================================================

/**
 * Memeriksa apakah token tersedia di browser.
 *
 * Pemeriksaan ini belum menjamin token masih valid.
 * Validasi token tetap dilakukan oleh backend.
 */
export function isAuthenticated() {
  return Boolean(getAccessToken());
}

// =========================================================
// 7. LOGOUT
// =========================================================

/**
 * Menghapus token dari browser.
 *
 * Karena backend belum menggunakan session/revocation
 * endpoint, logout saat ini dilakukan secara lokal.
 */
export function logout({ state } = {}) {
  clearAccessToken();

  state?.setGuest?.();

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sciquest:logout'));
  }

  return {
    success: true,
    message: 'Logout berhasil.'
  };
}

// =========================================================
// 8. AUTH SERVICE OBJECT
// =========================================================

export const authService = {
  register,
  login,
  loginAdmin,
  getCurrentUser,
  isAuthenticated,
  logout
};

export default authService;
