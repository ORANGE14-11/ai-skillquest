package dev.skillquest.api.ai;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "tutor_message")
public class TutorMessage {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "conversation_id", nullable = false) private TutorConversation conversation;
  @Column(nullable = false) private String role;
  @Column(nullable = false, columnDefinition = "TEXT") private String content;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; }
  public TutorConversation getConversation() { return conversation; } public void setConversation(TutorConversation v) { conversation = v; }
  public String getRole() { return role; } public void setRole(String v) { role = v; }
  public String getContent() { return content; } public void setContent(String v) { content = v; }
  public Instant getCreatedAt() { return createdAt; }
}
