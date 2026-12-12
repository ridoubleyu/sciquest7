-- Additive mission progression, stars, and meaningful activity tracking.
ALTER TABLE challenges
  ADD COLUMN is_required TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN prerequisite_subchapter_id INT NULL,
  ADD COLUMN prerequisite_challenge_ids JSON NULL,
  ADD COLUMN star_two_score TINYINT UNSIGNED NOT NULL DEFAULT 70,
  ADD COLUMN star_three_score TINYINT UNSIGNED NOT NULL DEFAULT 90,
  ADD CONSTRAINT fk_challenges_prerequisite_subchapter
    FOREIGN KEY (prerequisite_subchapter_id) REFERENCES subchapters(id)
    ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE student_challenge_progress (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  challenge_id INT NOT NULL,
  attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
  best_score DECIMAL(5,2) NULL,
  best_stars TINYINT UNSIGNED NOT NULL DEFAULT 0,
  xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
  first_completed_at TIMESTAMP NULL,
  last_activity_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_challenge_progress (user_id, challenge_id),
  KEY idx_student_challenge_progress_challenge (challenge_id),
  CONSTRAINT fk_student_challenge_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_student_challenge_progress_challenge FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE
);

CREATE TABLE student_daily_activity (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  activity_date DATE NOT NULL,
  activity_count INT UNSIGNED NOT NULL DEFAULT 1,
  last_activity_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_daily_activity (user_id, activity_date),
  CONSTRAINT fk_student_daily_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Backfill summary progress from retained attempts; attempt and XP history is untouched.
INSERT INTO student_challenge_progress
  (user_id, challenge_id, attempt_count, best_score, best_stars, xp_earned, first_completed_at, last_activity_at)
SELECT a.user_id, a.challenge_id, COUNT(*), MAX(a.score),
  MAX(CASE WHEN a.passed=1 THEN CASE WHEN a.score>=c.star_three_score THEN 3 WHEN a.score>=c.star_two_score THEN 2 ELSE 1 END ELSE 0 END),
  COALESCE(x.xp_amount,0), MIN(CASE WHEN a.passed=1 THEN a.attempted_at END), MAX(a.attempted_at)
FROM challenge_attempts a
JOIN challenges c ON c.id=a.challenge_id
LEFT JOIN xp_transactions x ON x.user_id=a.user_id AND x.source_type='challenge' AND x.source_id=a.challenge_id
GROUP BY a.user_id,a.challenge_id,x.xp_amount;
