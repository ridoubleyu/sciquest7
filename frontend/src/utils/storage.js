/* =========================================================
   SCIQUEST 7
   SAFE LOCAL & SESSION STORAGE UTILITIES
   File: frontend/src/utils/storage.js

   Fitur:
   - Pengelolaan localStorage & sessionStorage yang aman dengan try-catch
   - Mendukung string, number (termasuk 0), boolean, null, object, dan array
   - Kompatibel dengan data lama (baik JSON ter-serialisasi maupun string mentah)
   - Penanganan JSON rusak, key kosong/tidak valid, dan storage nonaktif
   - Perlindungan data existing pada clearLocalStorage & clearSessionStorage
   - Pencegahan penyimpanan kredensial sensitif (password/secret)
========================================================= */


/* =========================================================
   1. CONSTANTS & CONFIGURATION
========================================================= */

export const STORAGE_APP_PREFIX = 'sciquest7_';

const SENSITIVE_KEY_PATTERN =
  /(^|[._-])(password|passwd|password_hash|secret|secret_key|private_key|pin|otp|cvv)([._-]|$)/i;

const DEFAULT_PROTECTED_KEYS = Object.freeze([
  'sciquest7_token',
  'sciquest7_refresh_token',
  'sciquest7_user',
  'token',
  'access_token'
]);


/* =========================================================
   2. INTERNAL VALIDATION & STORAGE ACCESS HELPERS
========================================================= */

function normalizeStorageKey(key) {
  if (typeof key !== 'string') {
    return null;
  }

  const trimmed = key.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isSensitiveKey(key) {
  return SENSITIVE_KEY_PATTERN.test(key);
}

function getNativeStorage(type) {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const target = type === 'sessionStorage'
      ? window.sessionStorage
      : window.localStorage;

    if (!target || typeof target.getItem !== 'function') {
      return null;
    }

    return target;
  } catch {
    return null;
  }
}

/**
 * Memeriksa apakah localStorage atau sessionStorage tersedia dan dapat ditulis.
 */
export function isStorageAvailable(type = 'localStorage') {
  const storage = getNativeStorage(type);
  if (!storage) {
    return false;
  }

  const probeKey = `${STORAGE_APP_PREFIX}__probe__`;

  try {
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}


/* =========================================================
   3. SAFE SERIALIZATION & DESERIALIZATION
========================================================= */

function serializeStorageValue(value) {
  if (value === undefined) {
    return { valid: false, reason: 'undefined' };
  }

  if (typeof value === 'function' || typeof value === 'symbol') {
    return { valid: false, reason: 'unsupported-type' };
  }

  if (typeof value === 'number' && !Number.isFinite(value)) {
    return { valid: false, reason: 'non-finite-number' };
  }

  try {
    const serialized = JSON.stringify(value);
    if (typeof serialized !== 'string') {
      return { valid: false, reason: 'unserializable' };
    }
    return { valid: true, serialized };
  } catch {
    return { valid: false, reason: 'circular-or-serialize-error' };
  }
}

/**
 * Mem-parse nilai mentah dari Web Storage secara aman:
 * - Mendukung data JSON (object, array, boolean, number, null, quoted string)
 * - Tetap kompatibel dengan data lama berbentuk string mentah non-JSON
 * - Mengembalikan defaultValue apabila JSON struktur ({...} / [...]) rusak
 */
function deserializeStorageValue(rawValue, defaultValue) {
  if (rawValue === null || rawValue === undefined) {
    return defaultValue;
  }

  if (typeof rawValue !== 'string') {
    return rawValue;
  }

  const trimmed = rawValue.trim();

  if (trimmed === '') {
    return '';
  }

  if (trimmed === 'undefined') {
    return defaultValue;
  }

  if (trimmed === 'null') {
    return null;
  }

  if (trimmed === 'true') {
    return true;
  }

  if (trimmed === 'false') {
    return false;
  }

  const startsLikeJsonContainer =
    trimmed.startsWith('{') ||
    trimmed.startsWith('[') ||
    trimmed.startsWith('"');

  const looksLikeJsonNumber = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed);

  if (startsLikeJsonContainer || looksLikeJsonNumber) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // Jika diawali '{', '[', atau '"', berarti JSON rusak -> kembalikan defaultValue
      if (startsLikeJsonContainer) {
        return defaultValue;
      }
      // Jika bukan struktur JSON, kembalikan string mentah untuk kompatibilitas data lama
      return rawValue;
    }
  }

  // String mentah lama (mis. JWT token, slug tema dunia, atau status teks)
  return rawValue;
}


/* =========================================================
   4. CORE STORAGE OPERATIONS
========================================================= */

function writeStorageItem(type, key, value) {
  const normalizedKey = normalizeStorageKey(key);
  if (!normalizedKey) {
    return false;
  }

  if (isSensitiveKey(normalizedKey)) {
    return false;
  }

  const storage = getNativeStorage(type);
  if (!storage) {
    return false;
  }

  // Jika nilai undefined dikirim, hapus key agar tidak menyimpan string "undefined"
  if (value === undefined) {
    try {
      storage.removeItem(normalizedKey);
      return true;
    } catch {
      return false;
    }
  }

  const encoded = serializeStorageValue(value);
  if (!encoded.valid) {
    return false;
  }

  try {
    storage.setItem(normalizedKey, encoded.serialized);
    return true;
  } catch {
    return false;
  }
}

function readStorageItem(type, key, defaultValue = null) {
  const normalizedKey = normalizeStorageKey(key);
  if (!normalizedKey) {
    return defaultValue;
  }

  const storage = getNativeStorage(type);
  if (!storage) {
    return defaultValue;
  }

  try {
    const rawValue = storage.getItem(normalizedKey);
    if (rawValue === null) {
      return defaultValue;
    }

    return deserializeStorageValue(rawValue, defaultValue);
  } catch {
    return defaultValue;
  }
}

function deleteStorageItem(type, key) {
  const normalizedKey = normalizeStorageKey(key);
  if (!normalizedKey) {
    return false;
  }

  const storage = getNativeStorage(type);
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(normalizedKey);
    return true;
  } catch {
    return false;
  }
}

function existsStorageItem(type, key) {
  const normalizedKey = normalizeStorageKey(key);
  if (!normalizedKey) {
    return false;
  }

  const storage = getNativeStorage(type);
  if (!storage) {
    return false;
  }

  try {
    return storage.getItem(normalizedKey) !== null;
  } catch {
    return false;
  }
}

/**
 * Menghapus data storage secara selektif dan aman:
 * - Secara default hanya menghapus key milik SciQuest7 (prefix 'sciquest7_')
 * - Melindungi key penting yang tercantum dalam preserveKeys
 * - Tidak menghapus seluruh origin storage kecuali opsi { all: true } diberikan secara eksplisit
 */
function clearStorageSafe(type, options = {}) {
  const storage = getNativeStorage(type);
  if (!storage) {
    return false;
  }

  const {
    prefix = STORAGE_APP_PREFIX,
    preserveKeys = type === 'localStorage' ? DEFAULT_PROTECTED_KEYS : [],
    force = false,
    all = false
  } = options && typeof options === 'object' && !Array.isArray(options)
    ? options
    : {};

  const protectedSet = new Set(
    Array.isArray(preserveKeys)
      ? preserveKeys.map((item) => normalizeStorageKey(item)).filter(Boolean)
      : []
  );

  try {
    const keysToRemove = [];

    for (let index = 0; index < storage.length; index += 1) {
      const currentKey = storage.key(index);
      if (!currentKey) continue;

      if (!force && protectedSet.has(currentKey)) {
        continue;
      }

      if (all || !prefix || currentKey.startsWith(prefix)) {
        keysToRemove.push(currentKey);
      }
    }

    keysToRemove.forEach((targetKey) => {
      storage.removeItem(targetKey);
    });

    return true;
  } catch {
    return false;
  }
}


/* =========================================================
   5. LOCAL STORAGE PUBLIC API
========================================================= */

export function setLocalStorage(key, value) {
  return writeStorageItem('localStorage', key, value);
}

export function getLocalStorage(key, defaultValue = null) {
  return readStorageItem('localStorage', key, defaultValue);
}

export function removeLocalStorage(key) {
  return deleteStorageItem('localStorage', key);
}

export function hasLocalStorage(key) {
  return existsStorageItem('localStorage', key);
}

export function clearLocalStorage(options = {}) {
  return clearStorageSafe('localStorage', options);
}


/* =========================================================
   6. SESSION STORAGE PUBLIC API
========================================================= */

export function setSessionStorage(key, value) {
  return writeStorageItem('sessionStorage', key, value);
}

export function getSessionStorage(key, defaultValue = null) {
  return readStorageItem('sessionStorage', key, defaultValue);
}

export function removeSessionStorage(key) {
  return deleteStorageItem('sessionStorage', key);
}

export function hasSessionStorage(key) {
  return existsStorageItem('sessionStorage', key);
}

export function clearSessionStorage(options = {}) {
  return clearStorageSafe('sessionStorage', options);
}


/* =========================================================
   7. EXPORT OBJECT
========================================================= */

export const storage = {
  prefix: STORAGE_APP_PREFIX,
  isAvailable: isStorageAvailable,
  setLocalStorage,
  getLocalStorage,
  removeLocalStorage,
  hasLocalStorage,
  clearLocalStorage,
  setSessionStorage,
  getSessionStorage,
  removeSessionStorage,
  hasSessionStorage,
  clearSessionStorage
};

export default storage;