package dev.skillquest.api.practice;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExerciseAttemptRepository extends JpaRepository<ExerciseAttempt, Long> {
  List<ExerciseAttempt> findByStudentOrderByCreatedAtDesc(AppUser student);
}
