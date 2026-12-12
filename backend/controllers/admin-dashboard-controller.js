import db from '../config/db.js';

const PERIODS = new Set(['today', '7d', '30d', 'all']);
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function fail(res, statusCode, message) {
  return res.status(statusCode).json({ status: 'error', message });
}

function getPeriod(req, res) {
  const requested = String(req.query.period || '7d').trim().toLowerCase();
  if (!PERIODS.has(requested)) {
    fail(res, 400, 'Filter periode tidak valid. Gunakan today, 7d, 30d, atau all.');
    return null;
  }

  if (requested === 'all') return { key: requested, from: null, until: null, previousFrom: null, previousUntil: null, bucket: 'month' };

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const datePart = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const todayUtc = Date.UTC(Number(datePart.year), Number(datePart.month) - 1, Number(datePart.day));
  const days = requested === 'today' ? 1 : requested === '7d' ? 7 : 30;
  const localStartUtc = todayUtc - (days - 1) * DAY_MS;
  const localTomorrowUtc = todayUtc + DAY_MS;
  const previousStartUtc = localStartUtc - days * DAY_MS;

  return {
    key: requested,
    from: Math.floor((localStartUtc - JAKARTA_OFFSET_MS) / 1000),
    until: Math.floor((localTomorrowUtc - JAKARTA_OFFSET_MS) / 1000),
    previousFrom: Math.floor((previousStartUtc - JAKARTA_OFFSET_MS) / 1000),
    previousUntil: Math.floor((localStartUtc - JAKARTA_OFFSET_MS) / 1000),
    bucket: 'day'
  };
}

function timeFilter(column, period) {
  if (period.from === null) return { sql: '', params: [] };
  return {
    sql: ` AND UNIX_TIMESTAMP(${column}) >= ? AND UNIX_TIMESTAMP(${column}) < ?`,
    params: [period.from, period.until]
  };
}

function sendData(res, data, message = 'Data dashboard berhasil dimuat.') {
  return res.status(200).json({ status: 'success', message, data });
}

export async function getAdminDashboardSummary(req, res, next) {
  const period = getPeriod(req, res);
  if (!period) return;

  try {
    const attemptFilter = timeFilter('attempted_at', period);
    const registrationComparisonQuery = period.key === 'all'
      ? Promise.resolve([[{ current_count: null, previous_count: null }]])
      : db.execute(`
          SELECT
            COALESCE(SUM(UNIX_TIMESTAMP(created_at) >= ? AND UNIX_TIMESTAMP(created_at) < ?), 0) AS current_count,
            COALESCE(SUM(UNIX_TIMESTAMP(created_at) >= ? AND UNIX_TIMESTAMP(created_at) < ?), 0) AS previous_count
          FROM users
          WHERE role = 'student'
        `, [period.from, period.until, period.previousFrom, period.previousUntil]);
    const [students, chapters, subchapters, quizzes, challenges, attempts, registrationComparison] = await Promise.all([
      db.execute("SELECT COUNT(*) AS total FROM users WHERE role = 'student'"),
      db.execute('SELECT COUNT(*) AS total FROM chapters'),
      db.execute('SELECT COUNT(*) AS total FROM subchapters'),
      db.execute('SELECT COUNT(*) AS total FROM chapter_quizzes'),
      db.execute('SELECT COUNT(*) AS total FROM challenges'),
      db.execute(`
        SELECT
          (SELECT COUNT(*) FROM quiz_attempts qa JOIN users u ON u.id = qa.user_id WHERE u.role = 'student'${attemptFilter.sql}) AS quizAttempts,
          (SELECT COUNT(*) FROM challenge_attempts ca JOIN users u ON u.id = ca.user_id WHERE u.role = 'student'${attemptFilter.sql}) AS challengeAttempts
      `, [...attemptFilter.params, ...attemptFilter.params]),
      registrationComparisonQuery
    ]);

    const totalQuizAttempts = Number(attempts[0][0].quizAttempts || 0);
    const totalChallengeAttempts = Number(attempts[0][0].challengeAttempts || 0);

    return sendData(res, {
      period: period.key,
      students: Number(students[0][0].total || 0),
      studentRegistrations: {
        current: registrationComparison[0][0].current_count === null ? null : Number(registrationComparison[0][0].current_count || 0),
        previous: registrationComparison[0][0].previous_count === null ? null : Number(registrationComparison[0][0].previous_count || 0),
        delta: registrationComparison[0][0].current_count === null ? null : Number(registrationComparison[0][0].current_count || 0) - Number(registrationComparison[0][0].previous_count || 0)
      },
      chapters: Number(chapters[0][0].total || 0),
      subchapters: Number(subchapters[0][0].total || 0),
      quizzes: Number(quizzes[0][0].total || 0),
      challenges: Number(challenges[0][0].total || 0),
      attempts: {
        total: totalQuizAttempts + totalChallengeAttempts,
        quizzes: totalQuizAttempts,
        challenges: totalChallengeAttempts
      },
      catalogCountsAreAllTime: true
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminDashboardAnalytics(req, res, next) {
  const period = getPeriod(req, res);
  if (!period) return;

  try {
    const bucketFormat = period.bucket === 'month' ? '%Y-%m' : '%Y-%m-%d';
    const registrationsFilter = timeFilter('u.created_at', period);
    const quizFilter = timeFilter('qa.attempted_at', period);
    const challengeFilter = timeFilter('ca.attempted_at', period);
    const completionFilter = timeFilter('sp.completed_at', period);
    const attemptRange = timeFilter('attempted_at', period);
    const chartQueries = [
      db.execute(`
        SELECT DATE_FORMAT(CONVERT_TZ(u.created_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
               COUNT(*) AS total
        FROM users u
        WHERE u.role = 'student'${registrationsFilter.sql}
        GROUP BY bucket ORDER BY bucket
      `, registrationsFilter.params),
      db.execute(`
        SELECT bucket, activityType, SUM(total) AS total
        FROM (
          SELECT DATE_FORMAT(CONVERT_TZ(qa.attempted_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
                 'quiz' AS activityType, COUNT(*) AS total
          FROM quiz_attempts qa JOIN users u ON u.id = qa.user_id
          WHERE u.role = 'student'${quizFilter.sql}
          GROUP BY bucket
          UNION ALL
          SELECT DATE_FORMAT(CONVERT_TZ(ca.attempted_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
                 'challenge' AS activityType, COUNT(*) AS total
          FROM challenge_attempts ca JOIN users u ON u.id = ca.user_id
          WHERE u.role = 'student'${challengeFilter.sql}
          GROUP BY bucket
          UNION ALL
          SELECT DATE_FORMAT(CONVERT_TZ(sp.completed_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
                 'subchapter' AS activityType, COUNT(*) AS total
          FROM student_subchapter_progress sp JOIN users u ON u.id = sp.user_id
          WHERE u.role = 'student' AND sp.is_completed = 1 AND sp.completed_at IS NOT NULL${completionFilter.sql}
          GROUP BY bucket
        ) activity GROUP BY bucket, activityType ORDER BY bucket
      `, [...quizFilter.params, ...challengeFilter.params, ...completionFilter.params]),
      db.execute(`
        SELECT c.id AS chapterId, c.title AS chapterTitle, COUNT(u.id) AS completedSubchapters
        FROM chapters c
        LEFT JOIN subchapters s ON s.chapter_id = c.id
        LEFT JOIN student_subchapter_progress sp
          ON sp.subchapter_id = s.id AND sp.is_completed = 1 AND sp.completed_at IS NOT NULL${completionFilter.sql}
        LEFT JOIN users u ON u.id = sp.user_id AND u.role = 'student'
        GROUP BY c.id, c.title, c.chapter_order
        ORDER BY c.chapter_order, c.id
      `, completionFilter.params),
      db.execute(`
      SELECT bucket, attemptType, SUM(total) AS total
      FROM (
        SELECT DATE_FORMAT(CONVERT_TZ(qa.attempted_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
               'quiz' AS attemptType, COUNT(*) AS total
        FROM quiz_attempts qa JOIN users u ON u.id = qa.user_id
        WHERE u.role = 'student'${timeFilter('qa.attempted_at', period).sql}
        GROUP BY bucket
        UNION ALL
        SELECT DATE_FORMAT(CONVERT_TZ(ca.attempted_at, @@session.time_zone, '+07:00'), '${bucketFormat}') AS bucket,
               'challenge' AS attemptType, COUNT(*) AS total
        FROM challenge_attempts ca JOIN users u ON u.id = ca.user_id
        WHERE u.role = 'student'${timeFilter('ca.attempted_at', period).sql}
        GROUP BY bucket
      ) attempts GROUP BY bucket, attemptType ORDER BY bucket
    `, [...attemptRange.params, ...attemptRange.params])
    ];

    const chartNames = ['registrations', 'learningActivity', 'materialCompletions', 'assessmentAttempts'];
    const chartResults = await Promise.allSettled(chartQueries);
    const charts = {};
    chartResults.forEach((result, index) => {
      const chartName = chartNames[index];
      if (result.status === 'rejected') {
        console.error(`[ADMIN DASHBOARD] Grafik ${chartName} gagal dimuat.`, result.reason);
        charts[chartName] = { status: 'error', message: 'Grafik belum dapat dimuat.' };
        return;
      }

      const rows = result.value[0];
      const data = chartName === 'registrations'
        ? rows.map((row) => ({ bucket: row.bucket, total: Number(row.total) }))
        : chartName === 'learningActivity'
          ? rows.map((row) => ({ bucket: row.bucket, type: row.activityType, total: Number(row.total) }))
          : chartName === 'materialCompletions'
            ? rows.map((row) => ({ chapterId: Number(row.chapterId), chapterTitle: row.chapterTitle, completedSubchapters: Number(row.completedSubchapters) }))
            : rows.map((row) => ({ bucket: row.bucket, type: row.attemptType, total: Number(row.total) }));
      charts[chartName] = { status: 'success', data };
    });

    return sendData(res, {
      period: period.key,
      bucket: period.bucket,
      charts
    });
  } catch (error) {
    return next(error);
  }
}

export async function getAdminDashboardActivities(req, res, next) {
  const period = getPeriod(req, res);
  if (!period) return;

  try {
    const activityFilter = (column) => timeFilter(column, period);
    const registrationFilter = activityFilter('u.created_at');
    const completionFilter = activityFilter('sp.completed_at');
    const quizFilter = activityFilter('qa.attempted_at');
    const challengeFilter = activityFilter('ca.attempted_at');
    const xpFilter = activityFilter('xp.created_at');

    const [rows] = await db.execute(`
      SELECT * FROM (
        SELECT 'registration' AS type, u.name AS studentName, NULL AS relatedTitle,
               DATE_FORMAT(CONVERT_TZ(u.created_at, @@session.time_zone, '+07:00'), '%Y-%m-%dT%H:%i:%s+07:00') AS occurredAt,
               'mendaftar sebagai siswa' AS description
        FROM users u WHERE u.role = 'student'${registrationFilter.sql}
        UNION ALL
        SELECT 'subchapter' AS type, u.name AS studentName, s.title AS relatedTitle,
               DATE_FORMAT(CONVERT_TZ(sp.completed_at, @@session.time_zone, '+07:00'), '%Y-%m-%dT%H:%i:%s+07:00') AS occurredAt,
               'menyelesaikan submateri' AS description
        FROM student_subchapter_progress sp JOIN users u ON u.id = sp.user_id
        JOIN subchapters s ON s.id = sp.subchapter_id
        WHERE u.role = 'student' AND sp.is_completed = 1 AND sp.completed_at IS NOT NULL${completionFilter.sql}
        UNION ALL
        SELECT 'quiz' AS type, u.name AS studentName, c.title AS relatedTitle,
               DATE_FORMAT(CONVERT_TZ(qa.attempted_at, @@session.time_zone, '+07:00'), '%Y-%m-%dT%H:%i:%s+07:00') AS occurredAt,
               'mengerjakan quiz' AS description
        FROM quiz_attempts qa JOIN users u ON u.id = qa.user_id
        JOIN chapter_quizzes q ON q.id = qa.quiz_id JOIN chapters c ON c.id = q.chapter_id
        WHERE u.role = 'student'${quizFilter.sql}
        UNION ALL
        SELECT 'challenge' AS type, u.name AS studentName, c.title AS relatedTitle,
               DATE_FORMAT(CONVERT_TZ(ca.attempted_at, @@session.time_zone, '+07:00'), '%Y-%m-%dT%H:%i:%s+07:00') AS occurredAt,
               'mengerjakan tantangan' AS description
        FROM challenge_attempts ca JOIN users u ON u.id = ca.user_id
        JOIN challenges ch ON ch.id = ca.challenge_id JOIN subchapters s ON s.id = ch.subchapter_id
        JOIN chapters c ON c.id = s.chapter_id
        WHERE u.role = 'student'${challengeFilter.sql}
        UNION ALL
        SELECT 'xp' AS type, u.name AS studentName, CONCAT(xp.xp_amount, ' XP') AS relatedTitle,
               DATE_FORMAT(CONVERT_TZ(xp.created_at, @@session.time_zone, '+07:00'), '%Y-%m-%dT%H:%i:%s+07:00') AS occurredAt,
               'memperoleh XP' AS description
        FROM xp_transactions xp JOIN users u ON u.id = xp.user_id
        WHERE u.role = 'student'${xpFilter.sql}
      ) activity
      ORDER BY occurredAt DESC
      LIMIT 20
    `, [
      ...registrationFilter.params,
      ...completionFilter.params,
      ...quizFilter.params,
      ...challengeFilter.params,
      ...xpFilter.params
    ]);

    return sendData(res, {
      period: period.key,
      activities: rows.map((row) => ({
        type: row.type,
        studentName: row.studentName,
        relatedTitle: row.relatedTitle,
        occurredAt: row.occurredAt,
        description: row.description
      }))
    });
  } catch (error) {
    return next(error);
  }
}
