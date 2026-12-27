package dev.skillquest.api.assignment;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
  List<Assignment> findByTeacherOrderByCreatedAtDesc(AppUser teacher);
  List<Assignment> findByClassIdOrderByCreatedAtDesc(String classId);
}
