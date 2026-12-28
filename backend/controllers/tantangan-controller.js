
import db from '../config/db.js';
import { getChallengeSchemaCapabilities, getChallengeSchemaSelect, getPublishedChallengeWhere } from '../services/challenge-schema-capabilities.js';
import { checkMissionAccess, calculateStars, recordMissionResult, evaluateProgressRewards } from '../services/adventure-progression.js';
import { readChallengeConfiguration, publicGameConfiguration } from '../services/game-configuration-service.js';
import { gradeGameAnswer } from '../services/game-type-registry.js';

// =========================================================
// SCIQUEST 7 — TANTANGAN CONTROLLER
// File: backend/controllers/tantangan-controller.js
// =========================================================
//
// Tabel database:
// 1. challenges
// 2. challenge_questions
// 3. challenge_attempts
// 4. xp_transactions
// 5. users
//
// Operasi:
// GET  /api/subchapters/:id/challenge
// GET  /api/challenges/:id
// GET  /api/challenges/:id/questions
// POST /api/challenges/:id/attempts
// GET  /api/challenges/:id/attempts
//
// =========================================================


// =========================================================
// 1. RESPONSE HELPERS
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

function sendError(res, statusCode, message) {
  return res.status(statusCode).json({
    status: 'error',
    message
  });
}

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
// 2. JSON HELPERS
// =========================================================

function parseJSON(value, fallback = null) {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  if (typeof value === 'object') {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}


// =========================================================
// 3. ANSWER NORMALIZATION
// =========================================================

/**
 * Menyamakan format jawaban untuk proses penilaian.
 *
 * Mendukung:
 * - Jawaban string, misalnya "A".
 * - Jawaban teks.
 * - Jawaban pilihan ganda kompleks berupa array.
 *
 * Jika correct_answer disimpan sebagai JSON array,
 * array juga dibandingkan tanpa memperhatikan urutan.
 */

function normalizeAnswer(value, gameType = '') {
  let answer = value;

  if (typeof answer === 'string') {
    const trimmed = answer.trim();

    if (!trimmed) return null;

    // Mendukung correct_answer berbentuk JSON array.
    try {
      const parsed = JSON.parse(trimmed);

    if (Array.isArray(parsed) || (parsed && typeof parsed === 'object')) {
        answer = parsed;
      } else {
        answer = trimmed;
      }
    } catch {
      answer = trimmed;
    }
  }

  if (Array.isArray(answer)) {
    if (
      answer.length === 0 ||
      answer.some((item) => (
        item === null ||
        item === undefined ||
        String(item).trim() === ''
      ))
    ) {
      return null;
    }

    const normalized = answer.map((item) => String(item).trim().toLowerCase());
    return JSON.stringify(gameType === 'sequence_mission' ? normalized : normalized.sort());
  }

  if (answer && typeof answer === 'object') {
    const normalized = Object.fromEntries(Object.entries(answer).map(([key, item]) => [String(key).trim().toLowerCase(), String(item).trim().toLowerCase()]).sort(([a], [b]) => a.localeCompare(b)));
    return JSON.stringify(normalized);
  }

  if (
    typeof answer === 'number' ||
    typeof answer === 'boolean'
  ) {
    return String(answer).toLowerCase();
  }

  if (typeof answer !== 'string') {
    return null;
  }

  return answer.trim().toLowerCase();
}

function parseStructuredValue(value){if(value&&typeof value==='object')return value;if(typeof value==='string'){try{return JSON.parse(value)}catch{return null}}return null}
function gradeUnits(gameType,submitted,correct){
  const expected=parseStructuredValue(correct),answer=parseStructuredValue(submitted);
  if(['science_sorting','memory_match'].includes(gameType)&&expected&&answer&&!Array.isArray(expected)&&!Array.isArray(answer)){
    const keys=Object.keys(expected);return {correct:keys.filter((key)=>String(answer[key]??'').trim().toLowerCase()===String(expected[key]??'').trim().toLowerCase()).length,total:keys.length};
  }
  if(gameType==='sequence_mission'&&Array.isArray(expected)&&Array.isArray(answer))return {correct:expected.filter((value,index)=>String(answer[index])===String(value)).length,total:expected.length};
  return {correct:normalizeAnswer(submitted,gameType)===normalizeAnswer(correct,gameType)?1:0,total:1};
}


// =========================================================
// 4. VALIDATE SUBMITTED ANSWERS
// =========================================================

function validateSubmittedAnswers(answers) {
  if (!Array.isArray(answers)) {
    return {
      valid: false,
      message: 'Jawaban harus berupa array.'
    };
  }

  if (answers.length === 0) {
    return {
      valid: false,
      message: 'Minimal harus ada satu jawaban.'
    };
  }

  const normalizedAnswers = [];
  const questionIds = new Set();

  for (let index = 0; index < answers.length; index++) {
    const item = answers[index];

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return {
        valid: false,
        message: `Jawaban nomor ${index + 1} tidak valid.`
      };
    }

    const questionId = validateId(
      item.questionId ?? item.question_id
    );

    if (!questionId) {
      return {
        valid: false,
        message: `ID pertanyaan nomor ${index + 1} tidak valid.`
      };
    }

    if (questionIds.has(questionId)) {
      return {
        valid: false,
        message: 'Terdapat ID pertanyaan yang duplikat.'
      };
    }

    const answer = normalizeAnswer(item.answer);

    if (answer === null) {
      return {
        valid: false,
        message: `Jawaban nomor ${index + 1} belum diisi atau tidak valid.`
      };
    }

    questionIds.add(questionId);

    normalizedAnswers.push({
      questionId,
      originalAnswer: item.answer,
      normalizedAnswer: answer
    });
  }

  return {
    valid: true,
    answers: normalizedAnswers
  };
}


// =========================================================
// 5. NORMALIZE CHALLENGE
// =========================================================

function normalizeChallenge(challenge) {
  return {
    id: Number(challenge.id),

    subchapterId: Number(
      challenge.subchapter_id
    ),

    title: challenge.title,

    passingScore: Number(
      challenge.passing_score
    ),

    xpReward: Number(
      challenge.xp_reward
    ),
    description: challenge.description || '',
    type: challenge.challenge_type || 'multiple_choice',
    challengeOrder: Number(challenge.challenge_order || 1)
  };
}


// =========================================================
// 6. GET CHALLENGE BY SUBCHAPTER
// =========================================================

/**
 * GET /api/subchapters/:id/challenge
 *
 * Mengambil tantangan berdasarkan subbab.
 *
 * Tabel:
 * challenges
 *
 * Relasi:
 * challenges.subchapter_id -> subchapters.id
 */

export async function getChallengeBySubchapterId(
  req,
  res,
  next
) {
  try {
    const subchapterId = validateId(
      req.params.id
    );

    if (!subchapterId) {
      return sendError(
        res,
        400,
        'ID subbab tidak valid.'
      );
    }

    const schema = await getChallengeSchemaCapabilities();
    const [rows] = await db.execute(
      `SELECT ${getChallengeSchemaSelect(schema)}
       FROM challenges
       WHERE subchapter_id = ?${getPublishedChallengeWhere(schema)}
       ORDER BY ${schema.challengeOrder ? 'challenge_order,' : ''} id`,
      [subchapterId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan untuk subbab ini belum tersedia.'
      );
    }

    return sendSuccess(
      res,
      'Tantangan berhasil ditemukan.',
      {
        challenge: rows[0] ? normalizeChallenge(rows[0]) : null,
        challenges: rows.map(normalizeChallenge)
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE BY SUBCHAPTER ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 7. GET CHALLENGE BY ID
// =========================================================

/**
 * GET /api/challenges/:id
 *
 * Mengambil informasi detail tantangan.
 */

export async function getChallengeById(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const schema = await getChallengeSchemaCapabilities();
    const [rows] = await db.execute(
      `SELECT ${getChallengeSchemaSelect(schema)}
       FROM challenges
       WHERE id = ?${getPublishedChallengeWhere(schema)}
       LIMIT 1`,
      [challengeId]
    );

    if (rows.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    return sendSuccess(
      res,
      'Detail tantangan berhasil diambil.',
      {
        challenge: normalizeChallenge(rows[0])
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE ERROR]',
      error.message
    );

    return next(error);
  }
}


// =========================================================
// 8. GET CHALLENGE QUESTIONS
// =========================================================

/**
 * GET /api/challenges/:id/questions
 *
 * Mengambil soal dan pilihan jawaban.
 *
 * PERHATIAN:
 * correct_answer tidak boleh dikirimkan ke frontend.
 */

export async function getChallengeQuestions(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const schema = await getChallengeSchemaCapabilities();
    const [challenges] = await db.execute(
      `SELECT id FROM challenges
       WHERE id = ?${getPublishedChallengeWhere(schema)}
       LIMIT 1`,
      [challengeId]
    );

    if (challenges.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    let configuration;
    if(req.params.sessionId){
      const sessionId=validateId(req.params.sessionId),userId=validateId(req.user?.id);if(!sessionId||!userId)return sendError(res,400,'Sesi gameplay tidak valid.');
      const [[row]]=await db.execute("SELECT v.id,v.version_number,v.game_type,v.config_payload FROM challenge_game_sessions s JOIN challenge_configuration_versions v ON v.id=s.configuration_version_id WHERE s.id=? AND s.challenge_id=? AND s.user_id=? AND s.status='in_progress'",[sessionId,challengeId,userId]);
      if(!row)return sendError(res,404,'Sesi gameplay tidak ditemukan.');const payload=parseJSON(row.config_payload,{});configuration={id:Number(row.id),versionNumber:Number(row.version_number),gameType:row.game_type,questions:payload.questions||[]};
    }else configuration=await readChallengeConfiguration(db,challengeId,{includeAnswers:true});
    const safeConfiguration=publicGameConfiguration(configuration);
    const normalizedQuestions=(safeConfiguration?.questions||[]).map((item)=>({id:Number(item.id),challengeId:Number(challengeId),question:item.question,options:parseJSON(item.options,[]),questionOrder:Number(item.questionOrder),imageUrl:item.imageUrl||''}));

    return sendSuccess(
      res,
      'Pertanyaan tantangan berhasil diambil.',
      {
        configurationVersion:configuration?.versionNumber||null,
        questions: normalizedQuestions
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE QUESTIONS ERROR]',
      error.message
    );

    return next(error);
  }
}

export async function checkChallengeAnswer(req, res, next) {
  try {
    const challengeId = validateId(req.params.id);
    const sessionId = validateId(req.params.sessionId);
    const questionId = validateId(req.body?.questionId);
    const userId = validateId(req.user?.id);
    if (!challengeId || !sessionId || !questionId) return sendError(res, 400, 'ID tantangan, sesi, atau pertanyaan tidak valid.');
    if (!userId) return sendError(res, 401, 'Silakan login kembali.');
    if (req.body?.answer === undefined || req.body?.answer === null) return sendError(res, 400, 'Jawaban belum dikirim.');
    const [[session]] = await db.execute(
      "SELECT s.id, s.status, v.game_type, v.config_payload FROM challenge_game_sessions s JOIN challenge_configuration_versions v ON v.id = s.configuration_version_id WHERE s.id = ? AND s.challenge_id = ? AND s.user_id = ? LIMIT 1",
      [sessionId, challengeId, userId]
    );
    if (!session) return sendError(res, 404, 'Sesi kuis tidak ditemukan.');
    if (session.status !== 'in_progress') return sendError(res, 409, 'Sesi kuis sudah ditutup.');
    const configuration = parseJSON(session.config_payload, {});
    const question = (Array.isArray(configuration?.questions) ? configuration.questions : []).find((item) => Number(item.id) === questionId);
    if (!question) return sendError(res, 404, 'Pertanyaan bukan bagian dari sesi ini.');
    const graded = gradeGameAnswer(session.game_type, req.body.answer, question.correctAnswer);
    return sendSuccess(res, 'Jawaban berhasil diperiksa.', { feedback: { questionId, isCorrect: Boolean(graded.passed), correctUnits: Number(graded.correct || 0), totalUnits: Number(graded.total || 1), correctAnswer: question.correctAnswer, explanation: String(question.explanation || '') } });
  } catch (error) {
    console.error('[CHECK CHALLENGE ANSWER ERROR]', error.message);
    return next(error);
  }
}

export async function startChallenge(req,res,next){
  let connection;
  try{
    const challengeId=validateId(req.params.id),userId=validateId(req.user?.id);
    if(!userId)return sendError(res,401,'Silakan login kembali.');
    if(!challengeId)return sendError(res,400,'ID tantangan tidak valid.');
    connection=await db.getConnection();await connection.beginTransaction();
    const [rows]=await connection.execute("SELECT id,status,prerequisite_subchapter_id,prerequisite_challenge_ids FROM challenges WHERE id=? AND status='published' FOR UPDATE",[challengeId]);
    if(!rows.length){await connection.rollback();return sendError(res,404,'Tantangan tidak ditemukan.');}
    const access=await checkMissionAccess(connection,userId,rows[0]);
    if(!access.allowed){await connection.rollback();return sendError(res,403,access.reason);}
    const config=await readChallengeConfiguration(connection,challengeId,{includeAnswers:true});
    if(!config?.questions?.length){await connection.rollback();return sendError(res,409,'Konfigurasi game belum dipublikasikan.');}
    await connection.execute("UPDATE challenge_game_sessions SET status='abandoned' WHERE user_id=? AND challenge_id=? AND status='in_progress'",[userId,challengeId]);
    const [session]=await connection.execute("INSERT INTO challenge_game_sessions(user_id,challenge_id,configuration_version_id,status) VALUES(?,?,?,'in_progress')",[userId,challengeId,config.id]);
    await connection.commit();
    return sendSuccess(res,'Sesi misi dimulai.',{mission:{id:challengeId,allowed:true},session:{id:Number(session.insertId),challengeId,configurationVersionId:config.id,versionNumber:config.versionNumber,status:'in_progress'}});
  }catch(error){if(connection)try{await connection.rollback()}catch{}return next(error);}
  finally{connection?.release();}
}

export async function abandonChallengeSession(req,res,next){try{const sessionId=validateId(req.params.sessionId),challengeId=validateId(req.params.id),userId=validateId(req.user?.id);if(!sessionId||!challengeId||!userId)return sendError(res,400,'ID sesi tidak valid.');const [result]=await db.execute("UPDATE challenge_game_sessions SET status='abandoned' WHERE id=? AND challenge_id=? AND user_id=? AND status='in_progress'",[sessionId,challengeId,userId]);if(!result.affectedRows)return sendError(res,404,'Sesi aktif tidak ditemukan.');return sendSuccess(res,'Sesi permainan ditutup.',{session:{id:sessionId,status:'abandoned'}});}catch(error){return next(error);}}


// =========================================================
// 9. SUBMIT CHALLENGE ATTEMPT
// =========================================================

/**
 * POST /api/challenges/:id/attempts
 *
 * Request:
 * {
 *   "answers": [
 *     {
 *       "questionId": 1,
 *       "answer": "A"
 *     }
 *   ]
 * }
 *
 * Backend bertugas:
 * 1. Memvalidasi identitas pengguna.
 * 2. Mengambil pertanyaan dan kunci jawaban.
 * 3. Memeriksa jawaban.
 * 4. Menghitung nilai.
 * 5. Menentukan kelulusan.
 * 6. Menyimpan attempt.
 * 7. Memberikan XP satu kali untuk tantangan yang lulus.
 *
 * XP hanya diberikan satu kali per pengguna
 * untuk setiap tantangan, sesuai UNIQUE pada
 * xp_transactions(user_id, source_type, source_id).
 */

export async function submitChallengeAttempt(
  req,
  res,
  next
) {
  let connection;

  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const userId = validateId(
      req.user?.id
    );

    if (!userId) {
      return sendError(
        res,
        401,
        'Identitas pengguna tidak valid. Silakan login kembali.'
      );
    }

    const validation = validateSubmittedAnswers(
      req.body?.answers
    );

    if (!validation.valid) {
      return sendError(
        res,
        400,
        validation.message
      );
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    // -----------------------------------------------------
    // A. Ambil dan kunci data tantangan
    // -----------------------------------------------------

    const schema = await getChallengeSchemaCapabilities();
    const challengeColumns = `id, subchapter_id, title, passing_score, xp_reward${schema.challengeType ? ', challenge_type' : ''}${schema.challengeStatus ? ', status' : ''}, prerequisite_subchapter_id, prerequisite_challenge_ids, star_two_score, star_three_score`;
    const [challenges] = await connection.execute(
      `
        SELECT ${challengeColumns}
        FROM challenges
        WHERE id = ?${getPublishedChallengeWhere(schema)}
        FOR UPDATE
      `,
      [challengeId]
    );

    if (challenges.length === 0) {
      await connection.rollback();

      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    const challenge = challenges[0];
    const access=await checkMissionAccess(connection,userId,challenge);
    if(!access.allowed){await connection.rollback();return sendError(res,403,access.reason);}

    const configuration=await readChallengeConfiguration(connection,challengeId,{includeAnswers:true});
    if(!configuration){await connection.rollback();return sendError(res,409,'Versi konfigurasi game tidak tersedia.');}
    let gameSession;
    const requestedSessionId=validateId(req.body?.sessionId);
    if(req.body?.sessionId!=null&&!requestedSessionId){await connection.rollback();return sendError(res,400,'ID sesi permainan tidak valid.');}
    if(!requestedSessionId){await connection.rollback();return sendError(res,400,'Mulai sesi misi sebelum mengirim hasil.');}
    const [[session]]=await connection.execute("SELECT id,user_id,challenge_id,configuration_version_id,status,started_at FROM challenge_game_sessions WHERE id=? AND user_id=? AND challenge_id=? FOR UPDATE",[requestedSessionId,userId,challengeId]);
    if(!session){await connection.rollback();return sendError(res,404,'Sesi misi tidak ditemukan.');}
    if(session.status!=='in_progress'){await connection.rollback();return sendError(res,409,'Sesi ini sudah dikirim atau tidak lagi aktif.');}
    if(Number(session.configuration_version_id)!==Number(configuration.id)){const [[version]]=await connection.execute("SELECT id,version_number,game_type,config_payload FROM challenge_configuration_versions WHERE id=? AND challenge_id=?",[session.configuration_version_id,challengeId]);if(!version){await connection.rollback();return sendError(res,409,'Versi konfigurasi sesi tidak tersedia.');}const payload=typeof version.config_payload==='string'?JSON.parse(version.config_payload):version.config_payload;configuration.id=Number(version.id);configuration.versionNumber=Number(version.version_number);configuration.gameType=version.game_type;configuration.questions=payload?.questions||[];}
    gameSession=session;

    // -----------------------------------------------------
    // B. Ambil seluruh pertanyaan beserta kunci jawaban
    // -----------------------------------------------------

    const questions=configuration.questions.map((question)=>({id:Number(question.id),correct_answer:question.correctAnswer,question_order:Number(question.questionOrder),explanation:question.explanation||''}));

    if (questions.length === 0) {
      await connection.rollback();

      return sendError(
        res,
        400,
        'Tantangan belum memiliki pertanyaan.'
      );
    }

    // -----------------------------------------------------
    // C. Pastikan seluruh pertanyaan dijawab
    // -----------------------------------------------------

    const questionMap = new Map(
      questions.map((question) => [
        Number(question.id),
        question
      ])
    );

    if (
      validation.answers.length !== questions.length
    ) {
      await connection.rollback();

      return sendError(
        res,
        400,
        'Semua pertanyaan harus dijawab satu kali.'
      );
    }

    for (const submitted of validation.answers) {
      if (!questionMap.has(submitted.questionId)) {
        await connection.rollback();

        return sendError(
          res,
          400,
          'Terdapat pertanyaan yang bukan milik tantangan ini.'
        );
      }
    }

    // -----------------------------------------------------
    // D. Periksa jawaban dan hitung nilai
    // -----------------------------------------------------

    let correctAnswers = 0;
    let correctUnits=0,totalUnits=0;

    const storedAnswers = [];

    for (const question of questions) {
      const questionId = Number(question.id);

      const submitted = validation.answers.find(
        (item) => item.questionId === questionId
      );

      const gameType = configuration.gameType || challenge.challenge_type || '';
      const units=gradeGameAnswer(gameType,submitted.originalAnswer,question.correct_answer);
      const isCorrect=units.passed;correctUnits+=units.correct;totalUnits+=units.total;

      if (isCorrect) {
        correctAnswers++;
      }

      // Tidak menyimpan atau mengembalikan
      // kunci jawaban dalam riwayat pengguna.
      storedAnswers.push({
        questionId,
        answer: submitted.originalAnswer,
        isCorrect,
        correctUnits:units.correct,
        totalUnits:units.total
      });
    }

    const feedback = questions.map((question) => {
      const answer = storedAnswers.find((item) => item.questionId === Number(question.id));
      return { questionId: Number(question.id), isCorrect: Boolean(answer?.isCorrect),correctUnits:Number(answer?.correctUnits||0),totalUnits:Number(answer?.totalUnits||1), correctAnswer: question.correct_answer,
        explanation: question.explanation || '' };
    });

    const totalQuestions = questions.length;

    const score = Number(
      ((correctUnits / Math.max(1,totalUnits)) * 100).toFixed(2)
    );

    const passingScore = Number(
      challenge.passing_score
    );

    const passed = score >= passingScore;
    const stars=calculateStars(score,passed,challenge);

    // -----------------------------------------------------
    // E. Tentukan nomor percobaan
    // -----------------------------------------------------

    const [attemptRows] = await connection.execute(
      `
        SELECT
          COALESCE(MAX(attempt_number), 0) AS last_attempt
        FROM challenge_attempts
        WHERE user_id = ?
          AND challenge_id = ?
      `,
      [userId, challengeId]
    );

    const attemptNumber = (
      Number(attemptRows[0].last_attempt) + 1
    );

    // -----------------------------------------------------
    // F. Simpan riwayat pengerjaan
    // -----------------------------------------------------

    const [attemptResult] = await connection.execute(
      `
        INSERT INTO challenge_attempts (
          user_id,
          challenge_id,
          attempt_number,
          score,
          passed,
          stars,
          answers,
          configuration_version_id,
          game_session_id,
          duration_seconds
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TIMESTAMPDIFF(SECOND, ?, CURRENT_TIMESTAMP))
      `,
      [
        userId,
        challengeId,
        attemptNumber,
        score,
        passed ? 1 : 0,
        stars,
        JSON.stringify(storedAnswers),
        configuration.id,
        gameSession.id,
        gameSession.started_at
      ]
    );

    await connection.execute("UPDATE challenge_game_sessions SET status='submitted',submitted_at=CURRENT_TIMESTAMP,result_attempt_id=? WHERE id=? AND user_id=? AND status='in_progress'",[attemptResult.insertId,gameSession.id,userId]);
    const [[durationRow]]=await connection.execute('SELECT duration_seconds FROM challenge_attempts WHERE id=?',[attemptResult.insertId]);

    // -----------------------------------------------------
    // G. Berikan XP satu kali jika lulus
    // -----------------------------------------------------

    let xpAwarded = false;
    let xpEarned = 0;

    if (passed) {
      const reward = Math.max(
        0,
        Number(challenge.xp_reward) || 0
      );

      if (reward > 0) {
        try {
          // UNIQUE(user_id, source_type, source_id)
          // mencegah reward ganda.
          await connection.execute(
            `
              INSERT INTO xp_transactions (
                user_id,
                source_type,
                source_id,
                xp_amount
              )
              VALUES (?, 'challenge', ?, ?)
            `,
            [
              userId,
              challengeId,
              reward
            ]
          );

          await connection.execute(
            `
              UPDATE users
              SET total_xp = total_xp + ?
              WHERE id = ?
            `,
            [
              reward,
              userId
            ]
          );

          xpAwarded = true;
          xpEarned = reward;

        } catch (error) {
          if (error.code !== 'ER_DUP_ENTRY') {
            throw error;
          }

          // Pengguna sudah pernah menerima reward
          // dari tantangan ini.
          xpAwarded = false;
          xpEarned = 0;
        }
      }
    }

    const progression=await recordMissionResult(connection,{userId,challengeId,score,passed,stars,xpEarned});
    const rewards=await evaluateProgressRewards(connection,{userId,challengeId,score,passed});

    await connection.commit();

    return sendSuccess(
      res,
      'Hasil tantangan berhasil disimpan.',
      {
        attempt: {
          id: Number(attemptResult.insertId),
          challengeId,
          attemptNumber,
          score,
          scorePercentage:score,
          maxScore:totalUnits,
          completionStatus:passed?'completed':'failed',
          durationSeconds:Number(durationRow?.duration_seconds||0),
          configurationVersionId:Number(configuration.id),
          passed,
          correctAnswers,
          correctUnits,
          totalUnits,
          totalQuestions,
          passingScore,
          xpAwarded,
          xpEarned,
          stars,
          bestStars:progression.bestStars,
          bestScore:progression.bestScore,
          progression:{attemptCount:progression.attemptCount,completed:Boolean(progression.first_completed_at),firstCompletedAt:progression.first_completed_at},
          newlyUnlockedBadges:rewards.newlyUnlockedBadges,
          newlyCompletedAchievements:rewards.newlyCompletedAchievements,
          feedback
        }
      },
      201
    );

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Pertahankan error utama.
      }
    }

    console.error(
      '[SUBMIT CHALLENGE ERROR]',
      error.message
    );

    return next(error);

  } finally {
    if (connection) {
      connection.release();
    }
  }
}


// =========================================================
// 10. GET CHALLENGE ATTEMPTS
// =========================================================

/**
 * GET /api/challenges/:id/attempts
 *
 * Mengambil riwayat pengerjaan milik pengguna
 * yang sedang login.
 *
 * user_id tidak diambil dari parameter URL,
 * melainkan dari req.user.
 */

export async function getChallengeAttempts(
  req,
  res,
  next
) {
  try {
    const challengeId = validateId(
      req.params.id
    );

    if (!challengeId) {
      return sendError(
        res,
        400,
        'ID tantangan tidak valid.'
      );
    }

    const userId = validateId(
      req.user?.id
    );

    if (!userId) {
      return sendError(
        res,
        401,
        'Silakan login terlebih dahulu.'
      );
    }

    const [challenges] = await db.execute(
      `
        SELECT id
        FROM challenges
        WHERE id = ?
        LIMIT 1
      `,
      [challengeId]
    );

    if (challenges.length === 0) {
      return sendError(
        res,
        404,
        'Tantangan tidak ditemukan.'
      );
    }

    const [attempts] = await db.execute(
      `
        SELECT
          id,
          challenge_id,
          attempt_number,
          score,
          passed,
          stars,
          answers,
          attempted_at
        FROM challenge_attempts
        WHERE user_id = ?
          AND challenge_id = ?
        ORDER BY
          attempt_number DESC,
          id DESC
      `,
      [
        userId,
        challengeId
      ]
    );

    const normalizedAttempts = attempts.map(
      (item) => ({
        id: Number(item.id),

        challengeId: Number(
          item.challenge_id
        ),

        attemptNumber: Number(
          item.attempt_number
        ),

        score: Number(item.score),

        passed:
          item.passed === true ||
          Number(item.passed) === 1,

        stars:Number(item.stars||0),

        answers: parseJSON(
          item.answers,
          []
        ),

        attemptedAt: item.attempted_at
      })
    );

    return sendSuccess(
      res,
      'Riwayat tantangan berhasil diambil.',
      {
        attempts: normalizedAttempts
      }
    );

  } catch (error) {
    console.error(
      '[GET CHALLENGE ATTEMPTS ERROR]',
      error.message
    );

    return next(error);
  }
}
