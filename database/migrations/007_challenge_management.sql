-- Additive challenge CMS migration. Apply once to sciquest_db; keep all
-- existing challenge, question, attempt, XP and progress rows intact.
-- The old UNIQUE(subchapter_id) index is removed so one subchapter can own
-- multiple challenges. Existing IDs and relations are not changed.

ALTER TABLE challenges
  DROP INDEX subchapter_id,
  ADD COLUMN description TEXT NULL AFTER title,
  ADD COLUMN challenge_type ENUM('guess_image','true_false','multiple_choice') NOT NULL DEFAULT 'multiple_choice' AFTER description,
  ADD COLUMN challenge_order INT NOT NULL DEFAULT 1 AFTER xp_reward,
  ADD COLUMN status ENUM('draft','published','archived') NOT NULL DEFAULT 'published' AFTER challenge_order,
  ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD INDEX idx_challenges_subchapter_status_order (subchapter_id,status,challenge_order);

ALTER TABLE challenge_questions
  ADD COLUMN explanation TEXT NULL AFTER correct_answer,
  ADD COLUMN image_url VARCHAR(500) NULL AFTER explanation,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD INDEX idx_challenge_questions_order (challenge_id,question_order);

-- Existing rows were the legacy four-option challenge format. Keep them
-- compatible with the student client while assigning the explicit CMS type.
UPDATE challenges SET challenge_type='multiple_choice' WHERE challenge_type IS NULL;
