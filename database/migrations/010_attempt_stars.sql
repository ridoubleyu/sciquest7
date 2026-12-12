-- Preserve a server-calculated star result on each attempt for history.
ALTER TABLE challenge_attempts
  ADD COLUMN stars TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER passed;

UPDATE challenge_attempts a
JOIN challenges c ON c.id=a.challenge_id
SET a.stars=CASE WHEN a.passed=0 THEN 0 WHEN a.score>=c.star_three_score THEN 3 WHEN a.score>=c.star_two_score THEN 2 ELSE 1 END;
