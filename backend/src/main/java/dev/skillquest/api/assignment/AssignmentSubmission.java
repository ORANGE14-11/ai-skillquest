package dev.skillquest.api.assignment;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "assignment_submission", uniqueConstraints = @UniqueConstraint(columnNames = {"assignment_id", "student_id"}))
public class AssignmentSubmission {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "assignment_id", nullable = false) private Assignment assignment;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false) private AppUser student;
  @Column(nullable = false, columnDefinition = "TEXT") private String answersJson;
  @Column(nullable = false) private int score;
  @Column(nullable = false) private Instant submittedAt = Instant.now();
  public Long getId() { return id; }
  public Assignment getAssignment() { return assignment; } public void setAssignment(Assignment v) { assignment = v; }
  public AppUser getStudent() { return student; } public void setStudent(AppUser v) { student = v; }
  public String getAnswersJson() { return answersJson; } public void setAnswersJson(String v) { answersJson = v; }
  public int getScore() { return score; } public void setScore(int v) { score = v; }
  public Instant getSubmittedAt() { return submittedAt; }
}
