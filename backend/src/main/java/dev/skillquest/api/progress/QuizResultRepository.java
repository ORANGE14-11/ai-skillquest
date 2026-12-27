package dev.skillquest.api.progress;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizResultRepository extends JpaRepository<QuizResult, Long> {
  List<QuizResult> findByStudentOrderByCreatedAtDesc(AppUser student);
}
