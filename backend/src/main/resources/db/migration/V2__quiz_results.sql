CREATE TABLE quiz_result (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  course_id VARCHAR(80) NOT NULL,
  lesson_id VARCHAR(100) NOT NULL,
  correct BOOLEAN NOT NULL,
  created_at TIMESTAMP NOT NULL,
  CONSTRAINT fk_quiz_result_student FOREIGN KEY (student_id) REFERENCES app_user(id)
);
CREATE INDEX idx_quiz_result_student_course ON quiz_result(student_id, course_id);
