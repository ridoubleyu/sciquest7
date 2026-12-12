import db from '../config/db.js';
import { hashPassword } from '../config/auth.js';
import { getUserSchemaCapabilities } from '../services/user-schema-capabilities.js';

const LEVEL_XP = 100;
const migrationMessage = 'Fitur username dan status memerlukan migration user management. Terapkan database/migrations/001_user_management.sql lalu muat ulang backend.';
const safeError = (res, error, label) => {
  console.error(`[ADMIN USERS] ${label}`, error.message);
  return res.status(500).json({ status: 'error', message: 'Permintaan gagal diproses.' });
};
const validId = (value) => /^\d+$/.test(String(value)) && Number(value) > 0;
const userFields = (cap) => `id, name, ${cap.username ? 'username' : 'NULL AS username'}, email, role, total_xp, created_at, ${cap.status ? 'is_active' : '1 AS is_active'}`;
const normalize = (row) => ({ ...row, id: Number(row.id), totalXP: Number(row.total_xp || 0), level: Math.floor(Number(row.total_xp || 0) / LEVEL_XP) + 1, isActive: row.is_active == null ? null : Boolean(row.is_active), createdAt: row.created_at, username: row.username ?? null });
const emailValid = (email) => email.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

async function findStudent(id, cap) {
  const [rows] = await db.execute(`SELECT ${userFields(cap)} FROM users WHERE id = ? AND role = 'student' LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function listUsers(req, res) {
  try {
    const cap = await getUserSchemaCapabilities();
    const page = Math.max(1, Math.min(100000, parseInt(req.query.page, 10) || 1));
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit, 10) || 20));
    const search = String(req.query.search || '').trim().slice(0, 150);
    const status = String(req.query.status || 'all');
    const level = parseInt(req.query.level, 10);
    const sort = req.query.sort === 'oldest' ? 'ASC' : 'DESC';
    const where = ["role = 'student'"];
    const params = [];
    if (search) {
      const fields = ['name', 'email', ...(cap.username ? ['username'] : [])];
      where.push(`(${fields.map((field) => `INSTR(LOWER(${field}), LOWER(?)) > 0`).join(' OR ')})`);
      fields.forEach(() => params.push(search));
    }
    if (Number.isInteger(level) && level > 0 && level <= 100000) {
      where.push('total_xp >= ? AND total_xp < ?'); params.push((level - 1) * LEVEL_XP, level * LEVEL_XP);
    }
    if (status !== 'all') {
      if (!cap.status) return res.status(409).json({ status: 'error', message: migrationMessage });
      if (!['active', 'inactive'].includes(status)) return res.status(400).json({ status: 'error', message: 'Filter status tidak valid.' });
      where.push('is_active = ?'); params.push(status === 'active' ? 1 : 0);
    }
    const clause = where.join(' AND ');
    const [[count]] = await db.execute(`SELECT COUNT(*) AS total FROM users WHERE ${clause}`, params);
    const offset = (page - 1) * limit;
    const [rows] = await db.execute(`SELECT ${userFields(cap)} FROM users WHERE ${clause} ORDER BY created_at ${sort}, id ${sort} LIMIT ? OFFSET ?`, [...params, limit, offset]);
    const [[summary]] = await db.execute(`SELECT COUNT(*) AS total, COALESCE(SUM(total_xp),0) AS totalXP, ${cap.status ? 'SUM(is_active = 1) AS active, SUM(is_active = 0) AS inactive' : 'NULL AS active, NULL AS inactive'} FROM users WHERE role = 'student'`);
    return res.json({ status: 'success', items: rows.map(normalize), total: Number(count.total), page, limit, totalPages: Math.ceil(Number(count.total) / limit), summary: { total: Number(summary.total), active: summary.active == null ? null : Number(summary.active), inactive: summary.inactive == null ? null : Number(summary.inactive), totalXP: Number(summary.totalXP) }, capabilities: cap });
  } catch (error) { return safeError(res, error, 'list'); }
}

export async function createUser(req, res) {
  try {
    const cap = await getUserSchemaCapabilities();
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = req.body?.password;
    if (Object.hasOwn(req.body || {}, 'role') && req.body.role !== 'student') return res.status(400).json({ status: 'error', message: 'Akun yang dapat dibuat melalui modul ini hanya siswa.' });
    if (!name || name.length > 100 || !emailValid(email) || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ status: 'error', message: 'Periksa nama, format email, dan password minimal 8 karakter (maksimal 72 byte).' });
    if (cap.username && (!username || !/^[a-z0-9._-]{3,50}$/.test(username))) return res.status(400).json({ status: 'error', message: 'Username wajib 3–50 karakter dan hanya boleh berisi huruf kecil, angka, titik, garis bawah, atau tanda hubung.' });
    const hash = await hashPassword(password);
    const columns = ['name', 'email', 'password_hash', 'role'];
    const values = [name, email, hash, 'student'];
    if (cap.username) { columns.push('username'); values.push(username); }
    const [result] = await db.execute(`INSERT INTO users (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`, values);
    const created = await findStudent(result.insertId, cap);
    return res.status(201).json({ status: 'success', message: 'Akun siswa berhasil dibuat.', user: normalize(created), capabilities: cap });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ status: 'error', message: 'Email atau username sudah digunakan.' });
    return safeError(res, error, 'create');
  }
}

export async function getUser(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  try {
    const cap = await getUserSchemaCapabilities();
    const user = await findStudent(req.params.id, cap);
    if (!user) return res.status(404).json({ status: 'error', message: 'Siswa tidak ditemukan.' });
    const id = Number(req.params.id);
    const [[progress]] = await db.execute('SELECT COUNT(*) AS completedSubchapters FROM student_subchapter_progress WHERE user_id = ? AND is_completed = 1', [id]);
    const [[completed]] = await db.execute(`SELECT COUNT(*) AS completedMaterials FROM chapters c WHERE EXISTS (SELECT 1 FROM subchapters s WHERE s.chapter_id=c.id) AND NOT EXISTS (SELECT 1 FROM subchapters s LEFT JOIN student_subchapter_progress p ON p.subchapter_id=s.id AND p.user_id=? AND p.is_completed=1 WHERE s.chapter_id=c.id AND p.id IS NULL)`, [id]);
    const [[challenge]] = await db.execute('SELECT COUNT(DISTINCT challenge_id) AS completedChallenges FROM challenge_attempts WHERE user_id = ? AND passed = 1', [id]);
    const [[quiz]] = await db.execute('SELECT COUNT(*) AS quizAttempts, COALESCE(AVG(score),0) AS averageQuizScore FROM quiz_attempts WHERE user_id = ?', [id]);
    const [history] = await db.execute('SELECT qa.id, qa.score, qa.passed, qa.attempt_number, qa.attempted_at, cq.title AS quizTitle, c.title AS chapterTitle FROM quiz_attempts qa JOIN chapter_quizzes cq ON cq.id=qa.quiz_id JOIN chapters c ON c.id=cq.chapter_id WHERE qa.user_id=? ORDER BY qa.attempted_at DESC LIMIT 30', [id]);
    return res.json({ status: 'success', user: normalize(user), learning: { completedMaterials: Number(completed.completedMaterials), completedSubchapters: Number(progress.completedSubchapters), completedChallenges: Number(challenge.completedChallenges), quizAttempts: Number(quiz.quizAttempts), averageQuizScore: Number(quiz.averageQuizScore) }, quizHistory: history, capabilities: cap });
  } catch (error) { return safeError(res, error, 'detail'); }
}

export async function updateUser(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  const body = req.body || {};
  const forbidden = Object.keys(body).filter((key) => !['name', 'email', 'username'].includes(key));
  if (forbidden.length) return res.status(400).json({ status: 'error', message: 'Field role, password, XP, dan status tidak dapat diubah melalui formulir profil.' });
  try {
    const cap = await getUserSchemaCapabilities();
    const current = await findStudent(req.params.id, cap);
    if (!current) return res.status(404).json({ status: 'error', message: 'Siswa tidak ditemukan.' });
    const sets = []; const params = [];
    if (Object.hasOwn(body, 'name')) { const value = String(body.name || '').trim(); if (!value || value.length > 100) return res.status(400).json({ status: 'error', message: 'Nama wajib diisi dan maksimal 100 karakter.' }); sets.push('name = ?'); params.push(value); }
    if (Object.hasOwn(body, 'email')) { const value = String(body.email || '').trim().toLowerCase(); if (!emailValid(value)) return res.status(400).json({ status: 'error', message: 'Format email tidak valid.' }); sets.push('email = ?'); params.push(value); }
    if (Object.hasOwn(body, 'username')) { if (!cap.username) return res.status(409).json({ status: 'error', message: migrationMessage }); const value = String(body.username || '').trim().toLowerCase(); if (!/^[a-z0-9._-]{3,50}$/.test(value)) return res.status(400).json({ status: 'error', message: 'Format username tidak valid.' }); sets.push('username = ?'); params.push(value); }
    if (!sets.length) return res.status(400).json({ status: 'error', message: 'Tidak ada perubahan yang dapat disimpan.' });
    await db.execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ? AND role = 'student'`, [...params, req.params.id]);
    return res.json({ status: 'success', message: 'Data siswa berhasil diperbarui.', user: normalize(await findStudent(req.params.id, cap)) });
  } catch (error) { if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ status: 'error', message: 'Email atau username sudah digunakan.' }); return safeError(res, error, 'update'); }
}

export async function updateUserStatus(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  if (typeof req.body?.isActive !== 'boolean') return res.status(400).json({ status: 'error', message: 'isActive harus bernilai boolean.' });
  try {
    const cap = await getUserSchemaCapabilities();
    if (!cap.status) return res.status(409).json({ status: 'error', message: migrationMessage });
    const [result] = await db.execute("UPDATE users SET is_active = ? WHERE id = ? AND role = 'student'", [req.body.isActive ? 1 : 0, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ status: 'error', message: 'Siswa tidak ditemukan.' });
    return res.json({ status: 'success', message: req.body.isActive ? 'Akun siswa diaktifkan.' : 'Akun siswa dinonaktifkan.', user: normalize(await findStudent(req.params.id, cap)) });
  } catch (error) { return safeError(res, error, 'status'); }
}

export async function getUserQuizHistory(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  try {
    const cap = await getUserSchemaCapabilities();
    if (!await findStudent(req.params.id, cap)) return res.status(404).json({ status: 'error', message: 'Siswa tidak ditemukan.' });
    const [items] = await db.execute('SELECT qa.id, qa.score, qa.passed, qa.attempt_number, qa.attempted_at, cq.title AS quizTitle, c.title AS chapterTitle FROM quiz_attempts qa JOIN chapter_quizzes cq ON cq.id=qa.quiz_id JOIN chapters c ON c.id=cq.chapter_id WHERE qa.user_id=? ORDER BY qa.attempted_at DESC LIMIT 100', [req.params.id]);
    return res.json({ status: 'success', items });
  } catch (error) { return safeError(res, error, 'quiz history'); }
}

export async function getUserActivity(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ status: 'error', message: 'ID pengguna tidak valid.' });
  try {
    const cap = await getUserSchemaCapabilities();
    if (!await findStudent(req.params.id, cap)) return res.status(404).json({ status: 'error', message: 'Siswa tidak ditemukan.' });
    const [items] = await db.execute(`SELECT * FROM (SELECT 'quiz' AS type, cq.title AS title, qa.score AS detail, qa.attempted_at AS occurredAt FROM quiz_attempts qa JOIN chapter_quizzes cq ON cq.id=qa.quiz_id WHERE qa.user_id=? UNION ALL SELECT 'challenge', ch.title, ca.score, ca.attempted_at FROM challenge_attempts ca JOIN challenges ch ON ch.id=ca.challenge_id WHERE ca.user_id=? UNION ALL SELECT 'subchapter', s.title, NULL, p.completed_at FROM student_subchapter_progress p JOIN subchapters s ON s.id=p.subchapter_id WHERE p.user_id=? AND p.is_completed=1 UNION ALL SELECT CONCAT('xp_', source_type), CONCAT(source_type, ' XP'), xp_amount, created_at FROM xp_transactions WHERE user_id=?) activity WHERE occurredAt IS NOT NULL ORDER BY occurredAt DESC LIMIT 100`, [req.params.id, req.params.id, req.params.id, req.params.id]);
    return res.json({ status: 'success', items });
  } catch (error) { return safeError(res, error, 'activity'); }
}
