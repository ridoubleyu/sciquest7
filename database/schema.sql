
CREATE DATABASE IF NOT EXISTS sciquest_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE sciquest_db;

-- 1. Tabel akun pengguna
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'admin') DEFAULT 'student',
    total_xp INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel bab materi
CREATE TABLE IF NOT EXISTS chapters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    chapter_order INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel subbab materi
CREATE TABLE IF NOT EXISTS subchapters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    content LONGTEXT,
    subchapter_order INT NOT NULL,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id)
        ON DELETE CASCADE
);

-- 4. Tabel tantangan setiap subbab
CREATE TABLE IF NOT EXISTS challenges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subchapter_id INT NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    passing_score INT DEFAULT 70,
    xp_reward INT DEFAULT 10,
    FOREIGN KEY (subchapter_id) REFERENCES subchapters(id)
        ON DELETE CASCADE
);

-- 5. Tabel pertanyaan tantangan
CREATE TABLE IF NOT EXISTS challenge_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    challenge_id INT NOT NULL,
    question TEXT NOT NULL,
    options JSON NOT NULL,
    correct_answer VARCHAR(255) NOT NULL,
    question_order INT NOT NULL,
    FOREIGN KEY (challenge_id) REFERENCES challenges(id)
        ON DELETE CASCADE
);

-- 6. Tabel riwayat pengerjaan tantangan
CREATE TABLE IF NOT EXISTS challenge_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    challenge_id INT NOT NULL,
    attempt_number INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    passed BOOLEAN NOT NULL,
    answers JSON,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    FOREIGN KEY (challenge_id) REFERENCES challenges(id)
        ON DELETE CASCADE,
    UNIQUE (user_id, challenge_id, attempt_number)
);

-- 7. Tabel kuis akhir setiap bab
CREATE TABLE IF NOT EXISTS chapter_quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id INT NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    passing_score INT DEFAULT 70,
    xp_reward INT DEFAULT 50,
    FOREIGN KEY (chapter_id) REFERENCES chapters(id)
        ON DELETE CASCADE
);

-- 8. Tabel pertanyaan kuis akhir
CREATE TABLE IF NOT EXISTS quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_type ENUM('single_select', 'multi_select') NOT NULL DEFAULT 'single_select',
    question TEXT NOT NULL,
    options JSON NOT NULL,
    correct_answer VARCHAR(255) NOT NULL,
    explanation TEXT NULL,
    hint TEXT NULL,
    question_order INT NOT NULL,
    INDEX idx_quiz_questions_quiz_order (quiz_id, question_order),
    FOREIGN KEY (quiz_id) REFERENCES chapter_quizzes(id)
        ON DELETE CASCADE
);

-- 9. Tabel riwayat pengerjaan kuis akhir
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    quiz_id INT NOT NULL,
    attempt_number INT NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    passed BOOLEAN NOT NULL,
    answers JSON,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES chapter_quizzes(id)
        ON DELETE CASCADE,
    UNIQUE (user_id, quiz_id, attempt_number)
);

-- 10. Tabel progres subbab siswa
CREATE TABLE IF NOT EXISTS student_subchapter_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subchapter_id INT NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    FOREIGN KEY (subchapter_id) REFERENCES subchapters(id)
        ON DELETE CASCADE,
    UNIQUE (user_id, subchapter_id)
);

-- 11. Tabel riwayat perolehan XP
CREATE TABLE IF NOT EXISTS xp_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    source_type ENUM('challenge', 'quiz') NOT NULL,
    source_id INT NOT NULL,
    xp_amount INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    UNIQUE (user_id, source_type, source_id)
);
