-- Persistent, criteria-based reward collection. Definitions are system-managed.
CREATE TABLE badge_definitions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  icon VARCHAR(20) NOT NULL DEFAULT '✦',
  criteria_type ENUM('missions_completed','perfect_mission','world_complete','all_worlds_complete') NOT NULL,
  criteria_value INT UNSIGNED NOT NULL DEFAULT 1,
  world_order TINYINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_badges (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  badge_id INT UNSIGNED NOT NULL,
  source_challenge_id INT NULL,
  earned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_badge (user_id,badge_id),
  CONSTRAINT fk_student_badges_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_student_badges_badge FOREIGN KEY (badge_id) REFERENCES badge_definitions(id) ON DELETE RESTRICT,
  CONSTRAINT fk_student_badges_challenge FOREIGN KEY (source_challenge_id) REFERENCES challenges(id) ON DELETE SET NULL
);

CREATE TABLE achievement_definitions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500) NOT NULL,
  icon VARCHAR(20) NOT NULL DEFAULT '◎',
  metric ENUM('missions_completed','total_stars','streak_days') NOT NULL,
  target INT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_achievements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  achievement_id INT UNSIGNED NOT NULL,
  progress_value INT UNSIGNED NOT NULL DEFAULT 0,
  completed_at TIMESTAMP NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_achievement (user_id,achievement_id),
  CONSTRAINT fk_student_achievements_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_student_achievements_definition FOREIGN KEY (achievement_id) REFERENCES achievement_definitions(id) ON DELETE RESTRICT
);

INSERT INTO badge_definitions(code,name,description,icon,criteria_type,criteria_value,world_order) VALUES
('first_explorer','First Explorer','Menyelesaikan misi pertamamu.','✦','missions_completed',1,NULL),
('curious_mind','Curious Mind','Menyelesaikan lima misi wajib.','◈','missions_completed',5,NULL),
('perfect_mission','Perfect Mission','Meraih skor 100% pada sebuah misi.','★','perfect_mission',100,NULL),
('matter_master','Matter Master','Menyelesaikan semua misi wajib di The Matter Laboratory.','⚗','world_complete',1,1),
('living_kingdom_explorer','Living Kingdom Explorer','Menyelesaikan semua misi wajib di The Living Kingdom.','❋','world_complete',1,2),
('eco_guardian','Eco Guardian','Menyelesaikan semua misi wajib di The Eco Adventure.','❧','world_complete',1,3),
('science_champion','Science Champion','Menyelesaikan misi wajib di ketiga dunia.','🏆','all_worlds_complete',3,NULL);

INSERT INTO achievement_definitions(code,name,description,icon,metric,target) VALUES
('first_mission','First Mission','Selesaikan misi wajib pertamamu.','✦','missions_completed',1),
('five_missions','Five Missions','Selesaikan lima misi wajib.','◈','missions_completed',5),
('ten_stars','Ten Stars','Kumpulkan sepuluh bintang terbaik.','★','total_stars',10),
('three_day_streak','Three Day Streak','Belajar selama tiga hari berturut-turut.','🔥','streak_days',3);
