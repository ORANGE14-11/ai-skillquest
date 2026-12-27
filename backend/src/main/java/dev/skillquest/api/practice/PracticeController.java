package dev.skillquest.api.practice;

import dev.skillquest.api.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.List;

@RestController @RequestMapping("/api/me/exercise-attempts")
public class PracticeController {
  private final ExerciseAttemptRepository attempts; private final CurrentUser current;
  public PracticeController(ExerciseAttemptRepository attempts, CurrentUser current) { this.attempts = attempts; this.current = current; }
  public record AttemptRequest(@NotBlank @Size(max = 100) String exerciseId, @NotBlank @Size(max = 50000) String code, boolean passed, @Min(0) int testsPassed, @Min(1) @Max(1000) int totalTests) {}
  public record AttemptView(Long id, String exerciseId, String code, boolean passed, int testsPassed, int totalTests, Instant createdAt) {}
  private static AttemptView view(ExerciseAttempt a) { return new AttemptView(a.getId(), a.getExerciseId(), a.getCode(), a.isPassed(), a.getTestsPassed(), a.getTotalTests(), a.getCreatedAt()); }
  @GetMapping @PreAuthorize("hasRole('STUDENT')") public List<AttemptView> list() { return attempts.findByStudentOrderByCreatedAtDesc(current.require()).stream().map(PracticeController::view).toList(); }
  @PostMapping @PreAuthorize("hasRole('STUDENT')") @ResponseStatus(HttpStatus.CREATED) public AttemptView save(@Valid @RequestBody AttemptRequest r) {
    ExerciseAttempt a = new ExerciseAttempt(); a.setStudent(current.require()); a.setExerciseId(r.exerciseId()); a.setCode(r.code());
    a.setPassed(r.passed()); a.setTestsPassed(Math.min(r.testsPassed(), r.totalTests())); a.setTotalTests(r.totalTests()); return view(attempts.save(a));
  }
}
