import { randomUUID } from 'node:crypto';
import db from '../config/db.js';

const ok = (res, data = {}, status = 200) => res.status(status).json({ status: 'success', ...data });
const fail = (res, status, message) => res.status(status).json({ status: 'error', message });
const idOf = (value) => /^[1-9]\d*$/.test(String(value ?? '')) ? Number(value) : null;
const json = (value, fallback = null) => {
  if (value == null) return fallback;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return fallback; }
};
const answerKey = (value) => String(value ?? '').trim().toLowerCase();
const validStatus = new Set(['draft', 'published', 'archived']);
const validType = new Set(['single_select', 'multi_select', 'true_false']);

function normalizeQuestion(row, withAnswer = true) {
  const question = {
    id: Number(row.id), quizId: Number(row.quiz_id), materialId: row.material_id == null ? null : Number(row.material_id),
    questionType: row.question_type || 'single_select', prompt: row.question, options: json(row.options, []),
    explanation: row.explanation || '', points: Number(row.points ?? 1), imageUrl: row.image_url || '',
    imageCaption: row.image_caption || '', questionOrder: Number(row.question_order)
  };
  if (withAnswer) question.correctAnswer = row.correct_answer;
  return question;
}

function normalizeQuiz(row) {
  return {
    id: Number(row.id), chapterId: row.chapter_id == null ? null : Number(row.chapter_id),
    type: row.quiz_type || 'material', title: row.title, description: row.description || '',
    chapterTitle: row.chapter_title || null, passingScore: Number(row.passing_score ?? 70),
    xpReward: Number(row.xp_reward ?? 50), status: row.status || 'published',
    durationSeconds: row.duration_seconds == null ? null : Number(row.duration_seconds),
    maxAttempts: row.max_attempts == null ? null : Number(row.max_attempts), version: Number(row.version || 1),
    questionCount: Number(row.question_count || 0), attemptCount: Number(row.attempt_count || 0),
    createdAt: row.created_at, updatedAt: row.updated_at
  };
}

function validateQuestion(input, quiz) {
  const prompt = String(input.prompt ?? input.question ?? '').trim();
  const type = String(input.questionType ?? input.question_type ?? 'single_select');
  if (!prompt || prompt.length > 10000) return { error: 'Teks pertanyaan wajib diisi (maksimal 10.000 karakter).' };
  if (!validType.has(type)) return { error: 'Jenis soal tidak didukung.' };
  const options = input.options ?? (type === 'true_false' ? ['true', 'false'] : []);
  if (!Array.isArray(options) || options.length < 2 || options.length > 4) return { error: 'Soal harus memiliki 2 sampai 4 opsi jawaban.' };
  const correctAnswer = String(input.correctAnswer ?? input.correct_answer ?? '').trim();
  if (!correctAnswer) return { error: 'Kunci jawaban wajib dipilih.' };
  const optionValues = options.map((option) => typeof option === 'object' ? String(option.value ?? option.id ?? option.label ?? '') : String(option));
  if (type === 'true_false') {
    if (!['true', 'false'].includes(answerKey(correctAnswer)) || options.length !== 2) return { error: 'Soal benar/salah harus memiliki opsi true dan false.' };
  } else if (!optionValues.some((value) => answerKey(value) === answerKey(correctAnswer))) {
    return { error: 'Kunci jawaban harus cocok dengan salah satu nilai opsi.' };
  }
  const points = Number(input.points ?? 1);
  if (!Number.isFinite(points) || points <= 0 || points > 1000) return { error: 'Bobot soal harus lebih dari 0 dan maksimal 1.000.' };
  const materialId = quiz.quiz_type === 'final' ? idOf(input.materialId ?? input.material_id) : Number(quiz.chapter_id);
  if (quiz.quiz_type === 'final' && !materialId) return { error: 'Setiap soal Final Quiz harus dihubungkan ke materi.' };
  return {
    value: {
      prompt, type, options: type === 'true_false' ? [{ value: 'true', label: 'Benar' }, { value: 'false', label: 'Salah' }] : options,
      correctAnswer, points, materialId,
      explanation: String(input.explanation ?? '').trim().slice(0, 20000),
      imageUrl: String(input.imageUrl ?? '').trim().slice(0, 500),
      imageCaption: String(input.imageCaption ?? '').trim().slice(0, 255)
    }
  };
}

async function loadQuiz(quizId, executor = db, lock = false) {
  const [rows] = await executor.execute(
    `SELECT q.*, c.title AS chapter_title FROM chapter_quizzes q LEFT JOIN chapters c ON c.id=q.chapter_id WHERE q.id=? ${lock ? 'FOR UPDATE' : ''}`,
    [quizId]
  );
  return rows[0] || null;
}

async function getQuestionRows(quizId, executor = db) {
  const [rows] = await executor.execute(
    `SELECT qq.*, c.title AS material_title FROM quiz_questions qq LEFT JOIN chapters c ON c.id=qq.material_id WHERE qq.quiz_id=? ORDER BY qq.question_order,qq.id`,
    [quizId]
  );
  return rows;
}

async function isAllowedQuestionImage(value) {
  if (!value) return true;
  if (/^https:\/\//i.test(value)) return true;
  if (/^\/assets\/[a-z0-9/_-]+\.[a-z0-9]{2,5}$/i.test(value)) return true;
  if (!/^\/media\/materials\/[a-f0-9-]+\.(?:png|jpe?g|webp)$/i.test(value)) return false;
  const [rows] = await db.execute("SELECT id FROM material_media WHERE public_path=? AND media_type='image' LIMIT 1", [value]);
  return rows.length > 0;
}

async function archiveCurrentVersion(connection, quiz) {
  await connection.execute(
    `INSERT IGNORE INTO quiz_question_versions (quiz_id,version,question_id,material_id,question_type,question,options,correct_answer,explanation,points,image_url,image_caption,question_order)
     SELECT quiz_id,?,id,material_id,question_type,question,options,correct_answer,explanation,points,image_url,image_caption,question_order FROM quiz_questions WHERE quiz_id=?`,
    [quiz.version, quiz.id]
  );
  await connection.execute('UPDATE chapter_quizzes SET version=version+1 WHERE id=?', [quiz.id]);
}

export async function listQuizzes(req, res, next) {
  try {
    const where = [];
    const values = [];
    const search = String(req.query.search || '').trim().slice(0, 120);
    if (search) { where.push('q.title LIKE ?'); values.push(`%${search}%`); }
    if (['material', 'final'].includes(req.query.type)) { where.push('q.quiz_type=?'); values.push(req.query.type); }
    if (validStatus.has(req.query.status)) { where.push('q.status=?'); values.push(req.query.status); }
    const chapterId = req.query.chapterId ? idOf(req.query.chapterId) : null;
    if (req.query.chapterId && !chapterId) return fail(res, 400, 'Filter materi tidak valid.');
    if (chapterId) { where.push('(q.chapter_id=? OR EXISTS (SELECT 1 FROM quiz_questions qf WHERE qf.quiz_id=q.id AND qf.material_id=?))'); values.push(chapterId, chapterId); }
    const sort = ({ title: 'q.title', created: 'q.created_at', updated: 'q.updated_at', questions: 'question_count' })[req.query.sort] || 'q.updated_at';
    const direction = req.query.direction === 'asc' ? 'ASC' : 'DESC';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
    const offset = (page - 1) * limit;
    const [rows] = await db.execute(
      `SELECT q.*,c.title chapter_title,(SELECT COUNT(*) FROM quiz_questions qq WHERE qq.quiz_id=q.id) question_count,(SELECT COUNT(*) FROM quiz_attempts qa WHERE qa.quiz_id=q.id) attempt_count FROM chapter_quizzes q LEFT JOIN chapters c ON c.id=q.chapter_id ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${sort} ${direction},q.id DESC LIMIT ? OFFSET ?`, [...values, limit, offset]
    );
    const [[stats]] = await db.execute(`SELECT COUNT(*) total,SUM(status='published') published,SUM(status='draft') draft,(SELECT COUNT(*) FROM quiz_questions) questions,(SELECT COUNT(*) FROM quiz_attempts) attempts FROM chapter_quizzes`);
    const [[count]] = await db.execute(`SELECT COUNT(*) total FROM chapter_quizzes q ${where.length ? `WHERE ${where.join(' AND ')}` : ''}`, values);
    const [chapters] = await db.execute('SELECT id,title FROM chapters ORDER BY chapter_order,id');
    return ok(res, { quizzes: rows.map(normalizeQuiz), chapters, stats: Object.fromEntries(Object.entries(stats).map(([key, value]) => [key, Number(value || 0)])), page, limit, total: Number(count.total) });
  } catch (error) { return next(error); }
}

export async function getQuiz(req, res, next) {
  try {
    const quizId = idOf(req.params.id);
    if (!quizId) return fail(res, 400, 'ID quiz tidak valid.');
    const quiz = await loadQuiz(quizId);
    if (!quiz) return fail(res, 404, 'Quiz tidak ditemukan.');
    const [questions] = await db.execute('SELECT qq.*,c.title material_title FROM quiz_questions qq LEFT JOIN chapters c ON c.id=qq.material_id WHERE qq.quiz_id=? ORDER BY qq.question_order,qq.id', [quizId]);
    const [chapters] = await db.execute('SELECT id,title FROM chapters ORDER BY chapter_order,id');
    return ok(res, { quiz: normalizeQuiz(quiz), questions: questions.map((row) => ({ ...normalizeQuestion(row), materialTitle: row.material_title })), chapters });
  } catch (error) { return next(error); }
}

export async function createQuiz(req, res, next) {
  try {
    const title = String(req.body?.title || '').trim();
    const type = req.body?.type;
    const chapterId = req.body?.chapterId == null || req.body.chapterId === '' ? null : idOf(req.body.chapterId);
    if (!title || title.length > 150) return fail(res, 400, 'Nama quiz wajib diisi dan maksimal 150 karakter.');
    if (!['material', 'final'].includes(type)) return fail(res, 400, 'Jenis quiz tidak valid.');
    if (type === 'material' && !chapterId) return fail(res, 400, 'Quiz per materi harus memiliki materi terkait.');
    if (type === 'final' && chapterId) return fail(res, 400, 'Final Quiz menggabungkan beberapa materi; pilih materi pada setiap soal.');
    if (chapterId) { const [chapters] = await db.execute('SELECT id FROM chapters WHERE id=?', [chapterId]); if (!chapters.length) return fail(res, 400, 'Materi tidak ditemukan.'); }
    const duration = req.body.durationSeconds == null || req.body.durationSeconds === '' ? null : Number(req.body.durationSeconds);
    const maxAttempts = req.body.maxAttempts == null || req.body.maxAttempts === '' ? null : Number(req.body.maxAttempts);
    const passing = Number(req.body.passingScore ?? 70); const xp = Number(req.body.xpReward ?? 50);
    if (duration !== null && (!Number.isInteger(duration) || duration < 60 || duration > 86400)) return fail(res, 400, 'Durasi harus 60–86.400 detik atau kosong.');
    if (maxAttempts !== null && (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 100)) return fail(res, 400, 'Batas percobaan harus 1–100 atau kosong.');
    if (!Number.isInteger(passing) || passing < 0 || passing > 100 || !Number.isInteger(xp) || xp < 0 || xp > 10000) return fail(res, 400, 'Passing grade atau XP tidak valid.');
    const status = req.body.status === 'published' ? 'draft' : (validStatus.has(req.body.status) ? req.body.status : 'draft');
    const [result] = await db.execute('INSERT INTO chapter_quizzes (chapter_id,quiz_type,title,description,passing_score,xp_reward,status,duration_seconds,max_attempts) VALUES (?,?,?,?,?,?,?,?,?)', [chapterId, type, title, String(req.body.description || '').slice(0, 10000), passing, xp, status, duration, maxAttempts]);
    return ok(res, { id: Number(result.insertId), message: 'Quiz berhasil dibuat sebagai draft.' }, 201);
  } catch (error) { return next(error); }
}

export async function updateQuiz(req, res, next) {
  try {
    const quizId = idOf(req.params.id); if (!quizId) return fail(res, 400, 'ID quiz tidak valid.');
    const current = await loadQuiz(quizId); if (!current) return fail(res, 404, 'Quiz tidak ditemukan.');
    const title = String(req.body?.title ?? current.title).trim();
    const description = String(req.body?.description ?? current.description ?? '').slice(0, 10000);
    const passing = Number(req.body?.passingScore ?? current.passing_score); const xp = Number(req.body?.xpReward ?? current.xp_reward);
    const duration = req.body?.durationSeconds === undefined ? current.duration_seconds : req.body.durationSeconds === '' || req.body.durationSeconds == null ? null : Number(req.body.durationSeconds);
    const maxAttempts = req.body?.maxAttempts === undefined ? current.max_attempts : req.body.maxAttempts === '' || req.body.maxAttempts == null ? null : Number(req.body.maxAttempts);
    if (!title || title.length > 150) return fail(res, 400, 'Nama quiz wajib diisi dan maksimal 150 karakter.');
    if (!Number.isInteger(passing) || passing < 0 || passing > 100 || !Number.isInteger(xp) || xp < 0 || xp > 10000) return fail(res, 400, 'Passing grade atau XP tidak valid.');
    if (duration !== null && (!Number.isInteger(duration) || duration < 60 || duration > 86400)) return fail(res, 400, 'Durasi harus 60–86.400 detik atau kosong.');
    if (maxAttempts !== null && (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 100)) return fail(res, 400, 'Batas percobaan harus 1–100 atau kosong.');
    const [[activeSessions]] = await db.execute("SELECT COUNT(*) n FROM quiz_attempt_sessions WHERE quiz_id=? AND status='started' AND (expires_at IS NULL OR expires_at>CURRENT_TIMESTAMP)", [quizId]);
    const activeScoringChanged = passing !== Number(current.passing_score) || xp !== Number(current.xp_reward) || duration !== (current.duration_seconds == null ? null : Number(current.duration_seconds)) || maxAttempts !== (current.max_attempts == null ? null : Number(current.max_attempts));
    if (Number(activeSessions.n) && activeScoringChanged) return fail(res, 409, 'Aturan skor, XP, durasi, dan batas attempt tidak dapat berubah selama ada sesi aktif.');
    await db.execute('UPDATE chapter_quizzes SET title=?,description=?,passing_score=?,xp_reward=?,duration_seconds=?,max_attempts=? WHERE id=?', [title, description, passing, xp, duration, maxAttempts, quizId]);
    return ok(res, { message: 'Pengaturan quiz berhasil disimpan.' });
  } catch (error) { return next(error); }
}

async function saveQuestion(req, res, next, update) {
  let connection;
  try {
    const quizId = idOf(req.params.id); if (!quizId) return fail(res, 400, 'ID quiz tidak valid.');
    const current = await loadQuiz(quizId); if (!current) return fail(res, 404, 'Quiz tidak ditemukan.');
    if (current.status === 'archived') return fail(res, 409, 'Quiz yang diarsipkan tidak dapat diubah.');
    const value = validateQuestion(req.body || {}, current); if (value.error) return fail(res, 400, value.error);
    if (!await isAllowedQuestionImage(value.value.imageUrl)) return fail(res, 400, 'Gambar harus berupa HTTPS, asset aplikasi, atau media gambar yang terunggah di SciQuest.');
    const questionId = update ? idOf(req.params.questionId) : null;
    if (update && !questionId) return fail(res, 400, 'ID pertanyaan tidak valid.');
    if (update) { const [found] = await db.execute('SELECT id FROM quiz_questions WHERE id=? AND quiz_id=?', [questionId, quizId]); if (!found.length) return fail(res, 404, 'Pertanyaan tidak ditemukan pada quiz ini.'); }
    connection = await db.getConnection(); await connection.beginTransaction();
    await archiveCurrentVersion(connection, current);
    let questionResult;
    if (update) {
      await connection.execute('UPDATE quiz_questions SET material_id=?,question_type=?,question=?,options=?,correct_answer=?,explanation=?,points=?,image_url=?,image_caption=? WHERE id=? AND quiz_id=?', [value.value.materialId, value.value.type, value.value.prompt, JSON.stringify(value.value.options), value.value.correctAnswer, value.value.explanation, value.value.points, value.value.imageUrl || null, value.value.imageCaption || null, questionId, quizId]);
      questionResult = questionId;
    } else {
      const [count] = await connection.execute('SELECT COUNT(*) n FROM quiz_questions WHERE quiz_id=?', [quizId]);
      const [result] = await connection.execute('INSERT INTO quiz_questions (quiz_id,material_id,question_type,question,options,correct_answer,explanation,points,image_url,image_caption,question_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)', [quizId, value.value.materialId, value.value.type, value.value.prompt, JSON.stringify(value.value.options), value.value.correctAnswer, value.value.explanation, value.value.points, value.value.imageUrl || null, value.value.imageCaption || null, Number(count[0].n) + 1]);
      questionResult = Number(result.insertId);
    }
    await connection.execute("UPDATE chapter_quizzes SET status='draft' WHERE id=? AND status='published'", [quizId]);
    await connection.commit();
    return ok(res, { id: questionResult, message: update ? 'Pertanyaan berhasil diperbarui. Versi sebelumnya tersimpan untuk riwayat.' : 'Pertanyaan berhasil ditambahkan.' }, update ? 200 : 201);
  } catch (error) { if (connection) await connection.rollback(); return next(error); }
  finally { connection?.release(); }
}

export const createQuestion = (req, res, next) => saveQuestion(req, res, next, false);
export const updateQuestion = (req, res, next) => saveQuestion(req, res, next, true);

export async function deleteQuestion(req, res, next) {
  let connection;
  try {
    const quizId = idOf(req.params.id); const questionId = idOf(req.params.questionId);
    if (!quizId || !questionId) return fail(res, 400, 'ID quiz atau pertanyaan tidak valid.');
    const quiz = await loadQuiz(quizId); if (!quiz) return fail(res, 404, 'Quiz tidak ditemukan.');
    const [found] = await db.execute('SELECT id FROM quiz_questions WHERE id=? AND quiz_id=?', [questionId, quizId]);
    if (!found.length) return fail(res, 404, 'Pertanyaan tidak ditemukan pada quiz ini.');
    connection = await db.getConnection(); await connection.beginTransaction(); await archiveCurrentVersion(connection, quiz);
    await connection.execute('DELETE FROM quiz_questions WHERE id=? AND quiz_id=?', [questionId, quizId]);
    await connection.execute('UPDATE chapter_quizzes SET status=IF(status=\'published\',\'draft\',status) WHERE id=?', [quizId]);
    await connection.commit(); return ok(res, { message: 'Pertanyaan dihapus dari versi aktif; histori versi dan attempt tetap tersimpan.' });
  } catch (error) { if (connection) await connection.rollback(); return next(error); }
  finally { connection?.release(); }
}

export async function reorderQuestions(req, res, next) {
  let connection;
  try {
    const quizId = idOf(req.params.id); const ids = req.body?.questionIds;
    if (!quizId || !Array.isArray(ids) || ids.some((id) => !idOf(id)) || new Set(ids.map(Number)).size !== ids.length) return fail(res, 400, 'Urutan pertanyaan tidak valid.');
    const quiz = await loadQuiz(quizId); if (!quiz) return fail(res, 404, 'Quiz tidak ditemukan.');
    const rows = await getQuestionRows(quizId); if (rows.length !== ids.length || rows.some((row) => !ids.map(Number).includes(Number(row.id)))) return fail(res, 400, 'Urutan harus memuat semua pertanyaan quiz tepat satu kali.');
    connection = await db.getConnection(); await connection.beginTransaction(); await archiveCurrentVersion(connection, quiz);
    for (let index=0; index<ids.length; index++) await connection.execute('UPDATE quiz_questions SET question_order=? WHERE id=? AND quiz_id=?', [index+1, Number(ids[index]), quizId]);
    await connection.execute('UPDATE chapter_quizzes SET status=IF(status=\'published\',\'draft\',status) WHERE id=?', [quizId]);
    await connection.commit(); return ok(res, { message: 'Urutan soal disimpan.' });
  } catch (error) { if (connection) await connection.rollback(); return next(error); }
  finally { connection?.release(); }
}

export async function publishQuiz(req, res, next) {
  try {
    const quizId=idOf(req.params.id); const status=req.body?.status;
    if (!quizId || !validStatus.has(status)) return fail(res,400,'Status quiz tidak valid.');
    const quiz=await loadQuiz(quizId); if(!quiz)return fail(res,404,'Quiz tidak ditemukan.');
    if(status==='published') {
      const questions=await getQuestionRows(quizId);
      if(quiz.quiz_type==='final' && questions.length!==12)return fail(res,400,`Final Quiz harus memiliki tepat 12 soal sebelum diterbitkan (saat ini ${questions.length}).`);
      if(quiz.quiz_type==='material' && !quiz.chapter_id)return fail(res,400,'Quiz per materi harus memiliki materi terkait.');
      if(!questions.length)return fail(res,400,'Tambahkan pertanyaan sebelum menerbitkan quiz.');
      const chapters=await db.execute('SELECT id FROM chapters ORDER BY chapter_order,id');
      const required=new Set(chapters[0].map(row=>Number(row.id)));
      for(const question of questions){if(!question.question.trim()||!question.correct_answer||!Array.isArray(json(question.options,[]))||json(question.options,[]).length<2||Number(question.points)<=0)return fail(res,400,`Soal urutan ${question.question_order} belum lengkap.`);}
      if(quiz.quiz_type==='final'){
        const covered=new Set(questions.map(q=>Number(q.material_id)).filter(Boolean));
        const missing=[...required].filter(id=>!covered.has(id));
        if(missing.length)return fail(res,400,'Final Quiz harus mencakup ketiga materi utama.');
      }
    }
    await db.execute('UPDATE chapter_quizzes SET status=? WHERE id=?',[status,quizId]);
    return ok(res,{message:status==='published'?'Quiz berhasil diterbitkan.':status==='archived'?'Quiz diarsipkan; histori pengerjaan tetap tersedia.':'Quiz disimpan sebagai draft.'});
  }catch(error){return next(error);}
}

export async function previewQuiz(req,res,next){
  try{const quizId=idOf(req.params.id);if(!quizId)return fail(res,400,'ID quiz tidak valid.');const quiz=await loadQuiz(quizId);if(!quiz)return fail(res,404,'Quiz tidak ditemukan.');const questions=await getQuestionRows(quizId);return ok(res,{quiz:normalizeQuiz(quiz),questions:questions.map(row=>({...normalizeQuestion(row),materialTitle:row.material_title}))});}catch(error){return next(error);}
}

export async function listAttempts(req,res,next){
  try {
    const quizId=idOf(req.params.id); if(!quizId)return fail(res,400,'ID quiz tidak valid.');
    const quiz=await loadQuiz(quizId); if(!quiz)return fail(res,404,'Quiz tidak ditemukan.');
    const page=Math.max(1,Number(req.query.page)||1);const limit=Math.min(50,Math.max(1,Number(req.query.limit)||20));const offset=(page-1)*limit;
    const where=['qa.quiz_id=?'];const values=[quizId];const search=String(req.query.search||'').trim().slice(0,100);
    if(search){where.push('(u.name LIKE ? OR u.email LIKE ?)');values.push(`%${search}%`,`%${search}%`);}
    if(req.query.from){where.push('qa.attempted_at>=?');values.push(`${req.query.from} 00:00:00`);}
    if(req.query.to){where.push('qa.attempted_at<=?');values.push(`${req.query.to} 23:59:59`);}
    const scoreMin=req.query.scoreMin==null?'':String(req.query.scoreMin);if(scoreMin!==''&&Number.isFinite(Number(scoreMin))){where.push('qa.score>=?');values.push(Number(scoreMin));}
    const [rows]=await db.execute(`SELECT qa.id,qa.quiz_id,qa.quiz_version,qa.user_id,qa.attempt_number,qa.score,qa.passed,qa.attempted_at,u.name,u.email,TIMESTAMPDIFF(SECOND,qs.started_at,qa.attempted_at) duration_seconds FROM quiz_attempts qa INNER JOIN users u ON u.id=qa.user_id LEFT JOIN quiz_attempt_sessions qs ON qs.attempt_id=qa.id WHERE ${where.join(' AND ')} ORDER BY qa.attempted_at DESC,qa.id DESC LIMIT ? OFFSET ?`,[...values,limit,offset]);
    const [[count]]=await db.execute(`SELECT COUNT(*) total FROM quiz_attempts qa INNER JOIN users u ON u.id=qa.user_id WHERE ${where.join(' AND ')}`,values);
    return ok(res,{quiz:normalizeQuiz(quiz),attempts:rows.map(row=>({id:Number(row.id),quizId:Number(row.quiz_id),quizVersion:Number(row.quiz_version||1),userId:Number(row.user_id),studentName:row.name,email:row.email,attemptNumber:Number(row.attempt_number),score:Number(row.score),passed:Number(row.passed)===1,attemptedAt:row.attempted_at,durationSeconds:row.duration_seconds==null?null:Number(row.duration_seconds)})),page,limit,total:Number(count.total)});
  }catch(error){return next(error);}
}

export async function getAttempt(req,res,next){
  try {
    const quizId=idOf(req.params.id);const attemptId=idOf(req.params.attemptId);if(!quizId||!attemptId)return fail(res,400,'ID quiz atau attempt tidak valid.');
    const [rows]=await db.execute('SELECT qa.*,u.name,u.email,TIMESTAMPDIFF(SECOND,qs.started_at,qa.attempted_at) duration_seconds FROM quiz_attempts qa INNER JOIN users u ON u.id=qa.user_id LEFT JOIN quiz_attempt_sessions qs ON qs.attempt_id=qa.id WHERE qa.id=? AND qa.quiz_id=?',[attemptId,quizId]);
    if(!rows.length)return fail(res,404,'Riwayat attempt tidak ditemukan.');const attempt=rows[0];const version=Number(attempt.quiz_version||1);const quiz=await loadQuiz(quizId);
    const questions=version===Number(quiz.version)?await getQuestionRows(quizId):await db.execute('SELECT qv.*,c.title material_title FROM quiz_question_versions qv LEFT JOIN chapters c ON c.id=qv.material_id WHERE qv.quiz_id=? AND qv.version=? ORDER BY qv.question_order,qv.question_id',[quizId,version]).then(([data])=>data.map(row=>({...row,id:row.question_id,quiz_id:row.quiz_id})));
    const answers=json(attempt.answers,[]);const answerMap=new Map((Array.isArray(answers)?answers:[]).map(entry=>[Number(entry.questionId),entry]));const review=questions.map(row=>{const answer=answerMap.get(Number(row.id));return {...normalizeQuestion(row),studentAnswer:answer?.answer??null,isCorrect:answer?.isCorrect??null,isAnswered:answer?.isAnswered??false,earnedPoints:answer?.isCorrect?Number(row.points??1):0,materialTitle:row.material_title||null};});
    return ok(res,{attempt:{id:Number(attempt.id),quizId,quizVersion:version,student:{id:Number(attempt.user_id),name:attempt.name,email:attempt.email},attemptNumber:Number(attempt.attempt_number),score:Number(attempt.score),passed:Number(attempt.passed)===1,attemptedAt:attempt.attempted_at,durationSeconds:attempt.duration_seconds==null?null:Number(attempt.duration_seconds),questions:review}});
  }catch(error){return next(error);}
}

export async function archiveQuiz(req,res,next){req.body={...(req.body||{}),status:'archived'};return publishQuiz(req,res,next);}
