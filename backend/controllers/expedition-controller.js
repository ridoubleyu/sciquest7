import db from '../config/db.js';
import { normalizeExpeditionSave } from '../services/expedition-save.js';

export async function getExpeditionSave(req, res, next) {
  try {
    const userId = Number(req.user?.id);
    if (!Number.isInteger(userId) || userId <= 0) return res.status(401).json({ status: 'error', message: 'Identitas siswa tidak valid.' });
    const [rows] = await db.execute('SELECT state_payload,version,updated_at,completed_at FROM student_expedition_saves WHERE user_id=?', [userId]);
    if (!rows.length) return res.json({ status: 'success', save: null });
    const state = typeof rows[0].state_payload === 'string' ? JSON.parse(rows[0].state_payload) : rows[0].state_payload;
    return res.json({ status: 'success', save: { state, version: Number(rows[0].version), updatedAt: rows[0].updated_at, completedAt: rows[0].completed_at } });
  } catch (error) { return next(error); }
}

export async function putExpeditionSave(req, res, next) {
  try {
    const userId = Number(req.user?.id);
    if (!Number.isInteger(userId) || userId <= 0) return res.status(401).json({ status: 'error', message: 'Identitas siswa tidak valid.' });
    const normalized = normalizeExpeditionSave(req.body?.state);
    if (normalized.error) return res.status(400).json({ status: 'error', message: normalized.error });
    const [[existing]] = await db.execute('SELECT completed_at FROM student_expedition_saves WHERE user_id=?', [userId]);
    if (existing?.completed_at) {
      normalized.value.ecoComplete = true;
      normalized.value.ecoEvidence = { cleanupKit: true, trashCollected: true, seedlingCollected: true, riverRestored: true };
      normalized.value.achievements = [...new Set([...normalized.value.achievements, 'habitat-restorer'])];
    }
    const payload = JSON.stringify(normalized.value);
    if (Buffer.byteLength(payload, 'utf8') > 32_768) return res.status(413).json({ status: 'error', message: 'Save ekspedisi terlalu besar.' });
    await db.execute(`INSERT INTO student_expedition_saves(user_id,state_payload,version)
      VALUES(?,?,1) ON DUPLICATE KEY UPDATE state_payload=VALUES(state_payload),version=version+1,updated_at=CURRENT_TIMESTAMP`, [userId, payload]);
    const [[row]] = await db.execute('SELECT version,updated_at,completed_at FROM student_expedition_saves WHERE user_id=?', [userId]);
    return res.json({ status: 'success', save: { state: normalized.value, version: Number(row.version), updatedAt: row.updated_at, completedAt: row.completed_at } });
  } catch (error) { return next(error); }
}

export async function completeExpedition(req, res, next) {
  let connection;
  try {
    const userId = Number(req.user?.id);
    if (!Number.isInteger(userId) || userId <= 0) return res.status(401).json({ status: 'error', message: 'Identitas siswa tidak valid.' });
    connection = await db.getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT state_payload,completed_at FROM student_expedition_saves WHERE user_id=? FOR UPDATE', [userId]);
    if (!rows.length) { await connection.rollback(); return res.status(409).json({ status: 'error', message: 'Progress ekspedisi belum tersimpan.' }); }
    const stored = typeof rows[0].state_payload === 'string' ? JSON.parse(rows[0].state_payload) : rows[0].state_payload;
    const normalized = normalizeExpeditionSave(stored);
    if (!normalized.value?.ecoComplete) { await connection.rollback(); return res.status(409).json({ status: 'error', message: 'Syarat penyelesaian ekspedisi belum terpenuhi.' }); }
    const alreadyCompleted = Boolean(rows[0].completed_at);
    if (!alreadyCompleted) await connection.execute('UPDATE student_expedition_saves SET completed_at=CURRENT_TIMESTAMP WHERE user_id=? AND completed_at IS NULL', [userId]);
    const [[saved]] = await connection.execute('SELECT completed_at FROM student_expedition_saves WHERE user_id=?', [userId]);
    await connection.commit();
    return res.json({ status: 'success', completion: { verified: true, alreadyCompleted, completedAt: saved.completed_at, xpAwarded: 0, badgeAwarded: false } });
  } catch (error) {
    if (connection) await connection.rollback().catch(() => {});
    return next(error);
  } finally { connection?.release(); }
}
