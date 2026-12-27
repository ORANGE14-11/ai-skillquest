CREATE TABLE app_user (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL,
  role VARCHAR(40) NOT NULL, goal VARCHAR(500), created_at TIMESTAMP NOT NULL
);
CREATE TABLE course (
  id VARCHAR(80) PRIMARY KEY, title VARCHAR(180) NOT NULL, tagline VARCHAR(300),
  description TEXT NOT NULL, level VARCHAR(30) NOT NULL, published BOOLEAN NOT NULL,
  owner_id BIGINT, created_at TIMESTAMP NOT NULL,
  CONSTRAINT fk_course_owner FOREIGN KEY (owner_id) REFERENCES app_user(id)
);
CREATE TABLE lesson (
  id VARCHAR(100) PRIMARY KEY, course_id VARCHAR(80) NOT NULL, module_id VARCHAR(100) NOT NULL,
  title VARCHAR(200) NOT NULL, type VARCHAR(20) NOT NULL, minutes INT NOT NULL,
  content TEXT NOT NULL, position_index INT NOT NULL,
  CONSTRAINT fk_lesson_course FOREIGN KEY (course_id) REFERENCES course(id) ON DELETE CASCADE
);
CREATE TABLE enrollment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, student_id BIGINT NOT NULL, course_id VARCHAR(80) NOT NULL,
  last_lesson_id VARCHAR(100), enrolled_at TIMESTAMP NOT NULL,
  CONSTRAINT uq_enrollment UNIQUE (student_id, course_id),
  CONSTRAINT fk_enrollment_student FOREIGN KEY (student_id) REFERENCES app_user(id),
  CONSTRAINT fk_enrollment_course FOREIGN KEY (course_id) REFERENCES course(id)
);
CREATE TABLE lesson_progress (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, enrollment_id BIGINT NOT NULL, lesson_id VARCHAR(100) NOT NULL,
  completed_at TIMESTAMP NOT NULL, CONSTRAINT uq_progress UNIQUE (enrollment_id, lesson_id),
  CONSTRAINT fk_progress_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollment(id) ON DELETE CASCADE
);
CREATE TABLE assignment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, class_id VARCHAR(100) NOT NULL, title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL, question_ids_json TEXT NOT NULL, deadline TIMESTAMP NOT NULL,
  time_limit_min INT NOT NULL, teacher_id BIGINT NOT NULL, created_at TIMESTAMP NOT NULL,
  CONSTRAINT fk_assignment_teacher FOREIGN KEY (teacher_id) REFERENCES app_user(id)
);
CREATE TABLE assignment_submission (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, assignment_id BIGINT NOT NULL, student_id BIGINT NOT NULL,
  answers_json TEXT NOT NULL, score INT NOT NULL, submitted_at TIMESTAMP NOT NULL,
  CONSTRAINT uq_submission UNIQUE (assignment_id, student_id),
  CONSTRAINT fk_submission_assignment FOREIGN KEY (assignment_id) REFERENCES assignment(id),
  CONSTRAINT fk_submission_student FOREIGN KEY (student_id) REFERENCES app_user(id)
);
CREATE TABLE exercise_attempt (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, student_id BIGINT NOT NULL, exercise_id VARCHAR(100) NOT NULL,
  code TEXT NOT NULL, passed BOOLEAN NOT NULL, tests_passed INT NOT NULL, total_tests INT NOT NULL,
  created_at TIMESTAMP NOT NULL, CONSTRAINT fk_attempt_student FOREIGN KEY (student_id) REFERENCES app_user(id)
);
CREATE TABLE tutor_conversation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, owner_id BIGINT NOT NULL, title VARCHAR(200) NOT NULL,
  created_at TIMESTAMP NOT NULL, CONSTRAINT fk_conversation_owner FOREIGN KEY (owner_id) REFERENCES app_user(id)
);
CREATE TABLE tutor_message (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, conversation_id BIGINT NOT NULL, role VARCHAR(20) NOT NULL,
  content TEXT NOT NULL, created_at TIMESTAMP NOT NULL,
  CONSTRAINT fk_message_conversation FOREIGN KEY (conversation_id) REFERENCES tutor_conversation(id) ON DELETE CASCADE
);
CREATE TABLE knowledge_document (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, course_id VARCHAR(80) NOT NULL, owner_id BIGINT NOT NULL,
  title VARCHAR(200) NOT NULL, source_name VARCHAR(255) NOT NULL, content_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL, CONSTRAINT fk_document_course FOREIGN KEY (course_id) REFERENCES course(id),
  CONSTRAINT fk_document_owner FOREIGN KEY (owner_id) REFERENCES app_user(id)
);
CREATE TABLE document_chunk (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, document_id BIGINT NOT NULL, chunk_index INT NOT NULL,
  chunk_text TEXT NOT NULL, source_section VARCHAR(300), embedding_json TEXT NOT NULL,
  token_count INT NOT NULL, CONSTRAINT uq_chunk UNIQUE (document_id, chunk_index),
  CONSTRAINT fk_chunk_document FOREIGN KEY (document_id) REFERENCES knowledge_document(id) ON DELETE CASCADE
);
