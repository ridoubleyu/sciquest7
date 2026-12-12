import db from '../config/db.js';

try {
  const [[database]] = await db.query('SELECT DATABASE() AS name');
  if (database.name !== 'sciquest_db') throw new Error(`Expected sciquest_db; connected database is ${database.name || '(none)'}.`);

  const [[counts]] = await db.query(`SELECT
    (SELECT COUNT(*) FROM users) users,
    (SELECT COUNT(*) FROM chapters) chapters,
    (SELECT COUNT(*) FROM subchapters) subchapters,
    (SELECT COUNT(*) FROM challenges) challenges,
    (SELECT COUNT(*) FROM challenge_questions) questions,
    (SELECT COUNT(*) FROM challenge_attempts) attempts,
    (SELECT COUNT(*) FROM challenge_game_sessions) sessions,
    (SELECT COUNT(*) FROM xp_transactions) xpTransactions`);
  const [worlds] = await db.query(`SELECT w.id,w.slug,w.status,w.world_order,c.title chapter,
    SUM(CASE WHEN ch.status='published' THEN 1 ELSE 0 END) publishedMissions,
    SUM(CASE WHEN ch.status='published' AND ch.is_required=1 THEN 1 ELSE 0 END) publishedRequiredMissions
    FROM adventure_worlds w JOIN chapters c ON c.id=w.chapter_id
    LEFT JOIN subchapters s ON s.chapter_id=c.id LEFT JOIN challenges ch ON ch.subchapter_id=s.id
    GROUP BY w.id,w.slug,w.status,w.world_order,c.title ORDER BY w.world_order`);
  const [gameTypes] = await db.query('SELECT challenge_type type,status,COUNT(*) count FROM challenges GROUP BY challenge_type,status ORDER BY challenge_type,status');
  const [sessionStates] = await db.query('SELECT status,COUNT(*) count FROM challenge_game_sessions GROUP BY status ORDER BY status');
  const [attemptStates] = await db.query(`SELECT SUM(passed=1) passed,SUM(passed=0) failed,
    SUM(configuration_version_id IS NULL) missingVersion,SUM(game_session_id IS NULL) legacyOrUnsessioned
    FROM challenge_attempts`);
  const [[xpIntegrity]] = await db.query(`SELECT COUNT(*) mismatchedUsers FROM users u
    WHERE COALESCE(u.total_xp,0) <> COALESCE((SELECT SUM(x.xp_amount) FROM xp_transactions x WHERE x.user_id=u.id),0)`);
  const [[duplicateRewards]] = await db.query(`SELECT COUNT(*) duplicateKeys FROM (
    SELECT user_id,source_type,source_id FROM xp_transactions GROUP BY user_id,source_type,source_id HAVING COUNT(*)>1
  ) d`);
  const [[orphans]] = await db.query(`SELECT
    (SELECT COUNT(*) FROM challenge_questions q LEFT JOIN challenges c ON c.id=q.challenge_id WHERE c.id IS NULL) questionChallenge,
    (SELECT COUNT(*) FROM challenge_attempts a LEFT JOIN users u ON u.id=a.user_id LEFT JOIN challenges c ON c.id=a.challenge_id WHERE u.id IS NULL OR c.id IS NULL) attemptOwnerOrChallenge,
    (SELECT COUNT(*) FROM challenge_game_sessions s LEFT JOIN users u ON u.id=s.user_id LEFT JOIN challenges c ON c.id=s.challenge_id LEFT JOIN challenge_configuration_versions v ON v.id=s.configuration_version_id WHERE u.id IS NULL OR c.id IS NULL OR v.id IS NULL) sessionRelations,
    (SELECT COUNT(*) FROM adventure_worlds w LEFT JOIN chapters c ON c.id=w.chapter_id WHERE c.id IS NULL) worldChapter`);

  console.log(JSON.stringify({ database: database.name, counts, worlds, gameTypes, sessionStates, attemptStates: attemptStates[0], xpIntegrity, duplicateRewards, orphans }, null, 2));
} finally {
  await db.end();
}
