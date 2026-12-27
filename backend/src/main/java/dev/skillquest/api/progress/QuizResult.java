package dev.skillquest.api.progress;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "quiz_result")
public class QuizResult {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false) private AppUser student;
  @Column(nullable = false) private String courseId;
  @Column(nullable = false) private String lessonId;
  @Column(nullable = false) private boolean correct;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public AppUser getStudent() { return student; } public void setStudent(AppUser value) { student = value; }
  public String getCourseId() { return courseId; } public void setCourseId(String value) { courseId = value; }
  public String getLessonId() { return lessonId; } public void setLessonId(String value) { lessonId = value; }
  public boolean isCorrect() { return correct; } public void setCorrect(boolean value) { correct = value; }
  public Instant getCreatedAt() { return createdAt; }
}
