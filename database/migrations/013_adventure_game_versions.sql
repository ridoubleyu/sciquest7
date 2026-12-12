-- SciQuest7 Task E: additive world metadata, immutable game config versions,
-- and durable sessions. Historical attempts are retained and marked legacy;
-- no attempt payload is reconstructed from today's question content.

CREATE TABLE adventure_worlds (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  chapter_id INT NOT NULL,
  world_order TINYINT UNSIGNED NOT NULL,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(150) NOT NULL,
  subtitle VARCHAR(200) NOT NULL DEFAULT '',
  description TEXT NULL,
  cover_url VARCHAR(500) NULL,
  background_url VARCHAR(500) NULL,
  illustration_url VARCHAR(500) NULL,
  theme_key VARCHAR(40) NOT NULL DEFAULT 'matter',
  status ENUM('draft','published','archived') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_adventure_world_chapter (chapter_id),
  UNIQUE KEY uq_adventure_world_order (world_order),
  UNIQUE KEY uq_adventure_world_slug (slug),
  CONSTRAINT fk_adventure_world_chapter FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Map by stable chapter_order after verifying actual IDs and titles during audit.
INSERT INTO adventure_worlds(chapter_id,world_order,slug,name,subtitle,description,theme_key,status)
SELECT id,1,'matter-laboratory','The Matter Laboratory','Discover the Secrets of Matter.','Explore states of matter and the changes caused by energy.','matter','published' FROM chapters WHERE chapter_order=1
UNION ALL
SELECT id,2,'living-kingdom','The Living Kingdom','Discover the Wonders of Living Things.','Observe the characteristics and diversity of living organisms.','life','published' FROM chapters WHERE chapter_order=2
UNION ALL
SELECT id,3,'eco-adventure','The Eco Adventure','Explore and Protect Our Ecosystem.','Investigate ecosystem relationships and biodiversity.','eco','published' FROM chapters WHERE chapter_order=3;

CREATE TABLE challenge_configuration_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  challenge_id INT NOT NULL,
  version_number INT UNSIGNED NOT NULL,
  game_type VARCHAR(40) NOT NULL,
  status ENUM('legacy','draft','published','archived') NOT NULL,
  config_payload JSON NULL,
  created_by INT NULL,
  published_by INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TIMESTAMP NULL,
  UNIQUE KEY uq_challenge_config_version (challenge_id,version_number),
  KEY idx_challenge_config_current (challenge_id,status,version_number),
  CONSTRAINT fk_challenge_config_challenge FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_challenge_config_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_challenge_config_published_by FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE SET NULL ON UPDATE CASCADE
);

-- Historical versions are intentionally opaque: old question content cannot
-- be reconstructed from existing attempt rows, so config_payload stays NULL.
INSERT INTO challenge_configuration_versions(challenge_id,version_number,game_type,status,config_payload,created_at)
SELECT c.id,0,c.challenge_type,'legacy',NULL,COALESCE(MIN(a.attempted_at),c.created_at)
FROM challenges c JOIN challenge_attempts a ON a.challenge_id=c.id
GROUP BY c.id,c.challenge_type,c.created_at;

INSERT INTO challenge_configuration_versions(challenge_id,version_number,game_type,status,config_payload,created_at,published_at)
SELECT c.id,1,c.challenge_type,'published',NULL,c.created_at,c.created_at FROM challenges c;

ALTER TABLE challenge_attempts
  ADD COLUMN configuration_version_id BIGINT UNSIGNED NULL,
  ADD COLUMN game_session_id BIGINT UNSIGNED NULL,
  ADD COLUMN duration_seconds INT UNSIGNED NULL,
  ADD KEY idx_challenge_attempt_version (configuration_version_id),
  ADD UNIQUE KEY uq_challenge_attempt_session (game_session_id),
  ADD CONSTRAINT fk_challenge_attempt_version FOREIGN KEY (configuration_version_id) REFERENCES challenge_configuration_versions(id) ON DELETE RESTRICT ON UPDATE CASCADE;

UPDATE challenge_attempts a
JOIN challenge_configuration_versions v ON v.challenge_id=a.challenge_id AND v.version_number=0 AND v.status='legacy'
SET a.configuration_version_id=v.id;

CREATE TABLE challenge_game_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  challenge_id INT NOT NULL,
  configuration_version_id BIGINT UNSIGNED NOT NULL,
  status ENUM('in_progress','submitted','abandoned','expired') NOT NULL DEFAULT 'in_progress',
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_at TIMESTAMP NULL,
  result_attempt_id INT NULL,
  KEY idx_game_session_owner (user_id,status,started_at),
  KEY idx_game_session_mission (challenge_id,status,started_at),
  CONSTRAINT fk_game_session_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_game_session_challenge FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_game_session_version FOREIGN KEY (configuration_version_id) REFERENCES challenge_configuration_versions(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_game_session_result FOREIGN KEY (result_attempt_id) REFERENCES challenge_attempts(id) ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE challenge_attempts
  ADD CONSTRAINT fk_challenge_attempt_session FOREIGN KEY (game_session_id) REFERENCES challenge_game_sessions(id) ON DELETE SET NULL ON UPDATE CASCADE;
