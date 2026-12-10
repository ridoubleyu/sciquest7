
import db from '../config/db.js';

// =========================================================
// SCIQUEST 7 — MATERI CONTROLLER
// File: backend/controllers/materi-controller.js
// =========================================================
//
// Database:
// 1. chapters
// 2. subchapters
//
// Operasi:
// GET /api/chapters
// GET /api/chapters/:id
// GET /api/chapters/:id/subchapters
// GET /api/subchapters/:id
//
// Seluruh data diambil langsung dari MySQL.
// Tidak membuat tabel baru.
// Tidak mengubah struktur database.
//
// =========================================================


// =========================================================
// 1. VALIDATE ID
// =========================================================

function validateId(value) {
  const id = Number(value);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    return null;
  }

  return id;
}


// =========================================================
// 2. RESPONSE HELPER
// =========================================================

function sendSuccess(
  res,
  message,
  data = {},
  statusCode = 200
) {
  return res.status(statusCode).json({
    status: 'success',
    message,
    ...data
  });
}

function sendNotFound(res, message) {
  return res.status(404).json({
    status: 'error',
    message
  });
}

function sendBadRequest(res, message) {
  return res.status(400).json({
    status: 'error',
    message
  });
}


// =========================================================
// 3. GET ALL CHAPTERS
// =========================================================

/**
 * GET /api/chapters
 *
 * Mengambil seluruh bab materi.
 *
 * Tabel:
 * chapters
 *
 * Urutan:
 * chapter_order ASC
 */
export async function getAllChapters(req, res, next) {
  try {
    const [chapters] = await db.execute(
      `
        SELECT
          id,
          title,
          description,
          chapter_order,
          created_at
        FROM chapters
        ORDER BY
          chapter_order ASC,
          id ASC
      `
    );

    return sendSuccess(
      res,
      'Daftar bab materi berhasil diambil.',
      {
        chapters
      }
    );

  } catch (error) {
    console.error(
      '[GET ALL CHAPTERS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 4. GET CHAPTER BY ID
// =========================================================

/**
 * GET /api/chapters/:id
 *
 * Mengambil detail satu bab berdasarkan ID.
 *
 * Parameter:
 * id = ID bab
 */
export async function getChapterById(req, res, next) {
  try {
    const id = validateId(req.params.id);

    if (!id) {
      return sendBadRequest(
        res,
        'ID bab harus berupa bilangan bulat positif.'
      );
    }

    const [chapters] = await db.execute(
      `
        SELECT
          id,
          title,
          description,
          chapter_order,
          created_at
        FROM chapters
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    if (chapters.length === 0) {
      return sendNotFound(
        res,
        'Bab materi tidak ditemukan.'
      );
    }

    return sendSuccess(
      res,
      'Detail bab materi berhasil diambil.',
      {
        chapter: chapters[0]
      }
    );

  } catch (error) {
    console.error(
      '[GET CHAPTER BY ID ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 5. GET SUBCHAPTERS BY CHAPTER ID
// =========================================================

/**
 * GET /api/chapters/:id/subchapters
 *
 * Mengambil seluruh subbab milik satu bab.
 *
 * Tabel:
 * subchapters
 *
 * Relasi:
 * subchapters.chapter_id -> chapters.id
 */
export async function getSubchaptersByChapterId(
  req,
  res,
  next
) {
  try {
    const chapterId = validateId(req.params.id);

    if (!chapterId) {
      return sendBadRequest(
        res,
        'ID bab harus berupa bilangan bulat positif.'
      );
    }

    // Pastikan bab tersedia.
    const [chapters] = await db.execute(
      `
        SELECT id
        FROM chapters
        WHERE id = ?
        LIMIT 1
      `,
      [chapterId]
    );

    if (chapters.length === 0) {
      return sendNotFound(
        res,
        'Bab materi tidak ditemukan.'
      );
    }

    // Ambil subbab berdasarkan chapter_id.
    const [subchapters] = await db.execute(
      `
        SELECT
          id,
          chapter_id,
          title,
          content,
          subchapter_order
        FROM subchapters
        WHERE chapter_id = ?
        ORDER BY
          subchapter_order ASC,
          id ASC
      `,
      [chapterId]
    );

    return sendSuccess(
      res,
      'Daftar subbab berhasil diambil.',
      {
        chapterId,
        subchapters
      }
    );

  } catch (error) {
    console.error(
      '[GET SUBCHAPTERS ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 6. GET SUBCHAPTER BY ID
// =========================================================

/**
 * GET /api/subchapters/:id
 *
 * Mengambil detail satu subbab.
 *
 * Data meliputi:
 * - id
 * - chapter_id
 * - title
 * - content
 * - subchapter_order
 *
 * content menggunakan LONGTEXT di MySQL.
 */
export async function getSubchapterById(req, res, next) {
  try {
    const id = validateId(req.params.id);

    if (!id) {
      return sendBadRequest(
        res,
        'ID subbab harus berupa bilangan bulat positif.'
      );
    }

    const [subchapters] = await db.execute(
      `
        SELECT
          id,
          chapter_id,
          title,
          content,
          subchapter_order
        FROM subchapters
        WHERE id = ?
        LIMIT 1
      `,
      [id]
    );

    if (subchapters.length === 0) {
      return sendNotFound(
        res,
        'Subbab materi tidak ditemukan.'
      );
    }

    return sendSuccess(
      res,
      'Detail subbab berhasil diambil.',
      {
        subchapter: subchapters[0]
      }
    );

  } catch (error) {
    console.error(
      '[GET SUBCHAPTER BY ID ERROR]',
      error.message
    );

    return next(error);
  }
}
