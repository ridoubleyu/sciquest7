ALTER TABLE quiz_attempt_sessions
  ADD COLUMN attempt_id INT NULL,
  ADD UNIQUE INDEX idx_quiz_sessions_attempt (attempt_id),
  ADD CONSTRAINT fk_quiz_sessions_attempt FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE SET NULL;
