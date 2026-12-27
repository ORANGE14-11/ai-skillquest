package dev.skillquest.api.progress;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "lesson_progress", uniqueConstraints = @UniqueConstraint(columnNames = {"enrollment_id", "lesson_id"}))
public class LessonProgress {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "enrollment_id", nullable = false) private Enrollment enrollment;
  @Column(nullable = false) private String lessonId;
  @Column(nullable = false) private Instant completedAt = Instant.now();
  public Long getId() { return id; }
  public Enrollment getEnrollment() { return enrollment; } public void setEnrollment(Enrollment v) { enrollment = v; }
  public String getLessonId() { return lessonId; } public void setLessonId(String v) { lessonId = v; }
  public Instant getCompletedAt() { return completedAt; }
}
