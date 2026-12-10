
/**
 * =========================================================
 * SCIQUEST 7 — API CLIENT
 * File: src/services/api.js
 * =========================================================
 *
 * Pusat komunikasi frontend dengan backend Express.
 *
 * Backend:
 * http://localhost:3000
 *
 * API Base:
 * http://localhost:3000/api
 */

// =========================================================
// 1. API CONFIGURATION
// =========================================================

const DEFAULT_API_BASE_URL = 'http://localhost:3000/api';

const configuredBaseURL = import.meta.env?.VITE_API_BASE_URL;

export const API_BASE_URL = (
  configuredBaseURL || DEFAULT_API_BASE_URL
).trim().replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'sq_access_token';

// =========================================================
// 2. TOKEN STORAGE
// =========================================================

function getStorage() {
  try {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage;
  } catch (error) {
    console.warn(
      '[SciQuest API] Local storage tidak tersedia:',
      error.message
    );

    return null;
  }
}

/**
 * Mengambil access token pengguna.
 */
export function getAccessToken() {
  const storage = getStorage();

  if (!storage) return null;

  return storage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Menyimpan access token pengguna.
 */
export function setAccessToken(token) {
  const storage = getStorage();

  if (!storage) return false;

  if (!token) {
    return clearAccessToken();
  }

  storage.setItem(TOKEN_STORAGE_KEY, String(token));

  return true;
}

/**
 * Menghapus access token pengguna.
 */
export function clearAccessToken() {
  const storage = getStorage();

  if (!storage) return false;

  storage.removeItem(TOKEN_STORAGE_KEY);

  return true;
}

// =========================================================
// 3. API ERROR HANDLER
// =========================================================

export class ApiError extends Error {
  constructor(
    message,
    {
      status = 0,
      data = null,
      url = '',
      method = 'GET'
    } = {}
  ) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.url = url;
    this.method = method;
  }
}

// =========================================================
// 4. BUILD API URL
// =========================================================

function buildURL(path, query = null) {
  if (!path || typeof path !== 'string') {
    throw new TypeError(
      'Endpoint API harus berupa string yang valid.'
    );
  }

  // Endpoint ditulis relatif terhadap /api.
  // Contoh: /health menjadi /api/health.
  const normalizedPath = path.replace(/^\/+/, '');

  if (normalizedPath.startsWith('api/')) {
    throw new Error(
      'Jangan menuliskan prefix /api dua kali pada endpoint.'
    );
  }

  const url = new URL(
    `${API_BASE_URL}/${normalizedPath}`
  );

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        return;
      }

      if (Array.isArray(value)) {
        value.forEach((item) => {
          url.searchParams.append(key, String(item));
        });

        return;
      }

      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

// =========================================================
// 5. RESPONSE PARSER
// =========================================================

async function parseResponse(response) {
  const responseText = await response.text();

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}

// =========================================================
// 6. MAIN REQUEST FUNCTION
// =========================================================

export async function request(
  path,
  {
    method = 'GET',
    body,
    headers = {},
    query = null,
    auth = true,
    signal
  } = {}
) {
  const normalizedMethod = String(method).toUpperCase();

  const url = buildURL(path, query);

  const requestHeaders = new Headers(headers);

  requestHeaders.set('Accept', 'application/json');

  // -------------------------------------------------------
  // Authorization
  // -------------------------------------------------------

  if (auth) {
    const token = getAccessToken();

    if (token) {
      requestHeaders.set(
        'Authorization',
        `Bearer ${token}`
      );
    }
  }

  // -------------------------------------------------------
  // Request body
  // -------------------------------------------------------

  let requestBody;

  if (body !== undefined && body !== null) {
    const isFormData =
      typeof FormData !== 'undefined' &&
      body instanceof FormData;

    const isBlob =
      typeof Blob !== 'undefined' &&
      body instanceof Blob;

    const isURLSearchParams =
      typeof URLSearchParams !== 'undefined' &&
      body instanceof URLSearchParams;

    if (
      isFormData ||
      isBlob ||
      isURLSearchParams ||
      typeof body === 'string'
    ) {
      requestBody = body;
    } else {
      requestBody = JSON.stringify(body);

      requestHeaders.set(
        'Content-Type',
        'application/json'
      );
    }
  }

  // -------------------------------------------------------
  // Fetch request
  // -------------------------------------------------------

  let response;

  try {
    response = await fetch(url, {
      method: normalizedMethod,
      headers: requestHeaders,
      body: requestBody,
      signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }

    throw new ApiError(
      'Tidak dapat terhubung ke server SciQuest 7. Pastikan backend sedang berjalan.',
      {
        status: 0,
        data: {
          originalMessage: error.message
        },
        url,
        method: normalizedMethod
      }
    );
  }

  // -------------------------------------------------------
  // Parse response
  // -------------------------------------------------------

  let responseData;

  try {
    responseData = await parseResponse(response);
  } catch (error) {
    throw new ApiError(
      'Gagal membaca respons dari server.',
      {
        status: response.status,
        data: null,
        url,
        method: normalizedMethod
      }
    );
  }

  // -------------------------------------------------------
  // Handle HTTP errors
  // -------------------------------------------------------

  if (!response.ok) {
    if (response.status === 401 && auth && getAccessToken()) {
      clearAccessToken();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sciquest:logout'));
      }
    }

    const serverMessage =
      responseData?.message ||
      responseData?.error ||
      responseData?.errors?.[0]?.message;

    const errorMessage =
      serverMessage ||
      `Request gagal dengan status HTTP ${response.status}.`;

    throw new ApiError(errorMessage, {
      status: response.status,
      data: responseData,
      url,
      method: normalizedMethod
    });
  }

  return responseData;
}

// =========================================================
// 7. API METHODS
// =========================================================

export const api = {
  /**
   * Mengambil data dari backend.
   */
  get(path, options = {}) {
    return request(path, {
      ...options,
      method: 'GET'
    });
  },

  /**
   * Mengirim data baru ke backend.
   */
  post(path, body, options = {}) {
    return request(path, {
      ...options,
      method: 'POST',
      body
    });
  },

  /**
   * Memperbarui seluruh data.
   */
  put(path, body, options = {}) {
    return request(path, {
      ...options,
      method: 'PUT',
      body
    });
  },

  /**
   * Memperbarui sebagian data.
   */
  patch(path, body, options = {}) {
    return request(path, {
      ...options,
      method: 'PATCH',
      body
    });
  },

  /**
   * Menghapus data.
   */
  delete(path, options = {}) {
    return request(path, {
      ...options,
      method: 'DELETE'
    });
  }
};

// =========================================================
// 8. BACKEND CONNECTION TEST
// =========================================================

/**
 * Memeriksa apakah Express API berjalan.
 *
 * Endpoint backend saat ini:
 * GET /api/health
 */
export function checkAPIHealth() {
  return api.get('/health', {
    auth: false
  });
}

/**
 * Memeriksa koneksi backend ke MySQL.
 *
 * Endpoint backend saat ini:
 * GET /api/db-test
 */
export function checkDatabaseConnection() {
  return api.get('/db-test', {
    auth: false
  });
}
