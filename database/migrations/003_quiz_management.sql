-- Additive quiz management schema. Existing quiz, question, XP and attempt
-- rows remain in place. Existing quizzes keep material type and published state.
ALTER TABLE chapter_quizzes
  MODIFY chapter_id INT NULL,
  ADD COLUMN quiz_type ENUM('material', 'final') NOT NULL DEFAULT 'material' AFTER chapter_id,
  ADD COLUMN description TEXT NULL AFTER title,
  ADD COLUMN status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published' AFTER xp_reward,
  ADD COLUMN duration_seconds INT UNSIGNED NULL AFTER status,
  ADD COLUMN max_attempts INT UNSIGNED NULL AFTER duration_seconds,
  ADD COLUMN version INT UNSIGNED NOT NULL DEFAULT 1 AFTER max_attempts,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE quiz_questions
  ADD COLUMN question_type ENUM('single_select', 'multi_select', 'true_false') NOT NULL DEFAULT 'single_select' AFTER quiz_id,
  ADD COLUMN explanation TEXT NULL AFTER correct_answer,
  ADD COLUMN points DECIMAL(8,2) UNSIGNED NOT NULL DEFAULT 1.00 AFTER explanation,
  ADD COLUMN image_url VARCHAR(500) NULL AFTER points,
  ADD COLUMN image_caption VARCHAR(255) NULL AFTER image_url,
  ADD COLUMN material_id INT NULL AFTER image_caption,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD INDEX idx_quiz_questions_material (material_id),
  ADD CONSTRAINT fk_quiz_questions_material FOREIGN KEY (material_id) REFERENCES chapters(id) ON DELETE RESTRICT;

UPDATE quiz_questions qq
INNER JOIN chapter_quizzes q ON q.id = qq.quiz_id
SET qq.material_id = q.chapter_id
WHERE qq.material_id IS NULL;

ALTER TABLE quiz_attempts
  ADD COLUMN quiz_version INT UNSIGNED NOT NULL DEFAULT 1 AFTER quiz_id;

CREATE TABLE quiz_question_versions (
  quiz_id INT NOT NULL,
  version INT UNSIGNED NOT NULL,
  question_id INT NOT NULL,
  material_id INT NULL,
  question_type ENUM('single_select', 'multi_select', 'true_false') NOT NULL DEFAULT 'single_select',
  question TEXT NOT NULL,
  options JSON NOT NULL,
  correct_answer VARCHAR(255) NOT NULL,
  explanation TEXT NULL,
  points DECIMAL(8,2) UNSIGNED NOT NULL DEFAULT 1.00,
  image_url VARCHAR(500) NULL,
  image_caption VARCHAR(255) NULL,
  question_order INT NOT NULL,
  archived_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (quiz_id, version, question_id),
  CONSTRAINT fk_quiz_question_versions_quiz FOREIGN KEY (quiz_id) REFERENCES chapter_quizzes(id) ON DELETE RESTRICT,
  CONSTRAINT fk_quiz_question_versions_material FOREIGN KEY (material_id) REFERENCES chapters(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO quiz_question_versions (
  quiz_id, version, question_id, material_id, question_type, question,
  options, correct_answer, explanation, points, image_url, image_caption, question_order
)
SELECT qq.quiz_id, q.version, qq.id, qq.material_id, qq.question_type, qq.question,
       qq.options, qq.correct_answer, qq.explanation, qq.points, qq.image_url,
       qq.image_caption, qq.question_order
FROM quiz_questions qq
INNER JOIN chapter_quizzes q ON q.id = qq.quiz_id;
