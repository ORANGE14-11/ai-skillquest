package dev.skillquest.api.course;

import jakarta.validation.constraints.*;
import java.time.Instant;

/** Request and response contracts kept separate from persistence entities. */
public final class CourseDtos {
  private CourseDtos() {}
  public record CourseRequest(@Size(max = 80) String id, @NotBlank @Size(max = 180) String title, @Size(max = 300) String tagline,
    @NotBlank @Size(max = 10000) String description, @NotBlank @Pattern(regexp = "Beginner|Intermediate|Advanced") String level, boolean published) {}
  public record LessonRequest(@Size(max = 100) String id, @NotBlank @Size(max = 100) String moduleId, @NotBlank @Size(max = 200) String title,
    @NotBlank @Pattern(regexp = "text|code|quiz") String type, @Min(1) @Max(600) int minutes, @NotBlank @Size(max = 100000) String content) {}
  public record CourseView(String id, String title, String tagline, String description, String level, boolean published,
    String ownerName, long lessonCount, Instant createdAt) {}
  public record LessonView(String id, String courseId, String moduleId, String title, String type, int minutes, String content, int position) {}
}
