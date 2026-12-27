package dev.skillquest.api.assignment;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "assignment")
public class Assignment {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(nullable = false) private String classId;
  @Column(nullable = false) private String title;
  @Column(nullable = false, columnDefinition = "TEXT") private String description;
  @Column(nullable = false, columnDefinition = "TEXT") private String questionIdsJson;
  @Column(nullable = false) private Instant deadline;
  @Column(nullable = false) private int timeLimitMin;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "teacher_id", nullable = false) private AppUser teacher;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public String getClassId() { return classId; } public void setClassId(String v) { classId = v; }
  public String getTitle() { return title; } public void setTitle(String v) { title = v; }
  public String getDescription() { return description; } public void setDescription(String v) { description = v; }
  public String getQuestionIdsJson() { return questionIdsJson; } public void setQuestionIdsJson(String v) { questionIdsJson = v; }
  public Instant getDeadline() { return deadline; } public void setDeadline(Instant v) { deadline = v; }
  public int getTimeLimitMin() { return timeLimitMin; } public void setTimeLimitMin(int v) { timeLimitMin = v; }
  public AppUser getTeacher() { return teacher; } public void setTeacher(AppUser v) { teacher = v; }
  public Instant getCreatedAt() { return createdAt; }
}
