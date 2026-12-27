package dev.skillquest.api.rag;

import dev.skillquest.api.course.Course;
import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "knowledge_document")
public class KnowledgeDocument {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "course_id", nullable = false) private Course course;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id", nullable = false) private AppUser owner;
  @Column(nullable = false) private String title;
  @Column(nullable = false) private String sourceName;
  @Column(nullable = false) private String contentHash;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public Course getCourse() { return course; } public void setCourse(Course v) { course = v; }
  public AppUser getOwner() { return owner; } public void setOwner(AppUser v) { owner = v; }
  public String getTitle() { return title; } public void setTitle(String v) { title = v; }
  public String getSourceName() { return sourceName; } public void setSourceName(String v) { sourceName = v; }
  public String getContentHash() { return contentHash; } public void setContentHash(String v) { contentHash = v; }
  public Instant getCreatedAt() { return createdAt; }
}
