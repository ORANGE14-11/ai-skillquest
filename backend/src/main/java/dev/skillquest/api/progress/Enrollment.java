package dev.skillquest.api.progress;

import dev.skillquest.api.course.Course;
import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "enrollment", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
public class Enrollment {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false) private AppUser student;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "course_id", nullable = false) private Course course;
  private String lastLessonId;
  @Column(nullable = false) private Instant enrolledAt = Instant.now();
  public Long getId() { return id; }
  public AppUser getStudent() { return student; } public void setStudent(AppUser v) { student = v; }
  public Course getCourse() { return course; } public void setCourse(Course v) { course = v; }
  public String getLastLessonId() { return lastLessonId; } public void setLastLessonId(String v) { lastLessonId = v; }
  public Instant getEnrolledAt() { return enrolledAt; }
}
