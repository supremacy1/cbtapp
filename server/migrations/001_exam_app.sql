ALTER TABLE users
  ADD COLUMN phone VARCHAR(32) NULL,
  ADD COLUMN exam_type VARCHAR(32) NULL DEFAULT NULL,
  ADD COLUMN is_premium TINYINT(1) NOT NULL DEFAULT 0;

ALTER TABLE exams
  ADD COLUMN exam_type VARCHAR(32) NOT NULL DEFAULT 'JAMB';

ALTER TABLE questions
  ADD COLUMN topic VARCHAR(191) NULL,
  ADD COLUMN explanation TEXT NULL,
  ADD COLUMN status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
  ADD COLUMN source VARCHAR(32) NOT NULL DEFAULT 'manual',
  ADD INDEX idx_questions_exam_status (exam_id, status);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  exam_id BIGINT UNSIGNED NOT NULL,
  mode ENUM('practice', 'exam') NOT NULL,
  score INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_attempts_user_date (user_id, created_at),
  INDEX idx_attempts_exam_date (exam_id, created_at)
);
