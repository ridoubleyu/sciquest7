
import { api, API_BASE_URL } from './api.js';

export function resolveMaterialMediaUrl(value) {
  const path = String(value || '');
  if (!path.startsWith('/media/materials/')) return path;
  return new URL(path, API_BASE_URL.replace(/\/api\/?$/, '')).href;
}

// =========================================================
// SCIQUEST 7 — MATERI SERVICE
// File: src/services/materi-service.js
// =========================================================
//
// Tabel database:
// 1. chapters
// 2. subchapters
//
// Endpoint yang akan digunakan:
// GET /api/chapters
// GET /api/chapters/:id
// GET /api/chapters/:id/subchapters
// GET /api/subchapters/:id
//
// =========================================================


// =========================================================
// 1. ENDPOINT CONFIGURATION
// =========================================================

const MATERI_ENDPOINTS = {
  chapters: '/chapters',

  chapterById: (id) =>
    `/chapters/${id}`,

  subchaptersByChapter: (chapterId) =>
    `/chapters/${chapterId}/subchapters`,

  subchapterById: (id) =>
    `/subchapters/${id}`
};


// =========================================================
// 2. VALIDATION
// =========================================================

function validateId(id, fieldName = 'ID') {
  const normalizedId = Number(id);

  if (
    !Number.isInteger(normalizedId) ||
    normalizedId <= 0
  ) {
    throw new TypeError(
      `${fieldName} harus berupa bilangan bulat positif.`
    );
  }

  return normalizedId;
}


// =========================================================
// 3. RESPONSE HANDLER
// =========================================================

function unwrapResponse(response) {
  if (
    response &&
    typeof response === 'object' &&
    response.data !== undefined
  ) {
    return response.data;
  }

  return response;
}

function extractList(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    throw new Error(
      'Format respons materi dari server tidak valid.'
    );
  }

  for (const key of possibleKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  throw new Error(
    'Server tidak mengirimkan daftar data materi dalam format yang sesuai.'
  );
}

function extractObject(response, possibleKeys = []) {
  const payload = unwrapResponse(response);

  if (!payload || typeof payload !== 'object') {
    throw new Error(
      'Format detail materi dari server tidak valid.'
    );
  }

  for (const key of possibleKeys) {
    if (
      payload[key] &&
      typeof payload[key] === 'object' &&
      !Array.isArray(payload[key])
    ) {
      return payload[key];
    }
  }

  return payload;
}


// =========================================================
// 4. CHAPTER NORMALIZER
// =========================================================

function normalizeChapter(chapter) {
  if (!chapter || typeof chapter !== 'object') {
    throw new Error('Data bab materi tidak valid.');
  }

  const subchapterData = Array.isArray(chapter.subchapters)
    ? chapter.subchapters
    : [];

  return {
    ...chapter,

    id: Number(chapter.id),

    title: String(chapter.title ?? ''),

    description: chapter.description ?? '',
    coverUrl: chapter.cover_url ?? chapter.coverUrl ?? null,
    coverAlt: chapter.cover_alt ?? chapter.coverAlt ?? '',

    chapterOrder: Number(
      chapter.chapter_order ??
      chapter.chapterOrder ??
      0
    ),

    createdAt:
      chapter.created_at ??
      chapter.createdAt ??
      null,

    subchapters: subchapterData.map(
      normalizeSubchapter
    )
  };
}


// =========================================================
// 5. SUBCHAPTER NORMALIZER
// =========================================================

function normalizeSubchapter(subchapter) {
  if (
    !subchapter ||
    typeof subchapter !== 'object'
  ) {
    throw new Error('Data subbab materi tidak valid.');
  }

  return {
    ...subchapter,

    id: Number(subchapter.id),

    chapterId: Number(
      subchapter.chapter_id ??
      subchapter.chapterId
    ),

    title: String(subchapter.title ?? ''),

    // Kolom content menggunakan LONGTEXT pada MySQL.
    // Isi materi dipertahankan sesuai data database.
    content: String(subchapter.content ?? ''),
    summary: String(subchapter.summary ?? ''),
    intro: String(subchapter.intro ?? ''),
    coverUrl: subchapter.cover_url ?? subchapter.coverUrl ?? null,
    coverAlt: subchapter.cover_alt ?? subchapter.coverAlt ?? '',

    contentBlocks: Array.isArray(subchapter.content_blocks ?? subchapter.contentBlocks)
      ? (subchapter.content_blocks ?? subchapter.contentBlocks).map((block) => ({
        id: Number(block.id),
        type: String(block.type ?? block.block_type ?? ''),
        order: Number(block.order ?? block.block_order ?? 0),
        content: block.content && typeof block.content === 'object' ? block.content : {},
      }))
      : [],

    subchapterOrder: Number(
      subchapter.subchapter_order ??
      subchapter.subchapterOrder ??
      0
    )
  };
}


// =========================================================
// 6. SORTING
// =========================================================

function sortChapters(chapters) {
  return [...chapters].sort((a, b) => {
    return (
      a.chapterOrder - b.chapterOrder ||
      a.id - b.id
    );
  });
}

function sortSubchapters(subchapters) {
  return [...subchapters].sort((a, b) => {
    return (
      a.subchapterOrder - b.subchapterOrder ||
      a.id - b.id
    );
  });
}


// =========================================================
// 7. GET ALL CHAPTERS
// =========================================================

/**
 * Mengambil seluruh bab materi.
 *
 * Sumber:
 * Tabel chapters
 *
 * Endpoint:
 * GET /api/chapters
 */
export async function getAllChapters() {
  const response = await api.get(
    MATERI_ENDPOINTS.chapters
  );

  const chapters = extractList(
    response,
    ['chapters', 'items']
  );

  const normalizedChapters = chapters.map(
    normalizeChapter
  );

  return sortChapters(normalizedChapters);
}


// =========================================================
// 8. GET CHAPTER BY ID
// =========================================================

/**
 * Mengambil detail satu bab berdasarkan ID.
 *
 * Endpoint:
 * GET /api/chapters/:id
 */
export async function getChapterById(chapterId) {
  const id = validateId(chapterId, 'ID bab');

  const response = await api.get(
    MATERI_ENDPOINTS.chapterById(id)
  );

  const chapterData = extractObject(
    response,
    ['chapter']
  );

  return normalizeChapter(chapterData);
}


// =========================================================
// 9. GET SUBCHAPTERS BY CHAPTER ID
// =========================================================

/**
 * Mengambil semua subbab berdasarkan ID bab.
 *
 * Sumber:
 * Tabel subchapters
 *
 * Endpoint:
 * GET /api/chapters/:id/subchapters
 */
export async function getSubchaptersByChapterId(chapterId) {
  const id = validateId(chapterId, 'ID bab');

  const response = await api.get(
    MATERI_ENDPOINTS.subchaptersByChapter(id)
  );

  const subchapters = extractList(
    response,
    ['subchapters', 'items']
  );

  const normalizedSubchapters = subchapters.map(
    normalizeSubchapter
  );

  return sortSubchapters(normalizedSubchapters);
}


// =========================================================
// 10. GET SUBCHAPTER BY ID
// =========================================================

/**
 * Mengambil detail satu subbab.
 *
 * Endpoint:
 * GET /api/subchapters/:id
 */
export async function getSubchapterById(subchapterId) {
  const id = validateId(
    subchapterId,
    'ID subbab'
  );

  const response = await api.get(
    MATERI_ENDPOINTS.subchapterById(id)
  );

  const subchapterData = extractObject(
    response,
    ['subchapter']
  );

  return normalizeSubchapter(subchapterData);
}


// =========================================================
// 11. GET COMPLETE CHAPTER
// =========================================================

/**
 * Mengambil satu bab beserta seluruh subbabnya.
 *
 * Data diperoleh dari dua endpoint:
 * 1. GET /api/chapters/:id
 * 2. GET /api/chapters/:id/subchapters
 */
export async function getChapterWithSubchapters(chapterId) {
  const id = validateId(
    chapterId,
    'ID bab'
  );

  const [chapter, subchapters] = await Promise.all([
    getChapterById(id),
    getSubchaptersByChapterId(id)
  ]);

  return {
    ...chapter,
    subchapters
  };
}


// =========================================================
// 12. SEARCH CHAPTERS
// =========================================================

/**
 * Mencari bab berdasarkan judul atau deskripsi.
 *
 * Pencarian dilakukan pada data bab yang sudah diambil.
 */
export async function searchChapters(keyword) {
  const normalizedKeyword = String(
    keyword ?? ''
  ).trim().toLowerCase();

  const chapters = await getAllChapters();

  if (!normalizedKeyword) {
    return chapters;
  }

  return chapters.filter((chapter) => {
    const title = chapter.title.toLowerCase();

    const description = String(
      chapter.description
    ).toLowerCase();

    return (
      title.includes(normalizedKeyword) ||
      description.includes(normalizedKeyword)
    );
  });
}


// =========================================================
// 13. MATERI SERVICE OBJECT
// =========================================================

export const materiService = {
  getAllChapters,
  getChapterById,
  getSubchaptersByChapterId,
  getSubchapterById,
  getChapterWithSubchapters,
  searchChapters
};

export default materiService;
