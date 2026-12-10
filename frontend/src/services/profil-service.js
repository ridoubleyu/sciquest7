import { api } from './api.js';

// =========================================================
// SCIQUEST 7 — PROFIL SERVICE
// File: frontend/src/services/profil-service.js
// =========================================================
//
// Tabel database:
// users
//
// Kolom:
// id
// name
// email
// password_hash
// role
// total_xp
// created_at
//
// Endpoint backend:
// GET   /api/profile
// PATCH /api/profile
//
// Identitas pengguna diambil backend melalui access token.
// Frontend tidak mengirim user_id untuk mengakses atau
// memperbarui profil pribadi pengguna yang sedang login.
//
// Catatan arsitektur:
// Pengelolaan progres subbab dan riwayat transaksi XP
// ditangani secara terpisah oleh progres-service.js.
//
// =========================================================


// =========================================================
// 1. ENDPOINT CONFIGURATION
// =========================================================

const PROFILE_ENDPOINTS = {
  me: '/profile'
};

const VALID_ROLES = Object.freeze([
  'student',
  'teacher',
  'admin'
]);


// =========================================================
// 2. INPUT VALIDATION & ERROR HANDLING
// =========================================================

function validateName(name) {
  if (typeof name !== 'string' && typeof name !== 'number') {
    throw new TypeError(
      'Nama pengguna harus berupa teks.'
    );
  }

  const normalizedName = String(name).trim();

  if (
    normalizedName.length < 2 ||
    normalizedName.length > 100
  ) {
    throw new Error(
      'Nama pengguna harus terdiri dari 2 sampai 100 karakter.'
    );
  }

  return normalizedName;
}

function validateEmail(email) {
  if (typeof email !== 'string') {
    throw new TypeError(
      'Email pengguna harus berupa teks.'
    );
  }

  const normalizedEmail = email
    .trim()
    .toLowerCase();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!normalizedEmail) {
    throw new Error('Email pengguna wajib diisi.');
  }

  if (normalizedEmail.length > 150) {
    throw new Error(
      'Email maksimal 150 karakter.'
    );
  }

  if (!emailPattern.test(normalizedEmail)) {
    throw new Error('Format email tidak valid.');
  }

  return normalizedEmail;
}

function normalizeServiceError(error, fallbackMessage) {
  if (!error || typeof error !== 'object') {
    return new Error(fallbackMessage);
  }

  const status = Number(error.status ?? 0);
  const rawMessage = typeof error.message === 'string'
    ? error.message.trim()
    : '';

  let message = rawMessage || fallbackMessage;

  if (
    status === 0 &&
    (
      !rawMessage ||
      /failed to fetch|networkerror|load failed/i.test(rawMessage)
    )
  ) {
    message = 'Gagal terhubung ke server. Periksa koneksi internet atau status backend.';
  } else if (status === 401 && !rawMessage) {
    message = 'Sesi login tidak valid atau telah kedaluwarsa. Silakan masuk kembali.';
  } else if (status === 404 && !rawMessage) {
    message = 'Data profil pengguna tidak ditemukan.';
  } else if (status === 409 && !rawMessage) {
    message = 'Email tersebut sudah digunakan oleh akun lain.';
  }

  const normalizedError = new Error(message);

  if (error.status !== undefined) {
    normalizedError.status = error.status;
  }

  if (error.code !== undefined) {
    normalizedError.code = error.code;
  }

  if (error.data !== undefined) {
    normalizedError.data = error.data;
  }

  return normalizedError;
}


// =========================================================
// 3. RESPONSE HANDLER
// =========================================================

function unwrapResponse(response) {
  if (
    response &&
    typeof response === 'object' &&
    response.data !== undefined &&
    typeof response.data === 'object' &&
    !Array.isArray(response.data)
  ) {
    return response.data;
  }

  return response;
}

function extractProfileEnvelope(response) {
  const payload = unwrapResponse(response);

  if (
    !payload ||
    typeof payload !== 'object' ||
    Array.isArray(payload)
  ) {
    throw new Error(
      'Format respons profil dari server tidak valid.'
    );
  }

  const rawUser =
    (payload.user && typeof payload.user === 'object' && !Array.isArray(payload.user)
      ? payload.user
      : null) ||
    (payload.profile && typeof payload.profile === 'object' && !Array.isArray(payload.profile)
      ? payload.profile
      : null) ||
    (payload.id !== undefined ? payload : null);

  if (
    !rawUser ||
    typeof rawUser !== 'object' ||
    Array.isArray(rawUser)
  ) {
    throw new Error(
      'Data profil pengguna tidak ditemukan.'
    );
  }

  return {
    payload,
    rawUser
  };
}


// =========================================================
// 4. PROFILE NORMALIZER
// =========================================================

/**
 * Menyesuaikan data tabel users dari backend menjadi format frontend.
 * password_hash tidak pernah dikembalikan ke frontend.
 * totalXP selalu diambil dari nilai otoritatif backend.
 */
function normalizeProfile(profile) {
  if (
    !profile ||
    typeof profile !== 'object' ||
    Array.isArray(profile)
  ) {
    throw new Error(
      'Data profil tidak dapat diproses.'
    );
  }

  const id = Number(profile.id);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    throw new Error(
      'ID pengguna pada respons server tidak valid.'
    );
  }

  const role = VALID_ROLES.includes(profile.role)
    ? profile.role
    : 'student';

  const normalized = {
    id,

    name: String(
      profile.name ?? ''
    ).trim(),

    email: String(
      profile.email ?? ''
    ).trim(),

    role,

    totalXP: Math.max(
      0,
      Number(profile.total_xp ?? profile.totalXP ?? 0) || 0
    ),

    createdAt:
      profile.created_at ??
      profile.createdAt ??
      null
  };

  if (typeof profile.title === 'string' && profile.title.trim() !== '') {
    normalized.title = profile.title.trim();
  }

  const avatar =
    profile.avatarUrl ??
    profile.avatar_url ??
    profile.avatar ??
    null;

  if (typeof avatar === 'string' && avatar.trim() !== '') {
    normalized.avatarUrl = avatar.trim();
  }

  return normalized;
}

function buildProfileResult(envelope) {
  const { payload, rawUser } = envelope;
  const user = normalizeProfile(rawUser);

  const result = {
    ...user,
    user,
    profile: user
  };

  if (
    payload.xp &&
    typeof payload.xp === 'object' &&
    !Array.isArray(payload.xp)
  ) {
    result.xp = payload.xp;
  }

  if (
    payload.statistics &&
    typeof payload.statistics === 'object' &&
    !Array.isArray(payload.statistics)
  ) {
    result.statistics = payload.statistics;
  }

  if (
    Array.isArray(payload.badges) ||
    (payload.badges && typeof payload.badges === 'object')
  ) {
    result.badges = payload.badges;
  }

  const unlockedBadgeIds =
    payload.unlockedBadgeIds ??
    payload.unlocked_badge_ids;

  if (Array.isArray(unlockedBadgeIds)) {
    result.unlockedBadgeIds = unlockedBadgeIds;
  }

  if (
    payload.progress &&
    typeof payload.progress === 'object' &&
    !Array.isArray(payload.progress)
  ) {
    result.progress = payload.progress;
  }

  return result;
}


// =========================================================
// 5. GET MY PROFILE
// =========================================================

/**
 * Mengambil profil pengguna yang sedang login.
 *
 * Endpoint: GET /api/profile
 * Identitas pengguna diambil backend dari Bearer access token.
 */
export async function getMyProfile() {
  try {
    const response = await api.get(
      PROFILE_ENDPOINTS.me
    );

    const envelope = extractProfileEnvelope(response);

    return buildProfileResult(envelope);
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memuat data profil pengguna.'
    );
  }
}


// =========================================================
// 6. UPDATE MY PROFILE
// =========================================================

/**
 * Memperbarui nama dan/atau email pengguna yang sedang login.
 *
 * Endpoint: PATCH /api/profile
 *
 * Field yang diizinkan:
 * - name (2..100 karakter)
 * - email (maksimal 150 karakter, format email valid)
 *
 * Field terproteksi (id, password_hash, role, total_xp, created_at)
 * tidak pernah dikirim dari frontend.
 */
export async function updateMyProfile(updates = {}) {
  if (
    !updates ||
    typeof updates !== 'object' ||
    Array.isArray(updates)
  ) {
    throw new TypeError(
      'Data pembaruan profil harus berupa object.'
    );
  }

  const payload = {};

  if (Object.prototype.hasOwnProperty.call(updates, 'name')) {
    payload.name = validateName(updates.name);
  }

  if (Object.prototype.hasOwnProperty.call(updates, 'email')) {
    payload.email = validateEmail(updates.email);
  }

  if (Object.keys(payload).length === 0) {
    throw new Error(
      'Tidak ada data profil yang perlu diperbarui.'
    );
  }

  try {
    const response = await api.patch(
      PROFILE_ENDPOINTS.me,
      payload
    );

    const unwrapped = unwrapResponse(response);
    const envelope = extractProfileEnvelope(unwrapped);
    const normalizedUser = normalizeProfile(envelope.rawUser);

    return {
      success: true,
      message:
        unwrapped?.message ||
        response?.message ||
        'Profil berhasil diperbarui.',
      user: normalizedUser,
      profile: normalizedUser
    };
  } catch (error) {
    throw normalizeServiceError(
      error,
      'Gagal memperbarui data profil.'
    );
  }
}


// =========================================================
// 7. GET PROFILE SUMMARY
// =========================================================

/**
 * Mengambil ringkasan akun pengguna dari tabel users.
 * Statistik belajar dan riwayat XP ditangani oleh progres-service.js.
 */
export async function getProfileSummary() {
  const profile = await getMyProfile();

  return {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role,
    totalXP: profile.totalXP,
    createdAt: profile.createdAt
  };
}


// =========================================================
// 8. PROFILE SERVICE OBJECT
// =========================================================

export const profilService = {
  getMyProfile,
  updateMyProfile,
  getProfileSummary
};

export default profilService;