package dev.skillquest.api.practice;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "exercise_attempt")
public class ExerciseAttempt {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false) private AppUser student;
  @Column(nullable = false) private String exerciseId;
  @Column(nullable = false, columnDefinition = "TEXT") private String code;
  @Column(nullable = false) private boolean passed;
  @Column(nullable = false) private int testsPassed;
  @Column(nullable = false) private int totalTests;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public AppUser getStudent() { return student; } public void setStudent(AppUser v) { student = v; }
  public String getExerciseId() { return exerciseId; } public void setExerciseId(String v) { exerciseId = v; }
  public String getCode() { return code; } public void setCode(String v) { code = v; }
  public boolean isPassed() { return passed; } public void setPassed(boolean v) { passed = v; }
  public int getTestsPassed() { return testsPassed; } public void setTestsPassed(int v) { testsPassed = v; }
  public int getTotalTests() { return totalTests; } public void setTotalTests(int v) { totalTests = v; }
  public Instant getCreatedAt() { return createdAt; }
}
