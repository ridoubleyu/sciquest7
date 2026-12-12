import db from '../config/db.js';
import { checkMissionAccess } from '../services/adventure-progression.js';
import { publishDraftConfiguration, publicGameConfiguration, readChallengeConfiguration, snapshotDraftConfiguration } from '../services/game-configuration-service.js';
import { gradeGameAnswer } from '../services/game-type-registry.js';

const connection=await db.getConnection();
try{
  const [[mission]]=await db.execute('SELECT id,status,prerequisite_subchapter_id,prerequisite_challenge_ids,challenge_type FROM challenges WHERE status=\'published\' ORDER BY id LIMIT 1');
  const [[student]]=await db.execute('SELECT id FROM users WHERE role=\'student\' ORDER BY id LIMIT 1');
  if(!mission||!student)throw new Error('An existing published mission and student account are required.');
  const access=await checkMissionAccess(db,student.id,mission);
  if(!access.allowed)throw new Error('Selected integration-check student cannot access the published mission.');
  const [[before]]=await db.execute('SELECT (SELECT COUNT(*) FROM challenge_game_sessions) sessions,(SELECT COUNT(*) FROM challenge_attempts) attempts,(SELECT COUNT(*) FROM xp_transactions) xp');
  await connection.beginTransaction();
  const config=await readChallengeConfiguration(connection,mission.id,{includeAnswers:true});
  if(!config?.questions?.length)throw new Error('Published version has no game questions.');
  const safe=publicGameConfiguration(config);
  if(safe.questions.some((question)=>Object.hasOwn(question,'correctAnswer')))throw new Error('Answer key leaked from public game configuration.');
  const [created]=await connection.execute('INSERT INTO challenge_game_sessions(user_id,challenge_id,configuration_version_id,status) VALUES(?,?,?,\'in_progress\')',[student.id,mission.id,config.id]);
  const [[pinned]]=await connection.execute('SELECT v.version_number,s.status FROM challenge_game_sessions s JOIN challenge_configuration_versions v ON v.id=s.configuration_version_id WHERE s.id=?',[created.insertId]);
  if(Number(pinned.version_number)!==config.versionNumber||pinned.status!=='in_progress')throw new Error('Session did not pin the active configuration version.');
  const question=config.questions[0];
  if(!gradeGameAnswer(config.gameType,question.correctAnswer,question.correctAnswer).passed)throw new Error('Configured correct answer was rejected.');
  const draft=await snapshotDraftConfiguration(connection,mission.id,student.id);
  const published=await publishDraftConfiguration(connection,mission.id,student.id);
  if(published.versionNumber!==draft.versionNumber)throw new Error('Configuration publish did not use the draft version.');
  const [[stillPinned]]=await connection.execute('SELECT v.version_number versionNumber,s.status FROM challenge_game_sessions s JOIN challenge_configuration_versions v ON v.id=s.configuration_version_id WHERE s.id=?',[created.insertId]);
  if(Number(stillPinned.versionNumber)!==config.versionNumber||stillPinned.status!=='in_progress')throw new Error('Publishing a newer version changed an active session version.');
  await connection.rollback();
  const [[after]]=await db.execute('SELECT (SELECT COUNT(*) FROM challenge_game_sessions) sessions,(SELECT COUNT(*) FROM challenge_attempts) attempts,(SELECT COUNT(*) FROM xp_transactions) xp');
  if(Object.keys(before).some((key)=>Number(before[key])!==Number(after[key])))throw new Error('Rollback changed persistent sessions, attempts, or XP.');
  console.log(JSON.stringify({sessionVersionPin:'PASS',publicAnswerFiltering:'PASS',validatorDispatch:'PASS',draftPublish:'PASS',rollbackIntegrity:'PASS',counts:after}));
}catch(error){try{await connection.rollback()}catch{}console.error(error.message);process.exitCode=1;}finally{connection.release();await db.end();}
