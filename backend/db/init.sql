CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  class_name VARCHAR(20) DEFAULT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_role (role),
  INDEX idx_class (class_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS training_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  project_type ENUM('800m', 'long_jump', 'situp', 'pullup') NOT NULL,
  video_path VARCHAR(500) DEFAULT NULL,
  ai_issues TEXT,
  ai_suggestions TEXT,
  ai_exercises TEXT,
  ai_guidance TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_project (project_type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (name, class_name, password, role)
SELECT 'admin', NULL, '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'admin'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='admin' AND role='admin');

INSERT INTO users (name, class_name, password, role)
SELECT '张伟', '231', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='张伟' AND class_name='231');

INSERT INTO users (name, class_name, password, role)
SELECT '李娜', '231', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='李娜' AND class_name='231');

INSERT INTO users (name, class_name, password, role)
SELECT '王强', '232', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='王强' AND class_name='232');

INSERT INTO users (name, class_name, password, role)
SELECT '刘芳', '232', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='刘芳' AND class_name='232');

INSERT INTO users (name, class_name, password, role)
SELECT '陈明', '233', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='陈明' AND class_name='233');

INSERT INTO users (name, class_name, password, role)
SELECT '赵丽', '233', '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK', 'student'
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE name='赵丽' AND class_name='233');

UPDATE users
SET password = '$2a$10$GsI2vk6BZt1hbr5.ZAv8tuNlldt6ipvUVVYdMCGRDuxvtNSWnPhvK'
WHERE password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
