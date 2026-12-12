-- Additive CMS migration for sciquest_db.
-- Back up the database before applying. Existing chapter/subchapter IDs and
-- legacy content are retained; all existing records stay published.
ALTER TABLE chapters
  ADD COLUMN cover_url VARCHAR(512) NULL,
  ADD COLUMN cover_alt VARCHAR(255) NULL,
  ADD COLUMN is_published TINYINT UNSIGNED NOT NULL DEFAULT 1,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE subchapters
  ADD COLUMN summary TEXT NULL,
  ADD COLUMN intro TEXT NULL,
  ADD COLUMN cover_url VARCHAR(512) NULL,
  ADD COLUMN cover_alt VARCHAR(255) NULL,
  ADD COLUMN is_published TINYINT UNSIGNED NOT NULL DEFAULT 1,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

CREATE TABLE subchapter_content_blocks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  subchapter_id INT NOT NULL,
  block_type VARCHAR(32) NOT NULL,
  block_order INT UNSIGNED NOT NULL,
  content JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_content_blocks_subchapter_order (subchapter_id, block_order),
  CONSTRAINT fk_content_blocks_subchapter FOREIGN KEY (subchapter_id)
    REFERENCES subchapters(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE material_media (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  storage_name VARCHAR(100) NOT NULL UNIQUE,
  original_name VARCHAR(255) NOT NULL,
  media_type ENUM('image','video','subtitle') NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  byte_size BIGINT UNSIGNED NOT NULL,
  public_path VARCHAR(512) NOT NULL UNIQUE,
  uploaded_by INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_material_media_type (media_type),
  CONSTRAINT fk_material_media_uploader FOREIGN KEY (uploaded_by)
    REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rollback guidance: first export any CMS blocks/media metadata and archive the
-- uploaded files. Then drop material_media and subchapter_content_blocks and
-- remove only the columns added above. Never delete chapters/subchapters as a
-- rollback mechanism.
