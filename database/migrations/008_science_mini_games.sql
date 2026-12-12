-- Apply after 007_challenge_management.sql. Additive and data preserving.
ALTER TABLE challenges
  MODIFY COLUMN challenge_type ENUM(
    'guess_image','true_false','multiple_choice',
    'science_detective','true_false_arena','unlock_the_lab',
    'science_sorting','memory_match','sequence_mission',
    'science_escape_room','science_boss_battle'
  ) NOT NULL DEFAULT 'multiple_choice';

-- Structured game answers (sorting maps and sequence arrays) can exceed VARCHAR(255).
ALTER TABLE challenge_questions
  MODIFY COLUMN correct_answer TEXT NOT NULL;
