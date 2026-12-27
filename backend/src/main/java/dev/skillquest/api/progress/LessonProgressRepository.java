package dev.skillquest.api.progress;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
  List<LessonProgress> findByEnrollment(Enrollment enrollment);
  boolean existsByEnrollmentAndLessonId(Enrollment enrollment, String lessonId);
}
