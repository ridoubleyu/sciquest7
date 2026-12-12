-- The legacy schema allowed only one quiz per chapter. Keep all existing rows
-- and foreign keys, while allowing additional material quizzes and one or
-- more independent final quizzes.
ALTER TABLE chapter_quizzes
  DROP INDEX chapter_id,
  ADD INDEX idx_chapter_quizzes_chapter_id (chapter_id),
  ADD INDEX idx_chapter_quizzes_status_type (status, quiz_type);
