CREATE TABLE quiz_attempt_sessions (
  id CHAR(36) NOT NULL,
  user_id INT NOT NULL,
  quiz_id INT NOT NULL,
  quiz_version INT UNSIGNED NOT NULL,
  status ENUM('started', 'submitted', 'expired', 'cancelled') NOT NULL DEFAULT 'started',
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_quiz_sessions_user_quiz (user_id, quiz_id, status),
  KEY idx_quiz_sessions_expiry (expires_at, status),
  CONSTRAINT fk_quiz_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_quiz_sessions_quiz FOREIGN KEY (quiz_id) REFERENCES chapter_quizzes(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
