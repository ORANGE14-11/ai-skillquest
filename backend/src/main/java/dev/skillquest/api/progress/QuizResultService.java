package dev.skillquest.api.progress;

import dev.skillquest.api.security.CurrentUser;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service @Transactional
public class QuizResultService {
  private final QuizResultRepository results;
  private final CurrentUser current;
  public QuizResultService(QuizResultRepository results, CurrentUser current) { this.results = results; this.current = current; }
  public record ResultRequest(@NotBlank @Size(max = 80) String courseId, @NotBlank @Size(max = 100) String lessonId, boolean correct) {}
  public record ResultView(Long id, String courseId, String lessonId, boolean correct, Instant createdAt) {}
  private static ResultView view(QuizResult result) {
    return new ResultView(result.getId(), result.getCourseId(), result.getLessonId(), result.isCorrect(), result.getCreatedAt());
  }
  public ResultView save(ResultRequest request) {
    QuizResult result = new QuizResult(); result.setStudent(current.require()); result.setCourseId(request.courseId());
    result.setLessonId(request.lessonId()); result.setCorrect(request.correct());
    return view(results.save(result));
  }
  @Transactional(readOnly = true)
  public List<ResultView> mine() { return results.findByStudentOrderByCreatedAtDesc(current.require()).stream().map(QuizResultService::view).toList(); }
}
