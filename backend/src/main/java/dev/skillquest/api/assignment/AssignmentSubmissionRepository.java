package dev.skillquest.api.assignment;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, Long> {
  Optional<AssignmentSubmission> findByAssignmentAndStudent(Assignment assignment, AppUser student);
  List<AssignmentSubmission> findByStudentOrderBySubmittedAtDesc(AppUser student);
  List<AssignmentSubmission> findByAssignment(Assignment assignment);
}
