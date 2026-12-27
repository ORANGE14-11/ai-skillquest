package dev.skillquest.api.course;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "course")
public class Course {
  @Id private String id;
  @Column(nullable = false) private String title;
  private String tagline;
  @Column(nullable = false, columnDefinition = "TEXT") private String description;
  @Column(nullable = false) private String level;
  @Column(nullable = false) private boolean published;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id") private AppUser owner;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public String getId() { return id; } public void setId(String v) { id = v; }
  public String getTitle() { return title; } public void setTitle(String v) { title = v; }
  public String getTagline() { return tagline; } public void setTagline(String v) { tagline = v; }
  public String getDescription() { return description; } public void setDescription(String v) { description = v; }
  public String getLevel() { return level; } public void setLevel(String v) { level = v; }
  public boolean isPublished() { return published; } public void setPublished(boolean v) { published = v; }
  public AppUser getOwner() { return owner; } public void setOwner(AppUser v) { owner = v; }
  public Instant getCreatedAt() { return createdAt; }
}
