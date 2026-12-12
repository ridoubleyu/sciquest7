-- Capture the live game content at the migration boundary for every initial
-- published version. Historical attempts remain linked to version 0 `legacy`.
-- This snapshot is a new-current-config baseline, not a reconstruction of old
-- content at the time historical attempts were played.
UPDATE challenge_configuration_versions v
JOIN challenges c ON c.id=v.challenge_id
SET v.config_payload=JSON_OBJECT(
  'gameType',v.game_type,
  'questions',COALESCE((
    SELECT JSON_ARRAYAGG(JSON_OBJECT(
      'id',q.id,
      'challengeId',q.challenge_id,
      'question',q.question,
      'options',q.options,
      'correctAnswer',q.correct_answer,
      'explanation',COALESCE(q.explanation,''),
      'imageUrl',COALESCE(q.image_url,''),
      'questionOrder',q.question_order
    )) FROM challenge_questions q WHERE q.challenge_id=c.id
  ),JSON_ARRAY())
)
WHERE v.version_number=1 AND v.status='published' AND v.config_payload IS NULL;
