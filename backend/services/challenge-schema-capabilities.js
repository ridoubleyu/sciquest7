import db from '../config/db.js';

let cached;
let cachedAt = 0;

export async function getChallengeSchemaCapabilities() {
  if (cached && Date.now() - cachedAt < 30000) return cached;
  const [rows] = await db.execute(`
    SELECT TABLE_NAME, COLUMN_NAME
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND ((TABLE_NAME = 'challenges' AND COLUMN_NAME IN ('description','challenge_type','challenge_order','status'))
        OR (TABLE_NAME = 'challenge_questions' AND COLUMN_NAME IN ('explanation','image_url')))
  `);
  const columns = { challenges: new Set(), questions: new Set() };
  for (const row of rows) {
    const table = row.TABLE_NAME === 'challenges' ? columns.challenges : columns.questions;
    table.add(row.COLUMN_NAME);
  }
  cached = {
    challengeDescription: columns.challenges.has('description'),
    challengeType: columns.challenges.has('challenge_type'),
    challengeOrder: columns.challenges.has('challenge_order'),
    challengeStatus: columns.challenges.has('status'),
    questionExplanation: columns.questions.has('explanation'),
    questionImage: columns.questions.has('image_url'),
  };
  cachedAt = Date.now();
  return cached;
}

export function getChallengeSchemaSelect(capabilities) {
  return [
    'id', 'subchapter_id', 'title', 'passing_score', 'xp_reward',
    capabilities.challengeDescription ? 'description' : "'' AS description",
    capabilities.challengeType ? 'challenge_type' : "'multiple_choice' AS challenge_type",
    capabilities.challengeOrder ? 'challenge_order' : '1 AS challenge_order',
  ].join(', ');
}

export function getPublishedChallengeWhere(capabilities) {
  return capabilities.challengeStatus ? " AND status = 'published'" : '';
}
