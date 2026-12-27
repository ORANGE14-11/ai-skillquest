package dev.skillquest.api.assignment;

import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class AssignmentDtos {
  private AssignmentDtos() {}
  public record AssignmentRequest(@NotBlank @Size(max = 100) String classId, @NotBlank @Size(max = 200) String title,
    @NotBlank @Size(max = 20000) String description, @NotNull @Size(max = 200) List<@NotBlank String> questionIds,
    @NotNull Instant deadline, @Min(1) @Max(600) int timeLimitMin) {}
  public record SubmissionRequest(@NotBlank @Size(max = 100000) String answersJson, @Min(0) @Max(100) int score) {}
  public record AssignmentView(Long id, String classId, String title, String description, List<String> questionIds, Instant deadline, int timeLimitMin, String teacherName, Instant createdAt) {}
  public record SubmissionView(Long id, Long assignmentId, Long studentId, String studentName, String answersJson, int score, Instant submittedAt) {}
}
