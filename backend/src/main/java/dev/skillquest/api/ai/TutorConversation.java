package dev.skillquest.api.ai;

import dev.skillquest.api.user.AppUser;
import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "tutor_conversation")
public class TutorConversation {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "owner_id", nullable = false) private AppUser owner;
  @Column(nullable = false) private String title;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public AppUser getOwner() { return owner; } public void setOwner(AppUser v) { owner = v; }
  public String getTitle() { return title; } public void setTitle(String v) { title = v; }
  public Instant getCreatedAt() { return createdAt; }
}
