package dev.skillquest.api.progress;

import dev.skillquest.api.course.Course;
import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
  Optional<Enrollment> findByStudentAndCourse(AppUser student, Course course);
  List<Enrollment> findByStudentOrderByEnrolledAtDesc(AppUser student);
}
