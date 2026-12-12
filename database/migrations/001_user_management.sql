-- Safe additive migration for admin user management.
-- Existing users remain active. Usernames remain NULL until explicitly assigned.
-- Review/back up the database and apply once; do not rerun schema.sql.
ALTER TABLE users
  ADD COLUMN username VARCHAR(50) NULL,
  ADD UNIQUE INDEX uq_users_username (username),
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
