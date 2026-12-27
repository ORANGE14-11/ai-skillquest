package dev.skillquest.api.user;

import jakarta.persistence.*;
import java.time.Instant;

@Entity @Table(name = "app_user")
public class AppUser {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(nullable = false, length = 120) private String name;
  @Column(nullable = false, unique = true, length = 190) private String email;
  @Column(name = "password_hash", nullable = false) private String passwordHash;
  @Enumerated(EnumType.STRING) @Column(nullable = false) private Role role;
  @Column(length = 500) private String goal;
  @Column(nullable = false) private Instant createdAt = Instant.now();
  public Long getId() { return id; } public void setId(Long id) { this.id = id; }
  public String getName() { return name; } public void setName(String v) { name = v; }
  public String getEmail() { return email; } public void setEmail(String v) { email = v; }
  public String getPasswordHash() { return passwordHash; } public void setPasswordHash(String v) { passwordHash = v; }
  public Role getRole() { return role; } public void setRole(Role v) { role = v; }
  public String getGoal() { return goal; } public void setGoal(String v) { goal = v; }
  public Instant getCreatedAt() { return createdAt; }
}
