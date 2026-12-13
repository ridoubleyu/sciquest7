-- Additive, per-student autosave for the continuous Science Expedition world.
-- Existing challenges, attempts, XP, badges, and progress are not modified.
CREATE TABLE student_expedition_saves (
  user_id INT NOT NULL PRIMARY KEY,
  state_payload JSON NOT NULL,
  version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_expedition_save_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);
